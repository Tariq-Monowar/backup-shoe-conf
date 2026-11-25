#!/usr/bin/env node
/**
 * Validates a delivered shoe model against the "Shoe 3D Model Specification"
 * (the document handed to 3D artists). Run it on every delivery before
 * integrating:
 *
 *   pnpm models:validate path/to/model.glb [more.glb ...]
 *
 * Each rule reports PASS, WARN or FAIL. Any FAIL exits with code 1. What a
 * script cannot judge (leather grain baked into maps, overall look) is left
 * to the visual review in the spec.
 */

import path from "node:path";
import { parseGlb, imageSize, sanitizeNodeName } from "./lib/glb.mjs";

// ---------------------------------------------------------------------------
// The spec, as data
// ---------------------------------------------------------------------------

/** Customizable panels (leather / textile picked by the customer). */
const PANELS = [
  "vamp", "toe_cap", "quarter", "quarter_overlay", "eyestay", "tongue", "collar",
  "heel_tab", "heel_counter", "mudguard", "foxing", "saddle",
];
/** Parts that keep their own material. */
const FIXED = ["laces", "eyelets", "aglets", "lining", "insole", "midsole", "outsole", "stitching", "logo", "zipper"];
const REQUIRED = ["vamp", "quarter", "collar", "laces", "eyelets", "lining", "outsole"];
const NAME_PATTERN = new RegExp(`^(${[...PANELS, ...FIXED].join("|")})(_(lateral|medial|\\d+))?$`);
const METAL = ["eyelets", "aglets", "zipper"];

const ALLOWED_EXTENSIONS = new Set(["EXT_meshopt_compression", "KHR_mesh_quantization", "KHR_texture_transform"]);
const MAX_FILE_BYTES = 15 * 1024 * 1024;
const TRIANGLES = { min: 150_000, max: 400_000, lacesMax: 40_000 };
const MAX_TEXTURE = 2048;
const LENGTH_M = { min: 0.24, max: 0.34 };
const GROUND_TOLERANCE_M = 0.002;
const SHARED_SURFACE_MAX = 0.01; // share of a panel's vertices allowed to coincide with another panel's
const COINCIDENT_STEP_M = 5e-5; // 0.05 mm

const baseName = (name) => name.replace(/_(lateral|medial|\d+)$/, "");

// ---------------------------------------------------------------------------

