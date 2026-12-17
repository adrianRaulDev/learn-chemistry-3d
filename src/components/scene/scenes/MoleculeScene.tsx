"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Float } from "@react-three/drei";
import * as THREE from "three";
import { useLabStore } from "@/store/useLabStore";
import { computeVsepr } from "@/lib/chemistry/vseprEngine";
import { Hotspot3D } from "../Hotspot3D";

function BondCylinder({ target }: { target: [number, number, number] }) {
  const { midpoint, quaternion, length } = useMemo(() => {
    const end = new THREE.Vector3(...target);
    const len = end.length();
    const mid = end.clone().multiplyScalar(0.5);
    const quat = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      end.clone().normalize()
    );
    return { midpoint: mid, quaternion: quat, length: len };
  }, [target]);

  return (
    <mesh position={midpoint} quaternion={quaternion}>
      <cylinderGeometry args={[0.085, 0.085, length, 24]} />
      <meshStandardMaterial color="#cbd5e1" roughness={0.22} metalness={0.65} />
    </mesh>
  );
}

function LonePairLobe({ target }: { target: [number, number, number] }) {
  const { position, quaternion } = useMemo(() => {
    const dir = new THREE.Vector3(...target);
    const quat = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      dir.clone().normalize()
    );
    return { position: dir.clone().multiplyScalar(0.75), quaternion: quat };
  }, [target]);

  return (
    <group position={position} quaternion={quaternion}>
      <mesh scale={[0.55, 0.92, 0.55]}>
        <sphereGeometry args={[0.72, 28, 28]} />
        <meshPhysicalMaterial
          color="#a855f7"
          emissive="#7e22ce"
          emissiveIntensity={0.25}
          transparent
          opacity={0.26}
          roughness={0.1}
          clearcoat={1}
          depthWrite={false}
        />
      </mesh>
      <mesh position={[-0.14, 0.25, 0]}>
        <sphereGeometry args={[0.085, 20, 20]} />
        <meshStandardMaterial color="#f0abfc" emissive="#d946ef" emissiveIntensity={1.4} />
      </mesh>
      <mesh position={[0.14, 0.25, 0]}>
        <sphereGeometry args={[0.085, 20, 20]} />
        <meshStandardMaterial color="#f0abfc" emissive="#d946ef" emissiveIntensity={1.4} />
      </mesh>
    </group>
  );
}

export function MoleculeScene() {
  const groupRef = useRef<THREE.Group>(null);

  const bondedAtoms = useLabStore((s) => Number(s.params.bondedAtoms ?? 4));
  const lonePairs = useLabStore((s) => Number(s.params.lonePairs ?? 0));
  const showLonePairs = useLabStore(
    (s) => (s.params.showLonePairs as boolean) ?? true
  );
  const hotspots = useLabStore((s) => s.currentLesson?.scene.hotspots ?? []);

  const vsepr = useMemo(
    () => computeVsepr(bondedAtoms, lonePairs),
    [bondedAtoms, lonePairs]
  );

  useFrame((_, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.28;
    }
  });

  return (
    <group>
      <Float speed={1.4} rotationIntensity={0.1} floatIntensity={0.2}>
        <group ref={groupRef}>
          {/* Átomo central glossy */}
          <mesh position={[0, 0, 0]} castShadow>
            <sphereGeometry args={[0.5, 40, 40]} />
            <meshPhysicalMaterial
              color="#38bdf8"
              emissive="#0369a1"
              emissiveIntensity={0.25}
              roughness={0.15}
              metalness={0.2}
              clearcoat={1}
              clearcoatRoughness={0.08}
            />
          </mesh>

          {vsepr.atomPositions.map((pos, idx) => (
            <group key={`atom-${idx}`}>
              <BondCylinder target={pos} />
              <mesh position={pos} castShadow>
                <sphereGeometry args={[0.35, 36, 36]} />
                <meshPhysicalMaterial
                  color="#f8fafc"
                  roughness={0.18}
                  metalness={0.15}
                  clearcoat={1}
                  clearcoatRoughness={0.1}
                />
              </mesh>
            </group>
          ))}

          {showLonePairs &&
            vsepr.lonePairPositions.map((pos, idx) => (
              <LonePairLobe key={`lp-${idx}`} target={pos} />
            ))}
        </group>
      </Float>

      {hotspots.map((hotspot) => (
        <Hotspot3D key={hotspot.id} hotspot={hotspot} />
      ))}
    </group>
  );
}
