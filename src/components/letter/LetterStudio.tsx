"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { RotateCw, MailOpen } from "lucide-react";
import { limits } from "@/config/pricing";
import { siteConfig } from "@/config/site";
import {
  alignments,
  envelopes,
  inks,
  papers,
  SCRIPT_CHOICES,
  scriptFor,
  scripts,
  seals,
  textSizes,
  type AlignId,
  type EnvelopeId,
  type InkId,
  type PaperId,
  type SealId,
  type TextSizeId,
} from "@/config/letters";
import type { CardConfig } from "@/lib/bouquet";
import { letterFonts } from "@/lib/letter-fonts";
import { formatUSD } from "@/lib/pricing";
import { LetterCard } from "./LetterCard";

/** The envelope, drawn in CSS: back, card, front pocket, flap and wax seal. */
function Envelope({ card, open, width, children }: { card: CardConfig; open: boolean; width: number; children: React.ReactNode }) {
  const env = envelopes[card.envelope === "none" ? "ivory" : card.envelope];
  const seal = seals[card.seal];
  const h = width * 0.66;
  const reduce = useReducedMotion();
  const t = reduce ? { duration: 0 } : { duration: 0.9, ease: [0.22, 1, 0.36, 1] as const };
  return (
    <div className="relative" style={{ width, height: h, perspective: 1400 }}>
      <div className="absolute inset-0 rounded-[3px]" style={{ background: env.hex, boxShadow: "0 30px 60px -30px rgba(36,36,36,0.45)" }} />
      <div className="absolute inset-x-[4%] top-[4%] h-[60%]" style={{ background: env.liner, clipPath: "polygon(0 0,100% 0,50% 92%)", opacity: 0.9 }} />
      <motion.div
        className="absolute left-1/2 -translate-x-1/2"
        initial={false}
        animate={{ y: open ? -h * 0.62 : 0, scale: open ? 1 : 0.94 }}
        transition={{ ...t, delay: open && !reduce ? 0.45 : 0 }}
        style={{ top: h * 0.08, zIndex: 2 }}
      >
        {children}
      </motion.div>
      <div
        className="absolute inset-0 z-[3] rounded-b-[3px]"
        style={{ background: `linear-gradient(180deg, transparent 0%, transparent 38%, ${env.hex} 38%)`, clipPath: "polygon(0 0, 50% 58%, 100% 0, 100% 100%, 0 100%)", filter: "brightness(0.97)" }}
      />
      <motion.div
        className="absolute inset-x-0 top-0 origin-top"
        initial={false}
        animate={{ rotateX: open ? 180 : 0 }}
        transition={t}
        style={{ height: h * 0.58, zIndex: open ? 1 : 4, transformStyle: "preserve-3d" }}
      >
        <div className="absolute inset-0" style={{ background: env.hex, clipPath: "polygon(0 0,100% 0,50% 100%)", filter: "brightness(1.03)", backfaceVisibility: "hidden" }} />
        <div className="absolute inset-0" style={{ background: env.liner, clipPath: "polygon(0 0,100% 0,50% 100%)", transform: "rotateX(180deg)", backfaceVisibility: "hidden" }} />
        {card.seal !== "none" && (
          <motion.span
            className="absolute left-1/2 top-full block -translate-x-1/2 -translate-y-1/2 rounded-full"
            animate={{ opacity: open ? 0 : 1 }}
            transition={{ duration: 0.25 }}
            style={{
              width: width * 0.12,
              height: width * 0.12,
              background: `radial-gradient(circle at 35% 30%, ${seal.hex}, ${seal.hex} 45%, rgba(0,0,0,0.35) 140%)`,
              boxShadow: "0 3px 8px rgba(0,0,0,0.25), inset 0 0 0 3px rgba(255,255,255,0.12)",
            }}
          >
            <span className="font-display absolute inset-0 flex items-center justify-center italic text-white/70" style={{ fontSize: width * 0.05 }}>
              {siteConfig.name[0]}
            </span>
          </motion.span>
        )}
      </motion.div>
    </div>
  );
}

function useWidth<T extends HTMLElement>(fallback: number) {
  const ref = useRef<T>(null);
  const [w, setW] = useState(fallback);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(e.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, w] as const;
}

