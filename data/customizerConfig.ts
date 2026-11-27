export interface LeatherTypeConfig {
  id: string;
  name: string;
  subtitle?: string;
  category: "Kalbleder Vitello" | "Nappa (Weiches Glattleder)" | "Softvelour Leder" | "Nubukleder" | "Hirschleder" | "Sonstige";
  textureUrl: string;
  swatchHex: string;
  roughness: number;
  bumpScale: number;
  metalness?: number;
  repeat?: [number, number];
}

export interface ColorSwatchConfig {
  id: string;
  name: string;
  hex: string;
}

// Complete Catalog Materials (Exact 58 items matching Digitale Farbkarte)
export const LEATHER_TYPES: LeatherTypeConfig[] = [
  {
    id: "vitello-fuxia",
    name: "Fuxia",
    subtitle: "Pink",
    category: "Kalbleder Vitello",
    textureUrl: "/textures/kalbleder-vitello.jpg",
    swatchHex: "#F96BAA",
    roughness: 0.48,
    bumpScale: 0.022,
    metalness: 0.03,
    repeat: [10, 10],
  },
  {
    id: "vitello-rosso",
    name: "Rosso",
    subtitle: "Rot",
    category: "Kalbleder Vitello",
    textureUrl: "/textures/kalbleder-vitello.jpg",
    swatchHex: "#C8202B",
    roughness: 0.48,
    bumpScale: 0.022,
    metalness: 0.03,
    repeat: [10, 10],
  },
  {
    id: "vitello-bordeaux",
    name: "Bordeaux",
    subtitle: "Bordeaux",
    category: "Kalbleder Vitello",
    textureUrl: "/textures/kalbleder-vitello.jpg",
    swatchHex: "#541220",
    roughness: 0.48,
    bumpScale: 0.022,
    metalness: 0.03,
    repeat: [10, 10],
  },
  {
    id: "vitello-rosa",
    name: "Rosa",
    subtitle: "Hellrosa",
    category: "Kalbleder Vitello",
    textureUrl: "/textures/kalbleder-vitello.jpg",
    swatchHex: "#F0C9CF",
    roughness: 0.48,
    bumpScale: 0.022,
    metalness: 0.03,
    repeat: [10, 10],
  },
  {
    id: "vitello-beige",
    name: "Beige",
    subtitle: "Beige",
    category: "Kalbleder Vitello",
    textureUrl: "/textures/kalbleder-vitello.jpg",
    swatchHex: "#FFF9E2",
    roughness: 0.48,
    bumpScale: 0.022,
    metalness: 0.03,
    repeat: [10, 10],
  },
  {
    id: "vitello-bianco",
    name: "Bianco",
    subtitle: "Weiß",
    category: "Kalbleder Vitello",
    textureUrl: "/textures/kalbleder-vitello.jpg",
    swatchHex: "#FFFFFF",
    roughness: 0.48,
    bumpScale: 0.022,
    metalness: 0.03,
    repeat: [10, 10],
  },
  {
    id: "vitello-marrone",
    name: "Marrone",
    subtitle: "Braun",
    category: "Kalbleder Vitello",
    textureUrl: "/textures/kalbleder-vitello.jpg",
    swatchHex: "#7A4A2B",
    roughness: 0.48,
    bumpScale: 0.022,
    metalness: 0.03,
    repeat: [10, 10],
  },
  {
    id: "vitello-testa-di-moro",
    name: "Testa di Moro",
    subtitle: "Dunkelbraun",
    category: "Kalbleder Vitello",
    textureUrl: "/textures/kalbleder-vitello.jpg",
    swatchHex: "#362117",
    roughness: 0.48,
    bumpScale: 0.022,
    metalness: 0.03,
    repeat: [10, 10],
  },
  {
    id: "vitello-grigio",
    name: "Grigio",
    subtitle: "Grau",
    category: "Kalbleder Vitello",
    textureUrl: "/textures/kalbleder-vitello.jpg",
    swatchHex: "#6B6E74",
    roughness: 0.48,
    bumpScale: 0.022,
    metalness: 0.03,
    repeat: [10, 10],
  },
  {
    id: "vitello-blu-corallo",
    name: "Blu Corallo",
    subtitle: "Blau",
    category: "Kalbleder Vitello",
    textureUrl: "/textures/kalbleder-vitello.jpg",
    swatchHex: "#2C5B8F",
    roughness: 0.48,
    bumpScale: 0.022,
    metalness: 0.03,
    repeat: [10, 10],
  },
  {
    id: "vitello-blu-classico",
    name: "Blu Classico",
    subtitle: "Dunkelblau",
    category: "Kalbleder Vitello",
    textureUrl: "/textures/kalbleder-vitello.jpg",
    swatchHex: "#15223C",
    roughness: 0.48,
    bumpScale: 0.022,
    metalness: 0.03,
    repeat: [10, 10],
  },
  {
    id: "vitello-nero",
    name: "Nero",
    subtitle: "Schwarz",
    category: "Kalbleder Vitello",
    textureUrl: "/textures/kalbleder-vitello.jpg",
    swatchHex: "#131417",
    roughness: 0.48,
    bumpScale: 0.022,
    metalness: 0.03,
    repeat: [10, 10],
  },
  {
    id: "nappa-gold",
    name: "Gold",
    subtitle: "Gold",
    category: "Nappa (Weiches Glattleder)",
    textureUrl: "",
    swatchHex: "#E6C35C",
    roughness: 0.36,
    bumpScale: 0.0,
    metalness: 0.55,
    repeat: [1, 1],
  },
  {
    id: "nappa-silver",
    name: "Silver",
    subtitle: "Silver",
    category: "Nappa (Weiches Glattleder)",
    textureUrl: "",
    swatchHex: "#C0C0C0",
    roughness: 0.36,
    bumpScale: 0.0,
    metalness: 0.6,
    repeat: [1, 1],
  },
  {
    id: "nappa-marrone-scuro",
    name: "Marrone Scuro",
    subtitle: "Dunkelbraun",
    category: "Nappa (Weiches Glattleder)",
    textureUrl: "",
    swatchHex: "#3A2216",
    roughness: 0.44,
    bumpScale: 0.0,
    metalness: 0.02,
    repeat: [1, 1],
  },
  {
    id: "nappa-marrone",
    name: "Marrone",
    subtitle: "Braun",
    category: "Nappa (Weiches Glattleder)",
    textureUrl: "",
    swatchHex: "#8B5A2B",
    roughness: 0.44,
    bumpScale: 0.0,
    metalness: 0.02,
    repeat: [1, 1],
  },
  {
    id: "nappa-bianco",
    name: "Bianco",
    subtitle: "Weiß",
    category: "Nappa (Weiches Glattleder)",
    textureUrl: "",
    swatchHex: "#FFFFFF",
    roughness: 0.44,
    bumpScale: 0.0,
    metalness: 0.02,
    repeat: [1, 1],
  },
  {
    id: "nappa-blu",
    name: "Blu",
    subtitle: "Blau",
    category: "Nappa (Weiches Glattleder)",
    textureUrl: "",
    swatchHex: "#15223C",
    roughness: 0.44,
    bumpScale: 0.0,
    metalness: 0.02,
    repeat: [1, 1],
  },
  {
    id: "nappa-nero",
    name: "Nero",
    subtitle: "Schwarz",
    category: "Nappa (Weiches Glattleder)",
    textureUrl: "",
    swatchHex: "#131417",
    roughness: 0.44,
    bumpScale: 0.0,
    metalness: 0.02,
    repeat: [1, 1],
  },
  {
    id: "softvelour-rosa",
    name: "Rosa",
    subtitle: "Rosé",
    category: "Softvelour Leder",
    textureUrl: "/textures/softvelour.jpg",
    swatchHex: "#E8B3B3",
    roughness: 0.95,
    bumpScale: 0.025,
    metalness: 0.0,
    repeat: [5, 5],
  },
  {
    id: "softvelour-fuxia",
    name: "Fuxia",
    subtitle: "Pink",
    category: "Softvelour Leder",
    textureUrl: "/textures/softvelour.jpg",
    swatchHex: "#F96BAA",
    roughness: 0.95,
    bumpScale: 0.025,
    metalness: 0.0,
    repeat: [5, 5],
  },
  {
    id: "rosso",
    name: "Rosso",
    subtitle: "Rot",
    category: "Softvelour Leder",
    textureUrl: "/textures/softvelour.jpg",
    swatchHex: "#C8202B",
    roughness: 0.95,
    bumpScale: 0.025,
    metalness: 0.0,
    repeat: [5, 5],
  },
  {
    id: "softvelour-mars",
    name: "Mars",
    subtitle: "Anthrazit",
    category: "Softvelour Leder",
    textureUrl: "/textures/softvelour.jpg",
    swatchHex: "#C68642",
    roughness: 0.95,
    bumpScale: 0.025,
    metalness: 0.0,
    repeat: [5, 5],
  },
  {
    id: "softvelour-ebano",
    name: "Ebano",
    subtitle: "Ebenholzbraun",
    category: "Softvelour Leder",
    textureUrl: "/textures/softvelour.jpg",
    swatchHex: "#44291B",
    roughness: 0.95,
    bumpScale: 0.025,
    metalness: 0.0,
    repeat: [5, 5],
  },
  {
    id: "softvelour-testa-di-moro",
    name: "Testa di Moro",
    subtitle: "Dunkelbraun",
    category: "Softvelour Leder",
    textureUrl: "/textures/softvelour.jpg",
    swatchHex: "#362117",
    roughness: 0.95,
    bumpScale: 0.025,
    metalness: 0.0,
    repeat: [5, 5],
  },
  {
    id: "softvelour-petra",
    name: "Petra",
    subtitle: "Sandbeige",
    category: "Softvelour Leder",
    textureUrl: "/textures/softvelour.jpg",
    swatchHex: "#B59F7C",
    roughness: 0.95,
    bumpScale: 0.025,
    metalness: 0.0,
    repeat: [5, 5],
  },
  {
    id: "softvelour-grigio-fumo",
    name: "Grigio Fumo",
    subtitle: "Rauchgrau",
    category: "Softvelour Leder",
    textureUrl: "/textures/softvelour.jpg",
    swatchHex: "#5E5E62",
    roughness: 0.95,
    bumpScale: 0.025,
    metalness: 0.0,
    repeat: [5, 5],
  },
  {
    id: "softvelour-bianco",
    name: "Bianco",
    subtitle: "Weiß",
    category: "Softvelour Leder",
    textureUrl: "/textures/softvelour.jpg",
    swatchHex: "#FFFFFF",
    roughness: 0.95,
    bumpScale: 0.025,
    metalness: 0.0,
    repeat: [5, 5],
  },
  {
    id: "softvelour-belize",
    name: "Belize",
    subtitle: "Belize",
    category: "Softvelour Leder",
    textureUrl: "/textures/softvelour.jpg",
    swatchHex: "#93A9BF",
    roughness: 0.95,
    bumpScale: 0.025,
    metalness: 0.0,
    repeat: [5, 5],
  },
  {
    id: "softvelour-blu-notte",
    name: "Blu Notte",
    subtitle: "Nachtblau",
    category: "Softvelour Leder",
    textureUrl: "/textures/softvelour.jpg",
    swatchHex: "#162038",
    roughness: 0.95,
    bumpScale: 0.025,
    metalness: 0.0,
    repeat: [5, 5],
  },
  {
    id: "softvelour-nero",
    name: "Nero",
    subtitle: "Schwarz",
    category: "Softvelour Leder",
    textureUrl: "/textures/softvelour.jpg",
    swatchHex: "#16171B",
    roughness: 0.95,
    bumpScale: 0.025,
    metalness: 0.0,
    repeat: [5, 5],
  },
  {
    id: "timberland",
    name: "Timberland",
    subtitle: "Timberland",
    category: "Nubukleder",
    textureUrl: "/textures/nubuk.jpg",
    swatchHex: "#C69C52",
    roughness: 0.88,
    bumpScale: 0.016,
    metalness: 0.0,
    repeat: [4, 4],
  },
  {
    id: "nubuk-blu",
    name: "Blu",
    subtitle: "Blau",
    category: "Nubukleder",
    textureUrl: "/textures/nubuk.jpg",
    swatchHex: "#22334E",
    roughness: 0.88,
    bumpScale: 0.016,
    metalness: 0.0,
    repeat: [4, 4],
  },
  {
    id: "nubuk-marrone",
    name: "Marrone",
    subtitle: "Braun",
    category: "Nubukleder",
    textureUrl: "/textures/nubuk.jpg",
    swatchHex: "#7A4A2B",
    roughness: 0.88,
    bumpScale: 0.016,
    metalness: 0.0,
    repeat: [4, 4],
  },
  {
    id: "nubuk-testa-di-moro",
    name: "Testa di Moro",
    subtitle: "Dunkelbraun",
    category: "Nubukleder",
    textureUrl: "/textures/nubuk.jpg",
    swatchHex: "#362117",
    roughness: 0.88,
    bumpScale: 0.016,
    metalness: 0.0,
    repeat: [4, 4],
  },
  {
    id: "nubuk-grigio-fumo",
    name: "Grigio Fumo",
    subtitle: "Rauchgrau",
    category: "Nubukleder",
    textureUrl: "/textures/nubuk.jpg",
    swatchHex: "#5E5E62",
    roughness: 0.88,
    bumpScale: 0.016,
    metalness: 0.0,
    repeat: [4, 4],
  },
  {
    id: "nubuk-nero",
    name: "Nero",
    subtitle: "Schwarz",
    category: "Nubukleder",
    textureUrl: "/textures/nubuk.jpg",
    swatchHex: "#16171B",
    roughness: 0.88,
    bumpScale: 0.016,
    metalness: 0.0,
    repeat: [4, 4],
  },
  {
    id: "hirschleder-marrone",
    name: "Marrone",
    subtitle: "Braun",
    category: "Hirschleder",
    textureUrl: "/textures/hirschleder.jpg",
    swatchHex: "#7A4A2B",
    roughness: 0.54,
    bumpScale: 0.014,
    metalness: 0.02,
    repeat: [4, 4],
  },
  {
    id: "hirschleder-testa-di-moro",
    name: "Testa di Moro",
    subtitle: "Dunkelbraun",
    category: "Hirschleder",
    textureUrl: "/textures/hirschleder.jpg",
    swatchHex: "#362117",
    roughness: 0.54,
    bumpScale: 0.014,
    metalness: 0.02,
    repeat: [4, 4],
  },
  {
    id: "hirschleder-blu",
    name: "Blu",
    subtitle: "Blau",
    category: "Hirschleder",
    textureUrl: "/textures/hirschleder.jpg",
    swatchHex: "#20345C",
    roughness: 0.54,
    bumpScale: 0.014,
    metalness: 0.02,
    repeat: [4, 4],
  },
  {
    id: "hirschleder-nero",
    name: "Nero",
    subtitle: "Schwarz",
    category: "Hirschleder",
    textureUrl: "/textures/hirschleder.jpg",
    swatchHex: "#16171B",
    roughness: 0.54,
    bumpScale: 0.014,
    metalness: 0.02,
    repeat: [4, 4],
  },
  {
    id: "mesh-braun",
    name: "Mesh Braun",
    subtitle: "Mesh Braun",
    category: "Sonstige",
    textureUrl: "/textures/mesh_braun.png",
    swatchHex: "#FFFFFF",
    roughness: 0.85,
    bumpScale: 0.06,
    repeat: [6, 6],
  },
  {
    id: "pelle-coccodrillo",
    name: "Pelle Coccodrillo",
    subtitle: "Krokoleder",
    category: "Sonstige",
    textureUrl: "/textures/pelle-coccodrillo.png",
    swatchHex: "#E0C5B2",
    roughness: 0.65,
    bumpScale: 0.08,
    repeat: [2, 2],
  },
  {
    id: "platino-python",
    name: "Platino Python",
    subtitle: "Platin",
    category: "Sonstige",
    textureUrl: "/textures/python.jpg",
    swatchHex: "#C9B890",
    roughness: 0.65,
    bumpScale: 0.07,
    metalness: 0.15,
    repeat: [3, 3],
  },
  {
    id: "blu-python",
    name: "Blu Python",
    subtitle: "Blau",
    category: "Sonstige",
    textureUrl: "/textures/python.jpg",
    swatchHex: "#2C3A6B",
    roughness: 0.65,
    bumpScale: 0.07,
    metalness: 0.1,
    repeat: [3, 3],
  },
  {
    id: "mesh-bordeaux",
    name: "Bordeaux",
    subtitle: "Bordeaux",
    category: "Sonstige",
    textureUrl: "/textures/mesh.jpg",
    swatchHex: "#541220",
    roughness: 0.85,
    bumpScale: 0.06,
    repeat: [6, 6],
  },
  {
    id: "mesh-blu",
    name: "Blu",
    subtitle: "Blau",
    category: "Sonstige",
    textureUrl: "/textures/mesh.jpg",
    swatchHex: "#20345C",
    roughness: 0.85,
    bumpScale: 0.06,
    repeat: [6, 6],
  },
  {
    id: "mesh-nero",
    name: "Nero",
    subtitle: "Schwarz",
    category: "Sonstige",
    textureUrl: "/textures/mesh.jpg",
    swatchHex: "#16171B",
    roughness: 0.85,
    bumpScale: 0.06,
    repeat: [6, 6],
  },
  {
    id: "teca-blu-glitter",
    name: "Teca Blu Glitter",
    subtitle: "Blau Glitter",
    category: "Sonstige",
    textureUrl: "/textures/performance.jpg",
    swatchHex: "#2A3A78",
    roughness: 0.45,
    bumpScale: 0.05,
    metalness: 0.35,
    repeat: [5, 5],
  },
  {
    id: "teca-rosa",
    name: "Teca Rosa",
    subtitle: "Rosa",
    category: "Sonstige",
    textureUrl: "/textures/performance.jpg",
    swatchHex: "#E8B3B3",
    roughness: 0.5,
    bumpScale: 0.05,
    repeat: [5, 5],
  },
  {
    id: "teca-grigia",
    name: "Teca Grigia",
    subtitle: "Grau",
    category: "Sonstige",
    textureUrl: "/textures/performance.jpg",
    swatchHex: "#8A8D92",
    roughness: 0.5,
    bumpScale: 0.05,
    repeat: [5, 5],
  },
  {
    id: "teca-bianco",
    name: "Teca Bianco",
    subtitle: "Weiß",
    category: "Sonstige",
    textureUrl: "/textures/performance.jpg",
    swatchHex: "#ECE8DF",
    roughness: 0.5,
    bumpScale: 0.05,
    repeat: [5, 5],
  },
  {
    id: "teca-blu",
    name: "Teca Blu",
    subtitle: "Blau",
    category: "Sonstige",
    textureUrl: "/textures/performance.jpg",
    swatchHex: "#20345C",
    roughness: 0.5,
    bumpScale: 0.05,
    repeat: [5, 5],
  },
  {
    id: "teca-nero",
    name: "Teca Nero",
    subtitle: "Schwarz",
    category: "Sonstige",
    textureUrl: "/textures/performance.jpg",
    swatchHex: "#16171B",
    roughness: 0.5,
    bumpScale: 0.05,
    repeat: [5, 5],
  },
  {
    id: "squillo-beige",
    name: "Squillo Beige",
    subtitle: "Beige",
    category: "Sonstige",
    textureUrl: "/textures/softtouch.jpg",
    swatchHex: "#C7B08A",
    roughness: 0.6,
    bumpScale: 0.04,
    repeat: [5, 5],
  },
  {
    id: "squillo-blu",
    name: "Squillo Blu",
    subtitle: "Blau",
    category: "Sonstige",
    textureUrl: "/textures/softtouch.jpg",
    swatchHex: "#20345C",
    roughness: 0.6,
    bumpScale: 0.04,
    repeat: [5, 5],
  },
  {
    id: "nine-grigio",
    name: "Nine Grigio",
    subtitle: "Grau",
    category: "Sonstige",
    textureUrl: "/textures/softtouch.jpg",
    swatchHex: "#7A7A7C",
    roughness: 0.6,
    bumpScale: 0.04,
    repeat: [5, 5],
  },
  {
    id: "nine-nero",
    name: "Nine Nero",
    subtitle: "Schwarz",
    category: "Sonstige",
    textureUrl: "/textures/softtouch.jpg",
    swatchHex: "#16171B",
    roughness: 0.6,
    bumpScale: 0.04,
    repeat: [5, 5],
  },
];

