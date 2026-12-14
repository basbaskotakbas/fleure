import { describe, expect, it } from "vitest";
import { arrange, bouquetSize, headRadius } from "../arrangement";
import { fromCounts } from "../bouquet";
import { collection } from "@/data/collection";

const seq = () => {
  let n = 0;
  return () => ++n;
};
const dist = (p: { position: [number, number, number] }) => Math.hypot(p.position[0], p.position[2]);
const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;

describe("arrange", () => {
  it("places every stem once, deterministically", () => {
    const b = fromCounts({ "red-rose": 7, lily: 3, hydrangea: 2, tulip: 4 }, seq());
    const a1 = arrange(b.stems);
    expect(a1.placements).toHaveLength(16);
    expect(new Set(a1.placements.map((p) => p.id)).size).toBe(16);
    expect(a1).toEqual(arrange(b.stems));
  });

  it("keeps blooms from heavily overlapping in plan view", () => {
    const b = fromCounts({ "red-rose": 12, "pink-peony": 6, hydrangea: 4, lily: 5, tulip: 8, "white-rose": 6 }, seq());
    const ps = arrange(b.stems).placements;
    for (let i = 0; i < ps.length; i++)
      for (let j = i + 1; j < ps.length; j++) {
        const d = Math.hypot(ps[i].position[0] - ps[j].position[0], ps[i].position[2] - ps[j].position[2]);
        expect(d).toBeGreaterThan((headRadius(ps[i].flower) + headRadius(ps[j].flower)) * 0.7);
      }
  });

  it("spreads each variety through the bouquet instead of clumping it", () => {
    const ps = arrange(fromCounts({ "red-rose": 15, "white-rose": 15 }, seq()).stems).placements;
    const red = mean(ps.filter((p) => p.flower === "red-rose").map(dist));
    const white = mean(ps.filter((p) => p.flower === "white-rose").map(dist));
    expect(Math.abs(red - white) / Math.max(red, white)).toBeLessThan(0.3);
  });

  it("collars greenery at the rim and lifts spikes above the dome", () => {
    const ps = arrange(fromCounts({ "white-rose": 12, eucalyptus: 6, delphinium: 3 }, seq()).stems).placements;
    const g = mean(ps.filter((p) => p.role === "greenery").map(dist));
    const r = mean(ps.filter((p) => p.flower === "white-rose").map(dist));
    expect(g).toBeGreaterThan(r);
    const top = (f: string) => mean(ps.filter((p) => p.flower === f).map((p) => p.position[1]));
    expect(top("delphinium")).toBeGreaterThan(top("white-rose"));
  });

  it("grows with the number of stems and points heads upward", () => {
    const small = arrange(fromCounts({ "red-rose": 3 }, seq()).stems);
    const big = arrange(fromCounts({ "red-rose": 25 }, seq()).stems);
    expect(big.radius).toBeGreaterThan(small.radius);
    for (const p of big.placements) expect(p.direction[1]).toBeGreaterThan(0.3);
  });

  it("sizes bouquets by their real width", () => {
    const size = (n: number) => bouquetSize(arrange(fromCounts({ "red-rose": n }, seq()).stems));
    expect(size(5).id).toBe("petite");
    expect(size(11).id).toBe("classic");
    expect(size(101).id).toBe("signature");
    expect(size(151).widthCm).toBeGreaterThan(size(101).widthCm);
    expect(size(51).widthCm).toBeGreaterThan(size(25).widthCm);
  });

  it("lays out 151 roses quickly enough for the browser", () => {
    const stems = collection.find((c) => c.slug === "one-hundred-fifty-one-red-roses")!.config.stems;
    const t0 = performance.now();
    arrange(stems);
    expect(performance.now() - t0).toBeLessThan(150);
  });
});
