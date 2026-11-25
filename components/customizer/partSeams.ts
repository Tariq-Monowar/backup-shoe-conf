import { use } from "react";
import * as THREE from "three";

/**
 * Runtime side of scripts/build-part-seams.mjs: clean, smooth part borders.
 *
 * The models' own part split is noisy (torn edges, slivers in seams). The seam
 * map holds a smoothed version of it:
 *
 *  - `reassign`: whole triangles that belong to another part.
 *  - `crossing`: triangles the smoothed border runs through. Each is drawn
 *    once per part involved, with a per-corner "part field" (> 0 where that
 *    part wins). The fragment shader discards where its field is < 0. For
 *    two parts the fields are exact opposites, so every pixel is drawn
 *    exactly once, and the border is a smooth curve cut at pixel precision
 *    rather than along triangle edges.
 *
 * Nothing is moved between meshes: a segment is a geometry group whose
 * material is the target part's when customised, and the mesh's own baked
 * material otherwise. "Model" colours therefore look exactly as before.
 */

export interface SeamMapEntry {
  /** target mesh -> [firstTriangle, count, ...] */
  reassign?: Record<string, number[]>;
  /** part mesh -> clipped copies: triangle ranges + 3 Int8 corner fields per triangle (base64). */
  crossing?: Record<string, { tris: number[]; field: string }>;
}

export interface SeamMap {
  version: 3;
  meshes: Record<string, SeamMapEntry>;
}

const PART_FIELD = "partField";

/** Segment label of the inner surfaces (lining, insole, back of the tongue); see build-part-seams.mjs. */
export const LINING_SEGMENT = "__lining";

// ---------------------------------------------------------------------------
// Loading
// ---------------------------------------------------------------------------

const seamMapCache = new Map<string, Promise<SeamMap | null>>();

function fetchSeamMap(url: string): Promise<SeamMap | null> {
  let promise = seamMapCache.get(url);
  if (!promise) {
    promise = fetch(url)
      .then(async (res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const map = (await res.json()) as SeamMap;
        if (map.version !== 3) throw new Error(`unsupported seam map version ${map.version}`);
        return map;
      })
      .catch((err) => {
        // Optional asset: without it the model still renders, just uncleaned.
        console.warn(`[seams] ${url} unavailable, rendering raw part borders`, err);
        return null;
      });
    seamMapCache.set(url, promise);
  }
  return promise;
}

/** Suspends until the seam map is loaded. Returns null when there is none. */
export function useSeamMap(url: string | undefined): SeamMap | null {
  return url ? use(fetchSeamMap(url)) : null;
}

function decodeInt8(b64: string): Int8Array {
  const bin = atob(b64);
  const out = new Int8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = (bin.charCodeAt(i) << 24) >> 24;
  return out;
}

function* expandRanges(ranges: number[]): Generator<number> {
  for (let i = 0; i < ranges.length; i += 2) {
    for (let t = ranges[i]; t < ranges[i] + ranges[i + 1]; t++) yield t;
  }
}

// ---------------------------------------------------------------------------
// Geometry
// ---------------------------------------------------------------------------

/** A seam map entry, decoded against one mesh's triangles. */
interface SeamPlan {
  /** Segment labels: [0] is the mesh itself, then every other part it touches. */
  labels: string[];
  /** Segment of each whole (non-border) triangle. */
  owner: Uint16Array;
  /** Triangles the border runs through; drawn as clipped copies instead. */
  isBorder: Uint8Array;
  /** One clipped copy per (part, border triangle), with 3 corner fields each. */
  copies: { segment: number; triangles: number[]; cornerFields: Int8Array }[];
}

function planSeams(meshName: string, triCount: number, entry: SeamMapEntry): SeamPlan {
  const labels = [meshName];
  const segmentOf = (name: string) => {
    const i = labels.indexOf(name);
    return i === -1 ? labels.push(name) - 1 : i;
  };

  const owner = new Uint16Array(triCount);
  for (const [target, ranges] of Object.entries(entry.reassign ?? {})) {
    const segment = segmentOf(target);
    for (const t of expandRanges(ranges)) if (t < triCount) owner[t] = segment;
  }

  const isBorder = new Uint8Array(triCount);
  const copies: SeamPlan["copies"] = [];
  for (const [part, data] of Object.entries(entry.crossing ?? {})) {
    const triangles = [...expandRanges(data.tris)].filter((t) => t < triCount);
    for (const t of triangles) isBorder[t] = 1;
    copies.push({ segment: segmentOf(part), triangles, cornerFields: decodeInt8(data.field) });
  }

  return { labels, owner, isBorder, copies };
}

type AnyAttribute = THREE.BufferAttribute | THREE.InterleavedBufferAttribute;
type TypedArrayCtor = { new (length: number): THREE.TypedArray };

/**
 * Copies `attr` into a plain attribute of the same component type, then
 * appends a copy of each vertex listed in `duplicates`. Handles the
 * interleaved, quantised attributes that meshopt-compressed GLBs decode into.
 */
