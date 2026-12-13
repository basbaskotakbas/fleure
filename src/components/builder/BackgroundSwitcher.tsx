"use client";

import { Snowflake } from "lucide-react";
import { THEME_IDS, themes } from "@/lib/themes";
import { useBuilder } from "@/store/builder";

const swatch: Record<string, string> = {
  blush: "linear-gradient(160deg, #F3E1E3 0%, #E3C4C8 100%)",
  midnight: "linear-gradient(160deg, #22325A 0%, #0B1428 100%)",
  daylight: "linear-gradient(160deg, #FBF7EF 0%, #EAE2D3 100%)",
  winter: "radial-gradient(circle at 30% 30%, #fff 0 6%, transparent 7%), radial-gradient(circle at 70% 60%, #fff 0 5%, transparent 6%), linear-gradient(160deg, #F2F6FA 0%, #D6E0EA 100%)",
};

export function BackgroundSwitcher({ compact = false }: { compact?: boolean }) {
  const theme = useBuilder((s) => s.theme);
  const snow = useBuilder((s) => s.snow);
  const { setTheme, setSnow } = useBuilder.getState();
  return (
    <div>
      <div role="radiogroup" aria-label="Atmosphere" className="flex items-center gap-2.5">
        {THEME_IDS.map((id) => {
          const active = theme === id;
          return (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={active}
              aria-label={themes[id].name}
              title={themes[id].name}
              onClick={() => setTheme(id)}
              className={`relative h-11 w-11 rounded-full transition-transform duration-300 hover:-translate-y-0.5 ${active ? "ring-1 ring-charcoal ring-offset-[3px] ring-offset-ivory" : "ring-1 ring-line"}`}
              style={{ background: swatch[id] }}
            />
          );
        })}
      </div>
      {!compact && <p className="mt-3 text-[12.5px] text-muted">{themes[theme].name} — {themes[theme].mood.toLowerCase()}.</p>}
      {theme === "winter" && (
        <button
          type="button"
          onClick={() => setSnow(!snow)}
          aria-pressed={snow}
          className="mt-2 inline-flex min-h-11 items-center gap-2 text-[13px] font-medium"
        >
          <Snowflake className="h-4 w-4" strokeWidth={1.5} />
          <span className="link-draw">{snow ? "Pause the snow" : "Let it snow"}</span>
        </button>
      )}
    </div>
  );
}
