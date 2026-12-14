import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { rand } from "@/lib/arrangement";

/* ------------------------------------------------------------------------------------------------
 * Procedural botany. Every bloom is built from bent, cupped, ruffled sheets (petals, sepals,
 * leaves) whose colour runs base → tip through vertex colours, then merged so each flower part
 * is one draw call. Local frame: +Y is the stem axis, the head's base sits at the origin.
 * ---------------------------------------------------------------------------------------------- */

export type Shape = (v: number) => number;

export interface SheetOpts {
  length: number;
  width: number;
  shape: Shape;
  segU?: number;
  segV?: number;
  /** Cross curvature: edges toward +Z (inward) when positive. */
  cup?: number;
  /** Bend along the length, radians over the whole sheet (+ inward). */
  curl?: number;
  /** Extra bend concentrated at the tip (negative = rolls outward). */
  tipCurl?: number;
  ruffle?: number;
  ruffleFreq?: number;
  /** Midrib groove depth (negative = valley along the centre line). */
  crease?: number;
  colors: [THREE.ColorRepresentation, THREE.ColorRepresentation, THREE.ColorRepresentation];
  /** Darken (or lighten when negative) toward the edges. */
  edgeShade?: number;
  seed: number;
}

const tmpA = new THREE.Color();
const tmpB = new THREE.Color();

export function sheet(o: SheetOpts): THREE.BufferGeometry {
  const segU = o.segU ?? 8;
  const segV = o.segV ?? 10;
  const cols = o.colors.map((c) => new THREE.Color(c));
  const pos: number[] = [];
  const col: number[] = [];
  const idx: number[] = [];
  const ds = o.length / segV;
  let sy = 0;
  let sz = 0;
  const phase = rand(o.seed, 9) * 6.28;
  for (let j = 0; j <= segV; j++) {
    const v = j / segV;
    const a = (o.curl ?? 0) * v + (o.tipCurl ?? 0) * v * v * v;
    if (j > 0) {
      sy += Math.cos(a) * ds;
      sz += Math.sin(a) * ds;
    }
    const ny = -Math.sin(a);
    const nz = Math.cos(a);
    const half = (o.width / 2) * Math.max(o.shape(v), 0);
    for (let i = 0; i <= segU; i++) {
      const u = (i / segU) * 2 - 1;
      const au = Math.abs(u);
      let off = (o.cup ?? 0) * u * u * half;
      off += (o.ruffle ?? 0) * Math.sin(u * (o.ruffleFreq ?? 6) + v * 5 + phase) * Math.pow(au, 1.5) * half * (0.3 + v);
      off += (o.crease ?? 0) * (1 - Math.min(au * 2.5, 1)) * half;
      pos.push(u * half, sy + ny * off, sz + nz * off);
      // base → mid → tip colour, shaded at the edges
      if (v < 0.5) tmpA.copy(cols[0]).lerp(cols[1], v / 0.5);
      else tmpA.copy(cols[1]).lerp(cols[2], (v - 0.5) / 0.5);
      const shade = (o.edgeShade ?? 0) * Math.pow(au, 3);
      if (shade > 0) tmpA.lerp(tmpB.setRGB(0, 0, 0), shade);
      else if (shade < 0) tmpA.lerp(tmpB.setRGB(1, 1, 1), -shade);
      col.push(tmpA.r, tmpA.g, tmpA.b);
    }
  }
  const row = segU + 1;
  for (let j = 0; j < segV; j++)
    for (let i = 0; i < segU; i++) {
      const a = j * row + i;
      idx.push(a, a + 1, a + row, a + 1, a + row + 1, a + row);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

const m4 = new THREE.Matrix4();
const q = new THREE.Quaternion();
const e = new THREE.Euler();
const UP = new THREE.Vector3(0, 1, 0);

/** Place a sheet around the axis: azimuth phi, tilt alpha from vertical, base radius r0, height h. */
export function place(g: THREE.BufferGeometry, phi: number, alpha: number, r0: number, h: number, roll = 0) {
  const m = new THREE.Matrix4().makeRotationZ(roll);
  m.premultiply(m4.makeRotationX(-alpha));
  m.premultiply(m4.makeTranslation(0, 0, -r0));
  m.premultiply(m4.makeRotationY(phi));
  m.premultiply(m4.makeTranslation(0, h, 0));
  g.applyMatrix4(m);
  return g;
}

export function tube(points: THREE.Vector3[], radius: number, color: THREE.ColorRepresentation, segs = 8, radial = 5) {
  const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), segs, radius, radial, false);
  return paint(g, color);
}

