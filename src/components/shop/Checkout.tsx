"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { limits } from "@/config/pricing";
import { deliveryWindows, earliestDeliveryDate, validateCheckout, type CheckoutErrors, type CheckoutForm } from "@/lib/checkout";
import { paymentsEnabled, startOnlinePayment } from "@/lib/payments";
import { formatUSD, orderTotals } from "@/lib/pricing";
import { buildWhatsAppMessage, whatsappConfigured, whatsappLink } from "@/lib/whatsapp";
import { useCart } from "@/store/cart";
import { WhatsAppIcon } from "../site/WhatsApp";
import { CartLine, useEditCartItem } from "./CartDrawer";

const empty: CheckoutForm = { name: "", phone: "", email: "", address: "", date: "", time: "", notes: "", cardMessage: "" };
const DRAFT_KEY = "fleure-checkout";

function Field({ id, label, error, children, hint }: { id: keyof CheckoutForm; label: string; error?: string; children: React.ReactNode; hint?: string }) {
  return (
    <div>
      <label htmlFor={id} className="text-[13px] font-semibold">
        {label}
      </label>
      {hint && <p className="text-[12px] text-muted">{hint}</p>}
      <div className="mt-1.5">{children}</div>
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-[12.5px] text-[#9B2335]">
          {error}
        </p>
      )}
    </div>
  );
}

const inputCls = "w-full min-h-12 border border-line bg-transparent px-3.5 text-[15px] outline-none transition-colors focus:border-charcoal aria-[invalid=true]:border-[#9B2335]";

