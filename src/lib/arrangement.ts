import type { FlowerId } from "@/config/pricing";
import type { Stem } from "./bouquet";

export type Vec3 = [number, number, number];

export interface Placement {
  id: string;
  flower: FlowerId;
  /** Flower head centre. */
  position: Vec3;
  /** Unit vector along the stem, binding point to head. */
  stemDirection: Vec3;
  /** Unit vector the bloom faces; leans a little further out than the stem. */
  direction: Vec3;
  /** Twist around the stem, radians. */
  twist: number;
  scale: number;
  /** Distance from head to the binding point. */
  stemLength: number;
}

export interface Arrangement {
  placements: Placement[];
  radius: number;
  topY: number;
  bindY: number;
}

/** Head radius per kind, in scene units (about metres). */
export const headRadius: Record<FlowerId, number> = {
  "red-rose": 0.062,
  "white-rose": 0.07,
  "pink-peony": 0.085,
  tulip: 0.05,
  hydrangea: 0.1,
  lily: 0.085,
};

/** Kinds sit at slightly different heights in a hand-tied bouquet. */
const heightOffset: Record<FlowerId, number> = {
  "red-rose": 0.01,
  "white-rose": 0,
  "pink-peony": 0,
  tulip: 0.045,
  hydrangea: -0.025,
  lily: 0.03,
};

export const BIND_Y = -0.3;
const TOP_Y = 0.12;
const GOLDEN = Math.PI * (3 - Math.sqrt(5));

/** Deterministic 0..1 noise from a seed. */
export const rand = (seed: number, salt = 0) => {
  const x = Math.sin(seed * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
};

const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const len = (a: Vec3) => Math.hypot(a[0], a[1], a[2]);
const norm = (a: Vec3): Vec3 => {
  const l = len(a) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};

/**
 * Lays stems out on a dome: golden-angle spiral spaced by each head's area,
 * a few relaxation passes to stop heads intersecting, then small per-stem variation.
 * Large blooms go to the centre, smaller ones to the rim.
 */
export function arrange(stems: Stem[]): Arrangement {
  const n = stems.length;
  if (!n) return { placements: [], radius: 0.12, topY: TOP_Y, bindY: BIND_Y };

  const order = [...stems].sort((a, b) => headRadius[b.flower] - headRadius[a.flower] || rand(a.seed) - rand(b.seed));

  // Spiral on the flat disc, each ring sized by cumulative head area.
  const pts: { x: number; z: number; r: number; stem: Stem }[] = [];
  let area = 0;
  order.forEach((stem, i) => {
    const hr = headRadius[stem.flower];
    const a = Math.PI * hr * hr;
    const rr = Math.sqrt((area + a / 2) / Math.PI) * 1.18;
    area += a;
    const theta = i * GOLDEN + rand(stem.seed, 1) * 0.25;
    pts.push({ x: Math.cos(theta) * rr, z: Math.sin(theta) * rr, r: hr, stem });
  });

  // Relaxation: push overlapping heads apart (in plan view).
  for (let it = 0; it < 24; it++) {
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        const p = pts[i];
        const q = pts[j];
        const dx = q.x - p.x;
        const dz = q.z - p.z;
        const d = Math.hypot(dx, dz) || 1e-4;
        const min = (p.r + q.r) * 0.92;
        if (d < min) {
          const push = (min - d) / 2;
          const ux = dx / d;
          const uz = dz / d;
          p.x -= ux * push;
          p.z -= uz * push;
          q.x += ux * push;
          q.z += uz * push;
        }
      }
    }
  }

  let radius = 0;
  for (const p of pts) radius = Math.max(radius, Math.hypot(p.x, p.z) + p.r);
  radius = Math.max(radius, 0.12);

  // Project onto a dome; the sphere grows with the bouquet so it stays gently rounded.
  const sphere = Math.max(0.3, radius * 1.05);
  const bind: Vec3 = [0, BIND_Y, 0];
  const placements: Placement[] = pts.map((p) => {
    const r2 = p.x * p.x + p.z * p.z;
    const drop = sphere - Math.sqrt(Math.max(sphere * sphere - r2, 0));
    const y = TOP_Y - drop + heightOffset[p.stem.flower] + (rand(p.stem.seed, 2) - 0.5) * 0.03;
    const position: Vec3 = [p.x, y, p.z];
    const dir = norm(sub(position, bind));
    // Heads lean outward a little more than their stems, as in a spiral-tied bouquet.
    const outward = norm([p.x, 0.0001, p.z]);
    const lean = Math.min(Math.sqrt(r2) / sphere, 0.9) * 0.55;
    const direction = norm([dir[0] + outward[0] * lean, dir[1], dir[2] + outward[2] * lean]);
    return {
      id: p.stem.id,
      flower: p.stem.flower,
      position,
      stemDirection: dir,
      direction,
      twist: rand(p.stem.seed, 3) * Math.PI * 2,
      scale: 0.92 + rand(p.stem.seed, 4) * 0.16,
      stemLength: len(sub(position, bind)),
    };
  });

  const topY = Math.max(...placements.map((p) => p.position[1]));
  return { placements, radius, topY, bindY: BIND_Y };
}
