"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useLabStore } from "@/store/useLabStore";
import {
  calculatePh,
  getIndicatorVisual,
  IndicatorType,
} from "@/lib/chemistry/phEngine";
import { Hotspot3D } from "../Hotspot3D";

export function BeakerPhScene() {
  const acidDrops = useLabStore((s) => Number(s.params.acidDrops ?? 0));
  const baseDrops = useLabStore((s) => Number(s.params.baseDrops ?? 0));
  const indicator = useLabStore(
    (s) => (s.params.indicator as IndicatorType) ?? "red-cabbage"
  );
  const hotspots = useLabStore((s) => s.currentLesson?.scene.hotspots ?? []);

  const liquidMatRef = useRef<THREE.MeshPhysicalMaterial>(null);
  const dropRef = useRef<THREE.Mesh>(null);
  const dropYRef = useRef<number>(-10);
  const prevTotalDrops = useRef<number>(acidDrops + baseDrops);

  const ph = useMemo(
    () => calculatePh(acidDrops, baseDrops),
    [acidDrops, baseDrops]
  );

  const targetVisual = useMemo(
    () => getIndicatorVisual(ph, indicator),
    [ph, indicator]
  );

  const targetColor = useMemo(
    () => new THREE.Color(targetVisual.color),
    [targetVisual.color]
  );

  const totalDrops = acidDrops + baseDrops;
  const liquidHeight = Math.min(2.2, 1.35 + totalDrops * 0.015);

  useEffect(() => {
    if (totalDrops > prevTotalDrops.current) {
      dropYRef.current = 2.35;
    }
    prevTotalDrops.current = totalDrops;
  }, [totalDrops]);

  useFrame((_, delta) => {
    if (liquidMatRef.current) {
      liquidMatRef.current.color.lerp(targetColor, Math.min(1, delta * 4));
      liquidMatRef.current.opacity = THREE.MathUtils.lerp(
        liquidMatRef.current.opacity,
        targetVisual.opacity,
        Math.min(1, delta * 4)
      );
    }

    if (dropRef.current) {
      const surfaceY = -1.2 + liquidHeight;
      if (dropYRef.current > surfaceY) {
        dropYRef.current -= delta * 6.5;
        dropRef.current.visible = true;
        dropRef.current.position.y = dropYRef.current;
      } else {
        dropRef.current.visible = false;
      }
    }
  });

  return (
    <group position={[0, -0.3, 0]}>
      <mesh position={[0, -1.35, 0]} receiveShadow>
        <cylinderGeometry args={[2.2, 2.3, 0.15, 48]} />
        <meshStandardMaterial color="#1e293b" roughness={0.6} />
      </mesh>

      <mesh position={[0, -1.2 + liquidHeight / 2, 0]}>
        <cylinderGeometry args={[1.12, 1.12, liquidHeight, 48]} />
        <meshPhysicalMaterial
          ref={liquidMatRef}
          color={targetVisual.color}
          transparent
          opacity={targetVisual.opacity}
          roughness={0.15}
          metalness={0.05}
        />
      </mesh>

      <mesh position={[0, 0, 0]}>
        <cylinderGeometry args={[1.2, 1.2, 2.5, 48, 1, true]} />
        <meshPhysicalMaterial
          color="#f8fafc"
          transparent
          opacity={0.22}
          roughness={0.05}
          metalness={0.1}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>

      <mesh position={[0, -1.25, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[1.2, 48]} />
        <meshPhysicalMaterial
          color="#cbd5e1"
          transparent
          opacity={0.35}
          roughness={0.1}
        />
      </mesh>

      <mesh position={[0, 1.25, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.2, 0.035, 16, 64]} />
        <meshPhysicalMaterial color="#e2e8f0" transparent opacity={0.5} />
      </mesh>

      {[-0.5, 0.1, 0.7].map((y, i) => (
        <mesh key={i} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.205, 0.008, 8, 48, Math.PI * 0.25]} />
          <meshBasicMaterial color="#94a3b8" transparent opacity={0.65} />
        </mesh>
      ))}

      <group position={[0, 2.8, 0]}>
        <mesh position={[0, 0.45, 0]}>
          <capsuleGeometry args={[0.16, 0.35, 8, 16]} />
          <meshStandardMaterial color="#334155" roughness={0.8} />
        </mesh>
        <mesh position={[0, -0.1, 0]}>
          <cylinderGeometry args={[0.09, 0.03, 0.8, 24]} />
          <meshPhysicalMaterial color="#f8fafc" transparent opacity={0.4} />
        </mesh>
      </group>

      <mesh ref={dropRef} position={[0, 2.35, 0]} visible={false}>
        <sphereGeometry args={[0.06, 16, 16]} />
        <meshStandardMaterial color="#e0f2fe" transparent opacity={0.85} />
      </mesh>

      {hotspots.map((hotspot) => (
        <Hotspot3D key={hotspot.id} hotspot={hotspot} />
      ))}
    </group>
  );
}
