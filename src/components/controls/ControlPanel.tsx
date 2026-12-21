"use client";

import { ControlConfig } from "@/types/lesson";
import { useLabStore } from "@/store/useLabStore";
import { getText } from "@/lib/i18n";

export function ControlPanel() {
  const controls = useLabStore((s) => s.currentLesson?.controls ?? []);
  const params = useLabStore((s) => s.params);
  const setParam = useLabStore((s) => s.setParam);
  const resetParams = useLabStore((s) => s.resetParams);
  const locale = useLabStore((s) => s.locale);
  const t = getText(locale);

  if (controls.length === 0) return null;

  return (
    <section className="glass-panel rounded-2xl p-4 text-slate-800 dark:text-slate-100">
      <div className="mb-4 flex items-center justify-between border-b border-slate-200/80 pb-2.5 dark:border-slate-800">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          {t.experiment}
        </h3>
        <button
          type="button"
          onClick={resetParams}
          className="rounded-md px-2 py-1 text-xs font-medium text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
        >
          {t.reset}
        </button>
      </div>

      <div className="space-y-4">
        {controls.map((control) => (
          <ControlItem
            key={control.id}
            control={control}
            value={params[control.id] ?? control.defaultValue}
            onChange={(val) => setParam(control.id, val)}
          />
        ))}
      </div>
    </section>
  );
}

interface ControlItemProps {
  control: ControlConfig;
  value: number | string | boolean;
  onChange: (value: number | string | boolean) => void;
}

function ControlItem({ control, value, onChange }: ControlItemProps) {
  switch (control.type) {
    case "counter": {
      const numVal = Number(value);
      const min = control.min ?? 0;
      const max = control.max ?? 100;
      const step = control.step ?? 1;

      return (
        <div className="flex items-center justify-between gap-3">
          <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
            {control.label}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onChange(Math.max(min, numVal - step))}
              disabled={numVal <= min}
              aria-label={`Diminuir ${control.label}`}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-base font-bold text-slate-700 shadow-sm transition hover:border-sky-500 hover:text-sky-700 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-sky-500 dark:hover:text-white"
            >
              −
            </button>
            <span className="w-12 text-center font-mono text-sm font-semibold text-sky-700 dark:text-sky-400">
              {numVal}
              {control.unit ? ` ${control.unit}` : ""}
            </span>
            <button
              type="button"
              onClick={() => onChange(Math.min(max, numVal + step))}
              disabled={numVal >= max}
              aria-label={`Aumentar ${control.label}`}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-base font-bold text-slate-700 shadow-sm transition hover:border-sky-500 hover:text-sky-700 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-sky-500 dark:hover:text-white"
            >
              +
            </button>
          </div>
        </div>
      );
    }

    case "slider": {
      const numVal = Number(value);
      const min = control.min ?? 0;
      const max = control.max ?? 100;
      const step = control.step ?? 1;

      return (
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-sm">
            <label htmlFor={`ctrl-${control.id}`} className="font-medium text-slate-700 dark:text-slate-200">
              {control.label}
            </label>
            <span className="font-mono text-xs font-semibold text-sky-700 dark:text-sky-400">
              {numVal}
              {control.unit ? ` ${control.unit}` : ""}
            </span>
          </div>
          <input
            id={`ctrl-${control.id}`}
            type="range"
            min={min}
            max={max}
            step={step}
            value={numVal}
            onChange={(e) => onChange(Number(e.target.value))}
            className="studio-slider w-full cursor-pointer"
          />
        </div>
      );
    }

    case "toggle": {
      const checked = Boolean(value);
      return (
        <div className="flex items-center justify-between gap-3">
          <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
            {control.label}
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={checked}
            onClick={() => onChange(!checked)}
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
              checked ? "bg-sky-600 dark:bg-sky-500" : "bg-slate-300 dark:bg-slate-700"
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform ${
                checked ? "translate-x-6" : "translate-x-1"
              }`}
            />
          </button>
        </div>
      );
    }

    case "select": {
      return (
        <div className="space-y-1.5">
          <label htmlFor={`ctrl-${control.id}`} className="block text-sm font-medium text-slate-700 dark:text-slate-200">
            {control.label}
          </label>
          <select
            id={`ctrl-${control.id}`}
            value={String(value)}
            onChange={(e) => onChange(e.target.value)}
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 shadow-sm outline-none transition focus:border-sky-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          >
            {control.options?.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      );
    }

    case "action": {
      return (
        <button
          type="button"
          onClick={() => onChange(Number(value || 0) + 1)}
          className="w-full rounded-lg bg-sky-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-sky-500 active:scale-[0.99]"
        >
          {control.label}
        </button>
      );
    }

    default:
      return null;
  }
}
