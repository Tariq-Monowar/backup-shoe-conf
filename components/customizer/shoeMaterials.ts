import * as THREE from "three";
import {
  LACE_PART_ID,
  LEATHER_SURFACES,
  LEATHER_TYPES,
  isMetallicColor,
  laceMaterialFor,
  type CustomizerPartState,
  type LeatherTypeConfig,
} from "@/data/customizerConfig";
import { getLoadedLeatherMaps, loadLeatherMaps, type LeatherMaps } from "./leatherTextureLoader";
import { measureModelColor } from "./modelColors";
import { LINING_SEGMENT, enablePartClip } from "./partSeams";
import {
  applyTriplanarLeather,
  bindTriplanarSpace,
  resetTriplanarLeatherMaps,
  setTriplanarLeather,
} from "./triplanarShader";

/**
 * Materials of the shoe meshes.
 *
 * A mesh can be split into segments by its seam map (see partSeams.ts):
 * segment 0 is the mesh itself, segment k > 0 holds triangles that belong
 * to the part of mesh `segments[k]`. Each segment shows either the model's
 * own baked look, or a leather material for the part's current selection.
 * Materials are created on first use and reused afterwards.
 */

/** Per-mesh bookkeeping, stored on `mesh.userData`. */
export interface ShoeMeshData {
  /** The model's own (baked) material, cloned so the GLTF cache is never touched. */
  originalMaterial?: THREE.Material;
  /** Segment labels (mesh names used for part matching), indexed by material index. */
  segments: string[];
  segmentMaterials: {
    leather?: THREE.MeshPhysicalMaterial;
    /** Copy of the original for segments > 0, so highlights don't leak between segments. */
    original?: THREE.Material;
  }[];
  /** The geometry was rebuilt by us (not shared with the GLTF cache). */
  ownsGeometry: boolean;
  /** Typical colour of the mesh's own baked texture (see modelColors.ts). */
  modelColor?: THREE.Color;
}

export const meshData = (mesh: THREE.Object3D) => mesh.userData as ShoeMeshData;

/** colorHex values that mean "show the model's own baked look". */
const MODEL_LOOK = new Set(["model", "default"]);
/** colorHex values that mean "use the leather's catalogue colour". */
const CATALOGUE_COLOR = new Set(["", "original", "texture"]);

const HIGHLIGHT_COLOR = new THREE.Color("#00E5FF");
const HIGHLIGHT_INTENSITY = 0.45;

// ---------------------------------------------------------------------------
// Entry point
// ---------------------------------------------------------------------------

/** The leather a part shows in its "model" look: smooth calfskin in the model's colour. */
const MODEL_LOOK_LEATHER = LEATHER_TYPES.find((l) => l.category === "Kalbleder Vitello") ?? LEATHER_TYPES[0];

/**
 * The material for one segment of a mesh, given its part's current selection
 * (undefined when the mesh belongs to no customizable part).
 *
 * - Lining split off by the seam map: the shoe's lining colour, if set.
 * - No part (sole, ...): the model's own baked look.
 * - "model" colour: clean leather in the colour the model has there, so no
 *   blurry baked texture or neighbouring colour shows at the borders.
 * - Otherwise: the selected leather and colour.
 */
export function materialForSegment(
  mesh: THREE.Mesh,
  segment: number,
  partId: string | undefined,
  selection: CustomizerPartState | undefined,
  shoeRoot: THREE.Object3D,
  liningColor?: THREE.Color
): THREE.Material | undefined {
  // Lining: clean leather in the shoe's lining colour when it has one
  // (ShoeCatalogItem.liningMatchesPart), otherwise the model's own look.
  if (meshData(mesh).segments[segment] === LINING_SEGMENT) {
    if (!liningColor) return getOriginalMaterial(mesh, segment);
    return leatherMaterial(mesh, segment, undefined, MODEL_LOOK_LEATHER, `#${liningColor.getHexString()}`, shoeRoot);
  }

  if (!selection) return getOriginalMaterial(mesh, segment);

  if (MODEL_LOOK.has(selection.colorHex)) {
    const color = modelColorOf(shoeRoot, meshData(mesh).segments[segment]);
    if (!color) return getOriginalMaterial(mesh, segment);
    return leatherMaterial(mesh, segment, partId, MODEL_LOOK_LEATHER, `#${color.getHexString()}`, shoeRoot);
  }

  const swatch = LEATHER_TYPES.find((l) => l.id === selection.materialId) ?? LEATHER_TYPES[0];
  // Gold / silver from the colour palette means metallic foil, not yellow or grey dye.
  const finished = isMetallicColor(selection.colorHex) ? { ...swatch, ...LEATHER_SURFACES.metallicFoil } : swatch;
  return leatherMaterial(mesh, segment, partId, finished, selection.colorHex, shoeRoot);
}

function leatherMaterial(
  mesh: THREE.Mesh,
  segment: number,
  partId: string | undefined,
  swatch: LeatherTypeConfig,
  colorHex: string,
  shoeRoot: THREE.Object3D
): THREE.MeshPhysicalMaterial {
  const leather = partId === LACE_PART_ID ? laceMaterialFor(swatch) : swatch;
  const material = getLeatherMaterial(mesh, segment, shoeRoot);
  configureLeather(material, leather, colorHex);
  return material;
}

/** Model colour of the mesh named `meshName`, as measured by prepareShoeScene. */
function modelColorOf(shoeRoot: THREE.Object3D, meshName: string): THREE.Color | undefined {
  return (shoeRoot.userData.modelColors as Map<string, THREE.Color> | undefined)?.get(meshName);
}

