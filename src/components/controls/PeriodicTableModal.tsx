"use client";

import { useMemo, useState } from "react";
import {
  CATEGORY_LABELS,
  ElementCategory,
  ElementInfo,
  PERIODIC_ELEMENTS,
  SHELL_NAMES,
  getElectronShells,
  getNeutronCount,
} from "@/lib/chemistry/periodicTable";
import { useLabStore } from "@/store/useLabStore";
import { getText } from "@/lib/i18n";
import { ElementAtomPreview3D } from "../scene/ElementAtomPreview3D";

interface PeriodicTableModalProps {
  open: boolean;
  onClose: () => void;
}

const CATEGORY_COLORS: Record<ElementCategory, string> = {
  nonmetal:
    "border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-500/40 dark:bg-emerald-950/50 dark:text-emerald-300",
  "noble-gas":
    "border-purple-300 bg-purple-50 text-purple-800 dark:border-purple-500/40 dark:bg-purple-950/50 dark:text-purple-300",
  "alkali-metal":
    "border-rose-300 bg-rose-50 text-rose-800 dark:border-rose-500/40 dark:bg-rose-950/50 dark:text-rose-300",
  "alkaline-earth":
    "border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-500/40 dark:bg-amber-950/50 dark:text-amber-300",
  metalloid:
    "border-teal-300 bg-teal-50 text-teal-800 dark:border-teal-500/40 dark:bg-teal-950/50 dark:text-teal-300",
  "post-transition":
    "border-sky-300 bg-sky-50 text-sky-800 dark:border-sky-500/40 dark:bg-sky-950/50 dark:text-sky-300",
  "transition-metal":
    "border-blue-300 bg-blue-50 text-blue-800 dark:border-blue-500/40 dark:bg-blue-950/40 dark:text-blue-300",
  halogen:
    "border-yellow-300 bg-yellow-50 text-yellow-800 dark:border-yellow-500/40 dark:bg-yellow-950/50 dark:text-yellow-300",
  lanthanide:
    "border-pink-300 bg-pink-50 text-pink-800 dark:border-pink-500/40 dark:bg-pink-950/40 dark:text-pink-300",
  actinide:
    "border-orange-300 bg-orange-50 text-orange-800 dark:border-orange-500/40 dark:bg-orange-950/40 dark:text-orange-300",
};

