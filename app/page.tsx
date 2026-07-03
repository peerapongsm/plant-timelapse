"use client";

import { useState } from "react";
import Link from "next/link";
import type { Photo, AlignmentMap, Fps } from "@/lib/types";
import { ImportScreen } from "@/components/ImportScreen";
import { AlignScreen } from "@/components/AlignScreen";
import { PreviewScreen } from "@/components/PreviewScreen";
import { ExportScreen } from "@/components/ExportScreen";

type Phase = "import" | "align" | "preview" | "export";

const STEPS: { phase: Phase; label: string }[] = [
  { phase: "import", label: "1. นำเข้ารูป" },
  { phase: "align", label: "2. จัดแนว" },
  { phase: "preview", label: "3. พรีวิว" },
  { phase: "export", label: "4. Export" },
];

export default function Home() {
  const [phase, setPhase] = useState<Phase>("import");
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [alignment, setAlignment] = useState<AlignmentMap>({});
  const [fps, setFps] = useState<Fps>(5);
  const [showDateStamp, setShowDateStamp] = useState(false);

  const maxReachedIndex = photos.length >= 2 ? (allAligned(photos, alignment) ? 3 : 1) : 0;

  function handlePhotosChange(next: Photo[]) {
    setPhotos(next);
    // drop alignment entries for photos that no longer exist
    setAlignment((prev) => {
      const ids = new Set(next.map((p) => p.id));
      const filtered: AlignmentMap = {};
      for (const [id, pts] of Object.entries(prev)) {
        if (ids.has(id)) filtered[id] = pts;
      }
      return filtered;
    });
  }

  return (
    <main>
      <Header />

      <nav className="step-indicator">
        {STEPS.map((s, i) => (
          <button
            key={s.phase}
            type="button"
            className={`step-pill${phase === s.phase ? " active" : ""}${i <= maxReachedIndex ? " done" : ""}`}
            disabled={i > maxReachedIndex}
            onClick={() => setPhase(s.phase)}
          >
            {s.label}
          </button>
        ))}
      </nav>

      {phase === "import" && (
        <ImportScreen photos={photos} onPhotosChange={handlePhotosChange} onContinue={() => setPhase("align")} />
      )}

      {phase === "align" && (
        <AlignScreen
          photos={photos}
          alignment={alignment}
          onAlignmentChange={setAlignment}
          onBack={() => setPhase("import")}
          onContinue={() => setPhase("preview")}
        />
      )}

      {phase === "preview" && (
        <PreviewScreen
          photos={photos}
          alignment={alignment}
          fps={fps}
          onFpsChange={setFps}
          showDateStamp={showDateStamp}
          onShowDateStampChange={setShowDateStamp}
          onBack={() => setPhase("align")}
          onContinue={() => setPhase("export")}
        />
      )}

      {phase === "export" && (
        <ExportScreen
          photos={photos}
          alignment={alignment}
          fps={fps}
          showDateStamp={showDateStamp}
          onBack={() => setPhase("preview")}
        />
      )}

      <Footer />
    </main>
  );
}

function allAligned(photos: Photo[], alignment: AlignmentMap): boolean {
  return photos.length > 0 && photos.every((p) => alignment[p.id]);
}

function Header() {
  return (
    <header className="app-header">
      <h1>🌱 Plant Cam Timelapse</h1>
      <p>จัดแนวรูปต้นไม้ที่ถ่ายเอียงคนละทางให้ตรงกัน แล้วรวมเป็นวิดีโอ timelapse — ทั้งหมดทำงานในเครื่องคุณ</p>
      <div className="nav-buttons">
        <Link href="/method/" className="btn btn-outline btn-sm">
          ทำงานยังไง?
        </Link>
      </div>
    </header>
  );
}

function Footer() {
  return (
    <footer className="app-footer">
      <p>Plant Cam Timelapse · จัดแนวด้วย similarity transform 2 จุด · ไม่มีการอัปโหลดรูปไปไหน</p>
    </footer>
  );
}
