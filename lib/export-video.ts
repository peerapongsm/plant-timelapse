/**
 * Thin MediaRecorder wiring for exporting the aligned+cropped timelapse
 * as WebM. Not unit tested (canvas/MediaRecorder are real-browser APIs) —
 * see spec §5: "Canvas/MediaRecorder wiring thin manual".
 */

const CANDIDATE_MIME_TYPES = ["video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm"];

/** Returns the first supported WebM mime type, or null if none (e.g. Safari). */
export function pickSupportedMimeType(): string | null {
  if (typeof MediaRecorder === "undefined") return null;
  for (const type of CANDIDATE_MIME_TYPES) {
    if (MediaRecorder.isTypeSupported(type)) return type;
  }
  return null;
}

export interface RecordTimelapseOptions {
  canvas: HTMLCanvasElement;
  frameCount: number;
  fps: number;
  mimeType: string;
  /** Called synchronously to render frame `index` onto `canvas` before it is captured. */
  drawFrame: (index: number) => void;
  onProgress?: (framesDrawn: number, frameCount: number) => void;
}

interface CaptureStreamCanvas extends HTMLCanvasElement {
  captureStream(frameRate?: number): MediaStream;
}

export function recordTimelapse({
  canvas,
  frameCount,
  fps,
  mimeType,
  drawFrame,
  onProgress,
}: RecordTimelapseOptions): Promise<Blob> {
  return new Promise((resolve, reject) => {
    if (frameCount <= 0) {
      reject(new Error("ไม่มีเฟรมให้ export"));
      return;
    }

    const stream = (canvas as CaptureStreamCanvas).captureStream(fps);
    const recorder = new MediaRecorder(stream, { mimeType });
    const chunks: BlobPart[] = [];

    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunks.push(e.data);
    };
    recorder.onerror = () => reject(new Error("บันทึกวิดีโอไม่สำเร็จ"));
    recorder.onstop = () => resolve(new Blob(chunks, { type: mimeType }));

    const intervalMs = 1000 / fps;
    let frame = 0;
    drawFrame(frame);
    onProgress?.(1, frameCount);
    recorder.start();

    const timer = setInterval(() => {
      frame += 1;
      if (frame >= frameCount) {
        clearInterval(timer);
        // give the recorder one more interval to capture the final frame
        setTimeout(() => recorder.stop(), intervalMs);
        return;
      }
      drawFrame(frame);
      onProgress?.(frame + 1, frameCount);
    }, intervalMs);
  });
}
