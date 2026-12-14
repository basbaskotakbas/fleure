"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { limits } from "@/config/pricing";
import { normalizeConfig, type BouquetConfig } from "@/lib/bouquet";
import type { DeliveryChoice } from "@/lib/pricing";

export interface CartItem {
  id: string;
  name: string;
  config: BouquetConfig;
  quantity: number;
  /** Set for bouquets from the collection that were not changed. */
  slug?: string;
}

interface CartState {
  items: CartItem[];
  favorites: string[];
  open: boolean;
  /** The delivery method chosen at checkout; the bag shows its price. */
  delivery: DeliveryChoice;
  setDelivery: (d: Partial<DeliveryChoice>) => void;
  /** Bumped on every add, for the bag icon's small animation. */
  pulse: number;
  add: (item: Omit<CartItem, "id" | "quantity"> & { quantity?: number }) => void;
  replace: (id: string, patch: Partial<Omit<CartItem, "id">>) => void;
  setQuantity: (id: string, q: number) => void;
  remove: (id: string) => void;
  clear: () => void;
  setOpen: (open: boolean) => void;
  toggleFavorite: (slug: string) => void;
}

const clampQty = (q: number) => Math.max(1, Math.min(limits.maxQuantity, Math.floor(q) || 1));

export const useCart = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      favorites: [],
      open: false,
      delivery: { method: "standard", zone: "" },
      setDelivery: (d) => set({ delivery: { ...get().delivery, ...d } }),
      pulse: 0,
      add: (item) => {
        const existing = item.slug ? get().items.find((i) => i.slug === item.slug) : undefined;
        if (existing) {
          get().setQuantity(existing.id, existing.quantity + (item.quantity ?? 1));
        } else {
          const id = `c${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
          set({ items: [...get().items, { ...item, id, quantity: clampQty(item.quantity ?? 1), config: structuredClone(item.config) }] });
        }
        set({ open: true, pulse: get().pulse + 1 });
      },
      replace: (id, patch) => set({ items: get().items.map((i) => (i.id === id ? { ...i, ...patch } : i)) }),
      setQuantity: (id, q) => set({ items: get().items.map((i) => (i.id === id ? { ...i, quantity: clampQty(q) } : i)) }),
      remove: (id) => set({ items: get().items.filter((i) => i.id !== id) }),
      clear: () => set({ items: [] }),
      setOpen: (open) => set({ open }),
      toggleFavorite: (slug) => {
        const f = get().favorites;
        set({ favorites: f.includes(slug) ? f.filter((s) => s !== slug) : [...f, slug] });
      },
    }),
    {
      name: "fleure-cart",
      version: 2,
      skipHydration: true,
      partialize: (s) => ({ items: s.items, favorites: s.favorites, delivery: s.delivery }),
      // Older bags may hold the retired gift box or six-flower bouquets: normalise every line.
      migrate: (persisted) => {
        const p = (persisted ?? {}) as Record<string, unknown>;
        const items = (Array.isArray(p.items) ? p.items : []).map((i: Record<string, unknown>) => ({ ...i, config: normalizeConfig(i.config) }));
        return { ...p, items: items.filter((i) => i.config.stems.length > 0) } as never;
      },
    },
  ),
);