// Dynamic Color Swatches (Derived from Authentic Catalog Swatches)
export const COLOR_SWATCHES: ColorSwatchConfig[] = [
  { id: "fuxia", name: "Fuxia", hex: "#F96BAA" },
  { id: "rosso", name: "Rosso", hex: "#C8202B" },
  { id: "bordeaux", name: "Bordeaux", hex: "#541220" },
  { id: "rosa", name: "Rosa", hex: "#F0C9CF" },
  { id: "beige", name: "Beige", hex: "#FFF9E2" },
  { id: "bianco", name: "Bianco", hex: "#FFFFFF" },
  { id: "marrone", name: "Marrone", hex: "#7A4A2B" },
  { id: "testa-di-moro", name: "Testa di Moro", hex: "#362117" },
  { id: "grigio", name: "Grigio", hex: "#6B6E74" },
  { id: "blu-corallo", name: "Blu Corallo", hex: "#2C5B8F" },
  { id: "blu-classico", name: "Blu Classico", hex: "#15223C" },
  { id: "nero", name: "Nero", hex: "#131417" },
  { id: "gold", name: "Gold", hex: "#E6C35C" },
  { id: "silver", name: "Silver", hex: "#C0C0C0" },
  { id: "marrone-scuro", name: "Marrone Scuro", hex: "#3A2216" },
  { id: "marrone", name: "Marrone", hex: "#8B5A2B" },
  { id: "rosa", name: "Rosa", hex: "#E8B3B3" },
  { id: "mars", name: "Mars", hex: "#C68642" },
  { id: "ebano", name: "Ebano", hex: "#44291B" },
  { id: "petra", name: "Petra", hex: "#B59F7C" },
  { id: "grigio-fumo", name: "Grigio Fumo", hex: "#5E5E62" },
  { id: "belize", name: "Belize", hex: "#93A9BF" },
  { id: "blu-notte", name: "Blu Notte", hex: "#162038" },
  { id: "nero", name: "Nero", hex: "#16171B" },
  { id: "timberland", name: "Timberland", hex: "#C69C52" },
  { id: "blu", name: "Blu", hex: "#22334E" },
  { id: "blu", name: "Blu", hex: "#20345C" },
  { id: "pelle-coccodrillo", name: "Pelle Coccodrillo", hex: "#E0C5B2" },
  { id: "platino-python", name: "Platino Python", hex: "#C9B890" },
  { id: "blu-python", name: "Blu Python", hex: "#2C3A6B" },
  { id: "teca-blu-glitter", name: "Teca Blu Glitter", hex: "#2A3A78" },
  { id: "teca-grigia", name: "Teca Grigia", hex: "#8A8D92" },
  { id: "teca-bianco", name: "Teca Bianco", hex: "#ECE8DF" },
  { id: "squillo-beige", name: "Squillo Beige", hex: "#C7B08A" },
  { id: "nine-grigio", name: "Nine Grigio", hex: "#7A7A7C" },
];

