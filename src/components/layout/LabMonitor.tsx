"use client";

import { useMemo } from "react";
import { useLabStore } from "@/store/useLabStore";
import { getText } from "@/lib/i18n";
import {
  getElementByZ,
  formatChargeLabel,
  formatIonSymbol,
} from "@/lib/chemistry/periodicTable";
import { evaluateBondStatus, getBondPairInfo } from "@/lib/chemistry/bondEngine";
import { analyzeNaCl } from "@/lib/chemistry/ionicEngine";
import { computeVsepr } from "@/lib/chemistry/vseprEngine";
import { calculatePh, formatHPlusConcentration } from "@/lib/chemistry/phEngine";
import { analyzeDissolution } from "@/lib/chemistry/dissolveEngine";
import { analyzeBalance } from "@/lib/chemistry/balanceEngine";
import { calculateBeerLambert } from "@/lib/chemistry/spectroEngine";
import { calculatePressureAtm, kelvinToCelsius } from "@/lib/chemistry/gasEngine";
import { analyzeThermochemistry } from "@/lib/chemistry/thermoEngine";
import { analyzeKinetics } from "@/lib/chemistry/kineticsEngine";
import { analyzeEquilibrium } from "@/lib/chemistry/equilibriumEngine";
import { analyzeGalvanicCell } from "@/lib/chemistry/electrochemEngine";
import { analyzeOrganicChain } from "@/lib/chemistry/organicEngine";
import {
  calculateTitrationPh,
  generateTitrationCurve,
  getEquivalenceVolumeMl,
} from "@/lib/chemistry/titrationEngine";
import { analyzeWaterTreatment } from "@/lib/chemistry/waterTreatmentEngine";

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
    <div className="mt-3 rounded-lg border border-slate-200/80 bg-slate-50/80 p-3 dark:border-slate-800/80 dark:bg-slate-900/70">
      <div className="mb-2 flex items-center justify-between text-[11px]">
        <span className="font-medium text-slate-500 dark:text-slate-400">Escala de pH (0 – 14)</span>
        <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
          pH {ph.toFixed(2)}
        </span>
      </div>
      <div className="relative h-3 w-full rounded-full bg-gradient-to-r from-red-500 via-emerald-500 to-indigo-600">
        <div
          className="absolute top-1/2 h-5 w-2 -translate-x-1/2 -translate-y-1/2 rounded-sm border border-slate-950 bg-white shadow-md transition-all duration-300"
          style={{ left: `${percent}%` }}
        />
      </div>
      <div className="mt-1.5 flex justify-between font-mono text-[10px] text-slate-500 dark:text-slate-400">
        <span>0 · Ácido</span>
        <span>7 · Neutro</span>
        <span>14 · Básico</span>
      </div>
    </div>
  );
}

function TitrationCurveChart({
  naohVolume,
  naohMolarity,
  currentPh,
}: {
  naohVolume: number;
  naohMolarity: number;
  currentPh: number;
}) {
  const points = useMemo(
    () => generateTitrationCurve(naohMolarity, 50),
    [naohMolarity]
  );
  const width = 280;
  const height = 110;
  const pad = 12;
  const mapX = (v: number) => pad + (v / 50) * (width - pad * 2);
  const mapY = (ph: number) => height - pad - (ph / 14) * (height - pad * 2);
  const pathD = points
    .map((pt, i) => `${i === 0 ? "M" : "L"} ${mapX(pt.volume).toFixed(1)} ${mapY(pt.ph).toFixed(1)}`)
    .join(" ");

  return (
    <div className="mt-3 rounded-lg border border-slate-200/80 bg-slate-50/80 p-3 dark:border-slate-800/80 dark:bg-slate-900/70">
      <div className="mb-1.5 flex items-center justify-between text-[11px]">
        <span className="font-medium text-slate-500 dark:text-slate-400">Curva de Titulação (pH × mL)</span>
        <span className="font-mono text-pink-600 dark:text-pink-400">pH {currentPh.toFixed(2)}</span>
      </div>
      <svg viewBox={`0 0 ${width} ${height}`} className="h-28 w-full overflow-visible">
        <line x1={pad} y1={mapY(7)} x2={width - pad} y2={mapY(7)} stroke="#94a3b8" strokeDasharray="3 3" strokeWidth="1" />
        <path d={pathD} fill="none" stroke="#0284c7" strokeWidth="2" />
        <circle cx={mapX(naohVolume)} cy={mapY(currentPh)} r="4.5" fill="#ec4899" stroke="#ffffff" strokeWidth="1.5" />
      </svg>
      <div className="flex justify-between font-mono text-[10px] text-slate-500">
        <span>0 mL</span>
        <span>25 mL</span>
        <span>50 mL</span>
      </div>
    </div>
  );
}

