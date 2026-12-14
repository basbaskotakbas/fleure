import * as THREE from "three";
import type { FlowerId } from "@/config/pricing";
import { rand } from "@/lib/arrangement";
import { blob, fan, egg, lance, leaves, merge, narrow, ovate, place, roundTop, sheet, tube, type HeadParts, type LeafKind, type SheetOpts } from "./geometry";

/* ------------------------------------------------------------------------------------------------
 * Species. Varieties of one flower share a builder with different colours, petal counts and
 * proportions; different botanical species have their own structure. Local frame: +Y is the stem
 * axis and the head's base sits at the origin.
 * ---------------------------------------------------------------------------------------------- */

type C3 = SheetOpts["colors"];
const GOLD = Math.PI * (3 - Math.sqrt(5));
const UP = new THREE.Vector3(0, 1, 0);
const v3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

/** Orients a part built facing +Y so it faces `dir`, spun by `spin`, at `pos`. */
function at(g: THREE.BufferGeometry, pos: THREE.Vector3, dir: THREE.Vector3, spin = 0, scale = 1) {
  const m = new THREE.Matrix4().makeRotationY(spin);
  m.premultiply(new THREE.Matrix4().makeScale(scale, scale, scale));
  m.premultiply(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, dir.clone().normalize())));
  m.premultiply(new THREE.Matrix4().makeTranslation(pos.x, pos.y, pos.z));
  return g.applyMatrix4(m);
}

function sepals(seed: number, n: number, len: number, h: number, color = "#4E6B36") {
  const out: THREE.BufferGeometry[] = [];
  for (let i = 0; i < n; i++) {
    const s = sheet({
      length: len * (0.85 + rand(seed, 40 + i) * 0.3), width: len * 0.28, shape: lance, segU: 4, segV: 6,
      cup: 0.3, curl: -0.6, tipCurl: -0.8, colors: ["#3F5A2C", color, "#6C8A4D"], seed: seed + i,
    });
    out.push(place(s, (i / n) * Math.PI * 2 + rand(seed, 50 + i), 1.75 + rand(seed, 60 + i) * 0.35, 0.006, h));
  }
  return out;
}

/* ------------------------------------------ roses ------------------------------------------- */

interface RoseOpts {
  n: number;
  colors: C3;
  edge: number;
  /** Petal length scale. */
  size?: number;
  /** How far the outer petals open (1 = classic florist rose). */
  open?: number;
  cup?: number;
  ruffle?: number;
  /** Tight high centre (red-rose style) vs. open garden form. */
  high?: boolean;
}

function roseHead(seed: number, o: RoseOpts): THREE.BufferGeometry[] {
  const parts: THREE.BufferGeometry[] = [];
  const size = o.size ?? 1;
  const open = o.open ?? 1;
  for (let i = 0; i < o.n; i++) {
    const t = i / (o.n - 1);
    const r = (k: number) => rand(seed, i * 7 + k);
    const len = (o.high ? 0.03 + 0.04 * t : 0.032 + 0.042 * t) * size * (0.92 + r(1) * 0.16);
    const alpha = (o.high ? 0.1 + 1.15 * Math.pow(t, 1.7) : 0.2 + 1.3 * Math.pow(t, 1.25)) * open * (0.92 + r(2) * 0.16);
    const s = sheet({
      length: len, width: len * (o.high ? 1.05 : 1.15), shape: roundTop, segU: 10, segV: 12,
      cup: (o.cup ?? 1) * (o.high ? 1.1 - 0.55 * t : 1.3 - 0.6 * t),
      curl: o.high ? 0.45 * (1 - t) : 0.25 * (1 - t) - 0.1 * t,
      tipCurl: o.high ? -1.5 * t * t : -0.7 * t * t,
      ruffle: o.ruffle ?? (o.high ? 0.04 : 0.09), ruffleFreq: 5, colors: o.colors, edgeShade: o.edge, seed: seed + i * 13,
    });
    parts.push(place(s, i * GOLD + r(3) * 0.3, alpha, (0.002 + 0.008 * t) * size, (0.006 + 0.004 * (1 - t)) * size, (r(4) - 0.5) * 0.2));
  }
  return parts;
}

const roseGreen = (seed: number, s = 1) => merge([...sepals(seed, 5, 0.035 * s, 0.008 * s), blob(0.011 * s, "#4C6A33", 1, 1.15, 1)]);

function rose(o: RoseOpts) {
  return (seed: number): HeadParts => ({ petals: merge(roseHead(seed, o)), green: roseGreen(seed, o.size ?? 1) });
}

