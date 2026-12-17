"use client";

import { useLabStore } from "@/store/useLabStore";
import {
  getElementByZ,
  formatChargeLabel,
  formatIonSymbol,
} from "@/lib/chemistry/periodicTable";
import {
  calculatePh,
  formatHPlusConcentration,
} from "@/lib/chemistry/phEngine";
import {
  calculatePressureAtm,
  kelvinToCelsius,
} from "@/lib/chemistry/gasEngine";

interface MetricItem {
  key: string;
  label: string;
  value: string;
  accent?: "default" | "positive" | "negative" | "neutral" | "acid" | "base";
}

function getSolutionNature(ph: number): {
  label: string;
  accent: MetricItem["accent"];
} {
  if (ph < 6.95) return { label: "Ácida", accent: "acid" };
  if (ph > 7.05) return { label: "Básica (Alcalina)", accent: "base" };
  return { label: "Neutra", accent: "default" };
}

function PhScaleBar({ ph }: { ph: number }) {
  const percent = Math.max(0, Math.min(100, (ph / 14) * 100));

  return (
    <div className="mt-3 rounded-lg border border-slate-800/80 bg-slate-900/70 p-3">
      <div className="mb-2 flex items-center justify-between text-[11px]">
        <span className="font-medium text-slate-400">Escala de pH (0 – 14)</span>
        <span className="font-mono font-semibold text-slate-200">
          pH {ph.toFixed(2)}
        </span>
      </div>

      <div className="relative h-3 w-full rounded-full bg-gradient-to-r from-red-500 via-emerald-500 to-indigo-600">
        <div
          className="absolute top-1/2 h-5 w-2 -translate-x-1/2 -translate-y-1/2 rounded-sm border border-slate-950 bg-white shadow-md transition-all duration-300"
          style={{ left: `${percent}%` }}
          aria-label={`pH atual: ${ph.toFixed(2)}`}
        />
      </div>

      <div className="mt-1.5 flex justify-between font-mono text-[10px] text-slate-400">
        <span>0 · Ácido</span>
        <span>7 · Neutro</span>
        <span>14 · Básico</span>
      </div>
    </div>
  );
}

export function LabMonitor() {
  const currentLesson = useLabStore((s) => s.currentLesson);
  const params = useLabStore((s) => s.params);
  const isChallengeCompleted = useLabStore((s) => s.isChallengeCompleted);

  if (!currentLesson) return null;

  // Lição 1 (Átomo)
  const protons = Number(params.protons ?? 6);
  const neutrons = Number(params.neutrons ?? 6);
  const electrons = Number(params.electrons ?? 6);
  const element = getElementByZ(protons);
  const massNumber = protons + neutrons;
  const netCharge = protons - electrons;

  // Lição 5 (pH)
  const acidDrops = Number(params.acidDrops ?? 0);
  const baseDrops = Number(params.baseDrops ?? 0);
  const ph = calculatePh(acidDrops, baseDrops);
  const nature = getSolutionNature(ph);

  // Lição 9 (Gases Ideais)
  const volume = Number(params.volume ?? 10);
  const temperature = Number(params.temperature ?? 300);
  const moles = Number(params.moles ?? 1);
  const pressure = calculatePressureAtm(moles, temperature, volume);

  const computedMetrics: Record<string, MetricItem> = {
    elementName: {
      key: "elementName",
      label: "Elemento",
      value: `${element.name} (${formatIonSymbol(element.symbol, netCharge)})`,
    },
    atomicNumber: {
      key: "atomicNumber",
      label: "Nº Atômico (Z)",
      value: String(protons),
    },
    massNumber: {
      key: "massNumber",
      label: "Massa (A)",
      value: `${massNumber} u`,
    },
    netCharge: {
      key: "netCharge",
      label: "Carga Líquida",
      value: formatChargeLabel(netCharge),
      accent:
        netCharge > 0 ? "positive" : netCharge < 0 ? "negative" : "neutral",
    },
    phValue: {
      key: "phValue",
      label: "pH Atual",
      value: ph.toFixed(2),
      accent: nature.accent,
    },
    hPlusConcentration: {
      key: "hPlusConcentration",
      label: "Concentração [H⁺]",
      value: formatHPlusConcentration(ph),
    },
    solutionNature: {
      key: "solutionNature",
      label: "Caráter da Solução",
      value: nature.label,
      accent: nature.accent,
    },
    pressureAtm: {
      key: "pressureAtm",
      label: "Pressão (P)",
      value: `${pressure.toFixed(2)} atm`,
      accent: pressure > 8 ? "acid" : "default",
    },
    tempCelsius: {
      key: "tempCelsius",
      label: "Temperatura",
      value: `${temperature} K (${kelvinToCelsius(temperature)} °C)`,
    },
    volumeL: {
      key: "volumeL",
      label: "Volume (V)",
      value: `${volume} L`,
    },
    molesCount: {
      key: "molesCount",
      label: "Mols (n)",
      value: `${moles} mol`,
    },
  };

  const visibleMetrics = currentLesson.monitorFields
    .map((field) => computedMetrics[field])
    .filter(Boolean);

  const showPhScale =
    currentLesson.monitorFields.includes("phScale") ||
    currentLesson.monitorFields.includes("phValue");

  const getValueColor = (accent?: MetricItem["accent"]) => {
    switch (accent) {
      case "positive":
      case "acid":
        return "text-rose-400";
      case "negative":
      case "base":
        return "text-sky-400";
      case "neutral":
        return "text-slate-200";
      default:
        return "text-emerald-400";
    }
  };

  return (
    <section className="rounded-xl border border-slate-800 bg-slate-950/90 p-4 text-slate-100 shadow-lg">
      <div className="mb-3 flex items-center justify-between border-b border-slate-800 pb-2">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
          <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-slate-400">
            Monitor de Laboratório
          </h3>
        </div>
        <span className="font-mono text-[11px] text-slate-500">AO VIVO</span>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        {visibleMetrics.map((metric) => (
          <div
            key={metric.key}
            className="rounded-lg border border-slate-800/80 bg-slate-900/70 px-3 py-2"
          >
            <p className="text-[11px] font-medium text-slate-400">
              {metric.label}
            </p>
            <p
              className={`mt-0.5 font-mono text-sm font-semibold ${getValueColor(
                metric.accent
              )}`}
            >
              {metric.value}
            </p>
          </div>
        ))}
      </div>

      {showPhScale && <PhScaleBar ph={ph} />}

      {currentLesson.tabs.challenge && (
        <div
          className={`mt-4 rounded-lg border p-3 transition-colors ${
            isChallengeCompleted
              ? "border-emerald-500/50 bg-emerald-950/40"
              : "border-amber-500/30 bg-amber-950/20"
          }`}
        >
          <div className="mb-1 flex items-center justify-between">
            <span
              className={`text-xs font-semibold uppercase tracking-wide ${
                isChallengeCompleted ? "text-emerald-400" : "text-amber-400"
              }`}
            >
              {isChallengeCompleted ? "✓ Desafio Concluído" : "Desafio da Lição"}
            </span>
            {isChallengeCompleted && (
              <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-300">
                SALVO
              </span>
            )}
          </div>
          <p className="text-xs leading-relaxed text-slate-300">
            {currentLesson.tabs.challenge.prompt}
          </p>
        </div>
      )}
    </section>
  );
}
