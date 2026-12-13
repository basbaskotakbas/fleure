import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";
import { collection } from "@/data/collection";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteConfig.url;
  return [
    { url: `${base}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/builder`, changeFrequency: "monthly", priority: 0.9 },
    { url: `${base}/collection`, changeFrequency: "weekly", priority: 0.9 },
    ...collection.map((c) => ({ url: `${base}/collection/${c.slug}`, changeFrequency: "monthly" as const, priority: 0.7 })),
  ];
}