// Backwards-compatible aliases
export const LEATHER_SWATCHES = LEATHER_TYPES;
export const COLOR_REGISTRY = COLOR_SWATCHES;

export type LeatherSwatch = LeatherTypeConfig;

export interface CustomizerPartState {
  materialId: string;
  colorHex: string;
  leatherSwatchId?: string | null;
}

export interface MaterialOption {
  id: string;
  name: string;
  type: "smooth" | "croc" | "suede" | "perforated" | "mesh";
  previewCss: string;
  roughness: number;
  metalness: number;
  normalScale: number;
  repeat: [number, number];
}

export interface ColorOption {
  id: string;
  name: string;
  hex: string;
}

export interface ShoePartConfig {
  id: string;
  name: string;
  meshNames: string[]; // Names matching Three.js child meshes in .glb
  defaultMaterialId: string;
  defaultColorHex: string;
  allowedMaterials: string[]; // IDs referencing MATERIAL_REGISTRY
  allowedColors: string[]; // Hex codes referencing COLOR_REGISTRY
}

export interface ShoeCatalogItem {
  id: string;
  name: string;
  modelUrl: string; // URL to .glb file in /models/...
  initialCameraPosition: [number, number, number];
  parts: ShoePartConfig[];
}

// Automatically mirror MATERIAL_REGISTRY from LEATHER_TYPES to support 100+ items seamlessly
export const MATERIAL_REGISTRY: Record<string, MaterialOption> = Object.fromEntries(
  LEATHER_TYPES.map((l) => [
    l.id,
    {
      id: l.id,
      name: l.name,
      type: "suede" as const,
      previewCss: l.textureUrl ? `url(${l.textureUrl})` : (l.swatchHex || "#C69C52"),
      roughness: l.roughness,
      metalness: l.metalness ?? 0.0,
      normalScale: 1.0,
      repeat: l.repeat || [4, 4],
    },
  ])
);

