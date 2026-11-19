import * as THREE from "three";
import { LeatherTypeConfig, LEATHER_TYPES } from "@/data/customizerConfig";

// In-memory cache for processed grayscale textures
const grayscaleTextureCache = new Map<string, THREE.CanvasTexture>();

/**
 * Loads an image from textureUrl, processes it through an offscreen HTML5 <canvas>
 * to extract a pure grayscale luminance map (stripping out red/color hue), and
 * returns a configured THREE.CanvasTexture ready for dynamic color multiplication & bump mapping.
 *
 * Requirements met:
 * - Desaturated / grayscale luminance map preserving 100% micro-shadows & grain
 * - THREE.SRGBColorSpace
 * - THREE.RepeatWrapping
 * - repeat.set(4, 4)
 * - needsUpdate = true
 */
export function getGrayscaleLeatherTexture(
  config: LeatherTypeConfig
): THREE.CanvasTexture | null {
  if (typeof window === "undefined") return null;

  const cacheKey = config.textureUrl;
  if (grayscaleTextureCache.has(cacheKey)) {
    return grayscaleTextureCache.get(cacheKey)!;
  }

  // Create temporary initial 1x1 neutral canvas while image loads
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

  grayscaleTextureCache.set(cacheKey, canvasTexture);

  // Load the source texture image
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
      // Perceptual luminance calculation (ITU-R BT.601)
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
      // This strips out any red hue completely while keeping crisp micro-shadows,
      // so any target color (Bianco, Rosso, Blu Notte, etc.) multiplies with 100% color accuracy!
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
    console.error(`Failed to load texture for grayscale processing: ${config.textureUrl}`, err);
  };

  return canvasTexture;
}

// In-memory cache for original direct leather textures
const originalTextureCache = new Map<string, THREE.Texture>();

/**
 * Loads the source leather texture directly without desaturation or color processing,
 * ready to be applied directly as a map with authentic original color & grain.
 */
export function getOriginalLeatherTexture(
  config: LeatherTypeConfig
): THREE.Texture | null {
  if (typeof window === "undefined") return null;

  const cacheKey = config.textureUrl;
  if (originalTextureCache.has(cacheKey)) {
    return originalTextureCache.get(cacheKey)!;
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
  return texture;
}

/**
 * Preload and process all configured leather types on mount
 */
export function preloadLeatherTypes(types: LeatherTypeConfig[] = LEATHER_TYPES): void {
  if (typeof window === "undefined") return;
  types.forEach((t) => {
    getGrayscaleLeatherTexture(t);
    getOriginalLeatherTexture(t);
  });
}
