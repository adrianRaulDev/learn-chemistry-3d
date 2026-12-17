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
  const meniscusMatRef = useRef<THREE.MeshPhysicalMaterial>(null);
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
    const step = Math.min(1, delta * 4.5);
    if (liquidMatRef.current) {
      liquidMatRef.current.color.lerp(targetColor, step);
      liquidMatRef.current.opacity = THREE.MathUtils.lerp(
        liquidMatRef.current.opacity,
        targetVisual.opacity,
        step
      );
    }
    if (meniscusMatRef.current) {
      meniscusMatRef.current.color.lerp(targetColor, step);
    }

    if (dropRef.current) {
      const surfaceY = -1.2 + liquidHeight;
      if (dropYRef.current > surfaceY) {
        dropYRef.current -= delta * 6.8;
        dropRef.current.visible = true;
        dropRef.current.position.y = dropYRef.current;
      } else {
        dropRef.current.visible = false;
      }
    }
  });

  return (
    <group position={[0, -0.35, 0]}>
      {/* Base metálica de laboratório + haste de suporte */}
      <mesh position={[0, -1.36, 0]} receiveShadow>
        <cylinderGeometry args={[2.1, 2.25, 0.16, 64]} />
        <meshStandardMaterial color="#0f172a" metalness={0.75} roughness={0.28} />
      </mesh>
      <mesh position={[0, -1.27, 0]}>
        <cylinderGeometry args={[1.45, 1.45, 0.04, 48]} />
        <meshStandardMaterial color="#334155" metalness={0.85} roughness={0.22} />
      </mesh>
      {/* Haste vertical e garra do conta-gotas */}
      <mesh position={[-1.65, 0.85, -0.3]}>
        <cylinderGeometry args={[0.055, 0.055, 4.3, 20]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.9} roughness={0.2} />
      </mesh>
      <mesh position={[-0.82, 2.75, -0.15]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.04, 0.04, 1.7, 16]} />
        <meshStandardMaterial color="#64748b" metalness={0.85} roughness={0.25} />
      </mesh>

      {/* Líquido interno + menisco brilhante no topo */}
      <mesh position={[0, -1.2 + liquidHeight / 2, 0]}>
        <cylinderGeometry args={[1.11, 1.11, liquidHeight, 64]} />
        <meshPhysicalMaterial
          ref={liquidMatRef}
          color={targetVisual.color}
          transparent
          opacity={targetVisual.opacity}
          roughness={0.08}
          metalness={0.05}
          clearcoat={1}
        />
      </mesh>
      <mesh position={[0, -1.2 + liquidHeight, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.09, 0.025, 16, 64]} />
        <meshPhysicalMaterial
          ref={meniscusMatRef}
          color={targetVisual.color}
          transparent
          opacity={0.75}
          roughness={0.05}
        />
      </mesh>

      {/* Vidro físico do béquer (reflexos de estúdio) */}
      <mesh position={[0, 0, 0]}>
        <cylinderGeometry args={[1.2, 1.2, 2.5, 64, 1, true]} />
        <meshPhysicalMaterial
          color="#f8fafc"
          transparent
          opacity={0.26}
          roughness={0.04}
          metalness={0.1}
          clearcoat={1}
          ior={1.5}
          reflectivity={0.9}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
      <mesh position={[0, -1.24, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[1.2, 64]} />
        <meshPhysicalMaterial color="#cbd5e1" transparent opacity={0.32} roughness={0.08} />
      </mesh>
      <mesh position={[0, 1.25, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.2, 0.04, 20, 64]} />
        <meshPhysicalMaterial color="#e2e8f0" transparent opacity={0.55} roughness={0.05} clearcoat={1} />
      </mesh>

      {/* Graduações precisas */}
      {[-0.6, -0.1, 0.4, 0.9].map((y, i) => (
        <mesh key={i} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.206, 0.008, 8, 48, Math.PI * 0.22]} />
          <meshBasicMaterial color="#e2e8f0" transparent opacity={0.55} />
        </mesh>
      ))}

      {/* Conta-gotas detalhado */}
      <group position={[0, 2.8, 0]}>
        <mesh position={[0, 0.46, 0]}>
          <capsuleGeometry args={[0.17, 0.36, 12, 24]} />
          <meshStandardMaterial color="#1e293b" roughness={0.65} metalness={0.15} />
        </mesh>
        <mesh position={[0, 0.18, 0]}>
          <cylinderGeometry args={[0.14, 0.14, 0.12, 24]} />
          <meshStandardMaterial color="#0284c7" metalness={0.5} roughness={0.3} />
        </mesh>
        <mesh position={[0, -0.15, 0]}>
          <cylinderGeometry args={[0.09, 0.028, 0.82, 24]} />
          <meshPhysicalMaterial color="#f8fafc" transparent opacity={0.42} roughness={0.05} clearcoat={1} />
        </mesh>
      </group>

      {/* Gota glossy animada */}
      <mesh ref={dropRef} position={[0, 2.35, 0]} visible={false}>
        <sphereGeometry args={[0.065, 20, 20]} />
        <meshPhysicalMaterial
          color="#bae6fd"
          emissive="#38bdf8"
          emissiveIntensity={0.4}
          roughness={0.05}
          clearcoat={1}
        />
      </mesh>

      {hotspots.map((hotspot) => (
        <Hotspot3D key={hotspot.id} hotspot={hotspot} />
      ))}
    </group>
  );
}
