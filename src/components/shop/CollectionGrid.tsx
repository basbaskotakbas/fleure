"use client";

import { useState } from "react";
import { collection, occasions, type Occasion } from "@/data/collection";
import { useCart } from "@/store/cart";
import { ProductCard } from "./ProductCard";

const budgets = [
  { id: "all", label: "Any budget", max: Infinity },
  { id: "80", label: "Up to $80", max: 8000 },
  { id: "100", label: "Up to $100", max: 10000 },
  { id: "150", label: "Up to $150", max: 15000 },
] as const;

export function CollectionGrid() {
  const [occasion, setOccasion] = useState<Occasion | "All" | "Saved">("All");
  const [budget, setBudget] = useState<(typeof budgets)[number]["id"]>("all");
  const favorites = useCart((s) => s.favorites);
  const max = budgets.find((b) => b.id === budget)!.max;
  const items = collection.filter(
    (c) =>
      c.price <= max &&
      (occasion === "All" || (occasion === "Saved" ? favorites.includes(c.slug) : c.occasions.includes(occasion))),
  );
  const chips = ["All", ...occasions, ...(favorites.length ? (["Saved"] as const) : [])] as const;

  return (
    <div>
      <div className="flex flex-col gap-5 border-y border-line py-4 md:flex-row md:items-center md:justify-between">
        <div role="group" aria-label="Filter by occasion" className="-mx-1 flex flex-wrap gap-1">
          {chips.map((o) => (
            <button
              key={o}
              type="button"
              aria-pressed={occasion === o}
              onClick={() => setOccasion(o)}
              className={`min-h-11 rounded-full px-4 text-[13px] font-medium transition-colors ${occasion === o ? "bg-charcoal text-ivory" : "hover:bg-charcoal/5"}`}
            >
              {o === "Saved" ? `Saved (${favorites.length})` : o}
            </button>
          ))}
        </div>
        <label className="flex items-center gap-3 text-[13px]">
          <span className="text-muted">Budget</span>
          <select value={budget} onChange={(e) => setBudget(e.target.value as typeof budget)} className="min-h-11 border border-line bg-transparent px-3 pr-8 text-[13px] font-medium">
            {budgets.map((b) => (
              <option key={b.id} value={b.id}>
                {b.label}
              </option>
            ))}
          </select>
        </label>
      </div>
      <p className="mt-6 text-[13px] text-muted" aria-live="polite">
        {items.length} {items.length === 1 ? "bouquet" : "bouquets"}
      </p>
      {items.length ? (
        <div className="mt-6 grid gap-x-8 gap-y-16 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item, i) => (
            <ProductCard key={item.slug} item={item} priority={i < 3} sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 33vw" />
          ))}
        </div>
      ) : (
        <p className="font-display mt-10 text-[30px]">No bouquet matches yet. Try another occasion, or build one in the 3D studio.</p>
      )}
    </div>
  );
}
