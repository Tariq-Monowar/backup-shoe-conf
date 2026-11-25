// =========================================================================
// Leather materials — single source of truth for every configurable surface.
// See "3D Shoe Customizer Leather Rendering & Configuration Guide" §1–§4.
// =========================================================================

export type LeatherCategory =
  | "Kalbleder Vitello"
  | "Nappa (Weiches Glattleder)"
  | "Softvelour Leder"
  | "Nubukleder"
  | "Hirschleder"
  | "Sonstige";

/**
 * Physical calibration targets fed straight into MeshPhysicalMaterial and the
 * triplanar leather shader (components/customizer/triplanarShader.ts).
 *
 * Units: the shoe is normalised to ~2.2 world units in length (1 unit ≈ 13 cm).
 */
export interface LeatherSurface {
  roughness: number;
  /** Locked to 0 for organic hides (guide §4 Step 3). */
  metalness: number;
  sheen: number;
  sheenRoughness: number;
  /** Grain height amplitude in world units. Keep within 0.008–0.020. */
  bumpScale: number;
  /** Texture repeats per world unit; tune until grain matches the real swatch. */
  triplanarScale: number;
  /** 0 = white grazing sheen, 1 = sheen tinted by the leather colour. */
  sheenTint: number;
  /** Extra roughness in pores vs. polished grain tops (0 = uniform). */
  grainRoughness: number;
  /** Darkening of pores / creases from the height map (0 = none). */
  cavity: number;
}

/** Guide §3 "Physical Calibration Matrix", plus two documented non-hide finishes. */
export const LEATHER_SURFACES = {
  smoothCalfskin: {
    roughness: 0.55, metalness: 0, sheen: 0.35, sheenRoughness: 0.45,
    bumpScale: 0.008, triplanarScale: 2.5, sheenTint: 0.35, grainRoughness: 0.12, cavity: 0.15,
  },
  pebbled: {
    roughness: 0.65, metalness: 0, sheen: 0.4, sheenRoughness: 0.55,
    bumpScale: 0.015, triplanarScale: 3.0, sheenTint: 0.4, grainRoughness: 0.15, cavity: 0.25,
  },
  exotic: {
    roughness: 0.6, metalness: 0, sheen: 0.55, sheenRoughness: 0.4,
    bumpScale: 0.02, triplanarScale: 1.8, sheenTint: 0.3, grainRoughness: 0.2, cavity: 0.35,
  },
  suede: {
    roughness: 0.85, metalness: 0, sheen: 0.7, sheenRoughness: 0.8,
    bumpScale: 0.01, triplanarScale: 4.0, sheenTint: 0.75, grainRoughness: 0.05, cavity: 0.2,
  },
  // Not organic hides, so outside the guide's matrix:
  // foil-laminated metallic nappa really is a metal coating.
  metallicFoil: {
    roughness: 0.38, metalness: 0.7, sheen: 0, sheenRoughness: 0.5,
    bumpScale: 0.006, triplanarScale: 2.5, sheenTint: 0, grainRoughness: 0.1, cavity: 0.1,
  },
  technicalTextile: {
    roughness: 0.75, metalness: 0, sheen: 0.5, sheenRoughness: 0.6,
    bumpScale: 0.012, triplanarScale: 3.0, sheenTint: 0.6, grainRoughness: 0.1, cavity: 0.45,
  },
  // Braided lace cord: matte yarn with a soft fibre sheen, fine scale.
  laceCord: {
    roughness: 0.82, metalness: 0, sheen: 0.8, sheenRoughness: 0.55,
    bumpScale: 0.01, triplanarScale: 9.0, sheenTint: 0.7, grainRoughness: 0.08, cavity: 0.5,
  },
} as const satisfies Record<string, LeatherSurface>;