export function paint(g: THREE.BufferGeometry, color: THREE.ColorRepresentation) {
  const c = new THREE.Color(color);
  const n = g.getAttribute("position").count;
  const arr = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) arr.set([c.r, c.g, c.b], i * 3);
  g.setAttribute("color", new THREE.BufferAttribute(arr, 3));
  g.deleteAttribute("uv");
  return g.index ? g : g;
}

export function blob(radius: number, color: THREE.ColorRepresentation, sx = 1, sy = 1, sz = 1, segs = 10) {
  const g = new THREE.SphereGeometry(radius, segs, Math.max(6, segs - 2));
  g.scale(sx, sy, sz);
  return paint(g, color);
}

export function merge(parts: THREE.BufferGeometry[]): THREE.BufferGeometry {
  const clean = parts.map((p) => {
    const g = p.index ? p : p; // all builders produce indexed geometry
    for (const k of Object.keys(g.attributes)) if (!["position", "normal", "color"].includes(k)) g.deleteAttribute(k);
    if (!g.getAttribute("normal")) g.computeVertexNormals();
    return g;
  });
  const out = mergeGeometries(clean, false)!;
  clean.forEach((g) => g.dispose());
  out.computeBoundingSphere();
  return out;
}

/* ----------------------------------------- shapes ------------------------------------------- */

export const roundTop: Shape = (v) => Math.pow(Math.max(0, 1 - Math.pow(2 * Math.pow(v, 0.85) - 1, 4)), 0.5) * (0.35 + 0.65 * Math.min(1, v * 3));
export const fan: Shape = (v) => Math.pow(Math.sin(Math.PI * (0.12 + 0.86 * v)), 0.35) * (0.3 + 0.7 * Math.min(1, v * 2.2));
export const egg: Shape = (v) => Math.pow(Math.sin(Math.PI * Math.pow(v, 0.9)), 0.75) * (v > 0.85 ? 1 - (v - 0.85) * 2.2 : 1);
export const lance: Shape = (v) => Math.pow(Math.sin(Math.PI * Math.pow(v, 0.7)), 1.1);
export const ovate: Shape = (v) => Math.pow(Math.sin(Math.PI * Math.pow(v, 0.8)), 0.8);
export const narrow: Shape = (v) => Math.pow(Math.sin(Math.PI * v), 0.9) * (1 - v * 0.3);

export interface HeadParts {
  petals: THREE.BufferGeometry;
  /** Stamens, centres, lips: a second material. */
  accent?: THREE.BufferGeometry;
  /** Sepals, receptacle, twigs and foliage. */
  green?: THREE.BufferGeometry;
}

export type LeafKind = "rose" | "peony" | "tulip" | "hydrangea" | "lily" | "lance" | "grass" | "none";

/* ------------------------------------------ leaves ------------------------------------------ */

function leaf(seed: number, len: number, w: number, shape: Shape, colors: SheetOpts["colors"], ruffle = 0.03, freq = 30) {
  return sheet({ length: len, width: w, shape, segU: 6, segV: 10, cup: 0.25, curl: -0.5, tipCurl: -0.4, crease: -0.3, ruffle, ruffleFreq: freq, colors, seed });
}

