"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { Placement } from "@/lib/arrangement";
import { headRadius, rand } from "@/lib/arrangement";
import { flowerGeometry, stemGeometry, VARIANTS } from "@/three/geometry";
import { materials } from "@/three/materials";

const UP = new THREE.Vector3(0, 1, 0);
const noRaycast = () => null;
const stemRadius = { "red-rose": 0.0042, "white-rose": 0.0042, "pink-peony": 0.0048, tulip: 0.0062, hydrangea: 0.0058, lily: 0.005 } as const;

interface Props {
  placement: Placement;
  seed: number;
  exiting: boolean;
  interactive: boolean;
  hovered: boolean;
  selected: boolean;
  reducedMotion: boolean;
  onHover?: (id: string | null) => void;
  onSelect?: (id: string) => void;
  onExited?: (id: string) => void;
}

export function FlowerModel({ placement, seed, exiting, interactive, hovered, selected, reducedMotion, onHover, onSelect, onExited }: Props) {
  const group = useRef<THREE.Group>(null);
  const head = useRef<THREE.Group>(null);
  const stem = useRef<THREE.Mesh>(null);
  const geo = flowerGeometry(placement.flower, seed % VARIANTS);
  const mats = materials();
  const anim = useRef({ born: -1, exitAt: -1, done: false, scale: 0 });

  const targets = useMemo(() => {
    const pos = new THREE.Vector3(...placement.position);
    const stemDir = new THREE.Vector3(...placement.stemDirection);
    const qStem = new THREE.Quaternion().setFromUnitVectors(UP, stemDir);
    const qFace = new THREE.Quaternion().setFromUnitVectors(UP, new THREE.Vector3(...placement.direction));
    const qHead = qStem.clone().invert().multiply(qFace).multiply(new THREE.Quaternion().setFromAxisAngle(UP, placement.twist));
    return { pos, qStem, qHead };
  }, [placement]);

  // First frame: start above the bouquet, tiny, then fly into place.
  useEffect(() => {
    const g = group.current;
    if (!g) return;
    if (reducedMotion) {
      g.position.copy(targets.pos);
      anim.current.scale = 1;
    } else g.position.copy(targets.pos).add(new THREE.Vector3(0, 0.35, 0.12));
    g.quaternion.copy(targets.qStem);
    head.current?.quaternion.copy(targets.qHead);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const sway = useRef(new THREE.Quaternion());
  const euler = useRef(new THREE.Euler());

  useFrame((state, dt) => {
    const g = group.current;
    if (!g) return;
    const a = anim.current;
    const t = state.clock.elapsedTime;
    if (a.born < 0) a.born = t;
    const k = 1 - Math.exp(-Math.min(dt, 0.05) * (reducedMotion ? 60 : 5.5));
    g.position.lerp(targets.pos, k);
    g.quaternion.slerp(targets.qStem, k);
    if (head.current) {
      head.current.quaternion.slerp(targets.qHead, k);
      if (!reducedMotion) {
        const s = rand(seed, 77) * 10;
        euler.current.set(Math.sin(t * 0.7 + s) * 0.03, 0, Math.cos(t * 0.53 + s) * 0.03);
        sway.current.setFromEuler(euler.current);
        head.current.quaternion.multiply(sway.current);
      }
    }
    // grow in, shrink out
    const target = exiting ? 0 : placement.scale * (selected ? 1.08 : hovered ? 1.05 : 1);
    if (exiting && a.exitAt < 0) a.exitAt = t;
    if (!exiting) a.exitAt = -1;
    if (reducedMotion) a.scale = target;
    else a.scale += (target - a.scale) * (1 - Math.exp(-dt * (exiting ? 9 : 6)));
    g.scale.setScalar(Math.max(a.scale, 0.0001));
    if (stem.current) {
      const r = stemRadius[placement.flower];
      stem.current.scale.set(r, placement.stemLength / Math.max(a.scale, 0.3), r);
    }
    if (exiting && !a.done && (a.scale < 0.02 || t - a.exitAt > 1)) {
      a.done = true;
      onExited?.(placement.id);
    }
  });

  const proxyR = headRadius[placement.flower] * 0.9;

  return (
    <group ref={group} dispose={null}>
      <group ref={head}>
        <mesh geometry={geo.petals} material={mats.petals[placement.flower]} castShadow receiveShadow raycast={noRaycast} />
        {geo.accent && <mesh geometry={geo.accent} material={mats.accent} raycast={noRaycast} />}
        {geo.green && <mesh geometry={geo.green} material={mats.green} raycast={noRaycast} />}
        {interactive && !exiting && (
          <mesh
            position={[0, 0.025, 0]}
            onPointerOver={(e) => {
              e.stopPropagation();
              onHover?.(placement.id);
            }}
            onPointerOut={() => onHover?.(null)}
            onClick={(e) => {
              e.stopPropagation();
              onSelect?.(placement.id);
            }}
          >
            <sphereGeometry args={[proxyR, 10, 8]} />
            <meshBasicMaterial visible={false} />
          </mesh>
        )}
      </group>
      <mesh geometry={geo.leaves} material={mats.leaf} castShadow raycast={noRaycast} />
      <mesh ref={stem} geometry={stemGeometry()} material={mats.stem} raycast={noRaycast} />
    </group>
  );
}