// Helper array containing all active leather material IDs
export const ALL_LEATHER_IDS = LEATHER_TYPES.map((l) => l.id);

// =========================================================================
// 1. Master Shoe Part Registry (UI Display Metadata & Conceptual Part Catalog)
// =========================================================================
export interface MasterPartDefinition {
  id: string;
  name: string;
  meshNames?: string[]; // Generic fallback mesh patterns
  defaultMaterialId?: string;
  defaultColorHex?: string;
}

export const MASTER_PART_REGISTRY: Record<string, MasterPartDefinition> = {
  vamp: {
    id: "vamp",
    name: "VAMP / FRONT",
    meshNames: ["vamp", "front", "mesh_vamp", "mesh_front"],
  },
  front: {
    id: "vamp",
    name: "VAMP / FRONT",
    meshNames: ["vamp", "front", "mesh_vamp", "mesh_front"],
  },
  toeCap: {
    id: "toeCap",
    name: "TOE CAP",
    meshNames: ["toecap", "toe", "toe_cap", "mesh_toe"],
  },
  toe: {
    id: "toeCap",
    name: "TOE CAP",
    meshNames: ["toecap", "toe", "toe_cap", "mesh_toe"],
  },
  collar: {
    id: "collar",
    name: "COLLAR",
    meshNames: ["collar", "mesh_collar", "Collar"],
  },
  quarter: {
    id: "quarter",
    name: "QUARTER",
    meshNames: ["quarter", "mesh_quarter", "Quarter"],
  },
  quarterOverlays: {
    id: "quarterOverlays",
    name: "QUARTER OVERLAYS",
    meshNames: [
      "overlay",
      "stripe",
      "center_stripe",
      "quarter_overlay",
      "quarteroverlay",
      "quarteroverlays",
    ],
  },
  quarter_overlay: {
    id: "quarterOverlays",
    name: "QUARTER OVERLAYS",
    meshNames: [
      "overlay",
      "stripe",
      "center_stripe",
      "quarter_overlay",
      "quarteroverlay",
      "quarteroverlays",
    ],
  },
  overlay: {
    id: "overlay",
    name: "OVERLAY",
    meshNames: ["overlay", "mesh_overlay", "Overlay"],
  },
  quarterOverlay: {
    id: "quarterOverlay",
    name: "QUARTER OVERLAY",
    meshNames: ["quarterOverlay", "quarter_overlay", "quarteroverlay"],
  },
  quarterPanel: {
    id: "quarterPanel",
    name: "QUARTER PANEL",
    meshNames: ["quarterPanel", "quarter_panel", "quarterpanel"],
  },
  foxing: {
    id: "foxing",
    name: "FOXING",
    meshNames: ["foxing", "mesh_foxing", "heel", "Foxing"],
  },
  laces: {
    id: "laces",
    name: "LACES",
    meshNames: ["laces", "shoelace", "mesh_laces", "Shoelace"],
  },
  shoelace: {
    id: "laces",
    name: "LACES",
    meshNames: ["laces", "shoelace", "mesh_laces", "Shoelace"],
  },
  sole: {
    id: "sole",
    name: "SOLE",
    meshNames: ["sole", "mesh_sole", "outsole", "midsole", "Sole"],
  },
  tongue: {
    id: "tongue",
    name: "TONGUE",
    meshNames: ["tongue", "mesh_tongue", "Tongue"],
  },
  eyestays: {
    id: "eyestays",
    name: "EYESTAYS",
    meshNames: ["eyestay", "mesh_eyestay", "eyestays", "Eyestay"],
  },
  eyestay: {
    id: "eyestays",
    name: "EYESTAYS",
    meshNames: ["eyestay", "mesh_eyestay", "eyestays", "Eyestay"],
  },
  heelTab: {
    id: "heelTab",
    name: "HEEL TAB",
    meshNames: ["heeltab", "heel_tab", "heel", "heelTab"],
  },
  heelCounter: {
    id: "heelCounter",
    name: "HEEL COUNTER",
    meshNames: ["heel_counter", "heelcounter"],
  },
  quarterFront: {
    id: "quarterFront",
    name: "QUARTER FRONT",
    meshNames: ["quarter_front"],
  },
  quarterMid: {
    id: "quarterMid",
    name: "QUARTER MIDDLE",
    meshNames: ["quarter_mid"],
  },
  quarterRear: {
    id: "quarterRear",
    name: "QUARTER BACK",
    meshNames: ["quarter_rear"],
  },
  eyelets: {
    id: "eyelets",
    name: "EYELETS",
    meshNames: ["eyelets", "eyelet"],
  },
  lining: {
    id: "lining",
    name: "LINING",
    meshNames: ["lining"],
  },
  insole: {
    id: "insole",
    name: "INSOLE",
    meshNames: ["insole"],
  },
  eyestayGuard: {
    id: "eyestayGuard",
    name: "EYESTAYS & TOE GUARD",
    meshNames: ["eyestay_guard"],
  },
  zipper: {
    id: "zipper",
    name: "ZIPPERS",
    meshNames: ["zipper", "zip"],
  },
  midsole: {
    id: "midsole",
    name: "MIDSOLE",
    meshNames: ["midsole"],
  },
  outsole: {
    id: "outsole",
    name: "OUTSOLE",
    meshNames: ["outsole"],
  },
  straps: {
    id: "straps",
    name: "STRAPS",
    meshNames: ["strap"],
  },
  strapLoops: {
    id: "strapLoops",
    name: "STRAP LOOPS",
    meshNames: ["loop"],
  },
  sideStripes: {
    id: "sideStripes",
    name: "SIDE STRIPES",
    meshNames: ["stripe"],
  },
  welt: {
    id: "welt",
    name: "WELT",
    meshNames: ["welt"],
  },
  soleStripe: {
    id: "soleStripe",
    name: "SOLE STRIPE",
    meshNames: ["sole_stripe"],
  },
};

