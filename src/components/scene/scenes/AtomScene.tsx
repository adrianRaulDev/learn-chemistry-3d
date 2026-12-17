"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Float } from "@react-three/drei";
import * as THREE from "three";
import { useLabStore } from "@/store/useLabStore";
import { Hotspot3D } from "../Hotspot3D";

const SHELL_CAPACITIES = [2, 8, 8];
const SHELL_RADII = [1.55, 2.55, 3.55];
const SHELL_SPEEDS = [1.45, 0.92, 0.62];

interface Nucleon {
  type: "proton" | "neutron";
  position: [number, number, number];
}

function buildNucleus(protons: number, neutrons: number): Nucleon[] {
  const total = protons + neutrons;
  if (total === 0) return [];

  const types: ("proton" | "neutron")[] = [];
  let p = protons;
  let n = neutrons;
  while (p > 0 || n > 0) {
    if (p > 0) {
      types.push("proton");
      p--;
    }
    if (n > 0) {
      types.push("neutron");
      n--;
    }
  }

  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  const particleRadius = 0.25;

  return types.map((type, i) => {
    if (total === 1) return { type, position: [0, 0, 0] };
    const r = particleRadius * 1.12 * Math.cbrt(i + 1);
    const y = 1 - (i / (total - 1)) * 2;
    const radiusAtY = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = goldenAngle * i;

    return {
      type,
      position: [
        Math.cos(theta) * radiusAtY * r,
        y * r,
        Math.sin(theta) * radiusAtY * r,
      ],
    };
  });
}

function distributeElectrons(totalElectrons: number): number[] {
  let remaining = Math.max(0, totalElectrons);
  return SHELL_CAPACITIES.map((cap) => {
    const count = Math.min(remaining, cap);
    remaining -= count;
    return count;
  });
}

function ElectronShell({
  shellIndex,
  count,
  showOrbital,
}: {
  shellIndex: number;
  count: number;
  showOrbital: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const radius = SHELL_RADII[shellIndex];
  const speed = SHELL_SPEEDS[shellIndex];

  const tilt: [number, number, number] = [
    shellIndex * 0.42 + 0.15,
    shellIndex * 0.55,
    shellIndex * 0.22,
  ];

  useFrame((_, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.z += delta * speed;
    }
  });

  if (count === 0) return null;

  return (
    <group rotation={tilt}>
      {showOrbital && (
        <mesh>
          <torusGeometry args={[radius, 0.012, 16, 120]} />
          <meshStandardMaterial
            color="#38bdf8"
            emissive="#0284c7"
            emissiveIntensity={0.45}
            transparent
            opacity={0.35}
          />
        </mesh>
      )}

      <group ref={groupRef}>
        {Array.from({ length: count }).map((_, idx) => {
          const angle = (idx / count) * Math.PI * 2;
          const x = Math.cos(angle) * radius;
          const y = Math.sin(angle) * radius;

          return (
            <group key={idx} position={[x, y, 0]}>
              <mesh>
                <sphereGeometry args={[0.125, 24, 24]} />
                <meshPhysicalMaterial
                  color="#7dd3fc"
                  emissive="#38bdf8"
                  emissiveIntensity={1.6}
                  clearcoat={1}
                  roughness={0.1}
                />
              </mesh>
              {/* Halo suave ao redor de cada elétron */}
              <mesh>
                <sphereGeometry args={[0.24, 16, 16]} />
                <meshBasicMaterial
                  color="#38bdf8"
                  transparent
                  opacity={0.16}
                  depthWrite={false}
                />
              </mesh>
            </group>
          );
        })}
      </group>
    </group>
  );
}

export function AtomScene() {
  const nucleusRef = useRef<THREE.Group>(null);

  const protons = useLabStore((s) => (s.params.protons as number) ?? 6);
  const neutrons = useLabStore((s) => (s.params.neutrons as number) ?? 6);
  const electrons = useLabStore((s) => (s.params.electrons as number) ?? 6);
  const showOrbitals = useLabStore(
    (s) => (s.params.showOrbitals as boolean) ?? true
  );
  const hotspots = useLabStore((s) => s.currentLesson?.scene.hotspots ?? []);

  const nucleons = useMemo(
    () => buildNucleus(protons, neutrons),
    [protons, neutrons]
  );

  const shells = useMemo(() => distributeElectrons(electrons), [electrons]);

  useFrame((_, delta) => {
    if (nucleusRef.current) {
      nucleusRef.current.rotation.y += delta * 0.4;
      nucleusRef.current.rotation.x += delta * 0.18;
    }
  });

  return (
    <group>
      <Float speed={1.5} rotationIntensity={0.15} floatIntensity={0.25}>
        {/* Núcleo com brilho interno e esferas glossy */}
        <group ref={nucleusRef}>
          <mesh>
            <sphereGeometry args={[0.75, 24, 24]} />
            <meshBasicMaterial
              color="#f43f5e"
              transparent
              opacity={0.09}
              depthWrite={false}
            />
          </mesh>
          {nucleons.map((nucleon, idx) => (
            <mesh key={idx} position={nucleon.position} castShadow>
              <sphereGeometry args={[0.25, 32, 32]} />
              <meshPhysicalMaterial
                color={nucleon.type === "proton" ? "#f43f5e" : "#94a3b8"}
                emissive={nucleon.type === "proton" ? "#9f1239" : "#1e293b"}
                emissiveIntensity={0.35}
                roughness={0.18}
                metalness={0.25}
                clearcoat={1}
                clearcoatRoughness={0.1}
              />
            </mesh>
          ))}
        </group>

        {/* Camadas eletrônicas */}
        {shells.map((count, shellIndex) => (
          <ElectronShell
            key={shellIndex}
            shellIndex={shellIndex}
            count={count}
            showOrbital={showOrbitals}
          />
        ))}
      </Float>

      {hotspots.map((hotspot) => (
        <Hotspot3D key={hotspot.id} hotspot={hotspot} />
      ))}
    </group>
  );
}
