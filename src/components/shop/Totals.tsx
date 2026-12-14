"use client";

import { deliveryMethods } from "@/config/delivery";
import { formatUSD, orderTotals, type DeliveryChoice, type OrderLine } from "@/lib/pricing";

/** The full breakdown: every amount the customer pays, nothing hidden. */
export function Totals({ items, delivery, large = false }: { items: OrderLine[]; delivery: DeliveryChoice; large?: boolean }) {
  const t = orderTotals(items, delivery);
  const row = "flex justify-between gap-4";
  return (
    <dl className="space-y-1.5 text-[14px]">
      <div className={row}>
        <dt className="text-muted">Flowers</dt>
        <dd className="tabular-nums">{formatUSD(t.flowers)}</dd>
      </div>
      <div className={row}>
        <dt className="text-muted">Packaging</dt>
        <dd className="tabular-nums">{formatUSD(t.packaging)}</dd>
      </div>
      <div className={row}>
        <dt className="text-muted">Ribbon, card & extras</dt>
        <dd className="tabular-nums">{formatUSD(t.accessories)}</dd>
      </div>
      <div className={row}>
        <dt className="text-muted">{deliveryMethods[delivery.method].name}</dt>
        <dd className="tabular-nums">{t.delivery ? formatUSD(t.delivery) : "Free"}</dd>
      </div>
      {t.discount > 0 && (
        <div className={row}>
          <dt className="text-muted">Discount</dt>
          <dd className="tabular-nums">−{formatUSD(t.discount)}</dd>
        </div>
      )}
      <div className={`${row} border-t border-line pt-3 font-semibold ${large ? "text-[18px]" : "text-[16px]"}`}>
        <dt>Total</dt>
        <dd className="tabular-nums">{formatUSD(t.total)}</dd>
      </div>
    </dl>
  );
}
