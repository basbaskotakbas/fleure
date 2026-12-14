"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { motion } from "motion/react";
import { usePrefersReducedMotion } from "@/lib/useNear";
import { ArrowRight } from "lucide-react";
import { fromCounts, type BouquetConfig } from "@/lib/bouquet";
import { defaultTheme, themes, type ThemeId } from "@/lib/themes";
import { SceneSlot } from "../three/SceneSlot";

const heroBouquet = (): BouquetConfig => {
  let n = 4100;
  return {
    ...fromCounts({ "white-rose": 5, "red-rose": 4, hydrangea: 2, lily: 3, "pink-peony": 2 }, () => ++n),
    packaging: "signature",
    ribbon: { enabled: true, color: "champagne" },
  };
};

const ease = [0.22, 1, 0.36, 1] as const;

export function Hero() {
  const config = useMemo(() => heroBouquet(), []);
  const [theme, setTheme] = useState<ThemeId>("daylight");
  const reduce = usePrefersReducedMotion();
  // eslint-disable-next-line react-hooks/set-state-in-effect -- the season is read from the visitor's clock
  useEffect(() => setTheme(defaultTheme()), []);
  const winter = theme === "winter";
  const enter = (d: number) => (reduce ? {} : { initial: { opacity: 0, y: 18 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.9, delay: d, ease } });

  return (
    <section
      aria-labelledby="hero-h"
      className="relative overflow-hidden transition-colors duration-[1500ms]"
      style={{ background: themes[theme].background }}
    >
      <div className="relative grid min-h-[100svh] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
        <div className="wrap relative z-10 order-2 flex flex-col justify-center pb-14 pt-6 lg:order-none lg:col-start-1 lg:max-w-none lg:pb-16 lg:pl-[max(clamp(20px,4vw,56px),calc((100vw-1360px)/2+clamp(20px,4vw,56px)))] lg:pr-0 lg:pt-[calc(var(--header-h)+40px)]">
          <motion.p {...enter(0.05)} className="eyebrow text-charcoal/70">
            {winter ? "Winter edition · " : ""}Fleuré flower atelier
          </motion.p>
          <motion.h1 {...enter(0.15)} id="hero-h" className="font-display mt-5 text-[clamp(52px,7.4vw,112px)]">
            More than flowers.
            <br />
            <em className="italic text-champagne-deep">A feeling.</em>
          </motion.h1>
          <motion.p {...enter(0.3)} className="mt-6 max-w-[440px] text-[16px] leading-relaxed text-charcoal/80">
            Thoughtfully composed. Beautifully delivered. Choose from eighteen bouquets, or compose your own from 41 flowers in 3D, stem by stem.
          </motion.p>
          <motion.div {...enter(0.42)} className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Link href="/collection" className="btn btn-primary group">
              Explore the collection <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" strokeWidth={1.6} />
            </Link>
            <Link href="/builder" className="btn btn-quiet">
              Create your own bouquet
            </Link>
          </motion.div>
        </div>
        <motion.div
          initial={reduce ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.6, ease }}
          className="pointer-events-none relative order-1 h-[58svh] pt-[var(--header-h)] lg:absolute lg:pt-0 lg:inset-0 lg:order-none lg:h-auto"
        >
          <SceneSlot config={config} theme={theme} snow={winter} mode="hero" shiftX={0.2} className="absolute inset-0" label="A bouquet of white and red roses, lilies, peonies and hydrangea, turning slowly" />
        </motion.div>
      </div>
    </section>
  );
}
