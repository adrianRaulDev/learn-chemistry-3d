"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { useLabStore } from "@/store/useLabStore";
import { calculateBeerLambert } from "@/lib/chemistry/spectroEngine";
import { Hotspot3D } from "../Hotspot3D";

export function SpectroScene() {
  const moles = useLabStore((s) => Number(s.params.soluteMoles ?? 0.5));
  const volume = useLabStore((s) => Number(s.params.waterVolume ?? 1.0));
  const hotspots = useLabStore((s) => s.currentLesson?.scene.hotspots ?? []);

  const spec = useMemo(
    () => calculateBeerLambert(moles, volume),
    [moles, volume]
  );

  const liquidHeight = Math.min(1.85, 0.65 + volume * 0.55);

  return (
    <group position={[0, -0.25, 0]}>
      {/* Trilho óptico metálico */}
      <mesh position={[0, -1.15, 0]} receiveShadow>
        <boxGeometry args={[6.8, 0.22, 1.8]} />
        <meshStandardMaterial color="#0f172a" metalness={0.8} roughness={0.28} />
      </mesh>
      <mesh position={[0, -1.02, 0]}>
        <boxGeometry args={[6.4, 0.05, 1.4]} />
        <meshStandardMaterial color="#334155" metalness={0.85} roughness={0.22} />
      </mesh>

      {/* Emissor de Laser (Esquerda) */}
      <group position={[-2.6, 0, 0]}>
        <mesh position={[0, -0.68, 0]}>
          <cylinderGeometry args={[0.12, 0.16, 0.7, 20]} />
          <meshStandardMaterial color="#64748b" metalness={0.85} roughness={0.25} />
        </mesh>
        <mesh castShadow>
          <boxGeometry args={[1.0, 0.72, 0.76]} />
          <meshStandardMaterial color="#1e293b" metalness={0.75} roughness={0.3} />
        </mesh>
        <mesh position={[0.55, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.11, 0.16, 0.24, 24]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.9} roughness={0.2} />
        </mesh>
        <mesh position={[0.68, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.07, 0.07, 0.04, 20]} />
          <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={2} />
        </mesh>
      </group>

      {/* Detector Fotométrico (Direita) */}
      <group position={[2.6, 0, 0]}>
        <mesh position={[0, -0.68, 0]}>
          <cylinderGeometry args={[0.12, 0.16, 0.7, 20]} />
          <meshStandardMaterial color="#64748b" metalness={0.85} roughness={0.25} />
        </mesh>
        <mesh castShadow>
          <boxGeometry args={[1.0, 0.72, 0.76]} />
          <meshStandardMaterial color="#1e293b" metalness={0.75} roughness={0.3} />
        </mesh>
        <mesh position={[-0.51, 0, 0]}>
          <boxGeometry args={[0.06, 0.44, 0.44]} />
          <meshPhysicalMaterial
            color="#22c55e"
            emissive="#22c55e"
            emissiveIntensity={spec.laserExitOpacity * 2.2}
            clearcoat={1}
          />
        </mesh>
      </group>

      {/* Feixe de entrada (núcleo + glow) */}
      <mesh position={[-1.3, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.03, 0.03, 1.4, 16]} />
        <meshBasicMaterial color="#fca5a5" />
      </mesh>
      <mesh position={[-1.3, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.08, 0.08, 1.4, 16]} />
        <meshBasicMaterial color="#ef4444" transparent opacity={0.35} depthWrite={false} />
      </mesh>

      {/* Feixe de saída atenuado */}
      <mesh position={[1.35, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.03, 0.03, 1.45, 16]} />
        <meshBasicMaterial color="#fca5a5" transparent opacity={spec.laserExitOpacity} />
      </mesh>
      <mesh position={[1.35, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.08, 0.08, 1.45, 16]} />
        <meshBasicMaterial color="#ef4444" transparent opacity={spec.laserExitOpacity * 0.35} depthWrite={false} />
      </mesh>

      {/* Cubeta de quartzo com suporte */}
      <group position={[0, 0, 0]}>
        <mesh position={[0, -0.98, 0]}>
          <boxGeometry args={[1.4, 0.08, 1.4]} />
          <meshStandardMaterial color="#334155" metalness={0.85} roughness={0.25} />
        </mesh>
        <mesh position={[0, -0.94 + liquidHeight / 2, 0]}>
          <boxGeometry args={[1.14, liquidHeight, 1.14]} />
          <meshPhysicalMaterial
            color="#0284c7"
            transparent
            opacity={spec.solutionOpacity}
            roughness={0.08}
            clearcoat={1}
          />
        </mesh>
        <mesh position={[0, 0.04, 0]}>
          <boxGeometry args={[1.24, 2.0, 1.24]} />
          <meshPhysicalMaterial
            color="#f8fafc"
            transparent
            opacity={0.22}
            roughness={0.04}
            clearcoat={1}
            ior={1.5}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      </group>

      {hotspots.map((hotspot) => (
        <Hotspot3D key={hotspot.id} hotspot={hotspot} />
      ))}
    </group>
  );
}