/** Several small roses and a bud on one branching stem. */
function sprayRose(seed: number): HeadParts {
  const petals: THREE.BufferGeometry[] = [];
  const green: THREE.BufferGeometry[] = [];
  const twigs: THREE.BufferGeometry[] = [];
  const heads = [
    { p: v3(0, 0.03, 0), s: 0.62 },
    { p: v3(0.045, 0.0, 0.012), s: 0.5 },
    { p: v3(-0.035, -0.005, 0.03), s: 0.55 },
    { p: v3(-0.01, -0.01, -0.045), s: 0.38 },
  ];
  heads.forEach((h, k) => {
    const dir = v3(h.p.x * 6, 1, h.p.z * 6).normalize();
    const o: RoseOpts = { n: k === 3 ? 7 : 15, colors: ["#B9576F", "#E996AA", "#F7C9D3"], edge: -0.1, size: h.s, open: k === 3 ? 0.4 : 0.95, high: true };
    petals.push(...roseHead(seed + k * 31, o).map((g) => at(g, h.p, dir)));
    green.push(at(roseGreen(seed + k, h.s), h.p.clone(), dir));
    twigs.push(tube([v3(0, -0.05, 0), v3(h.p.x * 0.4, h.p.y * 0.5 - 0.02, h.p.z * 0.4), h.p], 0.0018, "#4E6A38", 6, 4));
  });
  return { petals: merge(petals), green: merge([...green, ...twigs]) };
}

/* ------------------------------------------ peonies ------------------------------------------ */

function peony(inner: C3, guard: C3, stamens?: string) {
  return (seed: number): HeadParts => {
    const parts: THREE.BufferGeometry[] = [];
    const n = 48;
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1);
      const r = (k: number) => rand(seed, i * 5 + k);
      const len = (0.03 + 0.03 * t) * (0.85 + r(1) * 0.3);
      const s = sheet({
        length: len, width: len * (1.3 + r(5) * 0.3), shape: fan, segU: 7, segV: 7, cup: 1.2 + r(6) * 0.4,
        curl: 0.6 - 0.6 * t, tipCurl: -0.15, ruffle: 0.12, ruffleFreq: 5 + r(7) * 2, colors: inner, edgeShade: -0.25, seed: seed + i * 17,
      });
      parts.push(place(s, i * GOLD, 0.15 + 1.0 * Math.pow(t, 1.2), 0.004 + 0.012 * t, 0.02 * (1 - t) + 0.008, (r(2) - 0.5) * 0.2));
    }
    for (let i = 0; i < 8; i++) {
      const r = (k: number) => rand(seed, 400 + i * 5 + k);
      const len = 0.06 * (0.9 + r(1) * 0.2);
      const s = sheet({
        length: len, width: len * 1.25, shape: fan, segU: 9, segV: 8, cup: 1.4, curl: 0.35, tipCurl: -0.35,
        ruffle: 0.12, ruffleFreq: 7, colors: guard, edgeShade: -0.2, seed: seed + 700 + i,
      });
      parts.push(place(s, (i / 8) * Math.PI * 2 + r(2) * 0.4, 1.05 + r(3) * 0.35, 0.014, 0.004));
    }
    const acc: THREE.BufferGeometry[] = [];
    if (stamens)
      for (let k = 0; k < 14; k++) {
        const a = k * GOLD;
        acc.push(blob(0.0032, stamens, 1, 1.4, 1, 5).translate(Math.cos(a) * 0.009, 0.03 + rand(seed, k) * 0.006, Math.sin(a) * 0.009));
      }
    const green = merge([...sepals(seed, 5, 0.03, 0.004, "#3F5B2B"), blob(0.012, "#405D2D", 1, 0.9, 1)]);
    return { petals: merge(parts), green, ...(acc.length ? { accent: merge(acc) } : {}) };
  };
}

/* ------------------------------------------ tulips ------------------------------------------- */

function tulip(colors: C3, double = false) {
  return (seed: number): HeadParts => {
    const parts: THREE.BufferGeometry[] = [];
    const n = double ? 15 : 6;
    for (let i = 0; i < n; i++) {
      const outer = double ? i < 6 : i < 3;
      const r = (k: number) => rand(seed, i * 3 + k);
      const len = (double ? 0.05 - (i / n) * 0.012 : 0.068) * (0.95 + r(1) * 0.1);
      const s = sheet({
        length: len, width: len * (double ? 0.85 : outer ? 0.78 : 0.72), shape: double ? roundTop : egg, segU: 9, segV: 12,
        cup: double ? 1.0 : 1.25, curl: double ? 0.2 + r(2) * 0.2 : 0.42 + r(2) * 0.15, tipCurl: double ? -0.35 : -0.15,
        ruffle: double ? 0.08 : 0.015, ruffleFreq: 6, colors, edgeShade: -0.25, seed: seed + i * 19,
      });
      const phi = double ? i * GOLD : (outer ? i : i + 0.5) * ((Math.PI * 2) / 3);
      const alpha = double ? 0.15 + 0.7 * (1 - i / n) : outer ? 0.18 + r(4) * 0.1 : 0.1;
      parts.push(place(s, phi, alpha, outer ? 0.009 : 0.004, 0.002));
    }
    const accent = merge([blob(0.006, "#E7E1A6", 1, 2.6, 1)]);
    accent.translate(0, 0.02, 0);
    return { petals: merge(parts), accent };
  };
}

/* ------------------------------------------ orchids ------------------------------------------ */

