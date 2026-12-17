"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useLabStore } from "@/store/useLabStore";
import { calculateTitrationPh } from "@/lib/chemistry/titrationEngine";
import { getIndicatorVisual } from "@/lib/chemistry/phEngine";
import { Hotspot3D } from "../Hotspot3D";

export function TitrationScene() {
  const naohVolume = useLabStore((s) => Number(s.params.naohVolume ?? 0));
  const naohMolarity = useLabStore((s) => Number(s.params.naohMolarity ?? 0.1));
  const stirrerOn = useLabStore((s) => (s.params.stirrerOn as boolean) ?? true);
  const hotspots = useLabStore((s) => s.currentLesson?.scene.hotspots ?? []);

  const stirBarRef = useRef<THREE.Mesh>(null);
  const liquidMatRef = useRef<THREE.MeshPhysicalMaterial>(null);
  const dropRef = useRef<THREE.Mesh>(null);
  const dropYRef = useRef<number>(-10);
  const prevVolume = useRef<number>(naohVolume);

  const ph = useMemo(
    () => calculateTitrationPh(naohVolume, naohMolarity),
    [naohVolume, naohMolarity]
  );

  const targetVisual = useMemo(
    () => getIndicatorVisual(ph, "phenolphthalein"),
    [ph]
  );

  const targetColor = useMemo(
    () => new THREE.Color(targetVisual.color),
    [targetVisual.color]
  );

  const buretteFillRatio = Math.max(0.05, 1 - naohVolume / 50);
  const buretteLiquidHeight = 2.4 * buretteFillRatio;

  useEffect(() => {
    if (naohVolume > prevVolume.current) {
      dropYRef.current = 1.35;
    }
    prevVolume.current = naohVolume;
  }, [naohVolume]);

  useFrame((_, delta) => {
    if (stirBarRef.current && stirrerOn) {
      stirBarRef.current.rotation.y += delta * 14;
    }

    if (liquidMatRef.current) {
      liquidMatRef.current.color.lerp(targetColor, Math.min(1, delta * 5));
      liquidMatRef.current.opacity = THREE.MathUtils.lerp(
        liquidMatRef.current.opacity,
        targetVisual.opacity,
        Math.min(1, delta * 5)
      );
    }

    if (dropRef.current) {
      if (dropYRef.current > -0.6) {
        dropYRef.current -= delta * 7.5;
        dropRef.current.visible = true;
        dropRef.current.position.y = dropYRef.current;
      } else {
        dropRef.current.visible = false;
      }
    }
  });

  return (
    <group position={[0, -0.6, 0]}>
      <mesh position={[0, -1.55, 0]}>
        <boxGeometry args={[2.6, 0.35, 2.2]} />
        <meshStandardMaterial color="#1e293b" roughness={0.5} metalness={0.3} />
      </mesh>
      <mesh position={[0, -1.35, 0]}>
        <cylinderGeometry args={[1.0, 1.0, 0.06, 40]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.3} metalness={0.2} />
      </mesh>
      <mesh position={[0.9, -1.5, 1.11]}>
        <sphereGeometry args={[0.05, 12, 12]} />
        <meshStandardMaterial
          color={stirrerOn ? "#22c55e" : "#475569"}
          emissive={stirrerOn ? "#22c55e" : "#000000"}
          emissiveIntensity={0.9}
        />
      </mesh>

      <mesh ref={stirBarRef} position={[0, -1.25, 0]} rotation={[0, 0, Math.PI / 2]}>
        <capsuleGeometry args={[0.06, 0.38, 8, 16]} />
        <meshStandardMaterial color="#ffffff" roughness={0.2} />
      </mesh>

      <mesh position={[0, -0.9, 0]}>
        <cylinderGeometry args={[0.62, 0.92, 0.78, 40]} />
        <meshPhysicalMaterial
          ref={liquidMatRef}
          color={targetVisual.color}
          transparent
          opacity={targetVisual.opacity}
          roughness={0.12}
        />
      </mesh>

      <mesh position={[0, -0.55, 0]}>
        <cylinderGeometry args={[0.32, 0.98, 1.55, 40, 1, true]} />
        <meshPhysicalMaterial
          color="#f8fafc"
          transparent
          opacity={0.22}
          roughness={0.05}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
      <mesh position={[0, 0.45, 0]}>
        <cylinderGeometry args={[0.32, 0.32, 0.48, 32, 1, true]} />
        <meshPhysicalMaterial
          color="#f8fafc"
          transparent
          opacity={0.25}
          roughness={0.05}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>

      <group position={[0, 2.7, 0]}>
        <mesh position={[0, 0.1, 0]}>
          <cylinderGeometry args={[0.14, 0.14, 2.6, 24, 1, true]} />
          <meshPhysicalMaterial
            color="#f8fafc"
            transparent
            opacity={0.28}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
        <mesh position={[0, -1.15 + buretteLiquidHeight / 2, 0]}>
          <cylinderGeometry args={[0.11, 0.11, buretteLiquidHeight, 24]} />
          <meshPhysicalMaterial color="#bae6fd" transparent opacity={0.45} />
        </mesh>
        <mesh position={[0, -1.25, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.07, 0.07, 0.42, 16]} />
          <meshStandardMaterial color="#0284c7" roughness={0.4} />
        </mesh>
        <mesh position={[0, -1.45, 0]}>
          <cylinderGeometry args={[0.07, 0.025, 0.35, 16]} />
          <meshPhysicalMaterial color="#f8fafc" transparent opacity={0.4} />
        </mesh>
      </group>

      <mesh ref={dropRef} position={[0, 1.35, 0]} visible={false}>
        <sphereGeometry args={[0.045, 14, 14]} />
        <meshStandardMaterial color="#e0f2fe" transparent opacity={0.9} />
      </mesh>

      {hotspots.map((hotspot) => (
        <Hotspot3D key={hotspot.id} hotspot={hotspot} />
      ))}
    </group>
  );
}
