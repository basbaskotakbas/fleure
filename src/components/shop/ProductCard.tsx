"use client";

import Image from "next/image";
import Link from "next/link";
import { Heart } from "lucide-react";
import type { CollectionItem } from "@/data/collection";
import { formatUSD } from "@/lib/pricing";
import { useCart } from "@/store/cart";

export function FavoriteButton({ slug, name, className = "" }: { slug: string; name: string; className?: string }) {
  const fav = useCart((s) => s.favorites.includes(slug));
  return (
    <button
      type="button"
      aria-pressed={fav}
      aria-label={fav ? `Remove ${name} from favourites` : `Save ${name} to favourites`}
      onClick={() => useCart.getState().toggleFavorite(slug)}
      className={`flex h-11 w-11 items-center justify-center rounded-full bg-ivory/85 backdrop-blur transition-transform hover:-translate-y-0.5 ${className}`}
    >
      <Heart className={`h-[18px] w-[18px] ${fav ? "fill-charcoal" : ""}`} strokeWidth={1.4} />
    </button>
  );
}

export function ProductCard({ item, ratio = "aspect-[4/5]", sizes = "(max-width: 767px) 100vw, 33vw", priority = false }: { item: CollectionItem; ratio?: string; sizes?: string; priority?: boolean }) {
  return (
    <article className="group relative">
      <div className={`photo-zoom relative overflow-hidden bg-paper ${ratio}`}>
        <Link href={`/collection/${item.slug}`} aria-label={`${item.name}, ${formatUSD(item.price)}`} className="absolute inset-0">
          <Image src={`${item.photo}.webp`} alt={item.photoAlt} fill sizes={sizes} className="object-cover" priority={priority} />
        </Link>
        <FavoriteButton slug={item.slug} name={item.name} className="absolute right-3 top-3" />
      </div>
      <div className="mt-4 flex items-start justify-between gap-4">
        <div>
          <h3 className="font-display text-[28px] leading-none">
            <Link href={`/collection/${item.slug}`} className="link-draw">
              {item.name}
            </Link>
          </h3>
          <p className="mt-2 text-[13.5px] text-muted">{item.line}</p>
        </div>
        <p className="pt-1 text-[15px] font-semibold tabular-nums">{formatUSD(item.price)}</p>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
        <button
          type="button"
          className="btn btn-primary min-h-11 px-5"
          onClick={() => useCart.getState().add({ name: item.name, config: item.config, slug: item.slug })}
        >
          Add to bag
        </button>
        <Link href={`/builder?preset=${item.slug}`} className="link-draw min-h-11 py-3 text-[13.5px] font-medium">
          Customise this bouquet
        </Link>
      </div>
    </article>
  );
}
