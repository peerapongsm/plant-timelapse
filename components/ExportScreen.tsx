"use client";

import { useMemo, useRef, useState } from "react";
import type { Photo, AlignmentMap, Fps } from "@/lib/types";
import { computeTimelapseFrames } from "@/lib/frames";
import { drawAlignedFrame, drawDateStamp } from "@/lib/render";
import { formatThaiDate } from "@/lib/format";
import { pickSupportedMimeType, recordTimelapse } from "@/lib/export-video";
import { canvasToPngBlob, triggerDownload } from "@/lib/export-png";

interface Props {
  photos: Photo[];
  alignment: AlignmentMap;
  fps: Fps;
  showDateStamp: boolean;
  onBack: () => void;
}

type VideoState = { status: "idle" } | { status: "recording"; drawn: number; total: number } | { status: "done"; url: string } | { status: "error"; message: string };

type PngState = { status: "idle" } | { status: "exporting"; done: number; total: number } | { status: "done" } | { status: "error"; message: string };

export function ExportScreen({ photos, alignment, fps, showDateStamp, onBack }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [videoState, setVideoState] = useState<VideoState>({ status: "idle" });
  const [pngState, setPngState] = useState<PngState>({ status: "idle" });

  const frames = useMemo(() => computeTimelapseFrames(photos, alignment), [photos, alignment]);
  const mimeType = useMemo(() => pickSupportedMimeType(), []);

  if (!frames) {
    return <p className="empty-state">ยังจัดแนวรูปไม่ครบ หรือรูปไม่มีพื้นที่ซ้อนทับกัน — กลับไปหน้าจัดแนว/พรีวิวก่อน</p>;
  }

  function drawFrameToCanvas(canvas: HTMLCanvasElement, index: number) {
    const photo = photos[index];
    const transform = frames!.transforms.get(photo.id);
    if (!transform) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawAlignedFrame(ctx, photo.image, transform, frames!.cropRect);
    if (showDateStamp) {
      drawDateStamp(ctx, formatThaiDate(photo.lastModified), canvas.width, canvas.height);
    }
  }

  async function handleExportVideo() {
    const canvas = canvasRef.current;
    if (!canvas || !frames || !mimeType) return;

    canvas.width = Math.round(frames.cropRect.width);
    canvas.height = Math.round(frames.cropRect.height);

    setVideoState({ status: "recording", drawn: 0, total: photos.length });
    try {
      const blob = await recordTimelapse({
        canvas,
        frameCount: photos.length,
        fps,
        mimeType,
        drawFrame: (index) => drawFrameToCanvas(canvas, index),
        onProgress: (drawn, total) => setVideoState({ status: "recording", drawn, total }),
      });
      const url = URL.createObjectURL(blob);
      setVideoState({ status: "done", url });
    } catch (err) {
      setVideoState({ status: "error", message: err instanceof Error ? err.message : "บันทึกวิดีโอไม่สำเร็จ" });
    }
  }

  async function handleExportPngFrames() {
    const canvas = canvasRef.current;
    if (!canvas || !frames) return;

    canvas.width = Math.round(frames.cropRect.width);
    canvas.height = Math.round(frames.cropRect.height);

    setPngState({ status: "exporting", done: 0, total: photos.length });
    for (let i = 0; i < photos.length; i++) {
      drawFrameToCanvas(canvas, i);
      try {
        const blob = await canvasToPngBlob(canvas);
        const num = String(i + 1).padStart(3, "0");
        triggerDownload(blob, `plant-timelapse-frame-${num}.png`);
      } catch (err) {
        setPngState({ status: "error", message: err instanceof Error ? err.message : "สร้าง PNG ไม่สำเร็จ" });
        return;
      }
      setPngState({ status: "exporting", done: i + 1, total: photos.length });
      // small gap so the browser doesn't block the sequence of downloads
      await new Promise((r) => setTimeout(r, 120));
    }
    setPngState({ status: "done" });
  }

  return (
    <section className="export-panel">
      <canvas ref={canvasRef} style={{ display: "none" }} />

      <div className="export-card">
        <h3>🎞️ วิดีโอ WebM</h3>
        {mimeType ? (
          <>
            <p className="align-hint">
              {photos.length} เฟรม · {fps} fps · ความละเอียด {Math.round(frames.cropRect.width)}×
              {Math.round(frames.cropRect.height)}px
            </p>
            <button
              type="button"
              className="btn btn-primary"
              disabled={videoState.status === "recording"}
              onClick={handleExportVideo}
            >
              {videoState.status === "recording" ? "กำลังบันทึก…" : "บันทึกวิดีโอ WebM"}
            </button>
            {videoState.status === "recording" && (
              <p className="export-progress-text">
                วาดเฟรม {videoState.drawn}/{videoState.total}…
              </p>
            )}
            {videoState.status === "done" && (
              <a className="btn btn-outline" href={videoState.url} download="plant-timelapse.webm">
                ⬇️ ดาวน์โหลด plant-timelapse.webm
              </a>
            )}
            {videoState.status === "error" && <p className="export-fallback-note">⚠️ {videoState.message}</p>}
          </>
        ) : (
          <p className="export-fallback-note">
            ⚠️ เบราว์เซอร์นี้ (มักเป็น Safari) ไม่รองรับการบันทึกวิดีโอ WebM ผ่าน MediaRecorder — ใช้ปุ่ม
            &quot;ดาวน์โหลดเฟรม PNG&quot; ด้านล่างแทน แล้วเอาไปตัดต่อเป็นวิดีโอด้วยโปรแกรมอื่นได้
          </p>
        )}
      </div>

      <div className="export-card">
        <h3>🖼️ เฟรม PNG ทีละรูป</h3>
        <p className="align-hint">ดาวน์โหลดรูปที่จัดแนว+ครอปแล้วทีละไฟล์ ({photos.length} ไฟล์) เผื่อเอาไปตัดต่อเอง</p>
        <button
          type="button"
          className="btn btn-outline"
          disabled={pngState.status === "exporting"}
          onClick={handleExportPngFrames}
        >
          {pngState.status === "exporting" ? "กำลังดาวน์โหลด…" : "ดาวน์โหลดเฟรม PNG ทั้งหมด"}
        </button>
        {pngState.status === "exporting" && (
          <p className="export-progress-text">
            ดาวน์โหลดแล้ว {pngState.done}/{pngState.total}…
          </p>
        )}
        {pngState.status === "done" && <p className="export-progress-text">✅ ดาวน์โหลดครบแล้ว</p>}
        {pngState.status === "error" && <p className="export-fallback-note">⚠️ {pngState.message}</p>}
      </div>

      <div className="align-actions">
        <button type="button" className="btn btn-outline" onClick={onBack}>
          ← กลับไปพรีวิว
        </button>
      </div>
    </section>
  );
}
