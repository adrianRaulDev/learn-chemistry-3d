"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { LessonData } from "@/types/lesson";
import { useLabStore } from "@/store/useLabStore";
import { getText } from "@/lib/i18n";
import { TopNav } from "./TopNav";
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
    <div className="flex min-h-screen flex-col bg-slate-950">
      <TopNav isSandbox />

      <div className="border-b border-slate-800 bg-slate-900/50 px-5 py-3">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-sm font-bold text-white">{t.sandboxTitle}</h1>
            <p className="text-xs text-slate-400">{t.sandboxSub}</p>
          </div>
          <Link
            href="/lessons/conheca-o-atomo"
            className="text-xs font-medium text-sky-400 hover:underline"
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
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                idx === activeIndex
                  ? "bg-sky-500 text-white"
                  : "border border-slate-800 bg-slate-950 text-slate-300 hover:border-slate-700 hover:text-white"
              }`}
            >
              {preset.title}
            </button>
          ))}
        </div>
      </div>

      <main className="grid flex-1 grid-cols-1 gap-4 p-4 lg:grid-cols-12">
        <div className="h-[55vh] lg:col-span-8 lg:h-[calc(100vh-11rem)]">
          <Stage3D
            sceneType={activePreset.scene.type}
            cameraPosition={activePreset.scene.cameraPosition}
          />
        </div>

        <aside className="flex flex-col gap-4 overflow-y-auto lg:col-span-4 lg:max-h-[calc(100vh-11rem)]">
          <ControlPanel />
          <LabMonitor hideChallenge />
        </aside>
      </main>
    </div>
  );
}
