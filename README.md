# FLEURÉ: flowers, made personal

A flower boutique site built around a real-time 3D bouquet builder. Next.js 16 (App Router), TypeScript, Tailwind v4, React Three Fiber and drei, Motion, Zustand, Lucide.

## Run

```bash
npm install
npm run dev          # http://localhost:3000
npm test             # unit tests (Vitest): pricing, bouquet rules, WhatsApp text, share links, checkout validation, layout
npm run typecheck
npm run lint
npm run build && npm start   # production
```

Node 20+.

## Deploy

- **Vercel:** import the repo, framework "Next.js", no extra settings. Set `NEXT_PUBLIC_SITE_URL` to the real domain; it feeds the canonical URLs, sitemap and Open Graph tags.
- **Any Node host:** run `npm run build`, then `npm start` (set `PORT` to change the port).

## Where to change things

| What | File |
|---|---|
| Brand name, tagline, e-mail, hours, **WhatsApp number** | `src/config/site.ts` |
| Every price: stems, packaging, ribbon, card, gift box, delivery, limits | `src/config/pricing.ts` (in cents) |
| Flower names, notes, photos and colours | `src/data/flowers.ts` |
| Collection recipes, occasions and descriptions | `src/data/collection.ts` (each listed price is computed from its recipe, and a test checks it) |
| Policies, care steps, FAQ, sample reviews | `src/data/content.ts` |
| Scene atmospheres (lights, fog, snow) | `src/lib/themes.ts` |
| 3D flower shapes | `src/three/geometry.ts` |
| Photographs | `public/img/`; after changing which photos are used, run `node scripts/credits.mjs` to refresh the footer credits |

**WhatsApp:** `whatsappNumber` is empty on purpose. Until it is set, every WhatsApp button opens WhatsApp with the order text already written and lets the customer pick who to send it to, and checkout says the shop number is pending. Set it in international format (digits only, e.g. `15551234567`).

## Payments (not connected)

Nothing is charged on this site. The "Pay online" button stays disabled until payments are switched on; orders go out through WhatsApp. To connect Stripe Checkout (the steps are also in `src/lib/payments.ts`):

1. `npm i stripe`, then set `STRIPE_SECRET_KEY` and `NEXT_PUBLIC_PAYMENTS_ENABLED=true`.
2. Add `src/app/api/checkout/route.ts`. It must **re-price the bag on the server** with `orderTotals()` from `src/lib/pricing.ts` (never trust client totals) and create a Checkout Session.
3. Return its URL; `startOnlinePayment()` already redirects to it.
4. Add a webhook route for `checkout.session.completed` and only treat an order as paid there.

## Still needed before launch

- The real WhatsApp number, domain, e-mail and studio address.
- Your own photographs. The current ones are licensed Wikimedia Commons stand-ins, credited in the footer.
- Real customer reviews. The current three are labelled "Sample review" on the page.
- Confirmed delivery, replacement and freshness policies. The text in `content.ts` is a draft.
- A payment provider (see above).
