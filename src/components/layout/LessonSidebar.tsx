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
    <section className="rounded-xl border border-slate-800 bg-slate-900/90 p-4 text-slate-100 shadow-lg">
      <div className="mb-3">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-sky-400">
          {t.lessonPrefix} {lesson.id} · {lesson.module}
        </span>
        <h1 className="mt-0.5 text-xl font-bold text-white">{lesson.title}</h1>
        <p className="mt-1 text-xs leading-relaxed text-slate-400">
          {lesson.subtitle}
        </p>
      </div>

      <div className="mb-4 flex gap-1 rounded-lg bg-slate-950 p-1">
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
                ? "bg-slate-800 text-white shadow"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {activeTab === "summary" && (
        <div className="space-y-3 text-sm text-slate-300">
          <p className="leading-relaxed">{lesson.tabs.summary.intro}</p>
          <ul className="space-y-1.5 text-xs text-slate-300">
            {lesson.tabs.summary.highlights.map((item, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-400" />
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
              className="rounded-lg border border-slate-800 bg-slate-950/60 p-3"
            >
              <h4 className="text-xs font-semibold text-sky-400">{c.title}</h4>
              <p className="mt-1 text-xs leading-relaxed text-slate-300">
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
              className="rounded-lg border border-slate-800 bg-slate-950/60 p-3"
            >
              <p className="text-[11px] font-medium text-slate-400">
                {f.label}
              </p>
              <p className="my-1 font-mono text-sm font-bold text-emerald-400">
                {f.expression}
              </p>
              <p className="text-xs text-slate-300">{f.explanation}</p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
