"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { LessonData } from "@/types/lesson";
import { useLabStore } from "@/store/useLabStore";
import { getText } from "@/lib/i18n";
import { TopNav } from "./TopNav";
import { Footer } from "./Footer";
import { ControlPanel } from "../controls/ControlPanel";
import { LabMonitor } from "./LabMonitor";
import { Stage3D } from "../scene/Stage3D";

export function SandboxWorkspace({ allLessons }: { allLessons: LessonData[] }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const initLesson = useLabStore((s) => s.initLesson);
  const locale = useLabStore((s) => s.locale);
  const t = getText(locale);

  const activePreset = allLessons[activeIndex] ?? allLessons[0];

  useEffect(() => {
    if (activePreset) {
      initLesson(activePreset);
    }
  }, [activePreset, initLesson]);

  return (
    <div className="bg-grid-pattern flex min-h-screen flex-col bg-[#050811]">
      <TopNav isSandbox />

      <div className="border-b border-white/[0.06] bg-slate-950/60 px-5 py-3 backdrop-blur-md">
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-sm font-semibold tracking-tight text-white">
              {t.sandboxTitle}
            </h1>
            <p className="text-xs text-slate-400">{t.sandboxSub}</p>
          </div>
          <Link
            href="/lessons/conheca-o-atomo"
            className="rounded-lg border border-white/10 bg-white/[0.03] px-3 py-1 text-xs font-medium text-sky-400 transition hover:border-sky-400/40 hover:bg-white/[0.07]"
          >
            {t.backToLessons}
          </Link>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {allLessons.map((preset, idx) => (
            <button
              key={preset.slug}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={`rounded-xl px-3 py-1.5 text-xs font-medium transition-all ${
                idx === activeIndex
                  ? "border border-sky-400/50 bg-sky-500/20 text-sky-200 shadow-[0_0_16px_-4px_rgba(56,189,248,0.5)]"
                  : "border border-white/10 bg-white/[0.03] text-slate-300 hover:border-white/20 hover:bg-white/[0.07] hover:text-white"
              }`}
            >
              {preset.id}. {preset.title}
            </button>
          ))}
        </div>
      </div>

      <main className="grid flex-1 grid-cols-1 gap-4 p-4 lg:grid-cols-12">
        <div className="h-[56vh] lg:col-span-8 lg:h-[calc(100vh-14rem)]">
          <Stage3D
            sceneType={activePreset.scene.type}
            cameraPosition={activePreset.scene.cameraPosition}
          />
        </div>

        <aside className="flex flex-col gap-4 overflow-y-auto pr-0.5 lg:col-span-4 lg:max-h-[calc(100vh-14rem)]">
          <ControlPanel />
          <LabMonitor hideChallenge />
        </aside>
      </main>

      <Footer />
    </div>
  );
}
