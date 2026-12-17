"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { LessonData } from "@/types/lesson";
import { useLabStore } from "@/store/useLabStore";

interface TopNavProps {
  currentLesson: LessonData;
  allLessons: LessonData[];
}

export function TopNav({ currentLesson, allLessons }: TopNavProps) {
  const completedLessons = useLabStore((s) => s.completedLessons);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const doneCount = mounted ? completedLessons.length : 0;

  return (
    <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 bg-slate-950/90 px-5 py-3 backdrop-blur-md">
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

      <nav className="flex flex-wrap items-center gap-2">
        {allLessons.map((l) => {
          const isCurrent = l.slug === currentLesson.slug;
          const isDone = mounted && completedLessons.includes(l.id);
          return (
            <Link
              key={l.slug}
              href={`/lessons/${l.slug}`}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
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

      <div className="flex items-center gap-2 font-mono text-xs text-slate-400">
        <span>Progresso:</span>
        <span className="rounded-md bg-slate-900 px-2 py-1 font-semibold text-emerald-400">
          {doneCount}/{allLessons.length}
        </span>
      </div>
    </header>
  );
}
