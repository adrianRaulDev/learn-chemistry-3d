export interface VseprResult {
  geometryName: string;
  bondAngle: string;
  exampleFormula: string;
  stericNumber: number;
  atomPositions: [number, number, number][];
  lonePairPositions: [number, number, number][];
}

const BOND_LENGTH = 1.9;
const LONE_PAIR_DIST = 1.45;

const STERIC_DIRECTIONS: Record<number, [number, number, number][]> = {
  2: [
    [1, 0, 0],
    [-1, 0, 0],
  ],
  3: [
    [0, 1, 0],
    [Math.sin((2 * Math.PI) / 3), Math.cos((2 * Math.PI) / 3), 0],
    [Math.sin((4 * Math.PI) / 3), Math.cos((4 * Math.PI) / 3), 0],
  ],
  4: [
    [0, 1, 0],
    [0.9428, -0.3333, 0],
    [-0.4714, -0.3333, 0.8165],
    [-0.4714, -0.3333, -0.8165],
  ],
  5: [
    [1, 0, 0],
    [-0.5, 0, 0.866],
    [-0.5, 0, -0.866],
    [0, 1, 0],
    [0, -1, 0],
  ],
  6: [
    [0, 1, 0],
    [0, -1, 0],
    [1, 0, 0],
    [-1, 0, 0],
    [0, 0, 1],
    [0, 0, -1],
  ],
};

const GEOMETRY_TABLE: Record<
  string,
  { name: string; angle: string; example: string }
> = {
  "2-0": { name: "Linear", angle: "180°", example: "CO₂ / BeCl₂" },
  "2-1": { name: "Angular", angle: "~119°", example: "SO₂ / O₃" },
  "2-2": { name: "Angular", angle: "104,5°", example: "H₂O" },
  "3-0": { name: "Trigonal Plana", angle: "120°", example: "BF₃" },
  "3-1": { name: "Piramidal Trigonal", angle: "107°", example: "NH₃" },
  "3-2": { name: "Forma de T", angle: "< 90°", example: "ClF₃" },
  "4-0": { name: "Tetraédrica", angle: "109,5°", example: "CH₄" },
  "4-1": { name: "Gangorra", angle: "< 90° / < 120°", example: "SF₄" },
  "4-2": { name: "Quadrada Plana", angle: "90°", example: "XeF₄" },
  "5-0": { name: "Bipiramidal Trigonal", angle: "90° e 120°", example: "PCl₅" },
  "5-1": { name: "Piramidal Quadrada", angle: "< 90°", example: "BrF₅" },
  "6-0": { name: "Octaédrica", angle: "90°", example: "SF₆" },
};

function scale(
  v: [number, number, number],
  s: number
): [number, number, number] {
  return [v[0] * s, v[1] * s, v[2] * s];
}

export function computeVsepr(
  bondedAtoms: number,
  lonePairs: number
): VseprResult {
  const safeBonded = Math.max(2, Math.min(6, bondedAtoms));
  const safeLone = Math.max(0, Math.min(2, lonePairs, 6 - safeBonded));
  const stericNumber = safeBonded + safeLone;

  const dirs = STERIC_DIRECTIONS[stericNumber] ?? STERIC_DIRECTIONS[4];
  const loneDirs = dirs.slice(0, safeLone);
  const bondDirs = dirs.slice(safeLone, safeLone + safeBonded);

  const info = GEOMETRY_TABLE[`${safeBonded}-${safeLone}`] ?? {
    name: "Personalizada",
    angle: "—",
    example: "—",
  };

  return {
    geometryName: info.name,
    bondAngle: info.angle,
    exampleFormula: info.example,
    stericNumber,
    atomPositions: bondDirs.map((d) => scale(d, BOND_LENGTH)),
    lonePairPositions: loneDirs.map((d) => scale(d, LONE_PAIR_DIST)),
  };
}