/** Map pair produced by `pnpm textures:build` (scripts/build-leather-maps.py). */
export interface LeatherMapSet {
  /** sRGB base colour: flat-lit, seamless, power-of-two. */
  albedoMap: string;
  /** 8-bit grayscale height: #808080 neutral, lighter = raised grain. */
  bumpMap: string;
  /** "tint" recolours the grain with the chosen colour; "natural" keeps the photo's own colour. */
  albedoMode: "tint" | "natural";
  /** 4-phase cyclic quilt blending. Only for stochastic grain — it would break regular patterns. */
  antiTiling: boolean;
  /**
   * Relief of this height map relative to its full 0–1 range. Every map is
   * normalised to full range, but fine calf pores are far shallower than
   * crocodile scales; this keeps `bumpScale` comparable across textures.
   */
  relief: number;
}

const leatherMaps = (
  key: string,
  albedoMode: LeatherMapSet["albedoMode"],
  antiTiling: boolean,
  relief: number
): LeatherMapSet => ({
  albedoMap: `/textures/leathers/${key}-albedo.jpg`,
  bumpMap: `/textures/leathers/${key}-height.png`,
  albedoMode,
  antiTiling,
  relief,
});

export const LEATHER_TEXTURES = {
  calfskin: leatherMaps("calfskin", "tint", true, 0.3),
  nappa: leatherMaps("nappa", "tint", true, 0.15),
  softvelour: leatherMaps("softvelour", "tint", true, 0.35),
  nubuck: leatherMaps("nubuck", "tint", true, 0.35),
  deerskin: leatherMaps("deerskin", "tint", true, 0.4),
  crocodile: leatherMaps("crocodile", "natural", false, 0.9),
  python: leatherMaps("python", "tint", false, 0.6),
  pythonNatural: leatherMaps("python", "natural", false, 0.6),
  meshBraun: leatherMaps("mesh-braun", "natural", false, 0.9),
  mesh: leatherMaps("mesh", "tint", false, 0.8),
  performance: leatherMaps("performance", "tint", false, 0.8),
  softtouch: leatherMaps("softtouch", "tint", false, 0.6),
  cord: leatherMaps("cord", "tint", true, 0.7),
} as const satisfies Record<string, LeatherMapSet>;

export interface LeatherTypeConfig extends LeatherSurface, LeatherMapSet {
  id: string;
  name: string;
  subtitle?: string;
  category: LeatherCategory;
  /** Authentic catalogue colour; also the default tint. */
  swatchHex: string;
}

/** True when `hex` is a metallic palette colour (gold, silver). */
export function isMetallicColor(hex: string): boolean {
  return COLOR_SWATCHES.some((c) => c.metallic && c.hex.toLowerCase() === hex.toLowerCase());
}

/** Part id of the laces in every model's part list. */
export const LACE_PART_ID = "laces";

/**
 * Laces are textile cords, never leather: whatever swatch is picked for the
 * laces part only decides their colour; the surface is always braided cord.
 */
export function laceMaterialFor(selected: LeatherTypeConfig): LeatherTypeConfig {
  return {
    ...selected,
    ...LEATHER_TEXTURES.cord,
    ...LEATHER_SURFACES.laceCord,
  };
}

export interface ColorSwatchConfig {
  id: string;
  name: string;
  hex: string;
  /** A metallic colour (gold, silver): picking it gives the leather a metallic foil finish. */
  metallic?: boolean;
}

