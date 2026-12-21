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
  const theme = useLabStore((s) => s.theme);
  const t = getText(locale);
  const [resetCount, setResetCount] = useState(0);

  const isLight = theme === "light";
  const bgHex = isLight ? "#edf3fa" : "#070b16";

  return (
    <div className="glass-panel relative h-full w-full overflow-hidden rounded-2xl">
      <div
        className={`pointer-events-none absolute inset-0 ${
          isLight
            ? "bg-[radial-gradient(circle_at_50%_35%,rgba(14,165,233,0.12),transparent_65%)]"
            : "bg-[radial-gradient(circle_at_50%_35%,rgba(56,189,248,0.12),transparent_65%)]"
        }`}
      />

      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: cameraPosition, fov: 42 }}
        gl={{ antialias: true, toneMappingExposure: isLight ? 1.05 : 1.12 }}
      >
        <color attach="background" args={[bgHex]} />
        <fog attach="fog" args={[bgHex, 15, 30]} />

        <ambientLight intensity={isLight ? 0.65 : 0.35} />
        <spotLight
          position={[8, 12, 8]}
          angle={0.35}
          penumbra={0.8}
          intensity={isLight ? 1.5 : 1.8}
          castShadow
        />
        <pointLight
          position={[-8, 4, -6]}
          intensity={isLight ? 0.6 : 0.8}
          color={isLight ? "#bae6fd" : "#38bdf8"}
        />
        <pointLight
          position={[6, -4, -6]}
          intensity={0.5}
          color={isLight ? "#e0e7ff" : "#818cf8"}
        />

        <Environment resolution={256}>
          <group rotation={[-Math.PI / 3, 0, 1]}>
            <Lightformer
              form="ring"
              intensity={isLight ? 2.4 : 2.2}
              position={[0, 10, 0]}
              scale={10}
              rotation={[Math.PI / 2, 0, 0]}
              color={isLight ? "#ffffff" : "#e0f2fe"}
            />
            <Lightformer
              form="rect"
              intensity={isLight ? 1.8 : 1.6}
              position={[-6, 4, 4]}
              scale={[8, 4, 1]}
              target={[0, 0, 0]}
              color={isLight ? "#e0f2fe" : "#38bdf8"}
            />
            <Lightformer
              form="rect"
              intensity={isLight ? 1.4 : 1.4}
              position={[6, 3, -4]}
              scale={[8, 4, 1]}
              target={[0, 0, 0]}
              color={isLight ? "#f1f5f9" : "#c084fc"}
            />
          </group>
        </Environment>

        <Sparkles
          count={32}
          scale={10}
          size={1.4}
          speed={0.25}
          opacity={isLight ? 0.25 : 0.22}
          color={isLight ? "#0284c7" : "#7dd3fc"}
        />

        <SceneRegistry type={sceneType} />

        <ContactShadows
          position={[0, -2.15, 0]}
          opacity={isLight ? 0.3 : 0.45}
          scale={12}
          blur={2.4}
          far={4.5}
          color={isLight ? "#64748b" : "#020617"}
        />

        <KeyboardCameraRig resetTrigger={resetCount} />
      </Canvas>

      <button
        type="button"
        onClick={() => setResetCount((c) => c + 1)}
        className="absolute right-3.5 top-3.5 rounded-lg border border-slate-200/90 bg-white/85 px-2.5 py-1.5 text-[11px] font-medium text-slate-700 shadow-sm backdrop-blur-md transition hover:border-sky-400 hover:bg-white hover:text-sky-700 dark:border-white/10 dark:bg-slate-950/70 dark:text-slate-300 dark:hover:border-sky-400/50 dark:hover:bg-slate-900 dark:hover:text-white"
      >
        ⟳ {locale === "en" ? "Reset View" : "Centralizar Câmera"}
      </button>

      <div className="pointer-events-none absolute bottom-3.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border border-slate-200/90 bg-white/85 px-3.5 py-1.5 text-[11px] text-slate-600 shadow-sm backdrop-blur-md dark:border-white/10 dark:bg-slate-950/75 dark:text-slate-400 dark:shadow-lg">
        {t.cameraHint}
      </div>
    </div>
  );
}
