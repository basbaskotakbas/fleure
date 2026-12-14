import type { FlowerId } from "@/config/pricing";
import { flowers, type Role } from "@/data/flowers";
import { sizes, type SizeId, type Stem } from "./bouquet";

export type Vec3 = [number, number, number];

export interface Placement {
  id: string;
  flower: FlowerId;
  role: Role;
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

export const headRadius = (f: FlowerId) => flowers[f].head;

export const BIND_Y = -0.3;

/** Radius of the wrap's mouth for a bouquet of this radius: a little wider for big bouquets, which spread their wrap. */
export const wrapMouth = (radius: number) => {
  const t = Math.min(1, Math.max(0, (radius - 0.22) / 0.33));
  return radius * (0.66 + 0.3 * t * t * (3 - 2 * t)) + 0.03;
};
const TOP_Y = 0.12;
const MIN_RIM_Y = -0.02;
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

/** How much of its head a role claims when heads are spaced (fillers and spikes tuck in between). */
const footprint: Record<Role, number> = { focal: 1, secondary: 0.95, line: 0.6, filler: 0.55, greenery: 0.6 };

/**
 * A florist's hand-tied dome.
 *  1. Blooms are ordered so each variety is spread evenly from centre to rim (no colour clumps),
 *     with larger heads drawn a little toward the centre and a touch of noise for natural asymmetry.
 *  2. They are laid on a golden-angle spiral spaced by each head's area, then relaxed so heads
 *     do not intersect. Fillers and spikes claim less room so they tuck between the blooms.
 *  3. The plan is projected onto a dome; spikes rise above it, fillers sit just below the heads.
 *  4. Greenery rings the rim as a collar and leans out; any surplus is woven between the heads.
 */
export function arrange(stems: Stem[]): Arrangement {
  if (!stems.length) return { placements: [], radius: 0.12, topY: TOP_Y, bindY: BIND_Y };

  const greens = stems.filter((s) => flowers[s.flower].role === "greenery");
  const mass = stems.filter((s) => flowers[s.flower].role !== "greenery");

  // Rough rim estimate to decide how much greenery fits in the collar.
  const massArea = mass.reduce((a, s) => a + Math.PI * (headRadius(s.flower) * footprint[flowers[s.flower].role]) ** 2, 0);
  const rimEstimate = Math.max(0.1, Math.sqrt(massArea / Math.PI) * 1.18);
  const collarRoom = Math.max(4, Math.round((Math.PI * 2 * rimEstimate) / 0.07));
  const collar = greens.slice(0, collarRoom);
  const woven = greens.slice(collarRoom);
  const inner = [...mass, ...woven];

  // 1. Even spread of each variety, larger heads nudged toward the centre.
  const byKind = new Map<FlowerId, Stem[]>();
  for (const s of inner) byKind.set(s.flower, [...(byKind.get(s.flower) ?? []), s]);
  const mean = inner.reduce((a, s) => a + headRadius(s.flower), 0) / Math.max(inner.length, 1);
  const keyed = inner.map((s) => {
    const group = byKind.get(s.flower)!;
    const rank = group.indexOf(s);
    const spread = (rank + 0.5) / group.length;
    const role = flowers[s.flower].role;
    const bias = -(headRadius(s.flower) - mean) * 5 + (role === "filler" || role === "greenery" ? 0.08 : 0);
    return { s, key: spread + bias + (rand(s.seed, 7) - 0.5) * 0.12 };
  });
  keyed.sort((a, b) => a.key - b.key);

  // 2. Spiral spaced by area, then relaxation.
  const pts: { x: number; z: number; r: number; stem: Stem; role: Role; collar?: boolean }[] = [];
  let area = 0;
  keyed.forEach(({ s }, i) => {
    const role = flowers[s.flower].role;
    const hr = headRadius(s.flower) * footprint[role];
    const a = Math.PI * hr * hr;
    const rr = Math.sqrt((area + a / 2) / Math.PI) * 1.08;
    area += a;
    const theta = i * GOLDEN + rand(s.seed, 1) * 0.25;
    pts.push({ x: Math.cos(theta) * rr, z: Math.sin(theta) * rr, r: hr, stem: s, role });
  });
  const n = pts.length;
  for (let it = 0; it < 24; it++) {
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        const p = pts[i];
        const q = pts[j];
        const dx = q.x - p.x;
        const dz = q.z - p.z;
        const min = (p.r + q.r) * 0.88;
        if (Math.abs(dx) > min || Math.abs(dz) > min) continue;
        const d = Math.hypot(dx, dz) || 1e-4;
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

  let radius = 0.12;
  for (const p of pts) radius = Math.max(radius, Math.hypot(p.x, p.z) + p.r);
  const massRadius = radius;

  // 4. Greenery collar at the rim.
  collar.forEach((s, i) => {
    const theta = (i / collar.length) * Math.PI * 2 + (rand(s.seed, 5) - 0.5) * 0.4;
    // Inside the wrap's mouth (the wrap opens to about 0.64 of the bloom radius), so leaves rise out of it.
    const rr = (n ? wrapMouth(radius) : 0.1) * (0.82 + rand(s.seed, 6) * 0.12);
    pts.push({ x: Math.cos(theta) * rr, z: Math.sin(theta) * rr, r: headRadius(s.flower) * 0.6, stem: s, role: "greenery", collar: true });
  });

  // 3. Dome projection; the sphere grows with the bouquet so it stays gently rounded.
  const sphere = Math.max(0.42, radius * 1.15);
  const bind: Vec3 = [0, BIND_Y, 0];
  const placements: Placement[] = pts.map((p) => {
    const info = flowers[p.stem.flower];
    const r2 = p.x * p.x + p.z * p.z;
    // The collar sits at the height of the outer blooms, just under them, not down the dome's side.
    const r2Dome = p.collar ? Math.min(r2, (massRadius * 0.82) ** 2) : r2;
    const drop = sphere - Math.sqrt(Math.max(sphere * sphere - Math.min(r2Dome, sphere * sphere * 0.96), 0));
    const y = TOP_Y - drop + info.lift + (p.collar ? -0.01 : 0) + (rand(p.stem.seed, 2) - 0.5) * 0.03;
    const position: Vec3 = [p.x, y, p.z];
    const dir = norm(sub(position, bind));
    // Heads lean outward a little more than their stems, as in a spiral-tied bouquet; greenery leans most.
    const outward = norm([p.x, 0.0001, p.z]);
    const lean = Math.min(Math.sqrt(r2) / sphere, 0.9) * (p.collar ? 1.1 : p.role === "greenery" ? 0.5 : p.role === "line" ? 0.3 : 0.55);
    const direction = norm([dir[0] + outward[0] * lean, dir[1], dir[2] + outward[2] * lean]);
    return {
      id: p.stem.id,
      flower: p.stem.flower,
      role: p.role,
      position,
      stemDirection: dir,
      direction,
      twist: rand(p.stem.seed, 3) * Math.PI * 2,
      scale: 0.92 + rand(p.stem.seed, 4) * 0.16,
      stemLength: len(sub(position, bind)),
    };
  });

  // Big domes hang lower at the rim: lift the whole head so the rim stays above the tie and the wrap keeps its cone.
  const rimYs = placements.filter((p) => p.role !== "greenery" && Math.hypot(p.position[0], p.position[2]) > radius * 0.5).map((p) => p.position[1]);
  // Large bouquets stand taller as well as wider, so their wrap stays a cone rather than a saucer.
  const minRim = MIN_RIM_Y + Math.max(0, radius - 0.25) * 0.9;
  const lift = rimYs.length ? Math.max(0, minRim - Math.min(...rimYs)) : 0;
  if (lift > 0)
    for (const p of placements) {
      p.position[1] += lift;
      const d = sub(p.position, bind);
      p.stemDirection = norm(d);
      p.stemLength = len(d);
    }

  const topY = Math.max(...placements.map((p) => p.position[1]));
  return { placements, radius, topY, bindY: BIND_Y };
}

/** Scene units to real centimetres: the modelled heads are drawn about 1.8× life size for legibility. */
const CM_PER_UNIT = 55;

/** The bouquet's size class from its real width, which depends on how many stems, which kinds and their proportions. */
export function bouquetSize(a: Arrangement): { id: SizeId; name: string; widthCm: number } {
  const widthCm = Math.round((a.radius * 2 * CM_PER_UNIT) / 5) * 5;
  const id: SizeId = widthCm < 28 ? "petite" : widthCm < 40 ? "classic" : widthCm < 55 ? "grand" : widthCm < 75 ? "luxury" : "signature";
  return { id, name: sizes[id].name, widthCm };
}
