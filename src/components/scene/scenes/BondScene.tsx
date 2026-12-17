"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useLabStore } from "@/store/useLabStore";
import { evaluateBondStatus, getBondPairInfo } from "@/lib/chemistry/bondEngine";
import { Hotspot3D } from "../Hotspot3D";

export function BondScene() {
  const pairId = useLabStore((s) => String(s.params.pair ?? "H-H"));
  const distance = useLabStore((s) => Number(s.params.distance ?? 2.4));
  const showCloud = useLabStore(
    (s) => (s.params.showElectronCloud as boolean) ?? true
  );
  const hotspots = useLabStore((s) => s.currentLesson?.scene.hotspots ?? []);

  const leftRef = useRef<THREE.Group>(null);
  const rightRef = useRef<THREE.Group>(null);
  const bondsRef = useRef<THREE.Group>(null);

  const info = useMemo(() => getBondPairInfo(pairId), [pairId]);
  const status = useMemo(
    () => evaluateBondStatus(distance, info.eqDistance),
    [distance, info.eqDistance]
  );

  // Escala visual: 1 Angstrom ≈ 1.45 unidades 3D
  const halfX = (distance * 1.45) / 2;

  useFrame((state, delta) => {
    const jitter = status.isRepelling
      ? Math.sin(state.clock.elapsedTime * 45) * 0.06
      : 0;

    if (leftRef.current) {
      leftRef.current.position.x = THREE.MathUtils.lerp(
        leftRef.current.position.x,
        -halfX + jitter,
        Math.min(1, delta * 8)
      );
    }
    if (rightRef.current) {
      rightRef.current.position.x = THREE.MathUtils.lerp(
        rightRef.current.position.x,
        halfX - jitter,
        Math.min(1, delta * 8)
      );
    }
    if (bondsRef.current) {
      bondsRef.current.rotation.x += delta * 0.6;
    }
  });

  const bondOffsets =
    info.bondOrder === 1
      ? [0]
      : info.bondOrder === 2
        ? [-0.16, 0.16]
        : [-0.24, 0, 0.24];

  return (
    <group>
      {/* Átomo A */}
      <group ref={leftRef} position={[-halfX, 0, 0]}>
        <mesh>
          <sphereGeometry args={[info.atomA.radius, 32, 32]} />
          <meshStandardMaterial
            color={info.atomA.color}
            roughness={0.28}
            metalness={0.15}
          />
        </mesh>
        {showCloud && (
          <mesh>
            <sphereGeometry args={[info.atomA.radius * 2.1, 32, 32]} />
            <meshPhysicalMaterial
              color={status.isStable ? "#38bdf8" : "#64748b"}
              transparent
              opacity={status.isStable ? 0.22 : 0.12}
              roughness={0.1}
              depthWrite={false}
            />
          </mesh>
        )}
      </group>

      {/* Átomo B */}
      <group ref={rightRef} position={[halfX, 0, 0]}>
        <mesh>
          <sphereGeometry args={[info.atomB.radius, 32, 32]} />
          <meshStandardMaterial
            color={info.atomB.color}
            roughness={0.28}
            metalness={0.15}
          />
        </mesh>
        {showCloud && (
          <mesh>
            <sphereGeometry args={[info.atomB.radius * 2.1, 32, 32]} />
            <meshPhysicalMaterial
              color={status.isStable ? "#38bdf8" : "#64748b"}
              transparent
              opacity={status.isStable ? 0.22 : 0.12}
              roughness={0.1}
              depthWrite={false}
            />
          </mesh>
        )}
      </group>

      {/* Bastões de compartilhamento (visíveis quando próximos o suficiente) */}
      {distance <= info.eqDistance + 0.55 && (
        <group ref={bondsRef}>
          {bondOffsets.map((yOff, i) => (
            <mesh key={i} position={[0, yOff, 0]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.075, 0.075, halfX * 2, 18]} />
              <meshStandardMaterial
                color={status.isRepelling ? "#f87171" : "#38bdf8"}
                emissive={status.isStable ? "#0284c7" : "#000000"}
                emissiveIntensity={0.6}
                roughness={0.25}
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
