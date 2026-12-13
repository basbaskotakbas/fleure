import * as THREE from "three";
import type { FlowerId, PackagingId } from "@/config/pricing";

/**
 * Shared materials: created once, never disposed (they outlive any one bouquet).
 * They are deliberately limited to a few feature sets so the GPU compiles only a handful of
 * shader programs (each program can take a second or more to compile on Windows/ANGLE).
 *   A: physical + sheen + vertex colours + double-sided  (all petals)
 *   B: standard + vertex colours + double-sided          (leaves, sepals, paper wraps)
 *   C: standard + vertex colours                         (stamens, centres)
 *   D: standard, double-sided                            (stem, ribbon, box)
 */
let cache: ReturnType<typeof build> | null = null;

const petal = (roughness: number, sheen: number, sheenColor: string, sheenRoughness = 0.45) =>
  new THREE.MeshPhysicalMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness, sheen, sheenColor: new THREE.Color(sheenColor), sheenRoughness });

const leafy = (opts: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, ...opts });
const plain = (opts: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, ...opts });

function build() {
  const petals: Record<FlowerId, THREE.MeshPhysicalMaterial> = {
    "red-rose": petal(0.72, 1, "#ff5a6e", 0.35), // velvet
    "white-rose": petal(0.65, 0.8, "#ffffff", 0.5),
    "pink-peony": petal(0.6, 0.9, "#ffe4ea", 0.4), // silk
    tulip: petal(0.42, 0.45, "#ffd9e0", 0.6), // satin
    hydrangea: petal(0.85, 0.3, "#ffffff", 0.7), // papery
    lily: petal(0.36, 0.35, "#ffffff", 0.6), // waxy
  };
  const accent = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7 });
  const green = leafy({ roughness: 0.6 });
  const leaf = leafy({ roughness: 0.45 });
  const stem = plain({ color: "#4E6A38", roughness: 0.55 });
  const wraps: Record<PackagingId, { outer: THREE.MeshStandardMaterial; inner: THREE.MeshStandardMaterial }> = {
    classic: { outer: leafy({ color: "#B68E67", roughness: 0.95 }), inner: leafy({ color: "#E9DCC6", roughness: 0.95 }) },
    matte: { outer: leafy({ color: "#D5BDB7", roughness: 0.88 }), inner: leafy({ color: "#F1E6E1", roughness: 0.9 }) },
    signature: { outer: leafy({ color: "#F3EDE2", roughness: 0.7 }), inner: leafy({ color: "#E9DFCB", roughness: 0.75 }) },
  };
  const ribbon = plain({ color: "#C5AA7A", roughness: 0.35, metalness: 0.15 });
  const box = plain({ color: "#F1EBE0", roughness: 0.6 });
  const boxBand = plain({ color: "#C5AA7A", roughness: 0.3, metalness: 0.6 });
  return { petals, accent, green, leaf, stem, wraps, ribbon, box, boxBand };
}

export const materials = () => (cache ??= build());
