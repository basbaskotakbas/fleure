"use client";

import Image from "next/image";
import { Plus } from "lucide-react";
import { FLOWER_IDS, flowerPrices, limits } from "@/config/pricing";
import { flowers } from "@/data/flowers";
import { countByFlower } from "@/lib/bouquet";
import { formatUSD } from "@/lib/pricing";
import { useBuilder } from "@/store/builder";
import { Quantity } from "../shop/Quantity";

export function FlowerCatalog({ layout = "list" }: { layout?: "list" | "grid" }) {
  const config = useBuilder((s) => s.config);
  const { add, setCount } = useBuilder.getState();
  const counts = countByFlower(config);
  const full = config.stems.length >= limits.maxStems;

  return (
    <ul className={layout === "grid" ? "grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-3" : "divide-y divide-line"}>
      {FLOWER_IDS.map((id) => {
        const f = flowers[id];
        const n = counts[id] ?? 0;
        const atMax = n >= limits.maxPerFlower || full;
        return (
          <li key={id} className={layout === "grid" ? "" : "flex items-center gap-4 py-3.5"}>
            <button
              type="button"
              onClick={() => add(id)}
              disabled={atMax}
              className={`photo-zoom group relative block shrink-0 overflow-hidden bg-paper disabled:cursor-not-allowed ${layout === "grid" ? "aspect-[4/3] w-full" : "h-[76px] w-[64px]"}`}
              aria-label={`Add one ${f.name}, ${formatUSD(flowerPrices[id])}`}
            >
              <Image src={`${f.photo}-500.webp`} alt="" fill sizes="(max-width: 1023px) 45vw, 64px" className="object-cover" />
              <span className="absolute inset-0 flex items-center justify-center bg-charcoal/0 text-ivory opacity-0 transition-all duration-300 group-hover:bg-charcoal/25 group-hover:opacity-100">
                <Plus className="h-5 w-5" strokeWidth={1.6} />
              </span>
              {n > 0 && (
                <span className="absolute left-1.5 top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-ivory px-1 text-[10.5px] font-semibold tabular-nums text-charcoal shadow-sm">
                  {n}
                </span>
              )}
            </button>
            <div className={layout === "grid" ? "mt-2.5 flex items-start justify-between gap-2" : "min-w-0 flex-1"}>
              <div className="min-w-0">
                <p className="font-display text-[21px] leading-tight">{f.name}</p>
                <p className="text-[12px] text-muted">
                  {formatUSD(flowerPrices[id])} <span className="hidden sm:inline">· {f.note}</span>
                </p>
              </div>
              {layout === "list" && (
                <div className="mt-2">
                  <Quantity value={n} max={atMax ? n : limits.maxPerFlower} label={f.plural} onChange={(v) => setCount(id, v)} size="sm" />
                </div>
              )}
            </div>
            {layout === "grid" && (
              <div className="mt-2">
                <Quantity value={n} max={atMax ? n : limits.maxPerFlower} label={f.plural} onChange={(v) => setCount(id, v)} size="sm" />
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
