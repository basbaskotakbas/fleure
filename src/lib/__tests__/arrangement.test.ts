import { describe, expect, it } from "vitest";
import { arrange, headRadius } from "../arrangement";
import { fromCounts } from "../bouquet";

const seq = () => {
  let n = 0;
  return () => ++n;
};

describe("arrange", () => {
  it("places every stem once, deterministically", () => {
    const b = fromCounts({ "red-rose": 7, lily: 3, hydrangea: 2, tulip: 4 }, seq());
    const a1 = arrange(b.stems);
    const a2 = arrange(b.stems);
    expect(a1.placements).toHaveLength(16);
    expect(new Set(a1.placements.map((p) => p.id)).size).toBe(16);
    expect(a1).toEqual(a2);
  });

  it("keeps heads from heavily overlapping in plan view", () => {
    const b = fromCounts({ "red-rose": 12, "pink-peony": 6, hydrangea: 4, lily: 5, tulip: 8, "white-rose": 6 }, seq());
    const ps = arrange(b.stems).placements;
    for (let i = 0; i < ps.length; i++)
      for (let j = i + 1; j < ps.length; j++) {
        const d = Math.hypot(ps[i].position[0] - ps[j].position[0], ps[i].position[2] - ps[j].position[2]);
        expect(d).toBeGreaterThan((headRadius[ps[i].flower] + headRadius[ps[j].flower]) * 0.7);
      }
  });

  it("grows with the number of stems and points heads upward", () => {
    const small = arrange(fromCounts({ "red-rose": 3 }, seq()).stems);
    const big = arrange(fromCounts({ "red-rose": 25 }, seq()).stems);
    expect(big.radius).toBeGreaterThan(small.radius);
    for (const p of big.placements) expect(p.direction[1]).toBeGreaterThan(0.3);
  });
});
