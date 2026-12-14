export type ThemeId = "blush" | "midnight" | "daylight" | "winter";

export interface SceneTheme {
  id: ThemeId;
  name: string;
  mood: string;
  background: string;
  fog: string;
  fogDensity: number;
  floor: string;
  shadowOpacity: number;
  hemiSky: string;
  hemiGround: string;
  hemiIntensity: number;
  key: { color: string; intensity: number; position: [number, number, number] };
  rim: { color: string; intensity: number; position: [number, number, number] };
  fill: { color: string; intensity: number };
  envIntensity: number;
  exposure: number;
  snow: boolean;
  /** UI ink over the scene. */
  dark: boolean;
  /** The set behind the bouquet: a curved sweep, lit and textured per atmosphere. */
  set: {
    floor: string;
    wall: string;
    glow: string;
    glowStrength: number;
    /** Weights of the set's details, blended when the atmosphere changes. */
    folds: number;
    window: number;
    bokeh: number;
    bokehColor: string;
  };
}

export const themes: Record<ThemeId, SceneTheme> = {
  blush: {
    id: "blush",
    name: "Blush Romance",
    mood: "Powder pink, soft diffused studio light",
    background: "#EBD3D5",
    fog: "#EBD3D5",
    fogDensity: 0.05,
    floor: "#E4C6C9",
    shadowOpacity: 0.16,
    hemiSky: "#FFF1F2",
    hemiGround: "#C99FA6",
    hemiIntensity: 1.25,
    key: { color: "#FFE9E4", intensity: 1.5, position: [2.2, 3.4, 2.6] },
    rim: { color: "#FFD6DC", intensity: 1.1, position: [-2.4, 2.2, -2.8] },
    fill: { color: "#F6D9DC", intensity: 0.55 },
    envIntensity: 0.55,
    exposure: 1.02,
    snow: false,
    dark: false,
    set: { floor: "#E2C2C5", wall: "#E9CDD0", glow: "#FFF1EE", glowStrength: 0.55, folds: 1, window: 0, bokeh: 0, bokehColor: "#FFFFFF" },
  },
  midnight: {
    id: "midnight",
    name: "Midnight Elegance",
    mood: "Deep navy, cinematic back light",
    background: "#0F1A33",
    fog: "#0F1A33",
    fogDensity: 0.07,
    floor: "#0C152A",
    shadowOpacity: 0.5,
    hemiSky: "#3B4C7A",
    hemiGround: "#05080F",
    hemiIntensity: 0.7,
    key: { color: "#FFE2BC", intensity: 2.6, position: [2.6, 3.2, 1.6] },
    rim: { color: "#9FB7FF", intensity: 3.2, position: [-1.6, 2.6, -3.0] },
    fill: { color: "#3A4C80", intensity: 0.65 },
    envIntensity: 0.22,
    exposure: 0.95,
    snow: false,
    dark: true,
    set: { floor: "#0B1328", wall: "#111C38", glow: "#3E4D7E", glowStrength: 0.38, folds: 0.35, window: 0, bokeh: 1, bokehColor: "#E8C58E" },
  },
  daylight: {
    id: "daylight",
    name: "Natural Daylight",
    mood: "Cream backdrop, clear daylight",
    background: "#F3EEE4",
    fog: "#F3EEE4",
    fogDensity: 0.04,
    floor: "#E9E2D4",
    shadowOpacity: 0.24,
    hemiSky: "#FFFFFF",
    hemiGround: "#B9AE98",
    hemiIntensity: 1.1,
    key: { color: "#FFF6E8", intensity: 2.0, position: [2.0, 4.6, 2.0] },
    rim: { color: "#FFFFFF", intensity: 0.7, position: [-2.0, 2.0, -3.0] },
    fill: { color: "#EDF1F5", intensity: 0.5 },
    envIntensity: 0.6,
    exposure: 1.0,
    snow: false,
    dark: false,
    set: { floor: "#E6DDCC", wall: "#EEE7DA", glow: "#FFF8EA", glowStrength: 0.35, folds: 0, window: 1, bokeh: 0, bokehColor: "#FFFFFF" },
  },
  winter: {
    id: "winter",
    name: "Winter Wonderland",
    mood: "Cool whites, quiet falling snow",
    background: "#E6ECF1",
    fog: "#E3EAF0",
    fogDensity: 0.09,
    floor: "#DCE4EB",
    shadowOpacity: 0.14,
    hemiSky: "#F4F8FC",
    hemiGround: "#9FB0C2",
    hemiIntensity: 1.2,
    key: { color: "#F4F6FB", intensity: 1.55, position: [-1.4, 4.6, 2.2] },
    rim: { color: "#CFE0FF", intensity: 1.4, position: [2.0, 2.4, -3.0] },
    fill: { color: "#DDE7F2", intensity: 0.55 },
    envIntensity: 0.5,
    exposure: 1.0,
    snow: true,
    dark: false,
    set: { floor: "#D9E2EA", wall: "#DFE7EE", glow: "#FFFFFF", glowStrength: 0.5, folds: 0, window: 0.35, bokeh: 0.6, bokehColor: "#FFFFFF" },
  },
};

export const THEME_IDS = Object.keys(themes) as ThemeId[];

/** Winter in December, January and February; Blush Romance the rest of the year. */
export function defaultTheme(now = new Date()): ThemeId {
  const m = now.getMonth();
  return m === 11 || m <= 1 ? "winter" : "blush";
}
