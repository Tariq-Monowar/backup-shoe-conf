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

// Scalable Material Configuration (Currently Rosso only as requested)
export const LEATHER_TYPES: LeatherTypeConfig[] = [
  {
    id: "rosso",
    name: "Rosso",
    category: "Softvelour-Leder",
    textureUrl: "/textures/rosso.png",
    swatchHex: "#D41D0B",
    roughness: 0.9,
    bumpScale: 0.015,
    metalness: 0.0,
    repeat: [4, 4],
  },
  {
    id: "marrone",
    name: "Marrone",
    category: "Softvelour-Leder",
    textureUrl: "/textures/marrone.png",
    swatchHex: "#12d40bff",
    roughness: 0.9,
    bumpScale: 0.015,
    metalness: 0.0,
    repeat: [4, 4],
  },
  {
    id: "grigio",
    name: "Grigio",
    category: "Softvelour-Leder",
    textureUrl: "/textures/grigio.png",
    swatchHex: "#12d40bff",
    roughness: 0.9,
    bumpScale: 0.015,
    metalness: 0.0,
    repeat: [4, 4],
  },
];

// Scalable Dynamic Color Swatches Configuration
export const COLOR_SWATCHES: ColorSwatchConfig[] = [
  { id: "rosso", name: "Rosso", hex: "#D41D0B" },
  { id: "blu-notte", name: "Blu Notte", hex: "#1A1D2E" },
  { id: "bianco", name: "Bianco", hex: "#DDE2DF" },
  { id: "testa-di-moro", name: "Testa di Moro", hex: "#3A3022" },
  { id: "black", name: "Solid Black", hex: "#111111" },
  { id: "cognac", name: "Cognac Brown", hex: "#8B4513" },
];

// Backwards-compatible aliases
export const LEATHER_SWATCHES = LEATHER_TYPES;
export const COLOR_REGISTRY = COLOR_SWATCHES;

export interface LeatherSwatch extends LeatherTypeConfig { }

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
      previewCss: `url(${l.textureUrl})`,
      roughness: l.roughness,
      metalness: l.metalness ?? 0.0,
      normalScale: 1.0,
      repeat: l.repeat || [4, 4],
    },
  ])
);

// Helper array containing all active leather material IDs
export const ALL_LEATHER_IDS = LEATHER_TYPES.map((l) => l.id);

