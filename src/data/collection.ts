import type { FlowerId, PackagingId, RibbonColorId } from "@/config/pricing";
import { fromCounts, type BouquetConfig } from "@/lib/bouquet";
import { bouquetPrice } from "@/lib/pricing";
import type { ThemeId } from "@/lib/themes";

export const occasions = ["Birthday", "Anniversary", "Romance", "Wedding", "Thank You", "Just Because"] as const;
export type Occasion = (typeof occasions)[number];

export interface CollectionItem {
  slug: string;
  name: string;
  line: string;
  description: string;
  size: string;
  occasions: Occasion[];
  photo: string;
  photoAlt: string;
  theme: ThemeId;
  config: BouquetConfig;
  /** In cents, always equal to the recipe's price (checked by the test suite). */
  price: number;
}

interface Recipe {
  slug: string;
  name: string;
  line: string;
  description: string;
  size: string;
  occasions: Occasion[];
  photo: string;
  photoAlt: string;
  theme: ThemeId;
  counts: Partial<Record<FlowerId, number>>;
  packaging: PackagingId;
  ribbon: RibbonColorId | null;
  card?: string;
  giftBox?: boolean;
}

const recipes: Recipe[] = [
  {
    slug: "eternal-love",
    name: "Eternal Love",
    line: "Ten red roses, wrapped in ivory",
    description:
      "Ten long-stemmed red roses gathered into a tight, high dome and wrapped in our layered ivory sheet. A card is included for your words.",
    size: "Medium · about 35 cm across",
    occasions: ["Romance", "Anniversary"],
    photo: "/img/photo-f126641125",
    photoAlt: "A deep red rose held in a hand",
    theme: "blush",
    counts: { "red-rose": 10 },
    packaging: "signature",
    ribbon: "champagne",
    card: "With love",
  },
  {
    slug: "soft-morning",
    name: "Soft Morning",
    line: "Peonies, tulips and white roses",
    description:
      "A light, airy mix of blush tulips, two full peonies and cream roses. Loose and natural, as if just picked.",
    size: "Medium · about 38 cm across",
    occasions: ["Birthday", "Thank You", "Just Because"],
    photo: "/img/photo-f61811544",
    photoAlt: "Pale pink peonies against a grey wall",
    theme: "daylight",
    counts: { tulip: 4, "pink-peony": 2, "white-rose": 2 },
    packaging: "matte",
    ribbon: "blush",
  },
  {
    slug: "midnight-romance",
    name: "Midnight Romance",
    line: "Red roses, lilies, ivory hydrangea",
    description:
      "Nine red roses set against white lilies and two ivory hydrangeas. Dramatic in low light, with a card for an evening message.",
    size: "Large · about 45 cm across",
    occasions: ["Romance", "Anniversary"],
    photo: "/img/photo-f70213700",
    photoAlt: "Dusky roses in low light",
    theme: "midnight",
    counts: { "red-rose": 9, lily: 2, hydrangea: 2 },
    packaging: "matte",
    ribbon: "midnight",
    card: "Tonight and always",
  },
  {
    slug: "winter-poetry",
    name: "Winter Poetry",
    line: "White roses, hydrangea and lilies",
    description:
      "An all-white winter bouquet: six cream roses, two hydrangeas and two lilies, finished with a sage ribbon.",
    size: "Large · about 42 cm across",
    occasions: ["Wedding", "Thank You", "Just Because"],
    photo: "/img/photo-f112795716",
    photoAlt: "Cream roses with small white flowers",
    theme: "winter",
    counts: { "white-rose": 6, hydrangea: 2, lily: 2 },
    packaging: "matte",
    ribbon: "sage",
  },
  {
    slug: "pure-elegance",
    name: "Pure Elegance",
    line: "White roses and lilies",
    description:
      "Six white roses and two lilies in our signature wrap. Quiet and clean, for a thank you or a new beginning.",
    size: "Medium · about 36 cm across",
    occasions: ["Wedding", "Thank You", "Birthday"],
    photo: "/img/photo-f2408336",
    photoAlt: "A pale bouquet with roses and hydrangea in a glass vase",
    theme: "daylight",
    counts: { "white-rose": 6, lily: 2 },
    packaging: "signature",
    ribbon: "ivory",
    card: "Thank you",
  },
  {
    slug: "signature-bloom",
    name: "Signature Bloom",
    line: "Our fullest bouquet, fourteen stems",
    description:
      "Four peonies, five lilies, two hydrangeas and three red roses: the generous, layered bouquet our florists are known for.",
    size: "Large · about 50 cm across",
    occasions: ["Birthday", "Anniversary", "Wedding"],
    photo: "/img/photo-f102818024",
    photoAlt: "Pink and red peonies in a vase by a window",
    theme: "blush",
    counts: { "pink-peony": 4, lily: 5, hydrangea: 2, "red-rose": 3 },
    packaging: "signature",
    ribbon: "champagne",
    card: "",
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
    card: { enabled: r.card !== undefined, message: r.card ?? "" },
    giftBox: r.giftBox ?? false,
  };
  return {
    slug: r.slug,
    name: r.name,
    line: r.line,
    description: r.description,
    size: r.size,
    occasions: r.occasions,
    photo: r.photo,
    photoAlt: r.photoAlt,
    theme: r.theme,
    config,
    price: bouquetPrice(config).total,
  };
});

export const findItem = (slug: string) => collection.find((c) => c.slug === slug);
