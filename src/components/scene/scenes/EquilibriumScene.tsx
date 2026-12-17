"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useLabStore } from "@/store/useLabStore";
import { analyzeEquilibrium } from "@/lib/chemistry/equilibriumEngine";
import { Hotspot3D } from "../Hotspot3D";

const TOTAL_MOLECULES = 36;

export function EquilibriumScene() {
  const temperature = useLabStore((s) => Number(s.params.temperature ?? 25));
  const pressure = useLabStore((s) => Number(s.params.pressure ?? 1));
  const hotspots = useLabStore((s) => s.currentLesson?.scene.hotspots ?? []);

  const gasMatRef = useRef<THREE.MeshPhysicalMaterial>(null);
  const molRefs = useRef<(THREE.Mesh | null)[]>([]);

  const eq = useMemo(
    () => analyzeEquilibrium(temperature, pressure),
    [temperature, pressure]
  );

  const no2Count = Math.round(eq.no2Fraction * TOTAL_MOLECULES);
  const targetColor = useMemo(() => new THREE.Color(eq.gasColor), [eq.gasColor]);

  const seeds = useMemo(() => {
    return Array.from({ length: TOTAL_MOLECULES }, (_, i) => ({
      x: ((i * 0.73) % 1.4) - 0.7,
      y: ((i * 0.47) % 2.4) - 1.2,
      z: ((i * 0.61) % 1.0) - 0.5,
      vx: 0.8 + (i % 5) * 0.25,
    }));
  }, []);

  useFrame((state, delta) => {
    if (gasMatRef.current) {
      gasMatRef.current.color.lerp(targetColor, Math.min(1, delta * 4));
      gasMatRef.current.opacity = THREE.MathUtils.lerp(
        gasMatRef.current.opacity,
        0.12 + eq.no2Fraction * 0.55,
        Math.min(1, delta * 4)
      );
    }

    const t = state.clock.elapsedTime;
    for (let i = 0; i < TOTAL_MOLECULES; i++) {
      const m = molRefs.current[i];
      if (!m) continue;
      const s = seeds[i];
      m.position.set(
        Math.sin(t * s.vx + i) * 0.65,
        Math.cos(t * 0.9 + i * 0.7) * 1.25,
        Math.cos(t * s.vx * 0.8 + i) * 0.55
      );
    }
  });

  return (
    <group>
      {/* Ampola de vidro selada */}
      <mesh>
        <capsuleGeometry args={[0.95, 2.2, 16, 36]} />
        <meshPhysicalMaterial
          ref={gasMatRef}
          color={eq.gasColor}
          transparent
          opacity={0.35}
          roughness={0.12}
          depthWrite={false}
        />
      </mesh>

      {/* Moléculas NO2 (marrom) e N2O4 (cinza claro maiores) */}
      {seeds.map((_, i) => {
        const isNo2 = i < no2Count;
        return (
          <mesh
            key={i}
            ref={(el) => {
              molRefs.current[i] = el;
            }}
          >
            <sphereGeometry args={[isNo2 ? 0.08 : 0.13, 14, 14]} />
            <meshStandardMaterial
              color={isNo2 ? "#c2410c" : "#cbd5e1"}
              roughness={0.3}
            />
          </mesh>
        );
      })}

      {hotspots.map((hotspot) => (
        <Hotspot3D key={hotspot.id} hotspot={hotspot} />
      ))}
    </group>
  );
}
