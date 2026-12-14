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
| Every price: 41 stems, packaging, ribbon, card, limits | `src/config/pricing.ts` (in cents) |
| Delivery methods and prices, areas, time windows | `src/config/delivery.ts` (areas are placeholders) |
| Card papers, handwriting scripts, inks, envelopes, seals | `src/config/letters.ts` |
| Order tracking (not connected) | `src/lib/tracking.ts`: implement `TrackingProvider` once a courier system exists |
| Flower names, notes, photos and colours | `src/data/flowers.ts` |
| Collection recipes, occasions and descriptions | `src/data/collection.ts` (each listed price is computed from its recipe, and a test checks it) |
| Policies, care steps, FAQ, sample reviews | `src/data/content.ts` |
| Scene atmospheres (lights, fog, snow) | `src/lib/themes.ts` |
| 3D flower shapes, per species | `src/three/species.ts` (sheets and tubes in `src/three/geometry.ts`) |
| How stems are placed | `src/lib/arrangement.ts` (role-aware spiral, tested in `src/lib/__tests__`) |
| Photographs | `public/img/`; after changing which photos are used, run `node scripts/credits.mjs` to refresh the footer credits |

**WhatsApp:** `whatsappNumber` is empty on purpose. Until it is set, every WhatsApp button opens WhatsApp with the order text already written and lets the customer pick who to send it to, and checkout says the shop number is pending. Set it in international format (digits only, e.g. `15551234567`).

## Collection images

Every collection image is a still of that bouquet's exact recipe from the 3D builder. To redo them after changing recipes or flower shapes, with the dev server running:

1. Open `http://localhost:3000/render/<slug>?view=front|top|detail` (dev only; the route is a 404 in production) and wait for `<html data-scene-ready="1">`. `/render/mix?mix=white-rose:5,eucalyptus:3` renders any composition.
2. Screenshot at 1200×1500 into one folder, named `<slug>.png`, `<slug>-top.png`, `<slug>-detail.png`.
3. `node scripts/bouquet-images.mjs <folder>` writes `public/img/bouquets/<name>{-500,-960,}.webp`.

Do not edit files under `src` while a batch runs: hot reload aborts the page.

## Payments (not connected)

Nothing is charged on this site. The "Pay online" button stays disabled until payments are switched on; orders go out through WhatsApp. To connect Stripe Checkout (the steps are also in `src/lib/payments.ts`):

1. `npm i stripe`, then set `STRIPE_SECRET_KEY` and `NEXT_PUBLIC_PAYMENTS_ENABLED=true`.
2. Add `src/app/api/checkout/route.ts`. It must **re-price the bag on the server** with `orderTotals()` from `src/lib/pricing.ts` (never trust client totals) and create a Checkout Session.
3. Return its URL; `startOnlinePayment()` already redirects to it.
4. Add a webhook route for `checkout.session.completed` and only treat an order as paid there.

## Still needed before launch

- The real WhatsApp number, domain, e-mail and studio address.
- Your own photographs. The current ones are licensed Wikimedia Commons stand-ins, credited in the footer.
- Real customer reviews. The current three are labelled "Sample story" on the page.
- The real delivery areas and any surcharges (`src/config/delivery.ts`), and a courier system for live tracking.
- Confirmed delivery, replacement and freshness policies. The text in `content.ts` is a draft.
- A payment provider (see above).
