"use client";

import Image from "next/image";
import { useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { usePrefersReducedMotion } from "@/lib/useNear";
import { Petals } from "./Petals";

/**
 * The signature moment: a 2.5D composition in layers (a photograph of a woman with a bouquet, a close
 * view of the flowers, the words). As the section scrolls, the camera seems to move in toward the
 * bouquet and the close view takes over. The page itself scrolls normally; nothing is pinned
 * longer than the section's own height.
 */
export function LetFlowersSpeak() {
  const ref = useRef<HTMLElement>(null);
  const reduce = usePrefersReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const portraitScale = useTransform(scrollYProgress, [0, 0.75], [1.04, 1.55]);
  const portraitY = useTransform(scrollYProgress, [0, 0.75], ["0%", "9%"]);
  const portraitOpacity = useTransform(scrollYProgress, [0.45, 0.72], [1, 0]);
  const macroOpacity = useTransform(scrollYProgress, [0.45, 0.72], [0, 1]);
  const macroScale = useTransform(scrollYProgress, [0.45, 1], [1.25, 1.02]);
  const line1 = useTransform(scrollYProgress, [0.05, 0.2, 0.42, 0.52], [0, 1, 1, 0]);
  const line1Y = useTransform(scrollYProgress, [0.05, 0.2], [24, 0]);
  const line2 = useTransform(scrollYProgress, [0.6, 0.75], [0, 1]);
  const line2Y = useTransform(scrollYProgress, [0.6, 0.75], [24, 0]);

  if (reduce)
    return (
      <section aria-labelledby="speak-h" className="relative bg-charcoal text-ivory">
        <div className="relative h-[100svh]">
          <Image src="/img/photo-f61708944.webp" alt="A woman in an ivory dress holding a hand-tied bouquet of deep red flowers" fill sizes="100vw" className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-charcoal/75 via-charcoal/30 to-transparent" />
          <div className="wrap relative flex h-full flex-col justify-center">
            <h2 id="speak-h" className="font-display max-w-[14ch] text-[clamp(44px,6vw,96px)]">
              Some feelings are too beautiful for words.
            </h2>
            <p className="font-display mt-6 text-[clamp(32px,4vw,60px)] italic text-champagne">Let flowers speak.</p>
          </div>
        </div>
      </section>
    );

  return (
    <section ref={ref} aria-labelledby="speak-h" className="relative h-[280svh] bg-charcoal text-ivory">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <motion.div className="absolute inset-0 origin-[58%_62%]" style={{ scale: portraitScale, y: portraitY, opacity: portraitOpacity }}>
          <Image src="/img/photo-f61708944.webp" alt="A woman in an ivory dress holding a hand-tied bouquet of deep red flowers" fill sizes="100vw" className="object-cover object-[60%_40%]" />
        </motion.div>
        <motion.div className="absolute inset-0" style={{ opacity: macroOpacity, scale: macroScale }}>
          <Image src="/img/photo-f57507234.webp" alt="A pale pink garden rose, open, close up" fill sizes="100vw" className="object-cover" />
        </motion.div>
        <div className="absolute inset-0 bg-gradient-to-r from-charcoal/80 via-charcoal/35 to-transparent" />
        <Petals count={7} side="right" />
        <div className="wrap relative flex h-full flex-col justify-center">
          <motion.h2 id="speak-h" className="font-display max-w-[14ch] text-[clamp(44px,6vw,96px)]" style={{ opacity: line1, y: line1Y }}>
            Some feelings are too beautiful for words.
          </motion.h2>
          <motion.p className="font-display absolute max-w-[14ch] text-[clamp(44px,6vw,96px)] italic text-champagne" style={{ opacity: line2, y: line2Y }}>
            Let flowers speak.
          </motion.p>
        </div>
      </div>
    </section>
  );
}
