import { flowers } from "@/data/flowers";
import { arrange } from "@/lib/arrangement";
import type { BouquetConfig } from "@/lib/bouquet";
import { packagingOptions } from "@/config/pricing";

const wrapTone: Record<keyof typeof packagingOptions, string> = {
  classic: "#B68E67",
  matte: "#D5BDB7",
  signature: "#EFE8DC",
};

/**
 * Flat top-down drawing of a bouquet, from the same arrangement the 3D scene uses.
 * Used for bag thumbnails and as the builder's preview when WebGL is unavailable.
 */
export function BouquetThumb({ config, className = "", title }: { config: BouquetConfig; className?: string; title?: string }) {
  const a = arrange(config.stems);
  const scale = 42 / Math.max(a.radius, 0.14);
  const sorted = [...a.placements].sort((p, q) => p.position[1] - q.position[1]);
  return (
    <svg viewBox="-50 -50 100 100" className={className} role="img" aria-label={title ?? "Bouquet preview"}>
      <circle r={Math.min(48, a.radius * scale + 5)} fill={wrapTone[config.packaging]} opacity={0.9} />
      {sorted.map((p) => {
        const f = flowers[p.flower];
        const x = p.position[0] * scale;
        const y = p.position[2] * scale;
        const r = (p.flower === "hydrangea" ? 0.1 : p.flower === "pink-peony" || p.flower === "lily" ? 0.082 : p.flower === "tulip" ? 0.05 : 0.064) * scale;
        return (
          <g key={p.id} transform={`translate(${x.toFixed(2)} ${y.toFixed(2)})`}>
            <circle r={r} fill={f.swatch} stroke="rgba(36,36,36,0.18)" strokeWidth={0.4} />
            {p.flower === "lily" ? (
              [0, 1, 2, 3, 4, 5].map((k) => (
                <ellipse key={k} rx={r * 0.18} ry={r * 0.9} fill={f.swatch} stroke="rgba(36,36,36,0.12)" strokeWidth={0.3} transform={`rotate(${k * 60})`} />
              ))
            ) : (
              <circle r={r * 0.62} fill="none" stroke={f.centre} strokeWidth={r * 0.18} opacity={0.55} />
            )}
            <circle r={r * 0.22} fill={f.centre} opacity={0.85} />
          </g>
        );
      })}
    </svg>
  );
}
