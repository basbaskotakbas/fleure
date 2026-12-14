/**
 * Order tracking: the shape a real courier or order system will plug into.
 * Nothing is connected yet, so `getTracking` always says so; the site never shows a made-up status.
 *
 * To connect a provider: implement `TrackingProvider` (e.g. in src/lib/tracking-provider.ts, calling
 * the courier's API from a server route such as src/app/api/track/[id]/route.ts) and assign it below.
 */

export const trackingSteps = [
  { id: "confirmed", label: "Order confirmed" },
  { id: "preparing", label: "Florist preparing your bouquet" },
  { id: "ready", label: "Bouquet ready" },
  { id: "out", label: "Out for delivery" },
  { id: "delivered", label: "Delivered" },
] as const;
export type TrackingStatus = (typeof trackingSteps)[number]["id"];

export interface TrackingInfo {
  orderId: string;
  status: TrackingStatus;
  /** ISO time of each step reached so far, as reported by the provider. */
  history: { status: TrackingStatus; at: string }[];
}

export interface TrackingProvider {
  get(orderId: string): Promise<TrackingInfo | null>;
}

const provider: TrackingProvider | null = null;

export const trackingConnected = () => provider !== null;

export async function getTracking(orderId: string): Promise<{ connected: false } | { connected: true; info: TrackingInfo | null }> {
  if (!provider) return { connected: false };
  return { connected: true, info: await (provider as TrackingProvider).get(orderId) };
}
