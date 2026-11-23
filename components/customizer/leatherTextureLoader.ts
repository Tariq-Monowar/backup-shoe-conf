import * as THREE from "three";
import { LeatherTypeConfig, LEATHER_TYPES } from "@/data/customizerConfig";

/**
 * Maximum number of active WebGL textures allowed in GPU VRAM simultaneously.
 * Scaled for 100+ items to prevent WebGL context loss and memory bloat on mobile/desktop.
 */
const MAX_ACTIVE_TEXTURES = 16;

// LRU Caches for grayscale and original textures
const grayscaleTextureCache = new Map<string, THREE.CanvasTexture>();
const originalTextureCache = new Map<string, THREE.Texture>();

/**
 * LRU Cache Eviction Helper
 * When cache size exceeds MAX_ACTIVE_TEXTURES, the least recently used texture
 * is safely disposed from GPU VRAM and deleted from memory.
 */
function enforceLRUCache<T extends THREE.Texture>(cache: Map<string, T>, maxItems: number) {
  if (cache.size > maxItems) {
    const oldestEntry = cache.entries().next().value;
    if (oldestEntry) {
      const [oldestKey, oldestTexture] = oldestEntry;
      try {
        oldestTexture.dispose();
      } catch (err) {
        console.warn(`[LRU Cache] Failed to dispose texture ${oldestKey}:`, err);
      }
      cache.delete(oldestKey);
    }
  }
}

/**
 * Loads an image from textureUrl on-demand, processes it through an offscreen HTML5 <canvas>
 * to extract a pure grayscale luminance map (stripping out red/color hue), and
 * returns a configured THREE.CanvasTexture ready for dynamic color multiplication & bump mapping.
 */
export function getGrayscaleLeatherTexture(
  config: LeatherTypeConfig
): THREE.CanvasTexture | null {
  if (typeof window === "undefined" || !config.textureUrl || config.textureUrl.trim() === "") {
    return null;
  }

  const cacheKey = config.textureUrl;
  if (grayscaleTextureCache.has(cacheKey)) {
    // Refresh LRU order (re-insert at the end of the map)
    const existing = grayscaleTextureCache.get(cacheKey)!;
    grayscaleTextureCache.delete(cacheKey);
    grayscaleTextureCache.set(cacheKey, existing);
    return existing;
  }

  // Create temporary initial 1x1 neutral canvas while image streams in
  const tempCanvas = document.createElement("canvas");
  tempCanvas.width = 1;
  tempCanvas.height = 1;
  const tempCtx = tempCanvas.getContext("2d");
  if (tempCtx) {
    tempCtx.fillStyle = "#EAEAEA";
    tempCtx.fillRect(0, 0, 1, 1);
  }

  const canvasTexture = new THREE.CanvasTexture(tempCanvas);
  canvasTexture.colorSpace = THREE.SRGBColorSpace;
  canvasTexture.wrapS = THREE.RepeatWrapping;
  canvasTexture.wrapT = THREE.RepeatWrapping;
  const [rx, ry] = config.repeat || [4, 4];
  canvasTexture.repeat.set(rx, ry);
  canvasTexture.needsUpdate = true;

  // Insert into LRU cache and enforce boundary
  grayscaleTextureCache.set(cacheKey, canvasTexture);
  enforceLRUCache(grayscaleTextureCache, MAX_ACTIVE_TEXTURES);

  // Load the source texture image asynchronously
  const img = new Image();
  img.crossOrigin = "anonymous";
  img.src = config.textureUrl;

  img.onload = () => {
    const canvas = document.createElement("canvas");
    canvas.width = img.width;
    canvas.height = img.height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.drawImage(img, 0, 0);
    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imgData.data;

    // Measure min and max luminance for optimal contrast & detail extraction
    let minLum = 255;
    let maxLum = 0;
    for (let i = 0; i < data.length; i += 4) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      if (lum < minLum) minLum = lum;
      if (lum > maxLum) maxLum = lum;
    }
    const range = maxLum - minLum || 1;

    for (let i = 0; i < data.length; i += 4) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;

      // Normalize luminance to a high-key range [215, 255]
      const norm = (lum - minLum) / range;
      const grayVal = Math.round(215 + norm * 40);

      data[i] = grayVal;
      data[i + 1] = grayVal;
      data[i + 2] = grayVal;
      data[i + 3] = 255;
    }

    ctx.putImageData(imgData, 0, 0);

    // Update Three.js CanvasTexture with processed grayscale image
    canvasTexture.image = canvas;
    canvasTexture.colorSpace = THREE.SRGBColorSpace;
    canvasTexture.wrapS = THREE.RepeatWrapping;
    canvasTexture.wrapT = THREE.RepeatWrapping;
    canvasTexture.repeat.set(rx, ry);
    canvasTexture.needsUpdate = true;
  };

  img.onerror = (err) => {
    console.error(`[Texture Engine] Failed to load texture: ${config.textureUrl}`, err);
  };

  return canvasTexture;
}

/**
 * Loads the source leather texture directly on-demand without desaturation,
 * ready to be applied directly as a map with authentic original color & grain.
 */
export function getOriginalLeatherTexture(
  config: LeatherTypeConfig
): THREE.Texture | null {
  if (typeof window === "undefined" || !config.textureUrl || config.textureUrl.trim() === "") {
    return null;
  }

  const cacheKey = config.textureUrl;
  if (originalTextureCache.has(cacheKey)) {
    // Refresh LRU order
    const existing = originalTextureCache.get(cacheKey)!;
    originalTextureCache.delete(cacheKey);
    originalTextureCache.set(cacheKey, existing);
    return existing;
  }

  const loader = new THREE.TextureLoader();
  const texture = loader.load(config.textureUrl);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  const [rx, ry] = config.repeat || [4, 4];
  texture.repeat.set(rx, ry);
  texture.needsUpdate = true;

  originalTextureCache.set(cacheKey, texture);
  enforceLRUCache(originalTextureCache, MAX_ACTIVE_TEXTURES);

  return texture;
}

/**
 * Preloads ONLY initial active items to ensure zero-latency startup
 * without blocking the main thread when 100+ items exist in the catalog.
 */
export function preloadInitialLeather(initialLeather?: LeatherTypeConfig): void {
  if (typeof window === "undefined") return;
  const target = initialLeather || LEATHER_TYPES[0];
  if (target) {
    getGrayscaleLeatherTexture(target);
    getOriginalLeatherTexture(target);
  }
}
