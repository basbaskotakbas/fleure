"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { limits, type FlowerId, type PackagingId } from "@/config/pricing";
import {
  addStem,
  emptyBouquet,
  removeOne,
  removeStem,
  setFlowerCount,
  type BouquetConfig,
} from "@/lib/bouquet";
import { defaultTheme, type ThemeId } from "@/lib/themes";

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
  setCardEnabled: (on: boolean) => void;
  setCardMessage: (m: string) => void;
  setGiftBox: (on: boolean) => void;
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
        setCardEnabled: (on) => commit({ ...get().config, card: { ...get().config.card, enabled: on } }),
        // typing is not an undo step
        setCardMessage: (m) => set({ config: { ...get().config, card: { enabled: true, message: m.slice(0, limits.maxCardLength) } } }),
        setGiftBox: (on) => commit({ ...get().config, giftBox: on }),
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
      version: 1,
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
