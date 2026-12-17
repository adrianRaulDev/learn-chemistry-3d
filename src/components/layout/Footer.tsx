"use client";

import Link from "next/link";
import { useLabStore } from "@/store/useLabStore";

export function Footer() {
  const locale = useLabStore((s) => s.locale);
  const completedLessons = useLabStore((s) => s.completedLessons);

  return (
    <footer className="border-t border-white/[0.06] bg-[#04070f]/90 px-5 py-3 text-xs text-slate-500 backdrop-blur-md">
      <div className="mx-auto flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="font-mono font-semibold text-slate-300">
            Learn Chemistry 3D
          </span>
          <span className="hidden text-slate-700 sm:inline">·</span>
          <span className="hidden sm:inline">
            {locale === "en"
              ? "Interactive 3D Chemistry Studio"
              : "Estúdio Interativo de Química em 3D"}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <div className="hidden items-center gap-1.5 md:flex">
            <kbd className="rounded border border-white/10 bg-white/5 px-1.5 py-0.5 font-mono text-[10px] text-slate-300">
              WASD
            </kbd>
            <kbd className="rounded border border-white/10 bg-white/5 px-1.5 py-0.5 font-mono text-[10px] text-slate-300">
              Q / E
            </kbd>
            <span className="text-[11px]">
              {locale === "en" ? "Orbit camera" : "Orbitar câmera"}
            </span>
          </div>

          <span className="font-mono text-[11px] text-emerald-400">
            {completedLessons.length}/16{" "}
            {locale === "en" ? "completed" : "concluídas"}
          </span>

          <Link
            href="/sandbox"
            className="text-slate-400 transition hover:text-sky-400"
          >
            Sandbox
          </Link>
        </div>
      </div>
    </footer>
  );
}
