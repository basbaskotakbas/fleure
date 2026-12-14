import type { FlowerId, PackagingId, RibbonColorId } from "@/config/pricing";
import { defaultCard, fromCounts, type BouquetConfig, type CardConfig } from "@/lib/bouquet";
import { arrange, bouquetSize } from "@/lib/arrangement";
import { bouquetPrice } from "@/lib/pricing";
import type { ThemeId } from "@/lib/themes";
import { availability, flowers } from "./flowers";

export const occasions = ["Birthday", "Anniversary", "Romance", "Wedding", "Thank You", "Just Because"] as const;
export type Occasion = (typeof occasions)[number];

export const lines = {
  rose: { name: "The Rose Collection", note: "Roses alone, from eleven stems to a hundred and fifty-one." },
  signature: { name: "Signature Collection", note: "Our florists' own compositions, each built around one feeling." },
  seasonal: { name: "Seasonal Collection", note: "White, frost and evergreen: bouquets for the cold months." },
  grand: { name: "Grand Luxury", note: "Our largest compositions, for the moments that deserve them." },
} as const;
export type LineId = keyof typeof lines;

/** The set each bouquet is photographed on (see public/img/sets). */
export type SetId = "marble" | "velvet" | "silk" | "stone" | "arches" | "salon" | "studio" | "winter" | "night" | "gallery" | "blush" | "linen";

export interface CollectionItem {
  slug: string;
  name: string;
  line: LineId;
  /** One line under the name. */
  tagline: string;
  description: string;
  occasions: Occasion[];
  theme: ThemeId;
  set: SetId;
  config: BouquetConfig;
  stems: number;
  size: { name: string; widthCm: number };
  /** In cents, always equal to the recipe's price (checked by the test suite). */
  price: number;
  /** False when a flower in the recipe is out of season this month (the florist confirms or substitutes). */
  inSeason: boolean;
  /** Rendered photographs of this exact composition. */
  image: string;
  imageTop: string;
  imageDetail: string;
}

interface Recipe {
  slug: string;
  name: string;
  line: LineId;
  tagline: string;
  description: string;
  occasions: Occasion[];
  theme: ThemeId;
  set: SetId;
  counts: Partial<Record<FlowerId, number>>;
  packaging: PackagingId;
  ribbon: RibbonColorId | null;
  card?: Partial<CardConfig>;
}

