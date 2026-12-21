"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Float, Lightformer, OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import {
  CATEGORY_ACCENT_HEX,
  ElementInfo,
  getElectronShells,
  getNeutronCount,
} from "@/lib/chemistry/periodicTable";
import { useLabStore } from "@/store/useLabStore";
import { getText } from "@/lib/i18n";

interface ElementAtomPreview3DProps {
  element: ElementInfo;
}

interface NucleusProps {
  protons: number;
  neutrons: number;
  paused: boolean;
  accentColor: string;
}

/**
 * Renderiza o núcleo atômico usando InstancedMesh (apenas 2 draw calls),
 * garantindo 60 FPS do Hidrogênio (1) até o Oganessônio (294 núcleons).
 */
function InstancedNucleus({ protons, neutrons, paused, accentColor }: NucleusProps) {
  const groupRef = useRef<THREE.Group>(null);
  const protonMeshRef = useRef<THREE.InstancedMesh>(null);
  const neutronMeshRef = useRef<THREE.InstancedMesh>(null);

  const { protonPositions, neutronPositions, coreRadius } = useMemo(() => {
    const total = Math.max(1, protons + neutrons);
    const pPos: THREE.Vector3[] = [];
    const nPos: THREE.Vector3[] = [];

    // Intercala prótons e nêutrons para distribuição homogênea
    const types: ("p" | "n")[] = [];
    let p = protons;
    let n = neutrons;
    while (p > 0 || n > 0) {
      if (p > 0) {
        types.push("p");
        p--;
      }
      if (n > 0) {
        types.push("n");
        n--;
      }
    }

    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    // Núcleons ficam levemente mais compactos em elementos muito pesados
    const nucleonSpacing = total > 80 ? 0.145 : total > 25 ? 0.175 : 0.21;
    let maxR = 0.22;

    types.forEach((type, i) => {
      if (total === 1) {
        pPos.push(new THREE.Vector3(0, 0, 0));
        return;
      }
      const r = nucleonSpacing * Math.cbrt(i + 1);
      if (r > maxR) maxR = r;
      const y = 1 - (i / (total - 1)) * 2;
      const radiusAtY = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = goldenAngle * i;
      const vec = new THREE.Vector3(
        Math.cos(theta) * radiusAtY * r,
        y * r,
        Math.sin(theta) * radiusAtY * r
      );
      if (type === "p") pPos.push(vec);
      else nPos.push(vec);
    });

    return {
      protonPositions: pPos,
      neutronPositions: nPos,
      coreRadius: maxR + 0.2,
    };
  }, [protons, neutrons]);

  const nucleonRadius = protons + neutrons > 80 ? 0.14 : protons + neutrons > 25 ? 0.17 : 0.21;

  useEffect(() => {
    const dummy = new THREE.Object3D();
    if (protonMeshRef.current) {
      protonPositions.forEach((pos, idx) => {
        dummy.position.copy(pos);
        dummy.updateMatrix();
        protonMeshRef.current!.setMatrixAt(idx, dummy.matrix);
      });
      protonMeshRef.current.instanceMatrix.needsUpdate = true;
    }
    if (neutronMeshRef.current) {
      neutronPositions.forEach((pos, idx) => {
        dummy.position.copy(pos);
        dummy.updateMatrix();
        neutronMeshRef.current!.setMatrixAt(idx, dummy.matrix);
      });
      neutronMeshRef.current.instanceMatrix.needsUpdate = true;
    }
  }, [protonPositions, neutronPositions]);

  useFrame((_, delta) => {
    if (!paused && groupRef.current) {
      groupRef.current.rotation.y += delta * 0.45;
      groupRef.current.rotation.x += delta * 0.2;
    }
  });

  return (
    <group ref={groupRef}>
      {/* Halo energético suave do núcleo */}
      <mesh>
        <sphereGeometry args={[coreRadius * 1.18, 24, 24]} />
        <meshBasicMaterial
          color={accentColor}
          transparent
          opacity={0.09}
          depthWrite={false}
        />
      </mesh>

      {protonPositions.length > 0 && (
        <instancedMesh
          key={`p-${protonPositions.length}-${nucleonRadius}`}
          ref={protonMeshRef}
          args={[undefined, undefined, protonPositions.length]}
        >
          <sphereGeometry args={[nucleonRadius, 16, 16]} />
          <meshPhysicalMaterial
            color="#f43f5e"
            emissive="#9f1239"
            emissiveIntensity={0.35}
            roughness={0.18}
            metalness={0.22}
            clearcoat={1}
          />
        </instancedMesh>
      )}

      {neutronPositions.length > 0 && (
        <instancedMesh
          key={`n-${neutronPositions.length}-${nucleonRadius}`}
          ref={neutronMeshRef}
          args={[undefined, undefined, neutronPositions.length]}
        >
          <sphereGeometry args={[nucleonRadius, 16, 16]} />
          <meshPhysicalMaterial
            color="#94a3b8"
            emissive="#1e293b"
            emissiveIntensity={0.2}
            roughness={0.22}
            metalness={0.28}
            clearcoat={1}
          />
        </instancedMesh>
      )}
    </group>
  );
}

