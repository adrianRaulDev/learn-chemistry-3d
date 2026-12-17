"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { useLabStore } from "@/store/useLabStore";
import { analyzeWaterTreatment } from "@/lib/chemistry/waterTreatmentEngine";
import { Hotspot3D } from "../Hotspot3D";

export function WaterTreatmentScene() {
  const baseDose = useLabStore((s) => Number(s.params.baseDose ?? 0));
  const flocculant = useLabStore((s) => Number(s.params.flocculant ?? 0));
  const chlorine = useLabStore((s) => Number(s.params.chlorine ?? 0));
  const hotspots = useLabStore((s) => s.currentLesson?.scene.hotspots ?? []);

  const quality = useMemo(
    () => analyzeWaterTreatment(baseDose, flocculant, chlorine),
    [baseDose, flocculant, chlorine]
  );

  const tank1Color =
    quality.finalPh < 6.5 ? "#ef4444" : quality.finalPh > 7.5 ? "#6366f1" : "#22c55e";
  const tank2Color =
    quality.turbidityPct > 50 ? "#92400e" : quality.turbidityPct > 0 ? "#ca8a04" : "#38bdf8";
  const tank3Color = quality.isApproved ? "#0ea5e9" : quality.purityPct >= 70 ? "#38bdf8" : "#78716c";

  const tanks = [
    { x: -2.4, color: tank1Color, opacity: 0.62 },
    { x: 0, color: tank2Color, opacity: 0.45 + quality.turbidityPct * 0.004 },
    { x: 2.4, color: tank3Color, opacity: quality.isApproved ? 0.35 : 0.65 },
  ];

  return (
    <group position={[0, -0.35, 0]}>
      {/* Plataforma industrial */}
      <mesh position={[0, -1.08, 0]} receiveShadow>
        <boxGeometry args={[7.6, 0.24, 2.5]} />
        <meshStandardMaterial color="#0f172a" metalness={0.8} roughness={0.28} />
      </mesh>
      <mesh position={[0, -0.95, 0]}>
        <boxGeometry args={[7.3, 0.04, 2.2]} />
        <meshStandardMaterial color="#1e293b" metalness={0.85} roughness={0.22} />
      </mesh>

      {/* Tubulações metálicas com flanges */}
      {[-1.2, 1.2].map((px, idx) => (
        <group key={idx} position={[px, -0.2, 0]}>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.12, 0.12, 1.0, 24]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.9} roughness={0.2} />
          </mesh>
          <mesh position={[0, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.18, 0.18, 0.12, 24]} />
            <meshStandardMaterial color="#475569" metalness={0.85} roughness={0.25} />
          </mesh>
        </group>
      ))}

      {/* 3 Tanques de vidro físico com aros metálicos */}
      {tanks.map((t, idx) => (
        <group key={idx} position={[t.x, 0, 0]}>
          <mesh position={[0, -0.2, 0]}>
            <cylinderGeometry args={[0.82, 0.82, 1.4, 48]} />
            <meshPhysicalMaterial
              color={t.color}
              transparent
              opacity={t.opacity}
              roughness={0.08}
              clearcoat={1}
            />
          </mesh>
          <mesh position={[0, 0, 0]}>
            <cylinderGeometry args={[0.9, 0.9, 1.92, 48, 1, true]} />
            <meshPhysicalMaterial
              color="#f8fafc"
              transparent
              opacity={0.24}
              roughness={0.04}
              clearcoat={1}
              ior={1.5}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
          <mesh position={[0, 0.96, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.9, 0.04, 16, 48]} />
            <meshStandardMaterial color="#64748b" metalness={0.85} roughness={0.2} />
          </mesh>
        </group>
      ))}

      {/* Sedimento precipitado no Tanque 2 */}
      {flocculant > 0 && (
        <mesh position={[0, -0.88, 0]}>
          <cylinderGeometry args={[0.78, 0.78, Math.min(0.28, flocculant * 0.07), 32]} />
          <meshStandardMaterial color="#78350f" roughness={0.9} />
        </mesh>
      )}

      {/* LED de aprovação no Tanque 3 */}
      <mesh position={[2.4, 1.15, 0.75]}>
        <sphereGeometry args={[0.09, 16, 16]} />
        <meshStandardMaterial
          color={quality.isApproved ? "#22c55e" : "#f59e0b"}
          emissive={quality.isApproved ? "#22c55e" : "#d97706"}
          emissiveIntensity={1.4}
        />
      </mesh>

      {hotspots.map((hotspot) => (
        <Hotspot3D key={hotspot.id} hotspot={hotspot} />
      ))}
    </group>
  );
}
