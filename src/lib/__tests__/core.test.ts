import { describe, expect, it } from "vitest";
import {
  addStem,
  countByFlower,
  emptyBouquet,
  fromCounts,
  removeOne,
  removeStem,
  setFlowerCount,
  type BouquetConfig,
} from "../bouquet";
import { bouquetPrice, formatUSD, orderTotals } from "../pricing";
import { buildWhatsAppMessage, whatsappLink } from "../whatsapp";
import { decodeDesign, encodeDesign } from "../share";
import { defaultTheme } from "../themes";
import { validateCheckout } from "../checkout";
import { collection } from "@/data/collection";
import { limits } from "@/config/pricing";

const seq = () => {
  let n = 0;
  return () => ++n;
};

describe("formatUSD", () => {
  it("formats cents as dollars with two decimals", () => {
    expect(formatUSD(4900)).toBe("$49.00");
    expect(formatUSD(0)).toBe("$0.00");
    expect(formatUSD(123456)).toBe("$1,234.56");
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
    let b = emptyBouquet();
    for (let i = 0; i < 40; i++) b = addStem(b, "tulip", next);
    expect(countByFlower(b).tulip).toBe(limits.maxPerFlower);
    for (const f of ["red-rose", "white-rose", "lily"] as const) b = setFlowerCount(b, f, 25, next);
    expect(b.stems.length).toBe(limits.maxStems);
  });
});

describe("pricing", () => {
  const sample: BouquetConfig = {
    ...fromCounts({ "red-rose": 5, "pink-peony": 3, "white-rose": 2 }, seq()),
    packaging: "matte",
    ribbon: { enabled: true, color: "champagne" },
    card: { enabled: true, message: "Happy Birthday!" },
    giftBox: false,
  };

  it("adds flowers, packaging and accessories", () => {
    const p = bouquetPrice(sample);
    expect(p.flowers).toBe(5 * 700 + 3 * 1000 + 2 * 700);
    expect(p.packaging).toBe(800);
    expect(p.accessories).toBe(300 + 400);
    expect(p.total).toBe(7900 + 800 + 700);
  });

  it("charges the gift box and skips disabled extras", () => {
    const p = bouquetPrice({ ...sample, ribbon: { ...sample.ribbon, enabled: false }, card: { enabled: false, message: "" }, giftBox: true });
    expect(p.accessories).toBe(1500);
  });

  it("adds delivery once per order", () => {
    const t = orderTotals([
      { config: sample, quantity: 2 },
      { config: sample, quantity: 1 },
    ]);
    expect(t.subtotal).toBe(9400 * 3);
    expect(t.delivery).toBe(1000);
    expect(t.total).toBe(9400 * 3 + 1000);
  });

  it("charges no delivery for an empty order", () => {
    expect(orderTotals([]).total).toBe(0);
  });

  it("lists each collection bouquet at the price its recipe adds up to", () => {
    const expected: Record<string, number> = {
      "eternal-love": 8900,
      "soft-morning": 6500,
      "midnight-romance": 12000,
      "winter-poetry": 9500,
      "pure-elegance": 7900,
      "signature-bloom": 14900,
    };
    for (const item of collection) {
      expect(bouquetPrice(item.config).total, item.slug).toBe(expected[item.slug]);
    }
  });
});

describe("whatsapp", () => {
  it("lists real contents and totals", () => {
    const msg = buildWhatsAppMessage({
      items: [
        {
          name: "Custom bouquet",
          quantity: 1,
          config: {
            ...fromCounts({ "red-rose": 5, "pink-peony": 3, "white-rose": 2 }, seq()),
            packaging: "matte",
            ribbon: { enabled: true, color: "champagne" },
            card: { enabled: true, message: "Happy Birthday!" },
            giftBox: false,
          },
        },
      ],
      deliveryDate: "2026-12-20",
    });
    expect(msg).toContain("5 Red Roses");
    expect(msg).toContain("3 Pink Peonies");
    expect(msg).toContain("2 White Roses");
    expect(msg).toContain("Packaging: Premium Matte");
    expect(msg).toContain("Ribbon: Champagne");
    expect(msg).toContain('Card: "Happy Birthday!"');
    expect(msg).toContain("Subtotal: $94.00");
    expect(msg).toContain("Delivery: $10.00");
    expect(msg).toContain("Total: $104.00");
    expect(msg).toContain("Delivery date: 2026-12-20");
  });

  it("uses singular names for one stem", () => {
    const msg = buildWhatsAppMessage({
      items: [{ name: "x", quantity: 1, config: { ...fromCounts({ lily: 1 }, seq()) } }],
    });
    expect(msg).toContain("1 Lily");
  });

  it("builds a link with or without a configured number", () => {
    expect(whatsappLink("hi there", "")).toBe("https://wa.me/?text=hi%20there");
    expect(whatsappLink("hi", "+1 (555) 123")).toBe("https://wa.me/1555123?text=hi");
  });
});

describe("share codec", () => {
  it("round-trips a design", () => {
    const b: BouquetConfig = {
      ...fromCounts({ tulip: 3, hydrangea: 1 }, seq()),
      packaging: "signature",
      ribbon: { enabled: true, color: "sage" },
      card: { enabled: true, message: "For you ✦" },
      giftBox: true,
    };
    const decoded = decodeDesign(encodeDesign(b))!;
    expect(countByFlower(decoded)).toEqual({ tulip: 3, hydrangea: 1 });
    expect(decoded.packaging).toBe("signature");
    expect(decoded.ribbon).toEqual({ enabled: true, color: "sage" });
    expect(decoded.card.message).toBe("For you ✦");
    expect(decoded.giftBox).toBe(true);
  });

  it("rejects malformed or hostile input", () => {
    expect(decodeDesign("not-base64!!")).toBeNull();
    const evil = Buffer.from(JSON.stringify({ c: { tulip: 9999, hack: 3 }, p: "x" })).toString("base64url");
    const d = decodeDesign(evil)!;
    expect(countByFlower(d).tulip).toBe(limits.maxPerFlower);
    expect(d.packaging).toBe("classic");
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
  const good = {
    name: "Ana Lee",
    phone: "+1 555 010 0000",
    email: "ana@example.com",
    address: "12 Garden Lane, Springfield",
    date: "2026-12-20",
    time: "morning",
    notes: "",
    cardMessage: "",
  };
  const today = new Date(2026, 11, 13);

  it("accepts a complete form", () => {
    expect(validateCheckout(good, today)).toEqual({});
  });

  it("flags each missing or invalid field", () => {
    const errors = validateCheckout({ ...good, name: " ", email: "nope", date: "2026-12-10", address: "" }, today);
    expect(Object.keys(errors).sort()).toEqual(["address", "date", "email", "name"]);
  });
});