function PreviewShell({
  shellIndex,
  count,
  radius,
  showOrbits,
  paused,
  accentColor,
}: {
  shellIndex: number;
  count: number;
  radius: number;
  showOrbits: boolean;
  paused: boolean;
  accentColor: string;
}) {
  const ringRef = useRef<THREE.Group>(null);
  const speed = Math.max(0.28, 1.5 - shellIndex * 0.17) * (shellIndex % 2 === 0 ? 1 : -1);

  // Inclinações distribuídas no espaço 3D para camadas sobrepostas ficarem legíveis
  const tilt: [number, number, number] = [
    shellIndex * 0.44 + 0.2,
    shellIndex * 0.58,
    shellIndex * 0.25,
  ];

  useFrame((_, delta) => {
    if (!paused && ringRef.current) {
      ringRef.current.rotation.z += delta * speed;
    }
  });

  if (count === 0) return null;

  const electronSize = count > 20 ? 0.085 : 0.105;

  return (
    <group rotation={tilt}>
      {showOrbits && (
        <mesh>
          <torusGeometry args={[radius, 0.014, 12, 96]} />
          <meshStandardMaterial
            color={accentColor}
            emissive={accentColor}
            emissiveIntensity={0.4}
            transparent
            opacity={0.32}
          />
        </mesh>
      )}

      <group ref={ringRef}>
        {Array.from({ length: count }).map((_, idx) => {
          const angle = (idx / count) * Math.PI * 2;
          const x = Math.cos(angle) * radius;
          const y = Math.sin(angle) * radius;
          return (
            <mesh key={idx} position={[x, y, 0]}>
              <sphereGeometry args={[electronSize, 14, 14]} />
              <meshPhysicalMaterial
                color="#e0f2fe"
                emissive={accentColor}
                emissiveIntensity={1.5}
                roughness={0.1}
                clearcoat={1}
              />
            </mesh>
          );
        })}
      </group>
    </group>
  );
}

function AtomModelRig({
  element,
  paused,
  showOrbits,
}: {
  element: ElementInfo;
  paused: boolean;
  showOrbits: boolean;
}) {
  const shells = useMemo(() => getElectronShells(element.z), [element.z]);
  const neutrons = useMemo(() => getNeutronCount(element), [element]);
  const accentColor = CATEGORY_ACCENT_HEX[element.category] ?? "#38bdf8";

  // Calcula raios das camadas (K até Q) e escala automática para caber na janela
  const baseRadius = element.z > 50 ? 1.35 : element.z > 18 ? 1.15 : 0.95;
  const shellStep = 0.56;
  const maxRadius = baseRadius + (shells.length - 1) * shellStep;
  const fitScale = 2.45 / Math.max(1.4, maxRadius);

  return (
    <Float speed={paused ? 0 : 1.4} rotationIntensity={0.1} floatIntensity={0.18}>
      <group scale={fitScale}>
        <InstancedNucleus
          protons={element.z}
          neutrons={neutrons}
          paused={paused}
          accentColor={accentColor}
        />

        {shells.map((count, idx) => (
          <PreviewShell
            key={`${element.z}-shell-${idx}`}
            shellIndex={idx}
            count={count}
            radius={baseRadius + idx * shellStep}
            showOrbits={showOrbits}
            paused={paused}
            accentColor={accentColor}
          />
        ))}
      </group>
    </Float>
  );
}

