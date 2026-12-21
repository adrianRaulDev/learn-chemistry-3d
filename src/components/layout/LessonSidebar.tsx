"use client";

import { useState } from "react";
import { LessonData } from "@/types/lesson";
import { useLabStore } from "@/store/useLabStore";
import { getText } from "@/lib/i18n";

type TabKey = "summary" | "concepts" | "formulas";

export function LessonSidebar({ lesson }: { lesson: LessonData }) {
  const [activeTab, setActiveTab] = useState<TabKey>("summary");
  const locale = useLabStore((s) => s.locale);
  const t = getText(locale);

  return (
    <section className="glass-panel rounded-2xl p-4 text-slate-800 dark:text-slate-100">
      <div className="mb-3">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-sky-600 dark:text-sky-400">
          {t.lessonPrefix} {lesson.id} · {lesson.module}
        </span>
        <h1 className="mt-0.5 text-xl font-bold text-slate-900 dark:text-white">
          {lesson.title}
        </h1>
        <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
          {lesson.subtitle}
        </p>
      </div>

      <div className="mb-4 flex gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-950">
        {(
          [
            ["summary", t.summary],
            ["concepts", t.concepts],
            ["formulas", t.formulas],
          ] as [TabKey, string][]
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setActiveTab(key)}
            className={`flex-1 rounded-md py-1.5 text-xs font-medium transition ${
              activeTab === key
                ? "bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-white"
                : "text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {activeTab === "summary" && (
        <div className="space-y-3 text-sm text-slate-700 dark:text-slate-300">
          <p className="leading-relaxed">{lesson.tabs.summary.intro}</p>
          <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
            {lesson.tabs.summary.highlights.map((item, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-500 dark:bg-sky-400" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {activeTab === "concepts" && (
        <div className="space-y-3">
          {lesson.tabs.concepts.map((c, i) => (
            <div
              key={i}
              className="rounded-lg border border-slate-200/80 bg-slate-50/80 p-3 dark:border-slate-800 dark:bg-slate-950/60"
            >
              <h4 className="text-xs font-semibold text-sky-700 dark:text-sky-400">
                {c.title}
              </h4>
              <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {c.body}
              </p>
            </div>
          ))}
        </div>
      )}

      {activeTab === "formulas" && (
        <div className="space-y-3">
          {lesson.tabs.formulas.map((f, i) => (
            <div
              key={i}
              className="rounded-lg border border-slate-200/80 bg-slate-50/80 p-3 dark:border-slate-800 dark:bg-slate-950/60"
            >
              <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                {f.label}
              </p>
              <p className="my-1 font-mono text-sm font-bold text-emerald-700 dark:text-emerald-400">
                {f.expression}
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                {f.explanation}
              </p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
