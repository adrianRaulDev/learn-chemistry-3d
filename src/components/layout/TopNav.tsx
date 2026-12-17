"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { LessonData } from "@/types/lesson";
import { useLabStore } from "@/store/useLabStore";
import { getText } from "@/lib/i18n";
import { LessonDrawer } from "../controls/LessonDrawer";
import { PeriodicTableModal } from "../controls/PeriodicTableModal";

interface TopNavProps {
  currentLesson?: LessonData;
  isSandbox?: boolean;
}

export function TopNav({ currentLesson, isSandbox = false }: TopNavProps) {
  const completedLessons = useLabStore((s) => s.completedLessons);
  const locale = useLabStore((s) => s.locale);
  const setLocale = useLabStore((s) => s.setLocale);
  const t = getText(locale);

  const [mounted, setMounted] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [tableOpen, setTableOpen] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const doneCount = mounted ? completedLessons.length : 0;

  return (
    <>
      <header className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] bg-[#050811]/80 px-5 py-3 backdrop-blur-xl">
        <Link href="/lessons/conheca-o-atomo" className="group flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-sky-400/30 bg-gradient-to-br from-sky-500/20 to-indigo-500/20 font-mono text-xs font-bold text-sky-300 shadow-[0_0_20px_-4px_rgba(56,189,248,0.45)] transition group-hover:scale-105">
            H₂O
          </div>
          <div>
            <p className="text-sm font-semibold tracking-tight text-white">
              {t.brandTitle}
            </p>
            <p className="text-[11px] text-slate-400">{t.brandSub}</p>
          </div>
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/sandbox"
            className={`rounded-xl border px-3.5 py-1.5 text-xs font-medium transition-all ${
              isSandbox
                ? "border-sky-400/50 bg-sky-500/20 text-sky-200 shadow-[0_0_16px_-4px_rgba(56,189,248,0.5)]"
                : "border-white/10 bg-white/[0.03] text-slate-300 hover:border-white/20 hover:bg-white/[0.07] hover:text-white"
            }`}
          >
            ✦ {t.sandbox}
          </Link>

          <button
            type="button"
            onClick={() => setTableOpen(true)}
            className="rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-1.5 text-xs font-medium text-slate-300 transition-all hover:border-white/20 hover:bg-white/[0.07] hover:text-white"
          >
            {t.periodicTable}
          </button>

          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-1.5 text-xs font-medium text-slate-200 transition-all hover:border-sky-400/40 hover:bg-white/[0.07]"
          >
            <span>{t.lessons}</span>
            <span className="rounded-md bg-emerald-500/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-400">
              {doneCount}/16
            </span>
          </button>

          <div className="flex overflow-hidden rounded-xl border border-white/10 bg-white/[0.03] p-0.5 text-[11px] font-semibold">
            <button
              type="button"
              onClick={() => setLocale("pt")}
              className={`rounded-lg px-2.5 py-1 transition ${
                locale === "pt"
                  ? "bg-sky-500 text-white shadow-sm"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              PT
            </button>
            <button
              type="button"
              onClick={() => setLocale("en")}
              className={`rounded-lg px-2.5 py-1 transition ${
                locale === "en"
                  ? "bg-sky-500 text-white shadow-sm"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              EN
            </button>
          </div>
        </div>
      </header>

      <LessonDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        currentSlug={currentLesson?.slug}
      />
      <PeriodicTableModal
        open={tableOpen}
        onClose={() => setTableOpen(false)}
      />
    </>
  );
}
