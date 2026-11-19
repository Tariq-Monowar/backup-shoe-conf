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

export const MATERIAL_REGISTRY: Record<string, MaterialOption> = {
  smooth_leather: {
    id: "smooth_leather",
    name: "Smooth Leather",
    type: "smooth",
    previewCss: "linear-gradient(135deg, #2A2A2A 0%, #151515 100%)",
    roughness: 0.42,
    metalness: 0.08,
    normalScale: 0.4,
    repeat: [8, 8],
  },
  crocodile_leather: {
    id: "crocodile_leather",
    name: "Crocodile Leather",
    type: "croc",
    previewCss: "radial-gradient(circle at 30% 30%, #3A3A3A 15%, #181818 70%)",
    roughness: 0.28,
    metalness: 0.12,
    normalScale: 1.4,
    repeat: [6, 6],
  },
  perforated_suede: {
    id: "perforated_suede",
    name: "Perforated Suede",
    type: "perforated",
    previewCss: "radial-gradient(#181818 20%, #B89F82 20%)",
    roughness: 0.78,
    metalness: 0.02,
    normalScale: 1.0,
    repeat: [16, 16],
  },
  carbon_mesh: {
    id: "carbon_mesh",
    name: "Carbon Mesh",
    type: "mesh",
    previewCss: "linear-gradient(45deg, #333 25%, transparent 25%), linear-gradient(-45deg, #333 25%, transparent 25%)",
    roughness: 0.55,
    metalness: 0.2,
    normalScale: 0.9,
    repeat: [12, 12],
  },
};

export const COLOR_REGISTRY: ColorOption[] = [
  { id: "black", name: "Solid Black", hex: "#111111" },
  { id: "cognac", name: "Cognac Brown", hex: "#8B4513" },
  { id: "espresso", name: "Dark Espresso", hex: "#2C1B18" },
  { id: "navy", name: "Midnight Navy", hex: "#1B2432" },
  { id: "nude", name: "Nude Cream", hex: "#F5D6C6" },
  { id: "charcoal", name: "Deep Charcoal", hex: "#222222" },
];

// PALERMO Shoe Model Entry (Active Default)
export const PALERMO_SHOE: ShoeCatalogItem = {
  id: "palermo",
  name: "PALERMO",
  modelUrl: "/models/PALERMO.glb",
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
      meshNames: [
        "tripo_part_3",
        "tripo_part_8",
        "tripo_part_9",
        "tripo_part_10",
        "tripo_part_11",
        "tripo_part_12",
        "tripo_part_13",
        "tripo_part_14",
        "shoelace",
        "mesh_laces",
        "Shoelace",
        "laces",
      ],
      defaultMaterialId: "smooth_leather",
      defaultColorHex: "#111111",
      allowedMaterials: ["smooth_leather", "crocodile_leather", "perforated_suede", "carbon_mesh"],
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

// PALERMO is the active default model
export const DEFAULT_SHOE: ShoeCatalogItem = PALERMO_SHOE;

export const SHOE_CATALOG: ShoeCatalogItem[] = [PALERMO_SHOE, KOLO_HIGH_TOP];
