"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useLabStore } from "@/store/useLabStore";
import { Hotspot3D } from "../Hotspot3D";

export function CrystalScene() {
  const transferred = useLabStore((s) => Boolean(s.params.transferred ?? false));
  const latticeSize = useLabStore((s) => Number(s.params.latticeSize ?? 1));
  const hotspots = useLabStore((s) => s.currentLesson?.scene.hotspots ?? []);

  const groupRef = useRef<THREE.Group>(null);
  const electronRef = useRef<THREE.Mesh>(null);
  const progressRef = useRef(transferred ? 1 : 0);

  const safeSize = Math.max(1, Math.min(3, Math.round(latticeSize)));

  // Monta grade 3D cúbica alternando Na+ e Cl-
  const latticeIons = useMemo(() => {
    if (safeSize === 1) return [];
    const items: { pos: [number, number, number]; isSodium: boolean }[] = [];
    const spacing = 1.05;
    const offset = ((safeSize - 1) * spacing) / 2;

    for (let x = 0; x < safeSize; x++) {
      for (let y = 0; y < safeSize; y++) {
        for (let z = 0; z < safeSize; z++) {
          items.push({
            pos: [x * spacing - offset, y * spacing - offset, z * spacing - offset],
            isSodium: (x + y + z) % 2 === 0,
          });
        }
      }
    }
    return items;
  }, [safeSize]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);

    if (safeSize > 1 && groupRef.current) {
      groupRef.current.rotation.y += dt * 0.4;
      groupRef.current.rotation.x += dt * 0.15;
    }

    // Animação do elétron viajando do Sódio (esquerda) para o Cloro (direita)
    const targetP = transferred ? 1 : 0;
    progressRef.current = THREE.MathUtils.lerp(progressRef.current, targetP, dt * 4);

    if (electronRef.current && safeSize === 1) {
      const t = progressRef.current;
      const x = THREE.MathUtils.lerp(-1.55, 1.35, t);
      const arcY = Math.sin(t * Math.PI) * 0.9;
      electronRef.current.position.set(x, arcY, 0.35);
    }
  });

  return (
    <group>
      {safeSize === 1 ? (
        <group>
          {/* Sódio (Na -> Na+) */}
          <mesh position={[transferred ? -0.95 : -1.65, 0, 0]}>
            <sphereGeometry args={[transferred ? 0.48 : 0.68, 32, 32]} />
            <meshStandardMaterial color="#a855f7" roughness={0.3} metalness={0.2} />
          </mesh>

          {/* Cloro (Cl -> Cl-) */}
          <mesh position={[transferred ? 0.95 : 1.65, 0, 0]}>
            <sphereGeometry args={[transferred ? 0.78 : 0.62, 32, 32]} />
            <meshStandardMaterial color="#22c55e" roughness={0.3} metalness={0.15} />
          </mesh>

          {/* Elétron transferido */}
          <mesh ref={electronRef} position={[-1.55, 0, 0.35]}>
            <sphereGeometry args={[0.12, 16, 16]} />
            <meshStandardMaterial
              color="#38bdf8"
              emissive="#0ea5e9"
              emissiveIntensity={1.1}
            />
          </mesh>

          {/* Halo de atração eletrostática */}
          {transferred && (
            <mesh rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.06, 0.06, 1.6, 16]} />
              <meshStandardMaterial
                color="#facc15"
                emissive="#eab308"
                emissiveIntensity={0.6}
                transparent
                opacity={0.65}
              />
            </mesh>
          )}
        </group>
      ) : (
        <group ref={groupRef}>
          {latticeIons.map((ion, idx) => (
            <mesh key={idx} position={ion.pos}>
              <sphereGeometry args={[ion.isSodium ? 0.32 : 0.44, 24, 24]} />
              <meshStandardMaterial
                color={ion.isSodium ? "#a855f7" : "#22c55e"}
                roughness={0.28}
                metalness={0.18}
              />
            </mesh>
          ))}
        </group>
      )}

      {hotspots.map((hotspot) => (
        <Hotspot3D key={hotspot.id} hotspot={hotspot} />
      ))}
    </group>
  );
}
