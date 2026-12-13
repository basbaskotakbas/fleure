import {
  FLOWER_IDS,
  limits,
  packagingOptions,
  ribbonColors,
  type PackagingId,
  type RibbonColorId,
} from "@/config/pricing";
import { countByFlower, fromCounts, type BouquetConfig } from "./bouquet";

/** Compact, URL-safe description of a design: counts and options only. */
export function encodeDesign(b: BouquetConfig): string {
  const payload = {
    c: countByFlower(b),
    p: b.packaging,
    r: b.ribbon.enabled ? b.ribbon.color : 0,
    m: b.card.enabled ? b.card.message : 0,
    g: b.giftBox ? 1 : 0,
  };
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
    const b = fromCounts(counts);
    const p = String(raw.p);
    if (p in packagingOptions) b.packaging = p as PackagingId;
    if (typeof raw.r === "string" && raw.r in ribbonColors) b.ribbon = { enabled: true, color: raw.r as RibbonColorId };
    else if (raw.r === 0) b.ribbon = { ...b.ribbon, enabled: false };
    if (typeof raw.m === "string") b.card = { enabled: true, message: raw.m.slice(0, limits.maxCardLength) };
    b.giftBox = raw.g === 1;
    return b;
  } catch {
    return null;
  }
}
