import * as THREE from "three";
import { LeatherTypeConfig, LEATHER_TYPES } from "@/data/customizerConfig";

/**
 * Maximum active textures in cache
 */
const MAX_ACTIVE_TEXTURES = 32;

const textureCache = new Map<string, THREE.Texture>();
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