function moth(seed: number, petal: C3, lip: C3, size: number, waxy = false): { petals: THREE.BufferGeometry; lip: THREE.BufferGeometry } {
  const parts: THREE.BufferGeometry[] = [];
  // three sepals (one on top), two broad petals at the sides
  for (let i = 0; i < 3; i++) {
    const s = sheet({ length: 0.032 * size, width: 0.016 * size, shape: ovate, segU: 6, segV: 7, cup: 0.25, curl: waxy ? 0.2 : -0.05, tipCurl: -0.1, colors: petal, seed: seed + i });
    parts.push(place(s, Math.PI / 2 + (i * Math.PI * 2) / 3, 1.45, 0.002, 0));
  }
  for (let i = 0; i < 2; i++) {
    const s = sheet({ length: (waxy ? 0.03 : 0.034) * size, width: (waxy ? 0.017 : 0.034) * size, shape: roundTop, segU: 8, segV: 8, cup: 0.15, curl: waxy ? 0.2 : 0, colors: petal, seed: seed + 5 + i });
    parts.push(place(s, Math.PI / 2 + (i ? 1 : -1) * 1.15, 1.42, 0.002, 0.001));
  }
  const l = sheet({ length: 0.022 * size, width: 0.016 * size, shape: fan, segU: 6, segV: 6, cup: 1.8, curl: 0.9, tipCurl: -0.6, ruffle: 0.1, colors: lip, seed: seed + 9 });
  return { petals: merge(parts), lip: merge([place(l, -Math.PI / 2, 1.2, 0.004, 0.003)]) };
}

/** An arching spray of blooms with buds at the tip. */
function orchid(petal: C3, lip: C3, cymbid = false) {
  return (seed: number): HeadParts => {
    const n = cymbid ? 6 : 5;
    const path: THREE.Vector3[] = [];
    for (let k = 0; k <= 8; k++) {
      const t = k / 8;
      path.push(v3(Math.sin(t * 1.3) * (cymbid ? 0.03 : 0.09), t * (cymbid ? 0.2 : 0.14), 0));
    }
    const curve = new THREE.CatmullRomCurve3(path);
    const petals: THREE.BufferGeometry[] = [];
    const lips: THREE.BufferGeometry[] = [];
    const green: THREE.BufferGeometry[] = [tube(path, 0.0022, "#5E6E3A", 12, 5)];
    for (let k = 0; k < n + 2; k++) {
      const t = 0.25 + (k / (n + 1)) * 0.75;
      const p = curve.getPoint(t);
      const side = k % 2 ? 1 : -1;
      if (k >= n) {
        green.push(blob(0.006 - (k - n) * 0.0015, cymbid ? "#B9C38E" : petal[1], 1, 1.4, 1, 6).translate(p.x + 0.004 * side, p.y, p.z));
        continue;
      }
      const face = v3(side * 0.35, 0.15, 1).normalize();
      const m = moth(seed + k * 11, petal, lip, (cymbid ? 0.95 : 1.15) - k * 0.06, cymbid);
      const off = v3(side * 0.008, 0, 0.006);
      petals.push(at(m.petals, p.clone().add(off), face, rand(seed, k) * 0.4));
      lips.push(at(m.lip, p.clone().add(off), face, rand(seed, k) * 0.4));
    }
    return { petals: merge(petals), accent: merge(lips), green: merge(green) };
  };
}

/* ----------------------------------------- hydrangea ----------------------------------------- */

function hydrangea(tints: string[], base: string) {
  return (seed: number): HeadParts => {
    const florets: THREE.BufferGeometry[] = [];
    const centres: THREE.BufferGeometry[] = [];
    const count = 64;
    const cap = 0.072;
    for (let k = 0; k < count; k++) {
      const t = (k + 0.5) / count;
      const polar = Math.acos(1 - t * (1 - Math.cos(1.4)));
      const az = k * GOLD;
      const nrm = v3(Math.sin(polar) * Math.cos(az), Math.cos(polar), Math.sin(polar) * Math.sin(az));
      const tint = tints[Math.floor(rand(seed, k) * tints.length)];
      const parts: THREE.BufferGeometry[] = [];
      for (let i = 0; i < 4; i++) {
        const s = sheet({ length: 0.017, width: 0.016, shape: roundTop, segU: 4, segV: 4, cup: -0.15, curl: 0.1, colors: [base, tint, tint], seed: seed + k * 4 + i });
        parts.push(place(s, (i / 4) * Math.PI * 2 + rand(seed, k + 300), 1.35, 0.001, 0));
      }
      const pos = v3(nrm.x * cap, 0.018 + nrm.y * cap * 0.85, nrm.z * cap);
      florets.push(at(merge(parts), pos, nrm, rand(seed, k + 500) * 6));
      centres.push(at(blob(0.0018, "#B8C79A", 1, 1, 1, 5), pos, nrm));
    }
    return { petals: merge(florets), accent: merge(centres), green: merge([blob(0.03, "#6F8A5A", 1, 0.6, 1, 8).translate(0, 0.012, 0)]) };
  };
}

/* ------------------------------------------- lilies ------------------------------------------ */

