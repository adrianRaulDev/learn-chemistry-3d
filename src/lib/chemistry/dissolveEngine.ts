export type SoluteType = "salt" | "sugar" | "oil";

export interface DissolveAnalysis {
  soluteName: string;
  polarity: string;
  mixtureType: string;
  interaction: string;
  dissolves: boolean;
}

export function analyzeDissolution(
  solute: string,
  stirring: boolean
): DissolveAnalysis {
  switch (solute as SoluteType) {
    case "salt":
      return {
        soluteName: "Sal de Cozinha (NaCl)",
        polarity: "Iônico (Polar)",
        mixtureType: stirring ? "Homogênea (Solvatada)" : "Dissolvendo...",
        interaction: "Íon-Dipolo (H₂O cerca Na⁺ e Cl⁻)",
        dissolves: true,
      };
    case "sugar":
      return {
        soluteName: "Sacarose (C₁₂H₂₂O₁₁)",
        polarity: "Molecular Polar",
        mixtureType: stirring ? "Homogênea (Dissolvida)" : "Dissolvendo...",
        interaction: "Ligações de Hidrogênio",
        dissolves: true,
      };
    case "oil":
    default:
      return {
        soluteName: "Óleo Vegetal (Lipídio)",
        polarity: "Apolar (Hidrofóbico)",
        mixtureType: "Heterogênea (2 fases)",
        interaction: "Sem afinidade com a água",
        dissolves: false,
      };
  }
}