// =========================================================================
// 2. Dynamic Model Mesh Registry (Specific Mesh Names per Model's .glb)
// =========================================================================
/**
 * Stores the EXACT Three.js child mesh names for each specific 3D shoe model.
 * Each model maps logical part IDs (e.g. 'vamp', 'sole', 'laces') to the
 * actual mesh nodes present in that specific .glb file.
 */
export const SHOE_MODEL_MESHES: Record<string, Record<string, string[]>> = {
  // PALERMO (/models/PALERMO.glb)
  palermo: {
    vamp: ["vamp_2", "vamp_4", "vamp_6"],
    toeCap: ["toe_cap"],
    collar: ["collar_1", "collar_2"],
    foxing: ["foxing"],
    quarter: ["quarter_1", "quarter_2"],
    quarterOverlays: ["quarterOverlays"],
    laces: [
      "laces_1",
      "laces_2",
      "laces_3",
      "laces_4",
      "laces_5",
      "laces_6",
      "laces_7",
    ],
    midsole: ["tripo_part_new_1"],
    outsole: ["tripo_part_0"]
  },

  // SIENA (/models/2.glb) - 19 isolated mesh nodes
  siena: {
    vamp: ["vamp"],
    toeCap: ["toeCap"],
    laces: ["laces"],
    quarter: ["quarter_1", "quarter_2", "quarter_3"],
    quarterOverlays: ["quarterOverlays_1", "quarterOverlays_2"],
    collar: ["collar"],
    mudguard: ["mudguard"],
  },

  // MILANO (/models/3.glb)
  milano: {
    foxing: ["shoe_node_c8e1baca-226b-46be-9c2f-45fe1cc65a00"],
    quarter: ["shoe_part_4", "shoe_part_9", "shoe_part_15", "shoe_part_16", "shoe_part_17"],
    collar: ["shoe_part_6", "shoe_part_3"],
    quarterOverlays: ["shoe_part_10"],
    saddle: ["shoe_part_new_0"],
    toeCap: ["shoe_part_11"],
    toeBox: ["shoe_part_14"],
    laces: ["shoe_part_1"],
    upper_sole: ["tripo_part_0"],
    outsole: ["tripo_part_new_1"]
  },

  // VERONA (/models/4.1.glb)
  verona: {
    shoeEyestay: ["shoe_part_13"],
    toeCap: ["shoe_part_8"],
    backStay: ["shoe_part_15"],
    quarter: ["shoe_part_6", "shoe_part_14"],
    quarterOverlays: ["shoe_part_new_0", "shoe_part_new_1"],
    tongue: ["shoe_part_9"],
    laces: ["shoe_part_3"],
    heelCounter: ["shoe_part_5"]
  },
  aqua: {
    vamp: ["shoe_part_new_2"],
    overlay: ["shoe_part_9"],
    quarter: ["shoe_part_0", "shoe_part_new_0", "shoe_part_15"],
    quarterOverlay: ["shoe_part_new_3"],
    quarterPanel: ["shoe_part_new_1", "shoe_part_12"],
    collar: ["shoe_part_new_4"],
    laces: ["shoe_part_6"],
  },
  // CLASSIC SNEAKER (/models/8.glb) – one mesh per part, inner + outer side of each panel
  classic_sneaker: {
    vamp: ["Sneaker_Vamp_Toe"],
    quarterFront: ["Sneaker_Quarter_Front_Outer", "Sneaker_Quarter_Front_Inner"],
    quarterMid: ["Sneaker_Quarter_Mid_Outer", "Sneaker_Quarter_Mid_Inner"],
    quarterRear: ["Sneaker_Quarter_Rear_Outer", "Sneaker_Quarter_Rear_Inner"],
    eyestays: ["Sneaker_Eyestay_Outer", "Sneaker_Eyestay_Inner"],
    tongue: ["Sneaker_Tongue"],
    collar: ["Sneaker_Collar"],
    heelCounter: ["Sneaker_Heel_Counter"],
    heelTab: ["Sneaker_Heel_Tab"],
    laces: ["Sneaker_Laces"],
    eyelets: ["Sneaker_Eyelets"],
    lining: ["Sneaker_Lining"],
    insole: ["Sneaker_Insole"],
    sole: ["Sneaker_Sole"],
  },
  // SIDE-ZIP HIGH-TOP SNEAKER (/models/7.glb) – 26 mesh nodes
  side_zip_high_top_sneaker: {
    toeCap: ["tripo_part_9"], // toe box
    eyestayGuard: ["tripo_part_2"], // lace stay + guard around the toe
    tongue: ["tripo_part_13"],
    quarter: ["tripo_part_0"], // side panels + collar
    quarterOverlay: ["tripo_part_new_0", "tripo_part_new_1"], // low side strips
    heelCounter: ["tripo_part_6"],
    zipper: ["tripo_part_4", "tripo_part_8"], // lateral + medial zip
    laces: ["tripo_part_10"],
    eyelets: [
      "tripo_part_16", "tripo_part_17", "tripo_part_18", "tripo_part_19", "tripo_part_21",
      "tripo_part_22", "tripo_part_23", "tripo_part_24", "tripo_part_25", "tripo_part_26",
      "tripo_part_27", "tripo_part_28", "tripo_part_29", "tripo_part_30",
    ],
    midsole: ["tripo_part_5"],
    outsole: ["tripo_part_1"],
  },
  // ORTHOPEDIC HIGH-TOP (/models/9.glb) – Meshy model sliced in Blender into 24 meshes
  orthopedic_high_top: {
    toeCap: ["Ortho_Toe_Cap"],
    vamp: ["Ortho_Vamp_Band"],
    quarter: ["Ortho_Upper"],
    heelCounter: ["Ortho_Heel_Panel"],
    collar: ["Ortho_Collar"],
    tongue: ["Ortho_Tongue"],
    straps: ["Ortho_Strap_1", "Ortho_Strap_2", "Ortho_Strap_3", "Ortho_Strap_4"],
    strapLoops: ["Ortho_Loop_1", "Ortho_Loop_2", "Ortho_Loop_3", "Ortho_Loop_4"],
    sideStripes: ["Ortho_Stripe_Lat_1", "Ortho_Stripe_Lat_2", "Ortho_Stripe_Med_1", "Ortho_Stripe_Med_2"],
    lining: ["Ortho_Lining"],
    insole: ["Ortho_Insole"],
    welt: ["Ortho_Welt"],
    midsole: ["Ortho_Midsole"],
    soleStripe: ["Ortho_Sole_Stripe"],
    outsole: ["Ortho_Outsole"],
  },
};

