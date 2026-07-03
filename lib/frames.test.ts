import { describe, it, expect } from "vitest";
import { computeTimelapseFrames } from "./frames";
import type { Photo, AlignmentMap } from "./types";

function fakePhoto(id: string, width: number, height: number): Photo {
  return {
    id,
    file: {} as File,
    objectUrl: `blob:${id}`,
    image: {} as HTMLImageElement,
    lastModified: 0,
    width,
    height,
  };
}

describe("computeTimelapseFrames", () => {
  it("returns null when any photo is missing alignment points", () => {
    const photos = [fakePhoto("a", 100, 100), fakePhoto("b", 100, 100)];
    const alignment: AlignmentMap = {
      a: { p1: { x: 0, y: 0 }, p2: { x: 10, y: 0 } },
    };
    expect(computeTimelapseFrames(photos, alignment)).toBeNull();
  });

  it("computes an identity transform for the reference photo", () => {
    const photos = [fakePhoto("a", 100, 100), fakePhoto("b", 100, 100)];
    const alignment: AlignmentMap = {
      a: { p1: { x: 10, y: 10 }, p2: { x: 90, y: 10 } },
      b: { p1: { x: 10, y: 10 }, p2: { x: 90, y: 10 } },
    };
    const frames = computeTimelapseFrames(photos, alignment);
    expect(frames).not.toBeNull();
    const refTransform = frames!.transforms.get("a")!;
    expect(refTransform.scale).toBeCloseTo(1, 9);
    expect(refTransform.rotation).toBeCloseTo(0, 9);
    expect(refTransform.tx).toBeCloseTo(0, 9);
    expect(refTransform.ty).toBeCloseTo(0, 9);
  });

  it("returns null when the aligned frames share no overlapping area", () => {
    const photos = [fakePhoto("a", 10, 10), fakePhoto("b", 10, 10)];
    const alignment: AlignmentMap = {
      a: { p1: { x: 0, y: 0 }, p2: { x: 10, y: 0 } },
      // photo b's clicked points sit at the same relative offset/scale as
      // a's (so scale=1, rotation=0), but far from b's own image content —
      // this pushes frame b's crop rect entirely outside frame a's.
      b: { p1: { x: 1000, y: 1000 }, p2: { x: 1010, y: 1000 } },
    };
    const frames = computeTimelapseFrames(photos, alignment);
    expect(frames).toBeNull();
  });

  it("produces a sensible crop rect for two identically-aligned photos", () => {
    const photos = [fakePhoto("a", 100, 80), fakePhoto("b", 100, 80)];
    const alignment: AlignmentMap = {
      a: { p1: { x: 20, y: 20 }, p2: { x: 80, y: 20 } },
      b: { p1: { x: 20, y: 20 }, p2: { x: 80, y: 20 } },
    };
    const frames = computeTimelapseFrames(photos, alignment);
    expect(frames).not.toBeNull();
    expect(frames!.cropRect.width).toBeCloseTo(100, 9);
    expect(frames!.cropRect.height).toBeCloseTo(80, 9);
  });
});
