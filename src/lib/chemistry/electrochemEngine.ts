export type ElectrodeMetal = "Mg" | "Zn" | "Fe" | "Cu" | "Ag";

export interface MetalInfo {
  symbol: ElectrodeMetal;
  name: string;
  e0: number; // Potencial padrão de redução (V)
  plateColor: string;
  solutionColor: string;
  solutionOpacity: number;
}

export const METALS: Record<ElectrodeMetal, MetalInfo> = {
  Mg: {
    symbol: "Mg",
    name: "Magnésio (Mg)",
    e0: -2.37,
    plateColor: "#cbd5e1",
    solutionColor: "#e0f2fe",
    solutionOpacity: 0.25,
  },
  Zn: {
    symbol: "Zn",
    name: "Zinco (Zn)",
    e0: -0.76,
    plateColor: "#94a3b8",
    solutionColor: "#e0f2fe",
    solutionOpacity: 0.28,
  },
  Fe: {
    symbol: "Fe",
    name: "Ferro (Fe)",
    e0: -0.44,
    plateColor: "#64748b",
    solutionColor: "#86efac",
    solutionOpacity: 0.42,
  },
  Cu: {
    symbol: "Cu",
    name: "Cobre (Cu)",
    e0: 0.34,
    plateColor: "#d97706",
    solutionColor: "#0ea5e9",
    solutionOpacity: 0.58,
  },
  Ag: {
    symbol: "Ag",
    name: "Prata (Ag)",
    e0: 0.8,
    plateColor: "#f1f5f9",
    solutionColor: "#e2e8f0",
    solutionOpacity: 0.25,
  },
};

export interface CellAnalysis {
  left: MetalInfo;
  right: MetalInfo;
  voltage: number;
  anode: MetalInfo | null;
  cathode: MetalInfo | null;
  direction: "left-to-right" | "right-to-left" | "none";
}

export function analyzeGalvanicCell(
  leftId: string,
  rightId: string,
  circuitClosed: boolean
): CellAnalysis {
  const left = METALS[(leftId as ElectrodeMetal) ?? "Zn"] ?? METALS.Zn;
  const right = METALS[(rightId as ElectrodeMetal) ?? "Cu"] ?? METALS.Cu;

  if (left.symbol === right.symbol) {
    return {
      left,
      right,
      voltage: 0,
      anode: null,
      cathode: null,
      direction: "none",
    };
  }

  const leftIsAnode = left.e0 < right.e0;
  const anode = leftIsAnode ? left : right;
  const cathode = leftIsAnode ? right : left;
  const voltage = Number((cathode.e0 - anode.e0).toFixed(2));

  return {
    left,
    right,
    voltage: circuitClosed ? voltage : 0,
    anode,
    cathode,
    direction: !circuitClosed
      ? "none"
      : leftIsAnode
        ? "left-to-right"
        : "right-to-left",
  };
}
