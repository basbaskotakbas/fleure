/**
 * Payment integration point.
 *
 * No payment provider is connected, so checkout never takes or simulates a payment.
 * To add Stripe:
 *   1. npm i stripe, set STRIPE_SECRET_KEY and NEXT_PUBLIC_PAYMENTS_ENABLED=true.
 *   2. Add app/api/checkout/route.ts that re-prices the posted bag with orderTotals()
 *      (never trust client totals) and creates a Stripe Checkout Session.
 *   3. Implement startOnlinePayment below to POST the order and redirect to session.url.
 *   4. Add a webhook route to mark orders paid.
 */
import type { CheckoutForm } from "./checkout";
import type { OrderLine } from "./pricing";

export const paymentsEnabled = process.env.NEXT_PUBLIC_PAYMENTS_ENABLED === "true";

export async function startOnlinePayment(order: { items: OrderLine[]; customer: CheckoutForm }): Promise<{ redirectUrl: string }> {
  if (!paymentsEnabled) throw new Error("Online payment is not connected yet.");
  const res = await fetch("/api/checkout", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(order),
  });
  if (!res.ok) throw new Error("The payment could not be started. Please try again or order via WhatsApp.");
  return res.json();
}
