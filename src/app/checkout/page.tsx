import type { Metadata } from "next";
import { Checkout } from "@/components/shop/Checkout";

export const metadata: Metadata = {
  title: "Checkout",
  description: "Delivery details and order summary.",
  robots: { index: false },
};

export default function CheckoutPage() {
  return (
    <main id="main" className="pb-28 pt-[calc(var(--header-h)+56px)]">
      <div className="wrap">
        <p className="eyebrow text-muted">Checkout</p>
        <h1 className="font-display mt-3 text-[clamp(44px,6vw,84px)]">Almost there.</h1>
        <div className="mt-12">
          <Checkout />
        </div>
      </div>
    </main>
  );
}
