"use client";

import { useState } from "react";
import type { Photo, AlignmentMap } from "@/lib/types";
import { AlignPhotoCanvas } from "./AlignPhotoCanvas";

interface Props {
  photos: Photo[];
  alignment: AlignmentMap;
  onAlignmentChange: (alignment: AlignmentMap) => void;
  onBack: () => void;
  onContinue: () => void;
}

export function AlignScreen({ photos, alignment, onAlignmentChange, onBack, onContinue }: Props) {
  const [activeIndex, setActiveIndex] = useState(0);

  const activePhoto = photos[activeIndex];
  const isReference = activeIndex === 0;
  const referencePhoto = photos[0];
  const referencePoints = alignment[referencePhoto?.id] ?? null;
  const previousPhoto = activeIndex > 0 ? photos[activeIndex - 1] : null;

  const doneCount = photos.filter((p) => alignment[p.id]).length;
  const allDone = photos.length > 0 && doneCount === photos.length;

  if (!activePhoto) {
    return <p className="empty-state">ยังไม่มีรูป — กลับไปหน้านำเข้ารูปก่อน</p>;
  }

  function setPointsFor(photoId: string, points: AlignmentMap[string] | null) {
    const next = { ...alignment };
    if (points) next[photoId] = points;
    else delete next[photoId];
    onAlignmentChange(next);
  }

  function copyFromPrevious() {
    if (!previousPhoto) return;
    const prevPoints = alignment[previousPhoto.id];
    if (!prevPoints) return;
    setPointsFor(activePhoto.id, { p1: { ...prevPoints.p1 }, p2: { ...prevPoints.p2 } });
  }

  function goToNextUnaligned() {
    const nextIndex = photos.findIndex((p, i) => i > activeIndex && !alignment[p.id]);
    if (nextIndex !== -1) {
      setActiveIndex(nextIndex);
    } else if (activeIndex < photos.length - 1) {
      setActiveIndex(activeIndex + 1);
    }
  }

  return (
    <section className="align-screen">
      <div className="align-progress">
        <span>
          จัดแนวแล้ว {doneCount}/{photos.length} รูป
        </span>
        <div className="align-progress-bar">
          <div
            className="align-progress-fill"
            style={{ width: `${photos.length ? (doneCount / photos.length) * 100 : 0}%` }}
          />
        </div>
      </div>

      <div className="align-layout">
        <div className="align-sidebar">
          {photos.map((photo, index) => (
            <button
              key={photo.id}
              type="button"
              className={`align-thumb${index === activeIndex ? " active" : ""}`}
              onClick={() => setActiveIndex(index)}
            >
              <img src={photo.objectUrl} alt={photo.file.name} />
              <span>{index === 0 ? "อ้างอิง" : `#${index + 1}`}</span>
              <span className="align-thumb-status">{alignment[photo.id] ? "✅" : "⬜"}</span>
            </button>
          ))}
        </div>

        <div className="align-main">
          <p className="align-hint">
            {isReference
              ? "คลิก 2 จุดอ้างอิงถาวรบนรูปนี้ (เช่น ขอบกระถางซ้าย-ขวา) — ทุกรูปอื่นจะจัดแนวให้ตรงกับจุดนี้"
              : "คลิกจุดเดิม 2 จุดบนรูปนี้ ตามลำดับเดียวกับรูปอ้างอิง (เส้นโปร่งคือรูปอ้างอิงทับไว้ช่วยเทียบ)"}
          </p>

          <AlignPhotoCanvas
            key={activePhoto.id}
            photo={activePhoto}
            overlayPhoto={isReference ? undefined : referencePhoto}
            overlayPoints={isReference ? undefined : referencePoints}
            points={alignment[activePhoto.id] ?? null}
            onPointsChange={(points) => setPointsFor(activePhoto.id, points)}
          />

          <div className="align-actions">
            <button
              type="button"
              className="btn btn-outline"
              disabled={activeIndex === 0}
              onClick={() => setActiveIndex(activeIndex - 1)}
            >
              ← รูปก่อนหน้า
            </button>
            {!isReference && (
              <button
                type="button"
                className="btn btn-outline"
                disabled={!previousPhoto || !alignment[previousPhoto.id]}
                onClick={copyFromPrevious}
              >
                📋 copy จุดจากรูปก่อนหน้า
              </button>
            )}
            <button
              type="button"
              className="btn btn-outline"
              disabled={activeIndex === photos.length - 1}
              onClick={goToNextUnaligned}
            >
              รูปถัดไป →
            </button>
          </div>
        </div>
      </div>

      <div className="align-actions">
        <button type="button" className="btn btn-outline" onClick={onBack}>
          ← กลับไปนำเข้ารูป
        </button>
        <button type="button" className="btn btn-primary" disabled={!allDone} onClick={onContinue}>
          ไปพรีวิว →
        </button>
      </div>
    </section>
  );
}
