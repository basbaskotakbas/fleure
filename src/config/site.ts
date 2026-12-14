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
  /** Shop WhatsApp, international format, digits only (8 778 968 0645 in Kazakhstan = +7 778 968 0645). */
  whatsappNumber: "77789680645",
  /** PLACEHOLDER contact details: replace with the shop's real ones. */
  email: "hello@fleure.example",
  studio: "Studio address to be announced",
  hours: "Delivery slots are confirmed by the florist on WhatsApp",
  instagram: "", // add the profile URL once the account exists
} as const;

export type SiteConfig = typeof siteConfig;
