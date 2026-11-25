/**
 * Minimal GLB reader shared by the model scripts. Understands
 * EXT_meshopt_compression and KHR_mesh_quantization (normalised accessors),
 * which is what our models use. Draco is deliberately unsupported.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");

const { MeshoptDecoder } = await import(
  path.join(ROOT, "node_modules/three/examples/jsm/libs/meshopt_decoder.module.js")
);
await MeshoptDecoder.ready;

const COMPONENT = {
  5120: ["getInt8", 1, 127],
  5121: ["getUint8", 1, 255],
  5122: ["getInt16", 2, 32767],
  5123: ["getUint16", 2, 65535],
  5125: ["getUint32", 4, 0],
  5126: ["getFloat32", 4, 0],
};
const WIDTH = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 };

/** Same rule as THREE.PropertyBinding.sanitizeNodeName, so names match at runtime. */
export const sanitizeNodeName = (name) => name.replace(/\s/g, "_").replace(/[\[\]\.:\/]/g, "");

/**
 * @returns {{ gltf: any, fileSize: number, accessor: (i: number) => Float64Array, bufferView: (i: number) => Uint8Array }}
 */
export function parseGlb(file) {
  const buf = fs.readFileSync(file);
  if (buf.readUInt32LE(0) !== 0x46546c67) throw new Error(`${path.basename(file)} is not a binary glTF (.glb)`);
  const jsonLength = buf.readUInt32LE(12);
  const gltf = JSON.parse(buf.subarray(20, 20 + jsonLength).toString("utf8"));
  const binHeader = 20 + jsonLength;
  const bin = binHeader + 8 <= buf.length
    ? buf.subarray(binHeader + 8, binHeader + 8 + buf.readUInt32LE(binHeader))
    : Buffer.alloc(0);

  const views = new Map();
  const bufferView = (i) => {
    if (views.has(i)) return views.get(i);
    const bv = gltf.bufferViews[i];
    const ext = bv.extensions?.EXT_meshopt_compression;
    let data;
    if (!ext) {
      data = bin.subarray(bv.byteOffset ?? 0, (bv.byteOffset ?? 0) + bv.byteLength);
    } else {
      const src = bin.subarray(ext.byteOffset ?? 0, (ext.byteOffset ?? 0) + ext.byteLength);
      data = new Uint8Array(ext.count * ext.byteStride);
      MeshoptDecoder.decodeGltfBuffer(data, ext.count, ext.byteStride, src, ext.mode, ext.filter ?? "NONE");
    }
    views.set(i, data);
    return data;
  };

  const accessor = (index) => {
    const a = gltf.accessors[index];
    const width = WIDTH[a.type];
    if (a.bufferView === undefined) return new Float64Array(a.count * width);
    const bv = gltf.bufferViews[a.bufferView];
    const data = bufferView(a.bufferView);
    const [getter, size, norm] = COMPONENT[a.componentType];
    const stride = bv.byteStride ?? bv.extensions?.EXT_meshopt_compression?.byteStride ?? size * width;
    const view = new DataView(data.buffer, data.byteOffset, data.byteLength);
    const out = new Float64Array(a.count * width);
    for (let i = 0; i < a.count; i++) {
      for (let c = 0; c < width; c++) {
        let v = view[getter]((a.byteOffset ?? 0) + i * stride + c * size, true);
        if (a.normalized) v = Math.max(v / norm, -1);
        out[i * width + c] = v;
      }
    }
    return out;
  };

  return { gltf, fileSize: buf.length, accessor, bufferView };
}

/** Pixel size of an embedded PNG / JPEG / WebP image, or null if unknown. */
export function imageSize(bytes) {
  const b = Buffer.from(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (b.length > 24 && b.readUInt32BE(0) === 0x89504e47) return { width: b.readUInt32BE(16), height: b.readUInt32BE(20) };
  if (b.length > 4 && b[0] === 0xff && b[1] === 0xd8) {
    let o = 2;
    while (o + 9 < b.length) {
      if (b[o] !== 0xff) return null;
      const marker = b[o + 1];
      const len = b.readUInt16BE(o + 2);
      if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
        return { width: b.readUInt16BE(o + 7), height: b.readUInt16BE(o + 5) };
      }
      o += 2 + len;
    }
    return null;
  }
  if (b.length > 30 && b.toString("ascii", 0, 4) === "RIFF" && b.toString("ascii", 8, 12) === "WEBP") {
    const kind = b.toString("ascii", 12, 16);
    if (kind === "VP8 ") return { width: b.readUInt16LE(26) & 0x3fff, height: b.readUInt16LE(28) & 0x3fff };
    if (kind === "VP8L") {
      const bits = b.readUInt32LE(21);
      return { width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1 };
    }
    if (kind === "VP8X") return { width: 1 + b.readUIntLE(24, 3), height: 1 + b.readUIntLE(27, 3) };
  }
  return null;
}
