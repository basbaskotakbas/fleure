"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { limits } from "@/config/pricing";
import { arrange, BIND_Y, type Arrangement, type Placement } from "@/lib/arrangement";
import type { BouquetConfig } from "@/lib/bouquet";
import { materials } from "@/three/materials";
import { stemGeometry } from "@/three/geometry";
import { FlowerModel } from "./FlowerModel";
import { INSTANCE_FROM, InstancedFlowers } from "./InstancedFlowers";
import { Packaging } from "./Packaging";

interface Props {
  config: BouquetConfig;
  interactive: boolean;
  reducedMotion: boolean;
  selectedId?: string | null;
  onSelect?: (id: string | null) => void;
  onArrange?: (a: Arrangement) => void;
}

interface Rendered {
  placement: Placement;
  seed: number;
  exiting: boolean;
}

const LOWER = 0.3;

export function BouquetArrangement({ config, interactive, reducedMotion, selectedId, onSelect, onArrange }: Props) {
  const arrangement = useMemo(() => arrange(config.stems), [config.stems]);
  // Seeded with the first layout so every material is on stage for shader warm-up.
  const [rendered, setRendered] = useState<Rendered[]>(() =>
    arrangement.placements.map((p) => ({ placement: p, seed: config.stems.find((s) => s.id === p.id)?.seed ?? 1, exiting: false })),
  );
  const [hovered, setHovered] = useState<string | null>(null);

  useEffect(() => {
    onArrange?.(arrangement);
  }, [arrangement, onArrange]);

  // Keep removed stems on stage until their exit animation finishes.
  useEffect(() => {
    const seeds = new Map(config.stems.map((s) => [s.id, s.seed]));
    // eslint-disable-next-line react-hooks/set-state-in-effect -- derived list that must outlive removed stems
    setRendered((prev) => {
      const next: Rendered[] = arrangement.placements.map((p) => ({ placement: p, seed: seeds.get(p.id) ?? 1, exiting: false }));
      const live = new Set(next.map((r) => r.placement.id));
      for (const r of prev) if (!live.has(r.placement.id)) next.push({ ...r, exiting: true });
      return next;
    });
  }, [arrangement, config.stems]);

  const lower = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const mesh = lower.current;
    if (!mesh) return;
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const up = new THREE.Vector3(0, 1, 0);
    arrangement.placements.forEach((p, i) => {
      // Below the tie the stems cross over and gather, as in a spiral hand-tied bouquet.
      const d = new THREE.Vector3(p.stemDirection[0] * 0.3, 1, p.stemDirection[2] * 0.3).normalize();
      q.setFromUnitVectors(up, d);
      m.compose(new THREE.Vector3(0, BIND_Y, 0), q, new THREE.Vector3(0.0045, LOWER, 0.0045));
      mesh.setMatrixAt(i, m);
    });
    mesh.count = arrangement.placements.length;
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [arrangement]);

  const big = arrangement.placements.length >= INSTANCE_FROM;
  const hover = (id: string | null) => {
    setHovered(id);
    if (interactive) document.body.style.cursor = id ? "pointer" : "";
  };
  const live = useMemo(() => rendered.filter((r) => !r.exiting), [rendered]);
  const exited = (id: string) => setRendered((prev) => prev.filter((r) => !(r.exiting && r.placement.id === id)));

  return (
    <group
      onPointerMissed={interactive ? () => onSelect?.(null) : undefined}
    >
      {big && <InstancedFlowers items={live} interactive={interactive} selectedId={selectedId} onHover={hover} onSelect={(id) => onSelect?.(id)} />}
      {!big && rendered.map((r) => (
        <FlowerModel
          key={r.placement.id}
          placement={r.placement}
          seed={r.seed}
          exiting={r.exiting}
          interactive={interactive}
          hovered={hovered === r.placement.id}
          selected={selectedId === r.placement.id}
          reducedMotion={reducedMotion}
          onHover={hover}
          onSelect={(id) => onSelect?.(id)}
          onExited={exited}
        />
      ))}
      <instancedMesh ref={lower} args={[stemGeometry(), materials().stem, limits.maxStems]} frustumCulled={false} dispose={null} />
      <Packaging config={config} arrangement={arrangement} reducedMotion={reducedMotion} />
    </group>
  );
}
