"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Float } from "@react-three/drei";
import * as THREE from "three";
import { useLabStore } from "@/store/useLabStore";
import { analyzeEquilibrium } from "@/lib/chemistry/equilibriumEngine";
import { Hotspot3D } from "../Hotspot3D";

const TOTAL_MOLECULES = 38;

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
      vx: 0.75 + (i % 5) * 0.25,
    }));
  }, []);

  useFrame((state, delta) => {
    if (gasMatRef.current) {
      gasMatRef.current.color.lerp(targetColor, Math.min(1, delta * 4));
      gasMatRef.current.opacity = THREE.MathUtils.lerp(
        gasMatRef.current.opacity,
        0.16 + eq.no2Fraction * 0.52,
        Math.min(1, delta * 4)
      );
    }

    const t = state.clock.elapsedTime;
    for (let i = 0; i < TOTAL_MOLECULES; i++) {
      const m = molRefs.current[i];
      if (!m) continue;
      const s = seeds[i];
      m.position.set(
        Math.sin(t * s.vx + i) * 0.68,
        Math.cos(t * 0.95 + i * 0.7) * 1.25,
        Math.cos(t * s.vx * 0.8 + i) * 0.58
      );
    }
  });

  return (
    <group>
      <Float speed={1.2} rotationIntensity={0.08} floatIntensity={0.18}>
        {/* Tampas metálicas da ampola */}
        <mesh position={[0, 2.05, 0]}>
          <cylinderGeometry args={[0.35, 0.45, 0.22, 32]} />
          <meshStandardMaterial color="#64748b" metalness={0.85} roughness={0.22} />
        </mesh>
        <mesh position={[0, -2.05, 0]}>
          <cylinderGeometry args={[0.45, 0.35, 0.22, 32]} />
          <meshStandardMaterial color="#64748b" metalness={0.85} roughness={0.22} />
        </mesh>

        {/* Ampola de vidro selada */}
        <mesh>
          <capsuleGeometry args={[0.98, 2.25, 20, 48]} />
          <meshPhysicalMaterial
            ref={gasMatRef}
            color={eq.gasColor}
            transparent
            opacity={0.35}
            roughness={0.05}
            clearcoat={1}
            ior={1.5}
            depthWrite={false}
          />
        </mesh>

        {/* Moléculas NO2 e N2O4 */}
        {seeds.map((_, i) => {
          const isNo2 = i < no2Count;
          return (
            <mesh
              key={i}
              ref={(el) => {
                molRefs.current[i] = el;
              }}
            >
              <sphereGeometry args={[isNo2 ? 0.085 : 0.135, 18, 18]} />
              <meshPhysicalMaterial
                color={isNo2 ? "#ea580c" : "#e2e8f0"}
                emissive={isNo2 ? "#9a3412" : "#334155"}
                emissiveIntensity={0.35}
                roughness={0.15}
                clearcoat={1}
              />
            </mesh>
          );
        })}
      </Float>

      {hotspots.map((hotspot) => (
        <Hotspot3D key={hotspot.id} hotspot={hotspot} />
      ))}
    </group>
  );
}
