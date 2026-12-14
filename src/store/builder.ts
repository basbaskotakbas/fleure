"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { limits, type FlowerId, type PackagingId } from "@/config/pricing";
import {
  addStem,
  emptyBouquet,
  normalizeConfig,
  removeOne,
  removeStem,
  scaleTo,
  setFlowerCount,
  sizes,
  type BouquetConfig,
  type CardConfig,
  type SizeId,
} from "@/lib/bouquet";
import { defaultTheme, THEME_IDS, type ThemeId } from "@/lib/themes";

export interface SavedDesign {
  id: string;
  name: string;
  savedAt: number;
  config: BouquetConfig;
}

interface BuilderState {
  config: BouquetConfig;
  past: BouquetConfig[];
  theme: ThemeId;
  themeChosen: boolean;
  snow: boolean;
  selectedId: string | null;
  /** Set while editing a line that is already in the bag. */
  editingCartId: string | null;
  baseName: string | null;
  saved: SavedDesign[];

  add: (f: FlowerId) => void;
  removeOne: (f: FlowerId) => void;
  removeStem: (id: string) => void;
  setCount: (f: FlowerId, n: number) => void;
  setPackaging: (p: PackagingId) => void;
  setRibbon: (patch: Partial<BouquetConfig["ribbon"]>) => void;
  /** Card options; message and signature typing is not an undo step. */
  setCard: (patch: Partial<CardConfig>) => void;
  setSize: (s: SizeId) => void;
  undo: () => void;
  reset: () => void;
  load: (config: BouquetConfig, opts?: { name?: string | null; editingCartId?: string | null; theme?: ThemeId }) => void;
  setTheme: (t: ThemeId) => void;
  setSnow: (on: boolean) => void;
  select: (id: string | null) => void;
  saveDesign: (name: string) => void;
  deleteDesign: (id: string) => void;
  doneEditing: () => void;
}

const HISTORY = 50;

export const useBuilder = create<BuilderState>()(
  persist(
    (set, get) => {
      const commit = (next: BouquetConfig) => {
        const { config, past } = get();
        if (next === config) return;
        set({ config: next, past: [...past.slice(-(HISTORY - 1)), config] });
      };
      return {
        config: emptyBouquet(),
        past: [],
        theme: defaultTheme(),
        themeChosen: false,
        snow: true,
        selectedId: null,
        editingCartId: null,
        baseName: null,
        saved: [],

        add: (f) => commit(addStem(get().config, f)),
        removeOne: (f) => commit(removeOne(get().config, f)),
        removeStem: (id) => {
          commit(removeStem(get().config, id));
          if (get().selectedId === id) set({ selectedId: null });
        },
        setCount: (f, n) => commit(setFlowerCount(get().config, f, n)),
        setPackaging: (p) => commit({ ...get().config, packaging: p }),
        setRibbon: (patch) => commit({ ...get().config, ribbon: { ...get().config.ribbon, ...patch } }),
        setCard: (patch) => {
          const card = { ...get().config.card, ...patch };
          if (patch.message !== undefined) card.message = patch.message.slice(0, limits.maxCardLength);
          if (patch.signature !== undefined) card.signature = patch.signature.slice(0, limits.maxSignatureLength);
          const next = { ...get().config, card };
          const typing = Object.keys(patch).every((k) => k === "message" || k === "signature");
          if (typing) set({ config: next });
          else commit(next);
        },
        setSize: (id) => commit(scaleTo(get().config, sizes[id].stems)),
        undo: () => {
          const { past } = get();
          if (!past.length) return;
          set({ config: past[past.length - 1], past: past.slice(0, -1), selectedId: null });
        },
        reset: () => {
          commit(emptyBouquet());
          set({ selectedId: null, baseName: null, editingCartId: null });
        },
        load: (config, opts = {}) => {
          commit(structuredClone(config));
          set({
            selectedId: null,
            baseName: opts.name ?? null,
            editingCartId: opts.editingCartId ?? null,
            ...(opts.theme ? { theme: opts.theme, themeChosen: true } : {}),
          });
        },
        setTheme: (t) => set({ theme: t, themeChosen: true }),
        setSnow: (on) => set({ snow: on }),
        select: (id) => set({ selectedId: id }),
        saveDesign: (name) =>
          set({
            saved: [
              { id: `d${Date.now().toString(36)}`, name: name.trim() || "My bouquet", savedAt: Date.now(), config: structuredClone(get().config) },
              ...get().saved,
            ].slice(0, 12),
          }),
        deleteDesign: (id) => set({ saved: get().saved.filter((d) => d.id !== id) }),
        doneEditing: () => set({ editingCartId: null }),
      };
    },
    {
      name: "fleure-builder",
      version: 2,
      migrate: (persisted) => (persisted ?? {}) as never,
      // localStorage is untrusted, and older versions had six flowers, a short card and a gift box:
      // rebuild every field into today's shape on each load.
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Record<string, unknown>;
        const list = (v: unknown) => (Array.isArray(v) ? v : []).filter((x): x is Record<string, unknown> => !!x && typeof x === "object");
        const str = (v: unknown, max: number) => (typeof v === "string" ? v.slice(0, max) : null);
        return {
          ...current,
          config: normalizeConfig(p.config),
          past: list(p.past).slice(-20).map(normalizeConfig),
          saved: list(p.saved)
            .slice(0, 12)
            .map((d) => ({ id: str(d.id, 40) ?? `d${Math.random().toString(36).slice(2, 10)}`, name: str(d.name, 80) ?? "Saved bouquet", savedAt: Number(d.savedAt) || 0, config: normalizeConfig(d.config) })),
          theme: typeof p.theme === "string" && (THEME_IDS as string[]).includes(p.theme) ? (p.theme as ThemeId) : current.theme,
          themeChosen: p.themeChosen === true,
          snow: typeof p.snow === "boolean" ? p.snow : current.snow,
          editingCartId: str(p.editingCartId, 40),
          baseName: str(p.baseName, 80),
        };
      },
      skipHydration: true,
      partialize: (s) => ({
        config: s.config,
        past: s.past.slice(-20),
        theme: s.theme,
        themeChosen: s.themeChosen,
        snow: s.snow,
        saved: s.saved,
        editingCartId: s.editingCartId,
        baseName: s.baseName,
      }),
      onRehydrateStorage: () => (state) => {
        // Seasonal default until the visitor picks an atmosphere themselves.
        if (state && !state.themeChosen) state.theme = defaultTheme();
      },
    },
  ),
);
