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
    <group position={[0, -0.2, 0]}>
      {/* Emissor de Laser (Esquerda) */}
      <group position={[-2.6, 0, 0]}>
        <mesh>
          <boxGeometry args={[0.9, 0.7, 0.7]} />
          <meshStandardMaterial color="#334155" metalness={0.6} roughness={0.35} />
        </mesh>
        <mesh position={[0.5, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.12, 0.16, 0.25, 20]} />
          <meshStandardMaterial color="#0ea5e9" emissive="#0284c7" emissiveIntensity={0.8} />
        </mesh>
      </group>

      {/* Detector Fotométrico (Direita) */}
      <group position={[2.6, 0, 0]}>
        <mesh>
          <boxGeometry args={[0.9, 0.7, 0.7]} />
          <meshStandardMaterial color="#334155" metalness={0.6} roughness={0.35} />
        </mesh>
        <mesh position={[-0.46, 0, 0]}>
          <boxGeometry args={[0.06, 0.42, 0.42]} />
          <meshStandardMaterial
            color="#22c55e"
            emissive="#16a34a"
            emissiveIntensity={spec.laserExitOpacity * 1.5}
          />
        </mesh>
      </group>

      {/* Feixe de entrada (100% intensidade) */}
      <mesh position={[-1.4, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.04, 0.04, 1.5, 16]} />
        <meshBasicMaterial color="#ef4444" />
      </mesh>

      {/* Feixe de saída (atenuado pela Lei de Beer-Lambert) */}
      <mesh position={[1.4, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.04, 0.04, 1.5, 16]} />
        <meshBasicMaterial
          color="#ef4444"
          transparent
          opacity={spec.laserExitOpacity}
        />
      </mesh>

      {/* Cubeta central */}
      <group position={[0, 0, 0]}>
        <mesh position={[0, -0.95 + liquidHeight / 2, 0]}>
          <boxGeometry args={[1.15, liquidHeight, 1.15]} />
          <meshPhysicalMaterial
            color="#0284c7"
            transparent
            opacity={spec.solutionOpacity}
            roughness={0.12}
          />
        </mesh>
        <mesh>
          <boxGeometry args={[1.25, 2.0, 1.25]} />
          <meshPhysicalMaterial
            color="#f8fafc"
            transparent
            opacity={0.18}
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
