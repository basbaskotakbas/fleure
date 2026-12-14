"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { DELIVERY_METHOD_IDS, deliveryMethods, deliveryZones, type DeliveryMethodId } from "@/config/delivery";
import { emptyCheckout, earliestDeliveryDate, restoreCheckout, validateCheckout, windowsFor, type CheckoutErrors, type CheckoutForm } from "@/lib/checkout";
import { paymentsEnabled, startOnlinePayment } from "@/lib/payments";
import { formatUSD, orderTotals } from "@/lib/pricing";
import { trackingSteps } from "@/lib/tracking";
import { buildWhatsAppMessage, whatsappConfigured, whatsappLink } from "@/lib/whatsapp";
import { useCart } from "@/store/cart";
import { WhatsAppIcon } from "../site/WhatsApp";
import { CartLine, useEditCartItem } from "./CartDrawer";
import { Totals } from "./Totals";

const DRAFT_KEY = "fleure-checkout-v2";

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
  const setDelivery = useCart((s) => s.setDelivery);
  const edit = useEditCartItem();
  const [form, setForm] = useState<CheckoutForm>(emptyCheckout);
  const [errors, setErrors] = useState<CheckoutErrors>({});
  const [status, setStatus] = useState<string | null>(null);
  const method = deliveryMethods[form.method];
  const choice = useMemo(() => ({ method: form.method, zone: (form.zone || "") as keyof typeof deliveryZones | "" }), [form.method, form.zone]);
  const totals = orderTotals(items, choice);
  const minDate = useMemo(() => earliestDeliveryDate(form.method), [form.method]);
  const windows = windowsFor(form.method);

  // Keep the form between visits (this browser only).
  useEffect(() => {
    try {
      const saved = localStorage.getItem(DRAFT_KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- restoring a draft from storage
      if (saved) setForm(restoreCheckout(JSON.parse(saved)));
    } catch {
      /* ignore a corrupt draft */
    }
  }, []);
  useEffect(() => {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(form));
    setDelivery(choice);
  }, [form, choice, setDelivery]);

  const update = (patch: Partial<CheckoutForm>) => {
    setForm((f) => ({ ...f, ...patch }));
    setErrors((er) => {
      const next = { ...er };
      for (const k of Object.keys(patch)) delete next[k as keyof CheckoutForm];
      return next;
    });
  };
  const set = (k: keyof CheckoutForm) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => update({ [k]: e.target.value });
  const pickMethod = (id: DeliveryMethodId) => update({ method: id, window: id in windowsFor(form.method) && form.window in windowsFor(id) ? form.window : "" });

  const check = () => {
    const e = validateCheckout(form);
    setErrors(e);
    const first = Object.keys(e)[0];
    if (first) document.getElementById(first)?.focus();
    return !first;
  };

  const message = buildWhatsAppMessage({ items, delivery: choice, form });

  const orderWhatsApp = () => {
    if (!check()) return;
    globalThis.open(whatsappLink(message), "_blank", "noopener,noreferrer");
    setStatus("WhatsApp opened with your full order. Send the message: the florist confirms the bouquet, the delivery slot and payment with you. Your bag stays here until you clear it.");
  };

  const payOnline = async () => {
    if (!check()) return;
    try {
      const { redirectUrl } = await startOnlinePayment({ items, customer: form });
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

  const err = (k: keyof CheckoutForm) => ({ "aria-invalid": !!errors[k], "aria-describedby": errors[k] ? `${k}-error` : undefined });

  return (
    <div className="grid gap-14 lg:grid-cols-[1.15fr_1fr] lg:gap-20">
      <form noValidate onSubmit={(e) => { e.preventDefault(); orderWhatsApp(); }} className="space-y-12" aria-describedby="form-note">
        <fieldset>
          <legend className="font-display mb-4 text-[32px]">How should it arrive?</legend>
          <div role="radiogroup" aria-label="Delivery method" id="method" className="grid gap-2">
            {DELIVERY_METHOD_IDS.map((id) => {
              const m = deliveryMethods[id];
              const on = form.method === id;
              return (
                <label key={id} className={`flex min-h-16 cursor-pointer items-start gap-3 border px-4 py-3 transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-champagne-deep ${on ? "border-charcoal" : "border-line hover:border-charcoal/40"}`}>
                  <input type="radio" name="method" className="sr-only" checked={on} onChange={() => pickMethod(id)} />
                  <span className={`mt-1 h-4 w-4 shrink-0 rounded-full border ${on ? "border-[5px] border-charcoal" : "border-charcoal/40"}`} />
                  <span className="flex-1">
                    <span className="block text-[14.5px] font-semibold">{m.name}</span>
                    <span className="block text-[12.5px] leading-relaxed text-muted">{m.note}</span>
                  </span>
                  <span className="text-[14px] tabular-nums">{m.price ? formatUSD(m.price) : "Free"}</span>
                </label>
              );
            })}
          </div>
        </fieldset>

        {method.address && (
          <fieldset className="space-y-5">
            <legend className="font-display mb-2 text-[32px]">Where to</legend>
            <Field id="zone" label="Area" error={errors.zone} hint="Demonstration areas: the shop confirms its real delivery map.">
              <select id="zone" className={inputCls} value={form.zone} onChange={set("zone")} {...err("zone")}>
                <option value="">Choose an area</option>
                {Object.entries(deliveryZones).map(([id, z]) => (
                  <option key={id} value={id}>{z.name}</option>
                ))}
              </select>
            </Field>
            <div className="grid gap-5 sm:grid-cols-[1.6fr_1fr]">
              <Field id="address" label="Street address" error={errors.address}>
                <input id="address" autoComplete="street-address" className={inputCls} value={form.address} onChange={set("address")} {...err("address")} />
              </Field>
              <Field id="apartment" label="Apartment or office">
                <input id="apartment" autoComplete="address-line2" className={inputCls} value={form.apartment} onChange={set("apartment")} />
              </Field>
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field id="recipientName" label="Recipient's name" error={errors.recipientName}>
                <input id="recipientName" className={inputCls} value={form.recipientName} onChange={set("recipientName")} {...err("recipientName")} />
              </Field>
              <Field id="recipientPhone" label="Recipient's phone" error={errors.recipientPhone} hint="Only for the courier">
                <input id="recipientPhone" type="tel" className={inputCls} value={form.recipientPhone} onChange={set("recipientPhone")} {...err("recipientPhone")} />
              </Field>
            </div>
            <Field id="courierNote" label="For the courier (optional)">
              <input id="courierNote" maxLength={200} className={inputCls} value={form.courierNote} onChange={set("courierNote")} placeholder="Door code, a side entrance, a reception desk…" />
            </Field>
            <label className="flex min-h-11 cursor-pointer items-center gap-3 text-[14px]">
              <input type="checkbox" checked={form.anonymous} onChange={(e) => update({ anonymous: e.target.checked })} className="h-4 w-4 accent-charcoal" />
              Send anonymously: we will not tell the recipient who sent it
            </label>
          </fieldset>
        )}

        <fieldset className="space-y-5">
          <legend className="font-display mb-2 text-[32px]">When</legend>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field id="date" label={form.method === "pickup" ? "Pickup date" : "Date"} error={errors.date}>
              <input id="date" type="date" min={minDate} className={inputCls} value={form.date} onChange={set("date")} {...err("date")} />
            </Field>
            {method.window ? (
              <Field id="window" label={form.method === "scheduled" ? "Time slot" : "Time window"} error={errors.window}>
                <select id="window" className={inputCls} value={form.window} onChange={set("window")} {...err("window")}>
                  <option value="">Choose</option>
                  {Object.entries(windows).map(([id, label]) => (
                    <option key={id} value={id}>{label}</option>
                  ))}
                </select>
              </Field>
            ) : (
              <p className="self-end pb-3 text-[13px] leading-relaxed text-muted">Express: the florist confirms the time with you after you send the order.</p>
            )}
          </div>
          <p className="text-[12.5px] leading-relaxed text-muted">The florist confirms every slot before your order is final. We never promise an arrival time we have not confirmed.</p>
        </fieldset>

        <fieldset className="space-y-5">
          <legend className="font-display mb-2 text-[32px]">You</legend>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field id="senderName" label="Your name" error={errors.senderName}>
              <input id="senderName" autoComplete="name" className={inputCls} value={form.senderName} onChange={set("senderName")} {...err("senderName")} />
            </Field>
            <Field id="senderPhone" label="Your phone" error={errors.senderPhone}>
              <input id="senderPhone" type="tel" autoComplete="tel" className={inputCls} value={form.senderPhone} onChange={set("senderPhone")} {...err("senderPhone")} />
            </Field>
          </div>
          <Field id="email" label="Email (optional)" error={errors.email}>
            <input id="email" type="email" autoComplete="email" className={inputCls} value={form.email} onChange={set("email")} {...err("email")} />
          </Field>
          <Field id="notes" label="Wishes for the florist (optional)">
            <textarea id="notes" rows={3} maxLength={600} className={`${inputCls} py-3`} value={form.notes} onChange={set("notes")} placeholder="Colours to avoid, a scent they love…" />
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
        <div className="mt-5">
          <Totals items={items} delivery={choice} large />
        </div>
        <p className="mt-3 text-[12.5px] text-muted">All prices in US dollars. No other fees.</p>
        <div className="mt-10 border-t border-line pt-6">
          <h3 className="eyebrow text-muted">After you order</h3>
          <ol className="mt-3 space-y-2 text-[13px]">
            {trackingSteps.map((s, i) => (
              <li key={s.id} className="flex items-center gap-3">
                <span className="flex h-6 w-6 items-center justify-center rounded-full border border-line text-[11px] tabular-nums">{i + 1}</span>
                {s.label}
              </li>
            ))}
          </ol>
          <p className="mt-3 text-[12px] leading-relaxed text-muted">The florist sends you each step on WhatsApp. Live tracking on this site comes when the shop connects its courier system.</p>
        </div>
      </aside>
    </div>
  );
}
