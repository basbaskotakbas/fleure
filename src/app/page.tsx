import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { GrandGestures } from "@/components/home/GrandGestures";
import { Hero } from "@/components/home/Hero";
import { LetFlowersSpeak } from "@/components/home/LetFlowersSpeak";
import { LetterTeaser } from "@/components/home/LetterTeaser";
import { Assembly, Bloom } from "@/components/home/ScrollMoments";
import { ProductCard } from "@/components/shop/ProductCard";
import { WhatsAppIcon, WhatsAppLink } from "@/components/site/WhatsApp";
import { DELIVERY_METHOD_IDS, deliveryMethods } from "@/config/delivery";
import { siteConfig } from "@/config/site";
import { collection, findItem } from "@/data/collection";
import { careSteps, faq, sampleReviews } from "@/data/content";
import { flowers } from "@/data/flowers";
import { formatUSD } from "@/lib/pricing";
import { trackingSteps } from "@/lib/tracking";

const signature = collection.filter((c) => c.line === "signature");
const seasonal = collection.filter((c) => c.line === "seasonal");
const authored = [...collection.filter((c) => c.line === "grand"), ...signature.slice(3)];

function SectionHead({ eyebrow, title, id, children, light = false }: { eyebrow: string; title: React.ReactNode; id: string; children?: React.ReactNode; light?: boolean }) {
  return (
    <div className="grid gap-6 md:grid-cols-[1fr_minmax(0,420px)] md:items-end">
      <div>
        <p className={`eyebrow ${light ? "text-champagne" : "text-muted"}`}>{eyebrow}</p>
        <h2 id={id} className="font-display mt-4 text-[clamp(42px,5.4vw,80px)]">
          {title}
        </h2>
      </div>
      {children && <div className={`text-[15px] leading-relaxed md:pb-3 ${light ? "text-ivory/75" : "text-charcoal/80"}`}>{children}</div>}
    </div>
  );
}

