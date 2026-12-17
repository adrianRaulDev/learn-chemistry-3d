"use client";

import { useEffect, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { SceneType } from "@/types/lesson";
import { SceneRegistry } from "./SceneRegistry";

interface Stage3DProps {
  sceneType: SceneType;
  cameraPosition: [number, number, number];
}

function KeyboardCameraRig() {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const keys = useRef<Record<string, boolean>>({});

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      keys.current[e.key.toLowerCase()] = true;
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keys.current[e.key.toLowerCase()] = false;
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, []);

  useFrame((_, delta) => {
    const ctrl = controlsRef.current;
    if (!ctrl) return;
    const speed = delta * 2.2;
    if (keys.current["q"]) ctrl.setAzimuthalAngle(ctrl.getAzimuthalAngle() + speed);
    if (keys.current["e"]) ctrl.setAzimuthalAngle(ctrl.getAzimuthalAngle() - speed);
    if (keys.current["w"]) ctrl.setPolarAngle(Math.max(0.2, ctrl.getPolarAngle() - speed * 0.7));
    if (keys.current["s"]) ctrl.setPolarAngle(Math.min(Math.PI - 0.2, ctrl.getPolarAngle() + speed * 0.7));
    if (keys.current["a"]) ctrl.setAzimuthalAngle(ctrl.getAzimuthalAngle() - speed);
    if (keys.current["d"]) ctrl.setAzimuthalAngle(ctrl.getAzimuthalAngle() + speed);
    ctrl.update();
  });

  return (
    <OrbitControls
      ref={controlsRef}
      enablePan={false}
      minDistance={3.5}
      maxDistance={15}
    />
  );
}

export function Stage3D({ sceneType, cameraPosition }: Stage3DProps) {
  return (
    <div className="relative h-full w-full overflow-hidden rounded-2xl border border-slate-800 bg-gradient-to-b from-slate-900 to-slate-950">
      <Canvas camera={{ position: cameraPosition, fov: 45 }}>
        <ambientLight intensity={0.6} />
        <directionalLight position={[6, 10, 8]} intensity={1.2} />
        <pointLight position={[-8, -6, -6]} intensity={0.4} color="#38bdf8" />
        <SceneRegistry type={sceneType} />
        <KeyboardCameraRig />
      </Canvas>

      <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full border border-slate-800 bg-slate-950/80 px-3 py-1 text-[11px] text-slate-400 backdrop-blur-md">
        Arraste ou use WASD / Q-E para girar · Role para dar zoom · Clique nos pontos
      </div>
    </div>
  );
}
