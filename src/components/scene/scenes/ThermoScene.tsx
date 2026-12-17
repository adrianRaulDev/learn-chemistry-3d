"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useLabStore } from "@/store/useLabStore";
import { analyzeThermochemistry } from "@/lib/chemistry/thermoEngine";
import { Hotspot3D } from "../Hotspot3D";

export function ThermoScene() {
  const reactionId = useLabStore((s) => String(s.params.reaction ?? "combustion"));
  const progress = useLabStore((s) => Number(s.params.progress ?? 0));
  const hotspots = useLabStore((s) => s.currentLesson?.scene.hotspots ?? []);

  const auraRef = useRef<THREE.Mesh>(null);
  const thermo = useMemo(
    () => analyzeThermochemistry(reactionId, progress),
    [reactionId, progress]
  );

  // Altura da coluna de mercúrio do termômetro (0°C a 95°C)
  const mercuryRatio = Math.max(0.08, Math.min(1, (thermo.currentTempC + 5) / 100));
  const mercuryHeight = mercuryRatio * 2.2;

  useFrame((state) => {
    if (auraRef.current) {
      const pulse = 1 + Math.sin(state.clock.elapsedTime * 3) * 0.06;
      const scale = progress > 0 ? pulse : 0.01;
      auraRef.current.scale.setScalar(scale);
    }
  });

  return (
    <group position={[0, -0.3, 0]}>
      {/* Recipiente calorímetro */}
      <mesh position={[0, -0.35, 0]}>
        <cylinderGeometry args={[1.1, 1.1, 1.4, 40]} />
        <meshPhysicalMaterial
          color={thermo.isExothermic ? "#fb923c" : "#38bdf8"}
          transparent
          opacity={0.45}
          roughness={0.15}
        />
      </mesh>
      <mesh position={[0, 0, 0]}>
        <cylinderGeometry args={[1.2, 1.2, 2.2, 40, 1, true]} />
        <meshPhysicalMaterial
          color="#f8fafc"
          transparent
          opacity={0.22}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>

      {/* Aura térmica pulsante */}
      <mesh ref={auraRef} position={[0, 0.1, 0]}>
        <sphereGeometry args={[1.75, 28, 28]} />
        <meshBasicMaterial
          color={thermo.isExothermic ? "#ef4444" : "#0ea5e9"}
          transparent
          opacity={Math.min(0.28, (progress / 100) * 0.28)}
          depthWrite={false}
        />
      </mesh>

      {/* Termômetro 3D ao lado */}
      <group position={[1.85, 0.3, 0]}>
        <mesh position={[0, -1.0, 0]}>
          <sphereGeometry args={[0.24, 20, 20]} />
          <meshStandardMaterial color="#ef4444" roughness={0.2} />
        </mesh>
        <mesh position={[0, 0.2, 0]}>
          <cylinderGeometry args={[0.11, 0.11, 2.4, 20]} />
          <meshPhysicalMaterial color="#f8fafc" transparent opacity={0.3} />
        </mesh>
        <mesh position={[0, -0.95 + mercuryHeight / 2, 0]}>
          <cylinderGeometry args={[0.065, 0.065, mercuryHeight, 16]} />
          <meshStandardMaterial color="#ef4444" emissive="#dc2626" emissiveIntensity={0.4} />
        </mesh>
      </group>

      {hotspots.map((hotspot) => (
        <Hotspot3D key={hotspot.id} hotspot={hotspot} />
      ))}
    </group>
  );
}
