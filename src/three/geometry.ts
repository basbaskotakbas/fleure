import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import type { FlowerId } from "@/config/pricing";
import { rand } from "@/lib/arrangement";

/* ------------------------------------------------------------------------------------------------
 * Procedural botany. Every bloom is built from bent, cupped, ruffled sheets (petals, sepals,
 * leaves) whose colour runs base → tip through vertex colours, then merged so each flower part
 * is one draw call. Local frame: +Y is the stem axis, the head's base sits at the origin.
 * ---------------------------------------------------------------------------------------------- */

type Shape = (v: number) => number;

interface SheetOpts {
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

function sheet(o: SheetOpts): THREE.BufferGeometry {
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
function place(g: THREE.BufferGeometry, phi: number, alpha: number, r0: number, h: number, roll = 0) {
  const m = new THREE.Matrix4().makeRotationZ(roll);
  m.premultiply(m4.makeRotationX(-alpha));
  m.premultiply(m4.makeTranslation(0, 0, -r0));
  m.premultiply(m4.makeRotationY(phi));
  m.premultiply(m4.makeTranslation(0, h, 0));
  g.applyMatrix4(m);
  return g;
}

function tube(points: THREE.Vector3[], radius: number, color: THREE.ColorRepresentation, segs = 8, radial = 5) {
  const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), segs, radius, radial, false);
  return paint(g, color);
}

function paint(g: THREE.BufferGeometry, color: THREE.ColorRepresentation) {
  const c = new THREE.Color(color);
  const n = g.getAttribute("position").count;
  const arr = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) arr.set([c.r, c.g, c.b], i * 3);
  g.setAttribute("color", new THREE.BufferAttribute(arr, 3));
  g.deleteAttribute("uv");
  return g.index ? g : g;
}

function blob(radius: number, color: THREE.ColorRepresentation, sx = 1, sy = 1, sz = 1, segs = 10) {
  const g = new THREE.SphereGeometry(radius, segs, Math.max(6, segs - 2));
  g.scale(sx, sy, sz);
  return paint(g, color);
}

function merge(parts: THREE.BufferGeometry[]): THREE.BufferGeometry {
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

const roundTop: Shape = (v) => Math.pow(Math.max(0, 1 - Math.pow(2 * Math.pow(v, 0.85) - 1, 4)), 0.5) * (0.35 + 0.65 * Math.min(1, v * 3));
const fan: Shape = (v) => Math.pow(Math.sin(Math.PI * (0.12 + 0.86 * v)), 0.35) * (0.3 + 0.7 * Math.min(1, v * 2.2));
const egg: Shape = (v) => Math.pow(Math.sin(Math.PI * Math.pow(v, 0.9)), 0.75) * (v > 0.85 ? 1 - (v - 0.85) * 2.2 : 1);
const lance: Shape = (v) => Math.pow(Math.sin(Math.PI * Math.pow(v, 0.7)), 1.1);
const ovate: Shape = (v) => Math.pow(Math.sin(Math.PI * Math.pow(v, 0.8)), 0.8);
const narrow: Shape = (v) => Math.pow(Math.sin(Math.PI * v), 0.9) * (1 - v * 0.3);

/* ----------------------------------------- flowers ------------------------------------------ */

export interface HeadParts {
  petals: THREE.BufferGeometry;
  /** Stamens, centres: a second material. */
  accent?: THREE.BufferGeometry;
  /** Sepals, receptacle. */
  green?: THREE.BufferGeometry;
}

const GOLD = Math.PI * (3 - Math.sqrt(5));

function sepals(seed: number, n: number, len: number, h: number, color = "#4E6B36") {
  const out: THREE.BufferGeometry[] = [];
  for (let i = 0; i < n; i++) {
    const s = sheet({
      length: len * (0.85 + rand(seed, 40 + i) * 0.3),
      width: len * 0.28,
      shape: lance,
      segU: 4,
      segV: 6,
      cup: 0.3,
      curl: -0.6,
      tipCurl: -0.8,
      colors: ["#3F5A2C", color, "#6C8A4D"],
      seed: seed + i,
    });
    out.push(place(s, (i / n) * Math.PI * 2 + rand(seed, 50 + i), 1.75 + rand(seed, 60 + i) * 0.35, 0.006, h));
  }
  return out;
}

function rose(seed: number, kind: "red" | "white"): HeadParts {
  const red = kind === "red";
  const n = red ? 19 : 26;
  const parts: THREE.BufferGeometry[] = [];
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    const r = (k: number) => rand(seed, i * 7 + k);
    const len = (red ? 0.03 + 0.04 * t : 0.032 + 0.042 * t) * (0.92 + r(1) * 0.16);
    const alpha = red
      ? (0.1 + 1.15 * Math.pow(t, 1.7)) * (0.92 + r(2) * 0.16)
      : (0.2 + 1.3 * Math.pow(t, 1.25)) * (0.92 + r(2) * 0.16);
    const s = sheet({
      length: len,
      width: len * (red ? 1.05 : 1.15),
      shape: roundTop,
      segU: 10,
      segV: 12,
      cup: red ? 1.1 - 0.55 * t : 1.3 - 0.6 * t,
      curl: red ? 0.45 * (1 - t) : 0.25 * (1 - t) - 0.1 * t,
      tipCurl: red ? -1.5 * t * t : -0.7 * t * t,
      ruffle: red ? 0.04 : 0.09,
      ruffleFreq: 5,
      colors: red ? ["#2E040B", "#7C0F1E", "#9E1628"] : ["#E2D2AE", "#F3EDDF", "#FCFAF5"],
      edgeShade: red ? 0.3 : -0.15,
      seed: seed + i * 13,
    });
    const phi = i * GOLD + r(3) * 0.3;
    parts.push(place(s, phi, alpha, 0.002 + 0.008 * t, 0.006 + 0.004 * (1 - t), (r(4) - 0.5) * 0.2));
  }
  const green = merge([...sepals(seed, 5, 0.035, 0.008), blob(0.011, "#4C6A33", 1, 1.15, 1)]);
  return { petals: merge(parts), green };
}