export function PeriodicTableModal({ open, onClose }: PeriodicTableModalProps) {
  const locale = useLabStore((s) => s.locale);
  const t = getText(locale);
  const [selected, setSelected] = useState<ElementInfo>(PERIODIC_ELEMENTS[5]);
  const [query, setQuery] = useState("");

  const mainElements = useMemo(
    () => PERIODIC_ELEMENTS.filter((e) => e.period <= 7),
    []
  );
  const lanthanides = useMemo(
    () => PERIODIC_ELEMENTS.filter((e) => e.period === 9),
    []
  );
  const actinides = useMemo(
    () => PERIODIC_ELEMENTS.filter((e) => e.period === 10),
    []
  );

  const shells = useMemo(() => getElectronShells(selected.z), [selected.z]);
  const neutrons = useMemo(() => getNeutronCount(selected), [selected]);

  const normalizedQuery = query.trim().toLowerCase();
  const isMatch = (el: ElementInfo) => {
    if (!normalizedQuery) return true;
    return (
      el.name.toLowerCase().includes(normalizedQuery) ||
      el.nameEn.toLowerCase().includes(normalizedQuery) ||
      el.symbol.toLowerCase().includes(normalizedQuery) ||
      String(el.z) === normalizedQuery
    );
  };

  if (!open) return null;

  const renderTile = (el: ElementInfo, gridStyle?: React.CSSProperties) => {
    const isSelected = el.z === selected.z;
    const matched = isMatch(el);

    return (
      <button
        key={el.z}
        type="button"
        onClick={() => setSelected(el)}
        style={gridStyle}
        className={`flex flex-col items-center justify-center rounded border p-1 transition hover:z-10 hover:scale-110 ${
          CATEGORY_COLORS[el.category]
        } ${
          isSelected
            ? "z-10 shadow-lg ring-2 ring-slate-900 dark:ring-white"
            : ""
        } ${matched ? "opacity-100" : "opacity-20"}`}
      >
        <span className="self-start font-mono text-[8px] leading-none opacity-80">
          {el.z}
        </span>
        <span className="text-xs font-bold leading-tight">{el.symbol}</span>
      </button>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-3 backdrop-blur-md dark:bg-slate-950/85">
      <div className="glass-panel flex max-h-[94vh] w-full max-w-6xl flex-col rounded-2xl p-4 sm:p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 pb-3 dark:border-white/10">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              {t.tableTitle}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {t.tableSub}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.searchPlaceholder}
              className="w-56 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-800 shadow-sm outline-none transition focus:border-sky-500 dark:border-white/10 dark:bg-slate-950/80 dark:text-slate-100 dark:focus:border-sky-400"
            />
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white"
            >
              {t.close}
            </button>
          </div>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto pr-1">
          <div className="grid grid-cols-1 gap-4 rounded-2xl border border-slate-200/80 bg-slate-50/80 p-3.5 dark:border-white/10 dark:bg-slate-950/70 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <ElementAtomPreview3D element={selected} />
            </div>

            <div className="flex flex-col justify-between gap-3 lg:col-span-6">
              <div className="flex items-center gap-3.5">
                <div
                  className={`flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-2xl border-2 ${
                    CATEGORY_COLORS[selected.category]
                  }`}
                >
                  <span className="font-mono text-[10px] leading-none opacity-80">
                    {selected.z}
                  </span>
                  <span className="text-2xl font-bold leading-tight">
                    {selected.symbol}
                  </span>
                </div>
                <div>
                  <h3 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
                    {locale === "en" ? selected.nameEn : selected.name}
                  </h3>
                  <p className="text-xs font-medium text-sky-600 dark:text-sky-400">
                    {CATEGORY_LABELS[locale][selected.category]}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                <div className="rounded-xl border border-slate-200/80 bg-white p-2.5 dark:border-white/[0.07] dark:bg-white/[0.02]">
                  <p className="text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {t.atomicMass}
                  </p>
                  <p className="mt-0.5 font-mono text-sm font-semibold text-sky-700 dark:text-sky-300">
                    {selected.mass} u
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200/80 bg-white p-2.5 dark:border-white/[0.07] dark:bg-white/[0.02]">
                  <p className="text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {t.electronegativity}
                  </p>
                  <p className="mt-0.5 font-mono text-sm font-semibold text-amber-600 dark:text-amber-300">
                    {selected.electronegativity ?? "—"}
                  </p>
                </div>
                <div className="col-span-2 rounded-xl border border-slate-200/80 bg-white p-2.5 dark:border-white/[0.07] dark:bg-white/[0.02] sm:col-span-1">
                  <p className="text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {t.protonsLabel} / {t.neutronsLabel} / {t.electronsLabel}
                  </p>
                  <p className="mt-0.5 font-mono text-xs font-semibold">
                    <span className="text-rose-600 dark:text-rose-400">{selected.z}p⁺</span>
                    <span className="text-slate-400 dark:text-slate-600"> · </span>
                    <span className="text-slate-700 dark:text-slate-300">{neutrons}n⁰</span>
                    <span className="text-slate-400 dark:text-slate-600"> · </span>
                    <span className="text-sky-600 dark:text-sky-400">{selected.z}e⁻</span>
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200/80 bg-white p-3 dark:border-white/[0.07] dark:bg-white/[0.02]">
                <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {t.shellsLabel}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {shells.map((count, idx) => (
                    <div
                      key={idx}
                      className="flex items-center gap-1.5 rounded-lg border border-sky-200 bg-sky-50 px-2.5 py-1 font-mono text-xs dark:border-sky-400/25 dark:bg-sky-500/10"
                    >
                      <span className="font-bold text-sky-700 dark:text-sky-300">
                        {SHELL_NAMES[idx]}
                      </span>
                      <span className="text-slate-700 dark:text-slate-300">{count}e⁻</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="overflow-x-auto pb-1">
            <div
              className="grid min-w-[820px] gap-1"
              style={{ gridTemplateColumns: "repeat(18, minmax(0, 1fr))" }}
            >
              {mainElements.map((el) =>
                renderTile(el, { gridColumn: el.group, gridRow: el.period })
              )}
            </div>

            <div className="mt-2.5 min-w-[820px] space-y-1.5">
              <div className="flex items-center gap-2">
                <span className="w-28 shrink-0 text-[10px] font-medium text-pink-700 dark:text-pink-300">
                  {t.lanthanides}
                </span>
                <div
                  className="grid flex-1 gap-1"
                  style={{ gridTemplateColumns: "repeat(15, minmax(0, 1fr))" }}
                >
                  {lanthanides.map((el) => renderTile(el))}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="w-28 shrink-0 text-[10px] font-medium text-orange-700 dark:text-orange-300">
                  {t.actinides}
                </span>
                <div
                  className="grid flex-1 gap-1"
                  style={{ gridTemplateColumns: "repeat(15, minmax(0, 1fr))" }}
                >
                  {actinides.map((el) => renderTile(el))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
