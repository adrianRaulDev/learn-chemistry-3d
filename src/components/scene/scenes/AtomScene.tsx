"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useLabStore } from "@/store/useLabStore";
import { Hotspot3D } from "../Hotspot3D";

const SHELL_CAPACITIES = [2, 8, 8];
const SHELL_RADII = [1.5, 2.5, 3.5];
const SHELL_SPEEDS = [1.4, 0.9, 0.6];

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
  const particleRadius = 0.24;

  return types.map((type, i) => {
    if (total === 1) {
      return { type, position: [0, 0, 0] };
    }
    const r = particleRadius * 1.15 * Math.cbrt(i + 1);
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
    shellIndex * 0.35,
    shellIndex * 0.5,
    shellIndex * 0.2,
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
          <torusGeometry args={[radius, 0.015, 12, 80]} />
          <meshBasicMaterial color="#64748b" transparent opacity={0.45} />
        </mesh>
      )}

      <group ref={groupRef}>
        {Array.from({ length: count }).map((_, idx) => {
          const angle = (idx / count) * Math.PI * 2;
          const x = Math.cos(angle) * radius;
          const y = Math.sin(angle) * radius;

          return (
            <mesh key={idx} position={[x, y, 0]}>
              <sphereGeometry args={[0.13, 20, 20]} />
              <meshStandardMaterial
                color="#38bdf8"
                emissive="#0ea5e9"
                emissiveIntensity={0.8}
                roughness={0.2}
              />
            </mesh>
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
      nucleusRef.current.rotation.y += delta * 0.35;
      nucleusRef.current.rotation.x += delta * 0.15;
    }
  });

  return (
    <group>
      <group ref={nucleusRef}>
        {nucleons.map((nucleon, idx) => (
          <mesh key={idx} position={nucleon.position}>
            <sphereGeometry args={[0.24, 24, 24]} />
            <meshStandardMaterial
              color={nucleon.type === "proton" ? "#ef4444" : "#94a3b8"}
              roughness={0.35}
              metalness={0.15}
            />
          </mesh>
        ))}
      </group>

      {shells.map((count, shellIndex) => (
        <ElectronShell
          key={shellIndex}
          shellIndex={shellIndex}
          count={count}
          showOrbital={showOrbitals}
        />
      ))}

      {hotspots.map((hotspot) => (
        <Hotspot3D key={hotspot.id} hotspot={hotspot} />
      ))}
    </group>
  );
}
