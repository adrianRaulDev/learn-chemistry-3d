export interface IonicAnalysis {
  ionCharges: string;
  deltaEN: string;
  crystalCount: string;
  bondCharacter: string;
}

export function analyzeNaCl(
  transferred: boolean,
  latticeSize: number
): IonicAnalysis {
  const safeSize = Math.max(1, Math.min(3, Math.round(latticeSize)));
  const totalIons = safeSize === 1 ? 2 : safeSize * safeSize * safeSize;

  return {
    ionCharges: transferred ? "Na⁺ e Cl⁻" : "Na⁰ e Cl⁰ (Neutros)",
    deltaEN: "2,23 (3,16 − 0,93)",
    crystalCount: safeSize === 1 ? "1 par (2 íons)" : `${totalIons} íons (${safeSize}×${safeSize}×${safeSize})`,
    bondCharacter: transferred ? "Iônica (Atração Eletrostática)" : "Aguardando transferência",
  };
}
