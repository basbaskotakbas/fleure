"use client";

import Link from "next/link";
import { useState } from "react";
import { papers, type PaperId } from "@/config/letters";
import { defaultCard, type CardConfig } from "@/lib/bouquet";
import { LetterStage } from "../letter/LetterStudio";

const demo: CardConfig = {
  ...defaultCard(),
  enabled: true,
  message: "For every ordinary Tuesday that you made extraordinary.\n\nС любовью.",
  signature: "A.",
  paper: "ivory",
  script: "elegant",
};

/** The letter studio, on the home page: the same card component the builder uses, with a few papers to try. */
export function LetterTeaser() {
  const [card, setCard] = useState<CardConfig>(demo);
  return (
    <section aria-labelledby="letter-h" className="overflow-hidden bg-[#F3ECE4] py-24 md:py-36">
      <div className="wrap grid items-center gap-14 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-20">
        <div>
          <p className="eyebrow text-muted">The letter studio</p>
          <h2 id="letter-h" className="font-display mt-4 text-[clamp(42px,5.4vw,80px)]">
            Words that <em className="italic text-champagne-deep">stay</em>.
          </h2>
          <p className="mt-6 max-w-[460px] text-[15.5px] leading-relaxed text-charcoal/80">
            Six papers, eight handwritten scripts, ink, wax seal and envelope. Write in English, Russian or Kazakh: the florist copies your words by hand onto the card you designed.
          </p>
          <div role="radiogroup" aria-label="Paper" className="mt-8 flex flex-wrap gap-2">
            {(Object.keys(papers) as PaperId[]).map((id) => (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={card.paper === id}
                onClick={() => setCard((c) => ({ ...c, paper: id }))}
                className={`min-h-11 rounded-full border px-4 text-[13px] font-medium transition-colors ${card.paper === id ? "border-charcoal bg-charcoal text-ivory" : "border-charcoal/20 hover:border-charcoal/50"}`}
              >
                {papers[id].name}
              </button>
            ))}
          </div>
          <Link href="/builder" className="btn btn-primary mt-10">
            Write your card
          </Link>
        </div>
        <LetterStage card={card} className="min-h-[520px]" />
      </div>
    </section>
  );
}
