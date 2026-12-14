import { currency, discountPercent, flowerPrices, packagingOptions, ribbon } from "@/config/pricing";
import { envelopes, papers, seals } from "@/config/letters";
import { deliveryFee, type DeliveryMethodId, type DeliveryZoneId } from "@/config/delivery";
import { countByFlower, type BouquetConfig } from "./bouquet";

const fmt = new Intl.NumberFormat(currency.locale, { style: "currency", currency: currency.code });
export const formatUSD = (cents: number) => fmt.format(cents / 100);

export interface BouquetPrice {
  flowers: number;
  packaging: number;
  /** Ribbon and everything for the card. */
  accessories: number;
  total: number;
  lines: { label: string; amount: number }[];
}

export function bouquetPrice(b: BouquetConfig): BouquetPrice {
  let flowers = 0;
  for (const [id, n] of Object.entries(countByFlower(b))) flowers += flowerPrices[id as keyof typeof flowerPrices] * (n ?? 0);
  const packaging = packagingOptions[b.packaging].price;
  const lines: BouquetPrice["lines"] = [];
  if (b.ribbon.enabled) lines.push({ label: ribbon.name, amount: ribbon.price });
  if (b.card.enabled) {
    lines.push({ label: `Card, ${papers[b.card.paper].name}`, amount: papers[b.card.paper].price });
    const env = envelopes[b.card.envelope];
    if (b.card.envelope !== "none" && env.price) lines.push({ label: `Envelope, ${env.name}`, amount: env.price });
    if (b.card.seal !== "none") lines.push({ label: seals[b.card.seal].name + " seal", amount: seals[b.card.seal].price });
  }
  const accessories = lines.reduce((s, l) => s + l.amount, 0);
  return { flowers, packaging, accessories, total: flowers + packaging + accessories, lines };
}

export interface OrderLine {
  config: BouquetConfig;
  quantity: number;
}

export interface DeliveryChoice {
  method: DeliveryMethodId;
  zone?: DeliveryZoneId | "";
}

/** Order totals. No other fee exists: what is listed here is what the customer pays. */
export function orderTotals(items: OrderLine[], choice: DeliveryChoice = { method: "standard" }) {
  let flowers = 0;
  let packaging = 0;
  let accessories = 0;
  for (const i of items) {
    const p = bouquetPrice(i.config);
    flowers += p.flowers * i.quantity;
    packaging += p.packaging * i.quantity;
    accessories += p.accessories * i.quantity;
  }
  const subtotal = flowers + packaging + accessories;
  const discount = Math.round((subtotal * discountPercent) / 100);
  const delivery = items.length ? deliveryFee(choice.method, choice.zone) : 0;
  return { flowers, packaging, accessories, subtotal, discount, delivery, total: subtotal - discount + delivery };
}
