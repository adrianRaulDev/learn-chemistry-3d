"use client";

import { SceneType } from "@/types/lesson";
import { AtomScene } from "./scenes/AtomScene";
import { BondScene } from "./scenes/BondScene";
import { CrystalScene } from "./scenes/CrystalScene";
import { MoleculeScene } from "./scenes/MoleculeScene";
import { BeakerPhScene } from "./scenes/BeakerPhScene";
import { DissolveScene } from "./scenes/DissolveScene";
import { BalanceScene } from "./scenes/BalanceScene";
import { SpectroScene } from "./scenes/SpectroScene";
import { GasPistonScene } from "./scenes/GasPistonScene";
import { ThermoScene } from "./scenes/ThermoScene";
import { KineticsScene } from "./scenes/KineticsScene";
import { EquilibriumScene } from "./scenes/EquilibriumScene";
import { DaniellCellScene } from "./scenes/DaniellCellScene";
import { OrganicChainScene } from "./scenes/OrganicChainScene";
import { TitrationScene } from "./scenes/TitrationScene";
import { WaterTreatmentScene } from "./scenes/WaterTreatmentScene";

const SCENE_MAP: Record<SceneType, React.ComponentType> = {
  atom: AtomScene,
  "covalent-bond": BondScene,
  crystal: CrystalScene,
  molecule: MoleculeScene,
  "beaker-ph": BeakerPhScene,
  dissolve: DissolveScene,
  balance: BalanceScene,
  spectrophotometer: SpectroScene,
  "gas-piston": GasPistonScene,
  thermochemistry: ThermoScene,
  kinetics: KineticsScene,
  equilibrium: EquilibriumScene,
  "daniell-cell": DaniellCellScene,
  "organic-chains": OrganicChainScene,
  titration: TitrationScene,
  "water-treatment": WaterTreatmentScene,
};

export function SceneRegistry({ type }: { type: SceneType }) {
  const ActiveScene = SCENE_MAP[type] ?? AtomScene;
  return <ActiveScene />;
}
