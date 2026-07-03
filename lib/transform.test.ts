import { describe, it, expect } from "vitest";
import { computeSimilarityTransform, applyTransform, type Point } from "./transform";

const EPS = 1e-9;

function expectPointClose(actual: Point, expected: Point, eps = EPS) {
  expect(Math.abs(actual.x - expected.x)).toBeLessThan(eps);
  expect(Math.abs(actual.y - expected.y)).toBeLessThan(eps);
}

describe("computeSimilarityTransform", () => {
  it("pure translation: scale 1, rotation 0, tx/ty = shift", () => {
    const a1: Point = { x: 0, y: 0 };
    const a2: Point = { x: 1, y: 0 };
    const b1: Point = { x: 5, y: 5 };
    const b2: Point = { x: 6, y: 5 };

    const t = computeSimilarityTransform(a1, a2, b1, b2);

    expect(t.scale).toBeCloseTo(1, 12);
    expect(t.rotation).toBeCloseTo(0, 12);
    expect(t.tx).toBeCloseTo(5, 12);
    expect(t.ty).toBeCloseTo(5, 12);
  });

  it("90 degree rotation about origin, no scale/translation", () => {
    const a1: Point = { x: 0, y: 0 };
    const a2: Point = { x: 1, y: 0 };
    const b1: Point = { x: 0, y: 0 };
    const b2: Point = { x: 0, y: 1 };

    const t = computeSimilarityTransform(a1, a2, b1, b2);

    expect(t.scale).toBeCloseTo(1, 12);
    expect(t.rotation).toBeCloseTo(Math.PI / 2, 12);
    expect(t.tx).toBeCloseTo(0, 12);
    expect(t.ty).toBeCloseTo(0, 12);
  });

  it("2x uniform scale, no rotation/translation", () => {
    const a1: Point = { x: 0, y: 0 };
    const a2: Point = { x: 1, y: 0 };
    const b1: Point = { x: 0, y: 0 };
    const b2: Point = { x: 2, y: 0 };

    const t = computeSimilarityTransform(a1, a2, b1, b2);

    expect(t.scale).toBeCloseTo(2, 12);
    expect(t.rotation).toBeCloseTo(0, 12);
    expect(t.tx).toBeCloseTo(0, 12);
    expect(t.ty).toBeCloseTo(0, 12);
  });

  it("combined scale + rotation + translation, known answer", () => {
    // scale 2, rotate 90deg CCW (in the math sense used by applyTransform),
    // then translate by (3, 4).
    // a1=(0,0) -> b1=(3,4); a2=(1,0) -> rotate 90 + scale 2 => (0,2), + translate => (3,6)
    const a1: Point = { x: 0, y: 0 };
    const a2: Point = { x: 1, y: 0 };
    const b1: Point = { x: 3, y: 4 };
    const b2: Point = { x: 3, y: 6 };

    const t = computeSimilarityTransform(a1, a2, b1, b2);

    expect(t.scale).toBeCloseTo(2, 12);
    expect(t.rotation).toBeCloseTo(Math.PI / 2, 12);
    expect(t.tx).toBeCloseTo(3, 12);
    expect(t.ty).toBeCloseTo(4, 12);
  });

  it("round-trip: applying the computed transform lands a1,a2 exactly on b1,b2", () => {
    const a1: Point = { x: 12.3, y: -4.7 };
    const a2: Point = { x: -8.1, y: 20.9 };
    const b1: Point = { x: 100.2, y: 55.4 };
    const b2: Point = { x: 40.9, y: 130.1 };

    const t = computeSimilarityTransform(a1, a2, b1, b2);

    expectPointClose(applyTransform(a1, t), b1);
    expectPointClose(applyTransform(a2, t), b2);
  });

  it("round-trip with arbitrary non-axis-aligned points", () => {
    const a1: Point = { x: 50, y: 60 };
    const a2: Point = { x: 200, y: 90 };
    const b1: Point = { x: 55, y: 58 };
    const b2: Point = { x: 210, y: 95 };

    const t = computeSimilarityTransform(a1, a2, b1, b2);

    expectPointClose(applyTransform(a1, t), b1);
    expectPointClose(applyTransform(a2, t), b2);
  });

  it("identity mapping when source and target points are identical", () => {
    const a1: Point = { x: 10, y: 20 };
    const a2: Point = { x: 30, y: 40 };

    const t = computeSimilarityTransform(a1, a2, a1, a2);

    expect(t.scale).toBeCloseTo(1, 12);
    expect(t.rotation).toBeCloseTo(0, 12);
    expect(t.tx).toBeCloseTo(0, 12);
    expect(t.ty).toBeCloseTo(0, 12);
  });
});

describe("applyTransform", () => {
  it("applies identity transform unchanged", () => {
    const p: Point = { x: 7, y: -3 };
    const result = applyTransform(p, { scale: 1, rotation: 0, tx: 0, ty: 0 });
    expectPointClose(result, p);
  });

  it("applies scale then rotation then translation in the correct order", () => {
    // scale 3, rotate 180deg, translate (1,1)
    const p: Point = { x: 1, y: 0 };
    const result = applyTransform(p, { scale: 3, rotation: Math.PI, tx: 1, ty: 1 });
    // scale -> (3,0), rotate 180 -> (-3,0), translate -> (-2,1)
    expectPointClose(result, { x: -2, y: 1 });
  });
});
