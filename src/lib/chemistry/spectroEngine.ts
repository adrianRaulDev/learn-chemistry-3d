export interface SpectroAnalysis {
  molarity: number;
  absorbance: number;
  transmittancePct: number;
  laserExitOpacity: number;
  solutionOpacity: number;
}

/**
 * Lei de Beer-Lambert: A = ε · b · c
 * Usando ε = 1.6 L/(mol·cm) e caminho óptico b = 1 cm.
 */
export function calculateBeerLambert(
  moles: number,
  volumeL: number
): SpectroAnalysis {
  const safeVol = Math.max(0.1, volumeL);
  const molarity = Number((moles / safeVol).toFixed(2));
  const epsilon = 1.1;
  const absorbance = Number(Math.min(2.5, epsilon * molarity).toFixed(2));
  const transmittance = Math.pow(10, -absorbance);
  const transmittancePct = Number((transmittance * 100).toFixed(1));

  return {
    molarity,
    absorbance,
    transmittancePct,
    laserExitOpacity: Math.max(0.05, Math.min(1, transmittance)),
    solutionOpacity: Math.min(0.92, 0.12 + molarity * 0.32),
  };
}