function lily(colors: C3, anther = "#A9481A", edge = 0) {
  return (seed: number): HeadParts => {
    const parts: THREE.BufferGeometry[] = [];
    for (let i = 0; i < 6; i++) {
      const outer = i % 2 === 0;
      const r = (k: number) => rand(seed, i * 4 + k);
      const len = 0.1 * (0.95 + r(1) * 0.1);
      const s = sheet({
        length: len, width: len * (outer ? 0.32 : 0.4), shape: lance, segU: 8, segV: 14, cup: 0.35, curl: -0.25,
        tipCurl: -2.3 - r(2) * 0.5, ruffle: outer ? 0.04 : 0.1, ruffleFreq: 12, crease: -0.35, colors, edgeShade: edge, seed: seed + i * 23,
      });
      parts.push(place(s, (i / 6) * Math.PI * 2 + r(3) * 0.1, 0.55 + r(4) * 0.1, 0.004, 0.004));
    }
    const acc: THREE.BufferGeometry[] = [];
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.5;
      const out = 0.018 + rand(seed, 90 + i) * 0.008;
      const tip = v3(Math.cos(a) * out, 0.07, Math.sin(a) * out);
      acc.push(tube([v3(0, 0.005, 0), v3(Math.cos(a) * out * 0.4, 0.04, Math.sin(a) * out * 0.4), tip], 0.0011, "#C9D6A1", 6, 4));
      const an = blob(0.0035, anther, 1, 1, 3.2, 6);
      an.rotateY(-a);
      an.translate(tip.x, tip.y + 0.003, tip.z);
      acc.push(an);
    }
    acc.push(tube([v3(0, 0.005, 0), v3(0.002, 0.045, 0), v3(0.006, 0.078, 0)], 0.0016, "#B9CB8A", 6, 4));
    acc.push(blob(0.004, "#7E9152").translate(0.006, 0.08, 0));
    return { petals: merge(parts), accent: merge(acc), green: merge([blob(0.008, "#6E8A49", 1, 1.6, 1)]) };
  };
}

/** One sculpted spathe wrapped around a golden spadix. */
function calla(seed: number): HeadParts {
  const s = sheet({
    length: 0.1, width: 0.075, shape: (v) => Math.pow(Math.sin(Math.PI * Math.pow(v, 0.75)), 0.6) * (v > 0.9 ? 1 - (v - 0.9) * 4 : 1),
    segU: 14, segV: 16, cup: 2.6, curl: 0.15, tipCurl: -1.1, colors: ["#C9D3A4", "#F7F5EE", "#FFFFFF"], seed,
  });
  const spathe = place(s, 0, 0.18, 0.006, 0);
  const spadix = tube([v3(0, 0.0, 0.004), v3(0, 0.03, 0.006), v3(0, 0.06, 0.008)], 0.0045, "#E9C64A", 8, 6);
  return { petals: merge([spathe]), accent: merge([spadix]), green: merge([tube([v3(0, -0.02, 0), v3(0, 0.005, 0)], 0.007, "#6F8A49", 3, 8)]) };
}

/* ---------------------------------- seasonal flowers ---------------------------------------- */

function ranunculus(colors: C3) {
  return (seed: number): HeadParts => {
    const parts: THREE.BufferGeometry[] = [];
    const n = 54;
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1);
      const r = (k: number) => rand(seed, i * 5 + k);
      const len = (0.016 + 0.024 * t) * (0.92 + r(1) * 0.16);
      const s = sheet({ length: len, width: len * 1.3, shape: roundTop, segU: 7, segV: 6, cup: 1.6 - 0.5 * t, curl: 0.7 - 0.4 * t, tipCurl: 0.1, colors, edgeShade: -0.1, seed: seed + i * 7 });
      parts.push(place(s, i * GOLD, 0.15 + 1.05 * Math.pow(t, 1.4), 0.002 + 0.008 * t, 0.012 * (1 - t) + 0.006));
    }
    return { petals: merge(parts), accent: merge([blob(0.006, "#8EA05A", 1, 0.7, 1, 8).translate(0, 0.022, 0)]), green: merge(sepals(seed, 5, 0.02, 0.004)) };
  };
}

function anemone(seed: number): HeadParts {
  const parts: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 7; i++) {
    const s = sheet({ length: 0.042, width: 0.04, shape: roundTop, segU: 9, segV: 8, cup: 0.5, curl: 0.25, tipCurl: -0.1, ruffle: 0.05, colors: ["#E9E4EA", "#FAF8F5", "#FFFFFF"], seed: seed + i });
    parts.push(place(s, (i / 7) * Math.PI * 2 + rand(seed, i) * 0.3, 1.2 + rand(seed, 10 + i) * 0.15, 0.004, 0.004));
  }
  const acc: THREE.BufferGeometry[] = [blob(0.009, "#15131F", 1, 0.75, 1, 10).translate(0, 0.01, 0)];
  for (let k = 0; k < 26; k++) {
    const a = k * GOLD;
    const rr = 0.011 + (k % 3) * 0.002;
    acc.push(blob(0.0016, "#24203A", 1, 1, 1, 4).translate(Math.cos(a) * rr, 0.008, Math.sin(a) * rr));
  }
  // frilly green collar a little below the head
  const collar: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 3; i++) collar.push(place(sheet({ length: 0.03, width: 0.012, shape: narrow, segU: 4, segV: 6, curl: -0.4, ruffle: 0.3, ruffleFreq: 14, colors: ["#3E5A2C", "#567640", "#6A8A50"], seed: seed + 40 + i }), (i / 3) * Math.PI * 2, 1.2, 0.004, -0.025));
  return { petals: merge(parts), accent: merge(acc), green: merge(collar) };
}