function withDuplicatedVertices(attr: AnyAttribute, duplicates: Uint32Array): THREE.BufferAttribute {
  const size = attr.itemSize;
  const interleaved = (attr as THREE.InterleavedBufferAttribute).isInterleavedBufferAttribute
    ? (attr as THREE.InterleavedBufferAttribute)
    : null;
  const src = interleaved ? interleaved.data.array : (attr as THREE.BufferAttribute).array;
  const stride = interleaved ? interleaved.data.stride : size;
  const offset = interleaved ? interleaved.offset : 0;

  const out = new (src.constructor as TypedArrayCtor)((attr.count + duplicates.length) * size);
  const copyVertex = (from: number, to: number) => {
    for (let c = 0; c < size; c++) out[to * size + c] = src[from * stride + offset + c];
  };
  for (let v = 0; v < attr.count; v++) copyVertex(v, v);
  duplicates.forEach((v, i) => copyVertex(v, attr.count + i));
  return new THREE.BufferAttribute(out, size, attr.normalized);
}

/**
 * Rebuilds `mesh.geometry` from its seam map entry and returns the segment
 * labels (mesh names), indexed by geometry group / material index.
 *
 * Whole triangles keep their vertices. Each clipped copy of a border triangle
 * gets three new vertices, because the part field differs per copy.
 */
export function applySeams(mesh: THREE.Mesh, entry: SeamMapEntry | undefined): string[] {
  const source = mesh.geometry;
  if (!entry || !source.index) return [mesh.name];

  const index = source.index.array;
  const plan = planSeams(mesh.name, index.length / 3, entry);
  const vertexCount = source.attributes.position.count;
  const copyCount = plan.copies.reduce((n, copy) => n + copy.triangles.length, 0);

  // New vertices for the clipped copies, and the part field of every vertex
  // (1 for the original vertices: fully inside their segment).
  const duplicates = new Uint32Array(copyCount * 3);
  const field = new Int8Array(vertexCount + copyCount * 3).fill(127);
  let k = 0;
  for (const copy of plan.copies) {
    copy.triangles.forEach((t, i) => {
      for (let corner = 0; corner < 3; corner++, k++) {
        duplicates[k] = index[t * 3 + corner];
        field[vertexCount + k] = copy.cornerFields[i * 3 + corner];
      }
    });
  }

  // Index buffer grouped by segment: whole triangles first, then the copies.
  const bySegment: number[][] = plan.labels.map(() => []);
  for (let t = 0; t < plan.owner.length; t++) {
    if (!plan.isBorder[t]) bySegment[plan.owner[t]].push(index[t * 3], index[t * 3 + 1], index[t * 3 + 2]);
  }
  let nextVertex = vertexCount;
  for (const copy of plan.copies) {
    for (let i = 0; i < copy.triangles.length * 3; i++) bySegment[copy.segment].push(nextVertex++);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.name = source.name;
  for (const [name, attr] of Object.entries(source.attributes)) {
    geometry.setAttribute(name, withDuplicatedVertices(attr, duplicates));
  }
  geometry.setAttribute(PART_FIELD, new THREE.BufferAttribute(field, 1, true));

  const newIndex = new Uint32Array(bySegment.reduce((n, list) => n + list.length, 0));
  let start = 0;
  bySegment.forEach((list, segment) => {
    newIndex.set(list, start);
    geometry.addGroup(start, list.length, segment);
    start += list.length;
  });
  geometry.setIndex(new THREE.BufferAttribute(newIndex, 1));
  if (source.boundingBox) geometry.boundingBox = source.boundingBox.clone();
  if (source.boundingSphere) geometry.boundingSphere = source.boundingSphere.clone();

  mesh.geometry = geometry;
  return plan.labels;
}

/** Part field at a raycast hit (1 = fully inside the hit segment's part). */
export function partFieldAt(hit: THREE.Intersection): number {
  const geo = (hit.object as THREE.Mesh).geometry as THREE.BufferGeometry | undefined;
  const attr = geo?.getAttribute(PART_FIELD);
  if (!attr || !hit.face || !hit.barycoord) return 1;
  const { a, b, c } = hit.face;
  return attr.getX(a) * hit.barycoord.x + attr.getX(b) * hit.barycoord.y + attr.getX(c) * hit.barycoord.z;
}

// ---------------------------------------------------------------------------
// Material
// ---------------------------------------------------------------------------

/**
 * Makes a material discard fragments outside its part (negative part field).
 * Chains with any existing onBeforeCompile (e.g. the triplanar leather shader).
 * Geometry without the attribute reads 0, so nothing is discarded there.
 */
const clippedMaterials = new WeakSet<THREE.Material>();

export function enablePartClip(material: THREE.Material): void {
  // WeakSet, not userData: Material.clone() copies userData but not onBeforeCompile.
  if (clippedMaterials.has(material)) return;
  clippedMaterials.add(material);

  const previous = material.onBeforeCompile.bind(material);
  const previousKey = material.customProgramCacheKey.bind(material);

  material.onBeforeCompile = (shader, renderer) => {
    previous(shader, renderer);
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", `#include <common>\nattribute float ${PART_FIELD};\nvarying float vPartField;`)
      .replace("#include <begin_vertex>", `#include <begin_vertex>\nvPartField = ${PART_FIELD};`);
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying float vPartField;")
      .replace("#include <clipping_planes_fragment>", "#include <clipping_planes_fragment>\nif ( vPartField < 0.0 ) discard;");
  };
  material.customProgramCacheKey = () => `${previousKey()}|partclip`;
  material.needsUpdate = true;
}
