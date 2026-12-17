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

  // Cor do Tanque 1 (Neutralização: vermelho ácido -> verde neutro -> roxo básico)
  const tank1Color =
    quality.finalPh < 6.5 ? "#ef4444" : quality.finalPh > 7.5 ? "#6366f1" : "#22c55e";

  // Cor do Tanque 2 (Floculação: marrom turvo -> azul claro)
  const tank2Color =
    quality.turbidityPct > 50 ? "#92400e" : quality.turbidityPct > 0 ? "#ca8a04" : "#38bdf8";

  // Cor do Tanque 3 (Água Final)
  const tank3Color = quality.isApproved ? "#0ea5e9" : quality.purityPct >= 70 ? "#38bdf8" : "#78716c";

  const tanks = [
    { x: -2.4, color: tank1Color, opacity: 0.6 },
    { x: 0, color: tank2Color, opacity: 0.45 + quality.turbidityPct * 0.004 },
    { x: 2.4, color: tank3Color, opacity: quality.isApproved ? 0.35 : 0.65 },
  ];

  return (
    <group position={[0, -0.35, 0]}>
      {/* Plataforma da estação */}
      <mesh position={[0, -1.05, 0]}>
        <boxGeometry args={[7.4, 0.2, 2.4]} />
        <meshStandardMaterial color="#1e293b" roughness={0.6} />
      </mesh>

      {/* Tubulações conectando os 3 tanques */}
      <mesh position={[-1.2, -0.2, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.12, 0.12, 1.0, 16]} />
        <meshStandardMaterial color="#64748b" metalness={0.6} roughness={0.3} />
      </mesh>
      <mesh position={[1.2, -0.2, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.12, 0.12, 1.0, 16]} />
        <meshStandardMaterial color="#64748b" metalness={0.6} roughness={0.3} />
      </mesh>

      {/* 3 Tanques */}
      {tanks.map((t, idx) => (
        <group key={idx} position={[t.x, 0, 0]}>
          <mesh position={[0, -0.2, 0]}>
            <cylinderGeometry args={[0.82, 0.82, 1.4, 32]} />
            <meshPhysicalMaterial
              color={t.color}
              transparent
              opacity={t.opacity}
              roughness={0.12}
            />
          </mesh>
          <mesh position={[0, 0, 0]}>
            <cylinderGeometry args={[0.9, 0.9, 1.9, 32, 1, true]} />
            <meshPhysicalMaterial
              color="#f8fafc"
              transparent
              opacity={0.22}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
        </group>
      ))}

      {/* Sedimento precipitado no fundo do Tanque 2 quando há floculante */}
      {flocculant > 0 && (
        <mesh position={[0, -0.88, 0]}>
          <cylinderGeometry args={[0.78, 0.78, Math.min(0.28, flocculant * 0.07), 24]} />
          <meshStandardMaterial color="#78350f" roughness={0.9} />
        </mesh>
      )}

      {hotspots.map((hotspot) => (
        <Hotspot3D key={hotspot.id} hotspot={hotspot} />
      ))}
    </group>
  );
}
