"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Float } from "@react-three/drei";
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
  const sharedRingRef = useRef<THREE.Mesh>(null);

  const info = useMemo(() => getBondPairInfo(pairId), [pairId]);
  const status = useMemo(
    () => evaluateBondStatus(distance, info.eqDistance),
    [distance, info.eqDistance]
  );

  const halfX = (distance * 1.45) / 2;

  useFrame((state, delta) => {
    const jitter = status.isRepelling
      ? Math.sin(state.clock.elapsedTime * 50) * 0.06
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
      bondsRef.current.rotation.x += delta * 0.85;
    }
    if (sharedRingRef.current) {
      sharedRingRef.current.rotation.x += delta * 1.6;
      sharedRingRef.current.rotation.y += delta * 0.7;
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
      <Float speed={1.4} rotationIntensity={0.12} floatIntensity={0.22}>
        {/* Átomo A */}
        <group ref={leftRef} position={[-halfX, 0, 0]}>
          <mesh castShadow>
            <sphereGeometry args={[info.atomA.radius, 40, 40]} />
            <meshPhysicalMaterial
              color={info.atomA.color}
              roughness={0.14}
              metalness={0.22}
              clearcoat={1}
              clearcoatRoughness={0.08}
            />
          </mesh>
          {showCloud && (
            <mesh>
              <sphereGeometry args={[info.atomA.radius * 2.15, 36, 36]} />
              <meshPhysicalMaterial
                color={status.isRepelling ? "#f43f5e" : status.isStable ? "#38bdf8" : "#64748b"}
                emissive={status.isStable ? "#0284c7" : "#000000"}
                emissiveIntensity={0.25}
                transparent
                opacity={status.isStable ? 0.2 : 0.11}
                roughness={0.06}
                clearcoat={1}
                depthWrite={false}
              />
            </mesh>
          )}
        </group>

        {/* Átomo B */}
        <group ref={rightRef} position={[halfX, 0, 0]}>
          <mesh castShadow>
            <sphereGeometry args={[info.atomB.radius, 40, 40]} />
            <meshPhysicalMaterial
              color={info.atomB.color}
              roughness={0.14}
              metalness={0.22}
              clearcoat={1}
              clearcoatRoughness={0.08}
            />
          </mesh>
          {showCloud && (
            <mesh>
              <sphereGeometry args={[info.atomB.radius * 2.15, 36, 36]} />
              <meshPhysicalMaterial
                color={status.isRepelling ? "#f43f5e" : status.isStable ? "#38bdf8" : "#64748b"}
                emissive={status.isStable ? "#0284c7" : "#000000"}
                emissiveIntensity={0.25}
                transparent
                opacity={status.isStable ? 0.2 : 0.11}
                roughness={0.06}
                clearcoat={1}
                depthWrite={false}
              />
            </mesh>
          )}
        </group>

        {/* Ligações brilhantes + anel orbital de compartilhamento */}
        {distance <= info.eqDistance + 0.55 && (
          <group ref={bondsRef}>
            {bondOffsets.map((yOff, i) => (
              <mesh key={i} position={[0, yOff, 0]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.07, 0.07, halfX * 2, 24]} />
                <meshPhysicalMaterial
                  color={status.isRepelling ? "#f43f5e" : "#7dd3fc"}
                  emissive={status.isRepelling ? "#e11d48" : "#0284c7"}
                  emissiveIntensity={status.isStable ? 1.1 : 0.45}
                  roughness={0.15}
                  metalness={0.35}
                  clearcoat={1}
                />
              </mesh>
            ))}
          </group>
        )}

        {status.isStable && showCloud && (
          <mesh ref={sharedRingRef} rotation={[0, Math.PI / 2, 0]}>
            <torusGeometry args={[0.85, 0.018, 16, 80]} />
            <meshStandardMaterial
              color="#7dd3fc"
              emissive="#38bdf8"
              emissiveIntensity={1.2}
              transparent
              opacity={0.55}
            />
          </mesh>
        )}
      </Float>

      {hotspots.map((hotspot) => (
        <Hotspot3D key={hotspot.id} hotspot={hotspot} />
      ))}
    </group>
  );
}
