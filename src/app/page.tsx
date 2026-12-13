import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Star } from "lucide-react";
import { Hero } from "@/components/home/Hero";
import { ProductCard } from "@/components/shop/ProductCard";
import { WhatsAppIcon, WhatsAppLink } from "@/components/site/WhatsApp";
import { flowerPrices } from "@/config/pricing";
import { siteConfig } from "@/config/site";
import { collection } from "@/data/collection";
import { careSteps, faq, sampleReviews, trust } from "@/data/content";
import { flowers } from "@/data/flowers";
import { formatUSD } from "@/lib/pricing";

const featured = ["signature-bloom", "soft-morning", "winter-poetry"].map((s) => collection.find((c) => c.slug === s)!);

function SectionHead({ eyebrow, title, id, children }: { eyebrow: string; title: React.ReactNode; id: string; children?: React.ReactNode }) {
  return (
    <div className="grid gap-6 md:grid-cols-[1fr_minmax(0,420px)] md:items-end">
      <div>
        <p className="eyebrow text-muted">{eyebrow}</p>
        <h2 id={id} className="font-display mt-4 text-[clamp(42px,5.4vw,80px)]">
          {title}
        </h2>
      </div>
      {children && <div className="text-[15px] leading-relaxed text-charcoal/80 md:pb-3">{children}</div>}
    </div>
  );
}

