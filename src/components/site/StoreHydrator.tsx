"use client";

import { useEffect } from "react";
import { useBuilder } from "@/store/builder";
import { useCart } from "@/store/cart";

/** Restores the saved bag and bouquet after first render, so server and browser HTML match. */
export function StoreHydrator() {
  useEffect(() => {
    void useCart.persist.rehydrate();
    void useBuilder.persist.rehydrate();
  }, []);
  return null;
}