// Complete Catalog Materials (Exact 58 items matching Digitale Farbkarte)
export const LEATHER_TYPES: LeatherTypeConfig[] = [
  {
    id: "vitello-fuxia",
    name: "Fuxia",
    subtitle: "Pink",
    category: "Kalbleder Vitello",
    swatchHex: "#F96BAA",
    ...LEATHER_TEXTURES.calfskin,
    ...LEATHER_SURFACES.smoothCalfskin,
  },
  {
    id: "vitello-rosso",
    name: "Rosso",
    subtitle: "Rot",
    category: "Kalbleder Vitello",
    swatchHex: "#C8202B",
    ...LEATHER_TEXTURES.calfskin,
    ...LEATHER_SURFACES.smoothCalfskin,
  },
  {
    id: "vitello-bordeaux",
    name: "Bordeaux",
    subtitle: "Bordeaux",
    category: "Kalbleder Vitello",
    swatchHex: "#5A1422",
    ...LEATHER_TEXTURES.calfskin,
    ...LEATHER_SURFACES.smoothCalfskin,
  },
  {
    id: "vitello-rosa",
    name: "Rosa",
    subtitle: "Hellrosa",
    category: "Kalbleder Vitello",
    swatchHex: "#F0C9CF",
    ...LEATHER_TEXTURES.calfskin,
    ...LEATHER_SURFACES.smoothCalfskin,
  },
  {
    id: "vitello-beige",
    name: "Beige",
    subtitle: "Beige",
    category: "Kalbleder Vitello",
    swatchHex: "#FFF9E2",
    ...LEATHER_TEXTURES.calfskin,
    ...LEATHER_SURFACES.smoothCalfskin,
  },
  {
    id: "vitello-bianco",
    name: "Bianco",
    subtitle: "Weiß",
    category: "Kalbleder Vitello",
    swatchHex: "#FFFFFF",
    ...LEATHER_TEXTURES.calfskin,
    ...LEATHER_SURFACES.smoothCalfskin,
  },
  {
    id: "vitello-marrone",
    name: "Marrone",
    subtitle: "Braun",
    category: "Kalbleder Vitello",
    swatchHex: "#7A4A2B",
    ...LEATHER_TEXTURES.calfskin,
    ...LEATHER_SURFACES.smoothCalfskin,
  },
  {
    id: "vitello-testa-di-moro",
    name: "Testa di Moro",
    subtitle: "Dunkelbraun",
    category: "Kalbleder Vitello",
    swatchHex: "#3B251A",
    ...LEATHER_TEXTURES.calfskin,
    ...LEATHER_SURFACES.smoothCalfskin,
  },
  {
    id: "vitello-grigio",
    name: "Grigio",
    subtitle: "Grau",
    category: "Kalbleder Vitello",
    swatchHex: "#6B6E74",
    ...LEATHER_TEXTURES.calfskin,
    ...LEATHER_SURFACES.smoothCalfskin,
  },
  {
    id: "vitello-blu-corallo",
    name: "Blu Corallo",
    subtitle: "Blau",
    category: "Kalbleder Vitello",
    swatchHex: "#2C5B8F",
    ...LEATHER_TEXTURES.calfskin,
    ...LEATHER_SURFACES.smoothCalfskin,
  },
  {
    id: "vitello-blu-classico",
    name: "Blu Classico",
    subtitle: "Dunkelblau",
    category: "Kalbleder Vitello",
    swatchHex: "#1C2A48",
    ...LEATHER_TEXTURES.calfskin,
    ...LEATHER_SURFACES.smoothCalfskin,
  },
  {
    id: "vitello-nero",
    name: "Nero",
    subtitle: "Schwarz",
    category: "Kalbleder Vitello",
    swatchHex: "#15161A",
    ...LEATHER_TEXTURES.calfskin,
    ...LEATHER_SURFACES.smoothCalfskin,
  },
  {
    id: "nappa-gold",
    name: "Gold",
    subtitle: "Gold",
    category: "Nappa (Weiches Glattleder)",
    swatchHex: "#E6C35C",
    ...LEATHER_TEXTURES.nappa,
    ...LEATHER_SURFACES.metallicFoil,
  },
  {
    id: "nappa-silver",
    name: "Silver",
    subtitle: "Silver",
    category: "Nappa (Weiches Glattleder)",
    swatchHex: "#C0C0C0",
    ...LEATHER_TEXTURES.nappa,
    ...LEATHER_SURFACES.metallicFoil,
  },
  {
    id: "nappa-marrone-scuro",
    name: "Marrone Scuro",
    subtitle: "Dunkelbraun",
    category: "Nappa (Weiches Glattleder)",
    swatchHex: "#4A2C1A",
    ...LEATHER_TEXTURES.nappa,
    ...LEATHER_SURFACES.smoothCalfskin,
  },
  {
    id: "nappa-marrone",
    name: "Marrone",
    subtitle: "Braun",
    category: "Nappa (Weiches Glattleder)",
    swatchHex: "#8B5A2B",
    ...LEATHER_TEXTURES.nappa,
    ...LEATHER_SURFACES.smoothCalfskin,
  },
  {
    id: "nappa-bianco",
    name: "Bianco",
    subtitle: "Weiß",
    category: "Nappa (Weiches Glattleder)",
    swatchHex: "#FFFFFF",
    ...LEATHER_TEXTURES.nappa,
    ...LEATHER_SURFACES.smoothCalfskin,
  },
  {
    id: "nappa-blu",
    name: "Blu",
    subtitle: "Blau",
    category: "Nappa (Weiches Glattleder)",
    swatchHex: "#1C2A48",
    ...LEATHER_TEXTURES.nappa,
    ...LEATHER_SURFACES.smoothCalfskin,
  },
  {
    id: "nappa-nero",
    name: "Nero",
    subtitle: "Schwarz",
    category: "Nappa (Weiches Glattleder)",
    swatchHex: "#15161A",
    ...LEATHER_TEXTURES.nappa,
    ...LEATHER_SURFACES.smoothCalfskin,
  },
  {
    id: "softvelour-rosa",
    name: "Rosa",
    subtitle: "Rosé",
    category: "Softvelour Leder",
    swatchHex: "#E8B3B3",
    ...LEATHER_TEXTURES.softvelour,
    ...LEATHER_SURFACES.suede,
  },
  {
    id: "softvelour-fuxia",
    name: "Fuxia",
    subtitle: "Pink",
    category: "Softvelour Leder",
    swatchHex: "#F96BAA",
    ...LEATHER_TEXTURES.softvelour,
    ...LEATHER_SURFACES.suede,
  },
  {
    id: "rosso",
    name: "Rosso",
    subtitle: "Rot",
    category: "Softvelour Leder",
    swatchHex: "#C8202B",
    ...LEATHER_TEXTURES.softvelour,
    ...LEATHER_SURFACES.suede,
  },
  {
    id: "softvelour-mars",
    name: "Mars",
    subtitle: "Anthrazit",
    category: "Softvelour Leder",
    swatchHex: "#C68642",
    ...LEATHER_TEXTURES.softvelour,
    ...LEATHER_SURFACES.suede,
  },
  {
    id: "softvelour-ebano",
    name: "Ebano",
    subtitle: "Ebenholzbraun",
    category: "Softvelour Leder",
    swatchHex: "#5A3A26",
    ...LEATHER_TEXTURES.softvelour,
    ...LEATHER_SURFACES.suede,
  },
  {
    id: "softvelour-testa-di-moro",
    name: "Testa di Moro",
    subtitle: "Dunkelbraun",
    category: "Softvelour Leder",
    swatchHex: "#3B251A",
    ...LEATHER_TEXTURES.softvelour,
    ...LEATHER_SURFACES.suede,
  },
  {
    id: "softvelour-petra",
    name: "Petra",
    subtitle: "Sandbeige",
    category: "Softvelour Leder",
    swatchHex: "#B59F7C",
    ...LEATHER_TEXTURES.softvelour,
    ...LEATHER_SURFACES.suede,
  },
  {
    id: "softvelour-grigio-fumo",
    name: "Grigio Fumo",
    subtitle: "Rauchgrau",
    category: "Softvelour Leder",
    swatchHex: "#5E5E62",
    ...LEATHER_TEXTURES.softvelour,
    ...LEATHER_SURFACES.suede,
  },
  {
    id: "softvelour-bianco",
    name: "Bianco",
    subtitle: "Weiß",
    category: "Softvelour Leder",
    swatchHex: "#FFFFFF",
    ...LEATHER_TEXTURES.softvelour,
    ...LEATHER_SURFACES.suede,
  },
  {
    id: "softvelour-belize",
    name: "Belize",
    subtitle: "Belize",
    category: "Softvelour Leder",
    swatchHex: "#93A9BF",
    ...LEATHER_TEXTURES.softvelour,
    ...LEATHER_SURFACES.suede,
  },
  {
    id: "softvelour-blu-notte",
    name: "Blu Notte",
    subtitle: "Nachtblau",
    category: "Softvelour Leder",
    swatchHex: "#1A2240",
    ...LEATHER_TEXTURES.softvelour,
    ...LEATHER_SURFACES.suede,
  },
  {
    id: "softvelour-nero",
    name: "Nero",
    subtitle: "Schwarz",
    category: "Softvelour Leder",
    swatchHex: "#1A1B1F",
    ...LEATHER_TEXTURES.softvelour,
    ...LEATHER_SURFACES.suede,
  },
  {
    id: "timberland",
    name: "Timberland",
    subtitle: "Timberland",
    category: "Nubukleder",
    swatchHex: "#C69C52",
    ...LEATHER_TEXTURES.nubuck,
    ...LEATHER_SURFACES.suede,
  },
  {
    id: "nubuk-blu",
    name: "Blu",
    subtitle: "Blau",
    category: "Nubukleder",
    swatchHex: "#20293B",
    ...LEATHER_TEXTURES.nubuck,
    ...LEATHER_SURFACES.suede,
  },
  {
    id: "nubuk-marrone",
    name: "Marrone",
    subtitle: "Braun",
    category: "Nubukleder",
    swatchHex: "#7A4A2B",
    ...LEATHER_TEXTURES.nubuck,
    ...LEATHER_SURFACES.suede,
  },
  {
    id: "nubuk-testa-di-moro",
    name: "Testa di Moro",
    subtitle: "Dunkelbraun",
    category: "Nubukleder",
    swatchHex: "#3B251A",
    ...LEATHER_TEXTURES.nubuck,
    ...LEATHER_SURFACES.suede,
  },
  {
    id: "nubuk-grigio-fumo",
    name: "Grigio Fumo",
    subtitle: "Rauchgrau",
    category: "Nubukleder",
    swatchHex: "#5E5E62",
    ...LEATHER_TEXTURES.nubuck,
    ...LEATHER_SURFACES.suede,
  },
  {
    id: "nubuk-nero",
    name: "Nero",
    subtitle: "Schwarz",
    category: "Nubukleder",
    swatchHex: "#1A1B1F",
    ...LEATHER_TEXTURES.nubuck,
    ...LEATHER_SURFACES.suede,
  },
  {
    id: "hirschleder-marrone",
    name: "Marrone",
    subtitle: "Braun",
    category: "Hirschleder",
    swatchHex: "#7A4A2B",
    ...LEATHER_TEXTURES.deerskin,
    ...LEATHER_SURFACES.pebbled,
  },
  {
    id: "hirschleder-testa-di-moro",
    name: "Testa di Moro",
    subtitle: "Dunkelbraun",
    category: "Hirschleder",
    swatchHex: "#3B251A",
    ...LEATHER_TEXTURES.deerskin,
    ...LEATHER_SURFACES.pebbled,
  },
  {
    id: "hirschleder-blu",
    name: "Blu",
    subtitle: "Blau",
    category: "Hirschleder",
    swatchHex: "#1F2F55",
    ...LEATHER_TEXTURES.deerskin,
    ...LEATHER_SURFACES.pebbled,
  },
  {
    id: "hirschleder-nero",
    name: "Nero",
    subtitle: "Schwarz",
    category: "Hirschleder",
    swatchHex: "#1A1B1F",
    ...LEATHER_TEXTURES.deerskin,
    ...LEATHER_SURFACES.pebbled,
  },
  {
    id: "mesh-braun",
    name: "Mesh Braun",
    subtitle: "Mesh Braun",
    category: "Sonstige",
    swatchHex: "#FFFFFF",
    ...LEATHER_TEXTURES.meshBraun,
    ...LEATHER_SURFACES.technicalTextile,
  },
  {
    id: "pelle-coccodrillo",
    name: "Pelle Coccodrillo",
    subtitle: "Krokoleder",
    category: "Sonstige",
    swatchHex: "#E0C5B2",
    ...LEATHER_TEXTURES.crocodile,
    ...LEATHER_SURFACES.exotic,
  },
  {
    id: "platino-python",
    name: "Platino Python",
    subtitle: "Platin",
    category: "Sonstige",
    swatchHex: "#C9B890",
    ...LEATHER_TEXTURES.pythonNatural,
    ...LEATHER_SURFACES.exotic,
  },
  {
    id: "blu-python",
    name: "Blu Python",
    subtitle: "Blau",
    category: "Sonstige",
    swatchHex: "#2C3A6B",
    ...LEATHER_TEXTURES.python,
    ...LEATHER_SURFACES.exotic,
  },
  {
    id: "mesh-bordeaux",
    name: "Bordeaux",
    subtitle: "Bordeaux",
    category: "Sonstige",
    swatchHex: "#5A1422",
    ...LEATHER_TEXTURES.mesh,
    ...LEATHER_SURFACES.technicalTextile,
  },
  {
    id: "mesh-blu",
    name: "Blu",
    subtitle: "Blau",
    category: "Sonstige",
    swatchHex: "#1F2F55",
    ...LEATHER_TEXTURES.mesh,
    ...LEATHER_SURFACES.technicalTextile,
  },
  {
    id: "mesh-nero",
    name: "Nero",
    subtitle: "Schwarz",
    category: "Sonstige",
    swatchHex: "#1A1B1F",
    ...LEATHER_TEXTURES.mesh,
    ...LEATHER_SURFACES.technicalTextile,
  },
  {
    id: "teca-blu-glitter",
    name: "Teca Blu Glitter",
    subtitle: "Blau Glitter",
    category: "Sonstige",
    swatchHex: "#2A3A78",
    ...LEATHER_TEXTURES.performance,
    ...LEATHER_SURFACES.technicalTextile,
    metalness: 0.3, // glitter coating, not an organic hide
  },
  {
    id: "teca-rosa",
    name: "Teca Rosa",
    subtitle: "Rosa",
    category: "Sonstige",
    swatchHex: "#E8B3B3",
    ...LEATHER_TEXTURES.performance,
    ...LEATHER_SURFACES.technicalTextile,
  },
  {
    id: "teca-grigia",
    name: "Teca Grigia",
    subtitle: "Grau",
    category: "Sonstige",
    swatchHex: "#8A8D92",
    ...LEATHER_TEXTURES.performance,
    ...LEATHER_SURFACES.technicalTextile,
  },
  {
    id: "teca-bianco",
    name: "Teca Bianco",
    subtitle: "Weiß",
    category: "Sonstige",
    swatchHex: "#ECE8DF",
    ...LEATHER_TEXTURES.performance,
    ...LEATHER_SURFACES.technicalTextile,
  },
  {
    id: "teca-blu",
    name: "Teca Blu",
    subtitle: "Blau",
    category: "Sonstige",
    swatchHex: "#1F2F55",
    ...LEATHER_TEXTURES.performance,
    ...LEATHER_SURFACES.technicalTextile,
  },
  {
    id: "teca-nero",
    name: "Teca Nero",
    subtitle: "Schwarz",
    category: "Sonstige",
    swatchHex: "#1A1B1F",
    ...LEATHER_TEXTURES.performance,
    ...LEATHER_SURFACES.technicalTextile,
  },
  {
    id: "squillo-beige",
    name: "Squillo Beige",
    subtitle: "Beige",
    category: "Sonstige",
    swatchHex: "#C7B08A",
    ...LEATHER_TEXTURES.softtouch,
    ...LEATHER_SURFACES.pebbled,
  },
  {
    id: "squillo-blu",
    name: "Squillo Blu",
    subtitle: "Blau",
    category: "Sonstige",
    swatchHex: "#1F2F55",
    ...LEATHER_TEXTURES.softtouch,
    ...LEATHER_SURFACES.pebbled,
  },
  {
    id: "nine-grigio",
    name: "Nine Grigio",
    subtitle: "Grau",
    category: "Sonstige",
    swatchHex: "#7A7A7C",
    ...LEATHER_TEXTURES.softtouch,
    ...LEATHER_SURFACES.pebbled,
  },
  {
    id: "nine-nero",
    name: "Nine Nero",
    subtitle: "Schwarz",
    category: "Sonstige",
    swatchHex: "#1A1B1F",
    ...LEATHER_TEXTURES.softtouch,
    ...LEATHER_SURFACES.pebbled,
  },
];