// Aliases for shoe catalog IDs
SHOE_MODEL_MESHES["shoe-2"] = SHOE_MODEL_MESHES.siena;
SHOE_MODEL_MESHES["shoe-3"] = SHOE_MODEL_MESHES.milano;
SHOE_MODEL_MESHES["shoe-4"] = SHOE_MODEL_MESHES.verona;
SHOE_MODEL_MESHES["shoe-5"] = SHOE_MODEL_MESHES.aqua;
SHOE_MODEL_MESHES["shoe-7"] = SHOE_MODEL_MESHES.side_zip_high_top_sneaker;
SHOE_MODEL_MESHES["7"] = SHOE_MODEL_MESHES.side_zip_high_top_sneaker;
SHOE_MODEL_MESHES["sneaker7"] = SHOE_MODEL_MESHES.side_zip_high_top_sneaker;
SHOE_MODEL_MESHES["side-zip-high-top-sneaker"] = SHOE_MODEL_MESHES.side_zip_high_top_sneaker;
SHOE_MODEL_MESHES["shoe-8"] = SHOE_MODEL_MESHES.classic_sneaker;
SHOE_MODEL_MESHES["shoe-9"] = SHOE_MODEL_MESHES.orthopedic_high_top;

// =========================================================================
// 3. Model Configuration Schema (Active Editable Parts per Model)
// =========================================================================
export const shoeConfigs: Record<string, string[]> = {
  palermo: [
    "vamp",
    "toeCap",
    "collar",
    "foxing",
    "quarter",
    "quarterOverlays",
    "laces",
    "eyestays",
    "heelTab",
    "midsole",
    "outsole"
  ],
  milano: ["quarter", "collar", "quarterOverlays", "quarterOverlays", "saddle", "toeCap", "toeBox", "laces", "upper_sole", "outsole"],
  siena: ["vamp", "toeCap", "laces", "quarter", "quarterOverlays", "collar", "mudguard"],
  verona: ["shoeEyestay", "toeCap", "backStay", "quarter", "quarterOverlays", "tongue", "laces", "heelCounter"],
  aqua: ["vamp", "overlay", "quarter", "quarterOverlay", "quarterPanel", "collar", "laces"],
  classic_sneaker: [
    "vamp",
    "quarterFront",
    "quarterMid",
    "quarterRear",
    "eyestays",
    "tongue",
    "collar",
    "heelCounter",
    "heelTab",
    "laces",
    "eyelets",
    "lining",
    "insole",
    "sole",
  ],
  side_zip_high_top_sneaker: [
    "toeCap",
    "eyestayGuard",
    "tongue",
    "quarter",
    "quarterOverlay",
    "heelCounter",
    "zipper",
    "laces",
    "eyelets",
    "midsole",
    "outsole",
  ],
  orthopedic_high_top: [
    "toeCap",
    "vamp",
    "quarter",
    "heelCounter",
    "collar",
    "tongue",
    "straps",
    "strapLoops",
    "sideStripes",
    "lining",
    "insole",
    "welt",
    "midsole",
    "soleStripe",
    "outsole",
  ],
};

