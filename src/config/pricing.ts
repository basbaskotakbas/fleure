/**
 * All prices in US cents. Edit here and every page, the cart and WhatsApp messages follow.
 * Prices are demonstration prices from the brief: confirm them before launch.
 */
export const currency = { code: "USD", locale: "en-US" } as const;

/** Price per stem. The order of keys is the catalogue order. */
export const flowerPrices = {
  // Roses
  "red-rose": 700,
  "white-rose": 700,
  "pink-rose": 700,
  "peach-rose": 800,
  "yellow-rose": 600,
  "burgundy-rose": 900,
  "garden-rose": 1200,
  "spray-rose": 800,
  // Peonies
  "pink-peony": 1000,
  "white-peony": 1100,
  "coral-peony": 1300,
  // Tulips
  tulip: 500,
  "white-tulip": 500,
  "purple-tulip": 600,
  "double-tulip": 800,
  // Orchids
  "white-orchid": 1800,
  "pink-orchid": 1900,
  cymbidium: 2200,
  // Luxury flowers
  hydrangea: 1200,
  "blue-hydrangea": 1300,
  "pink-hydrangea": 1300,
  "calla-lily": 1000,
  lily: 900,
  "oriental-lily": 1200,
  delphinium: 900,
  // Seasonal flowers
  "white-ranunculus": 900,
  "pink-ranunculus": 1000,
  anemone: 800,
  lisianthus: 800,
  freesia: 600,
  dahlia: 1000,
  chrysanthemum: 600,
  gerbera: 500,
  carnation: 400,
  lavender: 500,
  // Fillers & greenery
  gypsophila: 600,
  eucalyptus: 400,
  ruscus: 300,
  olive: 500,
  fern: 300,
  "seasonal-greenery": 400,
} as const;

export type FlowerId = keyof typeof flowerPrices;
export const FLOWER_IDS = Object.keys(flowerPrices) as FlowerId[];
export const isFlowerId = (v: unknown): v is FlowerId => typeof v === "string" && v in flowerPrices;

export const packagingOptions = {
  classic: { name: "Classic Paper", price: 500, note: "Natural kraft, hand-folded" },
  matte: { name: "Premium Matte", price: 800, note: "Heavy matte sheets in soft blush" },
  signature: { name: "Signature Luxury", price: 1200, note: "Layered ivory wrap, champagne edge" },
  velvet: { name: "Velvet Noir", price: 1400, note: "Deep midnight sheets, satin finish" },
} as const;

export type PackagingId = keyof typeof packagingOptions;

export const ribbon = { name: "Silk Ribbon", price: 300 } as const;

export const ribbonColors = {
  champagne: { name: "Champagne", hex: "#C5AA7A" },
  blush: { name: "Blush", hex: "#E3BFC4" },
  ivory: { name: "Ivory", hex: "#F3EEE4" },
  sage: { name: "Sage", hex: "#697B65" },
  burgundy: { name: "Burgundy", hex: "#602B39" },
  midnight: { name: "Midnight", hex: "#1B2747" },
} as const;

export type RibbonColorId = keyof typeof ribbonColors;

/** Store-wide discount on the bouquets, in percent. 0 = none (nothing is shown). */
export const discountPercent = 0;

export const limits = {
  maxPerFlower: 151,
  maxStems: 201,
  maxCardLength: 320,
  maxSignatureLength: 40,
  maxQuantity: 20,
} as const;