function peony(seed: number): HeadParts {
  const parts: THREE.BufferGeometry[] = [];
  const inner = 48;
  for (let i = 0; i < inner; i++) {
    const t = i / (inner - 1);
    const r = (k: number) => rand(seed, i * 5 + k);
    const len = (0.03 + 0.03 * t) * (0.85 + r(1) * 0.3);
    const s = sheet({
      length: len,
      width: len * (1.1 + r(5) * 0.3),
      shape: fan,
      segU: 7,
      segV: 7,
      cup: 1.0 + r(6) * 0.5,
      curl: 0.5 - 0.6 * t,
      tipCurl: -0.2,
      ruffle: 0.28,
      ruffleFreq: 9 + r(7) * 4,
      colors: ["#F7D6D3", "#EE9FAA", "#F4BCC0"],
      edgeShade: -0.25,
      seed: seed + i * 17,
    });
    parts.push(place(s, i * GOLD, 0.15 + 1.0 * Math.pow(t, 1.2), 0.004 + 0.012 * t, 0.02 * (1 - t) + 0.008, (r(2) - 0.5) * 0.5));
  }
  for (let i = 0; i < 8; i++) {
    const r = (k: number) => rand(seed, 400 + i * 5 + k);
    const len = 0.06 * (0.9 + r(1) * 0.2);
    const s = sheet({
      length: len,
      width: len * 1.25,
      shape: fan,
      segU: 9,
      segV: 8,
      cup: 1.4,
      curl: 0.35,
      tipCurl: -0.35,
      ruffle: 0.12,
      ruffleFreq: 7,
      colors: ["#F2C3C3", "#E98F9D", "#F0AFB5"],
      edgeShade: -0.2,
      seed: seed + 700 + i,
    });
    parts.push(place(s, (i / 8) * Math.PI * 2 + r(2) * 0.4, 1.05 + r(3) * 0.35, 0.014, 0.004));
  }
  const green = merge([...sepals(seed, 5, 0.03, 0.004, "#3F5B2B"), blob(0.012, "#405D2D", 1, 0.9, 1)]);
  return { petals: merge(parts), green };
}

function tulip(seed: number): HeadParts {
  const parts: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 6; i++) {
    const outer = i < 3;
    const r = (k: number) => rand(seed, i * 3 + k);
    const len = 0.068 * (0.95 + r(1) * 0.1);
    const s = sheet({
      length: len,
      width: len * (outer ? 0.78 : 0.72),
      shape: egg,
      segU: 9,
      segV: 12,
      cup: 1.25,
      curl: 0.42 + r(2) * 0.15,
      tipCurl: -0.15,
      ruffle: 0.015,
      colors: ["#F0DCC0", "#E7899F", "#DB6584"],
      edgeShade: -0.25,
      seed: seed + i * 19,
    });
    const phi = (outer ? i : i + 0.5) * ((Math.PI * 2) / 3);
    parts.push(place(s, phi, outer ? 0.18 + r(4) * 0.1 : 0.1, outer ? 0.009 : 0.004, 0.002));
  }
  const accent = merge([blob(0.006, "#E7E1A6", 1, 2.6, 1)]);
  accent.translate(0, 0.02, 0);
  return { petals: merge(parts), accent };
}

