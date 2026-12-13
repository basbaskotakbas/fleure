import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductActions, ProductPreview } from "@/components/shop/ProductActions";
import { packagingOptions, ribbonColors } from "@/config/pricing";
import { siteConfig } from "@/config/site";
import { collection, findItem } from "@/data/collection";
import { flowerLabel } from "@/data/flowers";
import { countByFlower } from "@/lib/bouquet";
import { formatUSD } from "@/lib/pricing";

export function generateStaticParams() {
  return collection.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/collection/[slug]">): Promise<Metadata> {
  const item = findItem((await params).slug);
  if (!item) return {};
  return {
    title: `${item.name}: ${item.line}`,
    description: `${item.description} ${formatUSD(item.price)} plus $10 delivery.`,
    alternates: { canonical: `/collection/${item.slug}` },
    openGraph: { images: [{ url: `${item.photo}.webp`, alt: item.photoAlt }] },
  };
}

export default async function ProductPage({ params }: PageProps<"/collection/[slug]">) {
  const item = findItem((await params).slug);
  if (!item) notFound();
  const counts = countByFlower(item.config);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: item.name,
    description: item.description,
    image: `${siteConfig.url}${item.photo}.webp`,
    brand: { "@type": "Brand", name: siteConfig.name },
    offers: {
      "@type": "Offer",
      price: (item.price / 100).toFixed(2),
      priceCurrency: "USD",
      url: `${siteConfig.url}/collection/${item.slug}`,
    },
  };

  return (
    <main id="main" className="pb-28 pt-[calc(var(--header-h)+32px)]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <div className="wrap">
        <nav aria-label="Breadcrumb" className="text-[12.5px] text-muted">
          <Link href="/collection" className="link-draw">Collection</Link> <span aria-hidden>/</span> <span aria-current="page">{item.name}</span>
        </nav>
        <div className="mt-8 grid gap-12 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
            <div className="relative aspect-[4/5] overflow-hidden bg-paper sm:col-span-2 lg:col-span-1 xl:col-span-2">
              <Image src={`${item.photo}.webp`} alt={item.photoAlt} fill priority sizes="(max-width: 1023px) 100vw, 55vw" className="object-cover" />
            </div>
          </div>
          <div className="lg:sticky lg:top-[calc(var(--header-h)+32px)] lg:self-start">
            <p className="eyebrow text-muted">{item.occasions.join(" · ")}</p>
            <h1 className="font-display mt-3 text-[clamp(48px,6vw,84px)]">{item.name}</h1>
            <p className="mt-3 text-[22px] font-semibold tabular-nums">{formatUSD(item.price)}</p>
            <p className="mt-6 max-w-[52ch] text-[15.5px] leading-relaxed text-charcoal/80">{item.description}</p>
            <dl className="mt-8 grid grid-cols-[120px_1fr] gap-y-3 border-t border-line pt-6 text-[14px]">
              <dt className="text-muted">Flowers</dt>
              <dd>{Object.entries(counts).map(([id, n]) => flowerLabel(id as never, n!)).join(", ")}</dd>
              <dt className="text-muted">Wrap</dt>
              <dd>{packagingOptions[item.config.packaging].name}</dd>
              <dt className="text-muted">Ribbon</dt>
              <dd>{item.config.ribbon.enabled ? ribbonColors[item.config.ribbon.color].name : "None"}</dd>
              <dt className="text-muted">Card</dt>
              <dd>{item.config.card.enabled ? (item.config.card.message ? `Included: “${item.config.card.message}”` : "Included, write your own") : "Not included"}</dd>
              <dt className="text-muted">Size</dt>
              <dd>{item.size}</dd>
              <dt className="text-muted">Delivery</dt>
              <dd>$10, from tomorrow</dd>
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
              Open it in the builder
            </Link>
          </div>
          <div className="mt-8 h-[70svh] min-h-[420px] overflow-hidden">
            <ProductPreview item={item} />
          </div>
        </section>
      </div>
    </main>
  );
}