export default function Home() {
  return (
    <main id="main">
      <Hero />

      {/* Collection */}
      <section aria-labelledby="collection-h" className="py-24 md:py-36">
        <div className="wrap">
          <SectionHead eyebrow="The collection" title={<>Six bouquets,<br />ready to send.</>} id="collection-h">
            <p>Each one is a starting point. Order it as it is, or open it in the builder and make it yours, stem by stem.</p>
            <Link href="/collection" className="link-draw mt-5 inline-flex min-h-11 items-center gap-2 text-[14px] font-semibold">
              See all six <ArrowRight className="h-4 w-4" strokeWidth={1.6} />
            </Link>
          </SectionHead>
          <div className="mt-16 grid gap-x-8 gap-y-14 md:grid-cols-12">
            <div className="md:col-span-7">
              <ProductCard item={featured[0]} ratio="aspect-[4/5] md:aspect-[6/7]" sizes="(max-width: 767px) 100vw, 58vw" />
            </div>
            <div className="grid gap-14 md:col-span-5 md:pt-40">
              <ProductCard item={featured[1]} ratio="aspect-[5/4]" sizes="(max-width: 767px) 100vw, 40vw" />
              <ProductCard item={featured[2]} ratio="aspect-[5/4]" sizes="(max-width: 767px) 100vw, 40vw" />
            </div>
          </div>
        </div>
      </section>

      {/* Builder */}
      <section aria-labelledby="build-h" className="bg-blush/55 py-24 md:py-36">
        <div className="wrap grid items-center gap-14 lg:grid-cols-2 lg:gap-20">
          <div className="photo-zoom relative aspect-[4/5] overflow-hidden lg:order-2">
            <Image src="/img/photo-f138226689.webp" alt="A florist's hands gathering stems at a work table" fill sizes="(max-width: 1023px) 100vw, 50vw" className="object-cover" />
          </div>
          <div>
            <p className="eyebrow text-muted">The 3D builder</p>
            <h2 id="build-h" className="font-display mt-4 text-[clamp(42px,5.4vw,80px)]">
              Built by you,
              <br />
              tied by hand.
            </h2>
            <ol className="mt-12 space-y-8">
              {[
                ["Choose your stems", `Six flowers, from ${formatUSD(Math.min(...Object.values(flowerPrices)))} a stem. Each one you add finds its place and the bouquet rearranges itself.`],
                ["Wrap and write", "Pick the paper, the ribbon colour and a card. Turn the bouquet, zoom in, change the light."],
                ["We tie it, you give it", "Your order goes to our florists with every stem listed, and arrives on the day you choose."],
              ].map(([t, d], i) => (
                <li key={t} className="grid grid-cols-[48px_1fr] gap-4 border-t border-charcoal/15 pt-6">
                  <span className="font-display text-[28px] leading-none text-champagne-deep">{String(i + 1).padStart(2, "0")}</span>
                  <div>
                    <h3 className="text-[16px] font-semibold">{t}</h3>
                    <p className="mt-1.5 text-[14.5px] leading-relaxed text-charcoal/75">{d}</p>
                  </div>
                </li>
              ))}
            </ol>
            <Link href="/builder" className="btn btn-primary mt-12">
              Start your bouquet
            </Link>
          </div>
        </div>
      </section>

      {/* Flowers */}
      <section aria-labelledby="flowers-h" className="py-24 md:py-36">
        <div className="wrap">
          <SectionHead eyebrow="The flowers" title="Six stems to choose from." id="flowers-h">
            <p>Each flower is modelled petal by petal in the builder: velvet roses, ruffled peonies, satin tulips, lilies with saffron stamens.</p>
          </SectionHead>
          <ul className="mt-16 grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-3 lg:grid-cols-6">
            {Object.values(flowers).map((f) => (
              <li key={f.id}>
                <Link href="/builder" className="photo-zoom group block">
                  <span className="relative block aspect-[3/4] overflow-hidden bg-paper">
                    <Image src={`${f.photo}-960.webp`} alt={f.name} fill sizes="(max-width: 767px) 50vw, (max-width: 1023px) 33vw, 16vw" className="object-cover" />
                  </span>
                  <span className="font-display mt-3 block text-[24px] leading-tight">{f.name}</span>
                  <span className="text-[13px] text-muted">{formatUSD(flowerPrices[f.id])} a stem</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Atelier */}
      <section id="atelier" aria-labelledby="atelier-h" className="bg-midnight py-24 text-ivory md:py-36">
        <div className="wrap grid items-center gap-14 lg:grid-cols-[1fr_1fr] lg:gap-20">
          <div className="grid grid-cols-2 gap-4">
            <div className="photo-zoom relative aspect-[3/4] overflow-hidden">
              <Image src="/img/photo-f77137053.webp" alt="Pink tulips in a woven basket" fill sizes="(max-width: 1023px) 50vw, 25vw" className="object-cover" />
            </div>
            <div className="photo-zoom relative mt-16 aspect-[3/4] overflow-hidden">
              <Image src="/img/photo-f61711770.webp" alt="A bride holding a bouquet of pink peonies and roses" fill sizes="(max-width: 1023px) 50vw, 25vw" className="object-cover" />
            </div>
          </div>
          <div>
            <p className="eyebrow text-ivory/60">The atelier</p>
            <h2 id="atelier-h" className="font-display mt-4 text-[clamp(42px,5.4vw,80px)]">
              A florist’s studio, <em className="italic text-champagne">online</em>.
            </h2>
            <div className="mt-8 max-w-[520px] space-y-4 text-[15.5px] leading-relaxed text-ivory/80">
              <p>{siteConfig.name} began with a simple idea: the person giving flowers should be able to choose them, not only a photograph of someone else’s bouquet.</p>
              <p>So we built a studio you can step into from anywhere. You choose the stems and see them come together; our florists tie exactly that, by hand, for birthdays, anniversaries, weddings and quiet Tuesdays.</p>
            </div>
            <Link href="/builder" className="btn btn-light mt-10">
              Create a bouquet
            </Link>
          </div>
        </div>
      </section>

      {/* Care & trust */}
      <section id="care" aria-labelledby="care-h" className="py-24 md:py-36">
        <div className="wrap">
          <SectionHead eyebrow="Care & delivery" title="What to expect." id="care-h">
            <p>Plain terms, no small print: what we promise, how delivery works and how to keep your flowers fresh for longer.</p>
          </SectionHead>
          <dl className="mt-16 grid gap-x-12 md:grid-cols-2 lg:grid-cols-3">
            {trust.map((t) => (
              <div key={t.title} className="border-t border-line py-7">
                <dt className="font-display text-[28px] leading-tight">{t.title}</dt>
                <dd className="mt-3 text-[14.5px] leading-relaxed text-charcoal/75">{t.text}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-14 grid gap-8 bg-paper p-8 md:grid-cols-[280px_1fr] md:p-12">
            <h3 className="font-display text-[34px] leading-tight">Caring for your bouquet</h3>
            <ol className="grid gap-5 sm:grid-cols-2">
              {careSteps.map((s, i) => (
                <li key={s} className="flex gap-4 text-[14.5px] leading-relaxed">
                  <span className="font-display text-[24px] leading-none text-champagne-deep">{i + 1}</span>
                  {s}
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* Reviews (sample) */}
      <section aria-labelledby="reviews-h" className="border-t border-line py-24 md:py-36">
        <div className="wrap">
          <SectionHead eyebrow="Reviews" title="In their words." id="reviews-h">
            <p className="inline-block border border-champagne/60 bg-champagne/10 px-3 py-2 text-[12.5px] text-charcoal/80">
              Sample content: these reviews show the layout and are not from real customers. Verified reviews will replace them after launch.
            </p>
          </SectionHead>
          <ul className="mt-16 grid gap-12 md:grid-cols-3">
            {sampleReviews.map((r) => (
              <li key={r.name}>
                <figure>
                  <div className="relative aspect-[4/3] overflow-hidden bg-paper">
                    <Image src={`${r.photo}-960.webp`} alt={r.photoAlt} fill sizes="(max-width: 767px) 100vw, 33vw" className="object-cover" />
                  </div>
                  <div className="mt-5 flex items-center gap-1" aria-label={`${r.rating} out of 5`}>
                    {Array.from({ length: 5 }, (_, i) => (
                      <Star key={i} className={`h-3.5 w-3.5 ${i < r.rating ? "fill-champagne-deep text-champagne-deep" : "text-charcoal/25"}`} strokeWidth={1.4} />
                    ))}
                  </div>
                  <blockquote className="font-display mt-4 text-[24px] leading-snug">“{r.text}”</blockquote>
                  <figcaption className="mt-4 flex flex-wrap items-center gap-x-3 text-[12.5px] text-muted">
                    <span className="font-semibold text-charcoal">{r.name}</span>
                    <time dateTime={r.date}>{new Date(r.date).toLocaleDateString("en-US", { month: "long", year: "numeric" })}</time>
                    <span>{r.verified ? "Verified purchase" : "Sample review"}</span>
                  </figcaption>
                </figure>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* FAQ */}
      <section aria-labelledby="faq-h" className="bg-paper py-24 md:py-36">
        <div className="wrap grid gap-12 lg:grid-cols-[1fr_1.3fr]">
          <div>
            <p className="eyebrow text-muted">Questions</p>
            <h2 id="faq-h" className="font-display mt-4 text-[clamp(42px,5.4vw,80px)]">Good to know.</h2>
          </div>
          <div className="border-b border-line">
            {faq.map((f) => (
              <details key={f.q} className="group border-t border-line">
                <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-6 py-5 text-[17px] font-medium [&::-webkit-details-marker]:hidden">
                  {f.q}
                  <span aria-hidden className="relative h-3 w-3 shrink-0">
                    <span className="absolute left-0 top-1/2 h-px w-3 bg-charcoal" />
                    <span className="absolute left-1/2 top-0 h-3 w-px bg-charcoal transition-transform duration-300 group-open:rotate-90" />
                  </span>
                </summary>
                <p className="max-w-[60ch] pb-6 text-[15px] leading-relaxed text-charcoal/75">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Contact */}
      <section id="contact" aria-labelledby="contact-h" className="py-24 md:py-36">
        <div className="wrap grid gap-12 lg:grid-cols-[1.2fr_1fr] lg:items-end">
          <div>
            <p className="eyebrow text-muted">Contact</p>
            <h2 id="contact-h" className="font-display mt-4 text-[clamp(48px,7vw,110px)]">
              Talk to a florist.
            </h2>
          </div>
          <div className="space-y-6">
            <p className="text-[15.5px] leading-relaxed text-charcoal/80">
              Questions about a bouquet, a wedding or a delivery date? Message us on WhatsApp: if you have built a bouquet or filled your bag, the message already lists it.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <WhatsAppLink className="btn btn-primary">
                <WhatsAppIcon /> Order via WhatsApp
              </WhatsAppLink>
              <a href={`mailto:${siteConfig.email}`} className="btn btn-quiet">
                Write an email
              </a>
            </div>
            <p className="text-[13px] text-muted">{siteConfig.hours}.</p>
          </div>
        </div>
      </section>
    </main>
  );
}
