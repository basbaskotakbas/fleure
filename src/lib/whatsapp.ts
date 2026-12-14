import { packagingOptions, ribbonColors } from "@/config/pricing";
import { envelopes, inks, papers, scripts, seals, textSizes, alignments } from "@/config/letters";
import { deliveryMethods, deliveryZones } from "@/config/delivery";
import { siteConfig } from "@/config/site";
import { flowerLabel } from "@/data/flowers";
import { arrange, bouquetSize } from "./arrangement";
import { countByFlower, type BouquetConfig } from "./bouquet";
import { windowsFor, type CheckoutForm } from "./checkout";
import { formatUSD, orderTotals, type DeliveryChoice } from "./pricing";

export interface WhatsAppOrder {
  items: { name: string; quantity: number; config: BouquetConfig }[];
  delivery?: DeliveryChoice;
  /** The checkout details, when the visitor has filled them in. */
  form?: Partial<CheckoutForm>;
}

function describe(config: BouquetConfig): string[] {
  const lines = [`Flowers (${config.stems.length} stems):`];
  for (const [id, n] of Object.entries(countByFlower(config))) lines.push(`• ${flowerLabel(id as never, n!)}`);
  const size = bouquetSize(arrange(config.stems));
  lines.push(`Size: ${size.name}, about ${size.widthCm} cm across`);
  lines.push(`Packaging: ${packagingOptions[config.packaging].name}`);
  lines.push(`Ribbon: ${config.ribbon.enabled ? ribbonColors[config.ribbon.color].name : "None"}`);
  const c = config.card;
  if (c.enabled) {
    lines.push(
      `Card: ${papers[c.paper].name}`,
      `Handwriting: ${scripts[c.script].name}, ${textSizes[c.size].name.toLowerCase()}, ${alignments[c.align].toLowerCase()}`,
      `Ink: ${inks[c.ink].name}`,
      `Card text: "${c.message.trim() || "(left blank)"}"`,
    );
    if (c.signature.trim()) lines.push(`Signed: ${c.signature.trim()}`);
    lines.push(`Envelope: ${envelopes[c.envelope].name}`);
    if (c.seal !== "none") lines.push(`Seal: ${seals[c.seal].name}`);
  }
  return lines;
}

export function buildWhatsAppMessage(order: WhatsAppOrder): string {
  const f = order.form ?? {};
  const choice: DeliveryChoice = order.delivery ?? { method: f.method ?? "standard", zone: (f.zone ?? "") as DeliveryChoice["zone"] };
  const method = deliveryMethods[choice.method];
  const custom = order.items.length === 1 && order.items[0].name.toLowerCase().includes("custom");
  const out = [custom ? "Hello! I would like to order a custom bouquet." : "Hello! I would like to place an order.", ""];
  order.items.forEach((item, i) => {
    out.push(`${order.items.length > 1 ? `${i + 1}. ` : ""}${item.name}${item.quantity > 1 ? ` × ${item.quantity}` : ""}`);
    out.push(...describe(item.config), "");
  });

  const t = orderTotals(order.items, choice);
  out.push(`Flowers: ${formatUSD(t.flowers)}`, `Packaging: ${formatUSD(t.packaging)}`, `Ribbon & card: ${formatUSD(t.accessories)}`);
  if (t.discount) out.push(`Discount: −${formatUSD(t.discount)}`);
  out.push(`${method.name}: ${formatUSD(t.delivery)}`, `Total: ${formatUSD(t.total)} (USD)`);

  const d: string[] = [`Delivery: ${method.name}`];
  if (method.address) {
    if (f.zone && f.zone in deliveryZones) d.push(`Area: ${deliveryZones[f.zone as keyof typeof deliveryZones].name}`);
    if (f.address?.trim()) d.push(`Address: ${f.address.trim()}${f.apartment?.trim() ? `, ${f.apartment.trim()}` : ""}`);
    if (f.recipientName?.trim()) d.push(`Recipient: ${f.recipientName.trim()}`);
    if (f.recipientPhone?.trim()) d.push(`Recipient's phone: ${f.recipientPhone.trim()}`);
  }
  if (f.date) {
    const w = f.window ? windowsFor(choice.method)[f.window] : "";
    d.push(`Date: ${f.date}${w ? `, ${w}` : ""}${choice.method === "express" ? " (as soon as possible, please confirm the time)" : ""}`);
  }
  if (f.anonymous) d.push("Please do not tell the recipient who sent the flowers.");
  if (f.courierNote?.trim()) d.push(`For the courier: ${f.courierNote.trim()}`);
  if (f.notes?.trim()) d.push(`For the florist: ${f.notes.trim()}`);
  const from: string[] = [];
  if (f.senderName?.trim()) from.push(`From: ${f.senderName.trim()}`);
  if (f.senderPhone?.trim()) from.push(`My phone: ${f.senderPhone.trim()}`);
  if (f.email?.trim()) from.push(`Email: ${f.email.trim()}`);

  if (order.form) out.push("", ...d);
  if (from.length) out.push("", ...from);
  out.push("", "Thank you!");
  return out.join("\n");
}

export function whatsappLink(text: string, number: string = siteConfig.whatsappNumber): string {
  const digits = number.replace(/\D/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

export const whatsappConfigured = () => siteConfig.whatsappNumber.replace(/\D/g, "").length > 0;