function lisianthus(seed: number): HeadParts {
  const parts: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 10; i++) {
    const outer = i < 5;
    const len = outer ? 0.04 : 0.032;
    const s = sheet({ length: len, width: len * 1.15, shape: fan, segU: 9, segV: 8, cup: outer ? 1.2 : 1.6, curl: outer ? 0.3 : 0.6, tipCurl: -0.25, ruffle: 0.16, ruffleFreq: 8, colors: ["#DDE4C9", "#F7F2F6", "#C39AD4"], edgeShade: 0, seed: seed + i * 3 });
    parts.push(place(s, (outer ? i : i + 0.5) * ((Math.PI * 2) / 5), outer ? 0.55 : 0.25, outer ? 0.008 : 0.004, 0.003));
  }
  return { petals: merge(parts), accent: merge([blob(0.004, "#E6E07A", 1, 2, 1, 6).translate(0, 0.012, 0)]), green: merge(sepals(seed, 5, 0.018, 0.002)) };
}

/** Small six-petal funnel facing +Y. */
function funnel(seed: number, colors: C3, size: number) {
  const parts: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 6; i++) {
    const s = sheet({ length: 0.026 * size, width: 0.016 * size, shape: egg, segU: 5, segV: 6, cup: 0.8, curl: -0.1, tipCurl: -0.8, colors, seed: seed + i });
    parts.push(place(s, (i / 6) * Math.PI * 2, 0.45, 0.003 * size, 0));
  }
  return merge(parts);
}

function freesia(seed: number): HeadParts {
  const path: THREE.Vector3[] = [];
  for (let k = 0; k <= 6; k++) {
    const t = k / 6;
    path.push(v3(t * 0.08, 0.03 + Math.sin(t * 1.6) * 0.025, 0));
  }
  const curve = new THREE.CatmullRomCurve3(path);
  const petals: THREE.BufferGeometry[] = [];
  const green: THREE.BufferGeometry[] = [tube([v3(0, 0, 0), ...path], 0.0022, "#5D7A3A", 10, 5)];
  for (let k = 0; k < 7; k++) {
    const t = k / 6;
    const p = curve.getPoint(Math.min(t, 1));
    if (k < 4) petals.push(at(funnel(seed + k * 7, ["#E9C356", "#F4D97A", "#FBEAB0"], 1.15 - k * 0.12), p, v3(0.15, 1, 0.25 * (k % 2 ? 1 : -1)), k));
    else green.push(blob(0.005 - (k - 4) * 0.001, "#9DAE5A", 1.8, 1, 1, 6).translate(p.x, p.y, p.z));
  }
  return { petals: merge(petals), green: merge(green) };
}

/** A spike of five-petal florets, largest at the base. */
function spike(colors: C3, height: number, florets: number, size: number, budColor: string) {
  return (seed: number): HeadParts => {
    const petals: THREE.BufferGeometry[] = [];
    const green: THREE.BufferGeometry[] = [tube([v3(0, -0.02, 0), v3(0.002, height * 0.5, 0), v3(0, height, 0)], 0.002, "#5E7A44", 8, 5)];
    for (let k = 0; k < florets; k++) {
      const t = k / florets;
      const y = 0.01 + t * height * 0.92;
      const a = k * GOLD;
      const rr = 0.008 * (1 - t * 0.6);
      const pos = v3(Math.cos(a) * rr, y, Math.sin(a) * rr);
      const s = size * (1 - t * 0.55);
      if (t > 0.78) {
        green.push(blob(0.0045 * s, budColor, 1, 1.4, 1, 5).translate(pos.x, pos.y, pos.z));
        continue;
      }
      const parts: THREE.BufferGeometry[] = [];
      for (let i = 0; i < 5; i++) parts.push(place(sheet({ length: 0.016 * s, width: 0.014 * s, shape: roundTop, segU: 4, segV: 4, cup: 0.4, colors, seed: seed + k * 5 + i }), (i / 5) * Math.PI * 2, 1.25, 0.001, 0));
      petals.push(at(merge(parts), pos, v3(Math.cos(a), 0.6, Math.sin(a)), a));
    }
    return { petals: merge(petals), green: merge(green) };
  };
}

function lavender(seed: number): HeadParts {
  const acc: THREE.BufferGeometry[] = [];
  for (let k = 0; k < 44; k++) {
    const t = k / 44;
    const a = k * GOLD;
    const whorl = Math.floor(t * 9);
    const y = 0.015 + whorl * 0.011 + (k % 4) * 0.002;
    const rr = 0.0045 * (1 - t * 0.4);
    acc.push(blob(0.0026 * (1 - t * 0.3), k % 3 ? "#7B63A8" : "#9A86C4", 1, 1.3, 1, 4).translate(Math.cos(a) * rr, y, Math.sin(a) * rr));
  }
  return { petals: merge(acc), green: merge([tube([v3(0, -0.02, 0), v3(0, 0.06, 0), v3(0.001, 0.115, 0)], 0.0013, "#7D8F64", 6, 4)]) };
}

