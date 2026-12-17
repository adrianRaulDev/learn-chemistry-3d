export interface WaterQualityAnalysis {
  finalPh: number;
  turbidityPct: number;
  purityPct: number;
  statusLabel: string;
  isApproved: boolean;
}

/**
 * Estação de tratamento:
 * - Água bruta começa ácida (pH 4.0) -> precisa de baseDose = 3 para chegar a pH 7.0
 * - Turbidez começa em 100% -> precisa de flocculant = 4 para chegar a 0%
 * - Cloração ideal -> chlorine = 2 para desinfecção completa (sem excesso)
 */
export function analyzeWaterTreatment(
  baseDose: number,
  flocculant: number,
  chlorine: number
): WaterQualityAnalysis {
  const finalPh = Number(Math.max(3, Math.min(11, 4.0 + baseDose * 1.0)).toFixed(1));
  const turbidityPct = Math.max(0, Math.round(100 - flocculant * 25));

  // Penalidades para calcular pureza (0 a 100%)
  const phError = Math.abs(finalPh - 7.0) * 15;
  const turbError = turbidityPct * 0.45;
  const chlorineError = Math.abs(chlorine - 2) * 15;

  const purityPct = Math.max(0, Math.min(100, Math.round(100 - phError - turbError - chlorineError)));
  const isApproved = finalPh === 7.0 && turbidityPct === 0 && chlorine === 2;

  return {
    finalPh,
    turbidityPct,
    purityPct,
    statusLabel: isApproved ? "Potável (Aprovada!)" : purityPct >= 70 ? "Quase pronta" : "Imprópria",
    isApproved,
  };
}
