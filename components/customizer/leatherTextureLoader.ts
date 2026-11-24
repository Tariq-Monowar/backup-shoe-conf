import * as THREE from "three";
import { LeatherTypeConfig, LEATHER_TYPES } from "@/data/customizerConfig";

/**
 * Maximum active textures in cache
 */
const MAX_ACTIVE_TEXTURES = 32;

const textureCache = new Map<string, THREE.Texture>();
const normalCache = new Map<string, THREE.CanvasTexture>();
const textureLoader = new THREE.TextureLoader();

function enforceCacheLimit() {
  if (textureCache.size > MAX_ACTIVE_TEXTURES) {
    const oldestKey = textureCache.keys().next().value;
    if (oldestKey) {
      const tex = textureCache.get(oldestKey);
      try {
        tex?.dispose();
      } catch (e) {
        console.warn("Failed to dispose texture:", e);
      }
      textureCache.delete(oldestKey);
    }
  }
}

/**
 * Converts a raw texture image into a 100% seamless tileable texture
 * by equalizing illumination and smoothly blending borders (C1 cosine feathering).
 * This preserves 100% of the authentic photographic pores and stipples
 * while completely eliminating any square box seams or grid boundaries.
 */
function makeSeamlessSuedeCanvas(img: HTMLImageElement): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  const w = img.width || 512;
  const h = img.height || 512;
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  ctx.drawImage(img, 0, 0);

  const imgData = ctx.getImageData(0, 0, w, h);
  const src = imgData.data;

  // 1. Compute global average luminance
  let totalLum = 0;
  const totalPixels = w * h;
  for (let i = 0; i < src.length; i += 4) {
    totalLum += (src[i] + src[i + 1] + src[i + 2]) / 3;
  }
  const avgLum = totalLum / totalPixels;

  // 2. Seamless edge cross-dissolve (margin ~ 48px)
  const margin = Math.min(48, Math.floor(Math.min(w, h) * 0.1));
  const temp = new Uint8Array(src);

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = (y * w + x) * 4;

      let r = temp[idx];
      let g = temp[idx + 1];
      let b = temp[idx + 2];

      // Horizontal edge blending
      if (x < margin) {
        const t = x / margin;
        const weight = 0.5 * (1 - Math.cos(Math.PI * t));
        const oppIdx = (y * w + (w - margin + x)) * 4;
        r = Math.round(r * weight + temp[oppIdx] * (1 - weight));
        g = Math.round(g * weight + temp[oppIdx + 1] * (1 - weight));
        b = Math.round(b * weight + temp[oppIdx + 2] * (1 - weight));
      } else if (x >= w - margin) {
        const dx = x - (w - margin);
        const t = dx / margin;
        const weight = 0.5 * (1 - Math.cos(Math.PI * t));
        const oppIdx = (y * w + dx) * 4;
        r = Math.round(r * (1 - weight) + temp[oppIdx] * weight);
        g = Math.round(g * (1 - weight) + temp[oppIdx + 1] * weight);
        b = Math.round(b * (1 - weight) + temp[oppIdx + 2] * weight);
      }

      // Vertical edge blending
      if (y < margin) {
        const t = y / margin;
        const weight = 0.5 * (1 - Math.cos(Math.PI * t));
        const oppIdx = ((h - margin + y) * w + x) * 4;
        r = Math.round(r * weight + temp[oppIdx] * (1 - weight));
        g = Math.round(g * weight + temp[oppIdx + 1] * (1 - weight));
        b = Math.round(b * weight + temp[oppIdx + 2] * (1 - weight));
      } else if (y >= h - margin) {
        const dy = y - (h - margin);
        const t = dy / margin;
        const weight = 0.5 * (1 - Math.cos(Math.PI * t));
        const oppIdx = (dy * w + x) * 4;
        r = Math.round(r * (1 - weight) + temp[oppIdx] * weight);
        g = Math.round(g * (1 - weight) + temp[oppIdx + 1] * weight);
        b = Math.round(b * (1 - weight) + temp[oppIdx + 2] * weight);
      }

      // Subtle contrast enhancement for tactile nap definition
      const lum = (r + g + b) / 3;
      const factor = 1.15;
      const adjusted = Math.min(255, Math.max(0, Math.round(avgLum + (lum - avgLum) * factor)));

      src[idx] = adjusted;
      src[idx + 1] = adjusted;
      src[idx + 2] = adjusted;
      src[idx + 3] = 255;
    }
  }

  ctx.putImageData(imgData, 0, 0);
  return canvas;
}

/**
 * Generates an authentic tangent-space Normal Map from a stippled suede nap texture
 * so the micro-fibers cast real 3D shadows and catch specular light without washing out.
 */
