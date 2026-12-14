"use client";

import { motion } from "motion/react";
import { usePrefersReducedMotion } from "@/lib/useNear";
import { rand } from "@/lib/arrangement";

const tones = ["#E9B9C1", "#F2D3D6", "#D98B99", "#F6E7E2"];

/**
 * A few petals drifting down one side of a section, slowly and rarely, never across the text column.
 * Off for reduced motion. Pure CSS transforms: no canvas.
 */
export function Petals({ count = 6, side = "right", seed = 3 }: { count?: number; side?: "left" | "right"; seed?: number }) {
  const reduce = usePrefersReducedMotion();
  if (reduce) return null;
  return (
    <div aria-hidden className={`pointer-events-none absolute inset-y-0 z-[1] w-[38%] overflow-hidden ${side === "right" ? "right-0" : "left-0"}`}>
      {Array.from({ length: count }, (_, i) => {
        // Rounded so the server's and the browser's floats print the same (hydration).
        const r = (k: number) => Math.round(rand(seed * 100 + i, k) * 1000) / 1000;
        const size = Math.round(10 + r(1) * 14);
        const duration = 16 + r(2) * 14;
        return (
          <motion.svg
            key={i}
            viewBox="0 0 20 28"
            width={size}
            height={Math.round(size * 1.4)}
            className="absolute top-0"
            style={{ left: `${Math.round(8 + r(3) * 84)}%`, filter: r(4) > 0.6 ? "blur(1.5px)" : undefined, opacity: Math.round((0.55 + r(5) * 0.35) * 100) / 100 }}
            initial={{ y: "-10vh", x: 0, rotate: r(6) * 180 }}
            animate={{ y: "110vh", x: [0, 26 * (r(7) - 0.5), -18 * (r(8) - 0.5), 0], rotate: r(6) * 180 + 260 * (r(9) > 0.5 ? 1 : -1) }}
            transition={{ duration, delay: -r(10) * duration, repeat: Infinity, ease: "linear", x: { duration: duration / 2, repeat: Infinity, ease: "easeInOut" } }}
          >
            <path d="M10 1 C 18 7, 19 18, 10 27 C 1 18, 2 7, 10 1 Z" fill={tones[i % tones.length]} />
            <path d="M10 4 C 11 12, 11 18, 10 24" stroke="rgba(120,40,60,0.15)" strokeWidth="0.6" fill="none" />
          </motion.svg>
        );
      })}
    </div>
  );
}
