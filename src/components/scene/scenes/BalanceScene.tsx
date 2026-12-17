"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useLabStore } from "@/store/useLabStore";
import { analyzeBalance } from "@/lib/chemistry/balanceEngine";
import { Hotspot3D } from "../Hotspot3D";

export function BalanceScene() {
  const a = useLabStore((s) => Number(s.params.ch4 ?? 1));
  const b = useLabStore((s) => Number(s.params.o2 ?? 1));
  const c = useLabStore((s) => Number(s.params.co2 ?? 1));
  const d = useLabStore((s) => Number(s.params.h2o ?? 1));
  const hotspots = useLabStore((s) => s.currentLesson?.scene.hotspots ?? []);

  const beamRef = useRef<THREE.Group>(null);

  const analysis = useMemo(() => analyzeBalance(a, b, c, d), [a, b, c, d]);

  useFrame((_, delta) => {
    if (beamRef.current) {
      beamRef.current.rotation.z = THREE.MathUtils.lerp(
        beamRef.current.rotation.z,
        analysis.tiltAngle,
        Math.min(1, delta * 5)
      );
    }
  });

  return (
    <group position={[0, -0.5, 0]}>
      {/* Base da balança */}
      <mesh position={[0, -1.2, 0]}>
        <cylinderGeometry args={[1.1, 1.3, 0.25, 32]} />
        <meshStandardMaterial color="#334155" metalness={0.5} roughness={0.4} />
      </mesh>
      {/* Coluna central */}
      <mesh position={[0, -0.1, 0]}>
        <cylinderGeometry args={[0.14, 0.18, 2.2, 24]} />
        <meshStandardMaterial color="#64748b" metalness={0.6} roughness={0.3} />
      </mesh>

      {/* Travessão giratório */}
      <group ref={beamRef} position={[0, 0.95, 0]}>
        <mesh>
          <boxGeometry args={[4.6, 0.12, 0.22]} />
          <meshStandardMaterial
            color={analysis.isBalanced ? "#22c55e" : "#94a3b8"}
            metalness={0.5}
            roughness={0.3}
          />
        </mesh>

        {/* Prato Esquerdo (Reagentes: CH4 + O2) */}
        <group position={[-2.0, -0.7, 0]}>
          <mesh position={[0, 0.35, 0]}>
            <cylinderGeometry args={[0.025, 0.025, 0.7, 12]} />
            <meshStandardMaterial color="#cbd5e1" />
          </mesh>
          <mesh>
            <cylinderGeometry args={[0.95, 0.85, 0.1, 32]} />
            <meshStandardMaterial color="#1e293b" metalness={0.4} roughness={0.4} />
          </mesh>
          {/* Esferas representando moléculas de CH4 (cinza) e O2 (vermelho) */}
          {Array.from({ length: a }).map((_, i) => (
            <mesh key={`ch4-${i}`} position={[-0.45 + i * 0.28, 0.25, -0.2]}>
              <sphereGeometry args={[0.18, 16, 16]} />
              <meshStandardMaterial color="#94a3b8" />
            </mesh>
          ))}
          {Array.from({ length: b }).map((_, i) => (
            <mesh key={`o2-${i}`} position={[-0.45 + i * 0.28, 0.25, 0.25]}>
              <sphereGeometry args={[0.16, 16, 16]} />
              <meshStandardMaterial color="#ef4444" />
            </mesh>
          ))}
        </group>

        {/* Prato Direito (Produtos: CO2 + H2O) */}
        <group position={[2.0, -0.7, 0]}>
          <mesh position={[0, 0.35, 0]}>
            <cylinderGeometry args={[0.025, 0.025, 0.7, 12]} />
            <meshStandardMaterial color="#cbd5e1" />
          </mesh>
          <mesh>
            <cylinderGeometry args={[0.95, 0.85, 0.1, 32]} />
            <meshStandardMaterial color="#1e293b" metalness={0.4} roughness={0.4} />
          </mesh>
          {/* Esferas representando CO2 (âmbar) e H2O (azul) */}
          {Array.from({ length: c }).map((_, i) => (
            <mesh key={`co2-${i}`} position={[-0.45 + i * 0.28, 0.25, -0.2]}>
              <sphereGeometry args={[0.18, 16, 16]} />
              <meshStandardMaterial color="#f59e0b" />
            </mesh>
          ))}
          {Array.from({ length: d }).map((_, i) => (
            <mesh key={`h2o-${i}`} position={[-0.45 + i * 0.28, 0.25, 0.25]}>
              <sphereGeometry args={[0.16, 16, 16]} />
              <meshStandardMaterial color="#38bdf8" />
            </mesh>
          ))}
        </group>
      </group>

      {hotspots.map((hotspot) => (
        <Hotspot3D key={hotspot.id} hotspot={hotspot} />
      ))}
    </group>
  );
}
