import * as THREE from "three";

/**
 * A mesh's "model" look as one clean colour, measured from its baked texture.
 *
 * The baked textures are blurry and carry old panel colours across part
 * borders (a white stripe painted a few millimetres into the black panel next
 * to it). Showing a part as clean leather in its typical colour avoids both.
 * "Typical" is the median of the baked texture over the triangles in
 * question: robust to stitching, shading and neighbouring colours bleeding
 * in at the edges.
 */

const SAMPLE_SIZE = 128; // texture is read at this resolution
const MAX_SAMPLES = 3000; // triangles sampled per geometry group

let canvas: HTMLCanvasElement | null = null;

/** sRGB bytes of the material's base colour texture, downsampled; null if it has none. */
function readTexture(material: THREE.Material | undefined): Uint8ClampedArray | null {
  const standard = material as THREE.MeshStandardMaterial | undefined;
  const image = standard?.map?.image as (CanvasImageSource & { width: number; height: number }) | undefined;
  if (!image?.width || typeof document === "undefined") return null;

  canvas ??= document.createElement("canvas");
  canvas.width = canvas.height = SAMPLE_SIZE;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;
  ctx.drawImage(image, 0, 0, SAMPLE_SIZE, SAMPLE_SIZE);
  return ctx.getImageData(0, 0, SAMPLE_SIZE, SAMPLE_SIZE).data;
}

type Samples = [number[], number[], number[]];

/**
 * Adds the baked colour under (a sample of) the triangles of geometry group
 * `groupIndex` to `samples`. `keep` filters triangles by their world-space
 * centre.
 */
function sampleGroup(
  mesh: THREE.Mesh,
  material: THREE.Material | undefined,
  groupIndex: number,
  samples: Samples,
  keep?: (center: THREE.Vector3) => boolean
): void {
  const pixels = readTexture(material);
  const uv = mesh.geometry.getAttribute("uv");
  const position = mesh.geometry.getAttribute("position");
  const index = mesh.geometry.index;
  if (!pixels || !uv || !index) return;

  const group = mesh.geometry.groups[groupIndex] ?? (groupIndex === 0 ? { start: 0, count: index.count } : null);
  if (!group) return;

  const center = new THREE.Vector3();
  const corner = new THREE.Vector3();
  const tint = (material as THREE.MeshStandardMaterial).color;
  const triangles = group.count / 3;
  const step = Math.max(1, Math.floor(triangles / MAX_SAMPLES));
  for (let t = 0; t < triangles; t += step) {
    let u = 0, v = 0;
    center.set(0, 0, 0);
    for (let c = 0; c < 3; c++) {
      const vertex = index.getX(group.start + t * 3 + c);
      u += uv.getX(vertex) / 3;
      v += uv.getY(vertex) / 3;
      if (keep) center.add(corner.fromBufferAttribute(position, vertex).divideScalar(3));
    }
    if (keep && !keep(center.applyMatrix4(mesh.matrixWorld))) continue;

    // glTF textures are not flipped: uv (0, 0) is the image's top-left pixel.
    const x = THREE.MathUtils.euclideanModulo(Math.floor(u * SAMPLE_SIZE), SAMPLE_SIZE);
    const y = THREE.MathUtils.euclideanModulo(Math.floor(v * SAMPLE_SIZE), SAMPLE_SIZE);
    const o = (y * SAMPLE_SIZE + x) * 4;
    samples[0].push((pixels[o] / 255) * tint.r);
    samples[1].push((pixels[o + 1] / 255) * tint.g);
    samples[2].push((pixels[o + 2] / 255) * tint.b);
  }
}

function medianColor(samples: Samples): THREE.Color | null {
  if (!samples[0].length) return null;
  const median = (values: number[]) => values.sort((a, b) => a - b)[values.length >> 1];
  return new THREE.Color().setRGB(median(samples[0]), median(samples[1]), median(samples[2]), THREE.SRGBColorSpace);
}

/** Median baked colour over the mesh's own triangles (geometry group 0), or null without a texture. */
export function measureModelColor(mesh: THREE.Mesh, material: THREE.Material | undefined): THREE.Color | null {
  const samples: Samples = [[], [], []];
  sampleGroup(mesh, material, 0, samples);
  return medianColor(samples);
}
