"use client";

import { useEffect, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  Lightformer,
  OrbitControls,
  Sparkles,
} from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { SceneType } from "@/types/lesson";
import { useLabStore } from "@/store/useLabStore";
import { getText } from "@/lib/i18n";
import { SceneRegistry } from "./SceneRegistry";

interface Stage3DProps {
  sceneType: SceneType;
  cameraPosition: [number, number, number];
}

function KeyboardCameraRig({ resetTrigger }: { resetTrigger: number }) {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const keys = useRef<Record<string, boolean>>({});

  useEffect(() => {
    if (resetTrigger > 0 && controlsRef.current) {
      controlsRef.current.reset();
    }
  }, [resetTrigger]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        document.activeElement?.tagName === "INPUT" ||
        document.activeElement?.tagName === "SELECT"
      ) {
        return;
      }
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
    const speed = delta * 2.0;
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
      enableDamping
      dampingFactor={0.06}
      minDistance={3.2}
      maxDistance={16}
    />
  );
}

export function Stage3D({ sceneType, cameraPosition }: Stage3DProps) {
  const locale = useLabStore((s) => s.locale);
  const t = getText(locale);
  const [resetCount, setResetCount] = useState(0);

  return (
    <div className="glass-panel relative h-full w-full overflow-hidden rounded-2xl">
      {/* Subtle radial studio backdrop */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,rgba(56,189,248,0.12),transparent_65%)]" />

      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: cameraPosition, fov: 42 }}
        gl={{ antialias: true, toneMappingExposure: 1.12 }}
      >
        <color attach="background" args={["#070b16"]} />
        <fog attach="fog" args={["#070b16", 14, 28]} />

        {/* Iluminação de Estúdio (3 pontos + HDRI procedural offline) */}
        <ambientLight intensity={0.35} />
        <spotLight
          position={[8, 12, 8]}
          angle={0.35}
          penumbra={0.8}
          intensity={1.8}
          castShadow
        />
        <pointLight position={[-8, 4, -6]} intensity={0.8} color="#38bdf8" />
        <pointLight position={[6, -4, -6]} intensity={0.5} color="#818cf8" />

        <Environment resolution={256}>
          <group rotation={[-Math.PI / 3, 0, 1]}>
            <Lightformer
              form="ring"
              intensity={2.2}
              position={[0, 10, 0]}
              scale={10}
              rotation={[Math.PI / 2, 0, 0]}
              color="#e0f2fe"
            />
            <Lightformer
              form="rect"
              intensity={1.6}
              position={[-6, 4, 4]}
              scale={[8, 4, 1]}
              target={[0, 0, 0]}
              color="#38bdf8"
            />
            <Lightformer
              form="rect"
              intensity={1.4}
              position={[6, 3, -4]}
              scale={[8, 4, 1]}
              target={[0, 0, 0]}
              color="#c084fc"
            />
          </group>
        </Environment>

        {/* Partículas sutis de ambiente */}
        <Sparkles
          count={35}
          scale={10}
          size={1.4}
          speed={0.25}
          opacity={0.22}
          color="#7dd3fc"
        />

        <SceneRegistry type={sceneType} />

        {/* Sombra de contato realista no piso */}
        <ContactShadows
          position={[0, -2.15, 0]}
          opacity={0.45}
          scale={12}
          blur={2.4}
          far={4.5}
          color="#020617"
        />

        <KeyboardCameraRig resetTrigger={resetCount} />
      </Canvas>

      {/* Botão flutuante de Reset de Câmera (Bencho / 60fps style) */}
      <button
        type="button"
        onClick={() => setResetCount((c) => c + 1)}
        className="absolute right-3.5 top-3.5 rounded-lg border border-white/10 bg-slate-950/70 px-2.5 py-1.5 text-[11px] font-medium text-slate-300 backdrop-blur-md transition hover:border-sky-400/50 hover:bg-slate-900 hover:text-white"
      >
        ⟳ {locale === "en" ? "Reset View" : "Centralizar Câmera"}
      </button>

      {/* Dica de controles na base */}
      <div className="pointer-events-none absolute bottom-3.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border border-white/10 bg-slate-950/75 px-3.5 py-1.5 text-[11px] text-slate-400 shadow-lg backdrop-blur-md">
        {t.cameraHint}
      </div>
    </div>
  );
}
