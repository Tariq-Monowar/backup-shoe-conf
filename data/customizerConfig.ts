export interface LeatherTypeConfig {
  id: string;
  name: string;
  category?: string;
  textureUrl: string;
  swatchHex?: string;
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

// Scalable Material Configuration (Exact 50 Leathers from Catalog HTML)
export const LEATHER_TYPES: LeatherTypeConfig[] = [
  {
    id: "other-mesh-brown-mesh-brown",
    name: "Other – Mesh Brown (Mesh Brown)",
    category: "Mesh",
    textureUrl: "/textures/mesh_braun.png",
    swatchHex: "#FFFFFF",
    roughness: 0.85,
    bumpScale: 0.05,
    repeat: [2, 2],
  },
  {
    id: "other-pelle-coccodrillo-crocodile-leather",
    name: "Other – Pelle Coccodrillo (crocodile leather)",
    category: "Crocodile",
    textureUrl: "/textures/pelle-coccodrillo.png",
    swatchHex: "#E0C5B2",
    roughness: 0.7,
    bumpScale: 0.08,
    repeat: [2, 2],
  },
  {
    id: "other-platino-python-platinum",
    name: "Other – Platino Python (Platinum)",
    category: "Python",
    textureUrl: "/textures/python.jpg",
    swatchHex: "#C9B890",
    roughness: 0.72,
    bumpScale: 0.07,
    metalness: 0.1,
    repeat: [2, 2],
  },
  {
    id: "other-blue-python-blue",
    name: "Other – Blue Python (Blue)",
    category: "Python",
    textureUrl: "/textures/python.jpg",
    swatchHex: "#2C3A6B",
    roughness: 0.72,
    bumpScale: 0.07,
    metalness: 0.1,
    repeat: [2, 2],
  },
  {
    id: "other-bordeaux-bordeaux",
    name: "Other – Bordeaux (Bordeaux)",
    category: "Mesh",
    textureUrl: "/textures/mesh.jpg",
    swatchHex: "#5A1422",
    roughness: 0.85,
    bumpScale: 0.05,
    repeat: [2, 2],
  },
  {
    id: "other-blue",
    name: "Other – Blue",
    category: "Mesh",
    textureUrl: "/textures/mesh.jpg",
    swatchHex: "#1F2F55",
    roughness: 0.85,
    bumpScale: 0.05,
    repeat: [2, 2],
  },
  {
    id: "other-nero-black",
    name: "Other – Nero (Black)",
    category: "Mesh",
    textureUrl: "/textures/mesh.jpg",
    swatchHex: "#1A1B1F",
    roughness: 0.85,
    bumpScale: 0.05,
    repeat: [2, 2],
  },
  {
    id: "other-teca-blu-glitter-blue-glitter",
    name: "Other – Teca Blu Glitter (Blue Glitter)",
    category: "Performance",
    textureUrl: "/textures/performance.jpg",
    swatchHex: "#2A3A78",
    roughness: 0.45,
    bumpScale: 0.05,
    metalness: 0.35,
    repeat: [6, 6],
  },
  {
    id: "other-teca-rosa-pink",
    name: "Other – Teca Rosa (Pink)",
    category: "Performance",
    textureUrl: "/textures/performance.jpg",
    swatchHex: "#E8B3B3",
    roughness: 0.45,
    bumpScale: 0.05,
    repeat: [6, 6],
  },
  {
    id: "other-teca-grigia-grey",
    name: "Other – Teca Grigia (Grey)",
    category: "Performance",
    textureUrl: "/textures/performance.jpg",
    swatchHex: "#8A8D92",
    roughness: 0.45,
    bumpScale: 0.05,
    repeat: [6, 6],
  },
  {
    id: "other-teca-bianco-white",
    name: "Other – Teca Bianco (White)",
    category: "Performance",
    textureUrl: "/textures/performance.jpg",
    swatchHex: "#ECE8DF",
    roughness: 0.45,
    bumpScale: 0.05,
    repeat: [6, 6],
  },
  {
    id: "other-teca-blu-blue",
    name: "Other – Teca Blu (Blue)",
    category: "Performance",
    textureUrl: "/textures/performance.jpg",
    swatchHex: "#1F2F55",
    roughness: 0.45,
    bumpScale: 0.05,
    repeat: [6, 6],
  },
  {
    id: "other-teca-nero-black",
    name: "Other – Teca Nero (Black)",
    category: "Performance",
    textureUrl: "/textures/performance.jpg",
    swatchHex: "#1A1B1F",
    roughness: 0.45,
    bumpScale: 0.05,
    repeat: [6, 6],
  },
  {
    id: "other-squillo-beige-beige",
    name: "Other – Squillo Beige (Beige)",
    category: "Softtouch",
    textureUrl: "/textures/softtouch.jpg",
    swatchHex: "#C7B08A",
    roughness: 0.6,
    bumpScale: 0.04,
    repeat: [6, 6],
  },
  {
    id: "other-squillo-blu-blue",
    name: "Other – Squillo Blu (Blue)",
    category: "Softtouch",
    textureUrl: "/textures/softtouch.jpg",
    swatchHex: "#1F2F55",
    roughness: 0.6,
    bumpScale: 0.04,
    repeat: [6, 6],
  },
  {
    id: "other-nine-grigio-grey",
    name: "Other – Nine Grigio (Grey)",
    category: "Softtouch",
    textureUrl: "/textures/softtouch.jpg",
    swatchHex: "#7A7A7C",
    roughness: 0.6,
    bumpScale: 0.04,
    repeat: [6, 6],
  },
  {
    id: "other-nine-nero-black",
    name: "Other – Nine Nero (Black)",
    category: "Softtouch",
    textureUrl: "/textures/softtouch.jpg",
    swatchHex: "#1A1B1F",
    roughness: 0.6,
    bumpScale: 0.04,
    repeat: [6, 6],
  },
  {
    id: "deerskin-testa-di-moro-dark-brown",
    name: "Deerskin – Testa di Moro (Dark Brown)",
    category: "Deerskin",
    textureUrl: "/textures/hirschleder.jpg",
    swatchHex: "#3B251A",
    roughness: 0.75,
    bumpScale: 0.06,
    repeat: [6, 6],
  },
  {
    id: "deerskin-blue",
    name: "Deerskin – Blue",
    category: "Deerskin",
    textureUrl: "/textures/hirschleder.jpg",
    swatchHex: "#1F2F55",
    roughness: 0.75,
    bumpScale: 0.06,
    repeat: [6, 6],
  },
  {
    id: "deerskin-nero-black",
    name: "Deerskin – Nero (Black)",
    category: "Deerskin",
    textureUrl: "/textures/hirschleder.jpg",
    swatchHex: "#1A1B1F",
    roughness: 0.75,
    bumpScale: 0.06,
    repeat: [6, 6],
  },
  {
    id: "nubuck-leather-marrone-brown",
    name: "Nubuck leather – Marrone (Brown)",
    category: "Nubuck Leather",
    textureUrl: "/textures/nubuk.jpg",
    swatchHex: "#7A4A2B",
    roughness: 0.88,
    bumpScale: 0.05,
    repeat: [6, 6],
  },
  {
    id: "nubuck-leather-testa-di-moro-dark-brown",
    name: "Nubuck leather – Testa di Moro (Dark brown)",
    category: "Nubuck Leather",
    textureUrl: "/textures/nubuk.jpg",
    swatchHex: "#3B251A",
    roughness: 0.88,
    bumpScale: 0.05,
    repeat: [6, 6],
  },
  {
    id: "nubuck-leather-grigio-fumo-smoke-grey",
    name: "Nubuck leather – Grigio Fumo (smoke grey)",
    category: "Nubuck Leather",
    textureUrl: "/textures/nubuk.jpg",
    swatchHex: "#5E5E62",
    roughness: 0.88,
    bumpScale: 0.05,
    repeat: [6, 6],
  },
  {
    id: "nubuck-leather-nero-black",
    name: "Nubuck leather – Nero (Black)",
    category: "Nubuck Leather",
    textureUrl: "/textures/nubuk.jpg",
    swatchHex: "#1A1B1F",
    roughness: 0.88,
    bumpScale: 0.05,
    repeat: [6, 6],
  },
  {
    id: "soft-velor-leather-pink-rosé",
    name: "Soft velor leather – pink (rosé)",
    category: "Soft Velour",
    textureUrl: "/textures/softvelour.jpg",
    swatchHex: "#E8B3B3",
    roughness: 0.9,
    bumpScale: 0.05,
    repeat: [6, 6],
  },
  {
    id: "soft-velor-leather-fuxia-pink",
    name: "Soft velor leather – Fuxia (pink)",
    category: "Soft Velour",
    textureUrl: "/textures/softvelour.jpg",
    swatchHex: "#F96BAA",
    roughness: 0.9,
    bumpScale: 0.05,
    repeat: [6, 6],
  },
  {
    id: "rosso",
    name: "Soft velor leather – Rosso (red)",
    category: "Soft Velour",
    textureUrl: "/textures/softvelour.jpg",
    swatchHex: "#C8202B",
    roughness: 0.9,
    bumpScale: 0.05,
    repeat: [6, 6],
  },
  {
    id: "soft-velor-leather-mars-anthracite",
    name: "Soft velor leather – Mars (anthracite)",
    category: "Soft Velour",
    textureUrl: "/textures/softvelour.jpg",
    swatchHex: "#C68642",
    roughness: 0.9,
    bumpScale: 0.05,
    repeat: [6, 6],
  },
  {
    id: "soft-velour-leather-ebano-ebony-brown",
    name: "Soft velour leather – Ebano (ebony brown)",
    category: "Soft Velour",
    textureUrl: "/textures/softvelour.jpg",
    swatchHex: "#5A3A26",
    roughness: 0.9,
    bumpScale: 0.05,
    repeat: [6, 6],
  },
  {
    id: "soft-velour-leather-testa-di-moro-dark-brown",
    name: "Soft velour leather – Testa di Moro (dark brown)",
    category: "Soft Velour",
    textureUrl: "/textures/softvelour.jpg",
    swatchHex: "#3B251A",
    roughness: 0.9,
    bumpScale: 0.05,
    repeat: [6, 6],
  },
  {
    id: "soft-velor-leather-petra-sand-beige",
    name: "Soft velor leather – Petra (sand beige)",
    category: "Soft Velour",
    textureUrl: "/textures/softvelour.jpg",
    swatchHex: "#B59F7C",
    roughness: 0.9,
    bumpScale: 0.05,
    repeat: [6, 6],
  },
  {
    id: "soft-velour-leather-grigio-fumo-smoke-grey",
    name: "Soft velour leather – Grigio Fumo (smoke grey)",
    category: "Soft Velour",
    textureUrl: "/textures/softvelour.jpg",
    swatchHex: "#5E5E62",
    roughness: 0.9,
    bumpScale: 0.05,
    repeat: [6, 6],
  },
  {
    id: "soft-velor-leather-belize-belize",
    name: "Soft velor leather – Belize (Belize)",
    category: "Soft Velour",
    textureUrl: "/textures/softvelour.jpg",
    swatchHex: "#93A9BF",
    roughness: 0.9,
    bumpScale: 0.05,
    repeat: [6, 6],
  },
  {
    id: "soft-velour-leather-blu-notte-night-blue",
    name: "Soft velour leather – Blu Notte (Night Blue)",
    category: "Soft Velour",
    textureUrl: "/textures/softvelour.jpg",
    swatchHex: "#1A2240",
    roughness: 0.9,
    bumpScale: 0.05,
    repeat: [6, 6],
  },
  {
    id: "soft-velour-leather-nero-black",
    name: "Soft velour leather – Nero (Black)",
    category: "Soft Velour",
    textureUrl: "/textures/softvelour.jpg",
    swatchHex: "#1A1B1F",
    roughness: 0.9,
    bumpScale: 0.05,
    repeat: [6, 6],
  },
  {
    id: "nappa-soft-smooth-leather-bianco-white",
    name: "Nappa (Soft smooth leather) – Bianco (White)",
    category: "Nappa",
    textureUrl: "/textures/nappa.jpg",
    swatchHex: "#FFFFFF",
    roughness: 0.55,
    bumpScale: 0.04,
    repeat: [6, 6],
  },
  {
    id: "nappa-soft-smooth-leather-blu-blue",
    name: "Nappa (Soft smooth leather) – Blu (Blue)",
    category: "Nappa",
    textureUrl: "/textures/nappa.jpg",
    swatchHex: "#1C2A48",
    roughness: 0.55,
    bumpScale: 0.04,
    repeat: [6, 6],
  },
  {
    id: "nappa-soft-smooth-leather-nero-black",
    name: "Nappa (Soft smooth leather) – Nero (Black)",
    category: "Nappa",
    textureUrl: "/textures/nappa.jpg",
    swatchHex: "#15161A",
    roughness: 0.55,
    bumpScale: 0.04,
    repeat: [6, 6],
  },
  {
    id: "calfskin-vitello-fuxia-pink",
    name: "Calfskin Vitello – Fuxia (Pink)",
    category: "Calfskin Vitello",
    textureUrl: "/textures/kalbleder-vitello.jpg",
    swatchHex: "#F96BAA",
    roughness: 0.65,
    bumpScale: 0.05,
    repeat: [6, 6],
  },
  {
    id: "calfskin-vitello-rosso-red",
    name: "Calfskin Vitello – Rosso (Red)",
    category: "Calfskin Vitello",
    textureUrl: "/textures/kalbleder-vitello.jpg",
    swatchHex: "#C8202B",
    roughness: 0.65,
    bumpScale: 0.05,
    repeat: [6, 6],
  },
  {
    id: "calfskin-vitello-bordeaux-bordeaux",
    name: "Calfskin Vitello – Bordeaux (Bordeaux)",
    category: "Calfskin Vitello",
    textureUrl: "/textures/kalbleder-vitello.jpg",
    swatchHex: "#5A1422",
    roughness: 0.65,
    bumpScale: 0.05,
    repeat: [6, 6],
  },
  {
    id: "calfskin-vitello-pink-light-pink",
    name: "Calfskin Vitello – Pink (Light Pink)",
    category: "Calfskin Vitello",
    textureUrl: "/textures/kalbleder-vitello.jpg",
    swatchHex: "#F0C9CF",
    roughness: 0.65,
    bumpScale: 0.05,
    repeat: [6, 6],
  },
  {
    id: "calfskin-vitello-beige-beige",
    name: "Calfskin Vitello – Beige (Beige)",
    category: "Calfskin Vitello",
    textureUrl: "/textures/kalbleder-vitello.jpg",
    swatchHex: "#FFF9E2",
    roughness: 0.65,
    bumpScale: 0.05,
    repeat: [6, 6],
  },
  {
    id: "calfskin-vitello-bianco-white",
    name: "Calfskin Vitello – Bianco (White)",
    category: "Calfskin Vitello",
    textureUrl: "/textures/kalbleder-vitello.jpg",
    swatchHex: "#FFFFFF",
    roughness: 0.65,
    bumpScale: 0.05,
    repeat: [6, 6],
  },
  {
    id: "calfskin-vitello-marrone-brown",
    name: "Calfskin Vitello – Marrone (Brown)",
    category: "Calfskin Vitello",
    textureUrl: "/textures/kalbleder-vitello.jpg",
    swatchHex: "#7A4A2B",
    roughness: 0.65,
    bumpScale: 0.05,
    repeat: [6, 6],
  },
  {
    id: "calfskin-vitello-testa-di-moro-dark-brown",
    name: "Calfskin Vitello – Testa di Moro (dark brown)",
    category: "Calfskin Vitello",
    textureUrl: "/textures/kalbleder-vitello.jpg",
    swatchHex: "#3B251A",
    roughness: 0.65,
    bumpScale: 0.05,
    repeat: [6, 6],
  },
  {
    id: "calfskin-vitello-grigio-grey",
    name: "Calfskin Vitello – Grigio (Grey)",
    category: "Calfskin Vitello",
    textureUrl: "/textures/kalbleder-vitello.jpg",
    swatchHex: "#6B6E74",
    roughness: 0.65,
    bumpScale: 0.05,
    repeat: [6, 6],
  },
  {
    id: "calfskin-vitello-blu-corallo-blue",
    name: "Calfskin Vitello – Blu Corallo (Blue)",
    category: "Calfskin Vitello",
    textureUrl: "/textures/kalbleder-vitello.jpg",
    swatchHex: "#2C5B8F",
    roughness: 0.65,
    bumpScale: 0.05,
    repeat: [6, 6],
  },
  {
    id: "calfskin-vitello-blu-classico-dark-blue",
    name: "Calfskin Vitello – Blu Classico (dark blue)",
    category: "Calfskin Vitello",
    textureUrl: "/textures/kalbleder-vitello.jpg",
    swatchHex: "#1C2A48",
    roughness: 0.65,
    bumpScale: 0.05,
    repeat: [6, 6],
  },
  {
    id: "calfskin-vitello-nero-black",
    name: "Calfskin Vitello – Nero (Black)",
    category: "Calfskin Vitello",
    textureUrl: "/textures/kalbleder-vitello.jpg",
    swatchHex: "#15161A",
    roughness: 0.65,
    bumpScale: 0.05,
    repeat: [6, 6],
  },
];

// Scalable Dynamic Color Swatches Configuration (Exact 8 Solid Colors from Catalog HTML)
export const COLOR_SWATCHES: ColorSwatchConfig[] = [
  { id: "timberland", name: "Nubuck leather – Timberland (Timberland)", hex: "#C69C52" },
  { id: "nubuck-blue", name: "Nubuck leather – Blue", hex: "#20293B" },
  { id: "deerskin-marrone", name: "Deerskin – Marrone (Brown)", hex: "#7A4A2B" },
  { id: "gold", name: "Nappa (soft smooth leather) – Gold (gold)", hex: "#E6C35C" },
  { id: "silver", name: "Nappa (Soft smooth leather) – Silver (Silver)", hex: "#C0C0C0" },
  { id: "nappa-marrone-scuro", name: "Nappa (soft smooth leather) – Marrone Scuro (dark brown)", hex: "#4A2C1A" },
  { id: "nappa-marrone", name: "Nappa (soft smooth leather) – Marrone (brown)", hex: "#8B5A2B" },
  { id: "softvelour-bianco", name: "Soft velour leather – Bianco (White)", hex: "#FFFFFF" },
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
    foxing: ["tripo_node_c8e1baca-226b-46be-9c2f-45fe1cc65a00"],
    quarter: ["tripo_part_4", "tripo_part_9", "tripo_part_15", "tripo_part_16", "tripo_part_17"],
    collar: ["tripo_part_6", "tripo_part_3"],
    quarterOverlays: ["tripo_part_10"],
    saddle: ["tripo_part_new_0"],
    toeCap: ["tripo_part_11"],
    toeBox: ["tripo_part_14"],
    laces: ["tripo_part_1"],
  },

  // VERONA (/models/4.1.glb)
  verona: {
    shoeEyestay: ["tripo_part_13"],
    toeCap: ["tripo_part_8"],
    backStay: ["tripo_part_15"],
    quarter: ["tripo_part_6", "tripo_part_14"],
    quarterOverlays: ["tripo_part_new_0", "tripo_part_new_1"],
    tongue: ["tripo_part_9"],
    laces: ["tripo_part_3"],
    heelCounter: ["tripo_part_5"]
  },
  aqua: {
    vamp: ["tripo_part_new_2"],
    overlay: ["tripo_part_9"],
    quarter: ["tripo_part_0", "tripo_part_new_0", "tripo_part_15"],
    quarterOverlay: ["tripo_part_new_3"],
    quarterPanel: ["tripo_part_new_1", "tripo_part_12"],
    collar: ["tripo_part_new_4"],
    laces: ["tripo_part_6"],
  },
};

