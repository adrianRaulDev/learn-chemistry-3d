export type FunctionalGroup = "alkane" | "alcohol" | "acid" | "amine";

export interface OrganicAnalysis {
  iupacName: string;
  molecularFormula: string;
  functionName: string;
}

const PREFIXES = ["", "Met", "Et", "Prop", "But", "Pent", "Hex"];

export function analyzeOrganicChain(
  carbons: number,
  hasDoubleBond: boolean,
  group: string
): OrganicAnalysis {
  const c = Math.max(1, Math.min(6, Math.round(carbons)));
  const doubleAllowed = c >= 2 && hasDoubleBond;
  const prefix = PREFIXES[c] ?? "Alc";
  const infix = doubleAllowed ? "en" : "an";

  // Hidrogênios base de um alcano/alceno
  let h = 2 * c + 2 - (doubleAllowed ? 2 : 0);
  let formula = `C${c > 1 ? c : ""}H${h}`;
  let iupacName = `${prefix}${infix}o`;
  let functionName = doubleAllowed ? "Hidrocarboneto (Alceno)" : "Hidrocarboneto (Alcano)";

  switch (group as FunctionalGroup) {
    case "alcohol":
      formula = `C${c > 1 ? c : ""}H${h}O`;
      iupacName = `${prefix}${infix}ol`;
      functionName = "Álcool (−OH)";
      break;
    case "acid":
      h = Math.max(2, h - 2);
      formula = `C${c > 1 ? c : ""}H${h}O₂`;
      iupacName = `Ácido ${prefix.toLowerCase()}${infix}oico`;
      functionName = "Ácido Carboxílico (−COOH)";
      break;
    case "amine":
      h = h + 1;
      formula = `C${c > 1 ? c : ""}H${h}N`;
      iupacName = `${prefix}${infix}amina`;
      functionName = "Amina (−NH₂)";
      break;
    default:
      break;
  }

  return {
    iupacName,
    molecularFormula: formula,
    functionName,
  };
}
