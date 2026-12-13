import type { FlowerId } from "@/config/pricing";

export interface FlowerInfo {
  id: FlowerId;
  name: string;
  plural: string;
  note: string;
  photo: string;
  /** Colour used for swatches and the 2D fallback preview. */
  swatch: string;
  centre: string;
}

export const flowers: Record<FlowerId, FlowerInfo> = {
  "red-rose": {
    id: "red-rose",
    name: "Red Rose",
    plural: "Red Roses",
    note: "Velvet petals, high centre",
    photo: "/img/photo-f165134018",
    swatch: "#8E1424",
    centre: "#5A0A15",
  },
  "white-rose": {
    id: "white-rose",
    name: "White Rose",
    plural: "White Roses",
    note: "Open garden form, cream heart",
    photo: "/img/photo-f165371287",
    swatch: "#F2ECDF",
    centre: "#E2D6BC",
  },
  "pink-peony": {
    id: "pink-peony",
    name: "Pink Peony",
    plural: "Pink Peonies",
    note: "Full, ruffled, softly scented",
    photo: "/img/photo-f25641607",
    swatch: "#E8AEBB",
    centre: "#D58A9C",
  },
  tulip: {
    id: "tulip",
    name: "Tulip",
    plural: "Tulips",
    note: "Blush cups on tall stems",
    photo: "/img/photo-f103572559",
    swatch: "#E98EA2",
    centre: "#F6D3D9",
  },
  hydrangea: {
    id: "hydrangea",
    name: "Hydrangea",
    plural: "Hydrangeas",
    note: "A cloud of ivory florets",
    photo: "/img/photo-f72809270",
    swatch: "#E7ECE4",
    centre: "#C9D7CB",
  },
  lily: {
    id: "lily",
    name: "Lily",
    plural: "Lilies",
    note: "White star, saffron stamens",
    photo: "/img/photo-f575721",
    swatch: "#F7F4EC",
    centre: "#C8641E",
  },
};

export const flowerLabel = (id: FlowerId, n: number) =>
  `${n} ${n === 1 ? flowers[id].name : flowers[id].plural}`;
