"use client";

import { useState } from "react";
import { collection, lines, occasions, type LineId, type Occasion } from "@/data/collection";
import { useCart } from "@/store/cart";
import { ProductCard } from "./ProductCard";

const budgets = [
  { id: "all", label: "Any budget", max: Infinity },
  { id: "150", label: "Up to $150", max: 15000 },
  { id: "200", label: "Up to $200", max: 20000 },
  { id: "500", label: "Up to $500", max: 50000 },
] as const;

const chip = (on: boolean) => `min-h-11 whitespace-nowrap rounded-full px-4 text-[13px] font-medium transition-colors ${on ? "bg-charcoal text-ivory" : "hover:bg-charcoal/5"}`;

export function CollectionGrid() {
  const [line, setLine] = useState<LineId | "all">("all");
  const [occasion, setOccasion] = useState<Occasion | "All" | "Saved">("All");
  const [budget, setBudget] = useState<(typeof budgets)[number]["id"]>("all");
  const favorites = useCart((s) => s.favorites);
  const max = budgets.find((b) => b.id === budget)!.max;
  const items = collection.filter(
    (c) =>
      c.price <= max &&
      (line === "all" || c.line === line) &&
      (occasion === "All" || (occasion === "Saved" ? favorites.includes(c.slug) : c.occasions.includes(occasion))),
  );
  const chips = ["All", ...occasions, ...(favorites.length ? (["Saved"] as const) : [])] as const;
  const groups = (Object.keys(lines) as LineId[]).map((id) => ({ id, items: items.filter((c) => c.line === id) })).filter((g) => g.items.length);

  return (
    <div>
      <div className="space-y-3 border-y border-line py-4">
        <div role="group" aria-label="Collection" className="-mx-1 flex gap-1 overflow-x-auto pb-1">
          <button type="button" aria-pressed={line === "all"} onClick={() => setLine("all")} className={chip(line === "all")}>
            All {collection.length}
          </button>
          {(Object.keys(lines) as LineId[]).map((id) => (
            <button key={id} type="button" aria-pressed={line === id} onClick={() => setLine(id)} className={chip(line === id)}>
              {lines[id].name}
            </button>
          ))}
        </div>
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div role="group" aria-label="Filter by occasion" className="-mx-1 flex flex-wrap gap-1">
            {chips.map((o) => (
              <button key={o} type="button" aria-pressed={occasion === o} onClick={() => setOccasion(o)} className={`${chip(occasion === o)} min-h-10 text-[12.5px]`}>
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
      </div>
      <p className="mt-6 text-[13px] text-muted" aria-live="polite">
        {items.length} {items.length === 1 ? "bouquet" : "bouquets"}
      </p>
      {items.length ? (
        groups.map((g, gi) => (
          <section key={g.id} aria-labelledby={`line-${g.id}`} className="mt-12 first:mt-6">
            <div className="flex flex-wrap items-end justify-between gap-3 border-b border-line pb-4">
              <h2 id={`line-${g.id}`} className="font-display text-[clamp(32px,3.6vw,48px)]">{lines[g.id].name}</h2>
              <p className="max-w-[46ch] text-[13.5px] text-muted">{lines[g.id].note}</p>
            </div>
            <div className="mt-8 grid gap-x-8 gap-y-16 sm:grid-cols-2 lg:grid-cols-3">
              {g.items.map((item, i) => (
                <ProductCard key={item.slug} item={item} priority={gi === 0 && i < 3} sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 33vw" />
              ))}
            </div>
          </section>
        ))
      ) : (
        <p className="font-display mt-10 text-[30px]">No bouquet matches yet. Try another occasion, or build one in the 3D studio.</p>
      )}
    </div>
  );
}
