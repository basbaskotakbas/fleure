/**
 * The letter studio: papers, handwriting, ink, envelopes and seals. Prices in US cents.
 * The card price is the paper's price; the envelope and seal are added when chosen.
 */

export const papers = {
  ivory: {
    name: "Ivory Cotton Paper",
    note: "Heavy cream stock with a soft cotton tooth",
    price: 400,
    base: "#F6F0E3",
    shade: "#E6DCC6",
    edge: "none",
    ink: "charcoal",
  },
  champagne: {
    name: "Champagne Gold",
    note: "Champagne stock framed by a fine gilt edge",
    price: 600,
    base: "#EFE2C8",
    shade: "#DCC7A0",
    edge: "gold",
    ink: "charcoal",
  },
  parchment: {
    name: "Vintage Parchment",
    note: "Warm, mottled paper with an aged deckle",
    price: 500,
    base: "#EBDDBE",
    shade: "#CDB487",
    edge: "deckle",
    ink: "sepia",
  },
  blush: {
    name: "Blush Silk",
    note: "Pale rose paper with a quiet silken sheen",
    price: 500,
    base: "#F3DEDC",
    shade: "#E5C3C3",
    edge: "none",
    ink: "burgundy",
  },
  midnight: {
    name: "Midnight Signature",
    note: "Deep navy card with a gilt border",
    price: 700,
    base: "#16213E",
    shade: "#0D1529",
    edge: "gold",
    ink: "gold",
  },
  botanical: {
    name: "Botanical Edition",
    note: "Cream stock with fine pressed-leaf line work",
    price: 600,
    base: "#F4EFE4",
    shade: "#E2D9C6",
    edge: "botanical",
    ink: "green",
  },
} as const;
export type PaperId = keyof typeof papers;

/**
 * Handwriting styles. `cyrillic`: the font draws Russian. `kazakh`: it also draws Ә Ғ Қ Ң Ө Ұ Ү Һ
 * (checked glyph by glyph in the browser). Text a font cannot draw is written in `fallback`.
 */
export const scripts = {
  elegant: { name: "Elegant Calligraphy", font: "var(--font-great-vibes)", cyrillic: true, kazakh: false, fallback: "letter", scale: 1.15 },
  romantic: { name: "Romantic Script", font: "var(--font-allura)", cyrillic: false, kazakh: false, fallback: "elegant", scale: 1.15 },
  classic: { name: "Classic Handwriting", font: "var(--font-dancing)", cyrillic: false, kazakh: false, fallback: "letter", scale: 0.95 },
  modern: { name: "Modern Signature", font: "var(--font-sacramento)", cyrillic: false, kazakh: false, fallback: "letter", scale: 1.2 },
  parisian: { name: "Parisian Letter", font: "var(--font-parisienne)", cyrillic: false, kazakh: false, fallback: "elegant", scale: 1.05 },
  vintage: { name: "Vintage Ink", font: "var(--font-pinyon)", cyrillic: false, kazakh: false, fallback: "elegant", scale: 1 },
  minimal: { name: "Minimal Handwriting", font: "var(--font-caveat)", cyrillic: true, kazakh: true, fallback: "minimal", scale: 1 },
  royal: { name: "Royal Calligraphy", font: "var(--font-alex-brush)", cyrillic: false, kazakh: false, fallback: "elegant", scale: 1.1 },
  letter: { name: "Letter Hand", font: "var(--font-bad-script)", cyrillic: true, kazakh: true, fallback: "letter", scale: 0.9 },
} as const;
export type ScriptId = keyof typeof scripts;
/** The eight styles offered by name; `letter` is the Cyrillic partner of the casual hands. */
export const SCRIPT_CHOICES: ScriptId[] = ["elegant", "romantic", "classic", "modern", "parisian", "vintage", "minimal", "royal"];

/** Letters a Latin-only font cannot draw (any letter outside Latin and Latin Extended). */
const NON_LATIN_LETTER = /(?![\u0000-ɏḀ-ỿ])\p{L}/u;

const KAZAKH_LETTER = /[ӘәҒғҚқҢңӨөҰұҮүҺһ]/u;

function draws(id: ScriptId, text: string): boolean {
  const s = scripts[id];
  if (KAZAKH_LETTER.test(text)) return s.kazakh;
  return s.cyrillic || !NON_LATIN_LETTER.test(text);
}

/** The script actually used to write `text` in the chosen style (following fallbacks until one can draw it). */
export function scriptFor(style: ScriptId, text: string): { id: ScriptId; substituted: boolean } {
  let id = style;
  for (let i = 0; i < 3 && !draws(id, text); i++) id = scripts[id].fallback;
  return { id, substituted: id !== style };
}

export const inks = {
  charcoal: { name: "Charcoal", hex: "#2B2724" },
  navy: { name: "Navy", hex: "#1D2A4D" },
  sepia: { name: "Sepia", hex: "#5B3A22" },
  burgundy: { name: "Burgundy", hex: "#602B39" },
  green: { name: "Botanical Green", hex: "#3E5240" },
  gold: { name: "Gold", hex: "#C9A96A" },
} as const;
export type InkId = keyof typeof inks;

export const textSizes = { s: { name: "Small", px: 22 }, m: { name: "Medium", px: 28 }, l: { name: "Large", px: 36 } } as const;
export type TextSizeId = keyof typeof textSizes;

export const alignments = { left: "Left", center: "Centre", right: "Right" } as const;
export type AlignId = keyof typeof alignments;

export const envelopes = {
  none: { name: "No envelope", price: 0, hex: "" , liner: "" },
  ivory: { name: "Ivory laid", price: 0, hex: "#F1EADB", liner: "#D9C7A2" },
  kraft: { name: "Natural kraft", price: 0, hex: "#C7A27C", liner: "#E9DCC4" },
  blush: { name: "Blush", price: 200, hex: "#EBCFCF", liner: "#C5AA7A" },
  midnight: { name: "Midnight, gold lined", price: 300, hex: "#1A2544", liner: "#C5AA7A" },
} as const;
export type EnvelopeId = keyof typeof envelopes;

export const seals = {
  none: { name: "No seal", price: 0, hex: "" },
  gold: { name: "Gold wax", price: 300, hex: "#B8954F" },
  burgundy: { name: "Burgundy wax", price: 300, hex: "#6B2232" },
  sage: { name: "Sage wax", price: 300, hex: "#6B7D62" },
  ivory: { name: "Pearl wax", price: 300, hex: "#E9E1D2" },
} as const;
export type SealId = keyof typeof seals;
