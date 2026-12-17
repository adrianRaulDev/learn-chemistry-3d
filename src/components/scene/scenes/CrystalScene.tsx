"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Float } from "@react-three/drei";
import * as THREE from "three";
import { useLabStore } from "@/store/useLabStore";
import { Hotspot3D } from "../Hotspot3D";

export function CrystalScene() {
  const transferred = useLabStore((s) => Boolean(s.params.transferred ?? false));
  const latticeSize = useLabStore((s) => Number(s.params.latticeSize ?? 1));
  const hotspots = useLabStore((s) => s.currentLesson?.scene.hotspots ?? []);

  const groupRef = useRef<THREE.Group>(null);
  const electronRef = useRef<THREE.Group>(null);
  const progressRef = useRef(transferred ? 1 : 0);

  const safeSize = Math.max(1, Math.min(3, Math.round(latticeSize)));

  const { latticeIons, latticeBonds } = useMemo(() => {
    if (safeSize === 1) return { latticeIons: [], latticeBonds: [] };
    const ions: { pos: [number, number, number]; isSodium: boolean }[] = [];
    const bonds: { mid: [number, number, number]; rot: [number, number, number]; len: number }[] = [];
    const spacing = 1.08;
    const offset = ((safeSize - 1) * spacing) / 2;

    for (let x = 0; x < safeSize; x++) {
      for (let y = 0; y < safeSize; y++) {
        for (let z = 0; z < safeSize; z++) {
          const px = x * spacing - offset;
          const py = y * spacing - offset;
          const pz = z * spacing - offset;
          ions.push({ pos: [px, py, pz], isSodium: (x + y + z) % 2 === 0 });

          if (x + 1 < safeSize) {
            bonds.push({ mid: [px + spacing / 2, py, pz], rot: [0, 0, Math.PI / 2], len: spacing });
          }
          if (y + 1 < safeSize) {
            bonds.push({ mid: [px, py + spacing / 2, pz], rot: [0, 0, 0], len: spacing });
          }
          if (z + 1 < safeSize) {
            bonds.push({ mid: [px, py, pz + spacing / 2], rot: [Math.PI / 2, 0, 0], len: spacing });
          }
        }
      }
    }
    return { latticeIons: ions, latticeBonds: bonds };
  }, [safeSize]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);

    if (safeSize > 1 && groupRef.current) {
      groupRef.current.rotation.y += dt * 0.35;
      groupRef.current.rotation.x += dt * 0.14;
    }

    const targetP = transferred ? 1 : 0;
    progressRef.current = THREE.MathUtils.lerp(progressRef.current, targetP, dt * 4.5);

    if (electronRef.current && safeSize === 1) {
      const t = progressRef.current;
      const x = THREE.MathUtils.lerp(-1.55, 1.35, t);
      const arcY = Math.sin(t * Math.PI) * 1.05;
      electronRef.current.position.set(x, arcY, 0.42);
    }
  });

  return (
    <group>
      <Float speed={1.3} rotationIntensity={0.08} floatIntensity={0.2}>
        {safeSize === 1 ? (
          <group>
            {/* Sódio (Na -> Na+) */}
            <mesh position={[transferred ? -0.95 : -1.65, 0, 0]} castShadow>
              <sphereGeometry args={[transferred ? 0.5 : 0.7, 40, 40]} />
              <meshPhysicalMaterial
                color="#a855f7"
                emissive="#6b21a8"
                emissiveIntensity={0.3}
                roughness={0.16}
                metalness={0.3}
                clearcoat={1}
                clearcoatRoughness={0.08}
              />
            </mesh>

            {/* Cloro (Cl -> Cl-) */}
            <mesh position={[transferred ? 0.95 : 1.65, 0, 0]} castShadow>
              <sphereGeometry args={[transferred ? 0.8 : 0.64, 40, 40]} />
              <meshPhysicalMaterial
                color="#22c55e"
                emissive="#15803d"
                emissiveIntensity={0.25}
                roughness={0.16}
                metalness={0.22}
                clearcoat={1}
                clearcoatRoughness={0.08}
              />
            </mesh>

            {/* Elétron luminoso com halo */}
            <group ref={electronRef} position={[-1.55, 0, 0.42]}>
              <mesh>
                <sphereGeometry args={[0.12, 24, 24]} />
                <meshPhysicalMaterial
                  color="#7dd3fc"
                  emissive="#38bdf8"
                  emissiveIntensity={1.8}
                  clearcoat={1}
                />
              </mesh>
              <mesh>
                <sphereGeometry args={[0.26, 16, 16]} />
                <meshBasicMaterial color="#38bdf8" transparent opacity={0.18} depthWrite={false} />
              </mesh>
            </group>

            {/* Campo de atração eletrostática */}
            {transferred && (
              <mesh rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.055, 0.055, 1.65, 20]} />
                <meshPhysicalMaterial
                  color="#fde047"
                  emissive="#eab308"
                  emissiveIntensity={1.1}
                  transparent
                  opacity={0.75}
                  clearcoat={1}
                />
              </mesh>
            )}
          </group>
        ) : (
          <group ref={groupRef}>
            {latticeBonds.map((b, idx) => (
              <mesh key={`b-${idx}`} position={b.mid} rotation={b.rot}>
                <cylinderGeometry args={[0.032, 0.032, b.len, 12]} />
                <meshStandardMaterial color="#64748b" metalness={0.75} roughness={0.25} transparent opacity={0.6} />
              </mesh>
            ))}
            {latticeIons.map((ion, idx) => (
              <mesh key={`i-${idx}`} position={ion.pos} castShadow>
                <sphereGeometry args={[ion.isSodium ? 0.32 : 0.45, 28, 28]} />
                <meshPhysicalMaterial
                  color={ion.isSodium ? "#a855f7" : "#22c55e"}
                  emissive={ion.isSodium ? "#581c87" : "#14532d"}
                  emissiveIntensity={0.25}
                  roughness={0.15}
                  metalness={0.25}
                  clearcoat={1}
                  clearcoatRoughness={0.08}
                />
              </mesh>
            ))}
          </group>
        )}
      </Float>

      {hotspots.map((hotspot) => (
        <Hotspot3D key={hotspot.id} hotspot={hotspot} />
      ))}
    </group>
  );
}