// Aliases for product catalog IDs
shoeConfigs["shoe-2"] = shoeConfigs.siena;
shoeConfigs["shoe-3"] = shoeConfigs.milano;
shoeConfigs["shoe-4"] = shoeConfigs.verona;
shoeConfigs["shoe-5"] = shoeConfigs.aqua;
shoeConfigs["shoe-7"] = shoeConfigs.side_zip_high_top_sneaker;
shoeConfigs["shoe-8"] = shoeConfigs.classic_sneaker;
shoeConfigs["shoe-9"] = shoeConfigs.orthopedic_high_top;

/**
 * Returns the dynamic list of editable parts strictly configured for the given model ID,
 * resolving the exact mesh names mapped specifically to this model's .glb file.
 */
export function getModelParts(modelId: string): ShoePartConfig[] {
  const normKey = (modelId || "palermo").toLowerCase().trim();
  const partIds = shoeConfigs[normKey] || shoeConfigs.palermo;
  const modelMeshMap = SHOE_MODEL_MESHES[normKey] || SHOE_MODEL_MESHES.palermo || {};

  const seen = new Set<string>();
  const parts: ShoePartConfig[] = [];

  for (const key of partIds) {
    const meta = MASTER_PART_REGISTRY[key] || {
      id: key,
      name: key.toUpperCase(),
      meshNames: [key],
    };

    if (!seen.has(meta.id)) {
      seen.add(meta.id);

      // Model-specific mesh resolution:
      // 1. Look up exact mesh names in SHOE_MODEL_MESHES for this model by key or canonical ID
      // 2. Fall back to generic meshNames from MASTER_PART_REGISTRY
      const resolvedMeshNames =
        modelMeshMap[key] ||
        modelMeshMap[meta.id] ||
        meta.meshNames ||
        [meta.id];

      parts.push({
        id: meta.id,
        name: meta.name,
        meshNames: resolvedMeshNames,
        defaultMaterialId: "rosso",
        defaultColorHex: "model",
        allowedMaterials: ALL_LEATHER_IDS,
        allowedColors: COLOR_SWATCHES.map((c) => c.hex),
      });
    }
  }

  return parts;
}

