"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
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
      <cylinderGeometry args={[0.09, 0.09, length, 20]} />
      <meshStandardMaterial color="#cbd5e1" roughness={0.35} metalness={0.2} />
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
      <mesh scale={[0.55, 0.9, 0.55]}>
        <sphereGeometry args={[0.7, 24, 24]} />
        <meshPhysicalMaterial
          color="#a855f7"
          transparent
          opacity={0.28}
          roughness={0.2}
          depthWrite={false}
        />
      </mesh>
      <mesh position={[-0.14, 0.25, 0]}>
        <sphereGeometry args={[0.08, 16, 16]} />
        <meshStandardMaterial
          color="#e879f9"
          emissive="#c026d3"
          emissiveIntensity={0.8}
        />
      </mesh>
      <mesh position={[0.14, 0.25, 0]}>
        <sphereGeometry args={[0.08, 16, 16]} />
        <meshStandardMaterial
          color="#e879f9"
          emissive="#c026d3"
          emissiveIntensity={0.8}
        />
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
      groupRef.current.rotation.y += delta * 0.25;
    }
  });

  return (
    <group>
      <group ref={groupRef}>
        <mesh position={[0, 0, 0]}>
          <sphereGeometry args={[0.48, 32, 32]} />
          <meshStandardMaterial
            color="#38bdf8"
            roughness={0.25}
            metalness={0.2}
          />
        </mesh>

        {vsepr.atomPositions.map((pos, idx) => (
          <group key={`atom-${idx}`}>
            <BondCylinder target={pos} />
            <mesh position={pos}>
              <sphereGeometry args={[0.34, 28, 28]} />
              <meshStandardMaterial
                color="#f8fafc"
                roughness={0.3}
                metalness={0.1}
              />
            </mesh>
          </group>
        ))}

        {showLonePairs &&
          vsepr.lonePairPositions.map((pos, idx) => (
            <LonePairLobe key={`lp-${idx}`} target={pos} />
          ))}
      </group>

      {hotspots.map((hotspot) => (
        <Hotspot3D key={hotspot.id} hotspot={hotspot} />
      ))}
    </group>
  );
}
