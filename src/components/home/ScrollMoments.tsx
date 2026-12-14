"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import { useNear, usePrefersReducedMotion } from "@/lib/useNear";
import { hasWebGL } from "@/lib/webgl";

const BloomScene = dynamic(() => import("./BloomScene"), { ssr: false });

/** A rose that opens, petal by petal, as the section scrolls past. The page scrolls normally. */
export function Bloom() {
  const ref = useRef<HTMLElement>(null);
  const reduce = usePrefersReducedMotion();
  const near = useNear(ref, "400px");
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const open = useTransform(scrollYProgress, [0.05, 0.85], [0, 1], { clamp: true });
  const lineA = useTransform(scrollYProgress, [0.08, 0.22, 0.45, 0.55], [0, 1, 1, 0]);
  const lineB = useTransform(scrollYProgress, [0.58, 0.72], [0, 1]);
  const gl = typeof window !== "undefined" && hasWebGL();

  return (
    <section ref={ref} aria-labelledby="bloom-h" className={`relative bg-[#120D10] text-ivory ${reduce ? "" : "h-[240svh]"}`}>
      <div className={`${reduce ? "" : "sticky top-0"} h-[100svh] overflow-hidden`}>
        <div aria-hidden className="absolute inset-0 bg-[radial-gradient(60%_55%_at_60%_50%,rgba(96,43,57,0.55),transparent_70%)]" />
        <div className="absolute inset-0 top-[30%] lg:left-[40%] lg:top-0">
          {near && gl ? (
            <BloomScene progress={open} still={reduce} />
          ) : (
            <Image src="/img/photo-f57507325.webp" alt="" fill sizes="70vw" className="object-cover opacity-80" />
          )}
        </div>
        <div className="wrap relative flex h-full flex-col justify-end pb-[14svh] lg:justify-center lg:pb-0">
          <p className="eyebrow text-champagne">The bloom</p>
          <h2 id="bloom-h" className="font-display relative mt-5 max-w-[12ch] text-[clamp(44px,5.6vw,88px)]">
            <motion.span className="block" style={reduce ? undefined : { opacity: lineA }}>
              Every bloom begins closed.
            </motion.span>
            <motion.span className={`${reduce ? "mt-3 block" : "absolute inset-x-0 top-0"} italic text-champagne`} style={reduce ? undefined : { opacity: lineB }}>
              Then it opens to you.
            </motion.span>
          </h2>
        </div>
      </div>
    </section>
  );
}

const stages = [
  { n: 3, text: "Three white roses: the heart." },
  { n: 7, text: "Two pink peonies, for softness." },
  { n: 13, text: "Eucalyptus, to give it air." },
  { n: 19, text: "Hydrangea, to fill the dome." },
  { n: 27, text: "Lilies last, for scent." },
];

function Stage({ i, progress }: { i: number; progress: MotionValue<number> }) {
  const step = 1 / stages.length;
  const opacity = useTransform(progress, [Math.max(0, i * step - 0.04), i * step + 0.04], [0, 1]);
  return (
    <motion.div className="absolute inset-0" style={i === 0 ? undefined : { opacity }}>
      <Image src={`/img/bouquets/assembly-${i + 1}-960.webp`} alt="" fill sizes="(max-width: 1023px) 100vw, 50vw" className="object-contain" />
    </motion.div>
  );
}

/** The bouquet puts itself together, stem group by stem group, as the section scrolls. Real renders of one recipe. */
export function Assembly() {
  const ref = useRef<HTMLElement>(null);
  const reduce = usePrefersReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const count = useTransform(scrollYProgress, (p) => stages[Math.min(stages.length - 1, Math.floor(p * stages.length))]);
  const cta = useTransform(scrollYProgress, [0.82, 0.95], [0, 1]);

  if (reduce)
    return (
      <section aria-labelledby="assembly-h" className="bg-blush/60 py-24">
        <div className="wrap grid items-center gap-10 lg:grid-cols-2">
          <div className="relative aspect-[4/5]">
            <Image src="/img/bouquets/assembly-5-960.webp" alt="A bouquet of white roses, pink peonies, hydrangea, lilies and eucalyptus in kraft paper" fill sizes="50vw" className="object-contain" />
          </div>
          <div>
            <h2 id="assembly-h" className="font-display text-[clamp(44px,5.6vw,88px)]">Create your own masterpiece.</h2>
            <ol className="mt-8 space-y-2 text-[15px]">
              {stages.map((s) => (
                <li key={s.n}>{s.text}</li>
              ))}
            </ol>
            <Link href="/builder" className="btn btn-primary mt-10">Start with one stem</Link>
          </div>
        </div>
      </section>
    );

  return (
    <section ref={ref} aria-labelledby="assembly-h" className="relative h-[300svh] bg-blush/60">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <div className="wrap grid h-full items-center gap-6 pt-[var(--header-h)] lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
          <div className="order-2 pb-10 lg:order-none lg:pb-0">
            <p className="eyebrow text-muted">Stem by stem</p>
            <h2 id="assembly-h" className="font-display mt-4 text-[clamp(40px,5vw,80px)]">
              Create your own <em className="italic text-champagne-deep">masterpiece</em>.
            </h2>
            <motion.p className="font-display mt-6 min-h-[2.6em] text-[clamp(22px,2.2vw,30px)] text-charcoal/80" aria-live="off">
              <StageText count={count} />
            </motion.p>
            <motion.div style={{ opacity: cta }} className="mt-6">
              <Link href="/builder" className="btn btn-primary">Start with one stem</Link>
            </motion.div>
          </div>
          <div className="relative order-1 h-[52svh] lg:order-none lg:h-[82svh]">
            {stages.map((_, i) => (
              <Stage key={i} i={i} progress={scrollYProgress} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function StageText({ count }: { count: MotionValue<(typeof stages)[number]> }) {
  const text = useTransform(count, (s) => `${s.n} stems. ${s.text}`);
  return <motion.span>{text}</motion.span>;
}
