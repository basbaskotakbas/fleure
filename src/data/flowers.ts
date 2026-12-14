import { flowerPrices, type FlowerId } from "@/config/pricing";

export const categories = ["Roses", "Peonies", "Tulips", "Orchids", "Luxury Flowers", "Seasonal Flowers", "Fillers & Greenery"] as const;
export type Category = (typeof categories)[number];

export const colourFamilies = {
  red: { name: "Red", hex: "#8E1424" },
  burgundy: { name: "Burgundy", hex: "#5C1626" },
  pink: { name: "Pink", hex: "#E8AEBB" },
  peach: { name: "Peach & coral", hex: "#F0B48F" },
  yellow: { name: "Yellow", hex: "#F2D16B" },
  white: { name: "White & cream", hex: "#F4EFE4" },
  purple: { name: "Purple & lilac", hex: "#8E6AA8" },
  blue: { name: "Blue", hex: "#6F8FC9" },
  green: { name: "Green", hex: "#6E8466" },
} as const;
export type ColourFamily = keyof typeof colourFamilies;

/**
 * How a flower behaves in a hand-tied bouquet.
 * focal: the large blooms that carry the design · secondary: mid-size blooms around them ·
 * line: spikes and sprays that rise above the dome · filler: small airy blooms in the gaps ·
 * greenery: foliage at the collar and between heads.
 */
export type Role = "focal" | "secondary" | "line" | "filler" | "greenery";

export interface FlowerInfo {
  id: FlowerId;
  name: string;
  plural: string;
  category: Category;
  colour: ColourFamily;
  /** One line for the catalogue. */
  note: string;
  description: string;
  /** Months it is normally available (1–12). Empty = all year. */
  months: number[];
  photo: string;
  /** Colours for swatches and the 2D fallback preview. */
  swatch: string;
  centre: string;
  role: Role;
  /** Head radius in scene units (about metres): sets spacing and bouquet size. */
  head: number;
  /** Height of the head relative to the dome, in scene units. */
  lift: number;
}

const ALL: number[] = [];
const range = (a: number, b: number): number[] => (a <= b ? Array.from({ length: b - a + 1 }, (_, i) => a + i) : [...range(a, 12), ...range(1, b)]);

