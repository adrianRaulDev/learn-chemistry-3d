"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useLabStore } from "@/store/useLabStore";
import { getParticleSpeedFactor } from "@/lib/chemistry/gasEngine";
import { Hotspot3D } from "../Hotspot3D";

const MAX_PARTICLES = 90;
const CYLINDER_RADIUS = 1.25;
const CYLINDER_BASE_Y = -1.55;
const CYLINDER_MAX_HEIGHT = 3.2;

interface ParticleData {
  pos: THREE.Vector3;
  vel: THREE.Vector3;
}

function getTempColor(tempK: number): string {
  if (tempK < 250) return "#38bdf8";
  if (tempK < 400) return "#34d399";
  if (tempK < 550) return "#fbbf24";
  return "#f43f5e";
}

export function GasPistonScene() {
  const volume = useLabStore((s) => Number(s.params.volume ?? 10));
  const temperature = useLabStore((s) => Number(s.params.temperature ?? 300));
  const moles = useLabStore((s) => Number(s.params.moles ?? 1));
  const hotspots = useLabStore((s) => s.currentLesson?.scene.hotspots ?? []);

  const pistonRef = useRef<THREE.Group>(null);
  const meshRefs = useRef<(THREE.Mesh | null)[]>([]);

  const targetHeight = useMemo(() => {
    const t = (volume - 2) / (20 - 2);
    return 0.65 + Math.max(0, Math.min(1, t)) * (CYLINDER_MAX_HEIGHT - 0.75);
  }, [volume]);

  const activeCount = useMemo(
    () => Math.min(MAX_PARTICLES, Math.max(8, Math.round(moles * 28))),
    [moles]
  );

  const speedFactor = useMemo(
    () => getParticleSpeedFactor(temperature),
    [temperature]
  );

  const particleColor = useMemo(() => getTempColor(temperature), [temperature]);

  const particles = useMemo<ParticleData[]>(() => {
    return Array.from({ length: MAX_PARTICLES }, () => {
      const angle = Math.random() * Math.PI * 2;
      const r = Math.sqrt(Math.random()) * (CYLINDER_RADIUS - 0.18);
      const dir = new THREE.Vector3(
        Math.random() - 0.5,
        Math.random() - 0.5,
        Math.random() - 0.5
      ).normalize();

      return {
        pos: new THREE.Vector3(
          Math.cos(angle) * r,
          CYLINDER_BASE_Y + 0.2 + Math.random() * 1.4,
          Math.sin(angle) * r
        ),
        vel: dir,
      };
    });
  }, []);

  const currentHeightRef = useRef(targetHeight);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);

    currentHeightRef.current = THREE.MathUtils.lerp(
      currentHeightRef.current,
      targetHeight,
      Math.min(1, dt * 6)
    );

    const ceilingY = CYLINDER_BASE_Y + currentHeightRef.current;

    if (pistonRef.current) {
      pistonRef.current.position.y = ceilingY;
    }

    const maxR = CYLINDER_RADIUS - 0.14;
    const minY = CYLINDER_BASE_Y + 0.14;
    const maxY = ceilingY - 0.14;

    for (let i = 0; i < activeCount; i++) {
      const p = particles[i];
      p.pos.addScaledVector(p.vel, speedFactor * dt);

      if (p.pos.y < minY) {
        p.pos.y = minY;
        p.vel.y = Math.abs(p.vel.y);
      } else if (p.pos.y > maxY) {
        p.pos.y = maxY;
        p.vel.y = -Math.abs(p.vel.y);
      }

      const distSq = p.pos.x * p.pos.x + p.pos.z * p.pos.z;
      if (distSq > maxR * maxR) {
        const dist = Math.sqrt(distSq);
        const nx = p.pos.x / dist;
        const nz = p.pos.z / dist;
        p.pos.x = nx * maxR;
        p.pos.z = nz * maxR;

        const dot = p.vel.x * nx + p.vel.z * nz;
        p.vel.x -= 2 * dot * nx;
        p.vel.z -= 2 * dot * nz;
      }

      const mesh = meshRefs.current[i];
      if (mesh) {
        mesh.position.copy(p.pos);
      }
    }
  });

  return (
    <group position={[0, -0.15, 0]}>
      {/* Base industrial com placa térmica brilhante */}
      <mesh position={[0, CYLINDER_BASE_Y - 0.12, 0]} receiveShadow>
        <cylinderGeometry args={[CYLINDER_RADIUS + 0.25, CYLINDER_RADIUS + 0.35, 0.24, 64]} />
        <meshStandardMaterial color="#0f172a" metalness={0.85} roughness={0.25} />
      </mesh>
      <mesh position={[0, CYLINDER_BASE_Y + 0.01, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[CYLINDER_RADIUS + 0.04, 0.04, 16, 64]} />
        <meshStandardMaterial
          color={particleColor}
          emissive={particleColor}
          emissiveIntensity={0.8}
        />
      </mesh>

      {/* Parede de vidro reforçado + anel superior */}
      <mesh position={[0, CYLINDER_BASE_Y + CYLINDER_MAX_HEIGHT / 2, 0]}>
        <cylinderGeometry
          args={[CYLINDER_RADIUS, CYLINDER_RADIUS, CYLINDER_MAX_HEIGHT, 64, 1, true]}
        />
        <meshPhysicalMaterial
          color="#e2e8f0"
          transparent
          opacity={0.22}
          roughness={0.04}
          clearcoat={1}
          ior={1.5}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
      <mesh position={[0, CYLINDER_BASE_Y + CYLINDER_MAX_HEIGHT, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[CYLINDER_RADIUS, 0.045, 20, 64]} />
        <meshStandardMaterial color="#64748b" metalness={0.85} roughness={0.2} />
      </mesh>

      {/* Pistão metálico com anéis de vedação */}
      <group ref={pistonRef} position={[0, CYLINDER_BASE_Y + targetHeight, 0]}>
        <mesh position={[0, 0.09, 0]}>
          <cylinderGeometry args={[CYLINDER_RADIUS - 0.03, CYLINDER_RADIUS - 0.03, 0.18, 64]} />
          <meshStandardMaterial color="#475569" metalness={0.85} roughness={0.22} />
        </mesh>
        <mesh position={[0, 0.04, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[CYLINDER_RADIUS - 0.02, 0.035, 16, 64]} />
          <meshStandardMaterial color="#0f172a" roughness={0.7} />
        </mesh>
        <mesh position={[0, 1.1, 0]}>
          <cylinderGeometry args={[0.13, 0.13, 2.0, 28]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.92} roughness={0.16} />
        </mesh>
        <mesh position={[0, 2.1, 0]}>
          <cylinderGeometry args={[0.58, 0.58, 0.14, 36]} />
          <meshStandardMaterial color="#1e293b" metalness={0.75} roughness={0.3} />
        </mesh>
      </group>

      {/* Partículas glossy */}
      {Array.from({ length: activeCount }).map((_, i) => (
        <mesh
          key={i}
          ref={(el) => {
            meshRefs.current[i] = el;
          }}
        >
          <sphereGeometry args={[0.088, 16, 16]} />
          <meshPhysicalMaterial
            color={particleColor}
            emissive={particleColor}
            emissiveIntensity={0.65}
            roughness={0.15}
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
