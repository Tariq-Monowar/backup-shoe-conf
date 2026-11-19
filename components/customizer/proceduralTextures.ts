import * as THREE from "three";
import { MaterialOption } from "@/data/customizerConfig";

// Cache generated textures so we don't recreate canvases on every render
const textureCache = new Map<string, { normalMap: THREE.CanvasTexture; roughnessMap?: THREE.CanvasTexture }>();

export function getProceduralTextures(mat: MaterialOption) {
  if (textureCache.has(mat.id)) {
    return textureCache.get(mat.id)!;
  }

  if (typeof document === "undefined") {
    // SSR guard
    return {
      normalMap: null as unknown as THREE.CanvasTexture,
      roughnessMap: null as unknown as THREE.CanvasTexture,
    };
  }

  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;

  if (mat.type === "croc") {
    // Generate realistic Crocodile / Alligator Scales Normal Map
    ctx.fillStyle = "#8080FF"; // Neutral normal base (RGB: 128, 128, 255)
    ctx.fillRect(0, 0, size, size);

    const tileSize = 64;
    for (let y = 0; y < size; y += tileSize) {
      for (let x = 0; x < size; x += tileSize) {
        // Inset scale plate
        const pad = 6;
        const grad = ctx.createRadialGradient(
          x + tileSize / 2,
          y + tileSize / 2,
          2,
          x + tileSize / 2,
          y + tileSize / 2,
          tileSize / 2
        );
        grad.addColorStop(0, "#9999FF"); // Raised center
        grad.addColorStop(0.7, "#8080FF");
        grad.addColorStop(1, "#5555AA"); // Deep groove crevice

        ctx.fillStyle = grad;
        ctx.fillRect(x + pad, y + pad, tileSize - pad * 2, tileSize - pad * 2);

        // Groove border lines
        ctx.strokeStyle = "#404099";
        ctx.lineWidth = 4;
        ctx.strokeRect(x + pad / 2, y + pad / 2, tileSize - pad, tileSize - pad);
      }
    }
  } else if (mat.type === "perforated") {
    // Generate Perforated Suede Normal Map
    ctx.fillStyle = "#8080FF";
    ctx.fillRect(0, 0, size, size);

    const step = 32;
    for (let y = step / 2; y < size; y += step) {
      for (let x = step / 2; x < size; x += step) {
        const rad = 5;
        const grad = ctx.createRadialGradient(x, y, 1, x, y, rad);
        grad.addColorStop(0, "#333388"); // Deep hole
        grad.addColorStop(0.7, "#6060DD");
        grad.addColorStop(1, "#8080FF"); // Normal surface

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(x, y, rad, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (mat.type === "mesh") {
    // Generate Carbon Fiber / Mesh Weave Normal Map
    ctx.fillStyle = "#8080FF";
    ctx.fillRect(0, 0, size, size);

    const step = 24;
    for (let y = 0; y < size; y += step) {
      for (let x = 0; x < size; x += step) {
        ctx.fillStyle = (x / step + y / step) % 2 === 0 ? "#9070FF" : "#7090FF";
        ctx.fillRect(x + 2, y + 2, step - 4, step - 4);
      }
    }
  } else {
    // Smooth fine leather grain
    ctx.fillStyle = "#8080FF";
    ctx.fillRect(0, 0, size, size);

    // Fine organic leather stippling
    const imgData = ctx.getImageData(0, 0, size, size);
    const data = imgData.data;
    for (let i = 0; i < data.length; i += 4) {
      const noise = (Math.random() - 0.5) * 20;
      data[i] = Math.min(255, Math.max(0, 128 + noise)); // R
      data[i + 1] = Math.min(255, Math.max(0, 128 + noise)); // G
      data[i + 2] = 255; // B (surface normal pointing +Z)
    }
    ctx.putImageData(imgData, 0, 0);
  }

  const normalMap = new THREE.CanvasTexture(canvas);
  normalMap.wrapS = THREE.RepeatWrapping;
  normalMap.wrapT = THREE.RepeatWrapping;
  normalMap.repeat.set(mat.repeat[0], mat.repeat[1]);
  normalMap.needsUpdate = true;

  const result = { normalMap };
  textureCache.set(mat.id, result);
  return result;
}