/** Leaves along the stem, in the stem frame (head base at origin, stem down −Y). */
export function leaves(kind: LeafKind, seed: number): THREE.BufferGeometry {
  const out: THREE.BufferGeometry[] = [];
  const roseGreen: SheetOpts["colors"] = ["#2F4A24", "#3E5E2E", "#4C6E37"];
  const add = (g: THREE.BufferGeometry, phi: number, alpha: number, y: number) => out.push(place(g, phi, alpha, 0.004, y));
  switch (kind) {
    case "rose": {
      for (let k = 0; k < 2; k++) {
        const y = -0.1 - k * 0.09 - rand(seed, k) * 0.03;
        const phi = rand(seed, 10 + k) * 6.28;
        add(leaf(seed + k, 0.05, 0.03, ovate, roseGreen, 0.05, 34), phi, 0.95, y);
        add(leaf(seed + k + 7, 0.036, 0.022, ovate, roseGreen, 0.05, 34), phi + 0.55, 1.3, y - 0.018);
        add(leaf(seed + k + 9, 0.036, 0.022, ovate, roseGreen, 0.05, 34), phi - 0.55, 1.3, y - 0.018);
      }
      break;
    }
    case "peony":
      for (let k = 0; k < 3; k++) add(leaf(seed + k, 0.075, 0.024, narrow, ["#2C4722", "#3B5A2C", "#4A6B37"], 0.01), rand(seed, k) * 6.28, 1.0, -0.08 - k * 0.012);
      break;
    case "tulip":
    case "grass":
      add(leaf(seed, 0.16, 0.045, narrow, ["#5C7A5A", "#6F8C6A", "#86A07D"], 0.02, 8), rand(seed, 2) * 6.28, 0.35, -0.24);
      break;
    case "hydrangea":
      add(leaf(seed, 0.09, 0.055, ovate, ["#32502A", "#45683A", "#56794A"], 0.04, 40), rand(seed, 3) * 6.28, 1.15, -0.05);
      add(leaf(seed + 1, 0.085, 0.05, ovate, ["#32502A", "#45683A", "#56794A"], 0.04, 40), rand(seed, 3) * 6.28 + Math.PI, 1.15, -0.05);
      break;
    case "lance":
      for (let k = 0; k < 2; k++) add(leaf(seed + k, 0.05, 0.014, lance, ["#3C5A2C", "#4D6E39", "#5E7F47"], 0.01), rand(seed, k) * 6.28, 0.9, -0.08 - k * 0.06);
      break;
    case "lily":
      for (let k = 0; k < 5; k++) add(leaf(seed + k, 0.06, 0.013, lance, ["#3C5A2C", "#4D6E39", "#5E7F47"], 0.005), k * 2.4, 0.75, -0.06 - k * 0.035);
      break;
    case "none":
      break;
  }
  if (!out.length) out.push(blob(0.0004, "#4E6A38", 1, 1, 1, 3).translate(0, -0.05, 0));
  return merge(out);
}

/** A florist's collar of dusty eucalyptus-like leaves around the bouquet's rim (y = 0). */
const collarCache = new Map<number, THREE.BufferGeometry>();
export function collarGeometry(radius: number): THREE.BufferGeometry {
  const key = Math.round(radius * 50) / 50;
  let g = collarCache.get(key);
  if (!g) {
    const out: THREE.BufferGeometry[] = [];
    const n = Math.max(7, Math.round((Math.PI * 2 * key) / 0.075));
    const tones: SheetOpts["colors"][] = [
      ["#4F6249", "#6E8466", "#8FA184"],
      ["#3F5539", "#5B7253", "#7A8F6F"],
    ];
    for (let row = 0; row < 2; row++)
      for (let i = 0; i < n; i++) {
        const s = 900 + row * 100 + i;
        const len = (row ? 0.075 : 0.095) * (0.75 + rand(s, 1) * 0.5);
        const lf = sheet({
          length: len,
          width: len * (0.45 + rand(s, 4) * 0.2),
          shape: ovate,
          segU: 6,
          segV: 9,
          cup: 0.35,
          curl: -0.1 - rand(s, 5) * 0.2,
          tipCurl: -0.25,
          crease: -0.25,
          ruffle: 0.015,
          ruffleFreq: 5,
          colors: tones[(row + i) % 2],
          seed: s,
        });
        const phi = ((i + row * 0.5 + (rand(s, 2) - 0.5) * 0.6) / n) * Math.PI * 2;
        out.push(place(lf, phi, (row ? 0.1 : 0.22) + rand(s, 3) * 0.2, key * (row ? 0.3 : 0.45), -0.05 - rand(s, 6) * 0.02, (rand(s, 7) - 0.5) * 0.5));
      }
    g = merge(out);
    collarCache.set(key, g);
  }
  return g;
}

/** Unit stem: top at the origin, 1 unit long down −Y. Scaled per stem. */
export const stemGeometry = (() => {
  let g: THREE.CylinderGeometry | null = null;
  return () => {
    if (!g) {
      g = new THREE.CylinderGeometry(1, 1.15, 1, 6, 1, true);
      g.translate(0, -0.5, 0);
    }
    return g;
  };
})();
