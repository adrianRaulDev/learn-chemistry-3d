"use client";

import { SceneType } from "@/types/lesson";
import { AtomScene } from "./scenes/AtomScene";
import { BondScene } from "./scenes/BondScene";
import { CrystalScene } from "./scenes/CrystalScene";
import { MoleculeScene } from "./scenes/MoleculeScene";
import { BeakerPhScene } from "./scenes/BeakerPhScene";
import { GasPistonScene } from "./scenes/GasPistonScene";
import { DaniellCellScene } from "./scenes/DaniellCellScene";
import { TitrationScene } from "./scenes/TitrationScene";

const SCENE_MAP: Record<SceneType, React.ComponentType> = {
  atom: AtomScene,
  "covalent-bond": BondScene,
  crystal: CrystalScene,
  molecule: MoleculeScene,
  "beaker-ph": BeakerPhScene,
  "gas-piston": GasPistonScene,
  "daniell-cell": DaniellCellScene,
  titration: TitrationScene,
};

export function SceneRegistry({ type }: { type: SceneType }) {
  const ActiveScene = SCENE_MAP[type] ?? AtomScene;
  return <ActiveScene />;
}
