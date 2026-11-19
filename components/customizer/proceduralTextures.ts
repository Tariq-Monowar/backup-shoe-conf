import * as THREE from "three";
import { MaterialOption } from "@/data/customizerConfig";

export interface MaterialTextureBundle {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  normalMap?: THREE.CanvasTexture;
  bumpScale: number;
}

// In-memory cache for procedural textures
const textureCache = new Map<string, MaterialTextureBundle>();

export function getProceduralTextures(mat: MaterialOption): MaterialTextureBundle {
  if (textureCache.has(mat.id)) {
    return textureCache.get(mat.id)!;
  }

  if (typeof window === "undefined") {
    // SSR fallback dummy
    return {
      map: null as unknown as THREE.CanvasTexture,
      bumpMap: null as unknown as THREE.CanvasTexture,
      normalMap: null as unknown as THREE.CanvasTexture,
      bumpScale: 0.01,
    };
  }

  const size = 512;
  const canvas = window.document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;

  let bumpScale = 0.01;

  if (mat.type === "croc") {
    // -------------------------------------------------------------------------
    // Crocodile / Alligator Scales Pattern
    // High-key luminance map + deep height relief for tactile 3D scale plates
    // -------------------------------------------------------------------------
    bumpScale = 0.038;
    ctx.fillStyle = "#A0A0A0"; // Crevice groove base
    ctx.fillRect(0, 0, size, size);

    const tileSize = 64;
    for (let y = 0; y < size; y += tileSize) {
      for (let x = 0; x < size; x += tileSize) {
        // Organic scale plate variation
        const inset = 6;
        const scaleW = tileSize - inset * 2;
        const scaleH = tileSize - inset * 2;
        const centerX = x + tileSize / 2;
        const centerY = y + tileSize / 2;

        const grad = ctx.createRadialGradient(
          centerX,
          centerY,
          2,
          centerX,
          centerY,
          tileSize / 2
        );
        grad.addColorStop(0, "#FFFFFF"); // Scale peak (pure target color)
        grad.addColorStop(0.65, "#EBEBEB");
        grad.addColorStop(0.9, "#C8C8C8");
        grad.addColorStop(1, "#989898"); // Scale edge / groove crease

        ctx.fillStyle = grad;
        // Draw rounded scale plate
        const rad = 6;
        ctx.beginPath();
        ctx.roundRect(x + inset, y + inset, scaleW, scaleH, rad);
        ctx.fill();

        // Subtle fine wrinkles across each scale plate for genuine leather feel
        ctx.strokeStyle = "rgba(180, 180, 180, 0.4)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x + inset + 4, centerY);
        ctx.lineTo(x + tileSize - inset - 4, centerY);
        ctx.stroke();
      }
    }
  } else if (mat.type === "mesh") {
    // -------------------------------------------------------------------------
    // Carbon Fiber / Technical Mesh Weave Pattern
    // 2x2 Twill Weave with alternating light/shadow fiber reflections
    // -------------------------------------------------------------------------
    bumpScale = 0.024;
    ctx.fillStyle = "#B0B0B0";
    ctx.fillRect(0, 0, size, size);

    const step = 32;
    for (let y = 0; y < size; y += step) {
      for (let x = 0; x < size; x += step) {
        const isHorizontal = ((x / step + y / step) % 2 === 0);

        const grad = isHorizontal
          ? ctx.createLinearGradient(x, y, x + step, y)
          : ctx.createLinearGradient(x, y, x, y + step);

        grad.addColorStop(0, "#D0D0D0");
        grad.addColorStop(0.5, "#FFFFFF");
        grad.addColorStop(1, "#C4C4C4");

        ctx.fillStyle = grad;
        ctx.fillRect(x + 2, y + 2, step - 4, step - 4);

        // Dark micro-seams between fiber bundles
        ctx.strokeStyle = "#808080";
        ctx.lineWidth = 1.5;
        ctx.strokeRect(x + 1.5, y + 1.5, step - 3, step - 3);
      }
    }
  } else {
    // -------------------------------------------------------------------------
    // Smooth Calfskin Leather Micro-Grain
    // Fine organic leather pores & cell grain, high-key luminance (230-255)
    // -------------------------------------------------------------------------
    bumpScale = 0.007;
    ctx.fillStyle = "#F5F5F5";
    ctx.fillRect(0, 0, size, size);

    const imgData = ctx.getImageData(0, 0, size, size);
    const data = imgData.data;

    for (let i = 0; i < data.length; i += 4) {
      // Subtle organic high-key grain (230 - 255)
      const noise = Math.floor((Math.random() - 0.4) * 22);
      const val = Math.min(255, Math.max(228, 245 + noise));
      data[i] = val;
      data[i + 1] = val;
      data[i + 2] = val;
      data[i + 3] = 255;
    }
    ctx.putImageData(imgData, 0, 0);
  }

  // Create Three.js Canvas Texture configured for seamless repeating
  const canvasTex = new THREE.CanvasTexture(canvas);
  canvasTex.colorSpace = THREE.SRGBColorSpace;
  canvasTex.wrapS = THREE.RepeatWrapping;
  canvasTex.wrapT = THREE.RepeatWrapping;
  canvasTex.repeat.set(mat.repeat[0], mat.repeat[1]);
  canvasTex.needsUpdate = true;

  const bundle: MaterialTextureBundle = {
    map: canvasTex,
    bumpMap: canvasTex,
    normalMap: canvasTex,
    bumpScale,
  };

  textureCache.set(mat.id, bundle);
  return bundle;
}
