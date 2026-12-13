import * as THREE from "three";
import { rand } from "@/lib/arrangement";

export interface WrapShape {
  rTop: number;
  topY: number;
  bindY: number;
}

const BOTTOM_DROP = 0.26;

/** Radius of the paper cone at height y (narrowest at the tie). */
export function wrapRadius(s: WrapShape, y: number) {
  const yb = s.bindY - BOTTOM_DROP;
  if (y <= s.bindY) return THREE.MathUtils.lerp(0.075, 0.046, (y - yb) / (s.bindY - yb));
  const t = THREE.MathUtils.clamp((y - s.bindY) / (s.topY - s.bindY), 0, 1);
  return 0.046 + (s.rTop - 0.046) * Math.pow(t, 1.1);
}

function sheetAround(s: WrapShape, phi0: number, span: number, grow: number, lift: number, seed: number, edge: THREE.Color | null) {
  const segU = 30;
  const segV = 18;
  const pos: number[] = [];
  const col: number[] = [];
  const idx: number[] = [];
  const yb = s.bindY - BOTTOM_DROP;
  for (let j = 0; j <= segV; j++) {
    const v = j / segV;
    for (let i = 0; i <= segU; i++) {
      const u = i / segU;
      const a = phi0 + u * span;
      const peak = (1 - Math.pow(2 * u - 1, 2)) * 0.06;
      const yTop = s.topY + lift + peak + 0.015 * Math.sin(u * 9 + seed);
      const y = yb + v * (yTop - yb);
      const fold = Math.sin(a * 7 + seed) * 0.007 * v + Math.sin(a * 17 + seed * 2) * 0.002 * v;
      const r = wrapRadius(s, Math.min(y, s.topY)) * grow + fold + Math.max(0, y - s.topY) * 0.35;
      pos.push(Math.cos(a) * r, y, Math.sin(a) * r);
      const shade = 0.9 + rand(seed + i, j) * 0.1;
      if (edge && v > 0.955) col.push(edge.r, edge.g, edge.b);
      else col.push(shade, shade, shade);
    }
  }
  const row = segU + 1;
  for (let j = 0; j < segV; j++)
    for (let i = 0; i < segU; i++) {
      const k = j * row + i;
      idx.push(k, k + row, k + 1, k + 1, k + row, k + row + 1);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** Layered paper wrap: one inner sheet standing a little taller, three overlapping outer sheets. */
export function buildWrap(s: WrapShape, edgeHex: string | null) {
  const edge = edgeHex ? new THREE.Color(edgeHex) : null;
  const inner = sheetAround(s, 0, Math.PI * 2, 0.97, 0.035, 3, null);
  const outerParts = [0, 1, 2].map((k) => sheetAround(s, k * ((Math.PI * 2) / 3) + 0.4, Math.PI * 0.95, 1.02 + k * 0.012, -0.01 * k, 11 + k * 5, edge));
  // merge the three outer sheets
  const merged = new THREE.BufferGeometry();
  const pos: number[] = [];
  const col: number[] = [];
  const idx: number[] = [];
  let offset = 0;
  for (const g of outerParts) {
    pos.push(...(g.getAttribute("position").array as Float32Array));
    col.push(...(g.getAttribute("color").array as Float32Array));
    for (const x of Array.from(g.index!.array)) idx.push(x + offset);
    offset += g.getAttribute("position").count;
    g.dispose();
  }
  merged.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  merged.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  merged.setIndex(idx);
  merged.computeVertexNormals();
  return { inner, outer: merged };
}
