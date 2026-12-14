import { Alex_Brush, Allura, Bad_Script, Caveat, Dancing_Script, Great_Vibes, Parisienne, Pinyon_Script, Sacramento } from "next/font/google";

// Handwriting for the letter studio. Not preloaded: the browser fetches a face when a card first uses it.
// Great Vibes, Caveat and Bad Script carry Cyrillic and the letters Kazakh adds (config/letters.ts scriptFor).
// next/font needs literal options in each call (no spread).

const greatVibes = Great_Vibes({ weight: "400", display: "swap", preload: false, subsets: ["latin", "latin-ext", "cyrillic", "cyrillic-ext"], variable: "--font-great-vibes" });
const allura = Allura({ weight: "400", display: "swap", preload: false, subsets: ["latin", "latin-ext"], variable: "--font-allura" });
const dancing = Dancing_Script({ weight: "400", display: "swap", preload: false, subsets: ["latin", "latin-ext"], variable: "--font-dancing" });
const sacramento = Sacramento({ weight: "400", display: "swap", preload: false, subsets: ["latin", "latin-ext"], variable: "--font-sacramento" });
const parisienne = Parisienne({ weight: "400", display: "swap", preload: false, subsets: ["latin", "latin-ext"], variable: "--font-parisienne" });
const pinyon = Pinyon_Script({ weight: "400", display: "swap", preload: false, subsets: ["latin", "latin-ext"], variable: "--font-pinyon" });
const caveat = Caveat({ weight: "400", display: "swap", preload: false, subsets: ["latin", "latin-ext", "cyrillic", "cyrillic-ext"], variable: "--font-caveat" });
const alexBrush = Alex_Brush({ weight: "400", display: "swap", preload: false, subsets: ["latin", "latin-ext"], variable: "--font-alex-brush" });
const badScript = Bad_Script({ weight: "400", display: "swap", preload: false, subsets: ["latin", "latin-ext", "cyrillic", "cyrillic-ext"], variable: "--font-bad-script" });

/** Put on any element that shows handwriting. */
export const letterFonts = [greatVibes, allura, dancing, sacramento, parisienne, pinyon, caveat, alexBrush, badScript].map((f) => f.variable).join(" ");
