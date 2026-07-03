import { describe, it, expect } from "vitest";
import { computeContainFit, canvasToImagePoint, imageToCanvasPoint } from "./fit";

describe("computeContainFit", () => {
  it("scales a wider-than-box image to fit width", () => {
    const fit = computeContainFit(200, 100, 100, 100);
    expect(fit.scale).toBeCloseTo(0.5, 9);
    expect(fit.drawWidth).toBeCloseTo(100, 9);
    expect(fit.drawHeight).toBeCloseTo(50, 9);
    expect(fit.offsetX).toBeCloseTo(0, 9);
    expect(fit.offsetY).toBeCloseTo(25, 9);
  });

  it("scales a taller-than-box image to fit height", () => {
    const fit = computeContainFit(100, 200, 100, 100);
    expect(fit.scale).toBeCloseTo(0.5, 9);
    expect(fit.offsetX).toBeCloseTo(25, 9);
    expect(fit.offsetY).toBeCloseTo(0, 9);
  });
});

describe("canvasToImagePoint / imageToCanvasPoint round trip", () => {
  it("round-trips an arbitrary point through the fit", () => {
    const fit = computeContainFit(400, 300, 200, 200);
    const original = { x: 123.4, y: 56.7 };
    const canvasPt = imageToCanvasPoint(original, fit);
    const back = canvasToImagePoint(canvasPt, fit);
    expect(back.x).toBeCloseTo(original.x, 9);
    expect(back.y).toBeCloseTo(original.y, 9);
  });
});
