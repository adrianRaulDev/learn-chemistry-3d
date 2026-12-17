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
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 bg-slate-950/90 px-5 py-3 backdrop-blur-md">
        <Link href="/lessons/conheca-o-atomo" className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-500/20 font-mono text-sm font-bold text-sky-400">
            H₂O
          </div>
          <div>
            <p className="text-sm font-bold tracking-tight text-white">
              {t.brandTitle}
            </p>
            <p className="text-[11px] text-slate-400">{t.brandSub}</p>
          </div>
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/sandbox"
            className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
              isSandbox
                ? "border-sky-500 bg-sky-500/20 text-white"
                : "border-slate-700 bg-slate-900 text-slate-200 hover:border-sky-500 hover:text-white"
            }`}
          >
            {t.sandbox}
          </Link>

          <button
            type="button"
            onClick={() => setTableOpen(true)}
            className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-sky-500 hover:text-white"
          >
            {t.periodicTable}
          </button>

          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-sky-500 hover:text-white"
          >
            {t.lessons} ({doneCount}/16)
          </button>

          {/* Seletor de idioma PT / EN */}
          <div className="flex overflow-hidden rounded-lg border border-slate-700 bg-slate-900 text-[11px] font-semibold">
            <button
              type="button"
              onClick={() => setLocale("pt")}
              className={`px-2 py-1.5 transition ${
                locale === "pt"
                  ? "bg-sky-500 text-white"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              PT
            </button>
            <button
              type="button"
              onClick={() => setLocale("en")}
              className={`px-2 py-1.5 transition ${
                locale === "en"
                  ? "bg-sky-500 text-white"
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
