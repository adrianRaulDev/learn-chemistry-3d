"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useLabStore } from "@/store/useLabStore";
import { SoluteType } from "@/lib/chemistry/dissolveEngine";
import { Hotspot3D } from "../Hotspot3D";

const WATER_COUNT = 28;
const SOLUTE_COUNT = 16;

export function DissolveScene() {
  const solute = useLabStore((s) => (s.params.solute as SoluteType) ?? "salt");
  const stirring = useLabStore((s) => Boolean(s.params.stirring ?? false));
  const hotspots = useLabStore((s) => s.currentLesson?.scene.hotspots ?? []);

  const waterRefs = useRef<(THREE.Mesh | null)[]>([]);
  const soluteRefs = useRef<(THREE.Mesh | null)[]>([]);

  const seeds = useMemo(() => {
    return Array.from({ length: WATER_COUNT + SOLUTE_COUNT }, (_, i) => ({
      angle: (i * 2.399) % (Math.PI * 2),
      radius: 0.25 + ((i * 0.37) % 0.85),
      yOffset: ((i * 0.53) % 1.4) - 0.7,
      speed: 0.5 + ((i * 0.19) % 0.8),
    }));
  }, []);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const speedMult = stirring ? 3.2 : 0.7;

    for (let i = 0; i < WATER_COUNT; i++) {
      const m = waterRefs.current[i];
      if (!m) continue;
      const s = seeds[i];
      const ang = s.angle + t * s.speed * speedMult;
      m.position.set(
        Math.cos(ang) * s.radius,
        -0.3 + s.yOffset + Math.sin(t * 2 + i) * 0.08,
        Math.sin(ang) * s.radius
      );
    }

    for (let i = 0; i < SOLUTE_COUNT; i++) {
      const m = soluteRefs.current[i];
      if (!m) continue;
      const s = seeds[WATER_COUNT + i];
      const ang = s.angle + t * s.speed * speedMult * 0.8;

      if (solute === "oil") {
        // Óleo flutua em camada separada no topo
        m.position.set(
          Math.cos(ang) * s.radius * 0.95,
          0.62 + Math.sin(t * 1.5 + i) * 0.04,
          Math.sin(ang) * s.radius * 0.95
        );
      } else if (stirring) {
        // Solvatado: espalhado uniformemente na água
        m.position.set(
          Math.cos(ang) * s.radius * 0.95,
          -0.25 + s.yOffset,
          Math.sin(ang) * s.radius * 0.95
        );
      } else {
        // Sem agitar: concentrado no fundo do béquer
        m.position.set(
          Math.cos(s.angle) * s.radius * 0.45,
          -0.95 + (i % 3) * 0.14,
          Math.sin(s.angle) * s.radius * 0.45
        );
      }
    }
  });

  const soluteColor =
    solute === "salt" ? "#a855f7" : solute === "sugar" ? "#f8fafc" : "#eab308";

  return (
    <group position={[0, -0.1, 0]}>
      {/* Béquer de vidro */}
      <mesh position={[0, -0.1, 0]}>
        <cylinderGeometry args={[1.35, 1.35, 2.4, 48, 1, true]} />
        <meshPhysicalMaterial
          color="#e2e8f0"
          transparent
          opacity={0.2}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
      {/* Água translúcida */}
      <mesh position={[0, -0.25, 0]}>
        <cylinderGeometry args={[1.28, 1.28, 1.9, 48]} />
        <meshPhysicalMaterial
          color="#0ea5e9"
          transparent
          opacity={0.18}
          roughness={0.1}
          depthWrite={false}
        />
      </mesh>

      {/* Moléculas de água */}
      {Array.from({ length: WATER_COUNT }).map((_, i) => (
        <mesh
          key={`w-${i}`}
          ref={(el) => {
            waterRefs.current[i] = el;
          }}
        >
          <sphereGeometry args={[0.075, 12, 12]} />
          <meshStandardMaterial color="#38bdf8" roughness={0.3} />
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
          <sphereGeometry args={[solute === "oil" ? 0.14 : 0.11, 16, 16]} />
          <meshStandardMaterial
            color={solute === "salt" && i % 2 === 1 ? "#22c55e" : soluteColor}
            roughness={0.25}
          />
        </mesh>
      ))}

      {hotspots.map((hotspot) => (
        <Hotspot3D key={hotspot.id} hotspot={hotspot} />
      ))}
    </group>
  );
}
