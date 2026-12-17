export type ElementCategory =
  | "nonmetal"
  | "noble-gas"
  | "alkali-metal"
  | "alkaline-earth"
  | "metalloid"
  | "post-transition"
  | "halogen";

export interface ElementInfo {
  z: number;
  symbol: string;
  name: string;
  mass: number;
  group: number;
  period: number;
  category: ElementCategory;
  electronegativity: number | null;
}

export const PERIODIC_ELEMENTS: ElementInfo[] = [
  { z: 1, symbol: "H", name: "Hidrogênio", mass: 1.008, group: 1, period: 1, category: "nonmetal", electronegativity: 2.2 },
  { z: 2, symbol: "He", name: "Hélio", mass: 4.0026, group: 18, period: 1, category: "noble-gas", electronegativity: null },
  { z: 3, symbol: "Li", name: "Lítio", mass: 6.94, group: 1, period: 2, category: "alkali-metal", electronegativity: 0.98 },
  { z: 4, symbol: "Be", name: "Berílio", mass: 9.0122, group: 2, period: 2, category: "alkaline-earth", electronegativity: 1.57 },
  { z: 5, symbol: "B", name: "Boro", mass: 10.81, group: 13, period: 2, category: "metalloid", electronegativity: 2.04 },
  { z: 6, symbol: "C", name: "Carbono", mass: 12.011, group: 14, period: 2, category: "nonmetal", electronegativity: 2.55 },
  { z: 7, symbol: "N", name: "Nitrogênio", mass: 14.007, group: 15, period: 2, category: "nonmetal", electronegativity: 3.04 },
  { z: 8, symbol: "O", name: "Oxigênio", mass: 15.999, group: 16, period: 2, category: "nonmetal", electronegativity: 3.44 },
  { z: 9, symbol: "F", name: "Flúor", mass: 18.998, group: 17, period: 2, category: "halogen", electronegativity: 3.98 },
  { z: 10, symbol: "Ne", name: "Neônio", mass: 20.18, group: 18, period: 2, category: "noble-gas", electronegativity: null },
  { z: 11, symbol: "Na", name: "Sódio", mass: 22.99, group: 1, period: 3, category: "alkali-metal", electronegativity: 0.93 },
  { z: 12, symbol: "Mg", name: "Magnésio", mass: 24.305, group: 2, period: 3, category: "alkaline-earth", electronegativity: 1.31 },
  { z: 13, symbol: "Al", name: "Alumínio", mass: 26.982, group: 13, period: 3, category: "post-transition", electronegativity: 1.61 },
  { z: 14, symbol: "Si", name: "Silício", mass: 28.085, group: 14, period: 3, category: "metalloid", electronegativity: 1.9 },
  { z: 15, symbol: "P", name: "Fósforo", mass: 30.974, group: 15, period: 3, category: "nonmetal", electronegativity: 2.19 },
  { z: 16, symbol: "S", name: "Enxofre", mass: 32.06, group: 16, period: 3, category: "nonmetal", electronegativity: 2.58 },
  { z: 17, symbol: "Cl", name: "Cloro", mass: 35.45, group: 17, period: 3, category: "halogen", electronegativity: 3.16 },
  { z: 18, symbol: "Ar", name: "Argônio", mass: 39.948, group: 18, period: 3, category: "noble-gas", electronegativity: null },
];

export const CATEGORY_LABELS: Record<ElementCategory, string> = {
  nonmetal: "Ametal",
  "noble-gas": "Gás Nobre",
  "alkali-metal": "Metal Alcalino",
  "alkaline-earth": "Metal Alcalino-Terroso",
  metalloid: "Semimetal",
  "post-transition": "Outros Metais",
  halogen: "Halogênio",
};

const ELEMENTS_MAP: Record<number, ElementInfo> = Object.fromEntries(
  PERIODIC_ELEMENTS.map((e) => [e.z, e])
);

export function getElementByZ(protons: number): ElementInfo {
  return (
    ELEMENTS_MAP[protons] ?? {
      z: protons,
      symbol: "?",
      name: "Desconhecido",
      mass: 0,
      group: 1,
      period: 1,
      category: "nonmetal",
      electronegativity: null,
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
