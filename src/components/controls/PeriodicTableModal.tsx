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
        } ${isSelected ? "z-10 ring-2 ring-white shadow-lg" : ""} ${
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-3 backdrop-blur-md">
      <div className="glass-panel flex max-h-[94vh] w-full max-w-6xl flex-col rounded-2xl p-4 sm:p-5">
        {/* Cabeçalho */}
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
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
              className="w-56 rounded-xl border border-white/10 bg-slate-950/80 px-3 py-1.5 text-xs text-slate-100 outline-none transition focus:border-sky-400"
            />
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs text-slate-300 transition hover:bg-white/10 hover:text-white"
            >
              {t.close}
            </button>
          </div>
        </div>

        {/* Conteúdo rolável: Inspetor 3D + Grade Completa */}
        <div className="flex-1 space-y-4 overflow-y-auto pr-1">
          {/* Painel do Elemento Selecionado (Modelo 3D + Informações) */}
          <div className="grid grid-cols-1 gap-4 rounded-2xl border border-white/10 bg-slate-950/70 p-3.5 lg:grid-cols-12">
            {/* Visualização 3D Interativa do Átomo */}
            <div className="lg:col-span-6">
              <ElementAtomPreview3D element={selected} />
            </div>

            {/* Ficha Técnica Completa */}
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
                  <h3 className="text-xl font-bold tracking-tight text-white">
                    {locale === "en" ? selected.nameEn : selected.name}
                  </h3>
                  <p className="text-xs font-medium text-sky-400">
                    {CATEGORY_LABELS[locale][selected.category]}
                  </p>
                </div>
              </div>

              {/* Grade de propriedades principais */}
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-2.5">
                  <p className="text-[10px] uppercase tracking-wider text-slate-400">
                    {t.atomicMass}
                  </p>
                  <p className="mt-0.5 font-mono text-sm font-semibold text-sky-300">
                    {selected.mass} u
                  </p>
                </div>
                <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-2.5">
                  <p className="text-[10px] uppercase tracking-wider text-slate-400">
                    {t.electronegativity}
                  </p>
                  <p className="mt-0.5 font-mono text-sm font-semibold text-amber-300">
                    {selected.electronegativity ?? "—"}
                  </p>
                </div>
                <div className="col-span-2 rounded-xl border border-white/[0.07] bg-white/[0.02] p-2.5 sm:col-span-1">
                  <p className="text-[10px] uppercase tracking-wider text-slate-400">
                    {t.protonsLabel} / {t.neutronsLabel} / {t.electronsLabel}
                  </p>
                  <p className="mt-0.5 font-mono text-xs font-semibold">
                    <span className="text-rose-400">{selected.z}p⁺</span>
                    <span className="text-slate-600"> · </span>
                    <span className="text-slate-300">{neutrons}n⁰</span>
                    <span className="text-slate-600"> · </span>
                    <span className="text-sky-400">{selected.z}e⁻</span>
                  </p>
                </div>
              </div>

              {/* Distribuição Eletrônica por Camada (K até Q) */}
              <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-3">
                <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  {t.shellsLabel}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {shells.map((count, idx) => (
                    <div
                      key={idx}
                      className="flex items-center gap-1.5 rounded-lg border border-sky-400/25 bg-sky-500/10 px-2.5 py-1 font-mono text-xs"
                    >
                      <span className="font-bold text-sky-300">
                        {SHELL_NAMES[idx]}
                      </span>
                      <span className="text-slate-300">{count}e⁻</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Grade da Tabela Periódica (18 colunas x 7 períodos) */}
          <div className="overflow-x-auto pb-1">
            <div
              className="grid min-w-[820px] gap-1"
              style={{ gridTemplateColumns: "repeat(18, minmax(0, 1fr))" }}
            >
              {mainElements.map((el) =>
                renderTile(el, { gridColumn: el.group, gridRow: el.period })
              )}
            </div>

            {/* Lantanídeos e Actinídeos */}
            <div className="mt-2.5 min-w-[820px] space-y-1.5">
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
        </div>
      </div>
    </div>
  );
}
