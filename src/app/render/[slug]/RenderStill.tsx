"use client";

import { SceneSlot } from "@/components/three/SceneSlot";
import { findItem } from "@/data/collection";
import type { ThemeId } from "@/lib/themes";
import { emptyBouquet, fromCounts } from "@/lib/bouquet";

const views = {
  front: { azimuth: 0.35, elevation: 0.16, zoom: 0.92 },
  top: { azimuth: 0.2, elevation: 0.95, zoom: 1.0 },
  detail: { azimuth: -0.5, elevation: 0.5, zoom: 0.55 },
  bloom: { azimuth: 0.3, elevation: 0.85, zoom: 0.5 },
} as const;

export function RenderStill({ slug, view, theme, mix }: { slug: string; view: string; theme?: string; mix?: string }) {
  // ?mix=red-rose:7,eucalyptus:3 renders any composition (for checking species)
  const item = findItem(slug) ?? {
    name: "Mix",
    theme: "daylight" as ThemeId,
    config: { ...emptyBouquet(), ...fromCounts(Object.fromEntries((mix ?? "").split(",").map((p) => [p.split(":")[0], Number(p.split(":")[1])])), (() => { let n = 0; return () => ++n; })()) },
  };
  return (
    <div className="fixed inset-0 z-[200]">
      <SceneSlot
        config={item.config}
        theme={(theme as ThemeId) ?? item.theme}
        snow={false}
        mode="still"
        view={views[view as keyof typeof views] ?? views.front}
        className="absolute inset-0"
        label={item.name}
      />
    </div>
  );
}