/** Flashes a material (selection feedback). */
export function setHighlight(material: THREE.Material | undefined, active: boolean): void {
  const mat = material as THREE.MeshStandardMaterial | undefined;
  if (!mat?.emissive) return;
  if (active) mat.emissive.copy(HIGHLIGHT_COLOR);
  else mat.emissive.setRGB(0, 0, 0);
  mat.emissiveIntensity = active ? HIGHLIGHT_INTENSITY : 0;
}

/** Sets up `mesh.userData` and shows the model's own look on every segment. */
export function initMeshMaterials(mesh: THREE.Mesh, segments: string[], ownsGeometry: boolean): void {
  const data: ShoeMeshData = { segments, segmentMaterials: segments.map(() => ({})), ownsGeometry };
  const source = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material;
  if (source) {
    data.originalMaterial = source.clone();
    data.originalMaterial.name = source.name.replace(/tripo_/gi, "shoe_");
    enablePartClip(data.originalMaterial);
    data.modelColor = measureModelColor(mesh, data.originalMaterial) ?? undefined;
  }
  mesh.userData = data;
  if (!data.originalMaterial) return;
  mesh.material =
    segments.length === 1
      ? data.originalMaterial
      : segments.map((_, segment) => getOriginalMaterial(mesh, segment) as THREE.Material);
}

/** Frees the materials (and rebuilt geometry) created for a mesh. */
export function disposeMeshResources(mesh: THREE.Object3D): void {
  const data = mesh.userData as Partial<ShoeMeshData>;
  data.originalMaterial?.dispose();
  data.segmentMaterials?.forEach((slot) => {
    slot.leather?.dispose();
    slot.original?.dispose();
  });
  if (data.ownsGeometry) (mesh as THREE.Mesh).geometry.dispose();
}

// ---------------------------------------------------------------------------
// Original (baked) look
// ---------------------------------------------------------------------------

function getOriginalMaterial(mesh: THREE.Mesh, segment: number): THREE.Material | undefined {
  const data = meshData(mesh);
  if (segment === 0 || !data.originalMaterial) return data.originalMaterial;
  const slot = data.segmentMaterials[segment];
  if (!slot.original) {
    slot.original = data.originalMaterial.clone();
    enablePartClip(slot.original);
  }
  return slot.original;
}

// ---------------------------------------------------------------------------
// Leather
// ---------------------------------------------------------------------------

/**
 * The segment's leather material. It keeps the model's baked normal map
 * (stitching, edges, creases) and AO map, and adds the leather grain on top
 * in the triplanar shader.
 */
function getLeatherMaterial(mesh: THREE.Mesh, segment: number, shoeRoot: THREE.Object3D): THREE.MeshPhysicalMaterial {
  const slot = meshData(mesh).segmentMaterials[segment];
  if (slot.leather) return slot.leather;

  const original = meshData(mesh).originalMaterial as THREE.MeshStandardMaterial | undefined;
  const material = new THREE.MeshPhysicalMaterial({ side: original?.side ?? THREE.FrontSide });
  material.name = `${original?.name ?? mesh.name}_leather_${segment}`;
  if (original?.normalMap) {
    material.normalMap = original.normalMap;
    material.normalScale.copy(original.normalScale);
  }
  if (original?.aoMap) {
    material.aoMap = original.aoMap;
    material.aoMapIntensity = original.aoMapIntensity;
  }

  applyTriplanarLeather(material);
  enablePartClip(material);
  bindTriplanarSpace(material, mesh, shoeRoot);

  slot.leather = material;
  return material;
}

function configureLeather(material: THREE.MeshPhysicalMaterial, leather: LeatherTypeConfig, colorHex: string): void {
  // Colour: a picked palette colour always tints. Without one, "tint" leathers
  // use their catalogue colour and "natural" ones keep the photo's colour.
  const useCatalogueColor = CATALOGUE_COLOR.has(colorHex);
  const tint = leather.albedoMode === "tint" || !useCatalogueColor;
  if (tint) material.color.set(useCatalogueColor ? leather.swatchHex : colorHex);
  else material.color.setRGB(1, 1, 1);

  material.roughness = leather.roughness;
  material.metalness = leather.metalness;
  material.sheen = leather.sheen;
  material.sheenRoughness = leather.sheenRoughness;
  material.sheenColor.setRGB(1, 1, 1).lerp(material.color, leather.sheenTint);

  // Everything driven by the height map scales with that map's relief.
  setTriplanarLeather(material, {
    triplanarScale: leather.triplanarScale,
    bumpScale: leather.bumpScale * leather.relief,
    tint: tint ? 1 : 0,
    grainRoughness: leather.grainRoughness * leather.relief,
    cavity: leather.cavity * leather.relief,
    antiTiling: leather.antiTiling,
  });

  applyLeatherMaps(material, leather);
}

/**
 * Applies the leather's texture maps: instantly when cached, otherwise once
 * loaded (and only if the material still shows that leather by then).
 */
function applyLeatherMaps(material: THREE.MeshPhysicalMaterial, leather: LeatherTypeConfig): void {
  const mapsKey = `${leather.albedoMap}|${leather.bumpMap}`;
  if (material.userData.mapsKey === mapsKey) return;
  material.userData.mapsKey = mapsKey;

  const setMaps = (maps: LeatherMaps) =>
    setTriplanarLeather(material, {
      albedoMap: maps.albedo,
      surfaceMap: maps.surface,
      surfaceGradScale: maps.surfaceGradScale,
    });

  const cached = getLoadedLeatherMaps(leather);
  if (cached) {
    setMaps(cached);
    return;
  }
  resetTriplanarLeatherMaps(material);
  loadLeatherMaps(leather)
    .then((maps) => {
      if (material.userData.mapsKey === mapsKey) setMaps(maps);
    })
    .catch(() => {
      // Already logged by the loader; the grain stays neutral.
    });
}
