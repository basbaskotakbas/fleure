import {
  FLOWER_IDS,
  limits,
  type FlowerId,
  type PackagingId,
  type RibbonColorId,
} from "@/config/pricing";

export interface Stem {
  id: string;
  flower: FlowerId;
  /** Drives the small per-stem differences in shape, height and twist. */
  seed: number;
}

export interface BouquetConfig {
  stems: Stem[];
  packaging: PackagingId;
  ribbon: { enabled: boolean; color: RibbonColorId };
  card: { enabled: boolean; message: string };
  giftBox: boolean;
}

export type IdSource = () => number;

let counter = 0;
/** Default id source: unique within the session, seeded from time so persisted ids don't clash. */
export const nextId: IdSource = () => Date.now() % 1e9 + ++counter * 7919;

export const emptyBouquet = (): BouquetConfig => ({
  stems: [],
  packaging: "classic",
  ribbon: { enabled: true, color: "champagne" },
  card: { enabled: false, message: "" },
  giftBox: false,
});

export function countByFlower(b: Pick<BouquetConfig, "stems">): Partial<Record<FlowerId, number>> {
  const out: Partial<Record<FlowerId, number>> = {};
  for (const s of b.stems) out[s.flower] = (out[s.flower] ?? 0) + 1;
  return out;
}

const makeStem = (flower: FlowerId, id: IdSource): Stem => {
  const n = id();
  return { id: `${flower}-${n.toString(36)}`, flower, seed: (n * 2654435761) % 1000003 };
};

export function addStem(b: BouquetConfig, flower: FlowerId, id: IdSource = nextId): BouquetConfig {
  const count = countByFlower(b)[flower] ?? 0;
  if (count >= limits.maxPerFlower || b.stems.length >= limits.maxStems) return b;
  return { ...b, stems: [...b.stems, makeStem(flower, id)] };
}

/** Removes the most recently added stem of a kind. */
export function removeOne(b: BouquetConfig, flower: FlowerId): BouquetConfig {
  const i = b.stems.findLastIndex((s) => s.flower === flower);
  if (i < 0) return b;
  return { ...b, stems: b.stems.filter((_, j) => j !== i) };
}

export function removeStem(b: BouquetConfig, stemId: string): BouquetConfig {
  return { ...b, stems: b.stems.filter((s) => s.id !== stemId) };
}

export function setFlowerCount(b: BouquetConfig, flower: FlowerId, n: number, id: IdSource = nextId): BouquetConfig {
  const target = Math.max(0, Math.min(limits.maxPerFlower, Math.floor(n)));
  let out = b;
  let current = countByFlower(out)[flower] ?? 0;
  while (current > target) {
    out = removeOne(out, flower);
    current--;
  }
  while (current < target) {
    const next = addStem(out, flower, id);
    if (next === out) break;
    out = next;
    current++;
  }
  return out;
}

export function fromCounts(counts: Partial<Record<FlowerId, number>>, id: IdSource = nextId): BouquetConfig {
  let b = emptyBouquet();
  for (const f of FLOWER_IDS) b = setFlowerCount(b, f, counts[f] ?? 0, id);
  return b;
}
