"use client";

import { SceneType } from "@/types/lesson";
import { AtomScene } from "./scenes/AtomScene";
import { BeakerPhScene } from "./scenes/BeakerPhScene";

const SCENE_MAP: Partial<Record<SceneType, React.ComponentType>> = {
  atom: AtomScene,
  "beaker-ph": BeakerPhScene,
};

export function SceneRegistry({ type }: { type: SceneType }) {
  const ActiveScene = SCENE_MAP[type] ?? AtomScene;
  return <ActiveScene />;
}
