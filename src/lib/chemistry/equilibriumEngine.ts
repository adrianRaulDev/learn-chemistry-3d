export interface EquilibriumAnalysis {
  no2Fraction: number; // 0.1 a 0.95 (marrom)
  n2o4Fraction: number; // incolor
  shiftDirection: string;
  kcValue: string;
  gasColor: string;
}

/**
 * Equilíbrio 2 NO2 (marrom) ⇌ N2O4 (incolor), ΔH = -57 kJ/mol (exotérmica p/ direita).
 * - Aumentar Temperatura favorece sentido endotérmico (← mais NO2 marrom).
 * - Aumentar Pressão favorece menor volume gasoso (→ mais N2O4 incolor).
 */
export function analyzeEquilibrium(
  temperatureC: number,
  pressureAtm: number
): EquilibriumAnalysis {
  // Base em 25°C e 1 atm -> ~50% NO2
  const tempEffect = (temperatureC - 25) * 0.008; // +T -> mais NO2
  const pressEffect = (pressureAtm - 1) * -0.09; // +P -> menos NO2 (mais N2O4)

  const no2Fraction = Math.max(0.08, Math.min(0.94, 0.45 + tempEffect + pressEffect));
  const n2o4Fraction = 1 - no2Fraction;

  let shiftDirection = "Equilíbrio Estável (⇌)";
  if (no2Fraction > 0.58) shiftDirection = "Deslocado ← (Mais NO₂)";
  else if (no2Fraction < 0.35) shiftDirection = "Deslocado → (Mais N₂O₄)";

  // Kc aproximado proporcional a [N2O4] / [NO2]^2
  const kc = (n2o4Fraction / (no2Fraction * no2Fraction)).toFixed(2);

  // Cor marrom proporcional à fração de NO2
  const alpha = Math.round(no2Fraction * 100);
  const gasColor = alpha > 65 ? "#7c2d12" : alpha > 35 ? "#b45309" : "#fde68a";

  return {
    no2Fraction,
    n2o4Fraction,
    shiftDirection,
    kcValue: kc,
    gasColor,
  };
}
