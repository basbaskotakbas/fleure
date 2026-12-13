"use client";

import Link from "next/link";
import { useState } from "react";
import { limits } from "@/config/pricing";
import type { CollectionItem } from "@/data/collection";
import { formatUSD } from "@/lib/pricing";
import { buildWhatsAppMessage } from "@/lib/whatsapp";
import { useCart } from "@/store/cart";
import { WhatsAppIcon, WhatsAppLink } from "../site/WhatsApp";
import { SceneSlot } from "../three/SceneSlot";
import { Quantity } from "./Quantity";
import { FavoriteButton } from "./ProductCard";

export function ProductActions({ item }: { item: CollectionItem }) {
  const [qty, setQty] = useState(1);
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        <Quantity value={qty} min={1} max={limits.maxQuantity} label={`Quantity of ${item.name}`} onChange={setQty} />
        <button type="button" className="btn btn-primary flex-1" onClick={() => useCart.getState().add({ name: item.name, config: item.config, slug: item.slug, quantity: qty })}>
          Add to bag · {formatUSD(item.price * qty)}
        </button>
        <FavoriteButton slug={item.slug} name={item.name} className="ring-1 ring-line" />
      </div>
      <Link href={`/builder?preset=${item.slug}`} className="btn btn-quiet w-full">
        Customise this bouquet in 3D
      </Link>
      <WhatsAppLink message={buildWhatsAppMessage({ items: [{ name: item.name, quantity: qty, config: item.config }] })} className="btn w-full text-[13.5px] text-sage hover:bg-sage/10">
        <WhatsAppIcon /> Order via WhatsApp
      </WhatsAppLink>
    </div>
  );
}

export function ProductPreview({ item }: { item: CollectionItem }) {
  return (
    <SceneSlot config={item.config} theme={item.theme} snow={item.theme === "winter"} mode="preview" className="h-full w-full" label={`${item.name} in 3D, turning slowly`} />
  );
}
