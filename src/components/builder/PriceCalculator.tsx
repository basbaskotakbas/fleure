"use client";

import { flowerPrices, packagingOptions } from "@/config/pricing";
import { deliveryMethods } from "@/config/delivery";
import { flowerLabel } from "@/data/flowers";
import { countByFlower } from "@/lib/bouquet";
import { bouquetPrice, formatUSD } from "@/lib/pricing";
import { useBuilder } from "@/store/builder";
import { Price } from "../shop/Price";

export function useBuilderTotals() {
  const config = useBuilder((s) => s.config);
  const p = bouquetPrice(config);
  return { config, price: p, total: p.total };
}

const paid = Object.values(deliveryMethods).map((m) => m.price).filter(Boolean);
const deliveryRange = `${formatUSD(Math.min(...paid))} to ${formatUSD(Math.max(...paid))}`;

export function PriceCalculator() {
  const { config, price, total } = useBuilderTotals();
  const counts = countByFlower(config);
  return (
    <div>
      <dl className="space-y-1.5 text-[13.5px]">
        {Object.entries(counts).map(([id, n]) => (
          <div key={id} className="flex justify-between gap-3">
            <dt className="text-muted">{flowerLabel(id as never, n!)}</dt>
            <dd className="tabular-nums">{formatUSD(flowerPrices[id as keyof typeof flowerPrices] * n!)}</dd>
          </div>
        ))}
        <div className="flex justify-between gap-3">
          <dt className="text-muted">{packagingOptions[config.packaging].name}</dt>
          <dd className="tabular-nums">{formatUSD(price.packaging)}</dd>
        </div>
        {price.lines.map((l) => (
          <div key={l.label} className="flex justify-between gap-3">
            <dt className="text-muted">{l.label}</dt>
            <dd className="tabular-nums">{formatUSD(l.amount)}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-4 flex items-baseline justify-between border-t border-line pt-4">
        <span className="eyebrow">Bouquet</span>
        <Price cents={total} className="font-display text-[34px] leading-none" />
      </div>
      <p className="mt-1.5 text-[12px] text-muted">Delivery is chosen at checkout: {deliveryRange}, pickup free.</p>
    </div>
  );
}
