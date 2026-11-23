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
    id: "mesh-braun",
    name: "Mesh Braun",
    category: "Mesh",
    textureUrl: "/textures/mesh_braun.png",
    swatchHex: "#2C2C2C",
    roughness: 0.9,
    bumpScale: 0.015,
    metalness: 0.0,
    repeat: [1, 1],
  },
  {
    id: "pelle-coccodrillo",
    name: "Pelle Coccodrillo",
    category: "Pelle Coccodrillo",
    textureUrl: "/textures/pelle-coccodrillo.png",
    swatchHex: "#4A2311",
    roughness: 0.9,
    bumpScale: 0.015,
    metalness: 0.0,
    repeat: [1.5, 1.5],
  },
  {
    id: "platino-python",
    name: "Platino Python",
    category: "Platino Python",
    textureUrl: "/textures/platino-python.jpg",
    swatchHex: "#C8B8A6",
    roughness: 0.82,
    bumpScale: 0.018,
    metalness: 0.0,
    repeat: [2, 2],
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
  {
    id: "timberland",
    name: "Timberland",
    category: "Nubuck Leather",
    textureUrl: "",
    swatchHex: "#C69C52", // rgb(198, 156, 82) - pure texture color, no image
    roughness: 0.88,
    bumpScale: 0.0,
    metalness: 0.0,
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
  modelUrl: "/models/4.glb",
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