export default function Home() {
  const lead = findItem("parisian-romance")!;
  return (
    <main id="main">
      <Hero />

      {/* Signature collection */}
      <section aria-labelledby="signature-h" className="py-24 md:py-36">
        <div className="wrap">
          <SectionHead eyebrow="Signature collection" title={<>Composed with<br />intention.</>} id="signature-h">
            <p>Each bouquet is built around one feeling, with an exact recipe: you receive the stems you see.</p>
            <Link href="/collection" className="link-draw mt-5 inline-flex min-h-11 items-center gap-2 text-[14px] font-semibold">
              See all {collection.length} bouquets <ArrowRight className="h-4 w-4" strokeWidth={1.6} />
            </Link>
          </SectionHead>
          <div className="mt-16 grid gap-x-8 gap-y-14 md:grid-cols-12">
            <div className="md:col-span-7">
              <ProductCard item={lead} ratio="aspect-[4/5] md:aspect-[6/7]" sizes="(max-width: 767px) 100vw, 58vw" />
            </div>
            <div className="grid gap-14 md:col-span-5 md:pt-40">
              {signature.filter((c) => c.slug !== lead.slug).slice(0, 2).map((c) => (
                <ProductCard key={c.slug} item={c} ratio="aspect-[5/4]" sizes="(max-width: 767px) 100vw, 40vw" />
              ))}
            </div>
          </div>
        </div>
      </section>

      <Bloom />

      <GrandGestures />

      <LetFlowersSpeak />

      {/* Authored compositions */}
      <section aria-labelledby="authored-h" className="py-24 md:py-36">
        <div className="wrap">
          <SectionHead eyebrow="Authored compositions" title="The florist’s hand." id="authored-h">
            <p>Larger, rarer pieces: orchids with velvet roses, peonies and lisianthus in silk, a hundred blooms in one dome.</p>
          </SectionHead>
        </div>
        <ul className="wrap mt-14 flex snap-x snap-mandatory gap-6 overflow-x-auto pb-4 [scrollbar-width:thin]">
          {authored.map((c) => (
            <li key={c.slug} className="w-[78vw] shrink-0 snap-start sm:w-[44vw] lg:w-[30vw] xl:w-[25vw]">
              <ProductCard item={c} sizes="(max-width: 639px) 78vw, (max-width: 1023px) 44vw, 30vw" />
            </li>
          ))}
        </ul>
      </section>

      <Assembly />

      {/* Builder */}
      <section aria-labelledby="build-h" className="py-24 md:py-36">
        <div className="wrap grid items-center gap-14 lg:grid-cols-2 lg:gap-20">
          <div className="photo-zoom relative aspect-[4/5] overflow-hidden lg:order-2">
            <Image src="/img/photo-f138226682.webp" alt="A florist's hands gathering stems at a work table" fill sizes="(max-width: 1023px) 100vw, 50vw" className="object-cover" />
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
                ["Choose from 41 flowers", `Roses, peonies, orchids, ranunculus, anemones and ${Object.keys(flowers).length - 5} more, with greenery. Each stem finds its place by its role in the bouquet.`],
                ["Choose a size", "Petite, Classic, Grand, Luxury or Signature. A hundred and one roses are a hundred and one stems, in 3D and in the order."],
                ["Wrap, write, send", "Paper, ribbon and a hand-written card from the letter studio. The florist ties exactly what you built."],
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
              Open the 3D builder
            </Link>
          </div>
        </div>
      </section>

      <LetterTeaser />

      {/* Seasonal winter */}
      <section aria-labelledby="winter-h" className="bg-[#E9EEF2] py-24 md:py-36">
        <div className="wrap">
          <SectionHead eyebrow="Seasonal · Winter" title={<>White, frost<br />and evergreen.</>} id="winter-h">
            <p>Bouquets for the cold months, in snow-white paper with silver fir and eucalyptus. Open any one in the builder and the snow comes with it.</p>
          </SectionHead>
          <div className="mt-14 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-4">
            {seasonal.map((c) => (
              <ProductCard key={c.slug} item={c} sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 25vw" />
            ))}
          </div>
        </div>
      </section>

      {/* Delivery */}
      <section id="care" aria-labelledby="delivery-h" className="bg-midnight py-24 text-ivory md:py-36">
        <div className="wrap">
          <SectionHead eyebrow="Delivery" title={<>Beautifully<br /><em className="italic text-champagne">delivered</em>.</>} id="delivery-h" light>
            <p>Every price is shown before you order: nothing is added later. The florist confirms your slot on WhatsApp before the bouquet is made.</p>
          </SectionHead>
          <ul className="mt-14 grid gap-px bg-ivory/15 sm:grid-cols-2 lg:grid-cols-5">
            {DELIVERY_METHOD_IDS.map((id) => {
              const m = deliveryMethods[id];
              return (
                <li key={id} className="bg-midnight p-6 lg:p-7">
                  <p className="font-display text-[34px] leading-none text-champagne">{m.price ? formatUSD(m.price) : "Free"}</p>
                  <h3 className="mt-4 text-[15px] font-semibold">{m.name}</h3>
                  <p className="mt-2 text-[13.5px] leading-relaxed text-ivory/65">{m.note}</p>
                </li>
              );
            })}
          </ul>
          <div className="mt-16 grid gap-10 lg:grid-cols-2">
            <div>
              <h3 className="font-display text-[32px]">After you order</h3>
              <ol className="mt-6 grid gap-3 text-[14.5px]">
                {trackingSteps.map((s, i) => (
                  <li key={s.id} className="flex items-center gap-4">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full border border-ivory/25 text-[12px] tabular-nums">{i + 1}</span>
                    {s.label}
                  </li>
                ))}
              </ol>
              <p className="mt-5 max-w-[48ch] text-[13px] leading-relaxed text-ivory/60">The florist sends you each step on WhatsApp. Live tracking on the site arrives when the shop connects its courier system.</p>
            </div>
            <div>
              <h3 className="font-display text-[32px]">Caring for your bouquet</h3>
              <ol className="mt-6 grid gap-4 text-[14.5px] leading-relaxed">
                {careSteps.map((s, i) => (
                  <li key={s} className="flex gap-4">
                    <span className="font-display text-[24px] leading-none text-champagne">{i + 1}</span>
                    {s}
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </section>

      {/* Stories (sample) */}
      <section aria-labelledby="reviews-h" className="py-24 md:py-36">
        <div className="wrap">
          <SectionHead eyebrow="Stories" title={<>Flowers. Feelings.<br />Memories.</>} id="reviews-h">
            <p className="inline-block border border-champagne/60 bg-champagne/10 px-3 py-2 text-[12.5px] text-charcoal/80">
              Sample content: these stories show the layout and are not from real customers. Verified reviews replace them after launch.
            </p>
          </SectionHead>
          <ul className="mt-16 grid gap-12 md:grid-cols-3">
            {sampleReviews.map((r) => (
              <li key={r.name}>
                <figure>
                  <div className="relative aspect-[4/3] overflow-hidden bg-paper">
                    <Image src={`${r.photo}-960.webp`} alt={r.photoAlt} fill sizes="(max-width: 767px) 100vw, 33vw" className="object-cover" />
                  </div>
                  <blockquote className="font-display mt-5 text-[24px] leading-snug">“{r.text}”</blockquote>
                  <figcaption className="mt-4 text-[12.5px] text-muted">
                    <span className="font-semibold text-charcoal">{r.name}</span> · Sample story
                  </figcaption>
                </figure>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* About */}
      <section id="atelier" aria-labelledby="atelier-h" className="bg-paper py-24 md:py-36">
        <div className="wrap grid items-center gap-14 lg:grid-cols-[1fr_1fr] lg:gap-20">
          <div className="grid grid-cols-2 gap-4">
            <div className="photo-zoom relative aspect-[3/4] overflow-hidden">
              <Image src="/img/photo-f138226687.webp" alt="A florist trimming stems in the studio" fill sizes="(max-width: 1023px) 50vw, 25vw" className="object-cover" />
            </div>
            <div className="photo-zoom relative mt-16 aspect-[3/4] overflow-hidden">
              <Image src="/img/photo-f61711770.webp" alt="A bride holding a bouquet of pink peonies and roses" fill sizes="(max-width: 1023px) 50vw, 25vw" className="object-cover" />
            </div>
          </div>
          <div>
            <p className="eyebrow text-muted">The atelier</p>
            <h2 id="atelier-h" className="font-display mt-4 text-[clamp(42px,5.4vw,80px)]">
              A florist’s studio, <em className="italic text-champagne-deep">online</em>.
            </h2>
            <div className="mt-8 max-w-[520px] space-y-4 text-[15.5px] leading-relaxed text-charcoal/80">
              <p>{siteConfig.name} began with a simple idea: the person giving flowers should choose them, not only a photograph of someone else’s bouquet.</p>
              <p>So we built a studio you can step into from anywhere. You choose the stems and see them come together; our florists tie exactly that, by hand, for birthdays, anniversaries, weddings and quiet Tuesdays.</p>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section aria-labelledby="faq-h" className="py-24 md:py-36">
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
      <section id="contact" aria-labelledby="contact-h" className="border-t border-line py-24 md:py-36">
        <div className="wrap grid gap-12 lg:grid-cols-[1.2fr_1fr] lg:items-end">
          <div>
            <p className="eyebrow text-muted">Contact</p>
            <h2 id="contact-h" className="font-display mt-4 text-[clamp(48px,7vw,110px)]">Talk to a florist.</h2>
          </div>
          <div className="space-y-6">
            <p className="text-[15.5px] leading-relaxed text-charcoal/80">
              Questions about a bouquet, a wedding or a delivery date? Message us on WhatsApp: if you have built a bouquet or filled your bag, the message already lists it.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <WhatsAppLink className="btn btn-primary">
                <WhatsAppIcon /> Order via WhatsApp
              </WhatsAppLink>
              <a href={`mailto:${siteConfig.email}`} className="btn btn-quiet">Write an email</a>
            </div>
            <p className="text-[13px] text-muted">{siteConfig.hours}.</p>
          </div>
        </div>
      </section>
    </main>
  );
}
