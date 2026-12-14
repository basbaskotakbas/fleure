import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductActions, ProductPreview } from "@/components/shop/ProductActions";
import { ProductCard } from "@/components/shop/ProductCard";
import { packagingOptions, ribbonColors, flowerPrices } from "@/config/pricing";
import { papers } from "@/config/letters";
import { siteConfig } from "@/config/site";
import { collection, findItem, lines, recipeText } from "@/data/collection";
import { availability, flowerLabel, flowers } from "@/data/flowers";
import { countByFlower } from "@/lib/bouquet";
import { bouquetPrice, formatUSD } from "@/lib/pricing";
import type { FlowerId } from "@/config/pricing";

export function generateStaticParams() {
  return collection.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/collection/[slug]">): Promise<Metadata> {
  const item = findItem((await params).slug);
  if (!item) return {};
  return {
    title: `${item.name}: ${item.tagline}`,
    description: `${item.description} ${recipeText(item)}. ${formatUSD(item.price)}.`,
    alternates: { canonical: `/collection/${item.slug}` },
    openGraph: { images: [{ url: `${item.image}-960.webp`, alt: `${item.name}: ${recipeText(item)}` }] },
  };
}

export default async function ProductPage({ params }: PageProps<"/collection/[slug]">) {
  const item = findItem((await params).slug);
  if (!item) notFound();
  const counts = countByFlower(item.config) as Record<FlowerId, number>;
  const price = bouquetPrice(item.config);
  const outOfSeason = (Object.keys(counts) as FlowerId[]).filter((f) => !availability(f).inSeason);
  const related = collection.filter((c) => c.line === item.line && c.slug !== item.slug).slice(0, 3);
  const card = item.config.card;
  // Only facts we hold go into structured data: name, description, image, brand, price. No rating, no stock claim.
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: item.name,
    description: item.description,
    image: `${siteConfig.url}${item.image}.webp`,
    brand: { "@type": "Brand", name: siteConfig.name },
    offers: { "@type": "Offer", price: (item.price / 100).toFixed(2), priceCurrency: "USD", url: `${siteConfig.url}/collection/${item.slug}` },
  };

  return (
    <main id="main" className="pb-28 pt-[calc(var(--header-h)+32px)]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <div className="wrap">
        <nav aria-label="Breadcrumb" className="text-[12.5px] text-muted">
          <Link href="/collection" className="link-draw">Collection</Link> <span aria-hidden>/</span> {lines[item.line].name} <span aria-hidden>/</span>{" "}
          <span aria-current="page">{item.name}</span>
        </nav>
        <div className="mt-8 grid gap-12 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
          <div className="grid grid-cols-2 gap-3">
            <div className="relative col-span-2 aspect-[4/5] overflow-hidden bg-paper">
              <Image src={`${item.image}.webp`} alt={`${item.name}: ${recipeText(item)}`} fill priority sizes="(max-width: 1023px) 100vw, 55vw" className="object-cover" />
            </div>
            <div className="relative aspect-[4/5] overflow-hidden bg-paper">
              <Image src={`${item.imageDetail}-960.webp`} alt={`${item.name}, the blooms close up`} fill sizes="(max-width: 1023px) 50vw, 28vw" className="object-cover" />
            </div>
            <div className="relative aspect-[4/5] overflow-hidden bg-paper">
              <Image src={`${item.imageTop}-960.webp`} alt={`${item.name}, seen from above`} fill sizes="(max-width: 1023px) 50vw, 28vw" className="object-cover" />
            </div>
          </div>
          <div className="lg:sticky lg:top-[calc(var(--header-h)+32px)] lg:self-start">
            <p className="eyebrow text-muted">{lines[item.line].name}</p>
            <h1 className="font-display mt-3 text-[clamp(48px,6vw,84px)]">{item.name}</h1>
            <p className="mt-2 text-[15px] text-muted">{item.tagline}</p>
            <p className="mt-4 text-[24px] font-semibold tabular-nums">{formatUSD(item.price)}</p>
            <p className="mt-6 max-w-[52ch] text-[15.5px] leading-relaxed text-charcoal/80">{item.description}</p>

            <h2 className="eyebrow mt-9 text-muted">The recipe · {item.stems} stems</h2>
            <ul className="mt-3 divide-y divide-line border-y border-line text-[14px]">
              {(Object.keys(counts) as FlowerId[]).map((f) => (
                <li key={f} className="flex items-center gap-3 py-2.5">
                  <span className="h-3 w-3 shrink-0 rounded-full ring-1 ring-charcoal/15" style={{ background: flowers[f].swatch }} />
                  <span className="flex-1">{flowerLabel(f, counts[f])}</span>
                  <span className="tabular-nums text-muted">{formatUSD(flowerPrices[f] * counts[f])}</span>
                </li>
              ))}
              <li className="flex gap-3 py-2.5">
                <span className="flex-1 pl-6">{packagingOptions[item.config.packaging].name}</span>
                <span className="tabular-nums text-muted">{formatUSD(price.packaging)}</span>
              </li>
              {price.lines.map((l) => (
                <li key={l.label} className="flex gap-3 py-2.5">
                  <span className="flex-1 pl-6">{l.label}</span>
                  <span className="tabular-nums text-muted">{formatUSD(l.amount)}</span>
                </li>
              ))}
            </ul>

            <dl className="mt-6 grid grid-cols-[130px_1fr] gap-y-3 text-[14px]">
              <dt className="text-muted">Size</dt>
              <dd>
                {item.size.name}, about {item.size.widthCm} cm across
              </dd>
              <dt className="text-muted">Ribbon</dt>
              <dd>{item.config.ribbon.enabled ? `${ribbonColors[item.config.ribbon.color].name} silk` : "None"}</dd>
              <dt className="text-muted">Card</dt>
              <dd>{card.enabled ? `${papers[card.paper].name}${card.message ? `, “${card.message}”` : ""}. Write your own in the letter studio.` : "Add a hand-written card in the letter studio"}</dd>
              <dt className="text-muted">Availability</dt>
              <dd>
                {outOfSeason.length
                  ? `${outOfSeason.map((f) => flowers[f].plural).join(", ")} ${outOfSeason.length === 1 ? "is" : "are"} out of season now: the florist confirms or suggests the closest match before you pay.`
                  : "Every flower in this recipe is in season. The florist confirms your order and date."}
              </dd>
              <dt className="text-muted">Delivery</dt>
              <dd>Chosen at checkout: from $10, or collect it free from the studio.</dd>
            </dl>
            <div className="mt-8">
              <ProductActions item={item} />
            </div>
          </div>
        </div>

        <section aria-labelledby="preview-h" className="mt-24">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 id="preview-h" className="font-display text-[clamp(36px,4.5vw,60px)]">{item.name}, in 3D.</h2>
            <Link href={`/builder?preset=${item.slug}`} className="link-draw min-h-11 py-3 text-[14px] font-semibold">
              Load it into the builder
            </Link>
          </div>
          <div className="mt-8 h-[70svh] min-h-[420px] overflow-hidden">
            <ProductPreview item={item} />
          </div>
        </section>

        {related.length > 0 && (
          <section aria-labelledby="related-h" className="mt-24">
            <h2 id="related-h" className="font-display text-[clamp(32px,3.6vw,48px)]">More from the {lines[item.line].name}</h2>
            <div className="mt-8 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((c) => (
                <ProductCard key={c.slug} item={c} sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 33vw" />
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
