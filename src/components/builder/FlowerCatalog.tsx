"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { Plus, Search, X } from "lucide-react";
import { FLOWER_IDS, flowerPrices, limits, type FlowerId } from "@/config/pricing";
import { availability, categories, colourFamilies, flowers, type Category, type ColourFamily } from "@/data/flowers";
import { countByFlower } from "@/lib/bouquet";
import { formatUSD } from "@/lib/pricing";
import { useBuilder } from "@/store/builder";
import { Quantity } from "../shop/Quantity";

const priceBands = [
  { id: "all", label: "Any price", test: () => true },
  { id: "low", label: "Under $7", test: (c: number) => c < 700 },
  { id: "mid", label: "$7 – $11", test: (c: number) => c >= 700 && c <= 1100 },
  { id: "high", label: "Over $11", test: (c: number) => c > 1100 },
] as const;

const chip = (active: boolean) =>
  `min-h-10 shrink-0 whitespace-nowrap rounded-full border px-3.5 text-[12.5px] transition-colors ${active ? "border-charcoal bg-charcoal text-ivory" : "border-line hover:border-charcoal/40"}`;

export function FlowerCatalog({ layout = "list" }: { layout?: "list" | "grid" }) {
  const config = useBuilder((s) => s.config);
  const { add, setCount } = useBuilder.getState();
  const counts = countByFlower(config);
  const full = config.stems.length >= limits.maxStems;
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<Category | "all">("all");
  const [colour, setColour] = useState<ColourFamily | "all">("all");
  const [band, setBand] = useState<(typeof priceBands)[number]["id"]>("all");
  const [inSeason, setInSeason] = useState(false);

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const test = priceBands.find((b) => b.id === band)!.test;
    return FLOWER_IDS.filter((id) => {
      const f = flowers[id];
      if (cat !== "all" && f.category !== cat) return false;
      if (colour !== "all" && f.colour !== colour) return false;
      if (!test(flowerPrices[id])) return false;
      if (inSeason && !availability(id).inSeason) return false;
      return !needle || `${f.name} ${f.plural} ${f.category} ${f.note} ${colourFamilies[f.colour].name}`.toLowerCase().includes(needle);
    });
  }, [q, cat, colour, band, inSeason]);

  const filtered = q || cat !== "all" || colour !== "all" || band !== "all" || inSeason;
  const clear = () => {
    setQ("");
    setCat("all");
    setColour("all");
    setBand("all");
    setInSeason(false);
  };

  return (
    <div>
      <div className="space-y-3">
        <label className="relative block">
          <span className="sr-only">Search flowers</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" strokeWidth={1.5} />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search 41 flowers and greens"
            className="h-11 w-full border border-line bg-transparent pl-9 pr-3 text-[14px] outline-none focus:border-charcoal"
          />
        </label>
        <div className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1" role="group" aria-label="Category">
          <button type="button" className={chip(cat === "all")} aria-pressed={cat === "all"} onClick={() => setCat("all")}>
            All
          </button>
          {categories.map((c) => (
            <button key={c} type="button" className={chip(cat === c)} aria-pressed={cat === c} onClick={() => setCat(cat === c ? "all" : c)}>
              {c}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Colour">
          {(Object.keys(colourFamilies) as ColourFamily[]).map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={colour === c}
              aria-label={colourFamilies[c].name}
              title={colourFamilies[c].name}
              onClick={() => setColour(colour === c ? "all" : c)}
              className={`h-8 w-8 rounded-full transition-transform hover:-translate-y-0.5 ${colour === c ? "ring-1 ring-charcoal ring-offset-2 ring-offset-ivory" : "ring-1 ring-line"}`}
              style={{ background: colourFamilies[c].hex }}
            />
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <label className="sr-only" htmlFor={`price-${layout}`}>
            Price per stem
          </label>
          <select
            id={`price-${layout}`}
            value={band}
            onChange={(e) => setBand(e.target.value as typeof band)}
            className="h-10 border border-line bg-transparent px-2 text-[12.5px] outline-none focus:border-charcoal"
          >
            {priceBands.map((b) => (
              <option key={b.id} value={b.id}>
                {b.label}
              </option>
            ))}
          </select>
          <button type="button" className={chip(inSeason)} aria-pressed={inSeason} onClick={() => setInSeason(!inSeason)}>
            In season now
          </button>
          {filtered && (
            <button type="button" className="link-draw ml-auto flex min-h-10 items-center gap-1 text-[12.5px] text-muted" onClick={clear}>
              <X className="h-3.5 w-3.5" /> Clear
            </button>
          )}
        </div>
      </div>

      <p className="mt-4 text-[12px] text-muted" aria-live="polite">
        {list.length} of {FLOWER_IDS.length}
      </p>
      {list.length === 0 && (
        <p className="py-8 text-center text-[13.5px] text-muted">
          Nothing matches.{" "}
          <button type="button" className="link-draw text-charcoal" onClick={clear}>
            Show every flower
          </button>
        </p>
      )}
      <ul className={layout === "grid" ? "mt-2 grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-3" : "mt-1 divide-y divide-line"}>
        {list.map((id) => (
          <Row key={id} id={id} n={counts[id] ?? 0} full={full} layout={layout} add={add} setCount={setCount} />
        ))}
      </ul>
    </div>
  );
}

function Row({ id, n, full, layout, add, setCount }: { id: FlowerId; n: number; full: boolean; layout: "list" | "grid"; add: (f: FlowerId) => void; setCount: (f: FlowerId, n: number) => void }) {
  const f = flowers[id];
  const atMax = n >= limits.maxPerFlower || full;
  const season = availability(id);
  const qty = <Quantity value={n} max={atMax ? n : limits.maxPerFlower} label={f.plural} onChange={(v) => setCount(id, v)} size="sm" />;
  return (
    <li className={layout === "grid" ? "" : "flex items-center gap-4 py-3.5"}>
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
      <div className={layout === "grid" ? "mt-2.5" : "min-w-0 flex-1"}>
        <p className="font-display text-[21px] leading-tight">{f.name}</p>
        <p className="text-[12px] text-muted">
          {formatUSD(flowerPrices[id])} · <span className={season.inSeason ? "" : "text-champagne-deep"}>{season.inSeason ? (flowers[id].months.length ? "In season" : "All year") : `Season ${season.season}`}</span>
        </p>
        <div className="mt-2">{qty}</div>
      </div>
    </li>
  );
}