type Row = Omit<FlowerInfo, "id">;
const rows: Record<FlowerId, Row> = {
  "red-rose": {
    name: "Red Rose", plural: "Red Roses", category: "Roses", colour: "red",
    note: "Velvet petals, high centre",
    description: "The classic long-stemmed red rose: deep velvet petals around a high, tight centre.",
    months: ALL, photo: "/img/photo-f165134018", swatch: "#8E1424", centre: "#5A0A15", role: "focal", head: 0.062, lift: 0.01,
  },
  "white-rose": {
    name: "White Rose", plural: "White Roses", category: "Roses", colour: "white",
    note: "Open garden form, cream heart",
    description: "A pure white rose that opens wide around a warm cream heart.",
    months: ALL, photo: "/img/photo-f165371287", swatch: "#F2ECDF", centre: "#E2D6BC", role: "focal", head: 0.068, lift: 0,
  },
  "pink-rose": {
    name: "Pink Rose", plural: "Pink Roses", category: "Roses", colour: "pink",
    note: "Soft rose pink, classic cup",
    description: "A clear, soft pink rose with a classic cup, gentle beside white and blush.",
    months: ALL, photo: "/img/photo-f195584976", swatch: "#E9A3B4", centre: "#C9667E", role: "focal", head: 0.062, lift: 0.01,
  },
  "peach-rose": {
    name: "Peach Rose", plural: "Peach Roses", category: "Roses", colour: "peach",
    note: "Apricot blush, warm heart",
    description: "Apricot petals that warm to a honeyed centre: golden-hour light in a bloom.",
    months: ALL, photo: "/img/photo-f71317672", swatch: "#F2B796", centre: "#E08A60", role: "focal", head: 0.064, lift: 0.005,
  },
  "yellow-rose": {
    name: "Yellow Rose", plural: "Yellow Roses", category: "Roses", colour: "yellow",
    note: "Sunlit yellow, open cup",
    description: "A bright, buttery rose for friendship and good news.",
    months: ALL, photo: "/img/photo-f164625289", swatch: "#F2D16B", centre: "#D9A92A", role: "focal", head: 0.06, lift: 0.01,
  },
  "burgundy-rose": {
    name: "Burgundy Rose", plural: "Burgundy Roses", category: "Roses", colour: "burgundy",
    note: "Near-black wine, velvet",
    description: "A wine-dark rose, almost black at the heart, for evenings and grand romance.",
    months: ALL, photo: "/img/photo-f121020716", swatch: "#5C1626", centre: "#2C060F", role: "focal", head: 0.062, lift: 0.01,
  },
  "garden-rose": {
    name: "Garden Rose", plural: "Garden Roses", category: "Roses", colour: "pink",
    note: "Cupped, layered, fragrant",
    description: "A wide, cupped rose packed with ruffled petals and a soft old-rose scent.",
    months: ALL, photo: "/img/photo-f70273893", swatch: "#F0C7C4", centre: "#DE9A98", role: "focal", head: 0.078, lift: -0.005,
  },
  "spray-rose": {
    name: "Spray Rose", plural: "Spray Roses", category: "Roses", colour: "pink",
    note: "Small blooms, several per stem",
    description: "Several small roses on one branching stem: texture between the larger blooms.",
    months: ALL, photo: "/img/photo-f79858077", swatch: "#F1BCC6", centre: "#D98699", role: "filler", head: 0.055, lift: -0.01,
  },
  "pink-peony": {
    name: "Pink Peony", plural: "Pink Peonies", category: "Peonies", colour: "pink",
    note: "Full, ruffled, softly scented",
    description: "A full, ruffled peony in sugared pink that keeps opening for days in the vase.",
    months: range(4, 7), photo: "/img/photo-f25641607", swatch: "#E8AEBB", centre: "#D58A9C", role: "focal", head: 0.085, lift: 0,
  },
  "white-peony": {
    name: "White Peony", plural: "White Peonies", category: "Peonies", colour: "white",
    note: "Ivory ruffles, golden heart",
    description: "Ivory petals in deep ruffles around a glint of gold stamens.",
    months: range(4, 7), photo: "/img/photo-f148679105", swatch: "#F5EFE6", centre: "#E9D9A8", role: "focal", head: 0.085, lift: 0,
  },
  "coral-peony": {
    name: "Coral Peony", plural: "Coral Peonies", category: "Peonies", colour: "peach",
    note: "Coral cup that fades to apricot",
    description: "A coral peony that opens bright and softens to apricot as the days pass.",
    months: range(4, 6), photo: "/img/photo-f198652888", swatch: "#EE8C77", centre: "#F2C3A0", role: "focal", head: 0.082, lift: 0,
  },
  tulip: {
    name: "Pink Tulip", plural: "Pink Tulips", category: "Tulips", colour: "pink",
    note: "Blush cups on tall stems",
    description: "Blush tulips with smooth, closed cups that lift and curve toward the light.",
    months: range(12, 5), photo: "/img/photo-f103572559", swatch: "#E98EA2", centre: "#F6D3D9", role: "secondary", head: 0.05, lift: 0.045,
  },
  "white-tulip": {
    name: "White Tulip", plural: "White Tulips", category: "Tulips", colour: "white",
    note: "Clean white cups",
    description: "Pure white tulips: quiet, graphic and perfect in winter bouquets.",
    months: range(12, 5), photo: "/img/photo-f192740668", swatch: "#F6F3EA", centre: "#E3E6C8", role: "secondary", head: 0.05, lift: 0.045,
  },
  "purple-tulip": {
    name: "Purple Tulip", plural: "Purple Tulips", category: "Tulips", colour: "purple",
    note: "Deep violet, satin finish",
    description: "A satin violet tulip that turns plum in low light.",
    months: range(12, 5), photo: "/img/photo-f129559460", swatch: "#6B3E7E", centre: "#3E2148", role: "secondary", head: 0.05, lift: 0.045,
  },
  "double-tulip": {
    name: "Double Tulip", plural: "Double Tulips", category: "Tulips", colour: "pink",
    note: "Peony-like, many petals",
    description: "A double tulip with layer on layer of petals, as full as a small peony.",
    months: range(1, 5), photo: "/img/photo-f1815062", swatch: "#F2B4C0", centre: "#E58AA0", role: "secondary", head: 0.058, lift: 0.035,
  },
  "white-orchid": {
    name: "White Orchid", plural: "White Orchids", category: "Orchids", colour: "white",
    note: "Phalaenopsis spray, pure white",
    description: "An arching spray of white moth orchids, cool and sculptural.",
    months: ALL, photo: "/img/photo-f3604681", swatch: "#FBFAF6", centre: "#E9C9D0", role: "line", head: 0.06, lift: 0.07,
  },
  "pink-orchid": {
    name: "Pink Orchid", plural: "Pink Orchids", category: "Orchids", colour: "pink",
    note: "Phalaenopsis spray, rose pink",
    description: "Moth orchids in rose pink with a deeper lip, on a gently arching spray.",
    months: ALL, photo: "/img/photo-f30034978", swatch: "#E7A2C3", centre: "#B4386D", role: "line", head: 0.06, lift: 0.07,
  },
  cymbidium: {
    name: "Cymbidium Orchid", plural: "Cymbidium Orchids", category: "Orchids", colour: "white",
    note: "Waxy blooms, wine lip",
    description: "A tall stem of waxy cymbidium blooms in pale green with a wine-spotted lip.",
    months: range(10, 4), photo: "/img/photo-f352211", swatch: "#D9DDB5", centre: "#7A2335", role: "line", head: 0.065, lift: 0.08,
  },
  hydrangea: {
    name: "White Hydrangea", plural: "White Hydrangeas", category: "Luxury Flowers", colour: "white",
    note: "A cloud of ivory florets",
    description: "A full head of ivory florets with a cool green blush: volume and calm.",
    months: ALL, photo: "/img/photo-f72809270", swatch: "#E7ECE4", centre: "#C9D7CB", role: "focal", head: 0.1, lift: -0.025,
  },
  "blue-hydrangea": {
    name: "Blue Hydrangea", plural: "Blue Hydrangeas", category: "Luxury Flowers", colour: "blue",
    note: "Powder blue to periwinkle",
    description: "Powder-blue florets that deepen to periwinkle at the centre.",
    months: ALL, photo: "/img/photo-f124832023", swatch: "#9DB4E0", centre: "#6E86C4", role: "focal", head: 0.1, lift: -0.025,
  },
  "pink-hydrangea": {
    name: "Pink Hydrangea", plural: "Pink Hydrangeas", category: "Luxury Flowers", colour: "pink",
    note: "Rose-pink florets",
    description: "A soft rose-pink hydrangea that fills a bouquet with one generous head.",
    months: ALL, photo: "/img/photo-f25804683", swatch: "#E9B2C4", centre: "#D0819C", role: "focal", head: 0.1, lift: -0.025,
  },
  "calla-lily": {
    name: "Calla Lily", plural: "Calla Lilies", category: "Luxury Flowers", colour: "white",
    note: "A single sculpted spathe",
    description: "One clean, sculpted trumpet on a smooth stem: the most architectural flower we carry.",
    months: ALL, photo: "/img/photo-f25741979", swatch: "#F7F5EE", centre: "#E9C64A", role: "line", head: 0.045, lift: 0.06,
  },
  lily: {
    name: "White Lily", plural: "White Lilies", category: "Luxury Flowers", colour: "white",
    note: "White star, saffron stamens",
    description: "A white star of a lily with saffron stamens and a fresh, heady scent.",
    months: ALL, photo: "/img/photo-f575721", swatch: "#F7F4EC", centre: "#C8641E", role: "secondary", head: 0.085, lift: 0.03,
  },
  "oriental-lily": {
    name: "Oriental Lily", plural: "Oriental Lilies", category: "Luxury Flowers", colour: "pink",
    note: "Rose-flushed, freckled throat",
    description: "A large rose-flushed lily with a freckled throat and a rich evening scent.",
    months: ALL, photo: "/img/photo-f12024226", swatch: "#E98FB0", centre: "#B5335E", role: "secondary", head: 0.09, lift: 0.03,
  },
  delphinium: {
    name: "Delphinium", plural: "Delphiniums", category: "Luxury Flowers", colour: "blue",
    note: "Tall spike of blue florets",
    description: "A tall spike of cornflower-blue florets that gives a bouquet height and movement.",
    months: range(5, 10), photo: "/img/photo-f61279493", swatch: "#5E7FD0", centre: "#2E3E7E", role: "line", head: 0.05, lift: 0.09,
  },
  "white-ranunculus": {
    name: "White Ranunculus", plural: "White Ranunculi", category: "Seasonal Flowers", colour: "white",
    note: "Tissue-thin layers, green eye",
    description: "Countless tissue-thin petals wound into a perfect sphere around a green eye.",
    months: range(12, 5), photo: "/img/photo-f67716452", swatch: "#F6F2E8", centre: "#B7C38A", role: "secondary", head: 0.045, lift: 0.01,
  },
  "pink-ranunculus": {
    name: "Pink Ranunculus", plural: "Pink Ranunculi", category: "Seasonal Flowers", colour: "pink",
    note: "Rose-pink spheres",
    description: "Rose-pink ranunculus, round and layered like little paper roses.",
    months: range(12, 5), photo: "/img/photo-f26053685", swatch: "#F0A9B8", centre: "#C9607A", role: "secondary", head: 0.045, lift: 0.01,
  },
  anemone: {
    name: "Anemone", plural: "Anemones", category: "Seasonal Flowers", colour: "white",
    note: "White petals, ink-dark eye",
    description: "A white anemone with a velvet ink-black centre: graphic and a little wild.",
    months: range(11, 4), photo: "/img/photo-f163101278", swatch: "#F7F5F0", centre: "#1E1C2A", role: "secondary", head: 0.045, lift: 0.025,
  },
  lisianthus: {
    name: "Lisianthus", plural: "Lisianthus", category: "Seasonal Flowers", colour: "white",
    note: "Ruffled white cups",
    description: "Silky, ruffled white cups with a green heart, often mistaken for a small rose.",
    months: ALL, photo: "/img/photo-f43387979", swatch: "#C9A6D8", centre: "#F2EDF2", role: "secondary", head: 0.042, lift: 0.02,
  },
  freesia: {
    name: "Freesia", plural: "Freesias", category: "Seasonal Flowers", colour: "yellow",
    note: "Arching sprays, sweet scent",
    description: "Arching sprays of funnel-shaped blooms with one of the sweetest scents in the studio.",
    months: ALL, photo: "/img/photo-f26053635", swatch: "#F4D97A", centre: "#E4B43A", role: "line", head: 0.04, lift: 0.05,
  },
  dahlia: {
    name: "Dahlia", plural: "Dahlias", category: "Seasonal Flowers", colour: "burgundy",
    note: "Geometric, deep wine",
    description: "A geometric dahlia in deep wine: rows of petals spiralling to a dark centre.",
    months: range(7, 10), photo: "/img/photo-f113358213", swatch: "#7E1F3A", centre: "#3E0A1A", role: "focal", head: 0.07, lift: 0.005,
  },
  chrysanthemum: {
    name: "Chrysanthemum", plural: "Chrysanthemums", category: "Seasonal Flowers", colour: "white",
    note: "A crown of fine petals",
    description: "A disbud chrysanthemum: one full crown of fine, incurved white petals.",
    months: ALL, photo: "/img/photo-f141598395", swatch: "#F3F1E6", centre: "#DDE0B4", role: "secondary", head: 0.06, lift: 0.005,
  },
  gerbera: {
    name: "Gerbera", plural: "Gerberas", category: "Seasonal Flowers", colour: "pink",
    note: "Bright daisy, dark eye",
    description: "A cheerful, generous daisy with a dark eye, in candy pink.",
    months: ALL, photo: "/img/photo-f154923477", swatch: "#EE9AAE", centre: "#4A2A18", role: "secondary", head: 0.055, lift: 0.02,
  },
  carnation: {
    name: "Carnation", plural: "Carnations", category: "Seasonal Flowers", colour: "pink",
    note: "Frilled edges, long-lasting",
    description: "Frilled, clove-scented carnations in soft pink that last well over a week.",
    months: ALL, photo: "/img/photo-f92623906", swatch: "#F1AFC0", centre: "#DA7F98", role: "secondary", head: 0.04, lift: 0.005,
  },
  lavender: {
    name: "Lavender", plural: "Lavender stems", category: "Seasonal Flowers", colour: "purple",
    note: "Scented violet spikes",
    description: "Slender violet spikes with the clean scent of Provence summers.",
    months: range(6, 8), photo: "/img/photo-f181564639", swatch: "#8E79B8", centre: "#5E4A8A", role: "line", head: 0.022, lift: 0.06,
  },
  gypsophila: {
    name: "Gypsophila", plural: "Gypsophila stems", category: "Fillers & Greenery", colour: "white",
    note: "A cloud of tiny white blooms",
    description: "Baby's breath: a cloud of tiny white flowers that softens every gap.",
    months: ALL, photo: "/img/photo-f10820275", swatch: "#FAF9F4", centre: "#E6E8D8", role: "filler", head: 0.06, lift: -0.005,
  },
  eucalyptus: {
    name: "Eucalyptus", plural: "Eucalyptus stems", category: "Fillers & Greenery", colour: "green",
    note: "Silver-blue round leaves",
    description: "Silver-dollar eucalyptus: round, dusty blue-green leaves with a fresh scent.",
    months: ALL, photo: "/img/photo-f37954550", swatch: "#8FA39A", centre: "#6E857B", role: "greenery", head: 0.07, lift: -0.03,
  },
  ruscus: {
    name: "Ruscus", plural: "Ruscus stems", category: "Fillers & Greenery", colour: "green",
    note: "Glossy pointed leaves",
    description: "Italian ruscus: glossy, pointed leaves on long arching stems.",
    months: ALL, photo: "/img/photo-f49609333", swatch: "#4F6B3A", centre: "#3A522A", role: "greenery", head: 0.06, lift: -0.02,
  },
  olive: {
    name: "Olive Branch", plural: "Olive Branches", category: "Fillers & Greenery", colour: "green",
    note: "Silver-green, Mediterranean",
    description: "Slender silver-green olive leaves: soft, Mediterranean and elegant.",
    months: ALL, photo: "/img/photo-f52889575", swatch: "#94A08A", centre: "#6F7B66", role: "greenery", head: 0.07, lift: -0.02,
  },
  fern: {
    name: "Fern", plural: "Ferns", category: "Fillers & Greenery", colour: "green",
    note: "Feathered green fronds",
    description: "Leather-leaf fern with finely cut fronds that frame the bouquet.",
    months: ALL, photo: "/img/photo-f22085799", swatch: "#4E7A3C", centre: "#3A5E2C", role: "greenery", head: 0.075, lift: -0.035,
  },
  "seasonal-greenery": {
    name: "Seasonal Greenery", plural: "Seasonal Greenery stems", category: "Fillers & Greenery", colour: "green",
    note: "Winter fir and cedar sprigs",
    description: "Fir and cedar sprigs chosen by the florist for the season, with a cool forest scent.",
    months: range(11, 2), photo: "/img/photo-f196536529", swatch: "#3F5A45", centre: "#2E4433", role: "greenery", head: 0.07, lift: -0.03,
  },
};

export const flowers = Object.fromEntries(
  (Object.keys(flowerPrices) as FlowerId[]).map((id) => [id, { id, ...rows[id] }]),
) as Record<FlowerId, FlowerInfo>;

export const flowerLabel = (id: FlowerId, n: number) => `${n} ${n === 1 ? flowers[id].name : flowers[id].plural}`;

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** Season label and whether the flower is normally available in the given month. */
export function availability(id: FlowerId, date = new Date()) {
  const m = flowers[id].months;
  if (!m.length) return { inSeason: true, season: "All year", label: "Available all year" };
  const season = `${MONTHS[m[0] - 1]} – ${MONTHS[m[m.length - 1] - 1]}`;
  const inSeason = m.includes(date.getMonth() + 1);
  return { inSeason, season, label: inSeason ? `In season (${season})` : `Out of season (${season}): the florist confirms or suggests a match` };
}
