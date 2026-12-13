import { packagingOptions, ribbonColors } from "@/config/pricing";
import { siteConfig } from "@/config/site";
import { flowerLabel } from "@/data/flowers";
import { countByFlower, type BouquetConfig } from "./bouquet";
import { formatUSD, orderTotals } from "./pricing";

export interface WhatsAppOrder {
  items: { name: string; quantity: number; config: BouquetConfig }[];
  deliveryDate?: string;
  deliveryTime?: string;
  customer?: { name?: string; phone?: string; address?: string };
  notes?: string;
}

function describe(config: BouquetConfig): string[] {
  const lines = ["Flowers:"];
  for (const [id, n] of Object.entries(countByFlower(config))) lines.push(`• ${flowerLabel(id as never, n!)}`);
  lines.push("", `Packaging: ${packagingOptions[config.packaging].name}`);
  lines.push(`Ribbon: ${config.ribbon.enabled ? ribbonColors[config.ribbon.color].name : "None"}`);
  if (config.card.enabled) lines.push(`Card: "${config.card.message.trim() || "(blank card)"}"`);
  if (config.giftBox) lines.push("Premium Gift Box: yes");
  return lines;
}

export function buildWhatsAppMessage(order: WhatsAppOrder): string {
  const custom = order.items.length === 1 && order.items[0].name.toLowerCase().includes("custom");
  const out = [custom ? "Hello! I would like to order a custom bouquet." : "Hello! I would like to place an order.", ""];
  order.items.forEach((item, i) => {
    if (order.items.length > 1 || !custom) out.push(`${i + 1}. ${item.name}${item.quantity > 1 ? ` × ${item.quantity}` : ""}`);
    else if (item.quantity > 1) out.push(`Quantity: ${item.quantity}`);
    out.push(...describe(item.config), "");
  });
  const t = orderTotals(order.items);
  out.push(`Subtotal: ${formatUSD(t.subtotal)}`);
  if (t.discount) out.push(`Discount: −${formatUSD(t.discount)}`);
  out.push(`Delivery: ${formatUSD(t.delivery)}`, `Total: ${formatUSD(t.total)}`);
  const details: string[] = [];
  if (order.deliveryDate) details.push(`Delivery date: ${order.deliveryDate}${order.deliveryTime ? `, ${order.deliveryTime}` : ""}`);
  const c = order.customer;
  if (c?.name) details.push(`Name: ${c.name}`);
  if (c?.phone) details.push(`Phone: ${c.phone}`);
  if (c?.address) details.push(`Address: ${c.address}`);
  if (order.notes?.trim()) details.push(`Notes for the florist: ${order.notes.trim()}`);
  if (details.length) out.push("", ...details);
  out.push("", "Thank you!");
  return out.join("\n");
}

export function whatsappLink(text: string, number: string = siteConfig.whatsappNumber): string {
  const digits = number.replace(/\D/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

export const whatsappConfigured = () => siteConfig.whatsappNumber.replace(/\D/g, "").length > 0;