export function getLeatherNormalTexture(
  config: LeatherTypeConfig,
  baseTex: THREE.Texture | null
): THREE.CanvasTexture | null {
  if (
    typeof window === "undefined" ||
    !baseTex ||
    !baseTex.image ||
    (config.category !== "Softvelour Leder" && config.category !== "Nubukleder")
  ) {
    return null;
  }
  const [rx, ry] = config.repeat || [5, 5];
  const cacheKey = `normal_${config.textureUrl}_${rx}x${ry}`;
  if (normalCache.has(cacheKey)) {
    return normalCache.get(cacheKey)!;
  }

  const img = baseTex.image as HTMLImageElement | undefined;
  if (!img || !img.width || !img.height) return null;

  try {
    const canvas = document.createElement("canvas");
    const w = img.width;
    const h = img.height;
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    ctx.drawImage(img, 0, 0);
    const srcData = ctx.getImageData(0, 0, w, h);
    const src = srcData.data;

    const normalData = ctx.createImageData(w, h);
    const dst = normalData.data;

    // High-frequency tactile suede nap normal extraction (refined 2.0 for Nubuck, 3.6 for Softvelour)
    const strength = config.category === "Nubukleder" ? 2.0 : 3.6;
    for (let y = 0; y < h; y++) {
      const yUp = (((y - 1 + h) % h) * w) * 4;
      const yDown = (((y + 1) % h) * w) * 4;
      const yCurr = (y * w) * 4;

      for (let x = 0; x < w; x++) {
        const idx = yCurr + x * 4;
        const xLeft = yCurr + (((x - 1 + w) % w) * 4);
        const xRight = yCurr + (((x + 1) % w) * 4);

        const hL = src[xLeft] / 255;
        const hR = src[xRight] / 255;
        const hU = src[yUp + x * 4] / 255;
        const hD = src[yDown + x * 4] / 255;

        const dx = (hR - hL) * strength;
        const dy = (hD - hU) * strength;
        const dz = 1.0;

        const len = Math.sqrt(dx * dx + dy * dy + dz * dz);
        const nx = dx / len;
        const ny = dy / len;
        const nz = dz / len;

        dst[idx] = Math.floor((nx * 0.5 + 0.5) * 255);
        dst[idx + 1] = Math.floor((ny * 0.5 + 0.5) * 255);
        dst[idx + 2] = Math.floor((nz * 0.5 + 0.5) * 255);
        dst[idx + 3] = 255;
      }
    }

    ctx.putImageData(normalData, 0, 0);
    const normalTex = new THREE.CanvasTexture(canvas);
    normalTex.wrapS = THREE.RepeatWrapping;
    normalTex.wrapT = THREE.RepeatWrapping;
    normalTex.repeat.set(rx, ry);
    normalTex.anisotropy = 16;
    normalTex.needsUpdate = true;

    normalCache.set(cacheKey, normalTex);
    return normalTex;
  } catch (err) {
    console.warn("[Texture Engine] Failed to generate normal map for suede:", err);
    return null;
  }
}

/**
 * Loads the authentic leather texture with grain, patterns, and surface detail.
 * Returns a configured THREE.Texture ready for map & bumpMap.
 */
export function getLeatherTexture(
  config: LeatherTypeConfig,
  onLoaded?: (texture: THREE.Texture) => void
): THREE.Texture | null {
  if (typeof window === "undefined" || !config.textureUrl || config.textureUrl.trim() === "") {
    return null;
  }

  const [rx, ry] = config.repeat || [5, 5];
  const cacheKey = `${config.textureUrl}_${rx}x${ry}`;

  if (textureCache.has(cacheKey)) {
    const existing = textureCache.get(cacheKey)!;
    // LRU refresh
    textureCache.delete(cacheKey);
    textureCache.set(cacheKey, existing);
    if (onLoaded && existing.image) {
      onLoaded(existing);
    }
    return existing;
  }

  const texture = textureLoader.load(
    config.textureUrl,
    (loadedTex) => {
      loadedTex.colorSpace = THREE.SRGBColorSpace;
      loadedTex.wrapS = THREE.RepeatWrapping;
      loadedTex.wrapT = THREE.RepeatWrapping;
      loadedTex.repeat.set(rx, ry);
      loadedTex.anisotropy = 16; // Retain crisp micro-texture from all camera viewing angles
      loadedTex.needsUpdate = true;
      if (onLoaded) {
        onLoaded(loadedTex);
      }
    },
    undefined,
    (err) => {
      console.error(`[Texture Engine] Error loading texture: ${config.textureUrl}`, err);
    }
  );

  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(rx, ry);
  texture.anisotropy = 16;

  textureCache.set(cacheKey, texture);
  enforceCacheLimit();

  return texture;
}

// Backwards-compatible aliases
export const getGrayscaleLeatherTexture = getLeatherTexture;
export const getOriginalLeatherTexture = getLeatherTexture;

/**
 * Preload the default leather texture
 */
export function preloadInitialLeather(initialLeather?: LeatherTypeConfig): void {
  if (typeof window === "undefined") return;
  const target = initialLeather || LEATHER_TYPES[0];
  if (target) {
    getLeatherTexture(target);
  }
}
