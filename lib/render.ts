import type { SimilarityTransform } from "./transform";
import type { Rect } from "./intersect";

/**
 * Draw an image transformed (scale+rotate+translate) into reference-space,
 * offset so that `cropRect`'s top-left lands at the canvas origin.
 *
 * Canvas 2D composes translate -> rotate -> scale so that a local image
 * point p is mapped to translate(rotate(scale(p))), which is exactly
 * p' = m*p + c from lib/transform.ts (uniform scale + rotation commute).
 */
export function drawAlignedFrame(
  ctx: CanvasRenderingContext2D,
  image: CanvasImageSource,
  transform: SimilarityTransform,
  cropRect: Rect
): void {
  ctx.save();
  ctx.translate(transform.tx - cropRect.x, transform.ty - cropRect.y);
  ctx.rotate(transform.rotation);
  ctx.scale(transform.scale, transform.scale);
  ctx.drawImage(image, 0, 0);
  ctx.restore();
}

export function drawDateStamp(
  ctx: CanvasRenderingContext2D,
  label: string,
  canvasWidth: number,
  canvasHeight: number
): void {
  const margin = 10;
  const paddingX = 10;
  const boxHeight = 26;

  ctx.save();
  ctx.font = "600 14px 'Noto Sans Thai', system-ui, sans-serif";
  const textWidth = ctx.measureText(label).width;
  const boxWidth = textWidth + paddingX * 2;

  ctx.fillStyle = "rgba(0, 0, 0, 0.55)";
  ctx.fillRect(canvasWidth - boxWidth - margin, canvasHeight - boxHeight - margin, boxWidth, boxHeight);

  ctx.fillStyle = "#ffffff";
  ctx.textBaseline = "middle";
  ctx.fillText(
    label,
    canvasWidth - boxWidth - margin + paddingX,
    canvasHeight - boxHeight / 2 - margin + 1
  );
  ctx.restore();
}
