"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { limits } from "@/config/pricing";
import type { BouquetConfig } from "@/lib/bouquet";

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
      add: (item) => {
        const existing = item.slug ? get().items.find((i) => i.slug === item.slug) : undefined;
        if (existing) {
          get().setQuantity(existing.id, existing.quantity + (item.quantity ?? 1));
        } else {
          const id = `c${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
          set({ items: [...get().items, { ...item, id, quantity: clampQty(item.quantity ?? 1), config: structuredClone(item.config) }] });
        }
        set({ open: true });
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
      version: 1,
      skipHydration: true,
      partialize: (s) => ({ items: s.items, favorites: s.favorites }),
    },
  ),
);
