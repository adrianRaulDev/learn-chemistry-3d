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

  const mercuryRatio = Math.max(0.08, Math.min(1, (thermo.currentTempC + 5) / 100));
  const mercuryHeight = mercuryRatio * 2.2;

  useFrame((state) => {
    if (auraRef.current) {
      const pulse = 1 + Math.sin(state.clock.elapsedTime * 3.5) * 0.06;
      const scale = progress > 0 ? pulse : 0.01;
      auraRef.current.scale.setScalar(scale);
    }
  });

  return (
    <group position={[0, -0.35, 0]}>
      {/* Base metálica do calorímetro */}
      <mesh position={[0, -1.2, 0]} receiveShadow>
        <cylinderGeometry args={[2.1, 2.25, 0.2, 64]} />
        <meshStandardMaterial color="#0f172a" metalness={0.8} roughness={0.28} />
      </mesh>

      {/* Solução interna com glow térmico */}
      <mesh position={[0, -0.38, 0]}>
        <cylinderGeometry args={[1.1, 1.1, 1.4, 48]} />
        <meshPhysicalMaterial
          color={thermo.isExothermic ? "#fb923c" : "#38bdf8"}
          emissive={thermo.isExothermic ? "#ea580c" : "#0284c7"}
          emissiveIntensity={(progress / 100) * 0.75}
          transparent
          opacity={0.55}
          roughness={0.1}
          clearcoat={1}
        />
      </mesh>

      {/* Vidro do calorímetro */}
      <mesh position={[0, 0, 0]}>
        <cylinderGeometry args={[1.2, 1.2, 2.2, 64, 1, true]} />
        <meshPhysicalMaterial
          color="#f8fafc"
          transparent
          opacity={0.24}
          roughness={0.04}
          clearcoat={1}
          ior={1.5}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
      <mesh position={[0, 1.1, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.2, 0.04, 16, 64]} />
        <meshPhysicalMaterial color="#e2e8f0" transparent opacity={0.55} clearcoat={1} />
      </mesh>

      {/* Aura térmica */}
      <mesh ref={auraRef} position={[0, 0.05, 0]}>
        <sphereGeometry args={[1.8, 32, 32]} />
        <meshBasicMaterial
          color={thermo.isExothermic ? "#f97316" : "#38bdf8"}
          transparent
          opacity={Math.min(0.24, (progress / 100) * 0.24)}
          depthWrite={false}
        />
      </mesh>

      {/* Termômetro 3D de precisão */}
      <group position={[1.75, 0.25, 0]}>
        <mesh position={[0, -1.0, 0]}>
          <sphereGeometry args={[0.24, 28, 28]} />
          <meshPhysicalMaterial
            color="#ef4444"
            emissive="#dc2626"
            emissiveIntensity={0.45}
            roughness={0.12}
            clearcoat={1}
          />
        </mesh>
        <mesh position={[0, 0.2, 0]}>
          <cylinderGeometry args={[0.12, 0.12, 2.45, 28]} />
          <meshPhysicalMaterial color="#f8fafc" transparent opacity={0.3} roughness={0.05} clearcoat={1} />
        </mesh>
        <mesh position={[0, -0.95 + mercuryHeight / 2, 0]}>
          <cylinderGeometry args={[0.065, 0.065, mercuryHeight, 20]} />
          <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={0.85} />
        </mesh>
      </group>

      {hotspots.map((hotspot) => (
        <Hotspot3D key={hotspot.id} hotspot={hotspot} />
      ))}
    </group>
  );
}