function lily(seed: number): HeadParts {
  const parts: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 6; i++) {
    const outer = i % 2 === 0;
    const r = (k: number) => rand(seed, i * 4 + k);
    const len = 0.1 * (0.95 + r(1) * 0.1);
    const s = sheet({
      length: len,
      width: len * (outer ? 0.32 : 0.4),
      shape: lance,
      segU: 8,
      segV: 14,
      cup: 0.35,
      curl: -0.25,
      tipCurl: -2.3 - r(2) * 0.5,
      ruffle: outer ? 0.04 : 0.1,
      ruffleFreq: 12,
      crease: -0.35,
      colors: ["#BFD08F", "#F6F3E8", "#FFFFFF"],
      seed: seed + i * 23,
    });
    parts.push(place(s, (i / 6) * Math.PI * 2 + r(3) * 0.1, 0.55 + r(4) * 0.1, 0.004, 0.004));
  }
  // six stamens and a pistil
  const acc: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.5;
    const out = 0.018 + rand(seed, 90 + i) * 0.008;
    const tip = new THREE.Vector3(Math.cos(a) * out, 0.07, Math.sin(a) * out);
    acc.push(tube([new THREE.Vector3(0, 0.005, 0), new THREE.Vector3(Math.cos(a) * out * 0.4, 0.04, Math.sin(a) * out * 0.4), tip], 0.0011, "#C9D6A1", 6, 4));
    const anther = blob(0.0035, "#A9481A", 1, 1, 3.2, 6);
    anther.rotateY(-a);
    anther.translate(tip.x, tip.y + 0.003, tip.z);
    acc.push(anther);
  }
  acc.push(tube([new THREE.Vector3(0, 0.005, 0), new THREE.Vector3(0.002, 0.045, 0), new THREE.Vector3(0.006, 0.078, 0)], 0.0016, "#B9CB8A", 6, 4));
  acc.push(blob(0.004, "#7E9152").translate(0.006, 0.08, 0));
  return { petals: merge(parts), accent: merge(acc), green: merge([blob(0.008, "#6E8A49", 1, 1.6, 1)]) };
}

function hydrangea(seed: number): HeadParts {
  const florets: THREE.BufferGeometry[] = [];
  const centres: THREE.BufferGeometry[] = [];
  const count = 64;
  const cap = 0.072;
  const centre = new THREE.Vector3(0, 0.018, 0);
  const tints = ["#EEF0E4", "#E3EBDC", "#E6EBF1", "#F4F1E8", "#DCE6D3"];
  for (let k = 0; k < count; k++) {
    // Fibonacci points on a spherical cap (0..80° from the top)
    const t = (k + 0.5) / count;
    const polar = Math.acos(1 - t * (1 - Math.cos(1.4)));
    const az = k * GOLD;
    const nrm = new THREE.Vector3(Math.sin(polar) * Math.cos(az), Math.cos(polar), Math.sin(polar) * Math.sin(az));
    const tint = tints[Math.floor(rand(seed, k) * tints.length)];
    const parts: THREE.BufferGeometry[] = [];
    for (let i = 0; i < 4; i++) {
      const s = sheet({
        length: 0.017,
        width: 0.016,
        shape: roundTop,
        segU: 4,
        segV: 4,
        cup: -0.15,
        curl: 0.1,
        colors: ["#D5DEC4", tint, tint],
        seed: seed + k * 4 + i,
      });
      parts.push(place(s, (i / 4) * Math.PI * 2 + rand(seed, k + 300), 1.35, 0.001, 0));
    }
    const floret = merge(parts);
    q.setFromUnitVectors(UP, nrm);
    e.set(0, rand(seed, k + 500) * 6, 0);
    const m = new THREE.Matrix4().makeRotationFromEuler(e);
    m.premultiply(new THREE.Matrix4().makeRotationFromQuaternion(q));
    m.premultiply(new THREE.Matrix4().makeTranslation(centre.x + nrm.x * cap, centre.y + nrm.y * cap * 0.85, centre.z + nrm.z * cap));
    floret.applyMatrix4(m);
    florets.push(floret);
    centres.push(blob(0.0018, "#B8C79A", 1, 1, 1, 5).applyMatrix4(m));
  }
  return { petals: merge(florets), accent: merge(centres), green: merge([blob(0.03, "#6F8A5A", 1, 0.6, 1, 8).translate(0, 0.012, 0)]) };
}

