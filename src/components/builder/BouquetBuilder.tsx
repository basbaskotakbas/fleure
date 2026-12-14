"use client";

import { siteConfig } from "@/config/site";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Camera, Bookmark, PenLine, Plus, RotateCcw, Share2, Trash2, Undo2, X } from "lucide-react";
import { collection, findItem } from "@/data/collection";
import { flowerLabel, flowers } from "@/data/flowers";
import { suggestFor } from "@/data/suggestions";
import { papers } from "@/config/letters";
import { arrange, bouquetSize } from "@/lib/arrangement";
import { countByFlower, sizes, type SizeId } from "@/lib/bouquet";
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
import { LetterCard } from "../letter/LetterCard";
import { LetterControls, LetterStage } from "../letter/LetterStudio";

type Tab = "flowers" | "wrap" | "card" | "summary";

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

function SizePicker() {
  const config = useBuilder((s) => s.config);
  const size = bouquetSize(arrange(config.stems));
  const { setSize } = useBuilder.getState();
  return (
    <div>
      <p className="text-[13px] text-muted">
        {config.stems.length} stems · <span className="text-charcoal">{size.name}</span>, about {size.widthCm} cm across
      </p>
      <div role="group" aria-label="Bouquet size" className="mt-2.5 grid grid-cols-5 gap-1">
        {(Object.keys(sizes) as SizeId[]).map((id) => (
          <button
            key={id}
            type="button"
            aria-pressed={size.id === id}
            disabled={!config.stems.length}
            onClick={() => setSize(id)}
            title={`${sizes[id].name}: ${sizes[id].stems} stems, your mix kept`}
            className={`flex min-h-12 flex-col items-center justify-center border text-[11.5px] leading-tight transition-colors disabled:opacity-40 ${size.id === id ? "border-charcoal bg-charcoal text-ivory" : "border-line hover:border-charcoal/40"}`}
          >
            {sizes[id].name}
            <span className="tabular-nums opacity-70">{sizes[id].stems}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function Suggestions() {
  const config = useBuilder((s) => s.config);
  const list = suggestFor(countByFlower(config));
  if (!list.length) return null;
  return (
    <div>
      <p className="eyebrow text-muted">Pairs well</p>
      <ul className="mt-2 space-y-1.5">
        {list.map((s) => (
          <li key={s.partner}>
            <button
              type="button"
              onClick={() => useBuilder.getState().setCount(s.partner, (countByFlower(useBuilder.getState().config)[s.partner] ?? 0) + s.count)}
              className="group flex w-full items-center gap-3 border border-line px-3 py-2 text-left transition-colors hover:border-charcoal/40"
            >
              <span className="h-3 w-3 shrink-0 rounded-full ring-1 ring-charcoal/15" style={{ background: flowers[s.partner].swatch }} />
              <span className="min-w-0 flex-1">
                <span className="block text-[13.5px]">Add {flowerLabel(s.partner, s.count)}</span>
                <span className="block text-[11.5px] text-muted">{s.why}</span>
              </span>
              <Plus className="h-4 w-4 text-muted transition-transform group-hover:rotate-90" strokeWidth={1.5} />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function CardSummary({ onOpen }: { onOpen: () => void }) {
  const card = useBuilder((s) => s.config.card);
  const { setCard } = useBuilder.getState();
  return (
    <section aria-labelledby="card-h">
      <div className="flex items-center justify-between">
        <h3 id="card-h" className="eyebrow text-muted">Hand-written card</h3>
        <label className="flex min-h-10 cursor-pointer items-center gap-2 text-[12.5px]">
          <input type="checkbox" checked={card.enabled} onChange={(e) => setCard({ enabled: e.target.checked })} className="h-4 w-4 accent-charcoal" />
          Include
        </label>
      </div>
      {card.enabled ? (
        <button type="button" onClick={onOpen} className="group mt-2 block w-full text-left" aria-label="Open the letter studio">
          <span className="block transition-transform duration-300 group-hover:-translate-y-0.5">
            <LetterCard card={card} width={300} placeholder="Tap to write your message" />
          </span>
          <span className="mt-2 flex items-center gap-1.5 text-[12.5px] text-muted">
            <PenLine className="h-3.5 w-3.5" strokeWidth={1.5} /> {papers[card.paper].name} · open the letter studio
          </span>
        </button>
      ) : (
        <button type="button" className="btn btn-quiet mt-2 w-full" onClick={() => { setCard({ enabled: true }); onOpen(); }}>
          <PenLine className="h-4 w-4" strokeWidth={1.5} /> Write a card
        </button>
      )}
    </section>
  );
}

function StudioDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const card = useBuilder((s) => s.config.card);
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      onClose={onClose}
      aria-labelledby="studio-h"
      className="m-0 h-full max-h-none w-full max-w-none bg-ivory p-0 text-charcoal backdrop:bg-charcoal/40"
    >
      <div className="grid h-full lg:grid-cols-[1.1fr_1fr]">
        <div className="relative flex flex-col justify-center bg-paper px-6 py-10">
          <p className="eyebrow text-center text-muted">Letter studio</p>
          <h2 id="studio-h" className="font-display mt-2 text-center text-[40px] leading-tight sm:text-[52px]">Words that stay</h2>
          <LetterStage card={card} className="mt-4" />
        </div>
        <div className="overflow-y-auto px-6 py-8 sm:px-10">
          <div className="mb-6 flex items-center justify-between">
            <p className="text-[13px] text-muted">Every card is written by hand by our florist.</p>
            <button type="button" onClick={onClose} className="flex h-11 w-11 items-center justify-center rounded-full ring-1 ring-line hover:bg-paper" aria-label="Close the letter studio">
              <X className="h-5 w-5" strokeWidth={1.5} />
            </button>
          </div>
          <LetterControls card={card} onChange={useBuilder.getState().setCard} />
          <button type="button" className="btn btn-primary mt-8 w-full" onClick={onClose}>
            Done
          </button>
        </div>
      </div>
    </dialog>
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
  const [studio, setStudio] = useState(false);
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
        <div className="mt-3 space-y-5">
          {!empty && <SizePicker />}
          <Composition />
          <Suggestions />
        </div>
      </section>
      <PackagingSelector />
      <CardSummary onOpen={() => setStudio(true)} />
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
                  {collection.filter((c) => c.line === "signature").slice(0, 3).map((c) => (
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
              {([["flowers", "Flowers"], ["wrap", "Wrap"], ["card", "Card"], ["summary", "Summary"]] as const).map(([id, label]) => (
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
            <div role="tabpanel" id="panel-card" aria-labelledby="tab-card" hidden={tab !== "card"}>
              <label className="flex min-h-11 items-center gap-2 text-[14px]">
                <input type="checkbox" checked={config.card.enabled} onChange={(e) => b.setCard({ enabled: e.target.checked })} className="h-4 w-4 accent-charcoal" />
                Include a hand-written card
              </label>
              <LetterStage card={config.card} />
              <div className="mt-6">
                <LetterControls card={config.card} onChange={b.setCard} />
              </div>
            </div>
            <div role="tabpanel" id="panel-summary" aria-labelledby="tab-summary" hidden={tab !== "summary"} className="space-y-7">
              <section>
                <h2 className="font-display text-[28px]">{name}</h2>
                <div className="mt-3 space-y-5">
                  {!empty && <SizePicker />}
                  <Composition />
                  <Suggestions />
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
      <StudioDialog open={studio} onClose={() => setStudio(false)} />
      <noscript>
        <p className="wrap py-10">The bouquet builder needs JavaScript. You can still <Link href="/collection">order from the collection</Link>.</p>
      </noscript>
    </main>
  );
}
