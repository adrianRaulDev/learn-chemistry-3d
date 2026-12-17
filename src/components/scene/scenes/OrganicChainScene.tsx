"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Float } from "@react-three/drei";
import * as THREE from "three";
import { useLabStore } from "@/store/useLabStore";
import { FunctionalGroup } from "@/lib/chemistry/organicEngine";
import { Hotspot3D } from "../Hotspot3D";

export function OrganicChainScene() {
  const carbons = useLabStore((s) => Number(s.params.carbons ?? 2));
  const hasDoubleBond = useLabStore((s) => Boolean(s.params.hasDoubleBond ?? false));
  const group = useLabStore((s) => (s.params.functionalGroup as FunctionalGroup) ?? "alkane");
  const hotspots = useLabStore((s) => s.currentLesson?.scene.hotspots ?? []);

  const molRef = useRef<THREE.Group>(null);
  const cCount = Math.max(1, Math.min(6, Math.round(carbons)));
  const spacing = 1.18;
  const startX = -((cCount - 1) * spacing) / 2;

  useFrame((_, delta) => {
    if (molRef.current) {
      molRef.current.rotation.y += delta * 0.28;
    }
  });

  return (
    <group>
      <Float speed={1.3} rotationIntensity={0.08} floatIntensity={0.2}>
        <group ref={molRef}>
          {Array.from({ length: cCount }).map((_, i) => {
            const x = startX + i * spacing;
            const y = i % 2 === 0 ? -0.25 : 0.25;
            const nextX = startX + (i + 1) * spacing;
            const nextY = (i + 1) % 2 === 0 ? -0.25 : 0.25;
            const dx = nextX - x;
            const dy = nextY - y;
            const len = Math.sqrt(dx * dx + dy * dy);
            const angle = Math.atan2(dy, dx);
            const isDoubleHere = i === 0 && hasDoubleBond && cCount >= 2;

            return (
              <group key={`c-${i}`}>
                {/* Carbono glossy escuro */}
                <mesh position={[x, y, 0]} castShadow>
                  <sphereGeometry args={[0.37, 36, 36]} />
                  <meshPhysicalMaterial
                    color="#1e293b"
                    roughness={0.16}
                    metalness={0.3}
                    clearcoat={1}
                    clearcoatRoughness={0.08}
                  />
                </mesh>

                {/* Ligações metálicas */}
                {i < cCount - 1 && (
                  <group
                    position={[(x + nextX) / 2, (y + nextY) / 2, 0]}
                    rotation={[0, 0, angle - Math.PI / 2]}
                  >
                    {isDoubleHere ? (
                      <>
                        <mesh position={[-0.1, 0, 0]}>
                          <cylinderGeometry args={[0.06, 0.06, len, 20]} />
                          <meshPhysicalMaterial
                            color="#38bdf8"
                            emissive="#0284c7"
                            emissiveIntensity={0.65}
                            metalness={0.4}
                            clearcoat={1}
                          />
                        </mesh>
                        <mesh position={[0.1, 0, 0]}>
                          <cylinderGeometry args={[0.06, 0.06, len, 20]} />
                          <meshPhysicalMaterial
                            color="#38bdf8"
                            emissive="#0284c7"
                            emissiveIntensity={0.65}
                            metalness={0.4}
                            clearcoat={1}
                          />
                        </mesh>
                      </>
                    ) : (
                      <mesh>
                        <cylinderGeometry args={[0.08, 0.08, len, 20]} />
                        <meshStandardMaterial color="#cbd5e1" metalness={0.75} roughness={0.22} />
                      </mesh>
                    )}
                  </group>
                )}
              </group>
            );
          })}

          {/* Grupo Funcional */}
          {group !== "alkane" && (
            <group
              position={[
                startX + (cCount - 1) * spacing + 0.92,
                (cCount - 1) % 2 === 0 ? -0.25 : 0.25,
                0,
              ]}
            >
              <mesh position={[-0.46, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.075, 0.075, 0.92, 20]} />
                <meshStandardMaterial color="#cbd5e1" metalness={0.75} roughness={0.22} />
              </mesh>

              {group === "alcohol" && (
                <>
                  <mesh castShadow>
                    <sphereGeometry args={[0.33, 32, 32]} />
                    <meshPhysicalMaterial color="#ef4444" emissive="#991b1b" emissiveIntensity={0.25} roughness={0.15} clearcoat={1} />
                  </mesh>
                  <mesh position={[0.46, 0.25, 0]} castShadow>
                    <sphereGeometry args={[0.21, 24, 24]} />
                    <meshPhysicalMaterial color="#f8fafc" roughness={0.15} clearcoat={1} />
                  </mesh>
                </>
              )}

              {group === "acid" && (
                <>
                  <mesh position={[-0.92, 0.85, 0]} castShadow>
                    <sphereGeometry args={[0.33, 32, 32]} />
                    <meshPhysicalMaterial color="#ef4444" emissive="#991b1b" emissiveIntensity={0.25} roughness={0.15} clearcoat={1} />
                  </mesh>
                  <mesh castShadow>
                    <sphereGeometry args={[0.33, 32, 32]} />
                    <meshPhysicalMaterial color="#ef4444" emissive="#991b1b" emissiveIntensity={0.25} roughness={0.15} clearcoat={1} />
                  </mesh>
                  <mesh position={[0.46, 0.22, 0]} castShadow>
                    <sphereGeometry args={[0.21, 24, 24]} />
                    <meshPhysicalMaterial color="#f8fafc" roughness={0.15} clearcoat={1} />
                  </mesh>
                </>
              )}

              {group === "amine" && (
                <>
                  <mesh castShadow>
                    <sphereGeometry args={[0.34, 32, 32]} />
                    <meshPhysicalMaterial color="#3b82f6" emissive="#1d4ed8" emissiveIntensity={0.25} roughness={0.15} clearcoat={1} />
                  </mesh>
                  <mesh position={[0.42, 0.28, 0.16]} castShadow>
                    <sphereGeometry args={[0.2, 24, 24]} />
                    <meshPhysicalMaterial color="#f8fafc" roughness={0.15} clearcoat={1} />
                  </mesh>
                  <mesh position={[0.42, -0.28, -0.16]} castShadow>
                    <sphereGeometry args={[0.2, 24, 24]} />
                    <meshPhysicalMaterial color="#f8fafc" roughness={0.15} clearcoat={1} />
                  </mesh>
                </>
              )}
            </group>
          )}
        </group>
      </Float>

      {hotspots.map((hotspot) => (
        <Hotspot3D key={hotspot.id} hotspot={hotspot} />
      ))}
    </group>
  );
}
