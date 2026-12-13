export interface CheckoutForm {
  name: string;
  phone: string;
  email: string;
  address: string;
  date: string; // yyyy-mm-dd
  time: string;
  notes: string;
  cardMessage: string;
}

export type CheckoutErrors = Partial<Record<keyof CheckoutForm, string>>;

export const deliveryWindows = [
  { id: "morning", label: "Morning, 9 am – 12 pm" },
  { id: "afternoon", label: "Afternoon, 12 – 4 pm" },
  { id: "evening", label: "Evening, 4 – 8 pm" },
] as const;

const iso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/** Earliest date a new order can be delivered: tomorrow. */
export const earliestDeliveryDate = (today = new Date()) =>
  iso(new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1));

export function validateCheckout(f: CheckoutForm, today = new Date()): CheckoutErrors {
  const e: CheckoutErrors = {};
  if (f.name.trim().length < 2) e.name = "Please enter the name for the order.";
  if (f.phone.replace(/\D/g, "").length < 7) e.phone = "Please enter a phone number we can call.";
  if (f.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) e.email = "This email address looks incomplete.";
  if (f.address.trim().length < 8) e.address = "Please enter the full delivery address.";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(f.date)) e.date = "Please choose a delivery date.";
  else if (f.date < earliestDeliveryDate(today)) e.date = "The earliest delivery is tomorrow.";
  if (!f.time) e.time = "Please choose a delivery window.";
  return e;
}
