"use client";

import { SceneType } from "@/types/lesson";
import { AtomScene } from "./scenes/AtomScene";
import { MoleculeScene } from "./scenes/MoleculeScene";
import { BeakerPhScene } from "./scenes/BeakerPhScene";
import { GasPistonScene } from "./scenes/GasPistonScene";
import { TitrationScene } from "./scenes/TitrationScene";

const SCENE_MAP: Partial<Record<SceneType, React.ComponentType>> = {
  atom: AtomScene,
  molecule: MoleculeScene,
  "beaker-ph": BeakerPhScene,
  "gas-piston": GasPistonScene,
  titration: TitrationScene,
};

export function SceneRegistry({ type }: { type: SceneType }) {
  const ActiveScene = SCENE_MAP[type] ?? AtomScene;
  return <ActiveScene />;
}