// Dynamic Color Swatches (Derived from Authentic Catalog Swatches)
export const COLOR_SWATCHES: ColorSwatchConfig[] = [
  { id: "fuxia", name: "Fuxia", hex: "#F96BAA" },
  { id: "rosso", name: "Rosso", hex: "#C8202B" },
  { id: "bordeaux", name: "Bordeaux", hex: "#5A1422" },
  { id: "rosa", name: "Rosa", hex: "#F0C9CF" },
  { id: "beige", name: "Beige", hex: "#FFF9E2" },
  { id: "bianco", name: "Bianco", hex: "#FFFFFF" },
  { id: "marrone", name: "Marrone", hex: "#7A4A2B" },
  { id: "testa-di-moro", name: "Testa di Moro", hex: "#3B251A" },
  { id: "grigio", name: "Grigio", hex: "#6B6E74" },
  { id: "blu-corallo", name: "Blu Corallo", hex: "#2C5B8F" },
  { id: "blu-classico", name: "Blu Classico", hex: "#1C2A48" },
  { id: "nero", name: "Nero", hex: "#15161A" },
  { id: "gold", name: "Gold", hex: "#E6C35C", metallic: true },
  { id: "silver", name: "Silver", hex: "#C0C0C0", metallic: true },
  { id: "marrone-scuro", name: "Marrone Scuro", hex: "#4A2C1A" },
  { id: "marrone", name: "Marrone", hex: "#8B5A2B" },
  { id: "rosa", name: "Rosa", hex: "#E8B3B3" },
  { id: "mars", name: "Mars", hex: "#C68642" },
  { id: "ebano", name: "Ebano", hex: "#5A3A26" },
  { id: "petra", name: "Petra", hex: "#B59F7C" },
  { id: "grigio-fumo", name: "Grigio Fumo", hex: "#5E5E62" },
  { id: "belize", name: "Belize", hex: "#93A9BF" },
  { id: "blu-notte", name: "Blu Notte", hex: "#1A2240" },
  { id: "nero", name: "Nero", hex: "#1A1B1F" },
  { id: "timberland", name: "Timberland", hex: "#C69C52" },
  { id: "blu", name: "Blu", hex: "#20293B" },
  { id: "blu", name: "Blu", hex: "#1F2F55" },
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
  allowedMaterials: string[]; // ids from LEATHER_TYPES
  allowedColors: string[]; // Hex codes referencing COLOR_REGISTRY
}

