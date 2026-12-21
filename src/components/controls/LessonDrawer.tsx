"use client";

import Link from "next/link";
import { FULL_CURRICULUM } from "@/lib/lessons";
import { useLabStore } from "@/store/useLabStore";
import { getText } from "@/lib/i18n";

interface LessonDrawerProps {
  open: boolean;
  onClose: () => void;
  currentSlug?: string;
}

export function LessonDrawer({ open, onClose, currentSlug }: LessonDrawerProps) {
  const completedLessons = useLabStore((s) => s.completedLessons);
  const locale = useLabStore((s) => s.locale);
  const t = getText(locale);

  if (!open) return null;

  const modules = Array.from(new Set(FULL_CURRICULUM.map((c) => c.module)));

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-sm dark:bg-slate-950/70">
      <div className="flex h-full w-full max-w-md flex-col border-l border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              {t.curriculumTitle}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {completedLessons.length} {t.completedOf}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:border-slate-700 dark:bg-transparent dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            {t.close}
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto p-5">
          {modules.map((mod) => (
            <div key={mod}>
              <h3 className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-sky-600 dark:text-sky-400">
                {mod}
              </h3>
              <div className="space-y-1.5">
                {FULL_CURRICULUM.filter((c) => c.module === mod).map((item) => {
                  const isDone = completedLessons.includes(item.id);
                  const isCurrent = item.slug === currentSlug;

                  if (!item.slug) {
                    return (
                      <div
                        key={item.id}
                        className="flex items-center justify-between rounded-lg border border-slate-200/60 bg-slate-50 px-3 py-2 text-xs text-slate-400 dark:border-slate-800/60 dark:bg-slate-950/40 dark:text-slate-500"
                      >
                        <span>
                          {item.id}. {item.title}
                        </span>
                        <span className="rounded bg-slate-200/70 px-1.5 py-0.5 text-[10px] dark:bg-slate-800/80">
                          {t.comingSoon}
                        </span>
                      </div>
                    );
                  }

                  return (
                    <Link
                      key={item.id}
                      href={`/lessons/${item.slug}`}
                      onClick={onClose}
                      className={`flex items-center justify-between rounded-lg border px-3 py-2 text-xs font-medium transition ${
                        isCurrent
                          ? "border-sky-500 bg-sky-50 text-sky-900 dark:bg-sky-500/15 dark:text-white"
                          : "border-slate-200 bg-slate-50/70 text-slate-700 hover:border-slate-300 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-950/80 dark:text-slate-200 dark:hover:border-slate-700 dark:hover:bg-slate-800"
                      }`}
                    >
                      <span>
                        {item.id}. {item.title}
                      </span>
                      {isDone ? (
                        <span className="font-mono text-[11px] text-emerald-600 dark:text-emerald-400">
                          {t.done}
                        </span>
                      ) : (
                        <span className="text-[11px] text-sky-600 dark:text-sky-400">
                          {t.open}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
