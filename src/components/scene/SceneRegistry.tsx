"use client";

import { SceneType } from "@/types/lesson";
import { AtomScene } from "./scenes/AtomScene";
import { BeakerPhScene } from "./scenes/BeakerPhScene";
import { GasPistonScene } from "./scenes/GasPistonScene";

const SCENE_MAP: Partial<Record<SceneType, React.ComponentType>> = {
  atom: AtomScene,
  "beaker-ph": BeakerPhScene,
  "gas-piston": GasPistonScene,
};

export function SceneRegistry({ type }: { type: SceneType }) {
  const ActiveScene = SCENE_MAP[type] ?? AtomScene;
  return <ActiveScene />;
}