export interface ShoeCatalogItem {
  id: string;
  name: string;
  modelUrl: string; // URL to .glb file in /models/...
  /** Part-border cleanup generated by `pnpm models:seams` (optional). */
  seamMapUrl?: string;
  /**
   * Show the lining (inside of the shoe) as clean leather in this part's
   * colour instead of the model's blotchy baked texture. Use for models whose
   * baked lining mixes colours.
   */
  liningMatchesPart?: string;
  /**
   * Lining behind these parts keeps the model's look instead (straps, the
   * tongue): their lining is mostly hidden, and a stray piece in the clean
   * colour would show as a bright patch.
   */
  liningKeepParts?: string[];
  initialCameraPosition: [number, number, number];
  parts: ShoePartConfig[];
}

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
/**
 * Models built to the "Shoe 3D Model Specification" name every mesh after
 * its part (`vamp`, `quarter_lateral`, `toe_cap`, ...), so they need no
 * per-model mesh list. Register one with:
 *   SHOE_MODEL_MESHES.myModel = specMeshes(shoeConfigs.myModel)
 * Check deliveries first with `pnpm models:validate`.
 */
export const SPEC_MESH_PREFIX = "spec:";
const SPEC_PART_NAMES: Record<string, string> = {
  vamp: "vamp",
  toeCap: "toe_cap",
  quarter: "quarter",
  quarterOverlays: "quarter_overlay",
  eyestays: "eyestay",
  tongue: "tongue",
  collar: "collar",
  heelTab: "heel_tab",
  heelCounter: "heel_counter",
  mudguard: "mudguard",
  foxing: "foxing",
  saddle: "saddle",
  laces: "laces",
};
export function specMeshes(partIds: string[]): Record<string, string[]> {
  return Object.fromEntries(
    partIds
      .filter((id) => SPEC_PART_NAMES[id])
      .map((id) => [id, [`${SPEC_MESH_PREFIX}${SPEC_PART_NAMES[id]}`]])
  );
}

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
    foxing: ["shoe_node_c8e1baca-226b-46be-9c2f-45fe1cc65a00"],
    quarter: ["shoe_part_4", "shoe_part_9", "shoe_part_15", "shoe_part_16", "shoe_part_17"],
    collar: ["shoe_part_6", "shoe_part_3"],
    quarterOverlays: ["shoe_part_10"],
    saddle: ["shoe_part_new_0"],
    toeCap: ["shoe_part_11"],
    toeBox: ["shoe_part_14"],
    laces: ["shoe_part_1"],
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
  seamMapUrl: "/models/PALERMO.seams.json",
  initialCameraPosition: [2.4, 1.2, 2.8],
  parts: getModelParts("palermo"),
};