const recipes: Recipe[] = [
  // The Rose Collection
  {
    slug: "eleven-red-roses", name: "11 Red Roses", line: "rose", tagline: "Eleven long stems, wrapped in blush",
    description: "Eleven velvet red roses gathered into a tight dome. The simplest way to say it, said beautifully.",
    occasions: ["Romance", "Anniversary", "Birthday"], theme: "blush", set: "blush",
    counts: { "red-rose": 11 }, packaging: "matte", ribbon: "burgundy",
  },
  {
    slug: "twenty-five-red-roses", name: "25 Red Roses", line: "rose", tagline: "A full armful of red",
    description: "Twenty-five red roses in our layered ivory wrap: generous, classic and impossible to overlook.",
    occasions: ["Romance", "Anniversary"], theme: "blush", set: "marble",
    counts: { "red-rose": 25 }, packaging: "signature", ribbon: "champagne",
  },
  {
    slug: "fifty-one-red-roses", name: "51 Red Roses", line: "rose", tagline: "A grand gesture, hand-tied",
    description: "Fifty-one red roses spiralled by hand into a wide, even dome. Carried in two arms, remembered for years.",
    occasions: ["Romance", "Anniversary"], theme: "midnight", set: "velvet",
    counts: { "red-rose": 51 }, packaging: "signature", ribbon: "champagne",
  },
  {
    slug: "one-hundred-one-red-roses", name: "101 Red Roses", line: "rose", tagline: "One hundred and one, every one counted",
    description: "One hundred and one red roses, each placed by our florists into a deep, perfect dome. A declaration.",
    occasions: ["Romance", "Anniversary"], theme: "midnight", set: "salon",
    counts: { "red-rose": 101 }, packaging: "velvet", ribbon: "champagne",
  },
  {
    slug: "one-hundred-fifty-one-red-roses", name: "151 Red Roses", line: "rose", tagline: "Our largest rose bouquet",
    description: "One hundred and fifty-one red roses. Delivered by two of our team, because it takes two to carry.",
    occasions: ["Romance", "Anniversary"], theme: "midnight", set: "arches",
    counts: { "red-rose": 151 }, packaging: "velvet", ribbon: "champagne",
  },
  {
    slug: "one-hundred-one-white-roses", name: "101 White Roses", line: "rose", tagline: "A hundred and one white roses",
    description: "A cloud of white: one hundred and one roses for a wedding, a new beginning or a promise kept.",
    occasions: ["Wedding", "Anniversary", "Romance"], theme: "daylight", set: "gallery",
    counts: { "white-rose": 101 }, packaging: "signature", ribbon: "ivory",
  },
  // Signature Collection
  {
    slug: "parisian-romance", name: "Parisian Romance", line: "signature", tagline: "Garden roses, peonies, eucalyptus",
    description: "Cupped garden roses and full peonies loosened with silver eucalyptus, the way a Paris florist would tie them on a Saturday morning.",
    occasions: ["Romance", "Birthday", "Anniversary"], theme: "blush", set: "salon",
    counts: { "garden-rose": 7, "pink-peony": 4, eucalyptus: 5 }, packaging: "matte", ribbon: "blush",
    card: { enabled: true, paper: "blush", script: "parisian", ink: "burgundy" },
  },
  {
    slug: "soft-whisper", name: "Soft Whisper", line: "signature", tagline: "White roses, ranunculus, lisianthus",
    description: "Every shade of white, from cream rose to green-eyed ranunculus to silk lisianthus. Quiet, layered and luminous.",
    occasions: ["Wedding", "Thank You", "Just Because"], theme: "daylight", set: "linen",
    counts: { "white-rose": 7, "white-ranunculus": 7, lisianthus: 5 }, packaging: "signature", ribbon: "ivory",
  },
  {
    slug: "midnight-desire", name: "Midnight Desire", line: "signature", tagline: "Burgundy roses, calla lilies, ruscus",
    description: "Wine-dark roses and sculpted white callas against glossy ruscus, wrapped in midnight velvet paper. For the evening.",
    occasions: ["Romance", "Anniversary"], theme: "midnight", set: "night",
    counts: { "burgundy-rose": 9, "calla-lily": 5, ruscus: 5 }, packaging: "velvet", ribbon: "burgundy",
    card: { enabled: true, paper: "midnight", script: "royal", ink: "gold", envelope: "midnight", seal: "gold" },
  },
  {
    slug: "royal-elegance", name: "Royal Elegance", line: "signature", tagline: "Orchids, white roses, hydrangea",
    description: "White moth orchids rise over white roses and hydrangea: a composition with the poise of a grand hotel lobby.",
    occasions: ["Wedding", "Anniversary", "Thank You"], theme: "daylight", set: "marble",
    counts: { "white-orchid": 3, "white-rose": 9, hydrangea: 3 }, packaging: "signature", ribbon: "champagne",
  },
  {
    slug: "pink-reverie", name: "Pink Reverie", line: "signature", tagline: "Peonies, spray roses, gypsophila",
    description: "Pink peonies and clusters of spray roses floating in a cloud of gypsophila. Sweet, airy, a little dreamy.",
    occasions: ["Birthday", "Just Because", "Romance"], theme: "blush", set: "blush",
    counts: { "pink-peony": 5, "spray-rose": 6, gypsophila: 5 }, packaging: "matte", ribbon: "blush",
  },
  {
    slug: "golden-hour", name: "Golden Hour", line: "signature", tagline: "Peach roses, ranunculus, freesia",
    description: "Apricot roses, rose-pink ranunculus and arching yellow freesia: the warm light of late afternoon, tied by hand.",
    occasions: ["Birthday", "Thank You", "Just Because"], theme: "daylight", set: "studio",
    counts: { "peach-rose": 8, "pink-ranunculus": 6, freesia: 5 }, packaging: "classic", ribbon: "champagne",
  },
  // Seasonal Collection
  {
    slug: "winter-poetry", name: "Winter Poetry", line: "seasonal", tagline: "White roses, white hydrangea, fir",
    description: "White roses and white hydrangea framed with fresh fir: a quiet winter evening in a bouquet.",
    occasions: ["Wedding", "Thank You", "Just Because"], theme: "winter", set: "winter",
    counts: { "white-rose": 9, hydrangea: 3, "seasonal-greenery": 6 }, packaging: "matte", ribbon: "sage",
  },
  {
    slug: "first-snow", name: "First Snow", line: "seasonal", tagline: "White tulips, ranunculus, gypsophila",
    description: "White tulips and ranunculus in a drift of gypsophila, as light as the first snow of the year.",
    occasions: ["Just Because", "Thank You", "Birthday"], theme: "winter", set: "stone",
    counts: { "white-tulip": 10, "white-ranunculus": 6, gypsophila: 4 }, packaging: "signature", ribbon: "ivory",
  },
  {
    slug: "winter-romance", name: "Winter Romance", line: "seasonal", tagline: "Burgundy and white roses, eucalyptus",
    description: "Burgundy and white roses side by side, softened with silver eucalyptus. Warmth for the longest nights.",
    occasions: ["Romance", "Anniversary"], theme: "winter", set: "velvet",
    counts: { "burgundy-rose": 7, "white-rose": 7, eucalyptus: 5 }, packaging: "velvet", ribbon: "champagne",
  },
  {
    slug: "frosted-elegance", name: "Frosted Elegance", line: "seasonal", tagline: "White orchids, calla lilies, ruscus",
    description: "White orchids and calla lilies with glossy ruscus: cool, sculptural, as clear as frost on glass.",
    occasions: ["Wedding", "Thank You"], theme: "winter", set: "gallery",
    counts: { "white-orchid": 3, "calla-lily": 7, ruscus: 5 }, packaging: "signature", ribbon: "ivory",
  },
  // Grand Luxury
  {
    slug: "the-grand-gesture", name: "The Grand Gesture", line: "grand", tagline: "Garden roses, white roses, hydrangea, eucalyptus",
    description: "Seventy-two stems of garden roses, white roses and hydrangea, collared in eucalyptus. Made for a proposal, an opening night, a thank-you that cannot be small.",
    occasions: ["Romance", "Wedding", "Anniversary"], theme: "daylight", set: "arches",
    counts: { "garden-rose": 31, "white-rose": 25, hydrangea: 6, eucalyptus: 10 }, packaging: "signature", ribbon: "champagne",
    card: { enabled: true, paper: "champagne", script: "elegant" },
  },
  {
    slug: "eternal-love", name: "Eternal Love", line: "grand", tagline: "Eighty-one roses, red into burgundy",
    description: "Sixty-one red roses deepening to twenty burgundy roses at the rim, in midnight velvet paper with a sealed card. Our love letter in flowers.",
    occasions: ["Romance", "Anniversary"], theme: "midnight", set: "night",
    counts: { "red-rose": 61, "burgundy-rose": 20 }, packaging: "velvet", ribbon: "champagne",
    card: { enabled: true, message: "Forever", paper: "midnight", script: "elegant", ink: "gold", envelope: "midnight", seal: "gold" },
  },
];

