import type { Point } from "./transform";

/**
 * "object-fit: contain" style scaling of a source image into a box,
 * plus the coordinate conversions needed to translate clicks on the
 * displayed (scaled) canvas back into original image pixel space.
 */

export interface ContainFit {
  scale: number;
  offsetX: number;
  offsetY: number;
  drawWidth: number;
  drawHeight: number;
}

export function computeContainFit(
  srcWidth: number,
  srcHeight: number,
  boxWidth: number,
  boxHeight: number
): ContainFit {
  if (srcWidth <= 0 || srcHeight <= 0 || boxWidth <= 0 || boxHeight <= 0) {
    return { scale: 1, offsetX: 0, offsetY: 0, drawWidth: 0, drawHeight: 0 };
  }
  const scale = Math.min(boxWidth / srcWidth, boxHeight / srcHeight);
  const drawWidth = srcWidth * scale;
  const drawHeight = srcHeight * scale;
  return {
    scale,
    offsetX: (boxWidth - drawWidth) / 2,
    offsetY: (boxHeight - drawHeight) / 2,
    drawWidth,
    drawHeight,
  };
}

export function canvasToImagePoint(canvasPoint: Point, fit: ContainFit): Point {
  return {
    x: (canvasPoint.x - fit.offsetX) / fit.scale,
    y: (canvasPoint.y - fit.offsetY) / fit.scale,
  };
}

export function imageToCanvasPoint(imagePoint: Point, fit: ContainFit): Point {
  return {
    x: imagePoint.x * fit.scale + fit.offsetX,
    y: imagePoint.y * fit.scale + fit.offsetY,
  };
}
