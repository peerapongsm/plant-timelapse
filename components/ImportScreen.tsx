"use client";

import { useRef, useState } from "react";
import type { Photo } from "@/lib/types";
import { loadImageFromFile } from "@/lib/image-loader";
import { sortByLastModified, moveItem, removeItem, applyPhotoCap } from "@/lib/order";
import { PrivacyBanner } from "./PrivacyBanner";

const PHOTO_CAP = 200;

interface Props {
  photos: Photo[];
  onPhotosChange: (photos: Photo[]) => void;
  onContinue: () => void;
}

function makeId(): string {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export function ImportScreen({ photos, onPhotosChange, onContinue }: Props) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [loadErrors, setLoadErrors] = useState<string[]>([]);
  const [droppedCount, setDroppedCount] = useState(0);
  const [dragActive, setDragActive] = useState(false);
  const dragIndexRef = useRef<number | null>(null);
  const [draggingIndex, setDraggingIndex] = useState<number | null>(null);

  async function handleFiles(fileList: FileList | File[]) {
    const files = Array.from(fileList).filter((f) => f.type.startsWith("image/"));
    if (files.length === 0) return;

    setIsLoading(true);
    const errors: string[] = [];
    const loaded: Photo[] = [];

    for (const file of files) {
      try {
        const { objectUrl, width, height, image } = await loadImageFromFile(file);
        loaded.push({
          id: makeId(),
          file,
          objectUrl,
          image,
          lastModified: file.lastModified,
          width,
          height,
        });
      } catch (err) {
        errors.push(err instanceof Error ? err.message : `โหลดรูป "${file.name}" ไม่สำเร็จ`);
      }
    }

    const newlySorted = sortByLastModified(loaded);
    const combined = photos.length === 0 ? newlySorted : [...photos, ...newlySorted];
    const capped = applyPhotoCap(combined, PHOTO_CAP);

    setLoadErrors(errors);
    setDroppedCount(capped.droppedCount);
    setIsLoading(false);
    onPhotosChange(capped.items);
  }

  function handleRemove(id: string) {
    const index = photos.findIndex((p) => p.id === id);
    if (index === -1) return;
    const target = photos[index];
    URL.revokeObjectURL(target.objectUrl);
    onPhotosChange(removeItem(photos, index));
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragActive(false);
    if (e.dataTransfer.files.length > 0) {
      void handleFiles(e.dataTransfer.files);
    }
  }

  function handleThumbDragStart(index: number) {
    dragIndexRef.current = index;
    setDraggingIndex(index);
  }

  function handleThumbDrop(index: number) {
    const from = dragIndexRef.current;
    dragIndexRef.current = null;
    setDraggingIndex(null);
    if (from === null || from === index) return;
    onPhotosChange(moveItem(photos, from, index));
  }

  return (
    <section className="import-screen">
      <PrivacyBanner />

      <div
        className={`dropzone${dragActive ? " drag-active" : ""}`}
        onDragOver={(e) => {
          e.preventDefault();
          setDragActive(true);
        }}
        onDragLeave={() => setDragActive(false)}
        onDrop={handleDrop}
      >
        <p>ลากรูปมาวางตรงนี้ หรือ</p>
        <button type="button" className="btn btn-primary" onClick={() => fileInputRef.current?.click()}>
          📁 เลือกรูปต้นไม้
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          className="file-input-hidden"
          onChange={(e) => {
            if (e.target.files) void handleFiles(e.target.files);
            e.target.value = "";
          }}
        />
        {isLoading && <p>กำลังโหลดรูป…</p>}
      </div>

      {droppedCount > 0 && (
        <p className="cap-warning">
          ⚠️ รองรับสูงสุด {PHOTO_CAP} รูป (กันเบราว์เซอร์หน่วยความจำเต็ม) — ตัดรูปส่วนเกิน {droppedCount} รูปทิ้งไปแล้ว
        </p>
      )}

      {loadErrors.length > 0 && (
        <p className="cap-warning">
          ⚠️ โหลดไม่สำเร็จ {loadErrors.length} ไฟล์: {loadErrors.join(", ")}
        </p>
      )}

      {photos.length > 0 && (
        <div className="import-strip">
          <p className="align-hint">
            {photos.length} รูป · เรียงตามวันที่ถ่าย (ลากสลับตำแหน่งได้) · รูปแรก = รูปอ้างอิงหลัก
          </p>
          <div className="thumbnail-strip">
            {photos.map((photo, index) => (
              <div
                key={photo.id}
                className={`thumbnail-item${index === 0 ? " reference" : ""}${draggingIndex === index ? " dragging" : ""}`}
                draggable
                onDragStart={() => handleThumbDragStart(index)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => handleThumbDrop(index)}
              >
                <div className="thumbnail-img-wrap">
                  <img src={photo.objectUrl} alt={photo.file.name} />
                  <span className="thumbnail-badge">{index === 0 ? "อ้างอิง" : `#${index + 1}`}</span>
                </div>
                <div className="thumbnail-meta">
                  <span>{new Date(photo.lastModified).toLocaleDateString("th-TH")}</span>
                  <button type="button" className="thumbnail-remove" onClick={() => handleRemove(photo.id)}>
                    ลบ
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="align-actions">
        <button type="button" className="btn btn-primary" disabled={photos.length < 2} onClick={onContinue}>
          ไปจัดแนวรูป ({photos.length} รูป) →
        </button>
      </div>
      {photos.length === 1 && <p className="align-hint">ต้องมีอย่างน้อย 2 รูปถึงจะทำ timelapse ได้</p>}
    </section>
  );
}