/** Live preview: the card turns with the pointer, flips to its back, or comes out of its envelope. */
export function LetterStage({ card, className = "" }: { card: CardConfig; className?: string }) {
  const [ref, w] = useWidth<HTMLDivElement>(420);
  const [flipped, setFlipped] = useState(false);
  const [inEnvelope, setInEnvelope] = useState(false);
  const [open, setOpen] = useState(false);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const reduce = useReducedMotion();
  const cardW = Math.min(w * 0.86, 440);
  const back = papers[card.paper];

  const playEnvelope = () => {
    setFlipped(false);
    setInEnvelope(true);
    setOpen(false);
    window.setTimeout(() => setOpen(true), reduce ? 0 : 500);
  };

  const face = (
    <motion.div
      className="relative"
      style={{ width: cardW, transformStyle: "preserve-3d" }}
      animate={{ rotateY: (flipped ? 180 : 0) + tilt.x, rotateX: tilt.y }}
      transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 120, damping: 18 }}
    >
      <div style={{ backfaceVisibility: "hidden" }} className="shadow-[0_24px_50px_-24px_rgba(36,36,36,0.55)]">
        <LetterCard card={card} width={cardW} />
      </div>
      <div
        className="absolute inset-0 flex items-center justify-center"
        style={{ transform: "rotateY(180deg)", backfaceVisibility: "hidden", background: `linear-gradient(160deg, ${back.base}, ${back.shade})` }}
        aria-hidden
      >
        <span className="font-display text-center italic" style={{ color: card.paper === "midnight" ? "#C5AA7A" : "#8A6F43", fontSize: cardW * 0.06 }}>
          {siteConfig.name}
          <span className="eyebrow mt-2 block not-italic opacity-70" style={{ fontSize: Math.max(8, cardW * 0.02) }}>
            Hand-written for you
          </span>
        </span>
      </div>
    </motion.div>
  );

  return (
    <div className={className}>
      <div
        ref={ref}
        className="relative flex min-h-[340px] items-center justify-center py-10 sm:min-h-[400px]"
        style={{ perspective: 1200 }}
        onPointerMove={(e) => {
          if (reduce || e.pointerType !== "mouse" || inEnvelope) return;
          const r = e.currentTarget.getBoundingClientRect();
          setTilt({ x: ((e.clientX - r.left) / r.width - 0.5) * 16, y: -((e.clientY - r.top) / r.height - 0.5) * 10 });
        }}
        onPointerLeave={() => setTilt({ x: 0, y: 0 })}
      >
        {inEnvelope ? (
          <div className="pt-[22%]">
            <Envelope card={card} open={open} width={Math.min(w * 0.9, 470)}>
              <LetterCard card={card} width={Math.min(w * 0.9, 470) * 0.9} />
            </Envelope>
          </div>
        ) : (
          face
        )}
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        <button
          type="button"
          className="btn btn-quiet min-h-11 px-4 text-[13px]"
          onClick={() => {
            setInEnvelope(false);
            setFlipped((f) => !f);
          }}
        >
          <RotateCw className="h-4 w-4" strokeWidth={1.5} /> {flipped && !inEnvelope ? "Show the front" : "Turn the card"}
        </button>
        {card.envelope !== "none" && (
          <button type="button" className="btn btn-quiet min-h-11 px-4 text-[13px]" onClick={inEnvelope && open ? () => setInEnvelope(false) : playEnvelope}>
            <MailOpen className="h-4 w-4" strokeWidth={1.5} /> {inEnvelope && open ? "Back to the card" : "Open the envelope"}
          </button>
        )}
      </div>
    </div>
  );
}

function Group({ legend, children }: { legend: string; children: React.ReactNode }) {
  return (
    <fieldset>
      <legend className="eyebrow text-muted">{legend}</legend>
      <div className="mt-2.5">{children}</div>
    </fieldset>
  );
}

const chip = (active: boolean) =>
  `min-h-11 border px-3 text-[13px] transition-colors ${active ? "border-charcoal bg-charcoal text-ivory" : "border-line hover:border-charcoal/40"}`;

