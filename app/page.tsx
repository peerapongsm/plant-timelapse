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
            <GrowthIcon phase={s.phase} />
            <span>{s.label}</span>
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

function GrowthIcon({ phase }: { phase: Phase }) {
  const common = {
    className: "step-icon",
    viewBox: "0 0 24 24",
    width: 18,
    height: 18,
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.6,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };
  switch (phase) {
    case "import":
      // seed
      return (
        <svg {...common}>
          <ellipse cx="12" cy="13" rx="5" ry="7" />
          <path d="M8 9c1.2 1 2.6 1 4 0" strokeWidth="1.1" />
        </svg>
      );
    case "align":
      // sprout — one curled leaf
      return (
        <svg {...common}>
          <path d="M12 21V11" />
          <path d="M12 12c0-4 3-6 6-6 0 4-2 6-6 6Z" />
        </svg>
      );
    case "preview":
      // young plant — two leaves
      return (
        <svg {...common}>
          <path d="M12 21V9" />
          <path d="M12 11c0-3.5-2.6-5.5-5.5-5.5C6.5 9 9 11 12 11Z" />
          <path d="M12 9c0-3 2.4-5 5-5 0 3-2 5-5 5Z" />
        </svg>
      );
    case "export":
      // flower
      return (
        <svg {...common}>
          <path d="M12 21v-7" />
          <circle cx="12" cy="8.4" r="1.7" />
          <path d="M12 8.4c0-2.2-1.6-3.6-3.4-3.6.4 2.2 1.6 3.6 3.4 3.6Z" />
          <path d="M12 8.4c0-2.2 1.6-3.6 3.4-3.6-.4 2.2-1.6 3.6-3.4 3.6Z" />
          <path d="M12 8.4c-2.2 0-3.6 1.6-3.6 3.4 2.2-.4 3.6-1.6 3.6-3.4Z" />
          <path d="M12 8.4c2.2 0 3.6 1.6 3.6 3.4-2.2-.4-3.6-1.6-3.6-3.4Z" />
        </svg>
      );
  }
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