function dahlia(colors: C3) {
  return (seed: number): HeadParts => {
    const parts: THREE.BufferGeometry[] = [];
    const n = 72;
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1);
      const len = (0.016 + 0.036 * t) * (0.95 + rand(seed, i) * 0.1);
      const s = sheet({ length: len, width: len * 0.62, shape: ovate, segU: 6, segV: 7, cup: 2.0 - t * 0.8, curl: 0.25 - 0.35 * t, tipCurl: -0.2, colors, edgeShade: 0.15, seed: seed + i * 3 });
      parts.push(place(s, i * GOLD, 0.25 + 1.25 * Math.pow(t, 0.9), 0.002 + 0.01 * t, 0.012 * (1 - t) + 0.004));
    }
    return { petals: merge(parts), green: merge(sepals(seed, 6, 0.025, 0.002)) };
  };
}

function chrysanthemum(seed: number): HeadParts {
  const parts: THREE.BufferGeometry[] = [];
  const n = 110;
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    const len = (0.018 + 0.03 * t) * (0.9 + rand(seed, i) * 0.2);
    const s = sheet({ length: len, width: len * 0.32, shape: lance, segU: 3, segV: 6, cup: 1.4, curl: 1.0 - 0.3 * t, tipCurl: 0.4, colors: ["#D9DDB4", "#F1EFE2", "#FBFAF3"], seed: seed + i * 3 });
    parts.push(place(s, i * GOLD, 0.2 + 1.2 * Math.pow(t, 1.1), 0.002 + 0.008 * t, 0.014 * (1 - t) + 0.004));
  }
  return { petals: merge(parts), green: merge(sepals(seed, 6, 0.02, 0.002)) };
}

function gerbera(seed: number): HeadParts {
  const parts: THREE.BufferGeometry[] = [];
  for (let ring = 0; ring < 2; ring++) {
    const n = ring ? 18 : 26;
    for (let i = 0; i < n; i++) {
      const len = ring ? 0.034 : 0.05;
      const s = sheet({ length: len, width: len * 0.24, shape: narrow, segU: 3, segV: 7, cup: 0.4, curl: 0.15, tipCurl: -0.15, colors: ["#D86A86", "#EE9AAE", "#F6B8C6"], seed: seed + ring * 50 + i });
      parts.push(place(s, ((i + ring * 0.5) / n) * Math.PI * 2, ring ? 1.25 : 1.42, ring ? 0.012 : 0.016, ring ? 0.004 : 0.002));
    }
  }
  const acc = [blob(0.013, "#3A2416", 1, 0.35, 1, 12).translate(0, 0.004, 0)];
  for (let k = 0; k < 30; k++) {
    const a = k * GOLD;
    acc.push(blob(0.0016, "#E9C459", 1, 1, 1, 4).translate(Math.cos(a) * 0.0125, 0.006, Math.sin(a) * 0.0125));
  }
  return { petals: merge(parts), accent: merge(acc), green: merge([blob(0.012, "#55703A", 1, 0.5, 1, 8)]) };
}

function carnation(seed: number): HeadParts {
  const parts: THREE.BufferGeometry[] = [];
  const n = 34;
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    const len = (0.018 + 0.016 * t) * (0.9 + rand(seed, i) * 0.2);
    const s = sheet({ length: len, width: len * 1.3, shape: fan, segU: 10, segV: 5, cup: 0.7, curl: 0.3 - 0.4 * t, tipCurl: -0.2, ruffle: 0.5, ruffleFreq: 22, colors: ["#E7B9C4", "#F1AFC0", "#F9DCE3"], edgeShade: -0.35, seed: seed + i * 5 });
    parts.push(place(s, i * GOLD, 0.3 + 1.0 * Math.pow(t, 1.2), 0.002 + 0.006 * t, 0.018 * (1 - t) + 0.012));
  }
  const calyx = tube([v3(0, -0.02, 0), v3(0, 0.006, 0), v3(0, 0.014, 0)], 0.0075, "#6B8A6A", 4, 10);
  return { petals: merge(parts), green: merge([calyx]) };
}

/** A branching cloud of tiny white blooms. */
function gypsophila(seed: number): HeadParts {
  const blooms: THREE.BufferGeometry[] = [];
  const twigs: THREE.BufferGeometry[] = [];
  for (let b = 0; b < 7; b++) {
    const a = b * 2.4 + rand(seed, b);
    const tip = v3(Math.cos(a) * 0.045, 0.03 + rand(seed, 20 + b) * 0.05, Math.sin(a) * 0.045);
    twigs.push(tube([v3(0, -0.02, 0), v3(tip.x * 0.3, tip.y * 0.4, tip.z * 0.3), tip], 0.0008, "#7F9566", 5, 3));
    for (let k = 0; k < 11; k++) {
      const q = v3((rand(seed, b * 40 + k) - 0.5) * 0.03, (rand(seed, b * 40 + k + 1) - 0.4) * 0.02, (rand(seed, b * 40 + k + 2) - 0.5) * 0.03).add(tip);
      blooms.push(blob(0.0026, k % 4 ? "#FBFAF5" : "#EDEFE3", 1, 0.8, 1, 5).translate(q.x, q.y, q.z));
    }
  }
  return { petals: merge(blooms), green: merge(twigs) };
}

/* ------------------------------------------ greenery ----------------------------------------- */

