import Link from "next/link";
import { siteConfig } from "@/config/site";
import { photoCredits } from "@/data/credits";
import { WhatsAppIcon, WhatsAppLink } from "./WhatsApp";

export function Footer() {
  return (
    <footer className="bg-midnight text-ivory">
      <div className="wrap grid gap-12 py-16 md:grid-cols-[1.4fr_1fr_1fr] md:py-20">
        <div>
          <p className="font-display text-[44px] tracking-[0.16em]">{siteConfig.name}</p>
          <p className="mt-3 max-w-sm text-[14px] leading-relaxed text-ivory/70">{siteConfig.tagline} Bouquets built by you, tied by hand by our florists, delivered the next day.</p>
        </div>
        <nav aria-label="Footer">
          <p className="eyebrow text-ivory/60">Shop</p>
          <ul className="mt-4 space-y-1 text-[14px]">
            <li><Link className="link-draw inline-block py-1.5" href="/builder">Create a bouquet</Link></li>
            <li><Link className="link-draw inline-block py-1.5" href="/collection">The collection</Link></li>
            <li><Link className="link-draw inline-block py-1.5" href="/checkout">Checkout</Link></li>
            <li><Link className="link-draw inline-block py-1.5" href="/#care">Care & delivery</Link></li>
          </ul>
        </nav>
        <div>
          <p className="eyebrow text-ivory/60">Contact</p>
          <ul className="mt-4 space-y-1 text-[14px]">
            <li>
              <WhatsAppLink className="link-draw inline-flex items-center gap-2 py-1.5">
                <WhatsAppIcon /> WhatsApp
              </WhatsAppLink>
            </li>
            <li><a className="link-draw inline-block py-1.5" href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a></li>
            <li className="py-1.5 text-ivory/70">{siteConfig.hours}</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-ivory/10">
        <div className="wrap flex flex-col gap-3 py-6 text-[11.5px] leading-relaxed text-ivory/55 md:flex-row md:justify-between">
          <p>© {new Date().getFullYear()} {siteConfig.name}. Prices in US dollars, delivery included in every total.</p>
          <p className="max-w-3xl md:text-right">{photoCredits}</p>
        </div>
      </div>
    </footer>
  );
}
