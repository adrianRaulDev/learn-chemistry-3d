export interface KineticsAnalysis {
  reactionRate: number; // mol/s relativos
  activationEnergy: number; // kJ/mol
  estimatedTimeSec: number;
  speedLabel: string;
}

export function analyzeKinetics(
  crushed: boolean,
  temperatureC: number,
  catalyst: boolean
): KineticsAnalysis {
  const surfaceFactor = crushed ? 2.4 : 1.0;
  const tempFactor = Math.pow(1.6, (temperatureC - 20) / 15);
  const catalystFactor = catalyst ? 2.2 : 1.0;

  const rate = Number((0.15 * surfaceFactor * tempFactor * catalystFactor).toFixed(2));
  const activationEnergy = catalyst ? 38 : 75;
  const estimatedTimeSec = Number(Math.max(2, 45 / (surfaceFactor * tempFactor * catalystFactor)).toFixed(1));

  let speedLabel = "Lenta";
  if (rate > 1.8) speedLabel = "Muito Rápida (Explosiva)";
  else if (rate > 0.7) speedLabel = "Rápida";
  else if (rate > 0.3) speedLabel = "Moderada";

  return {
    reactionRate: rate,
    activationEnergy,
    estimatedTimeSec,
    speedLabel,
  };
}
