export type ReactionThermoId = "combustion" | "ice-pack" | "neutralization";

export interface ThermoAnalysis {
  name: string;
  typeLabel: string;
  deltaH: number; // kJ/mol
  initialTempC: number;
  currentTempC: number;
  isExothermic: boolean;
}

const THERMO_DATA: Record<
  ReactionThermoId,
  { name: string; deltaH: number; deltaTMax: number }
> = {
  combustion: {
    name: "Combustão do Etanol",
    deltaH: -1367,
    deltaTMax: 65,
  },
  "ice-pack": {
    name: "Bolsa de Gelo (NH₄NO₃ + H₂O)",
    deltaH: 25.7,
    deltaTMax: -22,
  },
  neutralization: {
    name: "Neutralização (HCl + NaOH)",
    deltaH: -57.3,
    deltaTMax: 18,
  },
};

export function analyzeThermochemistry(
  reactionId: string,
  progressPct: number
): ThermoAnalysis {
  const data =
    THERMO_DATA[(reactionId as ReactionThermoId) ?? "combustion"] ??
    THERMO_DATA.combustion;
  const t = Math.max(0, Math.min(1, progressPct / 100));
  const initialTempC = 25;
  const currentTempC = Number((initialTempC + data.deltaTMax * t).toFixed(1));
  const isExothermic = data.deltaH < 0;

  return {
    name: data.name,
    typeLabel: isExothermic ? "Exotérmica (Libera calor)" : "Endotérmica (Absorve calor)",
    deltaH: data.deltaH,
    initialTempC,
    currentTempC,
    isExothermic,
  };
}
