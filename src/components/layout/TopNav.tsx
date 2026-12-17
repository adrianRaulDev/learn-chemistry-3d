"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { LessonData } from "@/types/lesson";
import { useLabStore } from "@/store/useLabStore";
import { LessonDrawer } from "../controls/LessonDrawer";
import { PeriodicTableModal } from "../controls/PeriodicTableModal";

interface TopNavProps {
  currentLesson: LessonData;
  allLessons: LessonData[];
}

export function TopNav({ currentLesson, allLessons }: TopNavProps) {
  const completedLessons = useLabStore((s) => s.completedLessons);
  const [mounted, setMounted] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [tableOpen, setTableOpen] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const doneCount = mounted ? completedLessons.length : 0;

  return (
    <>
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 bg-slate-950/90 px-5 py-3 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-500/20 font-mono text-sm font-bold text-sky-400">
            H₂O
          </div>
          <div>
            <p className="text-sm font-bold tracking-tight text-white">
              Aprenda Química 3D
            </p>
            <p className="text-[11px] text-slate-400">
              Explore · Entenda · Experimente
            </p>
          </div>
        </div>

        <nav className="hidden flex-wrap items-center gap-1.5 xl:flex">
          {allLessons.map((l) => {
            const isCurrent = l.slug === currentLesson.slug;
            const isDone = mounted && completedLessons.includes(l.id);
            return (
              <Link
                key={l.slug}
                href={`/lessons/${l.slug}`}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
                  isCurrent
                    ? "bg-sky-500 text-white"
                    : "bg-slate-900 text-slate-300 hover:bg-slate-800"
                }`}
              >
                {isDone ? "✓ " : ""}
                {l.id}. {l.title}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setTableOpen(true)}
            className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-sky-500 hover:text-white"
          >
            Tabela Periódica
          </button>
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-sky-500 hover:text-white"
          >
            Lições ({doneCount}/16)
          </button>
        </div>
      </header>

      <LessonDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        currentSlug={currentLesson.slug}
      />
      <PeriodicTableModal
        open={tableOpen}
        onClose={() => setTableOpen(false)}
      />
    </>
  );
}
