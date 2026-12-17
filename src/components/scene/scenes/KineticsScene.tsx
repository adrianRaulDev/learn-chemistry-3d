"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useLabStore } from "@/store/useLabStore";
import { analyzeKinetics } from "@/lib/chemistry/kineticsEngine";
import { Hotspot3D } from "../Hotspot3D";

const BUBBLE_COUNT = 55;

export function KineticsScene() {
  const crushed = useLabStore((s) => Boolean(s.params.crushed ?? false));
  const temperature = useLabStore((s) => Number(s.params.temperature ?? 25));
  const catalyst = useLabStore((s) => Boolean(s.params.catalyst ?? false));
  const hotspots = useLabStore((s) => s.currentLesson?.scene.hotspots ?? []);

  const bubbleRefs = useRef<(THREE.Mesh | null)[]>([]);
  const kinetics = useMemo(
    () => analyzeKinetics(crushed, temperature, catalyst),
    [crushed, temperature, catalyst]
  );

  const bubbleSeeds = useMemo(() => {
    return Array.from({ length: BUBBLE_COUNT }, (_, i) => ({
      x: Math.cos(i * 1.9) * (0.18 + (i % 6) * 0.15),
      z: Math.sin(i * 1.9) * (0.18 + (i % 6) * 0.15),
      phase: (i / BUBBLE_COUNT) * 2.0,
      size: 0.038 + (i % 4) * 0.015,
    }));
  }, []);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const riseSpeed = 0.45 + Math.min(3.8, kinetics.reactionRate * 1.3);

    for (let i = 0; i < BUBBLE_COUNT; i++) {
      const m = bubbleRefs.current[i];
      if (!m) continue;
      const b = bubbleSeeds[i];
      const y = -0.95 + ((t * riseSpeed + b.phase) % 1.82);
      m.position.set(b.x + Math.sin(t * 3.5 + i) * 0.04, y, b.z);
    }
  });

  return (
    <group position={[0, -0.25, 0]}>
      {/* Chapa aquecedora metálica */}
      <mesh position={[0, -1.28, 0]} receiveShadow>
        <cylinderGeometry args={[2.0, 2.15, 0.22, 64]} />
        <meshStandardMaterial color="#0f172a" metalness={0.8} roughness={0.28} />
      </mesh>
      <mesh position={[0, -1.16, 0]}>
        <cylinderGeometry args={[1.4, 1.4, 0.04, 48]} />
        <meshStandardMaterial
          color={temperature > 45 ? "#ef4444" : "#334155"}
          emissive={temperature > 45 ? "#dc2626" : "#000000"}
          emissiveIntensity={Math.max(0, (temperature - 40) / 50)}
          metalness={0.8}
          roughness={0.25}
        />
      </mesh>

      {/* Líquido */}
      <mesh position={[0, -0.15, 0]}>
        <cylinderGeometry args={[1.22, 1.22, 1.9, 64]} />
        <meshPhysicalMaterial
          color={catalyst ? "#a855f7" : "#0ea5e9"}
          transparent
          opacity={0.26}
          roughness={0.08}
          clearcoat={1}
          depthWrite={false}
        />
      </mesh>

      {/* Vidro físico do béquer */}
      <mesh position={[0, 0, 0]}>
        <cylinderGeometry args={[1.3, 1.3, 2.3, 64, 1, true]} />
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
      <mesh position={[0, 1.15, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.3, 0.04, 16, 64]} />
        <meshPhysicalMaterial color="#e2e8f0" transparent opacity={0.55} clearcoat={1} />
      </mesh>

      {/* Comprimido inteiro vs triturado */}
      {!crushed ? (
        <mesh position={[0, -0.98, 0]} castShadow>
          <cylinderGeometry args={[0.48, 0.48, 0.18, 36]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.55} />
        </mesh>
      ) : (
        <group position={[0, -1.0, 0]}>
          {Array.from({ length: 16 }).map((_, i) => (
            <mesh
              key={i}
              position={[
                Math.cos(i * 1.4) * (0.2 + (i % 3) * 0.18),
                (i % 2) * 0.06,
                Math.sin(i * 1.4) * (0.2 + (i % 3) * 0.18),
              ]}
            >
              <dodecahedronGeometry args={[0.1, 0]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.6} />
            </mesh>
          ))}
        </group>
      )}

      {/* Bolhas glossy de CO2 */}
      {bubbleSeeds.map((b, i) => (
        <mesh
          key={i}
          ref={(el) => {
            bubbleRefs.current[i] = el;
          }}
        >
          <sphereGeometry args={[b.size, 14, 14]} />
          <meshPhysicalMaterial
            color="#e0f2fe"
            emissive="#bae6fd"
            emissiveIntensity={0.35}
            transparent
            opacity={0.85}
            clearcoat={1}
          />
        </mesh>
      ))}

      {hotspots.map((hotspot) => (
        <Hotspot3D key={hotspot.id} hotspot={hotspot} />
      ))}
    </group>
  );
}
