/**
 * Brand and contact settings. Everything a shop owner is likely to change lives here.
 * Pricing lives in ./pricing.ts.
 */
export const siteConfig = {
  name: "FLEURÉ",
  tagline: "Flowers, made personal.",
  description:
    "A flower atelier where you build your bouquet stem by stem in 3D, see the price as you go, and order for delivery.",
  /** Canonical origin used for sitemap, Open Graph and structured data. Replace before launch. */
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://fleure.example",
  locale: "en",
  /**
   * PLACEHOLDER — no real number yet.
   * Set to the shop's WhatsApp number in international format, digits only (e.g. "15551234567").
   * While empty, WhatsApp opens with the order text and lets the visitor pick the contact.
   */
  whatsappNumber: "",
  /** PLACEHOLDER contact details: replace with the shop's real ones. */
  email: "hello@fleure.example",
  studio: "Studio address to be announced",
  hours: "Delivery slots are confirmed by the florist on WhatsApp",
  instagram: "", // add the profile URL once the account exists
} as const;

export type SiteConfig = typeof siteConfig;
