"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useLabStore } from "@/store/useLabStore";
import { analyzeGalvanicCell } from "@/lib/chemistry/electrochemEngine";
import { Hotspot3D } from "../Hotspot3D";

const ELECTRON_COUNT = 8;

export function DaniellCellScene() {
  const leftMetal = useLabStore((s) => String(s.params.leftMetal ?? "Zn"));
  const rightMetal = useLabStore((s) => String(s.params.rightMetal ?? "Cu"));
  const circuitClosed = useLabStore(
    (s) => (s.params.circuitClosed as boolean) ?? true
  );
  const hotspots = useLabStore((s) => s.currentLesson?.scene.hotspots ?? []);

  const electronRefs = useRef<(THREE.Mesh | null)[]>([]);
  const phaseRef = useRef(0);

  const cell = useMemo(
    () => analyzeGalvanicCell(leftMetal, rightMetal, circuitClosed),
    [leftMetal, rightMetal, circuitClosed]
  );

  // Curva do fio condutor conectando a placa esquerda à direita passando pela lâmpada
  const wireCurve = useMemo(() => {
    return new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.85, 0.95, 0),
      new THREE.Vector3(-1.85, 2.2, 0),
      new THREE.Vector3(0, 2.35, 0),
      new THREE.Vector3(1.85, 2.2, 0),
      new THREE.Vector3(1.85, 0.95, 0),
    ]);
  }, []);

  const wireGeo = useMemo(
    () => new THREE.TubeGeometry(wireCurve, 40, 0.035, 10, false),
    [wireCurve]
  );

  // Ponte salina em U invertido
  const bridgeCurve = useMemo(() => {
    return new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.05, -0.5, 0),
      new THREE.Vector3(-1.05, 1.1, 0),
      new THREE.Vector3(0, 1.25, 0),
      new THREE.Vector3(1.05, 1.1, 0),
      new THREE.Vector3(1.05, -0.5, 0),
    ]);
  }, []);

  const bridgeGeo = useMemo(
    () => new THREE.TubeGeometry(bridgeCurve, 32, 0.14, 16, false),
    [bridgeCurve]
  );

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    if (cell.direction !== "none") {
      const speed = 0.25 + cell.voltage * 0.18;
      phaseRef.current = (phaseRef.current + dt * speed) % 1;
    }

    for (let i = 0; i < ELECTRON_COUNT; i++) {
      const mesh = electronRefs.current[i];
      if (!mesh) continue;

      if (cell.direction === "none") {
        mesh.visible = false;
        continue;
      }

      mesh.visible = true;
      let t = (phaseRef.current + i / ELECTRON_COUNT) % 1;
      if (cell.direction === "right-to-left") {
        t = 1 - t;
      }
      const pt = wireCurve.getPointAt(t);
      mesh.position.copy(pt);
    }
  });

  const bulbGlow = cell.voltage > 0 ? Math.min(2.2, cell.voltage * 0.85) : 0;

  return (
    <group position={[0, -0.5, 0]}>
      {/* Bancada */}
      <mesh position={[0, -1.3, 0]}>
        <boxGeometry args={[6.2, 0.2, 2.8]} />
        <meshStandardMaterial color="#1e293b" roughness={0.6} />
      </mesh>

      {/* Béquer Esquerdo + Solução + Placa Metálica */}
      <group position={[-1.65, 0, 0]}>
        <mesh position={[0, -0.45, 0]}>
          <cylinderGeometry args={[0.92, 0.92, 1.35, 36]} />
          <meshPhysicalMaterial
            color={cell.left.solutionColor}
            transparent
            opacity={cell.left.solutionOpacity}
            roughness={0.15}
          />
        </mesh>
        <mesh position={[0, -0.1, 0]}>
          <cylinderGeometry args={[1.0, 1.0, 2.15, 36, 1, true]} />
          <meshPhysicalMaterial
            color="#f8fafc"
            transparent
            opacity={0.22}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
        {/* Placa metálica esquerda */}
        <mesh position={[-0.2, 0.1, 0]}>
          <boxGeometry args={[0.16, 1.8, 0.55]} />
          <meshStandardMaterial
            color={cell.left.plateColor}
            metalness={0.7}
            roughness={0.3}
          />
        </mesh>
      </group>

      {/* Béquer Direito + Solução + Placa Metálica */}
      <group position={[1.65, 0, 0]}>
        <mesh position={[0, -0.45, 0]}>
          <cylinderGeometry args={[0.92, 0.92, 1.35, 36]} />
          <meshPhysicalMaterial
            color={cell.right.solutionColor}
            transparent
            opacity={cell.right.solutionOpacity}
            roughness={0.15}
          />
        </mesh>
        <mesh position={[0, -0.1, 0]}>
          <cylinderGeometry args={[1.0, 1.0, 2.15, 36, 1, true]} />
          <meshPhysicalMaterial
            color="#f8fafc"
            transparent
            opacity={0.22}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
        {/* Placa metálica direita */}
        <mesh position={[0.2, 0.1, 0]}>
          <boxGeometry args={[0.16, 1.8, 0.55]} />
          <meshStandardMaterial
            color={cell.right.plateColor}
            metalness={0.7}
            roughness={0.3}
          />
        </mesh>
      </group>

      {/* Ponte Salina */}
      <mesh geometry={bridgeGeo}>
        <meshPhysicalMaterial
          color="#e2e8f0"
          transparent
          opacity={0.45}
          roughness={0.1}
        />
      </mesh>

      {/* Fio condutor */}
      <mesh geometry={wireGeo}>
        <meshStandardMaterial
          color={circuitClosed ? "#475569" : "#334155"}
          metalness={0.5}
          roughness={0.4}
        />
      </mesh>

      {/* Lâmpada no topo */}
      <group position={[0, 2.55, 0]}>
        <mesh position={[0, -0.22, 0]}>
          <cylinderGeometry args={[0.16, 0.16, 0.22, 20]} />
          <meshStandardMaterial color="#64748b" metalness={0.7} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.12, 0]}>
          <sphereGeometry args={[0.3, 24, 24]} />
          <meshStandardMaterial
            color={bulbGlow > 0 ? "#fef08a" : "#94a3b8"}
            emissive={bulbGlow > 0 ? "#facc15" : "#000000"}
            emissiveIntensity={bulbGlow}
            transparent
            opacity={bulbGlow > 0 ? 0.95 : 0.45}
          />
        </mesh>
        {bulbGlow > 0 && (
          <pointLight color="#fde047" intensity={bulbGlow * 2} distance={5} />
        )}
      </group>

      {/* Elétrons luminosos viajando no fio */}
      {Array.from({ length: ELECTRON_COUNT }).map((_, i) => (
        <mesh
          key={i}
          ref={(el) => {
            electronRefs.current[i] = el;
          }}
        >
          <sphereGeometry args={[0.085, 14, 14]} />
          <meshStandardMaterial
            color="#38bdf8"
            emissive="#0ea5e9"
            emissiveIntensity={1.2}
          />
        </mesh>
      ))}

      {hotspots.map((hotspot) => (
        <Hotspot3D key={hotspot.id} hotspot={hotspot} />
      ))}
    </group>
  );
}