// PALERMO Shoe Model Entry (Active Default)
export const PALERMO_SHOE: ShoeCatalogItem = {
  id: "palermo",
  name: "PALERMO",
  modelUrl: "/models/PALERMO.glb",
  initialCameraPosition: [2.4, 1.2, 2.8],
  parts: getModelParts("palermo"),
};

// Specific Shoe Model Configurations
export const SIENA_SHOE: ShoeCatalogItem = {
  id: "shoe-2",
  name: "SIENA",
  modelUrl: "/models/2.glb",
  initialCameraPosition: [2.4, 1.2, 2.8],
  parts: getModelParts("siena"),
};

export const MILANO_SHOE: ShoeCatalogItem = {
  id: "shoe-3",
  name: "MILANO",
  modelUrl: "/models/3.glb",
  initialCameraPosition: [2.4, 1.2, 2.8],
  parts: getModelParts("milano"),
};

export const VERONA_SHOE: ShoeCatalogItem = {
  id: "shoe-4",
  name: "VERONA",
  modelUrl: "/models/4.2.glb",
  initialCameraPosition: [2.4, 1.2, 2.8],
  parts: getModelParts("verona"),
};
export const AQUA_SHOE: ShoeCatalogItem = {
  id: "shoe-5",
  name: "AQUA",
  modelUrl: "/models/5.glb",
  initialCameraPosition: [2.4, 1.2, 2.8],
  parts: getModelParts("aqua"),
};

export const GARMISCH: ShoeCatalogItem = {
  id: "shoe-6",
  name: "GARMISCH",
  modelUrl: "/models/6.glb",
  initialCameraPosition: [2.4, 1.2, 2.8],
  parts: getModelParts("garmishch")
}
export const SNEAKER7: ShoeCatalogItem = {
  id: "shoe-7",
  name: "SIDE-ZIP HIGH-TOP SNEAKER",
  modelUrl: "/models/7.glb",
  initialCameraPosition: [2.4, 1.2, 2.8],
  parts: getModelParts("shoe-7"),
};

export const CLASSIC_SNEAKER: ShoeCatalogItem = {
  id: "shoe-8",
  name: "CLASSIC SNEAKER",
  modelUrl: "/models/8.glb?v=2",
  initialCameraPosition: [2.4, 1.2, 2.8],
  parts: getModelParts("shoe-8"),
};

export const ORTHOPEDIC_HIGH_TOP: ShoeCatalogItem = {
  id: "shoe-9",
  name: "ORTHOPEDIC HIGH-TOP",
  modelUrl: "/models/9.glb",
  initialCameraPosition: [2.4, 1.2, 2.8],
  parts: getModelParts("shoe-9"),
};

// PALERMO is the active default model
export const DEFAULT_SHOE: ShoeCatalogItem = PALERMO_SHOE;

export const SHOE_CATALOG: ShoeCatalogItem[] = [
  PALERMO_SHOE,
  SIENA_SHOE,
  MILANO_SHOE,
  VERONA_SHOE,
  AQUA_SHOE,
  GARMISCH,
  SNEAKER7,
  CLASSIC_SNEAKER,
  ORTHOPEDIC_HIGH_TOP,
];

export function getShoeConfigById(id: string): ShoeCatalogItem {
  const normId = (id || "palermo").toLowerCase().trim();
  const found =
    SHOE_CATALOG.find((s) => s.id.toLowerCase() === normId) ||
    SHOE_CATALOG.find((s) => s.id.toLowerCase() === `shoe-${normId}`) ||
    SHOE_CATALOG.find((s) => s.name.toLowerCase() === normId) ||
    SHOE_CATALOG.find(
      (s) =>
        s.name.toLowerCase().replace(/[\s-_]+/g, "") ===
        normId.replace(/[\s-_]+/g, "")
    ) ||
    PALERMO_SHOE;

  // Ensure parts are dynamically resolved strictly for this model
  return {
    ...found,
    parts: getModelParts(found.id),
  };
}
