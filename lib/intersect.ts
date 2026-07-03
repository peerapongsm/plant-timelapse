import { applyTransform, type SimilarityTransform } from "./transform";

/**
 * Common crop rect = intersection of the "safe" axis-aligned area of every
 * transformed frame.
 *
 * Each frame's image, after applying its similarity transform, occupies a
 * (possibly rotated) rectangle in the shared reference coordinate space.
 * The axis-aligned crop we can safely play back must never show pixels
 * outside that rotated rectangle for ANY frame, so for each frame we first
 * compute the largest axis-aligned rectangle inscribed in its rotated
 * bounds (centered on the same center), then intersect those axis-aligned
 * rects across all frames.
 */

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface FrameBounds {
  width: number; // original (untransformed) image width
  height: number; // original (untransformed) image height
  transform: SimilarityTransform;
}

/**
 * Largest axis-aligned rectangle inscribed in a `width` x `height`
 * rectangle rotated by `rotation` radians about its own center.
 * Closed-form solution (see e.g. the classic "rotated rect crop" formula).
 */
function largestInscribedAxisAlignedRect(
  width: number,
  height: number,
  rotation: number
): { width: number; height: number } {
  const sinA = Math.abs(Math.sin(rotation));
  const cosA = Math.abs(Math.cos(rotation));

  const widthIsLonger = width >= height;
  const sideLong = widthIsLonger ? width : height;
  const sideShort = widthIsLonger ? height : width;

  if (sideShort <= 2 * sinA * cosA * sideLong || Math.abs(sinA - cosA) < 1e-10) {
    // half-constrained case (e.g. square rotated 45deg)
    const x = 0.5 * sideShort;
    return widthIsLonger
      ? { width: x / sinA, height: x / cosA }
      : { width: x / cosA, height: x / sinA };
  }

  const cos2A = cosA * cosA - sinA * sinA;
  return {
    width: (width * cosA - height * sinA) / cos2A,
    height: (height * cosA - width * sinA) / cos2A,
  };
}

function frameToRect(frame: FrameBounds): Rect {
  const scaledWidth = frame.width * frame.transform.scale;
  const scaledHeight = frame.height * frame.transform.scale;
  const inscribed = largestInscribedAxisAlignedRect(
    scaledWidth,
    scaledHeight,
    frame.transform.rotation
  );
  const center = applyTransform(
    { x: frame.width / 2, y: frame.height / 2 },
    frame.transform
  );

  return {
    x: center.x - inscribed.width / 2,
    y: center.y - inscribed.height / 2,
    width: inscribed.width,
    height: inscribed.height,
  };
}

export function computeCommonCropRect(frames: FrameBounds[]): Rect {
  if (frames.length === 0) {
    throw new Error("computeCommonCropRect requires at least one frame");
  }

  const rects = frames.map(frameToRect);

  let left = -Infinity;
  let top = -Infinity;
  let right = Infinity;
  let bottom = Infinity;

  for (const r of rects) {
    left = Math.max(left, r.x);
    top = Math.max(top, r.y);
    right = Math.min(right, r.x + r.width);
    bottom = Math.min(bottom, r.y + r.height);
  }

  return {
    x: left,
    y: top,
    width: Math.max(0, right - left),
    height: Math.max(0, bottom - top),
  };
}
