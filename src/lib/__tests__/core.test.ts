import { describe, expect, it } from "vitest";
import {
  addStem,
  countByFlower,
  defaultCard,
  emptyBouquet,
  fromCounts,
  normalizeConfig,
  removeOne,
  removeStem,
  scaleTo,
  setFlowerCount,
  type BouquetConfig,
} from "../bouquet";
import { bouquetPrice, formatUSD, orderTotals } from "../pricing";
import { buildWhatsAppMessage, whatsappLink } from "../whatsapp";
import { decodeDesign, encodeDesign } from "../share";
import { defaultTheme } from "../themes";
import { emptyCheckout, restoreCheckout, validateCheckout, type CheckoutForm } from "../checkout";
import { collection, findItem } from "@/data/collection";
import { FLOWER_IDS, flowerPrices, limits } from "@/config/pricing";
import { flowers } from "@/data/flowers";
import { scriptFor } from "@/config/letters";

const seq = () => {
  let n = 0;
  return () => ++n;
};

const sample = (): BouquetConfig => ({
  ...fromCounts({ "red-rose": 5, "pink-peony": 3, "white-rose": 2 }, seq()),
  packaging: "matte",
  ribbon: { enabled: true, color: "champagne" },
  card: { ...defaultCard(), enabled: true, message: "Happy Birthday!" },
});

describe("formatUSD", () => {
  it("formats cents as dollars with two decimals", () => {
    expect(formatUSD(4900)).toBe("$49.00");
    expect(formatUSD(0)).toBe("$0.00");
    expect(formatUSD(123456)).toBe("$1,234.56");
  });
});

