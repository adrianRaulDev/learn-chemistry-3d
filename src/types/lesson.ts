export type Locale = "pt" | "en";
export type ThemeMode = "dark" | "light";

export type SceneType =
  | "atom"
  | "covalent-bond"
  | "crystal"
  | "molecule"
  | "beaker-ph"
  | "dissolve"
  | "balance"
  | "spectrophotometer"
  | "gas-piston"
  | "thermochemistry"
  | "kinetics"
  | "equilibrium"
  | "daniell-cell"
  | "organic-chains"
  | "titration"
  | "water-treatment";

export interface Hotspot {
  id: string;
  label: string;
  description: string;
  position: [number, number, number];
}

export interface ControlConfig {
  id: string;
  type: "counter" | "slider" | "select" | "toggle" | "action";
  label: string;
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  options?: { value: string; label: string }[];
  defaultValue: number | string | boolean;
}

export interface LessonData {
  id: number;
  slug: string;
  module: string;
  title: string;
  subtitle: string;
  scene: {
    type: SceneType;
    cameraPosition: [number, number, number];
    cameraTarget: [number, number, number];
    initialParams: Record<string, number | string | boolean>;
    hotspots: Hotspot[];
  };
  tabs: {
    summary: {
      intro: string;
      highlights: string[];
    };
    concepts: {
      title: string;
      body: string;
    }[];
    formulas: {
      label: string;
      expression: string;
      explanation: string;
    }[];
    challenge: {
      prompt: string;
      targetState: Record<string, number | string | boolean>;
    };
  };
  controls: ControlConfig[];
  monitorFields: string[];
}