/** Stable ids so server and browser render the same stems. */
const idsFrom = (slug: string) => {
  let n = [...slug].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) % 100000, 7);
  return () => ++n;
};

export const collection: CollectionItem[] = recipes.map((r) => {
  const config: BouquetConfig = {
    ...fromCounts(r.counts, idsFrom(r.slug)),
    packaging: r.packaging,
    ribbon: { enabled: r.ribbon !== null, color: r.ribbon ?? "champagne" },
    card: { ...defaultCard(), ...r.card },
  };
  const size = bouquetSize(arrange(config.stems));
  return {
    slug: r.slug,
    name: r.name,
    line: r.line,
    tagline: r.tagline,
    description: r.description,
    occasions: r.occasions,
    theme: r.theme,
    set: r.set,
    config,
    stems: config.stems.length,
    size: { name: size.name, widthCm: size.widthCm },
    price: bouquetPrice(config).total,
    inSeason: (Object.keys(r.counts) as FlowerId[]).every((f) => availability(f).inSeason),
    image: `/img/bouquets/${r.slug}`,
    imageTop: `/img/bouquets/${r.slug}-top`,
    imageDetail: `/img/bouquets/${r.slug}-detail`,
  };
});

export const findItem = (slug: string) => collection.find((c) => c.slug === slug);

/** The composition in words, e.g. "7 Garden Roses, 4 Pink Peonies, 5 Eucalyptus stems". */
export const recipeText = (c: Pick<CollectionItem, "config">) => {
  const counts: Partial<Record<FlowerId, number>> = {};
  for (const s of c.config.stems) counts[s.flower] = (counts[s.flower] ?? 0) + 1;
  return (Object.entries(counts) as [FlowerId, number][]).map(([f, n]) => `${n} ${n === 1 ? flowers[f].name : flowers[f].plural}`).join(", ");
};
