"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { usePrefersReducedMotion } from "@/lib/useNear";
import { findItem } from "@/data/collection";
import { formatUSD } from "@/lib/pricing";

const options = [
  { n: 51, slug: "fifty-one-red-roses", scale: 0.8 },
  { n: 101, slug: "one-hundred-one-red-roses", scale: 0.9 },
  { n: 151, slug: "one-hundred-fifty-one-red-roses", scale: 1 },
] as const;

/** 51, 101 or 151 red roses: the same bouquet at three sizes, each one rendered from its real recipe. */
export function GrandGestures() {
  const [pick, setPick] = useState(1);
  const reduce = usePrefersReducedMotion();
  const o = options[pick];
  const item = findItem(o.slug)!;

  return (
    <section aria-labelledby="grand-h" className="relative overflow-hidden bg-midnight text-ivory">
      <div className="wrap grid min-h-[100svh] items-center gap-10 py-24 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:py-0">
        <div className="relative z-10">
          <p className="eyebrow text-champagne">Grand gestures</p>
          <h2 id="grand-h" className="font-display mt-5 text-[clamp(48px,6.4vw,104px)]">
            Grand gestures.
            <br />
            <em className="italic text-champagne">Unforgettable</em> moments.
          </h2>
          <p className="mt-7 max-w-[440px] text-[15.5px] leading-relaxed text-ivory/75">
            Every rose is counted, spiralled by hand and set into one deep dome. Choose how many: the bouquet grows with you.
          </p>
          <div role="radiogroup" aria-label="Number of roses" className="mt-10 flex gap-2">
            {options.map((opt, i) => (
              <button
                key={opt.n}
                type="button"
                role="radio"
                aria-checked={pick === i}
                onClick={() => setPick(i)}
                className={`font-display min-h-16 min-w-[92px] border px-5 text-[34px] leading-none transition-colors duration-300 ${pick === i ? "border-champagne bg-champagne text-midnight" : "border-ivory/25 hover:border-ivory/60"}`}
              >
                {opt.n}
              </button>
            ))}
          </div>
          <dl className="mt-10 grid max-w-[440px] grid-cols-3 gap-6 border-t border-ivory/15 pt-6 text-[13px]">
            <div>
              <dt className="text-ivory/55">Stems</dt>
              <dd className="mt-1 tabular-nums">{item.stems} red roses</dd>
            </div>
            <div>
              <dt className="text-ivory/55">Width</dt>
              <dd className="mt-1 tabular-nums">about {item.size.widthCm} cm</dd>
            </div>
            <div>
              <dt className="text-ivory/55">Price</dt>
              <dd className="mt-1 tabular-nums">{formatUSD(item.price)}</dd>
            </div>
          </dl>
          <div className="mt-10 flex flex-wrap gap-3">
            <Link href={`/collection/${item.slug}`} className="btn btn-light">
              Order {o.n} roses
            </Link>
            <Link href={`/builder?preset=${item.slug}`} className="btn btn-ghost-light">
              Open in the builder
            </Link>
          </div>
        </div>

        <div className="relative aspect-[4/5] w-full lg:h-[86svh] lg:aspect-auto">
          <AnimatePresence initial={false}>
            <motion.div
              key={o.slug}
              className="absolute inset-0"
              initial={reduce ? { opacity: 0 } : { opacity: 0, scale: o.scale * 0.94 }}
              animate={{ opacity: 1, scale: o.scale }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, scale: o.scale * 1.04 }}
              transition={{ duration: reduce ? 0.2 : 1.1, ease: [0.22, 1, 0.36, 1] }}
            >
              <Image src={`${item.image}.webp`} alt={`${item.stems} red roses in midnight velvet paper`} fill sizes="(max-width: 1023px) 100vw, 55vw" className="object-contain" />
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
