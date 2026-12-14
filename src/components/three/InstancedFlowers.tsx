"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import type { Placement } from "@/lib/arrangement";
import type { FlowerId } from "@/config/pricing";
import { stemGeometry } from "@/three/geometry";
import { flowerGeometry, VARIANTS } from "@/three/species";
import { materials, petalMaterial } from "@/three/materials";
import { placementFrame, stemRadius } from "./FlowerModel";

/** From this many stems on, the bouquet draws one instanced mesh per flower part instead of a mesh per stem. */
export const INSTANCE_FROM = 60;

interface Item {
  placement: Placement;
  seed: number;
}

interface Props {
  items: Item[];
  interactive: boolean;
  selectedId?: string | null;
  onHover?: (id: string | null) => void;
  onSelect?: (id: string) => void;
}

/**
 * Large bouquets (51, 101, 151 roses): every stem is still its own flower with its own place,
 * but each kind × variant × part is drawn in one call. A 151-rose bouquet is ~15 draw calls, not ~600.
 */
export function InstancedFlowers({ items, interactive, selectedId, onHover, onSelect }: Props) {
  const groups = useMemo(() => {
    const m = new Map<string, { flower: FlowerId; variant: number; items: Item[] }>();
    for (const it of items) {
      const variant = it.seed % VARIANTS;
      const key = `${it.placement.flower}:${variant}`;
      if (!m.has(key)) m.set(key, { flower: it.placement.flower, variant, items: [] });
      m.get(key)!.items.push(it);
    }
    return [...m.entries()];
  }, [items]);

  return (
    <group>
      {groups.map(([key, g]) => (
        <Kind key={key} {...g} interactive={interactive} selectedId={selectedId} onHover={onHover} onSelect={onSelect} />
      ))}
      <Stems items={items} />
    </group>
  );
}

const tmp = { m: new THREE.Matrix4(), head: new THREE.Matrix4(), s: new THREE.Vector3(), q: new THREE.Quaternion() };

function Kind({ flower, variant, items, interactive, selectedId, onHover, onSelect }: { flower: FlowerId; variant: number; items: Item[] } & Omit<Props, "items">) {
  const geo = flowerGeometry(flower, variant);
  const mats = materials();
  const refs = useRef<(THREE.InstancedMesh | null)[]>([]);
  const parts: [THREE.BufferGeometry | undefined, THREE.Material, boolean][] = [
    [geo.petals, petalMaterial(flower), true],
    [geo.accent, mats.accent, true],
    [geo.green, mats.green, true],
    [geo.leaves, mats.leaf, false],
  ];

  useLayoutEffect(() => {
    items.forEach((it, i) => {
      const { pos, qStem, qHead } = placementFrame(it.placement);
      const sc = it.placement.scale * (it.placement.id === selectedId ? 1.1 : 1);
      tmp.m.compose(pos, qStem, tmp.s.setScalar(sc));
      tmp.head.copy(tmp.m).multiply(new THREE.Matrix4().makeRotationFromQuaternion(qHead));
      parts.forEach(([g, , isHead], k) => {
        const mesh = refs.current[k];
        if (!g || !mesh) return;
        mesh.setMatrixAt(i, isHead ? tmp.head : tmp.m);
      });
    });
    for (const mesh of refs.current) {
      if (!mesh) continue;
      mesh.count = items.length;
      mesh.instanceMatrix.needsUpdate = true;
      mesh.computeBoundingSphere();
    }
    // parts is derived from flower/variant, already in the deps through geo
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items, selectedId, geo]);

  return (
    <>
      {parts.map(([g, mat], k) =>
        g ? (
          <instancedMesh
            key={k}
            ref={(el) => {
              refs.current[k] = el;
            }}
            args={[g, mat, items.length]}
            castShadow
            receiveShadow={k === 0}
            dispose={null}
            raycast={k === 0 && interactive ? undefined : () => null}
            onPointerMove={
              k === 0 && interactive
                ? (e) => {
                    e.stopPropagation();
                    if (e.instanceId != null) onHover?.(items[e.instanceId].placement.id);
                  }
                : undefined
            }
            onPointerOut={k === 0 && interactive ? () => onHover?.(null) : undefined}
            onClick={
              k === 0 && interactive
                ? (e) => {
                    e.stopPropagation();
                    if (e.instanceId != null) onSelect?.(items[e.instanceId].placement.id);
                  }
                : undefined
            }
          />
        ) : null,
      )}
    </>
  );
}

function Stems({ items }: { items: Item[] }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    items.forEach((it, i) => {
      const p = it.placement;
      const { pos, qStem } = placementFrame(p);
      const r = stemRadius(p.flower);
      tmp.m.compose(pos, qStem, tmp.s.set(r, p.stemLength, r));
      mesh.setMatrixAt(i, tmp.m);
    });
    mesh.count = items.length;
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [items]);
  return <instancedMesh ref={ref} args={[stemGeometry(), materials().stem, items.length]} raycast={() => null} dispose={null} />;
}