/** Leaves along an arching branch; everything goes to `green` (leaf material). */
function branch(seed: number, o: { len: number; leaves: number; leaf: (s: number, k: number) => THREE.BufferGeometry; opposite?: boolean; spread?: number; bend?: number }) {
  const path: THREE.Vector3[] = [];
  const bend = o.bend ?? 0.05;
  for (let k = 0; k <= 6; k++) {
    const t = k / 6;
    path.push(v3(Math.sin(t * 1.2) * bend, -0.03 + t * o.len, 0));
  }
  const curve = new THREE.CatmullRomCurve3(path);
  const parts: THREE.BufferGeometry[] = [tube(path, 0.0016, "#5C6E4C", 10, 4)];
  for (let k = 0; k < o.leaves; k++) {
    const t = 0.08 + (k / o.leaves) * 0.9;
    const p = curve.getPoint(t);
    const sides = o.opposite ? [0, Math.PI] : [k % 2 ? 0 : Math.PI];
    for (const side of sides) {
      const lf = o.leaf(seed + k * 3 + side, k);
      const sc = 1 - t * 0.45;
      const dir = v3(Math.cos(side + k * (o.opposite ? 1.57 : 0.3)), (o.spread ?? 0.8) + t * 0.6, Math.sin(side + k * (o.opposite ? 1.57 : 0.3)));
      parts.push(at(lf, p, dir, 0, sc));
    }
  }
  return { petals: merge([blob(0.0005, "#5C6E4C", 1, 1, 1, 3)]), green: merge(parts) } satisfies HeadParts;
}

const eucalyptus = (seed: number) =>
  branch(seed, { len: 0.12, leaves: 8, opposite: true, bend: 0.06, leaf: (s) => sheet({ length: 0.03, width: 0.03, shape: (v) => Math.sin(Math.PI * v) ** 0.5, segU: 6, segV: 6, cup: 0.2, curl: -0.1, colors: ["#6F857B", "#8FA39A", "#A9BAB0"], seed: s }) });
const ruscus = (seed: number) =>
  branch(seed, { len: 0.13, leaves: 9, bend: 0.07, leaf: (s) => sheet({ length: 0.042, width: 0.016, shape: lance, segU: 5, segV: 7, cup: 0.2, curl: -0.15, crease: -0.2, colors: ["#3A522A", "#4F6B3A", "#62804A"], seed: s }) });
const olive = (seed: number) =>
  branch(seed, { len: 0.12, leaves: 12, bend: 0.07, spread: 0.9, leaf: (s) => sheet({ length: 0.04, width: 0.008, shape: lance, segU: 3, segV: 6, cup: 0.2, curl: -0.1, colors: ["#6F7B66", "#94A08A", "#B4BDA8"], seed: s }) });
const fern = (seed: number) =>
  branch(seed, { len: 0.14, leaves: 16, opposite: true, bend: 0.09, spread: 0.2, leaf: (s, k) => sheet({ length: 0.035 * (1 - k / 22), width: 0.009, shape: lance, segU: 3, segV: 6, ruffle: 0.25, ruffleFreq: 16, colors: ["#335A26", "#4E7A3C", "#679450"], seed: s }) });
const fir = (seed: number) =>
  branch(seed, { len: 0.12, leaves: 34, opposite: true, bend: 0.05, spread: 0.5, leaf: (s) => sheet({ length: 0.018, width: 0.0022, shape: narrow, segU: 1, segV: 3, colors: ["#24402E", "#3F5A45", "#5A7A5E"], seed: s }) });

/* ------------------------------------------ registry ----------------------------------------- */