/* ------------------------------------------ leaves ------------------------------------------ */

function leaf(seed: number, len: number, w: number, shape: Shape, colors: SheetOpts["colors"], ruffle = 0.03, freq = 30) {
  return sheet({ length: len, width: w, shape, segU: 6, segV: 10, cup: 0.25, curl: -0.5, tipCurl: -0.4, crease: -0.3, ruffle, ruffleFreq: freq, colors, seed });
}

/** Leaves along the stem, in the stem frame (head base at origin, stem down −Y). */
function leaves(kind: FlowerId, seed: number): THREE.BufferGeometry {
  const out: THREE.BufferGeometry[] = [];
  const roseGreen: SheetOpts["colors"] = ["#2F4A24", "#3E5E2E", "#4C6E37"];
  const add = (g: THREE.BufferGeometry, phi: number, alpha: number, y: number) => out.push(place(g, phi, alpha, 0.004, y));
  switch (kind) {
    case "red-rose":
    case "white-rose": {
      for (let k = 0; k < 2; k++) {
        const y = -0.1 - k * 0.09 - rand(seed, k) * 0.03;
        const phi = rand(seed, 10 + k) * 6.28;
        add(leaf(seed + k, 0.05, 0.03, ovate, roseGreen, 0.05, 34), phi, 0.95, y);
        add(leaf(seed + k + 7, 0.036, 0.022, ovate, roseGreen, 0.05, 34), phi + 0.55, 1.3, y - 0.018);
        add(leaf(seed + k + 9, 0.036, 0.022, ovate, roseGreen, 0.05, 34), phi - 0.55, 1.3, y - 0.018);
      }
      break;
    }
    case "pink-peony":
      for (let k = 0; k < 3; k++) add(leaf(seed + k, 0.075, 0.024, narrow, ["#2C4722", "#3B5A2C", "#4A6B37"], 0.01), rand(seed, k) * 6.28, 1.0, -0.08 - k * 0.012);
      break;
    case "tulip":
      add(leaf(seed, 0.16, 0.045, narrow, ["#5C7A5A", "#6F8C6A", "#86A07D"], 0.02, 8), rand(seed, 2) * 6.28, 0.35, -0.24);
      break;
    case "hydrangea":
      add(leaf(seed, 0.09, 0.055, ovate, ["#32502A", "#45683A", "#56794A"], 0.04, 40), rand(seed, 3) * 6.28, 1.15, -0.05);
      add(leaf(seed + 1, 0.085, 0.05, ovate, ["#32502A", "#45683A", "#56794A"], 0.04, 40), rand(seed, 3) * 6.28 + Math.PI, 1.15, -0.05);
      break;
    case "lily":
      for (let k = 0; k < 5; k++) add(leaf(seed + k, 0.06, 0.013, lance, ["#3C5A2C", "#4D6E39", "#5E7F47"], 0.005), k * 2.4, 0.75, -0.06 - k * 0.035);
      break;
  }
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

/* ------------------------------------------- cache ------------------------------------------ */

export const VARIANTS = 3;

export interface FlowerGeometry extends HeadParts {
  leaves: THREE.BufferGeometry;
}

const cache = new Map<string, FlowerGeometry>();

/** Built once per kind and variant, shared by every stem that uses it. */
export function flowerGeometry(kind: FlowerId, variant: number): FlowerGeometry {
  const key = `${kind}:${variant}`;
  let g = cache.get(key);
  if (!g) {
    const seed = 101 + variant * 977 + kind.length * 31;
    const head =
      kind === "red-rose" ? rose(seed, "red")
      : kind === "white-rose" ? rose(seed, "white")
      : kind === "pink-peony" ? peony(seed)
      : kind === "tulip" ? tulip(seed)
      : kind === "lily" ? lily(seed)
      : hydrangea(seed);
    g = { ...head, leaves: leaves(kind, seed) };
    cache.set(key, g);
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
