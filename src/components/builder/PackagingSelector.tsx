"use client";

import { packagingOptions, ribbon, ribbonColors, type PackagingId, type RibbonColorId } from "@/config/pricing";
import { formatUSD } from "@/lib/pricing";
import { useBuilder } from "@/store/builder";

export const wrapSwatch: Record<PackagingId, string> = { classic: "#B68E67", matte: "#D5BDB7", signature: "#EFE8DC", velvet: "#1A2238" };

/** Wrap and ribbon. The card has its own studio. */
export function PackagingSelector() {
  const config = useBuilder((s) => s.config);
  const { setPackaging, setRibbon } = useBuilder.getState();

  return (
    <div className="space-y-7">
      <fieldset>
        <legend className="eyebrow text-muted">Wrap</legend>
        <div className="mt-3 grid gap-2">
          {(Object.keys(packagingOptions) as PackagingId[]).map((id) => {
            const p = packagingOptions[id];
            const active = config.packaging === id;
            return (
              <label key={id} className={`flex min-h-14 cursor-pointer items-center gap-3 border px-3.5 py-2.5 transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-champagne-deep ${active ? "border-charcoal" : "border-line hover:border-charcoal/40"}`}>
                <input type="radio" name="packaging" className="sr-only" checked={active} onChange={() => setPackaging(id)} />
                <span className="h-7 w-7 shrink-0 rounded-full ring-1 ring-line" style={{ background: wrapSwatch[id] }} />
                <span className="flex-1">
                  <span className="block text-[14px] font-medium">{p.name}</span>
                  <span className="block text-[12px] text-muted">{p.note}</span>
                </span>
                <span className="text-[13px] tabular-nums">{formatUSD(p.price)}</span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <fieldset>
        <legend className="eyebrow text-muted">Ribbon</legend>
        <label className="mt-2 flex min-h-11 cursor-pointer items-center justify-between gap-3">
          <span className="flex items-center gap-3">
            <span className={`relative h-[22px] w-[38px] rounded-full transition-colors ${config.ribbon.enabled ? "bg-charcoal" : "bg-charcoal/15"}`}>
              <input type="checkbox" className="peer sr-only" checked={config.ribbon.enabled} onChange={(e) => setRibbon({ enabled: e.target.checked })} />
              <span className={`absolute top-[3px] h-4 w-4 rounded-full bg-ivory shadow transition-[left] duration-300 ${config.ribbon.enabled ? "left-[19px]" : "left-[3px]"}`} />
              <span className="pointer-events-none absolute -inset-1 rounded-full peer-focus-visible:outline-2 peer-focus-visible:outline-champagne-deep" />
            </span>
            <span className="text-[14px]">{ribbon.name}</span>
          </span>
          <span className="text-[13px] tabular-nums text-muted">+{formatUSD(ribbon.price)}</span>
        </label>
        {config.ribbon.enabled && (
          <div role="radiogroup" aria-label="Ribbon colour" className="flex flex-wrap gap-2 pb-1 pl-[50px] pt-1">
            {(Object.keys(ribbonColors) as RibbonColorId[]).map((c) => (
              <button
                key={c}
                type="button"
                role="radio"
                aria-checked={config.ribbon.color === c}
                aria-label={ribbonColors[c].name}
                title={ribbonColors[c].name}
                onClick={() => setRibbon({ color: c })}
                className={`h-9 w-9 rounded-full transition-transform hover:-translate-y-0.5 ${config.ribbon.color === c ? "ring-1 ring-charcoal ring-offset-2 ring-offset-ivory" : "ring-1 ring-line"}`}
                style={{ background: ribbonColors[c].hex }}
              />
            ))}
          </div>
        )}
      </fieldset>
    </div>
  );
}
