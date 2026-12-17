"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useLabStore } from "@/store/useLabStore";
import { analyzeGalvanicCell } from "@/lib/chemistry/electrochemEngine";
import { Hotspot3D } from "../Hotspot3D";

const ELECTRON_COUNT = 10;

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
    () => new THREE.TubeGeometry(wireCurve, 48, 0.035, 14, false),
    [wireCurve]
  );

  const bridgeCurve = useMemo(() => {
    return new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.05, -0.5, 0),
      new THREE.Vector3(-1.05, 1.12, 0),
      new THREE.Vector3(0, 1.28, 0),
      new THREE.Vector3(1.05, 1.12, 0),
      new THREE.Vector3(1.05, -0.5, 0),
    ]);
  }, []);

  const bridgeGeo = useMemo(
    () => new THREE.TubeGeometry(bridgeCurve, 40, 0.145, 20, false),
    [bridgeCurve]
  );

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    if (cell.direction !== "none") {
      const speed = 0.25 + cell.voltage * 0.2;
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

  const bulbGlow = cell.voltage > 0 ? Math.min(2.6, cell.voltage * 0.95) : 0;

  return (
    <group position={[0, -0.5, 0]}>
      {/* Bancada de laboratório polida */}
      <mesh position={[0, -1.32, 0]} receiveShadow>
        <boxGeometry args={[6.4, 0.22, 2.9]} />
        <meshStandardMaterial color="#0f172a" metalness={0.78} roughness={0.28} />
      </mesh>

      {/* Béquer Esquerdo */}
      <group position={[-1.65, 0, 0]}>
        <mesh position={[0, -0.45, 0]}>
          <cylinderGeometry args={[0.92, 0.92, 1.35, 48]} />
          <meshPhysicalMaterial
            color={cell.left.solutionColor}
            transparent
            opacity={cell.left.solutionOpacity}
            roughness={0.08}
            clearcoat={1}
          />
        </mesh>
        <mesh position={[0, -0.1, 0]}>
          <cylinderGeometry args={[1.0, 1.0, 2.15, 48, 1, true]} />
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
        <mesh position={[0, 0.97, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.0, 0.035, 16, 48]} />
          <meshPhysicalMaterial color="#e2e8f0" transparent opacity={0.55} clearcoat={1} />
        </mesh>
        {/* Placa metálica esquerda + garra jacaré */}
        <mesh position={[-0.2, 0.1, 0]} castShadow>
          <boxGeometry args={[0.16, 1.85, 0.56]} />
          <meshStandardMaterial color={cell.left.plateColor} metalness={0.9} roughness={0.2} />
        </mesh>
        <mesh position={[-0.2, 1.05, 0]}>
          <boxGeometry args={[0.24, 0.14, 0.24]} />
          <meshStandardMaterial color="#ef4444" roughness={0.4} />
        </mesh>
      </group>

      {/* Béquer Direito */}
      <group position={[1.65, 0, 0]}>
        <mesh position={[0, -0.45, 0]}>
          <cylinderGeometry args={[0.92, 0.92, 1.35, 48]} />
          <meshPhysicalMaterial
            color={cell.right.solutionColor}
            transparent
            opacity={cell.right.solutionOpacity}
            roughness={0.08}
            clearcoat={1}
          />
        </mesh>
        <mesh position={[0, -0.1, 0]}>
          <cylinderGeometry args={[1.0, 1.0, 2.15, 48, 1, true]} />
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
        <mesh position={[0, 0.97, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.0, 0.035, 16, 48]} />
          <meshPhysicalMaterial color="#e2e8f0" transparent opacity={0.55} clearcoat={1} />
        </mesh>
        {/* Placa metálica direita + garra */}
        <mesh position={[0.2, 0.1, 0]} castShadow>
          <boxGeometry args={[0.16, 1.85, 0.56]} />
          <meshStandardMaterial color={cell.right.plateColor} metalness={0.9} roughness={0.2} />
        </mesh>
        <mesh position={[0.2, 1.05, 0]}>
          <boxGeometry args={[0.24, 0.14, 0.24]} />
          <meshStandardMaterial color="#38bdf8" roughness={0.4} />
        </mesh>
      </group>

      {/* Ponte Salina de vidro físico */}
      <mesh geometry={bridgeGeo}>
        <meshPhysicalMaterial
          color="#e2e8f0"
          transparent
          opacity={0.4}
          roughness={0.06}
          clearcoat={1}
          ior={1.48}
        />
      </mesh>

      {/* Fio condutor metálico */}
      <mesh geometry={wireGeo}>
        <meshStandardMaterial
          color={circuitClosed ? "#94a3b8" : "#334155"}
          metalness={0.85}
          roughness={0.25}
        />
      </mesh>

      {/* Lâmpada de estúdio */}
      <group position={[0, 2.55, 0]}>
        <mesh position={[0, -0.22, 0]}>
          <cylinderGeometry args={[0.16, 0.16, 0.24, 24]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.9} roughness={0.2} />
        </mesh>
        <mesh position={[0, 0.14, 0]}>
          <sphereGeometry args={[0.32, 32, 32]} />
          <meshPhysicalMaterial
            color={bulbGlow > 0 ? "#fef08a" : "#cbd5e1"}
            emissive={bulbGlow > 0 ? "#facc15" : "#000000"}
            emissiveIntensity={bulbGlow}
            transparent
            opacity={bulbGlow > 0 ? 0.95 : 0.35}
            roughness={0.05}
            clearcoat={1}
          />
        </mesh>
        {bulbGlow > 0 && (
          <pointLight color="#fde047" intensity={bulbGlow * 2.5} distance={6} />
        )}
      </group>

      {/* Elétrons luminosos */}
      {Array.from({ length: ELECTRON_COUNT }).map((_, i) => (
        <mesh
          key={i}
          ref={(el) => {
            electronRefs.current[i] = el;
          }}
        >
          <sphereGeometry args={[0.085, 16, 16]} />
          <meshPhysicalMaterial
            color="#7dd3fc"
            emissive="#38bdf8"
            emissiveIntensity={1.8}
            clearcoat={1}
          />
        </mesh>
      ))}

      {hotspots.map((hotspot) => (
        <Hotspot3D key={hotspot.id} hotspot={hotspot} />
      ))}
    </group>
  );
}
