import { packagingOptions, ribbonColors } from "@/config/pricing";
import { flowerLabel } from "@/data/flowers";
import { countByFlower, type BouquetConfig } from "@/lib/bouquet";

/** One-line description of a bouquet's contents, for bag and checkout rows. */
export function summarize(config: BouquetConfig) {
  const flowers = Object.entries(countByFlower(config))
    .map(([id, n]) => flowerLabel(id as never, n!))
    .join(", ");
  const extras = [
    packagingOptions[config.packaging].name,
    config.ribbon.enabled ? `${ribbonColors[config.ribbon.color].name} ribbon` : null,
    config.card.enabled ? "card" : null,
    config.giftBox ? "gift box" : null,
  ].filter(Boolean);
  return { flowers: flowers || "No flowers yet", extras: extras.join(" · ") };
}

export function BouquetSummary({ config }: { config: BouquetConfig }) {
  const s = summarize(config);
  return (
    <div className="text-[13px] leading-relaxed text-muted">
      <p>{s.flowers}</p>
      <p>{s.extras}</p>
    </div>
  );
}
