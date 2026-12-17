export interface BalanceAnalysis {
  leftC: number;
  rightC: number;
  leftH: number;
  rightH: number;
  leftO: number;
  rightO: number;
  isBalanced: boolean;
  tiltAngle: number; // radianos para inclinar a balança 3D
  equationText: string;
}

/**
 * Avalia a combustão do metano: a CH4 + b O2 -> c CO2 + d H2O
 */
export function analyzeBalance(
  a: number,
  b: number,
  c: number,
  d: number
): BalanceAnalysis {
  const leftC = a * 1;
  const rightC = c * 1;
  const leftH = a * 4;
  const rightH = d * 2;
  const leftO = b * 2;
  const rightO = c * 2 + d * 1;

  const isBalanced =
    leftC === rightC && leftH === rightH && leftO === rightO && a > 0 && b > 0;

  // Massa molar aproximada de cada lado para dar inclinação física real à balança
  const leftMass = a * 16 + b * 32;
  const rightMass = c * 44 + d * 18;
  const diff = rightMass - leftMass;
  const tiltAngle = Math.max(-0.28, Math.min(0.28, -diff * 0.004));

  return {
    leftC,
    rightC,
    leftH,
    rightH,
    leftO,
    rightO,
    isBalanced,
    tiltAngle,
    equationText: `${a}CH₄ + ${b}O₂ → ${c}CO₂ + ${d}H₂O`,
  };
}
