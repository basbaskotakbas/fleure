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
    hemiIntensity: 0.35,
    key: { color: "#FFE2BC", intensity: 2.1, position: [2.6, 3.2, 1.6] },
    rim: { color: "#9FB7FF", intensity: 3.2, position: [-1.6, 2.6, -3.0] },
    fill: { color: "#2A3A66", intensity: 0.25 },
    envIntensity: 0.22,
    exposure: 0.95,
    snow: false,
    dark: true,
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
  },
};

export const THEME_IDS = Object.keys(themes) as ThemeId[];

/** Winter in December, January and February; Blush Romance the rest of the year. */
export function defaultTheme(now = new Date()): ThemeId {
  const m = now.getMonth();
  return m === 11 || m <= 1 ? "winter" : "blush";
}
