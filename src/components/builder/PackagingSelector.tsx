"use client";

import { siteConfig } from "@/config/site";
import { accessoryPrices, limits, packagingOptions, ribbonColors, type PackagingId, type RibbonColorId } from "@/config/pricing";
import { formatUSD } from "@/lib/pricing";
import { useBuilder } from "@/store/builder";

const wrapSwatch: Record<PackagingId, string> = { classic: "#B68E67", matte: "#D5BDB7", signature: "#EFE8DC" };

function Toggle({ on, onChange, label, price }: { on: boolean; onChange: (v: boolean) => void; label: string; price: number }) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center justify-between gap-3">
      <span className="flex items-center gap-3">
        <span className={`relative h-[22px] w-[38px] rounded-full transition-colors ${on ? "bg-charcoal" : "bg-charcoal/15"}`}>
          <input type="checkbox" className="peer sr-only" checked={on} onChange={(e) => onChange(e.target.checked)} />
          <span className={`absolute top-[3px] h-4 w-4 rounded-full bg-ivory shadow transition-[left] duration-300 ${on ? "left-[19px]" : "left-[3px]"}`} />
          <span className="pointer-events-none absolute -inset-1 rounded-full peer-focus-visible:outline-2 peer-focus-visible:outline-champagne-deep" />
        </span>
        <span className="text-[14px]">{label}</span>
      </span>
      <span className="text-[13px] tabular-nums text-muted">+{formatUSD(price)}</span>
    </label>
  );
}

export function PackagingSelector() {
  const config = useBuilder((s) => s.config);
  const { setPackaging, setRibbon, setCardEnabled, setCardMessage, setGiftBox } = useBuilder.getState();

  return (
    <div className="space-y-7">
      <fieldset>
        <legend className="eyebrow text-muted">Wrap</legend>
        <div className="mt-3 grid gap-2">
          {(Object.keys(packagingOptions) as PackagingId[]).map((id) => {
            const p = packagingOptions[id];
            const active = config.packaging === id;
            return (
              <label key={id} className={`flex min-h-14 cursor-pointer items-center gap-3 border px-3.5 py-2.5 transition-colors ${active ? "border-charcoal" : "border-line hover:border-charcoal/40"}`}>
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
        <legend className="eyebrow text-muted">Extras</legend>
        <div className="mt-2 divide-y divide-line">
          <div className="pb-2">
            <Toggle on={config.ribbon.enabled} onChange={(v) => setRibbon({ enabled: v })} label={accessoryPrices.ribbon.name} price={accessoryPrices.ribbon.price} />
            {config.ribbon.enabled && (
              <div role="radiogroup" aria-label="Ribbon colour" className="flex flex-wrap gap-2 pb-1 pl-[50px]">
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
          </div>
          <div className="py-2">
            <Toggle on={config.card.enabled} onChange={setCardEnabled} label={accessoryPrices.card.name} price={accessoryPrices.card.price} />
            {config.card.enabled && (
              <div className="pb-1 pt-1">
                <label htmlFor="card-message" className="sr-only">
                  Card message
                </label>
                <textarea
                  id="card-message"
                  rows={3}
                  maxLength={limits.maxCardLength}
                  value={config.card.message}
                  onChange={(e) => setCardMessage(e.target.value)}
                  placeholder="Write your message…"
                  className="w-full resize-none border border-line bg-transparent px-3 py-2.5 text-[14px] outline-none focus:border-charcoal"
                />
                <CardPreview message={config.card.message} />
              </div>
            )}
          </div>
          <div className="pt-2">
            <Toggle on={config.giftBox} onChange={setGiftBox} label={accessoryPrices.giftBox.name} price={accessoryPrices.giftBox.price} />
          </div>
        </div>
      </fieldset>
    </div>
  );
}

export function CardPreview({ message }: { message: string }) {
  return (
    <figure className="mt-3 flex aspect-[7/4] w-full flex-col items-center justify-center border border-line bg-[#FBF9F4] px-6 text-center shadow-[0_10px_30px_-18px_rgba(36,36,36,0.35)]" aria-label="Card preview">
      <span className="font-display text-[11px] tracking-[0.3em] text-champagne-deep">{siteConfig.name}</span>
      <p className="font-display mt-3 max-w-[90%] whitespace-pre-line break-words text-[22px] italic leading-snug">
        {message.trim() || "Your words, handwritten by our florist."}
      </p>
    </figure>
  );
}