export const species: Record<FlowerId, { head: (seed: number) => HeadParts; leaves: LeafKind; finish: Finish }> = {
  "red-rose": { head: rose({ n: 19, colors: ["#2E040B", "#7C0F1E", "#9E1628"], edge: 0.3, high: true }), leaves: "rose", finish: "velvet" },
  "white-rose": { head: rose({ n: 26, colors: ["#E2D2AE", "#F3EDDF", "#FCFAF5"], edge: -0.15 }), leaves: "rose", finish: "silk" },
  "pink-rose": { head: rose({ n: 20, colors: ["#8C3550", "#D9768F", "#F2B6C4"], edge: -0.1, high: true }), leaves: "rose", finish: "silk" },
  "peach-rose": { head: rose({ n: 23, colors: ["#C9764E", "#F0A47E", "#F8D2B8"], edge: -0.15 }), leaves: "rose", finish: "silk" },
  "yellow-rose": { head: rose({ n: 22, colors: ["#B88A16", "#EDC54A", "#F7E39A"], edge: -0.1 }), leaves: "rose", finish: "silk" },
  "burgundy-rose": { head: rose({ n: 19, colors: ["#16020A", "#45081A", "#661228"], edge: 0.35, high: true }), leaves: "rose", finish: "velvet" },
  "garden-rose": { head: rose({ n: 44, colors: ["#D98E8E", "#F0C2BF", "#F9E3DC"], edge: -0.2, size: 1.12, open: 1.12, cup: 1.25, ruffle: 0.12 }), leaves: "rose", finish: "silk" },
  "spray-rose": { head: sprayRose, leaves: "rose", finish: "silk" },
  "pink-peony": { head: peony(["#F7D6D3", "#EE9FAA", "#F4BCC0"], ["#F2C3C3", "#E98F9D", "#F0AFB5"]), leaves: "peony", finish: "silk" },
  "white-peony": { head: peony(["#EADFC4", "#F7F2E9", "#FFFDF8"], ["#EFE8DA", "#FAF6EE", "#FFFFFF"], "#E2B84A"), leaves: "peony", finish: "silk" },
  "coral-peony": { head: peony(["#F6C3A9", "#EE8A72", "#F5A88E"], ["#EE9A82", "#E8705C", "#F29D86"], "#F2D27A"), leaves: "peony", finish: "silk" },
  tulip: { head: tulip(["#F0DCC0", "#E7899F", "#DB6584"]), leaves: "tulip", finish: "satin" },
  "white-tulip": { head: tulip(["#D9E2C2", "#F5F3EA", "#FFFFFF"]), leaves: "tulip", finish: "satin" },
  "purple-tulip": { head: tulip(["#3A1E46", "#6B3E7E", "#80508F"]), leaves: "tulip", finish: "satin" },
  "double-tulip": { head: tulip(["#F4E2D4", "#F2B4C0", "#E58AA0"], true), leaves: "tulip", finish: "satin" },
  "white-orchid": { head: orchid(["#F4F1EE", "#FBFAF7", "#FFFFFF"], ["#E9C35A", "#D96A8A", "#F3D7DE"]), leaves: "none", finish: "waxy" },
  "pink-orchid": { head: orchid(["#D9779F", "#E7A2C3", "#F1C3D8"], ["#8E1F4E", "#B4386D", "#D06A93"]), leaves: "none", finish: "waxy" },
  cymbidium: { head: orchid(["#C9CF9E", "#DCE0B9", "#E8EACB"], ["#F2EEDC", "#9E3046", "#7A2335"], true), leaves: "grass", finish: "waxy" },
  hydrangea: { head: hydrangea(["#EEF0E4", "#E3EBDC", "#E6EBF1", "#F4F1E8", "#DCE6D3"], "#D5DEC4"), leaves: "hydrangea", finish: "papery" },
  "blue-hydrangea": { head: hydrangea(["#9DB4E0", "#8AA2D8", "#B6C6EA", "#7F95CF", "#A9B9E2"], "#C5D2D0"), leaves: "hydrangea", finish: "papery" },
  "pink-hydrangea": { head: hydrangea(["#E9B2C4", "#E19BB3", "#F1C7D3", "#D98AA6", "#EDBFCC"], "#DCC9C2"), leaves: "hydrangea", finish: "papery" },
  "calla-lily": { head: calla, leaves: "none", finish: "waxy" },
  lily: { head: lily(["#BFD08F", "#F6F3E8", "#FFFFFF"]), leaves: "lily", finish: "waxy" },
  "oriental-lily": { head: lily(["#F1E3C8", "#E06A93", "#F6E3EA"], "#8A2E14", -0.45), leaves: "lily", finish: "waxy" },
  delphinium: { head: spike(["#3E58A8", "#5E7FD0", "#8EA5E2"], 0.2, 26, 1.1, "#6D86C9"), leaves: "lance", finish: "papery" },
  "white-ranunculus": { head: ranunculus(["#DDE3C3", "#F5F1E6", "#FFFDF8"]), leaves: "lance", finish: "papery" },
  "pink-ranunculus": { head: ranunculus(["#C9607A", "#F0A9B8", "#F8D3DB"]), leaves: "lance", finish: "papery" },
  anemone: { head: anemone, leaves: "none", finish: "silk" },
  lisianthus: { head: lisianthus, leaves: "lance", finish: "silk" },
  freesia: { head: freesia, leaves: "grass", finish: "satin" },
  dahlia: { head: dahlia(["#2E0612", "#6A1530", "#8E2444"]), leaves: "lance", finish: "velvet" },
  chrysanthemum: { head: chrysanthemum, leaves: "lance", finish: "papery" },
  gerbera: { head: gerbera, leaves: "none", finish: "satin" },
  carnation: { head: carnation, leaves: "grass", finish: "silk" },
  lavender: { head: lavender, leaves: "none", finish: "papery" },
  gypsophila: { head: gypsophila, leaves: "none", finish: "papery" },
  eucalyptus: { head: eucalyptus, leaves: "none", finish: "papery" },
  ruscus: { head: ruscus, leaves: "none", finish: "papery" },
  olive: { head: olive, leaves: "none", finish: "papery" },
  fern: { head: fern, leaves: "none", finish: "papery" },
  "seasonal-greenery": { head: fir, leaves: "none", finish: "papery" },
};

export type Finish = "velvet" | "silk" | "satin" | "waxy" | "papery";


/* ------------------------------------------- cache ------------------------------------------- */

export const VARIANTS = 3;

export interface FlowerGeometry extends HeadParts {
  leaves: THREE.BufferGeometry;
}

const cache = new Map<string, FlowerGeometry>();

/** Built on first use per kind and variant, then shared by every stem that uses it. */
export function flowerGeometry(kind: FlowerId, variant: number): FlowerGeometry {
  const key = `${kind}:${variant}`;
  let g = cache.get(key);
  if (!g) {
    const seed = 101 + variant * 977 + kind.length * 31;
    const sp = species[kind];
    g = { ...sp.head(seed), leaves: leaves(sp.leaves, seed) };
    cache.set(key, g);
  }
  return g;
}