// Specific Shoe Model Configurations
export const SIENA_SHOE: ShoeCatalogItem = {
  id: "shoe-2",
  name: "SIENA",
  modelUrl: "/models/2.glb",
  seamMapUrl: "/models/2.seams.json",
  initialCameraPosition: [2.4, 1.2, 2.8],
  parts: getModelParts("siena"),
};

export const MILANO_SHOE: ShoeCatalogItem = {
  id: "shoe-3",
  name: "MILANO",
  modelUrl: "/models/3.glb",
  seamMapUrl: "/models/3.seams.json",
  initialCameraPosition: [2.4, 1.2, 2.8],
  parts: getModelParts("milano"),
};

export const VERONA_SHOE: ShoeCatalogItem = {
  id: "shoe-4",
  name: "VERONA",
  modelUrl: "/models/4.2.glb",
  seamMapUrl: "/models/4.2.seams.json",
  initialCameraPosition: [2.4, 1.2, 2.8],
  parts: getModelParts("verona"),
};
export const AQUA_SHOE: ShoeCatalogItem = {
  id: "shoe-5",
  name: "AQUA",
  modelUrl: "/models/5.glb",
  liningMatchesPart: "collar",
  liningKeepParts: ["laces", "vamp"],
  seamMapUrl: "/models/5.seams.json",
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
