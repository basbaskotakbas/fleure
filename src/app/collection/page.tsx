import type { Metadata } from "next";
import Link from "next/link";
import { CollectionGrid } from "@/components/shop/CollectionGrid";

export const metadata: Metadata = {
  title: "The collection: 18 hand-tied bouquets to send or customise",
  description: "Eighteen hand-tied bouquets, from 11 red roses to 151, signature compositions and winter flowers. Order as they are or change every stem in the 3D builder.",
  alternates: { canonical: "/collection" },
};

export default function CollectionPage() {
  return (
    <main id="main" className="pb-28 pt-[calc(var(--header-h)+56px)] md:pt-[calc(var(--header-h)+88px)]">
      <div className="wrap">
        <div className="grid gap-6 md:grid-cols-[1fr_minmax(0,400px)] md:items-end">
          <div>
            <p className="eyebrow text-muted">The collection</p>
            <h1 className="font-display mt-4 text-[clamp(48px,7vw,104px)]">Bouquets for every reason.</h1>
          </div>
          <p className="text-[15px] leading-relaxed text-charcoal/80 md:pb-4">
            Eighteen bouquets, each with an exact recipe. Order one as it is, or open it in the <Link href="/builder" className="link-draw font-medium">3D builder</Link> to change the flowers, the wrap or the card. Delivery from $10, or collect it free from the studio.
          </p>
        </div>
        <div className="mt-14">
          <CollectionGrid />
        </div>
      </div>
    </main>
  );
}
