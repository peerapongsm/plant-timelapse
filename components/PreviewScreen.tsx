"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { Photo, AlignmentMap, Fps } from "@/lib/types";
import { FPS_OPTIONS } from "@/lib/types";
import { computeTimelapseFrames } from "@/lib/frames";
import { drawAlignedFrame, drawDateStamp } from "@/lib/render";
import { formatThaiDate } from "@/lib/format";

interface Props {
  photos: Photo[];
  alignment: AlignmentMap;
  fps: Fps;
  onFpsChange: (fps: Fps) => void;
  showDateStamp: boolean;
  onShowDateStampChange: (show: boolean) => void;
  onBack: () => void;
  onContinue: () => void;
}

export function PreviewScreen({
  photos,
  alignment,
  fps,
  onFpsChange,
  showDateStamp,
  onShowDateStampChange,
  onBack,
  onContinue,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [frameIndex, setFrameIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);

  const allAligned = photos.length > 0 && photos.every((p) => alignment[p.id]);
  const frames = useMemo(
    () => (allAligned ? computeTimelapseFrames(photos, alignment) : null),
    [allAligned, photos, alignment]
  );

  useEffect(() => {
    if (!isPlaying || !frames) return;
    const id = setInterval(() => {
      setFrameIndex((i) => (i + 1) % photos.length);
    }, 1000 / fps);
    return () => clearInterval(id);
  }, [isPlaying, fps, photos.length, frames]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !frames) return;
    const photo = photos[frameIndex];
    const transform = frames.transforms.get(photo.id);
    if (!transform) return;

    const { cropRect } = frames;
    canvas.width = Math.max(1, Math.round(cropRect.width));
    canvas.height = Math.max(1, Math.round(cropRect.height));

    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawAlignedFrame(ctx, photo.image, transform, cropRect);
    if (showDateStamp) {
      drawDateStamp(ctx, formatThaiDate(photo.lastModified), canvas.width, canvas.height);
    }
  }, [frames, frameIndex, photos, showDateStamp]);

  if (!allAligned) {
    return <p className="empty-state">ยังจัดแนวรูปไม่ครบ — กลับไปหน้าจัดแนวก่อน</p>;
  }

  if (!frames) {
    return (
      <div className="export-panel">
        <p className="export-fallback-note">
          ⚠️ รูปหลังจัดแนวไม่มีพื้นที่ที่ซ้อนทับกันเลย (จุดอ้างอิงอาจคลาดเคลื่อนมากไป) ลองกลับไปแก้จุดอ้างอิงในหน้าจัดแนว
        </p>
        <button type="button" className="btn btn-outline" onClick={onBack}>
          ← กลับไปจัดแนวรูป
        </button>
      </div>
    );
  }

  return (
    <section className="preview-screen">
      <div className="preview-layout">
        <div className="preview-canvas-wrap">
          <canvas ref={canvasRef} />
        </div>

        <div className="preview-controls">
          <div className="preview-scrub">
            <input
              type="range"
              min={0}
              max={photos.length - 1}
              value={frameIndex}
              onChange={(e) => {
                setIsPlaying(false);
                setFrameIndex(Number(e.target.value));
              }}
            />
          </div>

          <div className="preview-toolbar">
            <button type="button" className="btn btn-outline" onClick={() => setIsPlaying((p) => !p)}>
              {isPlaying ? "⏸ หยุด" : "▶ เล่น"}
            </button>

            <div className="fps-group">
              {FPS_OPTIONS.map((f) => (
                <button key={f} type="button" aria-pressed={fps === f} onClick={() => onFpsChange(f)}>
                  {f} fps
                </button>
              ))}
            </div>

            <label className="toggle-row">
              <input
                type="checkbox"
                checked={showDateStamp}
                onChange={(e) => onShowDateStampChange(e.target.checked)}
              />
              ประทับวันที่มุมภาพ
            </label>
          </div>

          <p className="align-hint">
            เฟรมที่ {frameIndex + 1}/{photos.length} · ความละเอียด {Math.round(frames.cropRect.width)}×
            {Math.round(frames.cropRect.height)}px
          </p>
        </div>
      </div>

      <div className="align-actions">
        <button type="button" className="btn btn-outline" onClick={onBack}>
          ← กลับไปจัดแนวรูป
        </button>
        <button type="button" className="btn btn-primary" onClick={onContinue}>
          ไป export →
        </button>
      </div>
    </section>
  );
}
