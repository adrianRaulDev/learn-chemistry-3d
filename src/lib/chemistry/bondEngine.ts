export type BondPairId = "H-H" | "O-O" | "N-N" | "H-Cl";

export interface BondPairInfo {
  id: BondPairId;
  formula: string;
  atomA: { symbol: string; color: string; radius: number };
  atomB: { symbol: string; color: string; radius: number };
  bondOrder: 1 | 2 | 3;
  bondTypeLabel: string;
  eqDistance: number; // Angstroms
  bondEnergy: number; // kJ/mol
  polarity: string;
}

const BOND_PAIRS: Record<BondPairId, BondPairInfo> = {
  "H-H": {
    id: "H-H",
    formula: "H₂",
    atomA: { symbol: "H", color: "#f8fafc", radius: 0.42 },
    atomB: { symbol: "H", color: "#f8fafc", radius: 0.42 },
    bondOrder: 1,
    bondTypeLabel: "Simples (σ)",
    eqDistance: 0.8,
    bondEnergy: 436,
    polarity: "Apolar",
  },
  "O-O": {
    id: "O-O",
    formula: "O₂",
    atomA: { symbol: "O", color: "#ef4444", radius: 0.56 },
    atomB: { symbol: "O", color: "#ef4444", radius: 0.56 },
    bondOrder: 2,
    bondTypeLabel: "Dupla (σ + π)",
    eqDistance: 1.2,
    bondEnergy: 498,
    polarity: "Apolar",
  },
  "N-N": {
    id: "N-N",
    formula: "N₂",
    atomA: { symbol: "N", color: "#3b82f6", radius: 0.54 },
    atomB: { symbol: "N", color: "#3b82f6", radius: 0.54 },
    bondOrder: 3,
    bondTypeLabel: "Tripla (σ + 2π)",
    eqDistance: 1.1,
    bondEnergy: 945,
    polarity: "Apolar",
  },
  "H-Cl": {
    id: "H-Cl",
    formula: "HCl",
    atomA: { symbol: "H", color: "#f8fafc", radius: 0.42 },
    atomB: { symbol: "Cl", color: "#22c55e", radius: 0.68 },
    bondOrder: 1,
    bondTypeLabel: "Simples Polar",
    eqDistance: 1.3,
    bondEnergy: 431,
    polarity: "Polar",
  },
};

export function getBondPairInfo(pair: string): BondPairInfo {
  return BOND_PAIRS[(pair as BondPairId) ?? "H-H"] ?? BOND_PAIRS["H-H"];
}

export function evaluateBondStatus(
  distance: number,
  eqDistance: number
): { label: string; isStable: boolean; isRepelling: boolean } {
  if (distance < eqDistance - 0.25) {
    return { label: "Repulsão Nuclear", isStable: false, isRepelling: true };
  }
  if (Math.abs(distance - eqDistance) <= 0.25) {
    return { label: "Ligação Estável!", isStable: true, isRepelling: false };
  }
  return { label: "Átomos Separados", isStable: false, isRepelling: false };
}
