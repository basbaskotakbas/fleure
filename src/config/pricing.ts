/**
 * All prices in US cents. Edit here and every page, the cart and WhatsApp messages follow.
 */
export const currency = { code: "USD", locale: "en-US" } as const;

export const flowerPrices = {
  "red-rose": 700,
  "white-rose": 700,
  "pink-peony": 1000,
  tulip: 500,
  hydrangea: 1200,
  lily: 900,
} as const;

export type FlowerId = keyof typeof flowerPrices;
export const FLOWER_IDS = Object.keys(flowerPrices) as FlowerId[];

export const packagingOptions = {
  classic: { name: "Classic Paper", price: 500, note: "Natural kraft, hand-folded" },
  matte: { name: "Premium Matte", price: 800, note: "Heavy matte sheets in soft tones" },
  signature: { name: "Signature Luxury", price: 1200, note: "Layered ivory wrap, champagne edge" },
} as const;

export type PackagingId = keyof typeof packagingOptions;

export const accessoryPrices = {
  ribbon: { name: "Decorative Ribbon", price: 300 },
  card: { name: "Personalized Card", price: 400 },
  giftBox: { name: "Premium Gift Box", price: 1500 },
} as const;

export const ribbonColors = {
  champagne: { name: "Champagne", hex: "#C5AA7A" },
  blush: { name: "Blush", hex: "#E3BFC4" },
  ivory: { name: "Ivory", hex: "#F3EEE4" },
  sage: { name: "Sage", hex: "#697B65" },
  midnight: { name: "Midnight", hex: "#1B2747" },
} as const;

export type RibbonColorId = keyof typeof ribbonColors;

export const delivery = {
  /** Flat delivery fee per order. */
  price: 1000,
  label: "Courier delivery",
} as const;

/** Store-wide discount on the subtotal, in percent. 0 = none (nothing is shown). */
export const discountPercent = 0;

export const limits = {
  maxPerFlower: 25,
  maxStems: 60,
  maxCardLength: 240,
  maxQuantity: 20,
} as const;
