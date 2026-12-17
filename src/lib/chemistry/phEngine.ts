export type IndicatorType =
  | "phenolphthalein"
  | "red-cabbage"
  | "bromothymol-blue";

interface ColorStop {
  ph: number;
  hex: string;
  opacity: number;
}

const INDICATOR_STOPS: Record<IndicatorType, ColorStop[]> = {
  phenolphthalein: [
    { ph: 0, hex: "#e0f2fe", opacity: 0.25 },
    { ph: 8.2, hex: "#e0f2fe", opacity: 0.25 },
    { ph: 10.0, hex: "#ec4899", opacity: 0.78 },
    { ph: 14, hex: "#db2777", opacity: 0.85 },
  ],
  "bromothymol-blue": [
    { ph: 0, hex: "#facc15", opacity: 0.75 },
    { ph: 6.0, hex: "#facc15", opacity: 0.75 },
    { ph: 7.0, hex: "#22c55e", opacity: 0.75 },
    { ph: 7.6, hex: "#2563eb", opacity: 0.8 },
    { ph: 14, hex: "#1d4ed8", opacity: 0.82 },
  ],
  "red-cabbage": [
    { ph: 1, hex: "#ef4444", opacity: 0.8 },
    { ph: 4, hex: "#c026d3", opacity: 0.78 },
    { ph: 7, hex: "#6366f1", opacity: 0.75 },
    { ph: 9, hex: "#06b6d4", opacity: 0.75 },
    { ph: 11, hex: "#10b981", opacity: 0.78 },
    { ph: 13, hex: "#eab308", opacity: 0.8 },
  ],
};

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "");
  const num = parseInt(clean, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function rgbToHex(r: number, g: number, b: number): string {
  const toHex = (n: number) =>
    Math.round(Math.max(0, Math.min(255, n)))
      .toString(16)
      .padStart(2, "0");
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

export function calculatePh(acidDrops: number, baseDrops: number): number {
  const netDrops = acidDrops - baseDrops;
  if (netDrops === 0) return 7.0;

  const totalVolumeL = 0.1 + (acidDrops + baseDrops) * 0.00005;
  const excessMoles = Math.abs(netDrops) * 0.00005 * 1.0;
  const molarity = excessMoles / totalVolumeL;

  if (netDrops > 0) {
    const ph = -Math.log10(molarity);
    return Number(Math.max(0.5, Math.min(6.99, ph)).toFixed(2));
  } else {
    const poh = -Math.log10(molarity);
    const ph = 14 - poh;
    return Number(Math.max(7.01, Math.min(13.5, ph)).toFixed(2));
  }
}

export function formatHPlusConcentration(ph: number): string {
  const conc = Math.pow(10, -ph);
  const [coeff, exp] = conc.toExponential(1).split("e");
  return `${coeff} × 10^${Number(exp)} mol/L`;
}

export function getIndicatorVisual(
  ph: number,
  indicator: IndicatorType
): { color: string; opacity: number } {
  const stops = INDICATOR_STOPS[indicator] ?? INDICATOR_STOPS["red-cabbage"];

  if (ph <= stops[0].ph) {
    return { color: stops[0].hex, opacity: stops[0].opacity };
  }
  const last = stops[stops.length - 1];
  if (ph >= last.ph) {
    return { color: last.hex, opacity: last.opacity };
  }

  for (let i = 0; i < stops.length - 1; i++) {
    const start = stops[i];
    const end = stops[i + 1];

    if (ph >= start.ph && ph <= end.ph) {
      const t = (ph - start.ph) / (end.ph - start.ph);
      const [r1, g1, b1] = hexToRgb(start.hex);
      const [r2, g2, b2] = hexToRgb(end.hex);

      return {
        color: rgbToHex(
          r1 + (r2 - r1) * t,
          g1 + (g2 - g1) * t,
          b1 + (b2 - b1) * t
        ),
        opacity: start.opacity + (end.opacity - start.opacity) * t,
      };
    }
  }

  return { color: last.hex, opacity: last.opacity };
}
