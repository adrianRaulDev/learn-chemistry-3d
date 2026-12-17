"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useLabStore } from "@/store/useLabStore";
import { analyzeKinetics } from "@/lib/chemistry/kineticsEngine";
import { Hotspot3D } from "../Hotspot3D";

const BUBBLE_COUNT = 45;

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
      x: Math.cos(i * 1.9) * (0.2 + (i % 5) * 0.16),
      z: Math.sin(i * 1.9) * (0.2 + (i % 5) * 0.16),
      phase: (i / BUBBLE_COUNT) * 2.0,
      size: 0.04 + (i % 4) * 0.015,
    }));
  }, []);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const riseSpeed = 0.4 + Math.min(3.5, kinetics.reactionRate * 1.2);

    for (let i = 0; i < BUBBLE_COUNT; i++) {
      const m = bubbleRefs.current[i];
      if (!m) continue;
      const b = bubbleSeeds[i];
      const y = -0.95 + ((t * riseSpeed + b.phase) % 1.85);
      m.position.set(b.x + Math.sin(t * 3 + i) * 0.04, y, b.z);
    }
  });

  return (
    <group position={[0, -0.2, 0]}>
      {/* Béquer */}
      <mesh position={[0, 0, 0]}>
        <cylinderGeometry args={[1.3, 1.3, 2.3, 44, 1, true]} />
        <meshPhysicalMaterial
          color="#f8fafc"
          transparent
          opacity={0.2}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
      {/* Água */}
      <mesh position={[0, -0.15, 0]}>
        <cylinderGeometry args={[1.22, 1.22, 1.9, 44]} />
        <meshPhysicalMaterial
          color={catalyst ? "#a855f7" : "#38bdf8"}
          transparent
          opacity={0.24}
          depthWrite={false}
        />
      </mesh>

      {/* Comprimido inteiro vs triturado */}
      {!crushed ? (
        <mesh position={[0, -0.95, 0]}>
          <cylinderGeometry args={[0.45, 0.45, 0.18, 28]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.6} />
        </mesh>
      ) : (
        <group position={[0, -0.98, 0]}>
          {Array.from({ length: 14 }).map((_, i) => (
            <mesh
              key={i}
              position={[
                Math.cos(i * 1.4) * 0.45,
                (i % 2) * 0.06,
                Math.sin(i * 1.4) * 0.45,
              ]}
            >
              <dodecahedronGeometry args={[0.11, 0]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.7} />
            </mesh>
          ))}
        </group>
      )}

      {/* Bolhas de CO2 subindo */}
      {bubbleSeeds.map((b, i) => (
        <mesh
          key={i}
          ref={(el) => {
            bubbleRefs.current[i] = el;
          }}
        >
          <sphereGeometry args={[b.size, 10, 10]} />
          <meshStandardMaterial color="#e0f2fe" transparent opacity={0.85} />
        </mesh>
      ))}

      {hotspots.map((hotspot) => (
        <Hotspot3D key={hotspot.id} hotspot={hotspot} />
      ))}
    </group>
  );
}
