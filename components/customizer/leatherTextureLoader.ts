import * as THREE from "three";
import type { LeatherMapSet } from "@/data/customizerConfig";

/**
 * Loads leather map pairs (albedo + grayscale height) and prepares them for
 * the triplanar shader.
 *
 * The height map is turned into a "surface map" once, on load:
 *   R, G = dH/du, dH/dv (central differences, wrapped, encoded around 0.5)
 *   B    = height
 * One texture fetch then gives the shader both the height and its gradient.
 * Derivative maps also filter correctly under mipmapping and quilt blending,
 * which raw height + screen-space dFdx does not.
 *
 * The catalogue has a fixed, small set of map pairs (~12), so every pair stays
 * cached for the session; no eviction is needed.
 */

export interface LeatherMaps {
  albedo: THREE.Texture;
  surface: THREE.DataTexture;
  /** Multiply (RG - 0.5) by this to get height change per UV unit. */
  surfaceGradScale: number;
}

type MapSource = Pick<LeatherMapSet, "albedoMap" | "bumpMap">;

/** Encoding gain for per-texel slopes; ±0.25 height per texel fills the 8-bit range. */
const GRADIENT_GAIN = 2;
const ANISOTROPY = 8;

const imageLoader = new THREE.ImageLoader();
const pending = new Map<string, Promise<LeatherMaps>>();
const ready = new Map<string, LeatherMaps>();

const keyOf = (src: MapSource) => `${src.albedoMap}|${src.bumpMap}`;

function makeAlbedoTexture(image: HTMLImageElement): THREE.Texture {
  const tex = new THREE.Texture(image);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  // Same orientation as the surface map built from raw pixel rows below.
  tex.flipY = false;
  tex.anisotropy = ANISOTROPY;
  tex.needsUpdate = true;
  return tex;
}

function makeSurfaceTexture(image: HTMLImageElement): Pick<LeatherMaps, "surface" | "surfaceGradScale"> {
  const { width: w, height: h } = image;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("2D canvas unavailable");
  ctx.drawImage(image, 0, 0);
  const px = ctx.getImageData(0, 0, w, h).data;

  const height = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) height[i] = px[i * 4] / 255;

  const out = new Uint8Array(w * h * 4);
  const encode = (slope: number) => Math.max(0, Math.min(255, Math.round((0.5 + slope * GRADIENT_GAIN) * 255)));

  for (let y = 0; y < h; y++) {
    const up = ((y + 1) % h) * w;
    const down = ((y - 1 + h) % h) * w;
    const row = y * w;
    for (let x = 0; x < w; x++) {
      const right = (x + 1) % w;
      const left = (x - 1 + w) % w;
      const o = (row + x) * 4;
      out[o] = encode((height[row + right] - height[row + left]) * 0.5);
      out[o + 1] = encode((height[up + x] - height[down + x]) * 0.5);
      out[o + 2] = px[(row + x) * 4];
      out[o + 3] = 255;
    }
  }

  const surface = new THREE.DataTexture(out, w, h, THREE.RGBAFormat);
  surface.colorSpace = THREE.NoColorSpace;
  surface.wrapS = surface.wrapT = THREE.RepeatWrapping;
  surface.magFilter = THREE.LinearFilter;
  surface.minFilter = THREE.LinearMipmapLinearFilter;
  surface.generateMipmaps = true;
  surface.anisotropy = ANISOTROPY;
  surface.needsUpdate = true;

  // slope/texel = (enc - 0.5) / GAIN; per UV unit multiply by texels per unit (w).
  return { surface, surfaceGradScale: w / GRADIENT_GAIN };
}

/** Already-loaded maps, or undefined. Lets the scene apply cached maps without a frame of flicker. */
export function getLoadedLeatherMaps(src: MapSource): LeatherMaps | undefined {
  return ready.get(keyOf(src));
}

export function loadLeatherMaps(src: MapSource): Promise<LeatherMaps> {
  const key = keyOf(src);
  const existing = pending.get(key);
  if (existing) return existing;

  const promise = Promise.all([
    imageLoader.loadAsync(src.albedoMap),
    imageLoader.loadAsync(src.bumpMap),
  ]).then(([albedoImage, heightImage]) => {
    const maps: LeatherMaps = { albedo: makeAlbedoTexture(albedoImage), ...makeSurfaceTexture(heightImage) };
    ready.set(key, maps);
    return maps;
  });

  // Drop failed loads so a later selection can retry.
  promise.catch((err) => {
    pending.delete(key);
    console.error(`[leather] failed to load ${src.albedoMap} / ${src.bumpMap}`, err);
  });

  pending.set(key, promise);
  return promise;
}
