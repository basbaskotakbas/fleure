"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";
import { limits } from "@/config/pricing";
import { findItem } from "@/data/collection";
import { bouquetPrice, formatUSD, orderTotals } from "@/lib/pricing";
import { buildWhatsAppMessage } from "@/lib/whatsapp";
import { useBuilder } from "@/store/builder";
import { useCart, type CartItem } from "@/store/cart";
import { WhatsAppIcon, WhatsAppLink } from "../site/WhatsApp";
import { BouquetThumb } from "./BouquetThumb";
import { summarize } from "./BouquetSummary";
import { Quantity } from "./Quantity";

export function CartLine({ item, compact = false, onEdit }: { item: CartItem; compact?: boolean; onEdit?: () => void }) {
  const { setQuantity, remove } = useCart.getState();
  const preset = item.slug ? findItem(item.slug) : undefined;
  const s = summarize(item.config);
  const unit = bouquetPrice(item.config).total;
  return (
    <li className="flex gap-4 border-b border-line py-5">
      <div className="relative h-24 w-20 shrink-0 overflow-hidden bg-paper">
        {preset ? (
          <Image src={`${preset.photo}-500.webp`} alt="" fill sizes="80px" className="object-cover" />
        ) : (
          <BouquetThumb config={item.config} className="h-full w-full p-1.5" title={`${item.name} preview`} />
        )}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="font-display text-[22px] leading-tight">{item.name}</h3>
          <span className="text-[14px] font-semibold tabular-nums">{formatUSD(unit * item.quantity)}</span>
        </div>
        <p className="mt-1 text-[12.5px] leading-relaxed text-muted">{s.flowers}</p>
        {!compact && <p className="text-[12.5px] leading-relaxed text-muted">{s.extras}</p>}
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
          <Quantity size="sm" value={item.quantity} min={1} max={limits.maxQuantity} label={`Quantity of ${item.name}`} onChange={(n) => setQuantity(item.id, n)} />
          {onEdit && (
            <button type="button" onClick={onEdit} className="link-draw min-h-10 text-[13px] font-medium">
              Edit in 3D
            </button>
          )}
          <button type="button" onClick={() => remove(item.id)} className="link-draw min-h-10 text-[13px] text-muted">
            Remove
          </button>
        </div>
      </div>
    </li>
  );
}

export function useEditCartItem() {
  const router = useRouter();
  return (item: CartItem) => {
    useBuilder.getState().load(item.config, { name: item.name, editingCartId: item.id, theme: item.slug ? findItem(item.slug)?.theme : undefined });
    useCart.getState().setOpen(false);
    router.push("/builder");
  };
}

export function CartDrawer() {
  const { items, open, setOpen } = useCart();
  const close = useRef<HTMLButtonElement>(null);
  const edit = useEditCartItem();
  const totals = orderTotals(items);

  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    close.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      prev?.focus?.();
    };
  }, [open, setOpen]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[60]">
          <motion.div className="absolute inset-0 bg-charcoal/30" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)} />
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Your bag"
            className="absolute inset-y-0 right-0 flex w-full max-w-[460px] flex-col bg-ivory shadow-2xl"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="flex items-center justify-between border-b border-line px-6 py-4">
              <h2 className="font-display text-[30px]">Your bag</h2>
              <button ref={close} type="button" onClick={() => setOpen(false)} className="flex h-11 w-11 items-center justify-center" aria-label="Close bag">
                <X className="h-5 w-5" strokeWidth={1.4} />
              </button>
            </div>
            {items.length === 0 ? (
              <div className="flex flex-1 flex-col items-start justify-center gap-5 px-6">
                <p className="font-display text-[34px] leading-tight">Nothing here yet.</p>
                <p className="max-w-xs text-[14px] text-muted">Start with a bouquet from the collection, or build your own stem by stem.</p>
                <div className="flex flex-wrap gap-3">
                  <Link href="/builder" onClick={() => setOpen(false)} className="btn btn-primary">
                    Create a bouquet
                  </Link>
                  <Link href="/collection" onClick={() => setOpen(false)} className="btn btn-quiet">
                    See the collection
                  </Link>
                </div>
              </div>
            ) : (
              <>
                <ul className="flex-1 overflow-y-auto px-6">
                  {items.map((item) => (
                    <CartLine key={item.id} item={item} onEdit={() => edit(item)} />
                  ))}
                </ul>
                <div className="border-t border-line px-6 pb-6 pt-4">
                  <dl className="space-y-1.5 text-[14px]">
                    <div className="flex justify-between">
                      <dt className="text-muted">Bouquets</dt>
                      <dd className="tabular-nums">{formatUSD(totals.subtotal)}</dd>
                    </div>
                    {totals.discount > 0 && (
                      <div className="flex justify-between">
                        <dt className="text-muted">Discount</dt>
                        <dd className="tabular-nums">−{formatUSD(totals.discount)}</dd>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <dt className="text-muted">Delivery</dt>
                      <dd className="tabular-nums">{formatUSD(totals.delivery)}</dd>
                    </div>
                    <div className="flex justify-between border-t border-line pt-3 text-[16px] font-semibold">
                      <dt>Total</dt>
                      <dd className="tabular-nums">{formatUSD(totals.total)}</dd>
                    </div>
                  </dl>
                  <div className="mt-5 grid gap-2.5">
                    <Link href="/checkout" onClick={() => setOpen(false)} className="btn btn-primary w-full">
                      Go to checkout
                    </Link>
                    <WhatsAppLink message={buildWhatsAppMessage({ items })} className="btn btn-quiet w-full">
                      <WhatsAppIcon /> Order via WhatsApp
                    </WhatsAppLink>
                  </div>
                </div>
              </>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
