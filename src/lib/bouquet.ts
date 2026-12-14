import {
  FLOWER_IDS,
  isFlowerId,
  limits,
  packagingOptions,
  ribbonColors,
  type FlowerId,
  type PackagingId,
  type RibbonColorId,
} from "@/config/pricing";
import {
  alignments,
  envelopes,
  inks,
  papers,
  scripts,
  seals,
  textSizes,
  type AlignId,
  type EnvelopeId,
  type InkId,
  type PaperId,
  type ScriptId,
  type SealId,
  type TextSizeId,
} from "@/config/letters";

export interface Stem {
  id: string;
  flower: FlowerId;
  /** Drives the small per-stem differences in shape, height and twist. */
  seed: number;
}

export interface CardConfig {
  enabled: boolean;
  message: string;
  signature: string;
  paper: PaperId;
  script: ScriptId;
  size: TextSizeId;
  ink: InkId;
  align: AlignId;
  envelope: EnvelopeId;
  seal: SealId;
}

export interface BouquetConfig {
  stems: Stem[];
  packaging: PackagingId;
  ribbon: { enabled: boolean; color: RibbonColorId };
  card: CardConfig;
}

export type IdSource = () => number;

let counter = 0;
/** Default id source: unique within the session, seeded from time so persisted ids don't clash. */
export const nextId: IdSource = () => (Date.now() % 1e9) + ++counter * 7919;

export const defaultCard = (): CardConfig => ({
  enabled: false,
  message: "",
  signature: "",
  paper: "ivory",
  script: "elegant",
  size: "m",
  ink: "charcoal",
  align: "center",
  envelope: "ivory",
  seal: "none",
});

export const emptyBouquet = (): BouquetConfig => ({
  stems: [],
  packaging: "classic",
  ribbon: { enabled: true, color: "champagne" },
  card: defaultCard(),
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
  const room = limits.maxStems - b.stems.length + (countByFlower(b)[flower] ?? 0);
  const target = Math.max(0, Math.min(limits.maxPerFlower, room, Math.floor(n) || 0));
  const kept = b.stems.filter((s) => s.flower === flower).slice(0, target);
  const keepIds = new Set(kept.map((s) => s.id));
  const stems = b.stems.filter((s) => s.flower !== flower || keepIds.has(s.id));
  for (let k = kept.length; k < target; k++) stems.push(makeStem(flower, id));
  return { ...b, stems };
}

export function fromCounts(counts: Partial<Record<FlowerId, number>>, id: IdSource = nextId): BouquetConfig {
  let b = emptyBouquet();
  for (const f of FLOWER_IDS) if (counts[f]) b = setFlowerCount(b, f, counts[f] ?? 0, id);
  return b;
}

/** Bouquet sizes, by the bouquet's real width (see bouquetSize in arrangement.ts). */
export const sizes = {
  petite: { name: "Petite", stems: 7 },
  classic: { name: "Classic", stems: 15 },
  grand: { name: "Grand", stems: 29 },
  luxury: { name: "Luxury", stems: 51 },
  signature: { name: "Signature", stems: 101 },
} as const;
export type SizeId = keyof typeof sizes;

/** Rescales the bouquet to about `target` stems, keeping each flower's share of the mix. */
export function scaleTo(b: BouquetConfig, target: number, id: IdSource = nextId): BouquetConfig {
  const counts = countByFlower(b);
  const total = b.stems.length;
  if (!total) return b;
  const entries = Object.entries(counts) as [FlowerId, number][];
  // Largest-remainder rounding so the total lands on target and every kind keeps at least one stem.
  const raw = entries.map(([f, n]) => ({ f, exact: (n / total) * target }));
  const out = raw.map((r) => ({ f: r.f, n: Math.max(1, Math.floor(r.exact)), rem: r.exact - Math.floor(r.exact) }));
  let left = target - out.reduce((s, r) => s + r.n, 0);
  for (const r of [...out].sort((a, b) => b.rem - a.rem)) {
    if (left <= 0) break;
    r.n++;
    left--;
  }
  let next = b;
  for (const r of out) next = setFlowerCount(next, r.f, r.n, id);
  return next;
}

const pick = <T extends string>(v: unknown, table: Record<string, unknown>, fallback: T): T =>
  typeof v === "string" && v in table ? (v as T) : fallback;

/**
 * Reads a bouquet saved by any earlier version (or from an untrusted source) into the current shape:
 * unknown flowers are dropped, the old gift box is ignored, and missing card options get defaults.
 */
export function normalizeConfig(raw: unknown): BouquetConfig {
  const b = emptyBouquet();
  if (!raw || typeof raw !== "object") return b;
  const r = raw as Record<string, unknown>;
  if (Array.isArray(r.stems)) {
    for (const s of r.stems as Record<string, unknown>[]) {
      if (b.stems.length >= limits.maxStems) break;
      if (!s || !isFlowerId(s.flower) || typeof s.id !== "string") continue;
      b.stems.push({ id: s.id, flower: s.flower, seed: Number.isFinite(s.seed) ? Number(s.seed) : 1 });
    }
  }
  b.packaging = pick(r.packaging, packagingOptions, b.packaging);
  const rib = (r.ribbon ?? {}) as Record<string, unknown>;
  b.ribbon = { enabled: rib.enabled !== false, color: pick(rib.color, ribbonColors, b.ribbon.color) };
  const c = (r.card ?? {}) as Record<string, unknown>;
  const d = b.card;
  b.card = {
    enabled: c.enabled === true,
    message: typeof c.message === "string" ? c.message.slice(0, limits.maxCardLength) : "",
    signature: typeof c.signature === "string" ? c.signature.slice(0, limits.maxSignatureLength) : "",
    paper: pick(c.paper, papers, d.paper),
    script: pick(c.script, scripts, d.script),
    size: pick(c.size, textSizes, d.size),
    ink: pick(c.ink, inks, d.ink),
    align: pick(c.align, alignments, d.align),
    envelope: pick(c.envelope, envelopes, d.envelope),
    seal: pick(c.seal, seals, d.seal),
  };
  return b;
}
