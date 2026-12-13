"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { formatUSD } from "@/lib/pricing";

/** A price that rolls softly when it changes. */
export function Price({ cents, className = "" }: { cents: number; className?: string }) {
  const reduce = useReducedMotion();
  const text = formatUSD(cents);
  return (
    <span className={`relative inline-flex overflow-hidden tabular-nums ${className}`} aria-live="polite">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={text}
          initial={reduce ? false : { y: "60%", opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={reduce ? undefined : { y: "-60%", opacity: 0 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        >
          {text}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