export function ElementAtomPreview3D({ element }: ElementAtomPreview3DProps) {
  const locale = useLabStore((s) => s.locale);
  const theme = useLabStore((s) => s.theme);
  const t = getText(locale);
  const [paused, setPaused] = useState(false);
  const [showOrbits, setShowOrbits] = useState(true);
  const accentColor = CATEGORY_ACCENT_HEX[element.category] ?? "#38bdf8";
  const isLight = theme === "light";

  return (
    <div className="relative h-64 w-full overflow-hidden rounded-xl border border-slate-200 bg-[#edf3fa] dark:border-white/10 dark:bg-[#050811] sm:h-72">
      {/* Glow radial sutil na cor da família química */}
      <div
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          background: `radial-gradient(circle at 50% 50%, ${accentColor}, transparent 68%)`,
        }}
      />

      <Canvas
        dpr={[1, 2]}
        camera={{ position: [0, 1.4, 6.2], fov: 42 }}
        gl={{ antialias: true, toneMappingExposure: 1.1 }}
      >
        <color attach="background" args={[isLight ? "#edf3fa" : "#050811"]} />
        <ambientLight intensity={isLight ? 0.7 : 0.4} />
        <pointLight position={[6, 8, 8]} intensity={1.3} />
        <pointLight position={[-6, -4, -6]} intensity={0.6} color={accentColor} />

        <Environment resolution={128}>
          <group rotation={[-Math.PI / 3, 0, 1]}>
            <Lightformer
              form="ring"
              intensity={2}
              position={[0, 8, 0]}
              scale={8}
              rotation={[Math.PI / 2, 0, 0]}
              color="#e0f2fe"
            />
            <Lightformer
              form="rect"
              intensity={1.5}
              position={[-6, 3, 4]}
              scale={[6, 3, 1]}
              target={[0, 0, 0]}
              color={accentColor}
            />
          </group>
        </Environment>

        <AtomModelRig element={element} paused={paused} showOrbits={showOrbits} />

        <OrbitControls
          enablePan={false}
          enableDamping
          dampingFactor={0.07}
          minDistance={3.2}
          maxDistance={11}
        />
      </Canvas>

      {/* Badge superior esquerdo */}
      <div className="pointer-events-none absolute left-3 top-3 flex items-center gap-2 rounded-lg border border-slate-200 bg-white/85 px-2.5 py-1 shadow-sm backdrop-blur-md dark:border-white/10 dark:bg-slate-950/75">
        <span
          className="h-2 w-2 rounded-full"
          style={{ backgroundColor: accentColor }}
        />
        <span className="font-mono text-[11px] font-semibold text-slate-800 dark:text-slate-200">
          {t.atomModel3D} · {element.symbol}
        </span>
      </div>

      {/* Controles rápidos no canto superior direito */}
      <div className="absolute right-3 top-3 flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => setShowOrbits((v) => !v)}
          className={`rounded-lg border px-2 py-1 text-[10px] font-medium backdrop-blur-md transition ${
            showOrbits
              ? "border-sky-500/50 bg-sky-500/15 text-sky-800 dark:border-sky-400/40 dark:bg-sky-500/20 dark:text-sky-200"
              : "border-slate-200 bg-white/85 text-slate-500 hover:text-slate-900 dark:border-white/10 dark:bg-slate-950/70 dark:text-slate-400 dark:hover:text-white"
          }`}
        >
          {t.orbits}
        </button>
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          className="rounded-lg border border-slate-200 bg-white/85 px-2 py-1 text-[10px] font-medium text-slate-700 shadow-sm backdrop-blur-md transition hover:border-slate-300 hover:text-slate-950 dark:border-white/10 dark:bg-slate-950/75 dark:text-slate-300 dark:hover:border-white/25 dark:hover:text-white"
        >
          {paused ? `▶ ${t.play}` : `⏸ ${t.pause}`}
        </button>
      </div>

      {/* Legenda inferior */}
      <div className="pointer-events-none absolute bottom-2.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border border-slate-200 bg-white/85 px-3 py-0.5 text-[10px] text-slate-600 shadow-sm backdrop-blur-md dark:border-white/10 dark:bg-slate-950/75 dark:text-slate-400">
        {t.dragToRotate}
      </div>
    </div>
  );
}
