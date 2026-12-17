"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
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
  const spacing = 1.15;
  const startX = -((cCount - 1) * spacing) / 2;

  useFrame((_, delta) => {
    if (molRef.current) {
      molRef.current.rotation.y += delta * 0.25;
    }
  });

  return (
    <group>
      <group ref={molRef}>
        {/* Cadeia de carbonos em zigue-zague */}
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
              {/* Átomo de Carbono */}
              <mesh position={[x, y, 0]}>
                <sphereGeometry args={[0.36, 28, 28]} />
                <meshStandardMaterial color="#334155" roughness={0.35} metalness={0.2} />
              </mesh>

              {/* Ligação com próximo carbono */}
              {i < cCount - 1 && (
                <group
                  position={[(x + nextX) / 2, (y + nextY) / 2, 0]}
                  rotation={[0, 0, angle - Math.PI / 2]}
                >
                  {isDoubleHere ? (
                    <>
                      <mesh position={[-0.1, 0, 0]}>
                        <cylinderGeometry args={[0.06, 0.06, len, 14]} />
                        <meshStandardMaterial color="#38bdf8" />
                      </mesh>
                      <mesh position={[0.1, 0, 0]}>
                        <cylinderGeometry args={[0.06, 0.06, len, 14]} />
                        <meshStandardMaterial color="#38bdf8" />
                      </mesh>
                    </>
                  ) : (
                    <mesh>
                      <cylinderGeometry args={[0.08, 0.08, len, 14]} />
                      <meshStandardMaterial color="#cbd5e1" />
                    </mesh>
                  )}
                </group>
              )}
            </group>
          );
        })}

        {/* Grupo Funcional acoplado no último carbono */}
        {group !== "alkane" && (
          <group
            position={[
              startX + (cCount - 1) * spacing + 0.9,
              (cCount - 1) % 2 === 0 ? -0.25 : 0.25,
              0,
            ]}
          >
            {/* Ligação C -> Grupo */}
            <mesh position={[-0.45, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.075, 0.075, 0.9, 14]} />
              <meshStandardMaterial color="#cbd5e1" />
            </mesh>

            {group === "alcohol" && (
              <>
                <mesh>
                  <sphereGeometry args={[0.32, 24, 24]} />
                  <meshStandardMaterial color="#ef4444" roughness={0.3} />
                </mesh>
                <mesh position={[0.45, 0.25, 0]}>
                  <sphereGeometry args={[0.2, 20, 20]} />
                  <meshStandardMaterial color="#f8fafc" />
                </mesh>
              </>
            )}

            {group === "acid" && (
              <>
                {/* =O superior */}
                <mesh position={[-0.9, 0.85, 0]}>
                  <sphereGeometry args={[0.32, 24, 24]} />
                  <meshStandardMaterial color="#ef4444" roughness={0.3} />
                </mesh>
                {/* -OH lateral */}
                <mesh>
                  <sphereGeometry args={[0.32, 24, 24]} />
                  <meshStandardMaterial color="#ef4444" roughness={0.3} />
                </mesh>
                <mesh position={[0.45, 0.22, 0]}>
                  <sphereGeometry args={[0.2, 20, 20]} />
                  <meshStandardMaterial color="#f8fafc" />
                </mesh>
              </>
            )}

            {group === "amine" && (
              <>
                <mesh>
                  <sphereGeometry args={[0.33, 24, 24]} />
                  <meshStandardMaterial color="#3b82f6" roughness={0.3} />
                </mesh>
                <mesh position={[0.42, 0.28, 0.15]}>
                  <sphereGeometry args={[0.19, 20, 20]} />
                  <meshStandardMaterial color="#f8fafc" />
                </mesh>
                <mesh position={[0.42, -0.28, -0.15]}>
                  <sphereGeometry args={[0.19, 20, 20]} />
                  <meshStandardMaterial color="#f8fafc" />
                </mesh>
              </>
            )}
          </group>
        )}
      </group>

      {hotspots.map((hotspot) => (
        <Hotspot3D key={hotspot.id} hotspot={hotspot} />
      ))}
    </group>
  );
}
