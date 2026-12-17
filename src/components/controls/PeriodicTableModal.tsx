"use client";

import { useMemo, useState } from "react";
import {
  CATEGORY_LABELS,
  ElementCategory,
  ElementInfo,
  PERIODIC_ELEMENTS,
} from "@/lib/chemistry/periodicTable";
import { useLabStore } from "@/store/useLabStore";
import { getText } from "@/lib/i18n";

interface PeriodicTableModalProps {
  open: boolean;
  onClose: () => void;
}

const CATEGORY_COLORS: Record<ElementCategory, string> = {
  nonmetal: "border-emerald-500/40 bg-emerald-950/50 text-emerald-300",
  "noble-gas": "border-purple-500/40 bg-purple-950/50 text-purple-300",
  "alkali-metal": "border-rose-500/40 bg-rose-950/50 text-rose-300",
  "alkaline-earth": "border-amber-500/40 bg-amber-950/50 text-amber-300",
  metalloid: "border-teal-500/40 bg-teal-950/50 text-teal-300",
  "post-transition": "border-sky-500/40 bg-sky-950/50 text-sky-300",
  "transition-metal": "border-blue-500/40 bg-blue-950/40 text-blue-300",
  halogen: "border-yellow-500/40 bg-yellow-950/50 text-yellow-300",
  lanthanide: "border-pink-500/40 bg-pink-950/40 text-pink-300",
  actinide: "border-orange-500/40 bg-orange-950/40 text-orange-300",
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
        className={`flex flex-col items-center justify-center rounded border p-1 transition hover:scale-110 hover:z-10 ${
          CATEGORY_COLORS[el.category]
        } ${isSelected ? "ring-2 ring-white z-10" : ""} ${
          matched ? "opacity-100" : "opacity-20"
        }`}
      >
        <span className="self-start font-mono text-[8px] leading-none opacity-80">
          {el.z}
        </span>
        <span className="text-xs font-bold leading-tight">{el.symbol}</span>
      </button>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-3 backdrop-blur-sm">
      <div className="flex max-h-[92vh] w-full max-w-6xl flex-col rounded-2xl border border-slate-800 bg-slate-900 p-4 shadow-2xl sm:p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
          <div>
            <h2 className="text-base font-bold text-white">{t.tableTitle}</h2>
            <p className="text-xs text-slate-400">{t.tableSub}</p>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.searchPlaceholder}
              className="w-56 rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-slate-100 outline-none focus:border-sky-500"
            />
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-700 px-2.5 py-1.5 text-xs text-slate-300 hover:bg-slate-800 hover:text-white"
            >
              {t.close}
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-auto pb-2">
          {/* Grade principal 18 colunas x 7 períodos */}
          <div
            className="grid min-w-[820px] gap-1"
            style={{ gridTemplateColumns: "repeat(18, minmax(0, 1fr))" }}
          >
            {mainElements.map((el) =>
              renderTile(el, { gridColumn: el.group, gridRow: el.period })
            )}
          </div>

          {/* Lantanídeos e Actinídeos */}
          <div className="mt-3 space-y-1.5 min-w-[820px]">
            <div className="flex items-center gap-2">
              <span className="w-28 shrink-0 text-[10px] font-medium text-pink-300">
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
              <span className="w-28 shrink-0 text-[10px] font-medium text-orange-300">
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

        {/* Cartão de detalhes */}
        <div className="mt-3 grid grid-cols-2 gap-3 rounded-xl border border-slate-800 bg-slate-950/90 p-3.5 sm:grid-cols-4">
          <div>
            <p className="text-[11px] text-slate-400">{t.elementLabel}</p>
            <p className="font-mono text-sm font-bold text-white">
              {locale === "en" ? selected.nameEn : selected.name} ({selected.symbol})
            </p>
          </div>
          <div>
            <p className="text-[11px] text-slate-400">{t.atomicMass}</p>
            <p className="font-mono text-sm font-semibold text-sky-400">
              Z = {selected.z} · {selected.mass} u
            </p>
          </div>
          <div>
            <p className="text-[11px] text-slate-400">{t.family}</p>
            <p className="text-sm font-semibold text-emerald-400">
              {CATEGORY_LABELS[locale][selected.category]}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-slate-400">{t.electronegativity}</p>
            <p className="font-mono text-sm font-semibold text-amber-400">
              {selected.electronegativity ?? "—"}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