describe("flower library", () => {
  it("has the brief's demo prices and complete data for every variety", () => {
    expect(FLOWER_IDS.length).toBe(41);
    const brief: Record<string, number> = {
      "pink-rose": 700, "peach-rose": 800, "yellow-rose": 600, "burgundy-rose": 900, "garden-rose": 1200, "spray-rose": 800,
      "white-peony": 1100, "coral-peony": 1300, "white-tulip": 500, "purple-tulip": 600, "double-tulip": 800,
      "white-orchid": 1800, "pink-orchid": 1900, cymbidium: 2200, "blue-hydrangea": 1300, "pink-hydrangea": 1300,
      "calla-lily": 1000, "oriental-lily": 1200, "white-ranunculus": 900, "pink-ranunculus": 1000, anemone: 800,
      lisianthus: 800, freesia: 600, delphinium: 900, dahlia: 1000, chrysanthemum: 600, gerbera: 500, carnation: 400,
      lavender: 500, gypsophila: 600,
    };
    for (const [id, price] of Object.entries(brief)) expect(flowerPrices[id as keyof typeof flowerPrices], id).toBe(price);
    for (const id of FLOWER_IDS) {
      const f = flowers[id];
      expect(f.name && f.description && f.category && f.colour, id).toBeTruthy();
      expect(f.photo, `${id} photo`).toMatch(/^\/img\//);
    }
  });
});

describe("bouquet operations", () => {
  it("adds and removes single stems", () => {
    const next = seq();
    let b = addStem(emptyBouquet(), "red-rose", next);
    b = addStem(b, "red-rose", next);
    b = addStem(b, "lily", next);
    expect(countByFlower(b)).toEqual({ "red-rose": 2, lily: 1 });
    b = removeOne(b, "red-rose");
    expect(countByFlower(b)).toEqual({ "red-rose": 1, lily: 1 });
    const lily = b.stems.find((s) => s.flower === "lily")!;
    b = removeStem(b, lily.id);
    expect(countByFlower(b)).toEqual({ "red-rose": 1 });
  });

  it("keeps existing stems when changing a count", () => {
    const next = seq();
    let b = fromCounts({ tulip: 2, "pink-peony": 1 }, next);
    const ids = b.stems.map((s) => s.id);
    b = setFlowerCount(b, "tulip", 5, next);
    expect(countByFlower(b).tulip).toBe(5);
    expect(ids.every((id) => b.stems.some((s) => s.id === id))).toBe(true);
    b = setFlowerCount(b, "tulip", 0, next);
    expect(countByFlower(b).tulip).toBeUndefined();
  });

  it("enforces per-flower and total limits", () => {
    const next = seq();
    let b = setFlowerCount(emptyBouquet(), "red-rose", 999, next);
    expect(countByFlower(b)["red-rose"]).toBe(limits.maxPerFlower);
    b = setFlowerCount(b, "white-rose", 999, next);
    expect(b.stems.length).toBe(limits.maxStems);
    expect(addStem(b, "lily", next)).toBe(b);
  });

  it("rescales to a size while keeping the mix", () => {
    const b = scaleTo(fromCounts({ "red-rose": 4, "white-rose": 2, eucalyptus: 1 }, seq()), 101, seq());
    expect(b.stems.length).toBe(101);
    const c = countByFlower(b);
    expect(c["red-rose"]! / c["white-rose"]!).toBeCloseTo(2, 0);
    expect(c.eucalyptus).toBeGreaterThan(10);
  });
});

describe("saved data from earlier versions", () => {
  it("drops the retired gift box and unknown flowers, and fills card defaults", () => {
    const old = {
      stems: [{ id: "a", flower: "red-rose", seed: 3 }, { id: "b", flower: "orchid-xyz", seed: 4 }],
      packaging: "signature",
      ribbon: { enabled: true, color: "sage" },
      card: { enabled: true, message: "Hi" },
      giftBox: true,
    };
    const b = normalizeConfig(old);
    expect(b.stems).toHaveLength(1);
    expect("giftBox" in b).toBe(false);
    expect(b.card).toEqual({ ...defaultCard(), enabled: true, message: "Hi" });
    expect(bouquetPrice(b).lines.some((l) => /gift/i.test(l.label))).toBe(false);
  });
});

describe("pricing", () => {
  it("adds flowers, packaging, ribbon and card", () => {
    const p = bouquetPrice(sample());
    expect(p.flowers).toBe(5 * 700 + 3 * 1000 + 2 * 700);
    expect(p.packaging).toBe(800);
    expect(p.accessories).toBe(300 + 400);
    expect(p.total).toBe(7900 + 800 + 700);
  });

  it("prices premium paper, envelope and seal, and skips disabled extras", () => {
    const b = sample();
    const p = bouquetPrice({ ...b, card: { ...b.card, paper: "midnight", envelope: "midnight", seal: "gold" } });
    expect(p.accessories).toBe(300 + 700 + 300 + 300);
    const off = bouquetPrice({ ...b, ribbon: { ...b.ribbon, enabled: false }, card: { ...b.card, enabled: false, seal: "gold" } });
    expect(off.accessories).toBe(0);
  });

  it("adds delivery once per order, by method", () => {
    const items = [{ config: sample(), quantity: 2 }, { config: sample(), quantity: 1 }];
    expect(orderTotals(items).delivery).toBe(1000);
    expect(orderTotals(items, { method: "express" }).delivery).toBe(2000);
    expect(orderTotals(items, { method: "scheduled" }).delivery).toBe(1500);
    expect(orderTotals(items, { method: "surprise" }).delivery).toBe(2500);
    expect(orderTotals(items, { method: "pickup" }).delivery).toBe(0);
    const t = orderTotals(items);
    expect(t.subtotal).toBe(9400 * 3);
    expect(t.flowers + t.packaging + t.accessories).toBe(t.subtotal);
    expect(t.total).toBe(9400 * 3 + 1000);
  });

  it("charges no delivery for an empty order", () => {
    expect(orderTotals([]).total).toBe(0);
  });

  it("lists each collection bouquet at the price its recipe adds up to", () => {
    // Worked out by hand: stems × price + wrap + ribbon + card paper, envelope and seal.
    const expected: Record<string, number> = {
      "eleven-red-roses": 8800,
      "twenty-five-red-roses": 19000,
      "fifty-one-red-roses": 37200,
      "one-hundred-one-red-roses": 72400,
      "one-hundred-fifty-one-red-roses": 107400,
      "one-hundred-one-white-roses": 72200,
      "parisian-romance": 16000,
      "soft-whisper": 16700,
      "midnight-desire": 17600,
      "royal-elegance": 16800,
      "pink-reverie": 13900,
      "golden-hour": 16200,
      "winter-poetry": 13400,
      "first-snow": 14300,
      "winter-romance": 14900,
      "frosted-elegance": 15400,
      "the-grand-gesture": 68000,
      "eternal-love": 63700,
    };
    expect(collection).toHaveLength(18);
    for (const item of collection) {
      expect(item.price, item.slug).toBe(expected[item.slug]);
      expect(bouquetPrice(item.config).total, item.slug).toBe(item.price);
    }
  });

  it("really holds 101 and 151 roses in the order data", () => {
    expect(countByFlower(findItem("one-hundred-one-red-roses")!.config)["red-rose"]).toBe(101);
    expect(countByFlower(findItem("one-hundred-fifty-one-red-roses")!.config)["red-rose"]).toBe(151);
    expect(findItem("one-hundred-one-white-roses")!.stems).toBe(101);
  });
});

describe("whatsapp", () => {
  const order = () => {
    const b = sample();
    b.card = { ...b.card, message: "С днём рождения! Туған күніңмен!\nЛюблю", signature: "Аня", paper: "champagne", script: "romantic", ink: "navy", seal: "gold" };
    const form: Partial<CheckoutForm> = {
      ...emptyCheckout(),
      method: "surprise",
      zone: "centre",
      address: "12 Garden Lane",
      apartment: "Apt 4",
      recipientName: "Maria",
      recipientPhone: "+1 555 0101",
      senderName: "Ana",
      senderPhone: "+1 555 0100",
      date: "2026-12-20",
      window: "evening",
      anonymous: true,
      courierNote: "Ring twice",
      notes: "No lilies",
    };
    return buildWhatsAppMessage({ items: [{ name: "Custom bouquet", quantity: 1, config: b }], form });
  };

  it("lists the composition, card, delivery and every cost", () => {
    const msg = order();
    for (const s of [
      "5 Red Roses", "3 Pink Peonies", "2 White Roses", "Packaging: Premium Matte", "Ribbon: Champagne",
      "Card: Champagne Gold", "Handwriting: Romantic Script", "Ink: Navy", "Signed: Аня", "Seal: Gold wax",
      "Flowers: $79.00", "Packaging: $8.00", "Ribbon & card: $12.00", "Premium Surprise Delivery: $25.00", "Total: $124.00 (USD)",
      "Address: 12 Garden Lane, Apt 4", "Recipient: Maria", "Recipient's phone: +1 555 0101", "Date: 2026-12-20, Evening, 6 – 9 pm",
      "Please do not tell the recipient who sent the flowers.", "For the courier: Ring twice", "For the florist: No lilies", "From: Ana",
    ])
      expect(msg, s).toContain(s);
    expect(msg).not.toMatch(/gift box/i);
  });

  it("keeps Cyrillic, Kazakh letters and line breaks intact through the link", () => {
    const msg = order();
    const url = whatsappLink(msg, "");
    expect(url).not.toMatch(/[\s\n]/);
    expect(url).toContain("%0A");
    expect(decodeURIComponent(url.split("text=")[1])).toBe(msg);
    expect(msg).toContain("Туған күніңмен!\nЛюблю");
  });

  it("uses singular names for one stem", () => {
    const msg = buildWhatsAppMessage({ items: [{ name: "x", quantity: 1, config: fromCounts({ lily: 1 }, seq()) }] });
    expect(msg).toContain("1 White Lily");
  });

  it("builds a link with or without a configured number", () => {
    expect(whatsappLink("hi there", "")).toBe("https://wa.me/?text=hi%20there");
    expect(whatsappLink("hi", "+1 (555) 123")).toBe("https://wa.me/1555123?text=hi");
  });
});

describe("letter studio handwriting", () => {
  it("writes Cyrillic in a font that has it", () => {
    expect(scriptFor("romantic", "With love")).toEqual({ id: "romantic", substituted: false });
    expect(scriptFor("romantic", "С любовью")).toEqual({ id: "elegant", substituted: true });
    expect(scriptFor("classic", "Сүйемін")).toEqual({ id: "letter", substituted: true });
    expect(scriptFor("minimal", "Қымбаттым, өмір ұзақ")).toEqual({ id: "minimal", substituted: false });
    expect(scriptFor("parisian", "Joyeux Noël, café")).toEqual({ id: "parisian", substituted: false });
    // Great Vibes draws Russian but not the Kazakh letters: Kazakh text goes to Bad Script.
    expect(scriptFor("elegant", "С любовью")).toEqual({ id: "elegant", substituted: false });
    expect(scriptFor("elegant", "Мен сені сүйемін")).toEqual({ id: "letter", substituted: true });
    expect(scriptFor("romantic", "Қымбаттым")).toEqual({ id: "letter", substituted: true });
  });
});

describe("share codec", () => {
  it("round-trips a design with its card", () => {
    const b: BouquetConfig = {
      ...fromCounts({ tulip: 3, hydrangea: 1, "white-orchid": 2 }, seq()),
      packaging: "velvet",
      ribbon: { enabled: true, color: "sage" },
      card: { ...defaultCard(), enabled: true, message: "For you ✦ Для тебя", paper: "botanical", script: "vintage", seal: "sage" },
    };
    const d = decodeDesign(encodeDesign(b))!;
    expect(countByFlower(d)).toEqual({ tulip: 3, hydrangea: 1, "white-orchid": 2 });
    expect(d.packaging).toBe("velvet");
    expect(d.ribbon).toEqual({ enabled: true, color: "sage" });
    expect(d.card).toEqual(b.card);
  });

  it("rejects malformed or hostile input", () => {
    expect(decodeDesign("not-base64!!")).toBeNull();
    const evil = Buffer.from(JSON.stringify({ c: { tulip: 9999, hack: 3 }, p: "x", k: { paper: "<script>", message: "x".repeat(5000) } })).toString("base64url");
    const d = decodeDesign(evil)!;
    expect(countByFlower(d).tulip).toBe(limits.maxPerFlower);
    expect(d.packaging).toBe("classic");
    expect(d.card.paper).toBe("ivory");
    expect(d.card.message.length).toBe(limits.maxCardLength);
  });
});

describe("themes", () => {
  it("defaults to winter in Dec–Feb and blush otherwise", () => {
    expect(defaultTheme(new Date(2026, 11, 13))).toBe("winter");
    expect(defaultTheme(new Date(2027, 1, 1))).toBe("winter");
    expect(defaultTheme(new Date(2027, 5, 1))).toBe("blush");
  });
});

describe("checkout validation", () => {
  const today = new Date(2026, 11, 13);
  const good: CheckoutForm = {
    ...emptyCheckout(),
    zone: "north",
    address: "12 Garden Lane, Springfield",
    recipientName: "Maria",
    recipientPhone: "+1 555 010 0001",
    senderName: "Ana Lee",
    senderPhone: "+1 555 010 0000",
    email: "ana@example.com",
    date: "2026-12-20",
    window: "morning",
  };

  it("accepts a complete delivery", () => {
    expect(validateCheckout(good, today)).toEqual({});
  });

  it("flags each missing or invalid field", () => {
    const errors = validateCheckout({ ...good, senderName: " ", email: "nope", date: "2026-12-10", address: "", recipientPhone: "12" }, today);
    expect(Object.keys(errors).sort()).toEqual(["address", "date", "email", "recipientPhone", "senderName"]);
  });

  it("needs no address for pickup and no window for express", () => {
    expect(validateCheckout({ ...good, method: "pickup", zone: "", address: "", recipientName: "", recipientPhone: "" }, today)).toEqual({});
    expect(validateCheckout({ ...good, method: "express", window: "", date: "2026-12-13" }, today)).toEqual({});
    expect(validateCheckout({ ...good, method: "scheduled", window: "morning" }, today).window).toBeTruthy();
    expect(validateCheckout({ ...good, method: "scheduled", window: "11" }, today)).toEqual({});
  });
});

describe("saved checkout draft (untrusted)", () => {
  it("drops unknown keys, bad types and unknown method or zone, and caps text", () => {
    const f = restoreCheckout({ method: "teleport", zone: "mars", anonymous: "yes", notes: "x".repeat(5000), __proto__: { evil: 1 }, extra: 1, senderName: 42 });
    expect(f.method).toBe("standard");
    expect(f.zone).toBe("");
    expect(f.anonymous).toBe(false);
    expect(f.notes.length).toBe(600);
    expect(f.senderName).toBe("");
    expect(Object.keys(f).sort()).toEqual(Object.keys(emptyCheckout()).sort());
  });
  it("keeps a valid draft and survives garbage", () => {
    expect(restoreCheckout({ method: "express", zone: "north", anonymous: true }).method).toBe("express");
    expect(restoreCheckout(null)).toEqual(emptyCheckout());
    expect(restoreCheckout("junk")).toEqual(emptyCheckout());
  });
});
