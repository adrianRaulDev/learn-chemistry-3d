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
      {/* Pedestal metálico polido */}
      <mesh position={[0, -1.25, 0]} receiveShadow>
        <cylinderGeometry args={[1.2, 1.45, 0.24, 48]} />
        <meshStandardMaterial color="#0f172a" metalness={0.8} roughness={0.25} />
      </mesh>
      <mesh position={[0, -1.08, 0]}>
        <cylinderGeometry args={[0.8, 0.95, 0.14, 36]} />
        <meshStandardMaterial color="#334155" metalness={0.85} roughness={0.22} />
      </mesh>
      {/* Coluna central cromada */}
      <mesh position={[0, -0.05, 0]} castShadow>
        <cylinderGeometry args={[0.13, 0.18, 2.2, 32]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.92} roughness={0.18} />
      </mesh>
      {/* Pivô central luminoso */}
      <mesh position={[0, 1.0, 0]}>
        <sphereGeometry args={[0.2, 24, 24]} />
        <meshPhysicalMaterial
          color={analysis.isBalanced ? "#22c55e" : "#38bdf8"}
          emissive={analysis.isBalanced ? "#16a34a" : "#0284c7"}
          emissiveIntensity={0.85}
          clearcoat={1}
        />
      </mesh>

      {/* Travessão giratório */}
      <group ref={beamRef} position={[0, 1.0, 0]}>
        <mesh castShadow>
          <boxGeometry args={[4.6, 0.12, 0.22]} />
          <meshStandardMaterial
            color={analysis.isBalanced ? "#22c55e" : "#94a3b8"}
            emissive={analysis.isBalanced ? "#15803d" : "#000000"}
            emissiveIntensity={0.4}
            metalness={0.8}
            roughness={0.22}
          />
        </mesh>

        {/* Prato Esquerdo (Reagentes) */}
        <group position={[-2.05, -0.78, 0]}>
          {[-0.45, 0.45].map((xOff, idx) => (
            <mesh key={idx} position={[xOff * 0.5, 0.4, 0]} rotation={[0, 0, xOff * 0.45]}>
              <cylinderGeometry args={[0.018, 0.018, 0.85, 12]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.2} />
            </mesh>
          ))}
          <mesh castShadow>
            <cylinderGeometry args={[1.0, 0.88, 0.12, 48]} />
            <meshStandardMaterial color="#1e293b" metalness={0.75} roughness={0.28} />
          </mesh>
          <mesh position={[0, 0.06, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.98, 0.025, 16, 48]} />
            <meshStandardMaterial color="#64748b" metalness={0.85} roughness={0.2} />
          </mesh>
          {Array.from({ length: a }).map((_, i) => (
            <mesh key={`ch4-${i}`} position={[-0.45 + i * 0.3, 0.26, -0.22]} castShadow>
              <sphereGeometry args={[0.18, 24, 24]} />
              <meshPhysicalMaterial color="#94a3b8" roughness={0.18} clearcoat={1} />
            </mesh>
          ))}
          {Array.from({ length: b }).map((_, i) => (
            <mesh key={`o2-${i}`} position={[-0.45 + i * 0.3, 0.26, 0.24]} castShadow>
              <sphereGeometry args={[0.16, 24, 24]} />
              <meshPhysicalMaterial color="#f43f5e" emissive="#9f1239" emissiveIntensity={0.25} roughness={0.15} clearcoat={1} />
            </mesh>
          ))}
        </group>

        {/* Prato Direito (Produtos) */}
        <group position={[2.05, -0.78, 0]}>
          {[-0.45, 0.45].map((xOff, idx) => (
            <mesh key={idx} position={[xOff * 0.5, 0.4, 0]} rotation={[0, 0, xOff * 0.45]}>
              <cylinderGeometry args={[0.018, 0.018, 0.85, 12]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.2} />
            </mesh>
          ))}
          <mesh castShadow>
            <cylinderGeometry args={[1.0, 0.88, 0.12, 48]} />
            <meshStandardMaterial color="#1e293b" metalness={0.75} roughness={0.28} />
          </mesh>
          <mesh position={[0, 0.06, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.98, 0.025, 16, 48]} />
            <meshStandardMaterial color="#64748b" metalness={0.85} roughness={0.2} />
          </mesh>
          {Array.from({ length: c }).map((_, i) => (
            <mesh key={`co2-${i}`} position={[-0.45 + i * 0.3, 0.26, -0.22]} castShadow>
              <sphereGeometry args={[0.18, 24, 24]} />
              <meshPhysicalMaterial color="#f59e0b" emissive="#b45309" emissiveIntensity={0.25} roughness={0.15} clearcoat={1} />
            </mesh>
          ))}
          {Array.from({ length: d }).map((_, i) => (
            <mesh key={`h2o-${i}`} position={[-0.45 + i * 0.3, 0.26, 0.24]} castShadow>
              <sphereGeometry args={[0.16, 24, 24]} />
              <meshPhysicalMaterial color="#38bdf8" emissive="#0284c7" emissiveIntensity={0.3} roughness={0.15} clearcoat={1} />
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