export function LabMonitor({ hideChallenge = false }: { hideChallenge?: boolean }) {
  const currentLesson = useLabStore((s) => s.currentLesson);
  const params = useLabStore((s) => s.params);
  const isChallengeCompleted = useLabStore((s) => s.isChallengeCompleted);
  const locale = useLabStore((s) => s.locale);
  const t = getText(locale);

  if (!currentLesson) return null;

  // L1
  const protons = Number(params.protons ?? 6);
  const neutrons = Number(params.neutrons ?? 6);
  const electrons = Number(params.electrons ?? 6);
  const element = getElementByZ(protons);
  const massNumber = protons + neutrons;
  const netCharge = protons - electrons;

  // L2
  const bondInfo = getBondPairInfo(String(params.pair ?? "H-H"));
  const bondStatus = evaluateBondStatus(Number(params.distance ?? 2.4), bondInfo.eqDistance);

  // L3
  const transferred = Boolean(params.transferred ?? false);
  const ionic = analyzeNaCl(transferred, Number(params.latticeSize ?? 1));

  // L4
  const vsepr = computeVsepr(Number(params.bondedAtoms ?? 4), Number(params.lonePairs ?? 0));

  // L5
  const ph = calculatePh(Number(params.acidDrops ?? 0), Number(params.baseDrops ?? 0));
  const nature = getSolutionNature(ph);

  // L6
  const diss = analyzeDissolution(String(params.solute ?? "salt"), Boolean(params.stirring ?? false));

  // L7
  const bal = analyzeBalance(
    Number(params.ch4 ?? 1),
    Number(params.o2 ?? 1),
    Number(params.co2 ?? 1),
    Number(params.h2o ?? 1)
  );

  // L8
  const spec = calculateBeerLambert(Number(params.soluteMoles ?? 0.5), Number(params.waterVolume ?? 1.0));

  // L9
  const volume = Number(params.volume ?? 10);
  const temperature = Number(params.temperature ?? 300);
  const moles = Number(params.moles ?? 1);
  const pressure = calculatePressureAtm(moles, temperature, volume);

  // L10
  const thermo = analyzeThermochemistry(String(params.reaction ?? "combustion"), Number(params.progress ?? 0));

  // L11
  const kin = analyzeKinetics(
    Boolean(params.crushed ?? false),
    Number(params.temperature ?? 25),
    Boolean(params.catalyst ?? false)
  );

  // L12
  const eq = analyzeEquilibrium(Number(params.temperature ?? 25), Number(params.pressure ?? 1));

  // L13
  const cell = analyzeGalvanicCell(
    String(params.leftMetal ?? "Zn"),
    String(params.rightMetal ?? "Cu"),
    Boolean(params.circuitClosed ?? true)
  );

  // L14
  const org = analyzeOrganicChain(
    Number(params.carbons ?? 2),
    Boolean(params.hasDoubleBond ?? false),
    String(params.functionalGroup ?? "alkane")
  );

  // L15
  const naohVolume = Number(params.naohVolume ?? 0);
  const naohMolarity = Number(params.naohMolarity ?? 0.1);
  const titrationPh = calculateTitrationPh(naohVolume, naohMolarity);
  const eqVol = getEquivalenceVolumeMl(naohMolarity);

  // L16
  const water = analyzeWaterTreatment(
    Number(params.baseDose ?? 0),
    Number(params.flocculant ?? 0),
    Number(params.chlorine ?? 0)
  );

  const computedMetrics: Record<string, MetricItem> = {
    // L1
    elementName: { key: "elementName", label: t.elementLabel, value: `${locale === "en" ? element.nameEn : element.name} (${formatIonSymbol(element.symbol, netCharge)})` },
    atomicNumber: { key: "atomicNumber", label: "Nº Atômico (Z)", value: String(protons) },
    massNumber: { key: "massNumber", label: "Massa (A)", value: `${massNumber} u` },
    netCharge: { key: "netCharge", label: "Carga Líquida", value: formatChargeLabel(netCharge, locale), accent: netCharge > 0 ? "positive" : netCharge < 0 ? "negative" : "neutral" },
    // L2
    bondPair: { key: "bondPair", label: "Molécula", value: `${bondInfo.formula} (${bondInfo.polarity})` },
    bondType: { key: "bondType", label: "Tipo de Ligação", value: bondInfo.bondTypeLabel, accent: "base" },
    bondEnergy: { key: "bondEnergy", label: "Energia de Ligação", value: `${bondInfo.bondEnergy} kJ/mol` },
    bondStatus: { key: "bondStatus", label: "Estado Atual", value: bondStatus.label, accent: bondStatus.isRepelling ? "acid" : bondStatus.isStable ? "default" : "neutral" },
    // L3
    ionCharges: { key: "ionCharges", label: "Íons", value: ionic.ionCharges, accent: transferred ? "base" : "neutral" },
    deltaEN: { key: "deltaEN", label: "Δ Eletronegatividade", value: ionic.deltaEN },
    crystalCount: { key: "crystalCount", label: "Estrutura", value: ionic.crystalCount },
    bondCharacter: { key: "bondCharacter", label: "Caráter", value: ionic.bondCharacter },
    // L4
    geometryName: { key: "geometryName", label: "Geometria", value: vsepr.geometryName },
    bondAngle: { key: "bondAngle", label: "Ângulo", value: vsepr.bondAngle, accent: "base" },
    exampleFormula: { key: "exampleFormula", label: "Exemplo Real", value: vsepr.exampleFormula },
    stericNumber: { key: "stericNumber", label: "Número Estérico", value: String(vsepr.stericNumber) },
    // L5
    phValue: { key: "phValue", label: "pH Atual", value: ph.toFixed(2), accent: nature.accent },
    hPlusConcentration: { key: "hPlusConcentration", label: "Concentração [H⁺]", value: formatHPlusConcentration(ph) },
    solutionNature: { key: "solutionNature", label: "Caráter", value: nature.label, accent: nature.accent },
    // L6
    soluteName: { key: "soluteName", label: "Soluto", value: diss.soluteName },
    solutePolarity: { key: "solutePolarity", label: "Polaridade", value: diss.polarity, accent: diss.dissolves ? "base" : "acid" },
    mixtureType: { key: "mixtureType", label: "Mistura", value: diss.mixtureType, accent: diss.dissolves ? "default" : "acid" },
    interactionType: { key: "interactionType", label: "Interação", value: diss.interaction },
    // L7
    balEquation: { key: "balEquation", label: "Equação", value: bal.equationText },
    balCarbon: { key: "balCarbon", label: "Carbono (C)", value: `${bal.leftC} = ${bal.rightC}`, accent: bal.leftC === bal.rightC ? "default" : "acid" },
    balHydrogen: { key: "balHydrogen", label: "Hidrogênio (H)", value: `${bal.leftH} = ${bal.rightH}`, accent: bal.leftH === bal.rightH ? "default" : "acid" },
    balOxygen: { key: "balOxygen", label: "Oxigênio (O)", value: `${bal.leftO} = ${bal.rightO}`, accent: bal.leftO === bal.rightO ? "default" : "acid" },
    // L8
    molarityVal: { key: "molarityVal", label: "Molaridade (M)", value: `${spec.molarity} mol/L`, accent: "base" },
    absorbanceVal: { key: "absorbanceVal", label: "Absorbância (A)", value: String(spec.absorbance) },
    transmittanceVal: { key: "transmittanceVal", label: "Transmitância (T)", value: `${spec.transmittancePct}%`, accent: spec.transmittancePct < 20 ? "acid" : "default" },
    // L9
    pressureAtm: { key: "pressureAtm", label: "Pressão (P)", value: `${pressure.toFixed(2)} atm`, accent: pressure > 8 ? "acid" : "default" },
    tempCelsius: { key: "tempCelsius", label: "Temperatura", value: `${temperature} K (${kelvinToCelsius(temperature)} °C)` },
    volumeL: { key: "volumeL", label: "Volume (V)", value: `${volume} L` },
    molesCount: { key: "molesCount", label: "Mols (n)", value: `${moles} mol` },
    // L10
    thermoType: { key: "thermoType", label: "Tipo", value: thermo.typeLabel, accent: thermo.isExothermic ? "acid" : "base" },
    deltaHVal: { key: "deltaHVal", label: "Entalpia (ΔH)", value: `${thermo.deltaH > 0 ? "+" : ""}${thermo.deltaH} kJ/mol` },
    thermoTemp: { key: "thermoTemp", label: "Temperatura Atual", value: `${thermo.currentTempC} °C`, accent: thermo.isExothermic ? "acid" : "base" },
    // L11
    kinRate: { key: "kinRate", label: "Velocidade", value: `${kin.reactionRate} mol/s`, accent: "default" },
    kinEa: { key: "kinEa", label: "Energia de Ativação", value: `${kin.activationEnergy} kJ/mol`, accent: "base" },
    kinTime: { key: "kinTime", label: "Tempo Estimado", value: `${kin.estimatedTimeSec} s` },
    kinLabel: { key: "kinLabel", label: "Ritmo", value: kin.speedLabel },
    // L12
    eqShift: { key: "eqShift", label: "Deslocamento", value: eq.shiftDirection, accent: "base" },
    eqNo2: { key: "eqNo2", label: "NO₂ (Marrom)", value: `${Math.round(eq.no2Fraction * 100)}%`, accent: "acid" },
    eqN2o4: { key: "eqN2o4", label: "N₂O₄ (Incolor)", value: `${Math.round(eq.n2o4Fraction * 100)}%`, accent: "neutral" },
    eqKc: { key: "eqKc", label: "Constante Kc", value: eq.kcValue },
    // L13
    cellVoltage: { key: "cellVoltage", label: "Voltagem (ΔE°)", value: `${cell.voltage.toFixed(2)} V`, accent: cell.voltage > 0 ? "default" : "neutral" },
    anodeMetal: { key: "anodeMetal", label: "Ânodo (Oxida)", value: cell.anode ? `${cell.anode.symbol} (${cell.anode.e0} V)` : "—", accent: "acid" },
    cathodeMetal: { key: "cathodeMetal", label: "Cátodo (Reduz)", value: cell.cathode ? `${cell.cathode.symbol} (${cell.cathode.e0 > 0 ? "+" : ""}${cell.cathode.e0} V)` : "—", accent: "base" },
    electronFlow: { key: "electronFlow", label: "Fluxo de Elétrons", value: cell.direction === "left-to-right" ? `${cell.left.symbol} → ${cell.right.symbol}` : cell.direction === "right-to-left" ? `${cell.right.symbol} → ${cell.left.symbol}` : "Sem corrente" },
    // L14
    iupacName: { key: "iupacName", label: "Nome IUPAC", value: org.iupacName, accent: "default" },
    molFormula: { key: "molFormula", label: "Fórmula Molecular", value: org.molecularFormula, accent: "base" },
    organicFunc: { key: "organicFunc", label: "Função Orgânica", value: org.functionName },
    // L15
    titrationPh: { key: "titrationPh", label: "pH no Erlenmeyer", value: titrationPh.toFixed(2), accent: titrationPh < 6.95 ? "acid" : titrationPh > 7.05 ? "base" : "default" },
    naohVolumeMl: { key: "naohVolumeMl", label: "NaOH Adicionado", value: `${naohVolume.toFixed(1)} mL` },
    equivalenceVolume: { key: "equivalenceVolume", label: "Ponto de Equivalência", value: `${eqVol} mL` },
    // L16
    waterPh: { key: "waterPh", label: "pH da Água", value: water.finalPh.toFixed(1), accent: water.finalPh === 7.0 ? "default" : "acid" },
    waterTurbidity: { key: "waterTurbidity", label: "Turbidez", value: `${water.turbidityPct}%`, accent: water.turbidityPct === 0 ? "default" : "acid" },
    waterPurity: { key: "waterPurity", label: "Pureza Global", value: `${water.purityPct}%`, accent: water.isApproved ? "default" : "base" },
    waterStatus: { key: "waterStatus", label: "Status Final", value: water.statusLabel, accent: water.isApproved ? "default" : "acid" },
  };

  const visibleMetrics = currentLesson.monitorFields
    .map((field) => computedMetrics[field])
    .filter(Boolean);

  const showPhScale =
    currentLesson.monitorFields.includes("phScale") ||
    currentLesson.monitorFields.includes("phValue");
  const showTitrationCurve =
    currentLesson.monitorFields.includes("titrationCurve");

  const getValueColor = (accent?: MetricItem["accent"]) => {
    switch (accent) {
      case "positive":
      case "acid":
        return "text-rose-600 dark:text-rose-400";
      case "negative":
      case "base":
        return "text-sky-700 dark:text-sky-400";
      case "neutral":
        return "text-slate-800 dark:text-slate-200";
      default:
        return "text-emerald-700 dark:text-emerald-400";
    }
  };

  return (
    <section className="glass-panel rounded-2xl p-4 text-slate-800 dark:text-slate-100">
      <div className="mb-3 flex items-center justify-between border-b border-slate-200/80 pb-2 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
          <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {t.labMonitor}
          </h3>
        </div>
        <span className="font-mono text-[11px] text-slate-500">{t.live}</span>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        {visibleMetrics.map((metric) => (
          <div
            key={metric.key}
            className="rounded-lg border border-slate-200/80 bg-slate-50/80 px-3 py-2 dark:border-slate-800/80 dark:bg-slate-900/70"
          >
            <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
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
      {showTitrationCurve && (
        <TitrationCurveChart
          naohVolume={naohVolume}
          naohMolarity={naohMolarity}
          currentPh={titrationPh}
        />
      )}

      {!hideChallenge && currentLesson.tabs.challenge && (
        <div
          className={`mt-4 rounded-lg border p-3 transition-colors ${
            isChallengeCompleted
              ? "border-emerald-500/40 bg-emerald-50 dark:border-emerald-500/50 dark:bg-emerald-950/40"
              : "border-amber-400/50 bg-amber-50/80 dark:border-amber-500/30 dark:bg-amber-950/20"
          }`}
        >
          <div className="mb-1 flex items-center justify-between">
            <span
              className={`text-xs font-semibold uppercase tracking-wide ${
                isChallengeCompleted ? "text-emerald-700 dark:text-emerald-400" : "text-amber-700 dark:text-amber-400"
              }`}
            >
              {isChallengeCompleted ? t.challengeDone : t.challengeTitle}
            </span>
            {isChallengeCompleted && (
              <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
                {t.saved}
              </span>
            )}
          </div>
          <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">
            {currentLesson.tabs.challenge.prompt}
          </p>
        </div>
      )}
    </section>
  );
}
