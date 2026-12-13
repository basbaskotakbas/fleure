"use client";

import { Minus, Plus } from "lucide-react";

interface Props {
  value: number;
  onChange: (n: number) => void;
  min?: number;
  max: number;
  label: string;
  size?: "sm" | "md";
}

/** −  n  + stepper. Buttons are 44px tall for touch. */
export function Quantity({ value, onChange, min = 0, max, label, size = "md" }: Props) {
  const h = size === "sm" ? "h-10 w-10" : "h-11 w-11";
  return (
    <div className="inline-flex items-center border border-line" role="group" aria-label={label}>
      <button type="button" className={`${h} flex items-center justify-center transition-colors hover:bg-charcoal/5 disabled:opacity-30`} onClick={() => onChange(value - 1)} disabled={value <= min} aria-label={`Fewer: ${label}`}>
        <Minus className="h-3.5 w-3.5" strokeWidth={1.6} />
      </button>
      <output className="min-w-7 text-center text-[14px] font-semibold tabular-nums" aria-live="polite">
        {value}
      </output>
      <button type="button" className={`${h} flex items-center justify-center transition-colors hover:bg-charcoal/5 disabled:opacity-30`} onClick={() => onChange(value + 1)} disabled={value >= max} aria-label={`More: ${label}`}>
        <Plus className="h-3.5 w-3.5" strokeWidth={1.6} />
      </button>
    </div>
  );
}
