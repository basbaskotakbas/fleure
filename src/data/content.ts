/**
 * Editorial copy. Policies here are DRAFTS for the shop owner to confirm before launch.
 */

export const trust = [
  {
    title: "Freshness",
    text: "Stems are conditioned in the studio before they are tied, so they open over the following days rather than the first evening.",
  },
  {
    title: "Delivery",
    text: "Standard $10, Scheduled $15, Express $20, Premium Surprise $25, or collect it free from the studio. The florist confirms every slot before your order is final.",
  },
  {
    title: "Replacements",
    text: "If a bouquet arrives damaged, send a photo on the day of delivery and we will arrange a replacement.",
  },
  {
    title: "Payment",
    text: "Online card payment is being set up. Until then, orders are confirmed over WhatsApp and paid on confirmation: nothing is charged on this site.",
  },
  {
    title: "Our florists",
    text: "Your bouquet is tied by hand from the stems you chose, in the shape you saw in 3D. If a stem is unavailable we ask you before swapping it.",
  },
  {
    title: "Care",
    text: "Recut stems at an angle, use a clean vase with cool water, change it every two days and keep flowers away from fruit and radiators.",
  },
];

export const careSteps = [
  "Recut 2 cm off each stem at an angle, under water if you can.",
  "Clean vase, cool water, one sachet of flower food.",
  "Change the water every two days and recut the stems.",
  "Keep away from direct sun, radiators and ripening fruit.",
];

export interface Review {
  name: string;
  rating: number;
  text: string;
  date: string;
  photo: string;
  photoAlt: string;
  verified: boolean;
}

/** SAMPLE CONTENT: replace with real, verified customer reviews before launch. */
export const sampleReviews: Review[] = [
  {
    name: "Sample customer A.",
    rating: 5,
    text: "I built a bouquet of white roses and lilies for my mother and the one that arrived looked just like the one I had turned around on screen.",
    date: "2026-11-02",
    photo: "/img/photo-f146664382",
    photoAlt: "A pink and white tulip",
    verified: false,
  },
  {
    name: "Sample customer B.",
    rating: 5,
    text: "Seeing the price change as I added peonies made it easy to stay on budget. The card was handwritten, which I did not expect.",
    date: "2026-10-18",
    photo: "/img/photo-f76420749",
    photoAlt: "Coral tulips on a table",
    verified: false,
  },
  {
    name: "Sample customer C.",
    rating: 4,
    text: "Ordered over WhatsApp with the message the site wrote for me. Quick reply, and delivery was in the window I chose.",
    date: "2026-09-27",
    photo: "/img/photo-f8120811",
    photoAlt: "Pink lilies in a garden",
    verified: false,
  },
];

export const faq = [
  {
    q: "Can I write the card in Russian or Kazakh?",
    a: "Yes. Minimal Handwriting writes Russian and Kazakh, Elegant Calligraphy writes Russian. For any letter a script cannot draw, the preview switches to the closest hand that can and tells you, so no letter goes missing.",
  },
  {
    q: "Is 101 roses really 101 stems?",
    a: "Yes. Every stem in the 3D bouquet is one real stem in the order and on the WhatsApp message, and the price counts each one.",
  },
  {
    q: "Will my bouquet look exactly like the 3D model?",
    a: "The 3D bouquet shows the flowers, quantities, wrap and ribbon you chose. Real flowers vary in size and colour from stem to stem, so our florists match the shape and balance rather than every petal.",
  },
  {
    q: "How is the price worked out?",
    a: "Each stem has its own price, then the wrap, the ribbon and card, and the delivery method you choose. Every part is listed under the total before you order: there are no other fees.",
  },
  {
    q: "When can it be delivered?",
    a: "Standard, Scheduled and Premium Surprise delivery from the next day, in the window you pick. Express can go the same day when the florist has the flowers: they confirm the time with you. We never promise a time we have not confirmed.",
  },
  {
    q: "Can I change a bouquet from the collection?",
    a: "Yes. Choose “Customise this bouquet” and it opens in the 3D builder with every stem in place, ready to add, remove or rewrap.",
  },
  {
    q: "How do I pay?",
    a: "For now, orders are placed through WhatsApp and paid when we confirm them. Online card payment will appear at checkout once it is connected.",
  },
  {
    q: "Can I save a design and come back later?",
    a: "Your bouquet and bag are kept in this browser. You can also save designs by name, or share a link that opens your bouquet for anyone.",
  },
];
