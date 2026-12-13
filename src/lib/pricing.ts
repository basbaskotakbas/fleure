import {
  accessoryPrices,
  currency,
  delivery,
  discountPercent,
  flowerPrices,
  packagingOptions,
} from "@/config/pricing";
import { countByFlower, type BouquetConfig } from "./bouquet";

const fmt = new Intl.NumberFormat(currency.locale, { style: "currency", currency: currency.code });
export const formatUSD = (cents: number) => fmt.format(cents / 100);

export interface BouquetPrice {
  flowers: number;
  packaging: number;
  accessories: number;
  total: number;
  lines: { label: string; amount: number }[];
}

export function bouquetPrice(b: BouquetConfig): BouquetPrice {
  const counts = countByFlower(b);
  let flowers = 0;
  for (const [id, n] of Object.entries(counts)) flowers += flowerPrices[id as keyof typeof flowerPrices] * (n ?? 0);
  const packaging = packagingOptions[b.packaging].price;
  const lines: BouquetPrice["lines"] = [];
  if (b.ribbon.enabled) lines.push({ label: accessoryPrices.ribbon.name, amount: accessoryPrices.ribbon.price });
  if (b.card.enabled) lines.push({ label: accessoryPrices.card.name, amount: accessoryPrices.card.price });
  if (b.giftBox) lines.push({ label: accessoryPrices.giftBox.name, amount: accessoryPrices.giftBox.price });
  const accessories = lines.reduce((s, l) => s + l.amount, 0);
  return { flowers, packaging, accessories, total: flowers + packaging + accessories, lines };
}

export interface OrderLine {
  config: BouquetConfig;
  quantity: number;
}

export function orderTotals(items: OrderLine[]) {
  const subtotal = items.reduce((s, i) => s + bouquetPrice(i.config).total * i.quantity, 0);
  const discount = Math.round((subtotal * discountPercent) / 100);
  const deliveryFee = items.length ? delivery.price : 0;
  return { subtotal, discount, delivery: deliveryFee, total: subtotal - discount + deliveryFee };
}