/** All the card controls. Writes through `onChange`, so it works for the builder and on its own. */
export function LetterControls({ card, onChange }: { card: CardConfig; onChange: (patch: Partial<CardConfig>) => void }) {
  const sub = scriptFor(card.script, `${card.message} ${card.signature}`);
  return (
    <div className={`space-y-7 ${letterFonts}`}>
      <div>
        <label htmlFor="card-message" className="eyebrow text-muted">
          Your message
        </label>
        <textarea
          id="card-message"
          rows={4}
          maxLength={limits.maxCardLength}
          value={card.message}
          onChange={(e) => onChange({ message: e.target.value, enabled: true })}
          placeholder="Write what you want them to keep…"
          className="mt-2.5 w-full resize-none border border-line bg-transparent px-3 py-2.5 text-[15px] outline-none focus:border-charcoal"
        />
        <div className="mt-1 flex justify-between text-[12px] text-muted">
          <span>{sub.substituted ? `${scripts[card.script].name} cannot draw some of these letters, so this card is written in ${scripts[sub.id].name}.` : "Any language: Latin, Cyrillic and Kazakh letters."}</span>
          <span className="tabular-nums">
            {card.message.length}/{limits.maxCardLength}
          </span>
        </div>
        <label htmlFor="card-signature" className="eyebrow mt-5 block text-muted">
          Signature
        </label>
        <input
          id="card-signature"
          maxLength={limits.maxSignatureLength}
          value={card.signature}
          onChange={(e) => onChange({ signature: e.target.value, enabled: true })}
          placeholder="With love, Anna"
          className="mt-2.5 h-12 w-full border border-line bg-transparent px-3 text-[15px] outline-none focus:border-charcoal"
        />
      </div>

      <Group legend="Paper">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {(Object.keys(papers) as PaperId[]).map((id) => {
            const p = papers[id];
            const active = card.paper === id;
            return (
              <button
                key={id}
                type="button"
                aria-pressed={active}
                onClick={() => onChange({ paper: id, ink: p.ink as InkId, enabled: true })}
                className={`group flex flex-col items-start gap-2 border p-2.5 text-left transition-colors ${active ? "border-charcoal" : "border-line hover:border-charcoal/40"}`}
              >
                <span
                  className="block h-10 w-full transition-transform duration-300 group-hover:-translate-y-0.5"
                  style={{ background: `linear-gradient(140deg, ${p.base}, ${p.shade})`, outline: p.edge === "gold" ? "1px solid #C5AA7A" : undefined, outlineOffset: -4 }}
                />
                <span className="text-[12.5px] font-medium leading-tight">{p.name}</span>
                <span className="text-[11.5px] tabular-nums text-muted">{formatUSD(p.price)}</span>
              </button>
            );
          })}
        </div>
      </Group>

      <Group legend="Handwriting">
        <div className="grid grid-cols-2 gap-2">
          {SCRIPT_CHOICES.map((id) => {
            const s = scripts[id];
            const active = card.script === id;
            return (
              <button
                key={id}
                type="button"
                aria-pressed={active}
                onClick={() => onChange({ script: id, enabled: true })}
                className={`flex min-h-16 flex-col items-start justify-center border px-3 py-2 text-left transition-colors ${active ? "border-charcoal" : "border-line hover:border-charcoal/40"}`}
              >
                <span style={{ fontFamily: s.font, fontSize: 24 * s.scale, lineHeight: 1.1 }}>With love</span>
                <span className="mt-1 text-[11.5px] text-muted">
                  {s.name}
                  {s.kazakh ? " · Русский, Қазақша" : s.cyrillic ? " · Русский" : ""}
                </span>
              </button>
            );
          })}
        </div>
      </Group>

      <div className="grid gap-7 sm:grid-cols-2">
        <Group legend="Text size">
          <div className="flex gap-2">
            {(Object.keys(textSizes) as TextSizeId[]).map((id) => (
              <button key={id} type="button" aria-pressed={card.size === id} onClick={() => onChange({ size: id })} className={`${chip(card.size === id)} flex-1`}>
                {textSizes[id].name}
              </button>
            ))}
          </div>
        </Group>
        <Group legend="Position">
          <div className="flex gap-2">
            {(Object.keys(alignments) as AlignId[]).map((id) => (
              <button key={id} type="button" aria-pressed={card.align === id} onClick={() => onChange({ align: id })} className={`${chip(card.align === id)} flex-1`}>
                {alignments[id]}
              </button>
            ))}
          </div>
        </Group>
      </div>

      <Group legend="Ink">
        <div className="flex flex-wrap gap-2.5">
          {(Object.keys(inks) as InkId[]).map((id) => (
            <button
              key={id}
              type="button"
              aria-pressed={card.ink === id}
              aria-label={inks[id].name}
              title={inks[id].name}
              onClick={() => onChange({ ink: id })}
              className={`h-10 w-10 rounded-full transition-transform hover:-translate-y-0.5 ${card.ink === id ? "ring-1 ring-charcoal ring-offset-2 ring-offset-ivory" : "ring-1 ring-line"}`}
              style={{ background: inks[id].hex }}
            />
          ))}
        </div>
      </Group>

      <Group legend="Envelope">
        <div className="flex flex-wrap gap-2">
          {(Object.keys(envelopes) as EnvelopeId[]).map((id) => (
            <button key={id} type="button" aria-pressed={card.envelope === id} onClick={() => onChange({ envelope: id })} className={`${chip(card.envelope === id)} flex items-center gap-2`}>
              {envelopes[id].hex && <span className="h-3.5 w-5 ring-1 ring-black/10" style={{ background: envelopes[id].hex }} />}
              {envelopes[id].name}
              {envelopes[id].price > 0 && <span className="tabular-nums opacity-70">+{formatUSD(envelopes[id].price)}</span>}
            </button>
          ))}
        </div>
      </Group>

      <Group legend="Wax seal">
        <div className="flex flex-wrap gap-2">
          {(Object.keys(seals) as SealId[]).map((id) => (
            <button key={id} type="button" aria-pressed={card.seal === id} onClick={() => onChange({ seal: id })} className={`${chip(card.seal === id)} flex items-center gap-2`}>
              {seals[id].hex && <span className="h-4 w-4 rounded-full" style={{ background: seals[id].hex }} />}
              {seals[id].name}
              {seals[id].price > 0 && <span className="tabular-nums opacity-70">+{formatUSD(seals[id].price)}</span>}
            </button>
          ))}
        </div>
      </Group>
    </div>
  );
}
