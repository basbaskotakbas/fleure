import type { Metadata } from "next";
import { BouquetBuilder } from "@/components/builder/BouquetBuilder";

export const metadata: Metadata = {
  title: "Create your bouquet in 3D",
  description:
    "Choose roses, peonies, tulips, hydrangeas and lilies stem by stem, turn the bouquet in 3D, pick the wrap and card, and see the price as you go.",
  alternates: { canonical: "/builder" },
};

export default function BuilderPage() {
  return <BouquetBuilder />;
}
