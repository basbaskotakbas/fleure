import type { FlowerId } from "@/config/pricing";

/** Pairings our florists reach for. Each adds the partner in a proportion that suits the lead flower. */
export const pairings: { lead: FlowerId; partner: FlowerId; ratio: number; why: string }[] = [
  { lead: "white-rose", partner: "eucalyptus", ratio: 0.5, why: "Silver leaves make white look whiter" },
  { lead: "pink-peony", partner: "white-ranunculus", ratio: 0.8, why: "Small white whorls beside full blooms" },
  { lead: "burgundy-rose", partner: "calla-lily", ratio: 0.6, why: "Clean ivory lines against deep wine" },
  { lead: "hydrangea", partner: "garden-rose", ratio: 1.5, why: "Cupped roses nested in soft clouds" },
  { lead: "white-orchid", partner: "white-rose", ratio: 3, why: "Orchids floating over a bed of roses" },
  { lead: "lavender", partner: "white-tulip", ratio: 0.8, why: "Cool lilac spikes with clean white cups" },
  { lead: "red-rose", partner: "gypsophila", ratio: 0.3, why: "A veil of tiny blooms around red" },
  { lead: "peach-rose", partner: "freesia", ratio: 0.6, why: "Arching freesia warms apricot" },
  { lead: "garden-rose", partner: "eucalyptus", ratio: 0.5, why: "The loose Parisian hand-tie" },
  { lead: "tulip", partner: "white-tulip", ratio: 0.6, why: "Two tones of one spring flower" },
];

/** Up to `max` suggestions for the current mix: partners of the flowers already in it, missing from it. */
export function suggestFor(counts: Partial<Record<FlowerId, number>>, max = 3) {
  const have = new Set(Object.keys(counts));
  const seen = new Set<FlowerId>();
  return pairings
    .filter((p) => have.has(p.lead) && !have.has(p.partner) && !seen.has(p.partner) && seen.add(p.partner))
    .slice(0, max)
    .map((p) => ({ ...p, count: Math.max(1, Math.round((counts[p.lead] ?? 1) * p.ratio)) }));
}
