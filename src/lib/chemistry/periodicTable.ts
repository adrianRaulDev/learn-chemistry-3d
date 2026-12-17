export interface ElementInfo {
  z: number;
  symbol: string;
  name: string;
}

const ELEMENTS: Record<number, ElementInfo> = {
  1: { z: 1, symbol: "H", name: "Hidrogênio" },
  2: { z: 2, symbol: "He", name: "Hélio" },
  3: { z: 3, symbol: "Li", name: "Lítio" },
  4: { z: 4, symbol: "Be", name: "Berílio" },
  5: { z: 5, symbol: "B", name: "Boro" },
  6: { z: 6, symbol: "C", name: "Carbono" },
  7: { z: 7, symbol: "N", name: "Nitrogênio" },
  8: { z: 8, symbol: "O", name: "Oxigênio" },
  9: { z: 9, symbol: "F", name: "Flúor" },
  10: { z: 10, symbol: "Ne", name: "Neônio" },
  11: { z: 11, symbol: "Na", name: "Sódio" },
  12: { z: 12, symbol: "Mg", name: "Magnésio" },
  13: { z: 13, symbol: "Al", name: "Alumínio" },
  14: { z: 14, symbol: "Si", name: "Silício" },
  15: { z: 15, symbol: "P", name: "Fósforo" },
  16: { z: 16, symbol: "S", name: "Enxofre" },
  17: { z: 17, symbol: "Cl", name: "Cloro" },
  18: { z: 18, symbol: "Ar", name: "Argônio" },
};

export function getElementByZ(protons: number): ElementInfo {
  return (
    ELEMENTS[protons] ?? {
      z: protons,
      symbol: "?",
      name: "Desconhecido",
    }
  );
}

export function formatChargeLabel(charge: number): string {
  if (charge === 0) return "0 (Neutro)";
  return charge > 0 ? `+${charge} (Cátion)` : `${charge} (Ânion)`;
}

export function formatIonSymbol(symbol: string, charge: number): string {
  if (charge === 0) return symbol;
  const abs = Math.abs(charge);
  const sign = charge > 0 ? "+" : "−";
  return `${symbol}${abs > 1 ? abs : ""}${sign}`;
}
