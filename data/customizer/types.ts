export interface LeatherTypeConfig {
  id: string;
  name: string;
  subtitle?: string;
  category:
    | "Kalbleder Vitello"
    | "Nappa (Weiches Glattleder)"
    | "Softvelour Leder"
    | "Nubukleder"
    | "Hirschleder"
    | "Sonstige"
    | "Gummisohle";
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
  meshNames: string[];
  defaultMaterialId: string;
  defaultColorHex: string;
  allowedMaterials: string[];
  allowedColors: string[];
}

export interface ShoeCatalogItem {
  id: string;
  name: string;
  modelUrl: string;
  initialCameraPosition?: [number, number, number];
  parts: ShoePartConfig[];
}

export interface MasterPartDefinition {
  id: string;
  name: string;
  meshNames?: string[];
  defaultMaterialId?: string;
  defaultColorHex?: string;
}

export interface ShoeModelDefinition {
  id: string;
  name: string;
  modelUrl: string;
  initialCameraPosition?: [number, number, number];
  partIds: string[];
  meshMap: Record<string, string[]>;
}
