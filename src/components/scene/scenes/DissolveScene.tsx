"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useLabStore } from "@/store/useLabStore";
import { SoluteType } from "@/lib/chemistry/dissolveEngine";
import { Hotspot3D } from "../Hotspot3D";

const WATER_COUNT = 30;
const SOLUTE_COUNT = 18;

export function DissolveScene() {
  const solute = useLabStore((s) => (s.params.solute as SoluteType) ?? "salt");
  const stirring = useLabStore((s) => Boolean(s.params.stirring ?? false));
  const hotspots = useLabStore((s) => s.currentLesson?.scene.hotspots ?? []);

  const waterRefs = useRef<(THREE.Mesh | null)[]>([]);
  const soluteRefs = useRef<(THREE.Mesh | null)[]>([]);
  const stirBarRef = useRef<THREE.Mesh>(null);

  const seeds = useMemo(() => {
    return Array.from({ length: WATER_COUNT + SOLUTE_COUNT }, (_, i) => ({
      angle: (i * 2.399) % (Math.PI * 2),
      radius: 0.24 + ((i * 0.37) % 0.85),
      yOffset: ((i * 0.53) % 1.35) - 0.65,
      speed: 0.55 + ((i * 0.19) % 0.75),
    }));
  }, []);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const speedMult = stirring ? 3.4 : 0.65;

    if (stirBarRef.current && stirring) {
      stirBarRef.current.rotation.y += delta * 15;
    }

    for (let i = 0; i < WATER_COUNT; i++) {
      const m = waterRefs.current[i];
      if (!m) continue;
      const s = seeds[i];
      const ang = s.angle + t * s.speed * speedMult;
      m.position.set(
        Math.cos(ang) * s.radius,
        -0.25 + s.yOffset + Math.sin(t * 2.2 + i) * 0.08,
        Math.sin(ang) * s.radius
      );
    }

    for (let i = 0; i < SOLUTE_COUNT; i++) {
      const m = soluteRefs.current[i];
      if (!m) continue;
      const s = seeds[WATER_COUNT + i];
      const ang = s.angle + t * s.speed * speedMult * 0.85;

      if (solute === "oil") {
        m.position.set(
          Math.cos(ang) * s.radius * 0.92,
          0.62 + Math.sin(t * 1.6 + i) * 0.04,
          Math.sin(ang) * s.radius * 0.92
        );
      } else if (stirring) {
        m.position.set(
          Math.cos(ang) * s.radius * 0.92,
          -0.22 + s.yOffset,
          Math.sin(ang) * s.radius * 0.92
        );
      } else {
        m.position.set(
          Math.cos(s.angle) * s.radius * 0.48,
          -0.98 + (i % 3) * 0.14,
          Math.sin(s.angle) * s.radius * 0.48
        );
      }
    }
  });

  const soluteColor =
    solute === "salt" ? "#a855f7" : solute === "sugar" ? "#f8fafc" : "#facc15";

  return (
    <group position={[0, -0.25, 0]}>
      {/* Base do agitador metálico */}
      <mesh position={[0, -1.42, 0]} receiveShadow>
        <cylinderGeometry args={[2.0, 2.15, 0.22, 64]} />
        <meshStandardMaterial color="#0f172a" metalness={0.75} roughness={0.28} />
      </mesh>
      <mesh position={[0, -1.3, 0]}>
        <cylinderGeometry args={[1.45, 1.45, 0.04, 48]} />
        <meshStandardMaterial color="#334155" metalness={0.85} roughness={0.2} />
      </mesh>

      {/* Barra magnética giratória */}
      <mesh ref={stirBarRef} position={[0, -1.16, 0]} rotation={[0, 0, Math.PI / 2]}>
        <capsuleGeometry args={[0.06, 0.42, 10, 20]} />
        <meshPhysicalMaterial color="#ffffff" roughness={0.12} clearcoat={1} />
      </mesh>

      {/* Água translúcida + menisco */}
      <mesh position={[0, -0.22, 0]}>
        <cylinderGeometry args={[1.26, 1.26, 1.9, 64]} />
        <meshPhysicalMaterial
          color="#0284c7"
          transparent
          opacity={0.18}
          roughness={0.06}
          clearcoat={1}
          depthWrite={false}
        />
      </mesh>
      <mesh position={[0, 0.73, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.24, 0.02, 16, 64]} />
        <meshPhysicalMaterial color="#38bdf8" transparent opacity={0.55} roughness={0.05} />
      </mesh>

      {/* Béquer de vidro físico */}
      <mesh position={[0, -0.05, 0]}>
        <cylinderGeometry args={[1.35, 1.35, 2.45, 64, 1, true]} />
        <meshPhysicalMaterial
          color="#f8fafc"
          transparent
          opacity={0.25}
          roughness={0.04}
          clearcoat={1}
          ior={1.5}
          reflectivity={0.9}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
      <mesh position={[0, 1.17, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.35, 0.04, 16, 64]} />
        <meshPhysicalMaterial color="#e2e8f0" transparent opacity={0.55} clearcoat={1} />
      </mesh>

      {/* Moléculas de água */}
      {Array.from({ length: WATER_COUNT }).map((_, i) => (
        <mesh
          key={`w-${i}`}
          ref={(el) => {
            waterRefs.current[i] = el;
          }}
        >
          <sphereGeometry args={[0.075, 16, 16]} />
          <meshPhysicalMaterial
            color="#38bdf8"
            emissive="#0284c7"
            emissiveIntensity={0.35}
            roughness={0.15}
            clearcoat={1}
          />
        </mesh>
      ))}

      {/* Partículas do soluto */}
      {Array.from({ length: SOLUTE_COUNT }).map((_, i) => (
        <mesh
          key={`s-${i}`}
          ref={(el) => {
            soluteRefs.current[i] = el;
          }}
        >
          <sphereGeometry args={[solute === "oil" ? 0.14 : 0.115, 20, 20]} />
          <meshPhysicalMaterial
            color={solute === "salt" && i % 2 === 1 ? "#22c55e" : soluteColor}
            roughness={0.15}
            metalness={0.15}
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