function validate(file) {
  const results = [];
  const report = (level, rule, detail = "") => results.push({ level, rule, detail });

  let parsed;
  try {
    parsed = parseGlb(file);
  } catch (err) {
    report("FAIL", "Readable glTF 2.0 binary", err.message);
    return results;
  }
  const { gltf, fileSize, accessor, bufferView } = parsed;

  // Format -----------------------------------------------------------------
  report(gltf.asset?.version === "2.0" ? "PASS" : "FAIL", "glTF version 2.0", `found ${gltf.asset?.version}`);
  report(
    fileSize <= MAX_FILE_BYTES ? "PASS" : "FAIL",
    "File size ≤ 15 MB",
    `${(fileSize / 1024 / 1024).toFixed(1)} MB`
  );
  const badExt = (gltf.extensionsUsed ?? []).filter((e) => !ALLOWED_EXTENSIONS.has(e));
  report(badExt.length ? "FAIL" : "PASS", "Only allowed extensions", badExt.join(", ") || "ok");
  const extras = [
    gltf.animations?.length && `${gltf.animations.length} animations`,
    gltf.cameras?.length && `${gltf.cameras.length} cameras`,
    gltf.extensions?.KHR_lights_punctual && "lights",
    gltf.skins?.length && "skins",
  ].filter(Boolean);
  report(extras.length ? "FAIL" : "PASS", "No animations, cameras, lights or skins", extras.join(", ") || "ok");

  // Nodes and names ----------------------------------------------------------
  const transformed = gltf.nodes.filter(
    (n) =>
      n.matrix ||
      (n.rotation && n.rotation.some((v, i) => Math.abs(v - (i === 3 ? 1 : 0)) > 1e-6)) ||
      (n.scale && n.scale.some((v) => Math.abs(v - 1) > 1e-6))
  );
  report(
    transformed.length ? "FAIL" : "PASS",
    "Transforms applied (identity rotation and scale)",
    transformed.map((n) => n.name).join(", ") || "ok"
  );
  const translated = new Set(gltf.nodes.filter((n) => n.translation?.some((v) => Math.abs(v) > 1e-6)));

  const meshNodes = gltf.nodes.filter((n) => n.mesh !== undefined);
  const names = meshNodes.map((n) => sanitizeNodeName(n.name ?? ""));
  const unknown = names.filter((n) => !NAME_PATTERN.test(n));
  report(unknown.length ? "FAIL" : "PASS", "Mesh names from the part list", unknown.join(", ") || `${names.length} meshes`);
  const dupes = names.filter((n, i) => names.indexOf(n) !== i);
  report(dupes.length ? "FAIL" : "PASS", "Mesh names unique", [...new Set(dupes)].join(", ") || "ok");
  const present = new Set(names.map(baseName));
  const missing = REQUIRED.filter((r) => !present.has(r));
  report(missing.length ? "FAIL" : "PASS", "Required parts present", missing.length ? `missing: ${missing.join(", ")}` : "ok");
  const extraNodes = gltf.nodes.filter((n) => n.mesh === undefined && !(n.children?.length));
  report(extraNodes.length ? "WARN" : "PASS", "No empty helper nodes", extraNodes.map((n) => n.name).join(", ") || "ok");

  // Meshes, materials, textures ------------------------------------------------
  const textureMax = new Map(); // texture index -> {width,height}
  const texSize = (texIndex) => {
    if (!textureMax.has(texIndex)) {
      const tex = gltf.textures[texIndex];
      const src = tex.source ?? Object.values(tex.extensions ?? {})[0]?.source;
      const img = gltf.images[src];
      textureMax.set(texIndex, img?.bufferView !== undefined ? imageSize(bufferView(img.bufferView)) : null);
    }
    return textureMax.get(texIndex);
  };

  const geometry = []; // { name, positions }
  let totalTris = 0;
  const problems = { prim: [], attrs: [], tangents: [], matName: [], panelMaps: [], metallic: [], metal: [], texSize: [] };

  for (const node of meshNodes) {
    const name = sanitizeNodeName(node.name ?? "");
    const prims = gltf.meshes[node.mesh].primitives;
    if (prims.length !== 1) problems.prim.push(`${name} (${prims.length})`);
    const prim = prims[0];
    if ((prim.mode ?? 4) !== 4 || prim.indices === undefined) problems.prim.push(`${name} (not indexed triangles)`);
    for (const attr of ["POSITION", "NORMAL", "TEXCOORD_0"]) {
      if (prim.attributes[attr] === undefined) problems.attrs.push(`${name}: ${attr}`);
    }

    const tris = prim.indices !== undefined ? gltf.accessors[prim.indices].count / 3 : 0;
    totalTris += tris;
    const pos = accessor(prim.attributes.POSITION);
    if (translated.has(node) && node.translation) {
      for (let i = 0; i < pos.length; i += 3) for (let c = 0; c < 3; c++) pos[i + c] += node.translation[c];
    }
    geometry.push({ name, base: baseName(name), positions: pos, tris });

    const mat = gltf.materials?.[prim.material];
    if (!mat) {
      problems.matName.push(`${name}: no material`);
      continue;
    }
    if (mat.name !== name) problems.matName.push(`${name}: "${mat.name}"`);
    const pbr = mat.pbrMetallicRoughness ?? {};
    if (mat.normalTexture && prim.attributes.TANGENT === undefined) problems.tangents.push(name);

    const base = baseName(name);
    if (PANELS.includes(base)) {
      const lacking = [
        !pbr.baseColorTexture && "base colour",
        !mat.normalTexture && "normal",
        !mat.occlusionTexture && "ORM/occlusion",
      ].filter(Boolean);
      if (lacking.length) problems.panelMaps.push(`${name}: ${lacking.join(", ")}`);
      if ((pbr.metallicFactor ?? 1) !== 0) problems.metallic.push(`${name}: metallicFactor ${pbr.metallicFactor ?? "1 (default)"}`);
    }
    if (METAL.includes(base) && (pbr.metallicFactor ?? 1) === 0 && !pbr.metallicRoughnessTexture) {
      problems.metal.push(name);
    }
    for (const t of [pbr.baseColorTexture, pbr.metallicRoughnessTexture, mat.normalTexture, mat.occlusionTexture]) {
      if (!t) continue;
      const size = texSize(t.index);
      if (size && Math.max(size.width, size.height) > MAX_TEXTURE) problems.texSize.push(`${name}: ${size.width}×${size.height}`);
    }
  }

  report(problems.prim.length ? "FAIL" : "PASS", "One indexed triangle primitive per mesh", problems.prim.join(", ") || "ok");
  report(problems.attrs.length ? "FAIL" : "PASS", "POSITION, NORMAL, TEXCOORD_0 on every mesh", problems.attrs.join(", ") || "ok");
  report(problems.tangents.length ? "WARN" : "PASS", "Tangents supplied with normal maps", problems.tangents.join(", ") || "ok");
  report(problems.matName.length ? "WARN" : "PASS", "Material named like its mesh", problems.matName.join("; ") || "ok");
  report(problems.panelMaps.length ? "FAIL" : "PASS", "Panels have base colour, normal and ORM maps", problems.panelMaps.join("; ") || "ok");
  report(problems.metallic.length ? "FAIL" : "PASS", "Panels are non-metallic (metallicFactor 0)", problems.metallic.join("; ") || "ok");
  report(problems.metal.length ? "WARN" : "PASS", "Metal parts are metallic", problems.metal.join(", ") || "ok");
  report(problems.texSize.length ? "FAIL" : "PASS", `Textures ≤ ${MAX_TEXTURE} px`, problems.texSize.join("; ") || "ok");

  // Budget -------------------------------------------------------------------
  report(
    totalTris > TRIANGLES.max ? "FAIL" : totalTris < TRIANGLES.min ? "WARN" : "PASS",
    "Triangles 150k–400k",
    totalTris.toLocaleString()
  );
  const laceTris = geometry.filter((g) => g.base === "laces").reduce((n, g) => n + g.tris, 0);
  report(laceTris > TRIANGLES.lacesMax ? "FAIL" : "PASS", "Lace triangles ≤ 40k", laceTris.toLocaleString());
  const materialCount = gltf.materials?.length ?? 0;
  report(materialCount > 25 ? "FAIL" : "PASS", "≤ 25 materials", String(materialCount));

  // Scale and orientation ----------------------------------------------------
  const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
  for (const g of geometry) {
    for (let i = 0; i < g.positions.length; i += 3) {
      for (let c = 0; c < 3; c++) {
        lo[c] = Math.min(lo[c], g.positions[i + c]);
        hi[c] = Math.max(hi[c], g.positions[i + c]);
      }
    }
  }
  const size = hi.map((h, c) => h - lo[c]);
  const longest = Math.max(...size);
  report(
    longest >= LENGTH_M.min && longest <= LENGTH_M.max ? "PASS" : "FAIL",
    "Real-world size in metres (longest side 0.24–0.34 m)",
    `${longest.toFixed(3)} m`
  );
  report(size[0] === longest ? "PASS" : "FAIL", "Toe along the X axis (length is the X extent)", `extent x ${size[0].toFixed(3)}, y ${size[1].toFixed(3)}, z ${size[2].toFixed(3)}`);
  report(size[1] < size[0] ? "PASS" : "FAIL", "+Y up (height smaller than length)", "");
  report(Math.abs(lo[1]) <= GROUND_TOLERANCE_M ? "PASS" : "FAIL", "Outsole rests on Y = 0", `lowest point y = ${lo[1].toFixed(4)} m`);

  // Separate panels (the AI-model failure) -----------------------------------
  // A panel cut out of one shared surface shares its border vertices with its
  // neighbours. Real separate pieces of leather share none.
  const owner = new Map();
  const keyOf = (p, i) =>
    `${Math.round(p[i] / COINCIDENT_STEP_M)},${Math.round(p[i + 1] / COINCIDENT_STEP_M)},${Math.round(p[i + 2] / COINCIDENT_STEP_M)}`;
  for (const g of geometry) {
    if (!PANELS.includes(g.base)) continue;
    for (let i = 0; i < g.positions.length; i += 3) {
      const k = keyOf(g.positions, i);
      const set = owner.get(k);
      if (set) set.add(g.name);
      else owner.set(k, new Set([g.name]));
    }
  }
  const shared = [];
  for (const g of geometry) {
    if (!PANELS.includes(g.base)) continue;
    const verts = g.positions.length / 3;
    const with_ = new Map();
    for (let i = 0; i < g.positions.length; i += 3) {
      for (const other of owner.get(keyOf(g.positions, i))) {
        if (other !== g.name) with_.set(other, (with_.get(other) ?? 0) + 1);
      }
    }
    for (const [other, count] of with_) {
      if (count / verts > SHARED_SURFACE_MAX && g.name < other) {
        shared.push(`${g.name} ↔ ${other} (${((count / verts) * 100).toFixed(1)}%)`);
      }
    }
  }
  report(
    shared.length ? "FAIL" : "PASS",
    "Panels are separate pieces (not cut from one surface)",
    shared.join("; ") || "ok"
  );

  return results;
}

// ---------------------------------------------------------------------------

const files = process.argv.slice(2);
if (!files.length) {
  console.error("usage: pnpm models:validate <model.glb> [more.glb ...]");
  process.exit(2);
}

let failed = false;
const COLOR = { PASS: "\x1b[32m", WARN: "\x1b[33m", FAIL: "\x1b[31m" };
for (const file of files) {
  const results = validate(path.resolve(file));
  const fails = results.filter((r) => r.level === "FAIL").length;
  const warns = results.filter((r) => r.level === "WARN").length;
  console.log(`\n${path.basename(file)}`);
  for (const r of results) {
    console.log(`  ${COLOR[r.level]}${r.level}\x1b[0m  ${r.rule}${r.detail ? `  — ${r.detail}` : ""}`);
  }
  console.log(`  => ${fails ? `${COLOR.FAIL}REJECTED` : `${COLOR.PASS}ACCEPTED`}\x1b[0m (${fails} fail, ${warns} warn)`);
  failed ||= fails > 0;
}
process.exit(failed ? 1 : 0);