// Aliases for shoe catalog IDs
SHOE_MODEL_MESHES["shoe-2"] = SHOE_MODEL_MESHES.siena;
SHOE_MODEL_MESHES["shoe-3"] = SHOE_MODEL_MESHES.milano;
SHOE_MODEL_MESHES["shoe-4"] = SHOE_MODEL_MESHES.verona;
SHOE_MODEL_MESHES["shoe-5"] = SHOE_MODEL_MESHES.aqua;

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
  ],
  milano: ["quarter", "collar", "quarterOverlays", "quarterOverlays", "saddle", "toeCap", "toeBox", "laces"],
  siena: ["vamp", "toeCap", "laces", "quarter", "quarterOverlays", "collar", "mudguard"],
  verona: ["shoeEyestay", "toeCap", "backStay", "quarter", "quarterOverlays", "tongue", "laces", "heelCounter"],
  aqua: ["vamp", "overlay", "quarter", "quarterOverlay", "quarterPanel", "collar", "laces"],
};

// Aliases for product catalog IDs
shoeConfigs["shoe-2"] = shoeConfigs.siena;
shoeConfigs["shoe-3"] = shoeConfigs.milano;
shoeConfigs["shoe-4"] = shoeConfigs.verona;
shoeConfigs["shoe-5"] = shoeConfigs.aqua;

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

// PALERMO is the active default model
export const DEFAULT_SHOE: ShoeCatalogItem = PALERMO_SHOE;

export const SHOE_CATALOG: ShoeCatalogItem[] = [
  PALERMO_SHOE,
  SIENA_SHOE,
  MILANO_SHOE,
  VERONA_SHOE,
  AQUA_SHOE,
];

export function getShoeConfigById(id: string): ShoeCatalogItem {
  const normId = (id || "palermo").toLowerCase().trim();
  const found =
    SHOE_CATALOG.find((s) => s.id.toLowerCase() === normId) ||
    SHOE_CATALOG.find((s) => s.name.toLowerCase() === normId) ||
    PALERMO_SHOE;

  // Ensure parts are dynamically resolved strictly for this model
  return {
    ...found,
    parts: getModelParts(found.id),
  };
}
