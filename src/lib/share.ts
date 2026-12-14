import { FLOWER_IDS, limits } from "@/config/pricing";
import { countByFlower, fromCounts, normalizeConfig, type BouquetConfig } from "./bouquet";

/** Compact, URL-safe description of a design: counts and options only. */
export function encodeDesign(b: BouquetConfig): string {
  const payload = { c: countByFlower(b), p: b.packaging, r: b.ribbon, k: b.card };
  const bytes = new TextEncoder().encode(JSON.stringify(payload));
  let bin = "";
  bytes.forEach((x) => (bin += String.fromCharCode(x)));
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

/** Parses an untrusted share code. Returns null when it cannot be read. */
export function decodeDesign(code: string): BouquetConfig | null {
  try {
    const bin = atob(code.replace(/-/g, "+").replace(/_/g, "/"));
    const json = new TextDecoder().decode(Uint8Array.from(bin, (ch) => ch.charCodeAt(0)));
    const raw = JSON.parse(json) as Record<string, unknown>;
    if (!raw || typeof raw !== "object") return null;
    const counts: Record<string, number> = {};
    const c = (raw.c ?? {}) as Record<string, unknown>;
    for (const f of FLOWER_IDS) {
      const n = Number(c[f]);
      if (Number.isFinite(n) && n > 0) counts[f] = Math.min(limits.maxPerFlower, Math.floor(n));
    }
    const stems = fromCounts(counts).stems;
    // normalizeConfig validates every option and clamps the card text.
    return normalizeConfig({ stems, packaging: raw.p, ribbon: raw.r, card: raw.k });
  } catch {
    return null;
  }
}
