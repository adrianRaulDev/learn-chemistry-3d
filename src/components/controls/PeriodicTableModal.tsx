"use client";

import { useState } from "react";
import {
  CATEGORY_LABELS,
  ElementCategory,
  ElementInfo,
  PERIODIC_ELEMENTS,
} from "@/lib/chemistry/periodicTable";

interface PeriodicTableModalProps {
  open: boolean;
  onClose: () => void;
}

const CATEGORY_COLORS: Record<ElementCategory, string> = {
  nonmetal: "border-emerald-500/40 bg-emerald-950/40 text-emerald-300",
  "noble-gas": "border-purple-500/40 bg-purple-950/40 text-purple-300",
  "alkali-metal": "border-rose-500/40 bg-rose-950/40 text-rose-300",
  "alkaline-earth": "border-amber-500/40 bg-amber-950/40 text-amber-300",
  metalloid: "border-teal-500/40 bg-teal-950/40 text-teal-300",
  "post-transition": "border-sky-500/40 bg-sky-950/40 text-sky-300",
  halogen: "border-yellow-500/40 bg-yellow-950/40 text-yellow-300",
};

export function PeriodicTableModal({ open, onClose }: PeriodicTableModalProps) {
  const [selected, setSelected] = useState<ElementInfo>(PERIODIC_ELEMENTS[5]); // Carbono

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm">
      <div className="w-full max-w-4xl rounded-2xl border border-slate-800 bg-slate-900 p-5 shadow-2xl">
        <div className="mb-4 flex items-center justify-between border-b border-slate-800 pb-3">
          <div>
            <h2 className="text-base font-bold text-white">
              Tabela Periódica Interativa (Períodos 1–3)
            </h2>
            <p className="text-xs text-slate-400">
              Clique em um elemento para consultar massa atômica, família e eletronegatividade.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-700 px-2.5 py-1 text-xs text-slate-300 hover:bg-slate-800 hover:text-white"
          >
            Fechar ✕
          </button>
        </div>

        {/* Grade de 18 grupos */}
        <div className="overflow-x-auto pb-2">
          <div className="grid min-w-[640px] grid-cols-18 gap-1.5" style={{ gridTemplateColumns: "repeat(18, minmax(0, 1fr))" }}>
            {PERIODIC_ELEMENTS.map((el) => {
              const isSelected = el.z === selected.z;
              return (
                <button
                  key={el.z}
                  type="button"
                  onClick={() => setSelected(el)}
                  style={{ gridColumn: el.group, gridRow: el.period }}
                  className={`flex flex-col items-center justify-center rounded-lg border p-1.5 transition hover:scale-105 ${
                    CATEGORY_COLORS[el.category]
                  } ${isSelected ? "ring-2 ring-white" : ""}`}
                >
                  <span className="self-start font-mono text-[9px] opacity-80">
                    {el.z}
                  </span>
                  <span className="text-sm font-bold leading-tight">
                    {el.symbol}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Cartão de detalhes do elemento selecionado */}
        <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl border border-slate-800 bg-slate-950/80 p-4 sm:grid-cols-4">
          <div>
            <p className="text-[11px] text-slate-400">Elemento</p>
            <p className="font-mono text-sm font-bold text-white">
              {selected.name} ({selected.symbol})
            </p>
          </div>
          <div>
            <p className="text-[11px] text-slate-400">Nº Atômico / Massa</p>
            <p className="font-mono text-sm font-semibold text-sky-400">
              Z = {selected.z} · {selected.mass} u
            </p>
          </div>
          <div>
            <p className="text-[11px] text-slate-400">Família</p>
            <p className="text-sm font-semibold text-emerald-400">
              {CATEGORY_LABELS[selected.category]}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-slate-400">Eletronegatividade</p>
            <p className="font-mono text-sm font-semibold text-amber-400">
              {selected.electronegativity ?? "— (Gás Nobre)"}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
