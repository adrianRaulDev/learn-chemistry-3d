const R = 0.0821; // Constante universal dos gases (L·atm / mol·K)

export function calculatePressureAtm(
  moles: number,
  temperatureK: number,
  volumeL: number
): number {
  if (volumeL <= 0) return 0;
  const p = (moles * R * temperatureK) / volumeL;
  return Number(p.toFixed(2));
}

export function kelvinToCelsius(kelvin: number): number {
  return Math.round(kelvin - 273.15);
}

export function getParticleSpeedFactor(temperatureK: number): number {
  return Math.sqrt(Math.max(50, temperatureK) / 300) * 2.2;
}
