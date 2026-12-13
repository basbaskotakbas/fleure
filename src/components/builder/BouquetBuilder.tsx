"use client";

import { siteConfig } from "@/config/site";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Camera, Bookmark, RotateCcw, Share2, Trash2, Undo2, X } from "lucide-react";
import { collection, findItem } from "@/data/collection";
import { flowerLabel, flowers } from "@/data/flowers";
import { countByFlower } from "@/lib/bouquet";
import { formatUSD } from "@/lib/pricing";
import { decodeDesign, encodeDesign } from "@/lib/share";
import { buildWhatsAppMessage } from "@/lib/whatsapp";
import { useBuilder } from "@/store/builder";
import { useCart } from "@/store/cart";
import type { SceneHandle } from "../three/BouquetScene";
import { SceneSlot } from "../three/SceneSlot";
import { WhatsAppIcon, WhatsAppLink } from "../site/WhatsApp";
import { Price } from "../shop/Price";
import { BackgroundSwitcher } from "./BackgroundSwitcher";
import { FlowerCatalog } from "./FlowerCatalog";
import { PackagingSelector } from "./PackagingSelector";
import { PriceCalculator, useBuilderTotals } from "./PriceCalculator";

type Tab = "flowers" | "wrap" | "summary";

function useToast() {
  const [toast, setToast] = useState<{ text: string; action?: { label: string; run: () => void } } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const show = useCallback((text: string, action?: { label: string; run: () => void }) => {
    clearTimeout(timer.current);
    setToast({ text, action });
    timer.current = setTimeout(() => setToast(null), 3800);
  }, []);
  return { toast, show, hide: () => setToast(null) };
}

function IconButton({ label, onClick, disabled, children }: { label: string; onClick: () => void; disabled?: boolean; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className="flex h-11 w-11 items-center justify-center rounded-full bg-ivory/80 text-charcoal ring-1 ring-charcoal/10 backdrop-blur transition-[transform,background-color] duration-300 hover:-translate-y-0.5 hover:bg-ivory disabled:opacity-35"
    >
      {children}
    </button>
  );
}

