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

// Scalable Material Configuration (4 distinct textures matching reference toolbar)
export const LEATHER_TYPES: LeatherTypeConfig[] = [
  {
    id: "rosso",
    name: "Softvelour-Leder",
    category: "Softvelour",
    textureUrl: "/textures/rosso.png",
    swatchHex: "#2C2C2C",
    roughness: 0.9,
    bumpScale: 0.015,
    metalness: 0.0,
    repeat: [4, 4],
  },
  {
    id: "marrone",
    name: "Pebbled-Leder",
    category: "Grain",
    textureUrl: "/textures/marrone.png",
    swatchHex: "#1C1C1C",
    roughness: 0.85,
    bumpScale: 0.018,
    metalness: 0.0,
    repeat: [4, 4],
  },
  {
    id: "grigio",
    name: "Camoscio-Leder",
    category: "Suede",
    textureUrl: "/textures/grigio.png",
    swatchHex: "#C5A582",
    roughness: 0.95,
    bumpScale: 0.012,
    metalness: 0.0,
    repeat: [4, 4],
  },
];

// Scalable Dynamic Color Swatches Configuration (Exact 1:1 match with reference toolbar)
export const COLOR_SWATCHES: ColorSwatchConfig[] = [
  { id: "nero", name: "Nero", hex: "#111111" },
  { id: "cuoio", name: "Cuoio Brown", hex: "#853D1C" },
  { id: "testa-di-moro", name: "Testa di Moro", hex: "#352018" },
  { id: "blu-notte", name: "Blu Notte", hex: "#1D2338" },
  { id: "sabbia", name: "Sabbia Nude", hex: "#F7CEB6" },
  { id: "antracite", name: "Antracite", hex: "#282828" },
  { id: "rosso", name: "Rosso", hex: "#D41D0B" },
  { id: "bianco", name: "Bianco", hex: "#DDE2DF" },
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

// =========================================================================
// 1. Master Shoe Part Registry (Definitions & Mesh Pattern Mappings)
// =========================================================================
export interface MasterPartDefinition {
  id: string;
  name: string;
  meshNames: string[];
  defaultMaterialId?: string;
  defaultColorHex?: string;
}

export const MASTER_PART_REGISTRY: Record<string, MasterPartDefinition> = {
  vamp: {
    id: "vamp",
    name: "VAMP / FRONT",
    meshNames: ["tripo_part_2", "tripo_part_4", "tripo_part_6", "vamp", "front"],
  },
  front: {
    id: "vamp",
    name: "VAMP / FRONT",
    meshNames: ["tripo_part_2", "tripo_part_4", "tripo_part_6", "vamp", "front"],
  },
  toeCap: {
    id: "toeCap",
    name: "TOE CAP",
    meshNames: ["tripo_part_14", "toe", "toecap", "toe_cap"],
  },
  toe: {
    id: "toeCap",
    name: "TOE CAP",
    meshNames: ["tripo_part_14", "toe", "toecap", "toe_cap"],
  },
  collar: {
    id: "collar",
    name: "COLLAR",
    meshNames: ["tripo_part_1", "tripo_part_5", "collar", "mesh_collar", "Collar"],
  },
  quarter: {
    id: "quarter",
    name: "QUARTER",
    meshNames: ["tripo_part_new_3", "tripo_part_new_4", "quarter", "mesh_quarter", "Quarter"],
  },
  quarterOverlays: {
    id: "quarterOverlays",
    name: "QUARTER OVERLAYS",
    meshNames: [
      "tripo_part_new_1",
      "mesh_overlay",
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
      "tripo_part_new_1",
      "mesh_overlay",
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
    meshNames: ["tripo_part_new_2", "mesh_foxing", "foxing", "heel", "Foxing"],
  },
  laces: {
    id: "laces",
    name: "LACES",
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
      "laces",
      "Shoelace",
    ],
  },
  shoelace: {
    id: "laces",
    name: "LACES",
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
      "laces",
      "Shoelace",
    ],
  },
  sole: {
    id: "sole",
    name: "SOLE",
    meshNames: ["sole", "mesh_sole", "outsole", "Sole"],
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
// 2. Model Configuration Schema (Dynamic Segmentation per Model)
// =========================================================================
export const shoeConfigs: Record<string, string[]> = {
  palermo: [
    "front",
    "toeCap",
    "collar",
    "foxing",
    "quarter",
    "quarterOverlays",
    "laces",
  ],
  milano: ["foxing", "quarter", "quarterOverlays"],
  siena: ["vamp", "quarter", "laces", "collar"],
  verona: ["vamp", "toeCap", "foxing", "quarterOverlays"],
};

// Aliases for product catalog IDs
shoeConfigs["shoe-2"] = shoeConfigs.siena;
shoeConfigs["shoe-3"] = shoeConfigs.milano;
shoeConfigs["shoe-4"] = shoeConfigs.verona;

/**
 * Returns the dynamic list of editable parts strictly configured for the given model ID.
 */
export function getModelParts(modelId: string): ShoePartConfig[] {
  const normKey = (modelId || "palermo").toLowerCase().trim();
  const partIds = shoeConfigs[normKey] || shoeConfigs.palermo;

  const seen = new Set<string>();
  const parts: ShoePartConfig[] = [];

  for (const key of partIds) {
    const def = MASTER_PART_REGISTRY[key];
    if (def && !seen.has(def.id)) {
      seen.add(def.id);
      parts.push({
        id: def.id,
        name: def.name,
        meshNames: def.meshNames,
        defaultMaterialId: "rosso",
        defaultColorHex: "model",
        allowedMaterials: ALL_LEATHER_IDS,
        allowedColors: ["#D41D0B", "#1A1D2E", "#DDE2DF", "#3A3022", "#111111", "#8B4513"],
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
  modelUrl: "/models/4.1.glb",
  initialCameraPosition: [2.4, 1.2, 2.8],
  parts: getModelParts("verona"),
};

// PALERMO is the active default model
export const DEFAULT_SHOE: ShoeCatalogItem = PALERMO_SHOE;

export const SHOE_CATALOG: ShoeCatalogItem[] = [
  PALERMO_SHOE,
  SIENA_SHOE,
  MILANO_SHOE,
  VERONA_SHOE,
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