// PALERMO Shoe Model Entry (Active Default)
export const PALERMO_SHOE: ShoeCatalogItem = {
  id: "palermo",
  name: "PALERMO",
  modelUrl: "/models/PALERMO.glb",
  initialCameraPosition: [2.4, 1.2, 2.8],
  parts: [
    {
      id: "front",
      name: "FRONT",
      meshNames: ["tripo_part_2", "tripo_part_4", "tripo_part_6"],
      defaultMaterialId: "rosso",
      defaultColorHex: "model",
      allowedMaterials: ALL_LEATHER_IDS,
      allowedColors: ["#D41D0B", "#1A1D2E", "#DDE2DF", "#3A3022", "#111111", "#8B4513"],
    },
    // {
    //   id: "tongue",
    //   name: "TONGUE",
    //   meshNames: ["tongue", "mesh_tongue", "Tongue"],
    //   defaultMaterialId: "rosso",
    //   defaultColorHex: "model",
    //   allowedMaterials: ALL_LEATHER_IDS,
    //   allowedColors: ["#D41D0B", "#1A1D2E", "#DDE2DF", "#3A3022", "#111111", "#8B4513"],
    // },
    {
      id: "collar",
      name: "COLLAR",
      meshNames: ["tripo_part_1", "tripo_part_5",],
      defaultMaterialId: "rosso",
      defaultColorHex: "model",
      allowedMaterials: ALL_LEATHER_IDS,
      allowedColors: ["#D41D0B", "#1A1D2E", "#DDE2DF", "#3A3022", "#111111", "#8B4513"],
    },
    {
      id: "toe",
      name: "TOE",
      meshNames: ["tripo_part_14",],
      defaultMaterialId: "rosso",
      defaultColorHex: "model",
      allowedMaterials: ALL_LEATHER_IDS,
      allowedColors: ["#D41D0B", "#1A1D2E", "#DDE2DF", "#3A3022", "#111111", "#8B4513"],
    },
    {
      id: "foxing",
      name: "FOXING",
      meshNames: ["tripo_part_new_2", "mesh_foxing", "Foxing", "heel"],
      defaultMaterialId: "rosso",
      defaultColorHex: "model",
      allowedMaterials: ALL_LEATHER_IDS,
      allowedColors: ["#D41D0B", "#1A1D2E", "#DDE2DF", "#3A3022", "#111111", "#8B4513"],
    },
    {
      id: "quarter",
      name: "QUARTER",
      meshNames: ["tripo_part_new_3", "tripo_part_new_4", "Quarter"],
      defaultMaterialId: "rosso",
      defaultColorHex: "model",
      allowedMaterials: ALL_LEATHER_IDS,
      allowedColors: ["#D41D0B", "#1A1D2E", "#DDE2DF", "#3A3022", "#111111", "#8B4513"],
    },
    {
      id: "quarter_overlay",
      name: "QUARTER OVERLAY",
      meshNames: ["tripo_part_new_1", "mesh_overlay", "stripe", "center_stripe"],
      defaultMaterialId: "rosso",
      defaultColorHex: "model",
      allowedMaterials: ALL_LEATHER_IDS,
      allowedColors: ["#D41D0B", "#1A1D2E", "#DDE2DF", "#3A3022", "#111111", "#8B4513"],
    },
    // {
    //   id: "eyestay",
    //   name: "EYESTAY",
    //   meshNames: ["eyestay", "mesh_eyestay", "Eyestay"],
    //   defaultMaterialId: "rosso",
    //   defaultColorHex: "model",
    //   allowedMaterials: ALL_LEATHER_IDS,
    //   allowedColors: ["#D41D0B", "#1A1D2E", "#DDE2DF", "#3A3022", "#111111", "#8B4513"],
    // },
    {
      id: "shoelace",
      name: "SHOELACE",
      meshNames: [
        "tripo_part_3",
        "tripo_part_8",
        "tripo_part_9",
        "tripo_part_10",
        "tripo_part_11",
        "tripo_part_12",
        "tripo_part_13",
        "shoelace",
        "mesh_laces",
        "Shoelace",
        "laces",
      ],
      defaultMaterialId: "rosso",
      defaultColorHex: "model",
      allowedMaterials: ALL_LEATHER_IDS,
      allowedColors: ["#D41D0B", "#1A1D2E", "#DDE2DF", "#3A3022", "#111111", "#8B4513"],
    },
    // {
    //   id: "sole",
    //   name: "SOLE",
    //   meshNames: ["sole", "mesh_sole", "Sole", "outsole"],
    //   defaultMaterialId: "rosso",
    //   defaultColorHex: "model",
    //   allowedMaterials: ALL_LEATHER_IDS,
    //   allowedColors: ["#D41D0B", "#1A1D2E", "#DDE2DF", "#3A3022", "#111111", "#8B4513"],
    // },
  ],
};