export function Checkout() {
  const items = useCart((s) => s.items);
  const edit = useEditCartItem();
  const [form, setForm] = useState<CheckoutForm>(empty);
  const [errors, setErrors] = useState<CheckoutErrors>({});
  const [status, setStatus] = useState<string | null>(null);
  const totals = orderTotals(items);
  const minDate = useMemo(() => earliestDeliveryDate(), []);

  // Keep the form between visits (this browser only).
  useEffect(() => {
    try {
      const saved = localStorage.getItem(DRAFT_KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- restoring a draft from storage
      if (saved) setForm({ ...empty, ...JSON.parse(saved) });
    } catch {
      /* ignore a corrupt draft */
    }
  }, []);
  useEffect(() => {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(form));
  }, [form]);

  const set = (k: keyof CheckoutForm) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    if (errors[k]) setErrors((er) => ({ ...er, [k]: undefined }));
  };

  const check = () => {
    const e = validateCheckout(form);
    setErrors(e);
    const first = Object.keys(e)[0];
    if (first) document.getElementById(first)?.focus();
    return !first;
  };

  const orderItems = items.map((i) =>
    form.cardMessage.trim() && i.config.card.enabled && !i.config.card.message.trim()
      ? { ...i, config: { ...i.config, card: { enabled: true, message: form.cardMessage } } }
      : i,
  );

  const slot = deliveryWindows.find((w) => w.id === form.time)?.label;
  const message = buildWhatsAppMessage({
    items: orderItems,
    deliveryDate: form.date,
    deliveryTime: slot,
    customer: { name: form.name, phone: form.phone, address: form.address },
    notes: form.notes,
  });

  const orderWhatsApp = () => {
    if (!check()) return;
    globalThis.open(whatsappLink(message), "_blank", "noopener,noreferrer");
    setStatus("WhatsApp opened with your order. Send the message and we will confirm the details and payment with you. Your bag stays here until you clear it.");
  };

  const payOnline = async () => {
    if (!check()) return;
    try {
      const { redirectUrl } = await startOnlinePayment({ items: orderItems, customer: form });
      globalThis.location.href = redirectUrl;
    } catch (err) {
      setStatus((err as Error).message);
    }
  };

  if (!items.length)
    return (
      <div className="py-10">
        <p className="font-display text-[40px] leading-tight">Your bag is empty.</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/builder" className="btn btn-primary">Create a bouquet</Link>
          <Link href="/collection" className="btn btn-quiet">See the collection</Link>
        </div>
      </div>
    );

  const anyCard = items.some((i) => i.config.card.enabled);

  return (
    <div className="grid gap-14 lg:grid-cols-[1.15fr_1fr] lg:gap-20">
      <form noValidate onSubmit={(e) => { e.preventDefault(); orderWhatsApp(); }} className="space-y-10" aria-describedby="form-note">
        <fieldset className="space-y-5">
          <legend className="font-display mb-2 text-[32px]">Your details</legend>
          <Field id="name" label="Full name" error={errors.name}>
            <input id="name" autoComplete="name" className={inputCls} value={form.name} onChange={set("name")} aria-invalid={!!errors.name} aria-describedby={errors.name ? "name-error" : undefined} />
          </Field>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field id="phone" label="Phone" error={errors.phone}>
              <input id="phone" type="tel" autoComplete="tel" className={inputCls} value={form.phone} onChange={set("phone")} aria-invalid={!!errors.phone} aria-describedby={errors.phone ? "phone-error" : undefined} />
            </Field>
            <Field id="email" label="Email (optional)" error={errors.email}>
              <input id="email" type="email" autoComplete="email" className={inputCls} value={form.email} onChange={set("email")} aria-invalid={!!errors.email} aria-describedby={errors.email ? "email-error" : undefined} />
            </Field>
          </div>
        </fieldset>
        <fieldset className="space-y-5">
          <legend className="font-display mb-2 text-[32px]">Delivery</legend>
          <Field id="address" label="Delivery address" error={errors.address} hint="Street, building, apartment and city">
            <textarea id="address" rows={2} autoComplete="street-address" className={`${inputCls} py-3`} value={form.address} onChange={set("address")} aria-invalid={!!errors.address} aria-describedby={errors.address ? "address-error" : undefined} />
          </Field>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field id="date" label="Date" error={errors.date}>
              <input id="date" type="date" min={minDate} className={inputCls} value={form.date} onChange={set("date")} aria-invalid={!!errors.date} aria-describedby={errors.date ? "date-error" : undefined} />
            </Field>
            <Field id="time" label="Time window" error={errors.time}>
              <select id="time" className={inputCls} value={form.time} onChange={set("time")} aria-invalid={!!errors.time} aria-describedby={errors.time ? "time-error" : undefined}>
                <option value="">Choose a window</option>
                {deliveryWindows.map((w) => (
                  <option key={w.id} value={w.id}>{w.label}</option>
                ))}
              </select>
            </Field>
          </div>
          {anyCard && (
            <Field id="cardMessage" label="Card text" hint="Used for any card in your bag that has no message yet">
              <textarea id="cardMessage" rows={2} maxLength={limits.maxCardLength} className={`${inputCls} py-3`} value={form.cardMessage} onChange={set("cardMessage")} />
            </Field>
          )}
          <Field id="notes" label="Notes for the florist (optional)">
            <textarea id="notes" rows={3} maxLength={600} className={`${inputCls} py-3`} value={form.notes} onChange={set("notes")} placeholder="Colours to avoid, a surprise delivery, a door code…" />
          </Field>
        </fieldset>

        <div className="space-y-3">
          <button type="submit" className="btn btn-primary w-full">
            <WhatsAppIcon /> Send order via WhatsApp · {formatUSD(totals.total)}
          </button>
          <button type="button" className="btn btn-quiet w-full" disabled={!paymentsEnabled} onClick={payOnline} aria-describedby="pay-note">
            Pay online by card
          </button>
          <p id="pay-note" className="text-[12.5px] leading-relaxed text-muted">
            {paymentsEnabled
              ? "You will be taken to our secure payment page."
              : "Online card payment is not connected yet. Nothing is charged on this site: order via WhatsApp and we confirm the bouquet, delivery and payment with you."}
          </p>
          {!whatsappConfigured() && (
            <p id="form-note" className="text-[12.5px] leading-relaxed text-muted">
              Shop number pending: WhatsApp will open with your order text and let you choose who to send it to.
            </p>
          )}
          {status && (
            <p role="status" className="bg-blush/50 px-4 py-3 text-[13.5px] leading-relaxed">
              {status}
            </p>
          )}
        </div>
      </form>

      <aside aria-labelledby="summary-h" className="lg:sticky lg:top-[calc(var(--header-h)+32px)] lg:self-start">
        <h2 id="summary-h" className="font-display text-[32px]">Your order</h2>
        <ul className="mt-2">
          {items.map((i) => (
            <CartLine key={i.id} item={i} compact onEdit={() => edit(i)} />
          ))}
        </ul>
        <dl className="mt-5 space-y-2 text-[14px]">
          <div className="flex justify-between"><dt className="text-muted">Bouquets</dt><dd className="tabular-nums">{formatUSD(totals.subtotal)}</dd></div>
          {totals.discount > 0 && <div className="flex justify-between"><dt className="text-muted">Discount</dt><dd className="tabular-nums">−{formatUSD(totals.discount)}</dd></div>}
          <div className="flex justify-between"><dt className="text-muted">Delivery</dt><dd className="tabular-nums">{formatUSD(totals.delivery)}</dd></div>
          <div className="flex justify-between border-t border-line pt-3 text-[18px] font-semibold"><dt>Total</dt><dd className="tabular-nums">{formatUSD(totals.total)}</dd></div>
        </dl>
        <p className="mt-3 text-[12.5px] text-muted">All prices in US dollars. No other fees.</p>
      </aside>
    </div>
  );
}
