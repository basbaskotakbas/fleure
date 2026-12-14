/**
 * Delivery methods, zones and time windows. Prices in US cents. These are demonstration values
 * from the brief: replace the zones with the shop's real coverage and confirm every price.
 * Nothing here promises an exact arrival time; the florist confirms each slot.
 */

export const deliveryMethods = {
  standard: {
    name: "Standard Delivery",
    price: 1000,
    note: "Delivered within the time window you choose.",
    address: true,
    window: true,
  },
  express: {
    name: "Express Delivery",
    price: 2000,
    note: "Prepared first and sent as soon as the florist can. They confirm the time with you.",
    address: true,
    window: false,
  },
  scheduled: {
    name: "Scheduled Delivery",
    price: 1500,
    note: "A narrower window on the day you pick, for a moment that has to land.",
    address: true,
    window: true,
  },
  surprise: {
    name: "Premium Surprise Delivery",
    price: 2500,
    note: "Hand-delivered without your name unless you add it, with your instructions for the courier.",
    address: true,
    window: true,
  },
  pickup: {
    name: "Store Pickup",
    price: 0,
    note: "Collect from the studio at a time you choose.",
    address: false,
    window: true,
  },
} as const;
export type DeliveryMethodId = keyof typeof deliveryMethods;
export const DELIVERY_METHOD_IDS = Object.keys(deliveryMethods) as DeliveryMethodId[];

/** Delivery zones. `surcharge` is added to the method's price; 0 = none. */
export const deliveryZones = {
  centre: { name: "City centre", surcharge: 0 },
  north: { name: "North districts", surcharge: 0 },
  south: { name: "South districts", surcharge: 0 },
  east: { name: "East districts", surcharge: 0 },
  west: { name: "West districts", surcharge: 0 },
} as const;
export type DeliveryZoneId = keyof typeof deliveryZones;

export const timeWindows = {
  morning: "Morning, 9 am – 12 pm",
  midday: "Midday, 12 – 3 pm",
  afternoon: "Afternoon, 3 – 6 pm",
  evening: "Evening, 6 – 9 pm",
} as const;
export type TimeWindowId = keyof typeof timeWindows;

/** Narrower slots offered with Scheduled Delivery. */
export const scheduledSlots = {
  "09": "9 – 10 am",
  "11": "11 am – 12 pm",
  "13": "1 – 2 pm",
  "15": "3 – 4 pm",
  "17": "5 – 6 pm",
  "19": "7 – 8 pm",
} as const;
export type ScheduledSlotId = keyof typeof scheduledSlots;

export function deliveryFee(method: DeliveryMethodId, zone?: DeliveryZoneId | ""): number {
  const m = deliveryMethods[method];
  if (!m.address) return m.price;
  return m.price + (zone && zone in deliveryZones ? deliveryZones[zone].surcharge : 0);
}
