"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { ribbonColors, type PackagingId } from "@/config/pricing";
import { BIND_Y, type Arrangement } from "@/lib/arrangement";
import type { BouquetConfig } from "@/lib/bouquet";
import { materials } from "@/three/materials";
import { buildWrap, wrapRadius, type WrapShape } from "@/three/wrap";
import { collarGeometry } from "@/three/geometry";

/** Wraps are built once at a reference size, then scaled to the bouquet. */
const CANON: WrapShape = { rTop: 0.3, topY: 0, bindY: BIND_Y };
const BOTTOM = BIND_Y - 0.26;
export const FLOOR_Y = BOTTOM - 0.07;
const wrapCache = new Map<PackagingId, ReturnType<typeof buildWrap>>();
const wrapFor = (p: PackagingId) => {
  let w = wrapCache.get(p);
  if (!w) {
    w = buildWrap(CANON, p === "signature" ? "#C5AA7A" : null);
    wrapCache.set(p, w);
  }
  return w;
};

function bowGeometry() {
  const parts: THREE.BufferGeometry[] = [];
  for (const side of [-1, 1]) {
    const loop = new THREE.TorusGeometry(0.03, 0.006, 6, 20);
    loop.scale(1, 0.62, 0.35);
    loop.rotateZ(side * 0.35);
    loop.translate(side * 0.028, 0.004, 0);
    parts.push(loop);
    const tail = new THREE.PlaneGeometry(0.014, 0.08, 1, 6);
    const pos = tail.getAttribute("position");
    for (let i = 0; i < pos.count; i++) pos.setZ(i, Math.sin((pos.getY(i) + 0.04) * 20) * 0.004);
    tail.translate(0, -0.04, 0);
    tail.rotateZ(side * 0.3);
    tail.translate(side * 0.008, -0.004, 0.002);
    parts.push(tail);
  }
  parts.push(new THREE.SphereGeometry(0.009, 10, 8).scale(1, 0.8, 0.6));
  return parts;
}

interface Props {
  config: BouquetConfig;
  arrangement: Arrangement;
  reducedMotion: boolean;
}

export function Packaging({ config, arrangement, reducedMotion }: Props) {
  const mats = materials();
  const wrap = wrapFor(config.packaging);
  const ribbonMat = useMemo(() => mats.ribbon.clone(), [mats]);
  const bow = useMemo(() => bowGeometry(), []);
  const band = useMemo(() => new THREE.CylinderGeometry(1, 1, 0.024, 48, 1, true), []);
  useEffect(
    () => () => {
      ribbonMat.dispose();
      band.dispose();
      bow.forEach((g) => g.dispose());
    },
    [ribbonMat, band, bow],
  );

  const wrapGroup = useRef<THREE.Group>(null);
  const ribbon = useRef<THREE.Group>(null);
  const bandMesh = useRef<THREE.Mesh>(null);
  const collar = useRef<THREE.Group>(null);
  const live = useRef({ sx: 0.6, sy: 0.8 });
  const ribbonColor = useMemo(() => new THREE.Color(ribbonColors[config.ribbon.color].hex), [config.ribbon.color]);

  // Target size: the rim sits just under the outer ring of blooms.
  const target = useMemo(() => {
    const { placements, radius } = arrangement;
    const rim = placements.filter((p) => Math.hypot(p.position[0], p.position[2]) > radius * 0.55);
    const rimY = rim.length ? Math.min(...rim.map((p) => p.position[1])) : arrangement.topY - 0.1;
    const top = Math.min(rimY - 0.025, arrangement.topY - 0.08);
    return { sx: Math.max(0.42, (radius * 0.64 + 0.03) / CANON.rTop), sy: Math.max(0.4, (top - BOTTOM) / (CANON.topY - BOTTOM)), r: radius };
  }, [arrangement]);

  useFrame((_, dt) => {
    const k = reducedMotion ? 1 : 1 - Math.exp(-dt * 4);
    const l = live.current;
    l.sx += (target.sx - l.sx) * k;
    l.sy += (target.sy - l.sy) * k;
    if (wrapGroup.current) {
      wrapGroup.current.scale.set(l.sx, l.sy, l.sx);
      wrapGroup.current.position.y = BOTTOM * (1 - l.sy);
    }
    if (collar.current) collar.current.position.y = BOTTOM * (1 - l.sy) - 0.025;
    const tieLocal = BIND_Y + 0.015;
    const y = tieLocal * l.sy + BOTTOM * (1 - l.sy);
    const r = wrapRadius(CANON, tieLocal) * l.sx * 1.04 + 0.004;
    if (bandMesh.current) bandMesh.current.scale.set(r, 1, r);
    if (ribbon.current) {
      ribbon.current.position.y = y;
      ribbon.current.children[1]?.position.set(0, 0, r + 0.004);
    }
    ribbonMat.color.lerp(ribbonColor, k);
  });

  return (
    <group>
      <group ref={wrapGroup} dispose={null}>
        <mesh geometry={wrap.inner} material={mats.wraps[config.packaging].inner} castShadow receiveShadow />
        <mesh geometry={wrap.outer} material={mats.wraps[config.packaging].outer} castShadow receiveShadow />
      </group>
      <group ref={collar} dispose={null}>
        <mesh geometry={collarGeometry(CANON.rTop * target.sx * 0.9)} material={mats.leaf} castShadow receiveShadow />
      </group>
      <group ref={ribbon} visible={config.ribbon.enabled} dispose={null}>
        <mesh ref={bandMesh} geometry={band} material={ribbonMat} />
        <group>
          {bow.map((g, i) => (
            <mesh key={i} geometry={g} material={ribbonMat} castShadow />
          ))}
        </group>
      </group>
      {config.giftBox && (
        <group position={[0, FLOOR_Y, 0]}>
          <mesh position={[0, 0.08, 0]} material={mats.box} castShadow receiveShadow>
            <cylinderGeometry args={[0.17, 0.17, 0.16, 48, 1, true]} />
          </mesh>
          <mesh position={[0, 0.0015, 0]} rotation-x={-Math.PI / 2} material={mats.box}>
            <circleGeometry args={[0.17, 48]} />
          </mesh>
          <mesh position={[0, 0.145, 0]} material={mats.boxBand}>
            <cylinderGeometry args={[0.1715, 0.1715, 0.012, 48, 1, true]} />
          </mesh>
        </group>
      )}
    </group>
  );
}
