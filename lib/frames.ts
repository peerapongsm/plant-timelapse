import type { Photo, AlignmentMap } from "./types";
import { computeSimilarityTransform, type SimilarityTransform } from "./transform";
import { computeCommonCropRect, type Rect } from "./intersect";

export interface TimelapseFrames {
  transforms: Map<string, SimilarityTransform>;
  cropRect: Rect;
}

/**
 * Pure combination of the transform + intersect math: derive each photo's
 * similarity transform into the reference photo's coordinate space, then
 * the common crop rect across all of them. Returns null if any photo is
 * missing its 2 alignment points, or if there is no shared crop area.
 */
export function computeTimelapseFrames(photos: Photo[], alignment: AlignmentMap): TimelapseFrames | null {
  if (photos.length === 0) return null;

  const referencePoints = alignment[photos[0].id];
  if (!referencePoints) return null;

  const transforms = new Map<string, SimilarityTransform>();
  for (const photo of photos) {
    const points = alignment[photo.id];
    if (!points) return null;
    transforms.set(
      photo.id,
      computeSimilarityTransform(points.p1, points.p2, referencePoints.p1, referencePoints.p2)
    );
  }

  let cropRect: Rect;
  try {
    cropRect = computeCommonCropRect(
      photos.map((p) => ({ width: p.width, height: p.height, transform: transforms.get(p.id)! }))
    );
  } catch {
    return null;
  }

  if (cropRect.width < 1 || cropRect.height < 1) return null;

  return { transforms, cropRect };
}
