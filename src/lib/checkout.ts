import { deliveryMethods, deliveryZones, scheduledSlots, timeWindows, type DeliveryMethodId } from "@/config/delivery";

export interface CheckoutForm {
  method: DeliveryMethodId;
  zone: string;
  address: string;
  apartment: string;
  recipientName: string;
  recipientPhone: string;
  senderName: string;
  senderPhone: string;
  email: string;
  date: string; // yyyy-mm-dd
  window: string;
  courierNote: string;
  anonymous: boolean;
  notes: string;
}

export const emptyCheckout = (): CheckoutForm => ({
  method: "standard",
  zone: "",
  address: "",
  apartment: "",
  recipientName: "",
  recipientPhone: "",
  senderName: "",
  senderPhone: "",
  email: "",
  date: "",
  window: "",
  courierNote: "",
  anonymous: false,
  notes: "",
});

/** Reads a saved draft (untrusted: localStorage) back into a valid form; unknown or bad fields fall back to empty. */
export function restoreCheckout(raw: unknown): CheckoutForm {
  const out = emptyCheckout();
  if (!raw || typeof raw !== "object") return out;
  const r = raw as Record<string, unknown>;
  for (const k of Object.keys(out) as (keyof CheckoutForm)[]) {
    const v = r[k];
    if (k === "anonymous") out.anonymous = v === true;
    else if (k === "method") out.method = typeof v === "string" && v in deliveryMethods ? (v as DeliveryMethodId) : "standard";
    else if (typeof v === "string") out[k] = v.slice(0, 600);
  }
  if (!(out.zone in deliveryZones)) out.zone = "";
  return out;
}

export type CheckoutErrors = Partial<Record<keyof CheckoutForm, string>>;

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/** Earliest date for an order: today for Express (the florist confirms), tomorrow otherwise. */
export const earliestDeliveryDate = (method: DeliveryMethodId = "standard", today = new Date()) =>
  iso(new Date(today.getFullYear(), today.getMonth(), today.getDate() + (method === "express" ? 0 : 1)));

/** The windows offered for a method: narrower slots for Scheduled, none for Express. */
export function windowsFor(method: DeliveryMethodId): Record<string, string> {
  if (!deliveryMethods[method].window) return {};
  return method === "scheduled" ? scheduledSlots : timeWindows;
}

const phoneOk = (v: string) => v.replace(/\D/g, "").length >= 7;

export function validateCheckout(f: CheckoutForm, today = new Date()): CheckoutErrors {
  const e: CheckoutErrors = {};
  const m = deliveryMethods[f.method];
  if (!m) return { method: "Please choose how the bouquet should reach you." };
  if (f.senderName.trim().length < 2) e.senderName = "Please enter your name.";
  if (!phoneOk(f.senderPhone)) e.senderPhone = "Please enter a phone number we can call.";
  if (f.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) e.email = "This email address looks incomplete.";
  if (m.address) {
    if (!(f.zone in deliveryZones)) e.zone = "Please choose the delivery area.";
    if (f.address.trim().length < 8) e.address = "Please enter the full street address.";
    if (f.recipientName.trim().length < 2) e.recipientName = "Please enter who the flowers are for.";
    if (!phoneOk(f.recipientPhone)) e.recipientPhone = "Please enter the recipient's phone, so the courier can reach them.";
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(f.date)) e.date = "Please choose a date.";
  else if (f.date < earliestDeliveryDate(f.method, today)) e.date = f.method === "express" ? "Please choose today or a later date." : "The earliest date is tomorrow.";
  if (m.window && !(f.window in windowsFor(f.method))) e.window = "Please choose a time window.";
  return e;
}
