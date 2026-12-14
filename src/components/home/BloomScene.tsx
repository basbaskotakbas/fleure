"use client";

import { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";
import type { MotionValue } from "motion/react";
import { rand } from "@/lib/arrangement";
import { blob, merge, roundTop, sheet } from "@/three/geometry";

const GOLD = Math.PI * (3 - Math.sqrt(5));
const N = 30;

interface Petal {
  geo: THREE.BufferGeometry;
  phi: number;
  r0: number;
  h: number;
  roll: number;
  closed: number;
  open: number;
  /** When in the scroll this petal starts to open (outer petals first). */
  delay: number;
}

function petals(): Petal[] {
  const out: Petal[] = [];
  for (let i = 0; i < N; i++) {
    const t = i / (N - 1);
    const r = (k: number) => rand(4242, i * 7 + k);
    const len = (0.032 + 0.044 * t) * (0.92 + r(1) * 0.16);
    out.push({
      geo: sheet({
        length: len, width: len * 1.12, shape: roundTop, segU: 12, segV: 14,
        cup: 1.25 - 0.55 * t, curl: 0.3 * (1 - t) - 0.08 * t, tipCurl: -0.9 * t * t,
        ruffle: 0.06, ruffleFreq: 5, colors: ["#4A0612", "#8E1424", "#B42235"], edgeShade: 0.25, seed: 900 + i * 13,
      }),
      phi: i * GOLD + r(3) * 0.3,
      r0: 0.002 + 0.008 * t,
      h: 0.006 + 0.004 * (1 - t),
      roll: (r(4) - 0.5) * 0.2,
      closed: 0.04 + 0.22 * Math.pow(t, 1.4),
      open: (0.2 + 1.35 * Math.pow(t, 1.2)) * (0.92 + r(2) * 0.16),
      delay: (1 - t) * 0.45,
    });
  }
  return out;
}

const ease = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.pow(1 - x, 3));

function Rose({ progress, still }: { progress: MotionValue<number>; still: boolean }) {
  const list = useMemo(() => petals(), []);
  const hinges = useRef<(THREE.Group | null)[]>([]);
  const whole = useRef<THREE.Group>(null);
  const material = useMemo(
    () => new THREE.MeshPhysicalMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.7, sheen: 1, sheenColor: new THREE.Color("#ff5a6e"), sheenRoughness: 0.35 }),
    [],
  );
  const sepals = useMemo(() => merge([blob(0.011, "#3E5A2A", 1, 1.15, 1)]), []);

  useFrame((state) => {
    const p = still ? 1 : progress.get();
    list.forEach((pt, i) => {
      const h = hinges.current[i];
      if (!h) return;
      const k = ease((p - pt.delay) / 0.55);
      h.rotation.x = -(pt.closed + (pt.open - pt.closed) * k);
    });
    if (whole.current) {
      whole.current.rotation.y = still ? 0.4 : state.clock.elapsedTime * 0.05 + p * 0.8;
      whole.current.rotation.x = 0.55 - p * 0.25;
    }
  });

  return (
    <group ref={whole} scale={5}>
      {list.map((pt, i) => (
        <group key={i} position={[0, pt.h, 0]} rotation-y={pt.phi}>
          <group position={[0, 0, -pt.r0]}>
            <group
              ref={(el) => {
                hinges.current[i] = el;
              }}
            >
              <mesh geometry={pt.geo} material={material} rotation-z={pt.roll} castShadow />
            </group>
          </group>
        </group>
      ))}
      <mesh geometry={sepals} position={[0, -0.004, 0]}>
        <meshStandardMaterial vertexColors roughness={0.6} />
      </mesh>
    </group>
  );
}

/** One red rose that opens, petal by petal, as the section scrolls. `progress` runs 0 to 1. */
export default function BloomScene({ progress, still }: { progress: MotionValue<number>; still: boolean }) {
  return (
    <Canvas dpr={[1, 1.75]} camera={{ fov: 30, position: [0, 0.55, 1.9], near: 0.05, far: 20 }} gl={{ antialias: true, alpha: true }} onCreated={({ gl, camera }) => {
      gl.toneMapping = THREE.ACESFilmicToneMapping;
      camera.lookAt(0, 0.08, 0);
    }}>
      <ambientLight intensity={0.25} />
      <directionalLight position={[1.5, 2.5, 1.5]} intensity={2.4} color="#FFE6CC" />
      <directionalLight position={[-2, 1, -2]} intensity={2.2} color="#8FA6FF" />
      <Environment resolution={32} frames={1}>
        <Lightformer form="rect" intensity={1.6} position={[0, 3, 1]} scale={[3, 2, 1]} rotation-x={Math.PI / 2} />
        <Lightformer form="ring" intensity={0.8} position={[-2, 0.5, -2]} scale={1.5} />
      </Environment>
      <Rose progress={progress} still={still} />
    </Canvas>
  );
}
