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
  const theme = useLabStore((s) => s.theme);
  const toggleTheme = useLabStore((s) => s.toggleTheme);
  const t = getText(locale);

  const [mounted, setMounted] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [tableOpen, setTableOpen] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const doneCount = mounted ? completedLessons.length : 0;
  const isDark = mounted ? theme === "dark" : true;

  return (
    <>
      <header className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 bg-white/80 px-5 py-3 backdrop-blur-xl transition-colors dark:border-white/[0.07] dark:bg-[#050811]/80">
        <Link href="/lessons/conheca-o-atomo" className="group flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-sky-500/30 bg-gradient-to-br from-sky-500/15 to-indigo-500/15 font-mono text-xs font-bold text-sky-700 shadow-sm transition group-hover:scale-105 dark:border-sky-400/30 dark:from-sky-500/20 dark:to-indigo-500/20 dark:text-sky-300 dark:shadow-[0_0_20px_-4px_rgba(56,189,248,0.45)]">
            H₂O
          </div>
          <div>
            <p className="text-sm font-semibold tracking-tight text-slate-900 dark:text-white">
              {t.brandTitle}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              {t.brandSub}
            </p>
          </div>
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/sandbox"
            className={`rounded-xl border px-3.5 py-1.5 text-xs font-medium transition-all ${
              isSandbox
                ? "border-sky-500/50 bg-sky-500/15 text-sky-700 shadow-sm dark:border-sky-400/50 dark:bg-sky-500/20 dark:text-sky-200 dark:shadow-[0_0_16px_-4px_rgba(56,189,248,0.5)]"
                : "border-slate-200 bg-slate-100/70 text-slate-700 hover:border-slate-300 hover:bg-slate-200/70 hover:text-slate-900 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-300 dark:hover:border-white/20 dark:hover:bg-white/[0.07] dark:hover:text-white"
            }`}
          >
            ✦ {t.sandbox}
          </Link>

          <button
            type="button"
            onClick={() => setTableOpen(true)}
            className="rounded-xl border border-slate-200 bg-slate-100/70 px-3.5 py-1.5 text-xs font-medium text-slate-700 transition-all hover:border-slate-300 hover:bg-slate-200/70 hover:text-slate-900 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-300 dark:hover:border-white/20 dark:hover:bg-white/[0.07] dark:hover:text-white"
          >
            {t.periodicTable}
          </button>

          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-100/70 px-3.5 py-1.5 text-xs font-medium text-slate-800 transition-all hover:border-sky-400/50 hover:bg-slate-200/70 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-200 dark:hover:border-sky-400/40 dark:hover:bg-white/[0.07]"
          >
            <span>{t.lessons}</span>
            <span className="rounded-md bg-emerald-500/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-700 dark:text-emerald-400">
              {doneCount}/16
            </span>
          </button>

          {/* Botão Modo Claro / Escuro */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? t.lightMode : t.darkMode}
            title={isDark ? t.lightMode : t.darkMode}
            className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-100/70 px-3 py-1.5 text-xs font-medium text-slate-700 transition-all hover:border-amber-400/60 hover:bg-amber-50 hover:text-amber-700 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-200 dark:hover:border-amber-400/50 dark:hover:bg-white/[0.07] dark:hover:text-amber-300"
          >
            {isDark ? (
              <>
                <svg
                  className="h-3.5 w-3.5 text-amber-400"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="12" cy="12" r="4" />
                  <path d="M12 2v2" />
                  <path d="M12 20v2" />
                  <path d="m4.93 4.93 1.41 1.41" />
                  <path d="m17.66 17.66 1.41 1.41" />
                  <path d="M2 12h2" />
                  <path d="M20 12h2" />
                  <path d="m6.34 17.66-1.41 1.41" />
                  <path d="m19.07 4.93-1.41 1.41" />
                </svg>
                <span className="hidden sm:inline">{t.lightMode}</span>
              </>
            ) : (
              <>
                <svg
                  className="h-3.5 w-3.5 text-indigo-600"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
                </svg>
                <span className="hidden sm:inline">{t.darkMode}</span>
              </>
            )}
          </button>

          {/* Seletor de idioma PT / EN */}
          <div className="flex overflow-hidden rounded-xl border border-slate-200 bg-slate-100/80 p-0.5 text-[11px] font-semibold dark:border-white/10 dark:bg-white/[0.03]">
            <button
              type="button"
              onClick={() => setLocale("pt")}
              className={`rounded-lg px-2.5 py-1 transition ${
                locale === "pt"
                  ? "bg-sky-600 text-white shadow-sm dark:bg-sky-500"
                  : "text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
              }`}
            >
              PT
            </button>
            <button
              type="button"
              onClick={() => setLocale("en")}
              className={`rounded-lg px-2.5 py-1 transition ${
                locale === "en"
                  ? "bg-sky-600 text-white shadow-sm dark:bg-sky-500"
                  : "text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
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