function Composition() {
  const config = useBuilder((s) => s.config);
  const { removeOne } = useBuilder.getState();
  const counts = countByFlower(config);
  return (
    <div>
      {Object.keys(counts).length === 0 ? (
        <p className="text-[13.5px] text-muted">No stems yet. Add flowers from the catalogue: each one finds its place in the bouquet.</p>
      ) : (
        <ul className="divide-y divide-line">
          {Object.entries(counts).map(([id, n]) => (
            <li key={id} className="flex items-center justify-between gap-3 py-1">
              <span className="flex items-center gap-2.5 text-[14px]">
                <span className="h-2.5 w-2.5 rounded-full ring-1 ring-charcoal/15" style={{ background: flowers[id as keyof typeof flowers].swatch }} />
                {flowerLabel(id as never, n!)}
              </span>
              <button type="button" className="link-draw min-h-10 text-[12.5px] text-muted" onClick={() => removeOne(id as never)} aria-label={`Remove one ${flowers[id as keyof typeof flowers].name}`}>
                Remove one
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function SavedDesigns({ notify }: { notify: (t: string) => void }) {
  const saved = useBuilder((s) => s.saved);
  const { load, deleteDesign } = useBuilder.getState();
  if (!saved.length) return null;
  return (
    <section aria-labelledby="saved-h" className="border-t border-line pt-5">
      <h3 id="saved-h" className="eyebrow text-muted">Saved bouquets</h3>
      <ul className="mt-2 divide-y divide-line">
        {saved.map((d) => (
          <li key={d.id} className="flex items-center justify-between gap-2 py-1">
            <button type="button" className="link-draw min-h-10 text-left text-[13.5px]" onClick={() => { load(d.config, { name: d.name }); notify(`${d.name} loaded`); }}>
              {d.name}
            </button>
            <button type="button" className="flex h-10 w-10 items-center justify-center text-muted" aria-label={`Delete ${d.name}`} onClick={() => deleteDesign(d.id)}>
              <Trash2 className="h-4 w-4" strokeWidth={1.4} />
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function BouquetBuilder() {
  const config = useBuilder((s) => s.config);
  const theme = useBuilder((s) => s.theme);
  const snow = useBuilder((s) => s.snow);
  const selectedId = useBuilder((s) => s.selectedId);
  const selectedStem = useBuilder((s) => s.config.stems.find((x) => x.id === s.selectedId));
  const pastLen = useBuilder((s) => s.past.length);
  const baseName = useBuilder((s) => s.baseName);
  const editingCartId = useBuilder((s) => s.editingCartId);
  const cartItems = useCart((s) => s.items);
  const b = useBuilder.getState();
  const { total } = useBuilderTotals();
  const handle = useRef<SceneHandle | null>(null);
  const { toast, show, hide } = useToast();
  const [tab, setTab] = useState<Tab>("flowers");
  const empty = config.stems.length === 0;
  const editing = editingCartId ? cartItems.find((i) => i.id === editingCartId) : undefined;
  const name = editing?.name ?? (baseName ? `${baseName}` : "Custom bouquet");

  // Load a shared design (?d=) or a collection bouquet (?preset=) once the saved state is restored.
  useEffect(() => {
    let cancelled = false;
    void (async () => {
      await useBuilder.persist.rehydrate();
      if (cancelled) return;
      const params = new URLSearchParams(window.location.search);
      const d = params.get("d");
      const preset = params.get("preset");
      if (d) {
        const decoded = decodeDesign(d);
        if (decoded) {
          useBuilder.getState().load(decoded, { name: "Shared bouquet" });
          show("Shared bouquet loaded");
        } else show("That bouquet link could not be read");
      } else if (preset) {
        const item = findItem(preset);
        if (item) {
          useBuilder.getState().load(item.config, { name: item.name, theme: item.theme });
          show(`${item.name} is ready to customise`);
        }
      }
      if (d || preset) window.history.replaceState(null, "", "/builder");
    })();
    return () => {
      cancelled = true;
    };
  }, [show]);

  // Keyboard: Ctrl/Cmd+Z undoes, Delete removes the selected stem.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement)?.closest("input, textarea, select");
      if (typing) return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        useBuilder.getState().undo();
      } else if ((e.key === "Delete" || e.key === "Backspace") && useBuilder.getState().selectedId) {
        useBuilder.getState().removeStem(useBuilder.getState().selectedId!);
      } else if (e.key === "Escape") useBuilder.getState().select(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const addToBag = () => {
    if (empty) return;
    const cart = useCart.getState();
    if (editing) {
      cart.replace(editing.id, { config: structuredClone(config), slug: undefined });
      b.doneEditing();
      cart.setOpen(true);
      return;
    }
    const preset = collection.find((c) => c.name === baseName);
    if (preset && encodeDesign(preset.config) === encodeDesign(config)) cart.add({ name: preset.name, config, slug: preset.slug });
    else cart.add({ name: baseName ? `${baseName}, customised` : "Custom bouquet", config });
  };

  const saveImage = () => {
    const url = handle.current?.capture();
    if (!url) return show("The image could not be saved on this device");
    const a = document.createElement("a");
    a.href = url;
    a.download = "fleure-bouquet.png";
    a.click();
    show("Image saved");
  };

  const share = async () => {
    const url = `${window.location.origin}/builder?d=${encodeDesign(config)}`;
    try {
      if (navigator.share) await navigator.share({ title: `My ${siteConfig.name} bouquet`, url });
      else {
        await navigator.clipboard.writeText(url);
        show("Link copied: anyone with it can open this bouquet");
      }
    } catch {
      /* the visitor closed the share sheet */
    }
  };

  const reset = () => {
    b.reset();
    show("Bouquet cleared", { label: "Undo", run: () => useBuilder.getState().undo() });
  };

  const tools = (
    <div className="flex items-center gap-2">
      <IconButton label="Undo" onClick={b.undo} disabled={!pastLen}>
        <Undo2 className="h-[18px] w-[18px]" strokeWidth={1.5} />
      </IconButton>
      <IconButton label="Start again" onClick={reset} disabled={empty}>
        <Trash2 className="h-[18px] w-[18px]" strokeWidth={1.5} />
      </IconButton>
      <IconButton label="Reset the view" onClick={() => handle.current?.resetView()}>
        <RotateCcw className="h-[18px] w-[18px]" strokeWidth={1.5} />
      </IconButton>
      <IconButton label="Save as image" onClick={saveImage} disabled={empty}>
        <Camera className="h-[18px] w-[18px]" strokeWidth={1.5} />
      </IconButton>
      <IconButton label="Share a link to this bouquet" onClick={share} disabled={empty}>
        <Share2 className="h-[18px] w-[18px]" strokeWidth={1.5} />
      </IconButton>
      <IconButton
        label="Save this bouquet"
        disabled={empty}
        onClick={() => {
          const n = useBuilder.getState().saved.length + 1;
          b.saveDesign(baseName ? `${baseName} ${n}` : `My bouquet ${n}`);
          show("Saved: find it under Saved bouquets");
        }}
      >
        <Bookmark className="h-[18px] w-[18px]" strokeWidth={1.5} />
      </IconButton>
    </div>
  );

  const actions = (
    <div className="grid gap-2.5">
      <button type="button" className="btn btn-primary w-full" disabled={empty} onClick={addToBag}>
        {editing ? "Update the bag" : "Add to bag"} · {formatUSD(total)}
      </button>
      <WhatsAppLink
        message={buildWhatsAppMessage({ items: [{ name: "Custom bouquet", quantity: 1, config }] })}
        className={`btn btn-quiet w-full ${empty ? "pointer-events-none opacity-45" : ""}`}
      >
        <WhatsAppIcon /> Order via WhatsApp
      </WhatsAppLink>
    </div>
  );

  const right = (
    <div className="space-y-7">
      <section aria-labelledby="comp-h">
        <h2 id="comp-h" className="font-display text-[30px] leading-tight">{name}</h2>
        {editing && <p className="mt-1 text-[12.5px] text-muted">Editing a bouquet already in your bag.</p>}
        <div className="mt-3">
          <Composition />
        </div>
      </section>
      <PackagingSelector />
      <section aria-label="Price" className="border-t border-line pt-5">
        <PriceCalculator />
        <div className="mt-5">{actions}</div>
      </section>
      <SavedDesigns notify={show} />
    </div>
  );

  return (
    <main id="main" className="builder-page pt-[var(--header-h)]">
      <h1 className="sr-only">Create your bouquet in 3D</h1>
      <div className="lg:grid lg:h-[calc(100svh-var(--header-h))] lg:grid-cols-[264px_1fr_304px] xl:grid-cols-[minmax(300px,340px)_1fr_minmax(340px,390px)]">
        {/* Catalogue, desktop */}
        <aside aria-label="Flowers" className="hidden overflow-y-auto border-r border-line px-6 py-6 lg:block">
          <p className="eyebrow text-muted">Step one</p>
          <h2 className="font-display mt-1 text-[30px] leading-tight">Choose your flowers</h2>
          <p className="mt-2 text-[13px] text-muted">Tap a photo to add a stem, or set the number.</p>
          <div className="mt-4">
            <FlowerCatalog />
          </div>
        </aside>

        {/* Scene */}
        <section aria-label="3D bouquet" className="sticky top-[var(--header-h)] z-20 h-[48svh] lg:relative lg:top-auto lg:z-auto lg:h-auto">
          <SceneSlot
            config={config}
            theme={theme}
            snow={snow}
            mode="builder"
            selectedId={selectedId}
            onSelect={b.select}
            handle={handle}
            className="h-full w-full"
            label={`Your bouquet: ${config.stems.length} stems. Drag to turn it, pinch or scroll to zoom.`}
          />
          <div className="pointer-events-none absolute inset-x-0 top-0 flex flex-wrap-reverse items-start justify-between gap-3 p-3 sm:p-5">
            <div className="pointer-events-auto hidden sm:block">
              <BackgroundSwitcher compact />
            </div>
            <div className="pointer-events-auto ml-auto">{tools}</div>
          </div>
          {empty && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-6">
              <div className={`pointer-events-auto max-w-sm text-center ${theme === "midnight" ? "text-ivory" : ""}`}>
                <p className="font-display text-[34px] leading-tight sm:text-[42px]">Your bouquet starts with one stem.</p>
                <p className="mt-3 text-[13.5px] opacity-75">Add flowers from the catalogue, or begin with one of ours:</p>
                <div className="mt-4 flex flex-wrap justify-center gap-2">
                  {collection.slice(0, 3).map((c) => (
                    <button key={c.slug} type="button" className="btn btn-quiet min-h-11 px-4 text-[13px]" onClick={() => b.load(c.config, { name: c.name, theme: c.theme })}>
                      {c.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
          <p className={`pointer-events-none absolute bottom-3 left-1/2 hidden -translate-x-1/2 text-[11.5px] tracking-[0.06em] sm:block ${theme === "midnight" ? "text-ivory/60" : "text-charcoal/50"}`}>
            Drag to turn · scroll to zoom · click a bloom to select it
          </p>
          {selectedStem && !toast && (
            <div className="absolute bottom-10 left-1/2 z-10 flex -translate-x-1/2 items-center gap-2 whitespace-nowrap bg-charcoal py-1.5 pl-4 pr-1.5 text-[13px] text-ivory shadow-lg">
              <span>{flowers[selectedStem.flower].name}</span>
              <button type="button" className="min-h-9 bg-ivory/15 px-3 font-medium transition-colors hover:bg-ivory/25" onClick={() => b.removeStem(selectedStem.id)}>
                Remove
              </button>
              <button type="button" className="flex h-9 w-9 items-center justify-center" aria-label="Clear selection" onClick={() => b.select(null)}>
                <X className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </div>
          )}
          <AnimatePresence>
            {toast && (
              <motion.div
                role="status"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="absolute bottom-10 left-1/2 z-10 flex -translate-x-1/2 items-center gap-3 whitespace-nowrap bg-charcoal px-4 py-2.5 text-[13px] text-ivory shadow-lg"
              >
                {toast.text}
                {toast.action && (
                  <button type="button" className="font-semibold underline underline-offset-4" onClick={() => { toast.action!.run(); hide(); }}>
                    {toast.action.label}
                  </button>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </section>

        {/* Summary, desktop */}
        <aside aria-label="Your bouquet" className="hidden overflow-y-auto border-l border-line px-6 py-6 lg:block">
          {right}
        </aside>

        {/* Mobile panels */}
        <div className="pb-28 lg:hidden">
          <div className="sticky top-[calc(var(--header-h)+48svh)] z-10 border-b border-line bg-ivory">
            <div role="tablist" aria-label="Builder steps" className="wrap flex">
              {([["flowers", "Flowers"], ["wrap", "Wrap & card"], ["summary", "Summary"]] as const).map(([id, label]) => (
                <button
                  key={id}
                  role="tab"
                  type="button"
                  aria-selected={tab === id}
                  aria-controls={`panel-${id}`}
                  id={`tab-${id}`}
                  onClick={() => setTab(id)}
                  className={`min-h-12 flex-1 border-b-2 text-[13px] font-semibold tracking-[0.02em] transition-colors ${tab === id ? "border-charcoal" : "border-transparent text-muted"}`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
          <div className="wrap pt-5">
            <div className="mb-5 sm:hidden">
              <BackgroundSwitcher />
            </div>
            <div role="tabpanel" id="panel-flowers" aria-labelledby="tab-flowers" hidden={tab !== "flowers"}>
              <FlowerCatalog layout="grid" />
            </div>
            <div role="tabpanel" id="panel-wrap" aria-labelledby="tab-wrap" hidden={tab !== "wrap"}>
              <PackagingSelector />
            </div>
            <div role="tabpanel" id="panel-summary" aria-labelledby="tab-summary" hidden={tab !== "summary"} className="space-y-7">
              <section>
                <h2 className="font-display text-[28px]">{name}</h2>
                <div className="mt-3">
                  <Composition />
                </div>
              </section>
              <PriceCalculator />
              <WhatsAppLink message={buildWhatsAppMessage({ items: [{ name: "Custom bouquet", quantity: 1, config }] })} className={`btn btn-quiet w-full ${empty ? "pointer-events-none opacity-45" : ""}`}>
                <WhatsAppIcon /> Order via WhatsApp
              </WhatsAppLink>
              <SavedDesigns notify={show} />
            </div>
          </div>
          <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-ivory/95 backdrop-blur">
            <div className="wrap flex items-center gap-4 py-3">
              <div className="min-w-0">
                <p className="eyebrow text-muted">Total</p>
                <Price cents={total} className="font-display text-[26px] leading-none" />
              </div>
              <button type="button" className="btn btn-primary ml-auto flex-1" disabled={empty} onClick={addToBag}>
                {editing ? "Update the bag" : "Add to bag"}
              </button>
            </div>
          </div>
        </div>
      </div>
      <noscript>
        <p className="wrap py-10">The bouquet builder needs JavaScript. You can still <Link href="/collection">order from the collection</Link>.</p>
      </noscript>
    </main>
  );
}
