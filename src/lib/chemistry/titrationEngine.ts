export interface CurvePoint {
  volume: number;
  ph: number;
}

const DEFAULT_ACID_VOLUME_ML = 25;
const DEFAULT_ACID_MOLARITY = 0.1;

export function calculateTitrationPh(
  naohVolumeMl: number,
  naohMolarity: number,
  acidVolumeMl = DEFAULT_ACID_VOLUME_ML,
  acidMolarity = DEFAULT_ACID_MOLARITY
): number {
  const molesAcid = (acidVolumeMl / 1000) * acidMolarity;
  const molesBase = (naohVolumeMl / 1000) * naohMolarity;
  const totalVolumeL = (acidVolumeMl + naohVolumeMl) / 1000;

  const diff = molesAcid - molesBase;

  if (Math.abs(diff) < 1e-7) return 7.0;

  if (diff > 0) {
    const concH = diff / totalVolumeL;
    return Number(Math.max(0.5, -Math.log10(concH)).toFixed(2));
  } else {
    const concOH = Math.abs(diff) / totalVolumeL;
    const poh = -Math.log10(concOH);
    return Number(Math.min(13.5, 14 - poh).toFixed(2));
  }
}

export function getEquivalenceVolumeMl(
  naohMolarity: number,
  acidVolumeMl = DEFAULT_ACID_VOLUME_ML,
  acidMolarity = DEFAULT_ACID_MOLARITY
): number {
  if (naohMolarity <= 0) return 0;
  return Number(((acidVolumeMl * acidMolarity) / naohMolarity).toFixed(1));
}

export function generateTitrationCurve(
  naohMolarity: number,
  maxVolumeMl = 50
): CurvePoint[] {
  const points: CurvePoint[] = [];
  for (let v = 0; v <= maxVolumeMl; v += 0.5) {
    points.push({
      volume: v,
      ph: calculateTitrationPh(v, naohMolarity),
    });
  }
  return points;
}
