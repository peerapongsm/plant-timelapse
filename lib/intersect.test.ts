import { describe, it, expect } from "vitest";
import { computeCommonCropRect, type FrameBounds } from "./intersect";
import { applyTransform } from "./transform";

describe("computeCommonCropRect", () => {
  it("single untransformed image: crop = full image bounds", () => {
    const frames: FrameBounds[] = [
      { width: 100, height: 80, transform: { scale: 1, rotation: 0, tx: 0, ty: 0 } },
    ];
    const rect = computeCommonCropRect(frames);
    expect(rect.x).toBeCloseTo(0, 9);
    expect(rect.y).toBeCloseTo(0, 9);
    expect(rect.width).toBeCloseTo(100, 9);
    expect(rect.height).toBeCloseTo(80, 9);
  });

  it("two images offset by pure translation: crop = overlap region", () => {
    const frames: FrameBounds[] = [
      { width: 100, height: 100, transform: { scale: 1, rotation: 0, tx: 0, ty: 0 } },
      { width: 100, height: 100, transform: { scale: 1, rotation: 0, tx: 10, ty: 5 } },
    ];
    const rect = computeCommonCropRect(frames);
    // image A occupies [0,100]x[0,100], image B occupies [10,110]x[5,105]
    // overlap = [10,100]x[5,100]
    expect(rect.x).toBeCloseTo(10, 9);
    expect(rect.y).toBeCloseTo(5, 9);
    expect(rect.width).toBeCloseTo(90, 9);
    expect(rect.height).toBeCloseTo(95, 9);
  });

  it("uniform 2x scale shrinks the crop proportionally", () => {
    const frames: FrameBounds[] = [
      { width: 100, height: 100, transform: { scale: 1, rotation: 0, tx: 0, ty: 0 } },
      { width: 100, height: 100, transform: { scale: 2, rotation: 0, tx: 0, ty: 0 } },
    ];
    const rect = computeCommonCropRect(frames);
    // image A occupies [0,100]x[0,100]; image B (scaled 2x from origin) occupies [0,200]x[0,200]
    // overlap = [0,100]x[0,100]
    expect(rect.x).toBeCloseTo(0, 9);
    expect(rect.y).toBeCloseTo(0, 9);
    expect(rect.width).toBeCloseTo(100, 9);
    expect(rect.height).toBeCloseTo(100, 9);
  });

  it("45 degree rotated square: inscribed axis-aligned rect is half the diagonal-derived size", () => {
    // A unit square rotated 45 degrees about its own center has largest
    // inscribed axis-aligned square of side = W / sqrt(2) (classic result
    // for a square, since cos(45)=sin(45)).
    const size = 100;
    const frames: FrameBounds[] = [
      {
        width: size,
        height: size,
        transform: { scale: 1, rotation: Math.PI / 4, tx: 0, ty: 0 },
      },
    ];
    const rect = computeCommonCropRect(frames);
    const expectedSide = size / Math.sqrt(2);
    expect(rect.width).toBeCloseTo(expectedSide, 6);
    expect(rect.height).toBeCloseTo(expectedSide, 6);
  });

  it("inscribed rect is centered on the transformed image center, even under rotation", () => {
    const size = 100;
    const transform = { scale: 1, rotation: Math.PI / 4, tx: 0, ty: 0 };
    const frames: FrameBounds[] = [{ width: size, height: size, transform }];
    const rect = computeCommonCropRect(frames);
    const transformedCenter = applyTransform({ x: size / 2, y: size / 2 }, transform);
    expect(rect.x + rect.width / 2).toBeCloseTo(transformedCenter.x, 6);
    expect(rect.y + rect.height / 2).toBeCloseTo(transformedCenter.y, 6);
  });

  it("throws when there are no frames", () => {
    expect(() => computeCommonCropRect([])).toThrow();
  });

  it("returns a zero-area rect (not negative) when frames do not overlap at all", () => {
    const frames: FrameBounds[] = [
      { width: 10, height: 10, transform: { scale: 1, rotation: 0, tx: 0, ty: 0 } },
      { width: 10, height: 10, transform: { scale: 1, rotation: 0, tx: 1000, ty: 1000 } },
    ];
    const rect = computeCommonCropRect(frames);
    expect(rect.width).toBe(0);
    expect(rect.height).toBe(0);
  });
});
