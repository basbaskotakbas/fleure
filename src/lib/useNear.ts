"use client";

import { useEffect, useState, type RefObject } from "react";

/**
 * True while the element is on screen or within `margin` of it. Scenes mount their WebGL canvas only
 * then and unmount it when the visitor scrolls far away, so the page never holds more than two live contexts.
 */
export function useNear(ref: RefObject<HTMLElement | null>, margin = "60% 0px") {
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setNear(e.isIntersecting), { rootMargin: margin });
    io.observe(el);
    return () => io.disconnect();
  }, [ref, margin]);
  return near;
}

/** prefers-reduced-motion, live. */
export function usePrefersReducedMotion() {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const on = () => setReduce(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return reduce;
}