// KOLO High-Top Boot (Legacy / Procedural fallback)
export const KOLO_HIGH_TOP: ShoeCatalogItem = {
  id: "kolo-hightop",
  name: "KOLO High-Top Boot",
  modelUrl: "/models/kolo_hightop.glb",
  initialCameraPosition: [2.4, 1.2, 2.8],
  parts: [
    {
      id: "tongue",
      name: "TONGUE",
      meshNames: ["tongue", "mesh_tongue", "Tongue"],
      defaultMaterialId: "smooth_leather",
      defaultColorHex: "#8B4513",
      allowedMaterials: ["smooth_leather", "crocodile_leather", "perforated_suede", "carbon_mesh"],
      allowedColors: ["#111111", "#8B4513", "#2C1B18", "#1B2432", "#F5D6C6", "#222222"],
    },
    {
      id: "collar",
      name: "COLLAR",
      meshNames: ["collar", "mesh_collar", "Collar"],
      defaultMaterialId: "smooth_leather",
      defaultColorHex: "#8B4513",
      allowedMaterials: ["smooth_leather", "crocodile_leather", "perforated_suede", "carbon_mesh"],
      allowedColors: ["#111111", "#8B4513", "#2C1B18", "#1B2432", "#F5D6C6", "#222222"],
    },
    {
      id: "foxing",
      name: "FOXING",
      meshNames: ["foxing", "mesh_foxing", "Foxing", "heel"],
      defaultMaterialId: "smooth_leather",
      defaultColorHex: "#111111",
      allowedMaterials: ["smooth_leather", "crocodile_leather", "perforated_suede", "carbon_mesh"],
      allowedColors: ["#111111", "#8B4513", "#2C1B18", "#1B2432", "#F5D6C6", "#222222"],
    },
    {
      id: "quarter",
      name: "QUARTER",
      meshNames: ["quarter", "mesh_quarter", "Quarter"],
      defaultMaterialId: "crocodile_leather",
      defaultColorHex: "#111111",
      allowedMaterials: ["smooth_leather", "crocodile_leather", "perforated_suede", "carbon_mesh"],
      allowedColors: ["#111111", "#8B4513", "#2C1B18", "#1B2432", "#F5D6C6", "#222222"],
    },
    {
      id: "quarter_overlay",
      name: "QUARTER OVERLAY",
      meshNames: ["quarter_overlay", "mesh_overlay", "stripe", "center_stripe"],
      defaultMaterialId: "perforated_suede",
      defaultColorHex: "#F5D6C6",
      allowedMaterials: ["smooth_leather", "crocodile_leather", "perforated_suede", "carbon_mesh"],
      allowedColors: ["#111111", "#8B4513", "#2C1B18", "#1B2432", "#F5D6C6", "#222222"],
    },
    {
      id: "eyestay",
      name: "EYESTAY",
      meshNames: ["eyestay", "mesh_eyestay", "Eyestay"],
      defaultMaterialId: "smooth_leather",
      defaultColorHex: "#111111",
      allowedMaterials: ["smooth_leather", "crocodile_leather", "perforated_suede", "carbon_mesh"],
      allowedColors: ["#111111", "#8B4513", "#2C1B18", "#1B2432", "#F5D6C6", "#222222"],
    },
    {
      id: "shoelace",
      name: "SHOELACE",
      meshNames: ["shoelace", "mesh_laces", "Shoelace", "laces"],
      defaultMaterialId: "smooth_leather",
      defaultColorHex: "#111111",
      allowedMaterials: ["smooth_leather", "carbon_mesh"],
      allowedColors: ["#111111", "#8B4513", "#2C1B18", "#1B2432", "#F5D6C6", "#222222"],
    },
    {
      id: "sole",
      name: "SOLE",
      meshNames: ["sole", "mesh_sole", "Sole", "outsole"],
      defaultMaterialId: "smooth_leather",
      defaultColorHex: "#111111",
      allowedMaterials: ["smooth_leather", "carbon_mesh"],
      allowedColors: ["#111111", "#8B4513", "#2C1B18", "#1B2432", "#F5D6C6", "#222222"],
    },
  ],
};

// Specific Shoe Model Configurations
export const SIENA_SHOE: ShoeCatalogItem = {
  ...PALERMO_SHOE,
  id: "shoe-2",
  name: "SIENA",
  modelUrl: "/models/2.glb",
};

export const MILANO_SHOE: ShoeCatalogItem = {
  ...PALERMO_SHOE,
  id: "shoe-3",
  name: "MILANO",
  modelUrl: "/models/PALERMO.glb",
};

export const VERONA_SHOE: ShoeCatalogItem = {
  ...PALERMO_SHOE,
  id: "shoe-4",
  name: "VERONA",
  modelUrl: "/models/PALERMO.glb",
};

// PALERMO is the active default model
export const DEFAULT_SHOE: ShoeCatalogItem = PALERMO_SHOE;

export const SHOE_CATALOG: ShoeCatalogItem[] = [
  PALERMO_SHOE,
  SIENA_SHOE,
  MILANO_SHOE,
  VERONA_SHOE,
  KOLO_HIGH_TOP,
];

export function getShoeConfigById(id: string): ShoeCatalogItem {
  return SHOE_CATALOG.find((s) => s.id === id) || PALERMO_SHOE;
}
