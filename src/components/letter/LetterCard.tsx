import { siteConfig } from "@/config/site";
import { inks, papers, scriptFor, scripts, textSizes } from "@/config/letters";
import type { CardConfig } from "@/lib/bouquet";
import { letterFonts } from "@/lib/letter-fonts";

/** Fine line-drawn sprigs for the Botanical Edition corners. */
function Sprig({ className, color }: { className: string; color: string }) {
  return (
    <svg viewBox="0 0 80 80" className={className} fill="none" stroke={color} strokeWidth="0.9" strokeLinecap="round" aria-hidden>
      <path d="M6 74 C 24 58, 40 40, 70 8" />
      {[0.22, 0.38, 0.54, 0.7].map((t, i) => {
        const x = 6 + 64 * t;
        const y = 74 - 66 * t;
        return (
          <g key={i}>
            <path d={`M${x} ${y} q -12 -2 -16 -12 q 10 0 16 12`} />
            <path d={`M${x} ${y} q 2 12 12 16 q 0 -10 -12 -16`} />
          </g>
        );
      })}
    </svg>
  );
}

/**
 * The face of the card as the florist will write it. Pure markup: used in the studio, the bag and
 * the product page. `width` is in CSS pixels; everything inside scales with it.
 */
export function LetterCard({ card, width = 420, placeholder = "Your words, written by hand." }: { card: CardConfig; width?: number; placeholder?: string }) {
  const paper = papers[card.paper];
  const message = card.message.trim() || placeholder;
  const { id: scriptId } = scriptFor(card.script, `${message} ${card.signature}`);
  const script = scripts[scriptId];
  const ink = inks[card.ink].hex;
  const k = width / 420;
  const dark = card.paper === "midnight";
  const gilt = paper.edge === "gold";
  const align = card.align === "left" ? "items-start text-left" : card.align === "right" ? "items-end text-right" : "items-center text-center";

  return (
    <div
      className={`relative overflow-hidden ${letterFonts}`}
      style={{
        width,
        aspectRatio: "7 / 5",
        background: `radial-gradient(120% 90% at 30% 20%, ${paper.base} 0%, ${paper.base} 55%, ${paper.shade} 140%)`,
        boxShadow: `inset 0 0 ${30 * k}px ${paper.shade}${dark ? "" : "aa"}`,
        borderRadius: paper.edge === "deckle" ? `${3 * k}px ${6 * k}px ${4 * k}px ${7 * k}px` : 2 * k,
      }}
    >
      {/* paper grain */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.35] mix-blend-multiply"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0.45  0 0 0 0 0.4  0 0 0 0 0.33  0 0 0 0.22 0'/></filter><rect width='160' height='160' filter='url(%23n)'/></svg>\")",
        }}
      />
      {card.paper === "blush" && <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(115deg,transparent_30%,rgba(255,255,255,0.35)_48%,transparent_62%)]" />}
      {card.paper === "parchment" && (
        <div className="pointer-events-none absolute inset-0" style={{ background: "radial-gradient(60% 45% at 80% 85%, rgba(150,110,60,0.16), transparent), radial-gradient(40% 30% at 10% 15%, rgba(150,110,60,0.12), transparent)" }} />
      )}
      {gilt && <div className="pointer-events-none absolute" style={{ inset: 10 * k, border: `${1.2 * k}px solid #C5AA7A`, boxShadow: `inset 0 0 0 ${3 * k}px transparent, inset 0 0 0 ${4 * k}px rgba(197,170,122,0.45)` }} />}
      {paper.edge === "botanical" && (
        <>
          <Sprig className="pointer-events-none absolute bottom-0 left-0" color="#6C7D63" />
          <Sprig className="pointer-events-none absolute right-0 top-0 rotate-180" color="#6C7D63" />
        </>
      )}

      <div className={`relative flex h-full flex-col justify-center ${align}`} style={{ padding: `${30 * k}px ${40 * k}px` }}>
        <span
          className="font-display tracking-[0.34em]"
          style={{ fontSize: 9 * k, color: dark ? "#C5AA7A" : "#8A6F43", position: "absolute", top: 20 * k, left: 0, right: 0, textAlign: "center" }}
        >
          {siteConfig.name}
        </span>
        <p
          className="whitespace-pre-line break-words"
          lang="und"
          style={{
            fontFamily: script.font,
            fontSize: textSizes[card.size].px * script.scale * k,
            lineHeight: 1.22,
            color: card.message.trim() ? ink : `${ink}88`,
            maxWidth: "100%",
          }}
        >
          {message}
        </p>
        {card.signature.trim() && (
          <p className="mt-[0.4em] break-words" style={{ fontFamily: script.font, fontSize: textSizes[card.size].px * script.scale * 0.8 * k, color: ink, lineHeight: 1.2 }}>
            — {card.signature.trim()}
          </p>
        )}
      </div>
    </div>
  );
}
