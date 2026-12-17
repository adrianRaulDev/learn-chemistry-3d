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
      stirBarRef.current.rotation.y += delta * 15;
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
      {/* Suporte universal metálico para a bureta */}
      <mesh position={[-1.45, 0.85, -0.35]}>
        <cylinderGeometry args={[0.055, 0.055, 4.9, 20]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.92} roughness={0.18} />
      </mesh>
      <mesh position={[-0.72, 2.55, -0.18]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.04, 0.04, 1.5, 16]} />
        <meshStandardMaterial color="#64748b" metalness={0.85} roughness={0.22} />
      </mesh>

      {/* Base do Agitador Magnético */}
      <mesh position={[0, -1.55, 0]} receiveShadow>
        <boxGeometry args={[2.7, 0.36, 2.3]} />
        <meshStandardMaterial color="#0f172a" roughness={0.32} metalness={0.75} />
      </mesh>
      <mesh position={[0, -1.35, 0]}>
        <cylinderGeometry args={[1.05, 1.05, 0.06, 48]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.22} metalness={0.6} />
      </mesh>
      <mesh position={[0.92, -1.5, 1.16]}>
        <sphereGeometry args={[0.055, 16, 16]} />
        <meshStandardMaterial
          color={stirrerOn ? "#22c55e" : "#475569"}
          emissive={stirrerOn ? "#22c55e" : "#000000"}
          emissiveIntensity={1.4}
        />
      </mesh>

      {/* Barra magnética */}
      <mesh ref={stirBarRef} position={[0, -1.25, 0]} rotation={[0, 0, Math.PI / 2]}>
        <capsuleGeometry args={[0.06, 0.38, 10, 20]} />
        <meshPhysicalMaterial color="#ffffff" roughness={0.12} clearcoat={1} />
      </mesh>

      {/* Líquido no Erlenmeyer */}
      <mesh position={[0, -0.9, 0]}>
        <cylinderGeometry args={[0.62, 0.92, 0.78, 48]} />
        <meshPhysicalMaterial
          ref={liquidMatRef}
          color={targetVisual.color}
          transparent
          opacity={targetVisual.opacity}
          roughness={0.08}
          clearcoat={1}
        />
      </mesh>

      {/* Corpo de vidro do Erlenmeyer */}
      <mesh position={[0, -0.55, 0]}>
        <cylinderGeometry args={[0.32, 0.98, 1.55, 48, 1, true]} />
        <meshPhysicalMaterial
          color="#f8fafc"
          transparent
          opacity={0.25}
          roughness={0.04}
          clearcoat={1}
          ior={1.5}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
      <mesh position={[0, 0.45, 0]}>
        <cylinderGeometry args={[0.32, 0.32, 0.48, 36, 1, true]} />
        <meshPhysicalMaterial
          color="#f8fafc"
          transparent
          opacity={0.28}
          roughness={0.04}
          clearcoat={1}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
      <mesh position={[0, 0.69, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.32, 0.025, 16, 36]} />
        <meshPhysicalMaterial color="#e2e8f0" transparent opacity={0.55} clearcoat={1} />
      </mesh>

      {/* Bureta vertical de precisão */}
      <group position={[0, 2.7, 0]}>
        <mesh position={[0, 0.1, 0]}>
          <cylinderGeometry args={[0.145, 0.145, 2.6, 32, 1, true]} />
          <meshPhysicalMaterial
            color="#f8fafc"
            transparent
            opacity={0.3}
            roughness={0.04}
            clearcoat={1}
            ior={1.5}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
        <mesh position={[0, -1.15 + buretteLiquidHeight / 2, 0]}>
          <cylinderGeometry args={[0.11, 0.11, buretteLiquidHeight, 28]} />
          <meshPhysicalMaterial color="#bae6fd" transparent opacity={0.5} roughness={0.08} clearcoat={1} />
        </mesh>
        <mesh position={[0, -1.25, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.075, 0.075, 0.44, 20]} />
          <meshStandardMaterial color="#0284c7" metalness={0.4} roughness={0.25} />
        </mesh>
        <mesh position={[0, -1.45, 0]}>
          <cylinderGeometry args={[0.07, 0.025, 0.35, 20]} />
          <meshPhysicalMaterial color="#f8fafc" transparent opacity={0.45} clearcoat={1} />
        </mesh>
      </group>

      {/* Gota glossy */}
      <mesh ref={dropRef} position={[0, 1.35, 0]} visible={false}>
        <sphereGeometry args={[0.05, 16, 16]} />
        <meshPhysicalMaterial
          color="#bae6fd"
          emissive="#38bdf8"
          emissiveIntensity={0.5}
          clearcoat={1}
        />
      </mesh>

      {hotspots.map((hotspot) => (
        <Hotspot3D key={hotspot.id} hotspot={hotspot} />
      ))}
    </group>
  );
}
