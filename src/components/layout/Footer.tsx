"use client";

import Link from "next/link";
import { useLabStore } from "@/store/useLabStore";

export function Footer() {
  const locale = useLabStore((s) => s.locale);
  const completedLessons = useLabStore((s) => s.completedLessons);

  return (
    <footer className="border-t border-slate-200/80 bg-white/80 px-5 py-3 text-xs text-slate-500 backdrop-blur-md transition-colors dark:border-white/[0.06] dark:bg-[#04070f]/90 dark:text-slate-500">
      <div className="mx-auto flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="font-mono font-semibold text-slate-800 dark:text-slate-300">
            Learn Chemistry 3D
          </span>
          <span className="hidden text-slate-300 dark:text-slate-700 sm:inline">·</span>
          <span className="hidden sm:inline">
            {locale === "en"
              ? "Interactive 3D Chemistry Studio"
              : "Estúdio Interativo de Química em 3D"}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <div className="hidden items-center gap-1.5 md:flex">
            <kbd className="rounded border border-slate-200 bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] text-slate-700 dark:border-white/10 dark:bg-white/5 dark:text-slate-300">
              WASD
            </kbd>
            <kbd className="rounded border border-slate-200 bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] text-slate-700 dark:border-white/10 dark:bg-white/5 dark:text-slate-300">
              Q / E
            </kbd>
            <span className="text-[11px]">
              {locale === "en" ? "Orbit camera" : "Orbitar câmera"}
            </span>
          </div>

          <span className="font-mono text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
            {completedLessons.length}/16{" "}
            {locale === "en" ? "completed" : "concluídas"}
          </span>

          <Link
            href="/sandbox"
            className="text-slate-600 transition hover:text-sky-600 dark:text-slate-400 dark:hover:text-sky-400"
          >
            Sandbox
          </Link>
        </div>
      </div>
    </footer>
  );
}
