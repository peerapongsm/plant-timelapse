"use client";

import { useEffect, useRef, useState } from "react";
import type { Photo, AlignmentPoints } from "@/lib/types";
import { computeContainFit, canvasToImagePoint, imageToCanvasPoint } from "@/lib/fit";
import type { Point } from "@/lib/transform";

const BOX_WIDTH = 800;
const BOX_HEIGHT = 560;

interface Props {
  photo: Photo;
  /** Reference photo shown underneath at reduced opacity, to help find matching features. Omit for the reference photo itself. */
  overlayPhoto?: Photo;
  overlayPoints?: AlignmentPoints | null;
  points: AlignmentPoints | null;
  onPointsChange: (points: AlignmentPoints | null) => void;
}

function drawMarker(ctx: CanvasRenderingContext2D, p: Point, label: string, color: string) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(p.x, p.y, 8, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.globalAlpha = 0.85;
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.strokeStyle = "#2f4a35";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 11px sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(label, p.x, p.y);
  ctx.restore();
}

export function AlignPhotoCanvas({ photo, overlayPhoto, overlayPoints, points, onPointsChange }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  // first click of a new pair, not yet committed to `points`
  const [pending, setPending] = useState<Point | null>(null);

  const mainFit = computeContainFit(photo.width, photo.height, BOX_WIDTH, BOX_HEIGHT);
  const overlayFit = overlayPhoto
    ? computeContainFit(overlayPhoto.width, overlayPhoto.height, BOX_WIDTH, BOX_HEIGHT)
    : null;

  // Any external change to which photo we're on, or a points update that
  // didn't originate from our own second-click (e.g. the "copy from
  // previous" button), should discard a stale pending first click.
  useEffect(() => {
    setPending(null);
  }, [photo.id, points]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = BOX_WIDTH;
    canvas.height = BOX_HEIGHT;
    ctx.clearRect(0, 0, BOX_WIDTH, BOX_HEIGHT);
    ctx.fillStyle = "#eef3f2";
    ctx.fillRect(0, 0, BOX_WIDTH, BOX_HEIGHT);

    // current photo (fully opaque) — this is what the user clicks on
    ctx.drawImage(photo.image, mainFit.offsetX, mainFit.offsetY, mainFit.drawWidth, mainFit.drawHeight);

    // onion-skin: reference photo layered on top, semi-transparent
    if (overlayPhoto && overlayFit) {
      ctx.globalAlpha = 0.4;
      ctx.drawImage(
        overlayPhoto.image,
        overlayFit.offsetX,
        overlayFit.offsetY,
        overlayFit.drawWidth,
        overlayFit.drawHeight
      );
      ctx.globalAlpha = 1;

      if (overlayPoints) {
        const p1 = imageToCanvasPoint(overlayPoints.p1, overlayFit);
        const p2 = imageToCanvasPoint(overlayPoints.p2, overlayFit);
        drawMarker(ctx, p1, "1", "#4fbf7a");
        drawMarker(ctx, p2, "2", "#4fbf7a");
      }
    }

    if (pending) {
      // mid-sequence: show only the freshly-placed first point
      drawMarker(ctx, imageToCanvasPoint(pending, mainFit), "1", "#e6ac2e");
    } else if (points) {
      const p1 = imageToCanvasPoint(points.p1, mainFit);
      const p2 = imageToCanvasPoint(points.p2, mainFit);
      drawMarker(ctx, p1, "1", "#e6ac2e");
      drawMarker(ctx, p2, "2", "#e6ac2e");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [photo, overlayPhoto, overlayPoints, points, pending]);

  function handleClick(e: React.MouseEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const canvasPoint: Point = {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
    const imagePoint = canvasToImagePoint(canvasPoint, mainFit);

    if (pending === null) {
      // first click of a new pair (rendering already prefers `pending`
      // over the old committed `points`, so no need to clear it here)
      setPending(imagePoint);
    } else {
      onPointsChange({ p1: pending, p2: imagePoint });
      setPending(null);
    }
  }

  return (
    <div className="align-canvas-wrap">
      <canvas ref={canvasRef} onClick={handleClick} width={BOX_WIDTH} height={BOX_HEIGHT} />
    </div>
  );
}
