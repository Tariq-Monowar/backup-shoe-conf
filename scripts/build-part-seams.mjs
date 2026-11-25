#!/usr/bin/env node
/**
 * Part-seam cleanup for the AI-generated shoe models.
 *
 * Each GLB is one continuous surface that was split into parts by assigning
 * whole triangles to meshes. That labelling is noisy: panel edges are
 * saw-toothed, and slivers of one part sit inside the seams of its
 * neighbours. With the baked textures nobody notices. As soon as a part gets
 * a flat custom colour, every stray triangle shows (yellow slivers in black
 * seams, jagged borders).
 *
 * This tool treats the whole shoe as one triangle graph with label = mesh, and:
 *   1. smooths the label field: a triangle joins the label that dominates its
 *      vertex ring (removes saw-teeth and 1–2 triangle wide strips);
 *   2. reassigns small islands that border another part to that neighbour;
 *   3. blurs the part weights along the surface (σ = BORDER_SIGMA_MM) and
 *      takes the place where two parts' weights are equal as the new border:
 *      a smooth curve, free of torn edges, independent of triangle edges.
 *
 * The GLB is not modified. The result is a JSON file next to it:
 *   { version: 3, meshes: { "<node name>": {
 *       reassign?: { "<part mesh>": [firstTriangle, count, ...] },
 *       crossing?: { "<part mesh>": { tris: [first, count, ...], field: base64 Int8 x3 per tri } } } } }
 * `reassign` moves whole triangles to another part. `crossing` lists the
 * triangles the new border runs through, with a per-corner part field.
 * components/customizer/partSeams.ts draws one clipped copy per part, so the
 * border is cut at pixel precision.
 *
 * Usage:  pnpm models:seams                    (all catalogue models)
 *         node scripts/build-part-seams.mjs public/models/PALERMO.glb
 */

import fs from "node:fs";
import path from "node:path";
import { ROOT, parseGlb, sanitizeNodeName } from "./lib/glb.mjs";

const DEFAULT_MODELS = ["PALERMO.glb", "2.glb", "3.glb", "4.2.glb", "5.glb"].map((f) =>
  path.join(ROOT, "public", "models", f)
);

const WELD_STEP = 1e-5; // vertex weld tolerance (model units)
const SMOOTH_PASSES = 8;
const SMOOTH_MAJORITY = 0.6; // share of the vertex ring a foreign label needs to win
const ISLAND_PASSES = 3;
const ISLAND_MAX_LABEL_SHARE = 0.02; // island < 2 % of its mesh's area ...
const ISLAND_MAX_TOTAL_SHARE = 0.003; // ... and < 0.3 % of the whole shoe
const SHOE_LENGTH_MM = 290; // real-world length the model's longest side stands for
const BORDER_SIGMA_MM = 1.8; // smoothing radius of part borders along the surface
const SLOTS = 4; // max parts tracked per vertex (junctions rarely exceed 3)
const LINING_NAME = "__lining"; // pseudo part: inner surfaces keep the model's own look
const LINING_FACING = -0.05; // mean cos(normal, away from the foot) below this = faces the inside
const FOOT_HEIGHT = 0.6; // foot line height, share of the toe box height
const FOOT_INSET = 0.15; // foot line stops this share of the length short of each end
const END_SHARE = 0.15; // the toe box height is measured over this share of each end
const VIEW_AZIMUTHS = 16; // visibility check: directions around the shoe ...
const VIEW_ELEVATIONS = [-10, 5, 20]; // ... at these low angles (degrees), never into the opening
const VIEW_HIGH_ELEVATIONS = [40, 65]; // views from above: count only for outward-facing surfaces
const VIEW_PIXEL_MM = 0.5; // z-buffer pixel size
const VIEW_DEPTH_TOLERANCE_MM = 0.4; // thinner than any wall
const VIEW_FACING_DOUBT = 0.3; // normals only overrule visibility when this clear
const RAISED_HEIGHT = 0.7; // above this share of the shoe's height ...
const RAISED_FLATNESS = 0.7; // ... a mostly horizontal lining island is really outside
const RIM_SHARE = 0.02; // the highest 2 % of vertices: the collar rim around the opening

function readGlb(file) {
  const { gltf, accessor } = parseGlb(file);
  const meshes = [];
  for (const node of gltf.nodes) {
    if (node.mesh === undefined) continue;
    if (node.matrix || node.rotation || node.scale || node.translation) {
      throw new Error(`${path.basename(file)}: node "${node.name}" has a transform; not supported`);
    }
    const prim = gltf.meshes[node.mesh].primitives;
    if (prim.length !== 1) throw new Error(`${path.basename(file)}: "${node.name}" has ${prim.length} primitives`);
    meshes.push({
      name: sanitizeNodeName(node.name ?? `mesh_${node.mesh}`),
      positions: accessor(prim[0].attributes.POSITION),
      normals: accessor(prim[0].attributes.NORMAL),
      indices: Uint32Array.from(accessor(prim[0].indices)),
    });
  }
  const names = new Set(meshes.map((m) => m.name));
  if (names.size !== meshes.length) throw new Error(`${path.basename(file)}: duplicate mesh names`);
  return meshes;
}

// ---------------------------------------------------------------------------
// Global triangle graph
// ---------------------------------------------------------------------------

function buildGraph(meshes) {
  const triCount = meshes.reduce((n, m) => n + m.indices.length / 3, 0);
  const tri = new Uint32Array(triCount * 3); // welded vertex ids
  const label = new Int32Array(triCount);
  const area = new Float64Array(triCount);
  const triBase = [];

  const weld = new Map();
  const weldPos = [];
  const meshVertexIds = [];
  let t = 0;
  meshes.forEach((m, mi) => {
    triBase.push(t);
    const p = m.positions;
    const ids = new Uint32Array(p.length / 3);
    for (let v = 0; v < ids.length; v++) {
      const key = `${Math.round(p[v * 3] / WELD_STEP)},${Math.round(p[v * 3 + 1] / WELD_STEP)},${Math.round(p[v * 3 + 2] / WELD_STEP)}`;
      let id = weld.get(key);
      if (id === undefined) {
        weld.set(key, (id = weld.size));
        weldPos.push(p[v * 3], p[v * 3 + 1], p[v * 3 + 2]);
      }
      ids[v] = id;
    }
    meshVertexIds.push(ids);
    for (let f = 0; f < m.indices.length; f += 3, t++) {
      const [a, b, c] = [m.indices[f], m.indices[f + 1], m.indices[f + 2]];
      tri[t * 3] = ids[a];
      tri[t * 3 + 1] = ids[b];
      tri[t * 3 + 2] = ids[c];
      label[t] = mi;
      const ux = p[b * 3] - p[a * 3], uy = p[b * 3 + 1] - p[a * 3 + 1], uz = p[b * 3 + 2] - p[a * 3 + 2];
      const vx = p[c * 3] - p[a * 3], vy = p[c * 3 + 1] - p[a * 3 + 1], vz = p[c * 3 + 2] - p[a * 3 + 2];
      area[t] = 0.5 * Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx);
    }
  });
  const vertCount = weld.size;

  // vertex -> triangles (CSR)
  const ringStart = new Uint32Array(vertCount + 1);
  for (let i = 0; i < tri.length; i++) ringStart[tri[i] + 1]++;
  for (let v = 0; v < vertCount; v++) ringStart[v + 1] += ringStart[v];
  const ring = new Uint32Array(tri.length);
  const fill = ringStart.slice(0, vertCount);
  for (let i = 0; i < tri.length; i++) ring[fill[tri[i]]++] = (i / 3) | 0;

  // triangle -> edge-adjacent triangles (via shared welded edges)
  const edgeOwners = new Map();
  for (let f = 0; f < triCount; f++) {
    for (let e = 0; e < 3; e++) {
      const a = tri[f * 3 + e], b = tri[f * 3 + ((e + 1) % 3)];
      const key = a < b ? a * vertCount + b : b * vertCount + a;
      const list = edgeOwners.get(key);
      if (list) list.push(f);
      else edgeOwners.set(key, [f]);
    }
  }
  const neighbours = Array.from({ length: triCount }, () => []);
  for (const owners of edgeOwners.values()) {
    for (let i = 0; i < owners.length; i++)
      for (let j = i + 1; j < owners.length; j++) {
        neighbours[owners[i]].push(owners[j]);
        neighbours[owners[j]].push(owners[i]);
      }
  }

  return {
    triCount, tri, label, area, triBase, ring, ringStart, neighbours,
    vertCount, weldPos: Float64Array.from(weldPos), meshVertexIds, edgeOwners,
  };
}

// 1. Majority smoothing over each triangle's vertex ring (area weighted).
function smoothLabels(g) {
  let changedTotal = 0;
  const weights = new Map();
  for (let pass = 0; pass < SMOOTH_PASSES; pass++) {
    const next = g.label.slice();
    let changed = 0;
    for (let f = 0; f < g.triCount; f++) {
      weights.clear();
      let total = 0;
      for (let k = 0; k < 3; k++) {
        const v = g.tri[f * 3 + k];
        for (let r = g.ringStart[v]; r < g.ringStart[v + 1]; r++) {
          const n = g.ring[r];
          if (n === f) continue;
          const w = g.area[n];
          weights.set(g.label[n], (weights.get(g.label[n]) ?? 0) + w);
          total += w;
        }
      }
      if (total === 0) continue;
      let best = g.label[f], bestW = 0;
      for (const [l, w] of weights) {
        if (w > bestW) {
          best = l;
          bestW = w;
        }
      }
      if (best !== g.label[f] && bestW > SMOOTH_MAJORITY * total) {
        next[f] = best;
        changed++;
      }
    }
    g.label.set(next);
    changedTotal += changed;
    if (!changed) break;
  }
  return changedTotal;
}

// 2. Small same-label islands that border another label join that neighbour.
/**
 * `keepLabel` (optional): islands of this label are never absorbed. Used for
 * the lining, whose small separate pieces (back of the tongue, inside of the
 * collar) are real and must not take the outside colour.
 */
function absorbIslands(g, meshCount, keepLabel = -1) {
  const totalArea = g.area.reduce((s, a) => s + a, 0);
  let changedTotal = 0;
  for (let pass = 0; pass < ISLAND_PASSES; pass++) {
    const labelArea = new Float64Array(meshCount);
    for (let f = 0; f < g.triCount; f++) labelArea[g.label[f]] += g.area[f];

    const comp = new Int32Array(g.triCount).fill(-1);
    let changed = 0;
    const stack = [];
    for (let seed = 0; seed < g.triCount; seed++) {
      if (comp[seed] !== -1) continue;
      const l = g.label[seed];
      const members = [];
      const border = new Map();
      let a = 0;
      comp[seed] = seed;
      stack.push(seed);
      while (stack.length) {
        const f = stack.pop();
        members.push(f);
        a += g.area[f];
        for (const n of g.neighbours[f]) {
          if (g.label[n] === l) {
            if (comp[n] === -1) {
              comp[n] = seed;
              stack.push(n);
            }
          } else {
            border.set(g.label[n], (border.get(g.label[n]) ?? 0) + 1);
          }
        }
      }
      if (!border.size) continue; // separate object, not a labelling error
      if (l === keepLabel) continue;
      if (a >= ISLAND_MAX_LABEL_SHARE * labelArea[l] || a >= ISLAND_MAX_TOTAL_SHARE * totalArea) continue;
      let target = -1, best = 0;
      for (const [nl, count] of border) {
        if (count > best) {
          target = nl;
          best = count;
        }
      }
      for (const f of members) g.label[f] = target;
      changed += members.length;
    }
    changedTotal += changed;
    if (!changed) break;
  }
  return changedTotal;
}

/** Vertex -> vertex adjacency (CSR) over the welded triangle edges. */
function vertexAdjacency(g) {
  const V = g.vertCount;
  const start = new Uint32Array(V + 1);
  for (const key of g.edgeOwners.keys()) {
    const a = Math.floor(key / V);
    start[a + 1]++;
    start[key - a * V + 1]++;
  }
  for (let v = 0; v < V; v++) start[v + 1] += start[v];
  const list = new Uint32Array(start[V]);
  const fill = start.slice(0, V);
  for (const key of g.edgeOwners.keys()) {
    const a = Math.floor(key / V), b = key - a * V;
    list[fill[a]++] = b;
    list[fill[b]++] = a;
  }
  return { start, list };
}

/** Adds `value` for `label` into the fixed slot block at `base`; drops a 5th label. */
function addSlot(labels, weights, base, label, value) {
  for (let s = 0; s < SLOTS; s++) {
    const l = labels[base + s];
    if (l === label) {
      weights[base + s] += value;
      return;
    }
    if (l === -1) {
      labels[base + s] = label;
      weights[base + s] = value;
      return;
    }
  }
}

/**
 * 3. Smooth part field. Each vertex gets soft part weights (up to SLOTS parts),
 * initialised from its incident triangles and diffused for ~2σ² Jacobi steps
 * inside a band around the borders. That is a Gaussian blur of σ (in edges)
 * along the surface. The new border is the place where two parts' weights are
 * equal: a smooth curve, free of triangle steps and of wobble shorter than
 * a few σ. Straight stretches keep their position; corners round off at ~σ.
 */
function smoothPartField(g, sigmaEdges) {
  const V = g.vertCount;
  const adj = vertexAdjacency(g);
  const labels = new Int32Array(V * SLOTS).fill(-1);
  const weights = new Float32Array(V * SLOTS);

  for (let f = 0; f < g.triCount; f++) {
    for (let k = 0; k < 3; k++) addSlot(labels, weights, g.tri[f * 3 + k] * SLOTS, g.label[f], g.area[f]);
  }
  const normalise = (v) => {
    let sum = 0;
    for (let s = 0; s < SLOTS; s++) sum += weights[v * SLOTS + s];
    if (sum > 0) for (let s = 0; s < SLOTS; s++) weights[v * SLOTS + s] /= sum;
  };
  for (let v = 0; v < V; v++) normalise(v);

  // Band: everything within ~3σ of a vertex where parts meet.
  const iterations = Math.max(1, Math.round(2 * sigmaEdges * sigmaEdges));
  const rings = Math.ceil(3 * sigmaEdges) + 1;
  const depth = new Int32Array(V).fill(-1);
  let frontier = [];
  for (let v = 0; v < V; v++) {
    if (labels[v * SLOTS + 1] !== -1) {
      depth[v] = 0;
      frontier.push(v);
    }
  }
  const band = [...frontier];
  for (let r = 1; r <= rings && frontier.length; r++) {
    const next = [];
    for (const v of frontier) {
      for (let i = adj.start[v]; i < adj.start[v + 1]; i++) {
        const u = adj.list[i];
        if (depth[u] === -1) {
          depth[u] = r;
          next.push(u);
          band.push(u);
        }
      }
    }
    frontier = next;
  }

  const nextLabels = new Int32Array(band.length * SLOTS);
  const nextWeights = new Float32Array(band.length * SLOTS);
  for (let it = 0; it < iterations; it++) {
    nextLabels.fill(-1);
    nextWeights.fill(0);
    for (let b = 0; b < band.length; b++) {
      const v = band[b];
      const o = b * SLOTS;
      for (let s = 0; s < SLOTS && labels[v * SLOTS + s] !== -1; s++) {
        addSlot(nextLabels, nextWeights, o, labels[v * SLOTS + s], 0.5 * weights[v * SLOTS + s]);
      }
      const deg = adj.start[v + 1] - adj.start[v];
      if (!deg) continue;
      const share = 0.5 / deg;
      for (let i = adj.start[v]; i < adj.start[v + 1]; i++) {
        const u = adj.list[i];
        for (let s = 0; s < SLOTS && labels[u * SLOTS + s] !== -1; s++) {
          addSlot(nextLabels, nextWeights, o, labels[u * SLOTS + s], share * weights[u * SLOTS + s]);
        }
      }
    }
    for (let b = 0; b < band.length; b++) {
      const v = band[b];
      labels.set(nextLabels.subarray(b * SLOTS, b * SLOTS + SLOTS), v * SLOTS);
      weights.set(nextWeights.subarray(b * SLOTS, b * SLOTS + SLOTS), v * SLOTS);
      normalise(v);
    }
  }

  /** weight of `label` at v minus the strongest other part: > 0 means `label` wins. */
  const field = (v, label) => {
    let own = 0, other = 0;
    for (let s = 0; s < SLOTS; s++) {
      const l = labels[v * SLOTS + s];
      if (l === -1) break;
      if (l === label) own = weights[v * SLOTS + s];
      else other = Math.max(other, weights[v * SLOTS + s]);
    }
    return own - other;
  };
  const winner = (v) => {
    let best = -1, bestW = -1;
    for (let s = 0; s < SLOTS; s++) {
      const l = labels[v * SLOTS + s];
      if (l === -1) break;
      if (weights[v * SLOTS + s] > bestW) {
        best = l;
        bestW = weights[v * SLOTS + s];
      }
    }
    return best;
  };
  return { field, winner, iterations, bandSize: band.length };
}

/**
 * 3. Lining. The generated meshes hold the outside of a panel and the lining
 * behind it in one piece, so a custom colour would also paint the inside of
 * the shoe. The model's vertex normals point out of the visible surface:
 * outside the shoe they point away from the foot, on the lining, insole and
 * the back of the tongue they point towards it.
 *
 * The foot is approximated as an "L": a line along the shoe at foot height
 * (measured against the toe box, the lower end), and the leg rising through
 * the ankle opening (under the collar rim, the highest part of the shoe).
 * Models are Y-up with their length along the longer horizontal axis.
 * Triangles that face the foot move to `liningLabel` and keep the model's
 * own look.
 */
function markLining(g, meshes, liningLabel) {
  const P = g.weldPos;
  const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < P.length; i += 3) {
    for (let c = 0; c < 3; c++) {
      lo[c] = Math.min(lo[c], P[i + c]);
      hi[c] = Math.max(hi[c], P[i + c]);
    }
  }
  const L = hi[0] - lo[0] >= hi[2] - lo[2] ? 0 : 2; // length axis
  const len = hi[L] - lo[L];
  const alongOf = (i) => (P[i + L] - lo[L]) / len;

  // Foot height: the toe box is the lower end of the shoe; the foot sits at
  // FOOT_HEIGHT of its height (not of the whole shoe: high-tops are tall).
  let topLo = -Infinity, topHi = -Infinity;
  for (let i = 0; i < P.length; i += 3) {
    if (alongOf(i) < END_SHARE) topLo = Math.max(topLo, P[i + 1]);
    else if (alongOf(i) > 1 - END_SHARE) topHi = Math.max(topHi, P[i + 1]);
  }
  const footY = lo[1] + FOOT_HEIGHT * (Math.min(topLo, topHi) - lo[1]);

  // Leg: rises through the ankle opening, i.e. under the highest part of the
  // shoe (the collar rim around the opening).
  const heights = [];
  for (let i = 1; i < P.length; i += 3) heights.push(P[i]);
  heights.sort((x, y) => y - x);
  const rimY = heights[Math.floor(heights.length * RIM_SHARE)];
  let rimAlong = 0, rimCount = 0;
  for (let i = 0; i < P.length; i += 3) {
    if (P[i + 1] >= rimY) {
      rimAlong += P[i + L];
      rimCount++;
    }
  }
  const legAt = rimAlong / rimCount;

  const point = (alongValue, height) => {
    const p = lo.map((l, c) => (l + hi[c]) / 2);
    p[L] = alongValue;
    p[1] = height;
    return p;
  };
  const skeleton = [
    [point(lo[L] + FOOT_INSET * len, footY), point(hi[L] - FOOT_INSET * len, footY)], // foot, heel to toe
    [point(legAt, footY), point(legAt, hi[1] + len)], // leg, up out of the opening
  ];

  /** Unit vector from the nearest point of the foot skeleton to p. */
  const awayFromFoot = (x, y, z) => {
    let best = null, bestSq = Infinity;
    for (const [a, b] of skeleton) {
      const ab = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
      const rel = [x - a[0], y - a[1], z - a[2]];
      const t = Math.max(0, Math.min(1, (rel[0] * ab[0] + rel[1] * ab[1] + rel[2] * ab[2]) / (ab[0] ** 2 + ab[1] ** 2 + ab[2] ** 2)));
      const d = [rel[0] - ab[0] * t, rel[1] - ab[1] * t, rel[2] - ab[2] * t];
      const sq = d[0] ** 2 + d[1] ** 2 + d[2] ** 2;
      if (sq < bestSq) {
        best = d;
        bestSq = sq;
      }
    }
    const l = Math.sqrt(bestSq) || 1;
    return [best[0] / l, best[1] / l, best[2] / l];
  };

  let marked = 0;
  g.facing = new Float32Array(g.triCount);
  g.labelBeforeLining = g.label.slice();
  meshes.forEach((m, mi) => {
    const { positions: p, normals: n, indices } = m;
    for (let f = 0; f < indices.length / 3; f++) {
      let facing = 0;
      for (let k = 0; k < 3; k++) {
        const v = indices[f * 3 + k] * 3;
        const away = awayFromFoot(p[v], p[v + 1], p[v + 2]);
        facing += n[v] * away[0] + n[v + 1] * away[1] + n[v + 2] * away[2];
      }
      g.facing[g.triBase[mi] + f] = facing / 3;
      if (facing / 3 < LINING_FACING) {
        g.label[g.triBase[mi] + f] = liningLabel;
        marked++;
      }
    }
  });
  return marked;
}

/**
 * 3b. Lining pieces that are really outside. High up in the shoe, a roughly
 * horizontal surface (the top edge of the tongue, the collar rim) is seen
 * from above, so it is never lining, even where the model's normals claim
 * it faces inwards. Such islands go back to the part they border most.
 * Orientation-free (|normal.y|), so flipped triangles don't matter.
 */
function reviveRaisedLining(g, liningLabel) {
  const P = g.weldPos;
  let lo = Infinity, hi = -Infinity;
  for (let i = 1; i < P.length; i += 3) {
    lo = Math.min(lo, P[i]);
    hi = Math.max(hi, P[i]);
  }
  const minY = lo + RAISED_HEIGHT * (hi - lo);

  const seen = new Uint8Array(g.triCount);
  let revived = 0;
  for (let seed = 0; seed < g.triCount; seed++) {
    if (seen[seed] || g.label[seed] !== liningLabel) continue;
    const members = [];
    const border = new Map();
    let area = 0, y = 0, flat = 0;
    const stack = [seed];
    seen[seed] = 1;
    while (stack.length) {
      const f = stack.pop();
      members.push(f);
      const a = P.subarray(g.tri[f * 3] * 3), b = P.subarray(g.tri[f * 3 + 1] * 3), c = P.subarray(g.tri[f * 3 + 2] * 3);
      const n = cross([b[0] - a[0], b[1] - a[1], b[2] - a[2]], [c[0] - a[0], c[1] - a[1], c[2] - a[2]]);
      const len = Math.hypot(n[0], n[1], n[2]) || 1;
      area += g.area[f];
      y += g.area[f] * (a[1] + b[1] + c[1]) / 3;
      flat += g.area[f] * Math.abs(n[1] / len);
      for (const nb of g.neighbours[f]) {
        if (g.label[nb] === liningLabel) {
          if (!seen[nb]) {
            seen[nb] = 1;
            stack.push(nb);
          }
        } else {
          border.set(g.label[nb], (border.get(g.label[nb]) ?? 0) + 1);
        }
      }
    }
    if (!border.size || y / area < minY || flat / area < RAISED_FLATNESS) continue;
    let target = -1, best = 0;
    for (const [label, count] of border) {
      if (count > best) {
        target = label;
        best = count;
      }
    }
    for (const f of members) g.label[f] = target;
    revived += members.length;
  }
  return revived;
}

const cross = (u, v) => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];

/**
 * 3c. Visibility check. Normals of generated meshes are unreliable over whole
 * regions, so the normal-based guess is corrected by what can actually be
 * seen: the shoe is rendered (software z-buffer, orthographic) from
 * VIEW_AZIMUTHS directions around it at each of VIEW_ELEVATIONS (low angles,
 * so nothing is seen through the ankle opening) and VIEW_HIGH_ELEVATIONS
 * (from above; counted only for surfaces facing away from the foot).
 *  - Seen from outside, and not clearly facing the foot -> outside.
 *  - Never seen from outside, and not clearly facing away from the foot -> lining.
 * Surfaces hidden under straps keep their label (they clearly face outwards).
 */
function correctLiningByVisibility(g, liningLabel, mmPerUnit) {
  const P = g.weldPos;
  const px = VIEW_PIXEL_MM / mmPerUnit;
  const eps = VIEW_DEPTH_TOLERANCE_MM / mmPerUnit;
  const render = (elevations) => {
    const seen = new Uint8Array(g.triCount);
    for (const elevationDeg of elevations) {
      for (let k = 0; k < VIEW_AZIMUTHS; k++) {
        const az = (2 * Math.PI * k) / VIEW_AZIMUTHS;
        const el = (elevationDeg * Math.PI) / 180;
        // View direction d (towards the shoe), screen axes u (horizontal), v.
        const d = [-Math.cos(el) * Math.cos(az), -Math.sin(el), -Math.cos(el) * Math.sin(az)];
        const u = normalize3(cross([0, 1, 0], d));
        const v = cross(d, u);
        markVisible(g, P, d, u, v, px, eps, seen);
      }
    }
    return seen;
  };
  // Low views never look into the opening. High views also see the top of the
  // tongue and straps (hidden from low angles behind the collar), but also the
  // inside through the opening, so they only count for surfaces facing away
  // from the foot.
  const low = render(VIEW_ELEVATIONS);
  const high = render(VIEW_HIGH_ELEVATIONS);
  const visible = new Uint8Array(g.triCount);
  for (let f = 0; f < g.triCount; f++) visible[f] = low[f] || (high[f] && g.facing[f] > 0) ? 1 : 0;

  let toOutside = 0, toLining = 0;
  for (let f = 0; f < g.triCount; f++) {
    const isLining = g.label[f] === liningLabel;
    if (isLining && visible[f] && g.facing[f] > -VIEW_FACING_DOUBT) {
      g.label[f] = g.labelBeforeLining[f];
      toOutside++;
    } else if (!isLining && !visible[f] && g.facing[f] < VIEW_FACING_DOUBT) {
      g.label[f] = liningLabel;
      toLining++;
    }
  }
  return { toOutside, toLining };
}

/** One orthographic view: z-buffer all triangles, then flag those that are frontmost. */
function markVisible(g, P, d, u, v, px, eps, visible) {
  const n = g.weldPos.length / 3;
  const sx = new Float32Array(n), sy = new Float32Array(n), sz = new Float32Array(n);
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (let i = 0; i < n; i++) {
    const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2];
    sx[i] = (x * u[0] + y * u[1] + z * u[2]) / px;
    sy[i] = (x * v[0] + y * v[1] + z * v[2]) / px;
    sz[i] = x * d[0] + y * d[1] + z * d[2]; // larger = further
    minX = Math.min(minX, sx[i]); maxX = Math.max(maxX, sx[i]);
    minY = Math.min(minY, sy[i]); maxY = Math.max(maxY, sy[i]);
  }
  const W = Math.ceil(maxX - minX) + 2, H = Math.ceil(maxY - minY) + 2;
  const depth = new Float32Array(W * H).fill(Infinity);

  const raster = (f, test) => {
    const a = g.tri[f * 3], b = g.tri[f * 3 + 1], c = g.tri[f * 3 + 2];
    const ax = sx[a] - minX, ay = sy[a] - minY, bx = sx[b] - minX, by = sy[b] - minY, cx = sx[c] - minX, cy = sy[c] - minY;
    const area = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay);
    const x0 = Math.max(0, Math.floor(Math.min(ax, bx, cx))), x1 = Math.min(W - 1, Math.ceil(Math.max(ax, bx, cx)));
    const y0 = Math.max(0, Math.floor(Math.min(ay, by, cy))), y1 = Math.min(H - 1, Math.ceil(Math.max(ay, by, cy)));
    let hit = false, covered = false;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const qx = x + 0.5, qy = y + 0.5;
        let w0 = (bx - qx) * (cy - qy) - (cx - qx) * (by - qy);
        let w1 = (cx - qx) * (ay - qy) - (ax - qx) * (cy - qy);
        let w2 = (ax - qx) * (by - qy) - (bx - qx) * (ay - qy);
        if (Math.abs(area) < 1e-12) continue;
        w0 /= area; w1 /= area; w2 /= area;
        if (w0 < 0 || w1 < 0 || w2 < 0) continue;
        covered = true;
        const z = w0 * sz[a] + w1 * sz[b] + w2 * sz[c];
        const i = y * W + x;
        if (!test) {
          if (z < depth[i]) depth[i] = z;
        } else if (z <= depth[i] + eps) {
          hit = true;
        }
      }
    }
    // Sub-pixel triangle: use its centre.
    if (!covered) {
      const x = Math.min(W - 1, Math.max(0, Math.floor((ax + bx + cx) / 3)));
      const y = Math.min(H - 1, Math.max(0, Math.floor((ay + by + cy) / 3)));
      const z = (sz[a] + sz[b] + sz[c]) / 3;
      const i = y * W + x;
      if (!test) {
        if (z < depth[i]) depth[i] = z;
      } else if (z <= depth[i] + eps) {
        hit = true;
      }
    }
    return hit;
  };

  for (let f = 0; f < g.triCount; f++) raster(f, false);
  for (let f = 0; f < g.triCount; f++) if (!visible[f] && raster(f, true)) visible[f] = 1;
}

const normalize3 = (a) => {
  const l = Math.hypot(a[0], a[1], a[2]) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};

const b64 = (typed) => Buffer.from(typed.buffer, typed.byteOffset, typed.byteLength).toString("base64");

function encodeRanges(sorted) {
  const out = [];
  for (let i = 0; i < sorted.length; ) {
    let j = i;
    while (j + 1 < sorted.length && sorted[j + 1] === sorted[j] + 1) j++;
    out.push(sorted[i], j - i + 1);
    i = j + 1;
  }
  return out;
}

const quantise = (x) => Math.max(-127, Math.min(127, Math.round(x * 127)));

function processModel(file) {
  const t0 = Date.now();
  const meshes = readGlb(file);
  const g = buildGraph(meshes);
  const smoothed = smoothLabels(g);
  const absorbed = absorbIslands(g, meshes.length);
  const labelNames = [...meshes.map((m) => m.name), LINING_NAME];

  // Model scale: real-world mm per model unit, and the typical edge length.
  let lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < g.weldPos.length; i += 3) {
    for (let c = 0; c < 3; c++) {
      lo[c] = Math.min(lo[c], g.weldPos[i + c]);
      hi[c] = Math.max(hi[c], g.weldPos[i + c]);
    }
  }
  const mmPerUnit = SHOE_LENGTH_MM / Math.max(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]);
  const edges = [];
  for (let f = 0; f < g.triCount; f += 7) {
    const a = g.tri[f * 3] * 3, b = g.tri[f * 3 + 1] * 3;
    edges.push(Math.hypot(g.weldPos[a] - g.weldPos[b], g.weldPos[a + 1] - g.weldPos[b + 1], g.weldPos[a + 2] - g.weldPos[b + 2]));
  }
  edges.sort((x, y) => x - y);
  const edgeMm = edges[edges.length >> 1] * mmPerUnit;

  const lining = markLining(g, meshes, labelNames.length - 1);
  const seen = correctLiningByVisibility(g, labelNames.length - 1, mmPerUnit);
  // Normals of generated meshes are noisy in places: outside-labelled specks
  // inside the lining join it. Lining pieces are always kept.
  const liningSpecks = absorbIslands(g, labelNames.length, labelNames.length - 1);
  const revived = reviveRaisedLining(g, labelNames.length - 1);
  const pf = smoothPartField(g, BORDER_SIGMA_MM / edgeMm);

  const result = {};
  let reassignedTotal = 0, crossingTotal = 0;
  meshes.forEach((m, mi) => {
    const base = g.triBase[mi];
    const reassign = new Map(); // label -> triangles
    const crossing = new Map(); // label -> { tris, field }
    for (let f = 0; f < m.indices.length / 3; f++) {
      const t = base + f;
      const corners = [g.tri[t * 3], g.tri[t * 3 + 1], g.tri[t * 3 + 2]];
      const winners = new Set(corners.map(pf.winner));
      winners.delete(-1);
      if (winners.size <= 1) {
        const l = winners.size ? [...winners][0] : g.label[t];
        if (l !== mi) {
          if (!reassign.has(l)) reassign.set(l, []);
          reassign.get(l).push(f);
          reassignedTotal++;
        }
        continue;
      }
      // The smoothed border runs through this triangle: one clipped copy per part.
      crossingTotal++;
      for (const l of winners) {
        if (!crossing.has(l)) crossing.set(l, { tris: [], field: [] });
        const c = crossing.get(l);
        c.tris.push(f);
        for (const v of corners) c.field.push(quantise(pf.field(v, l)));
      }
    }

    const entry = {};
    if (reassign.size) {
      entry.reassign = {};
      for (const [l, tris] of reassign) entry.reassign[labelNames[l]] = encodeRanges(tris);
    }
    if (crossing.size) {
      entry.crossing = {};
      for (const [l, c] of crossing) {
        entry.crossing[labelNames[l]] = { tris: encodeRanges(c.tris), field: b64(Int8Array.from(c.field)) };
      }
    }
    if (Object.keys(entry).length) result[m.name] = entry;
  });

  const out = file.replace(/\.glb$/i, ".seams.json");
  fs.writeFileSync(out, JSON.stringify({ version: 3, meshes: result }));
  console.log(
    `  ${path.basename(file).padEnd(12)} ${g.triCount.toLocaleString().padStart(10)} tris  ` +
      `cleanup ${smoothed}+${absorbed}, lining ${lining} (visibility +${seen.toLining}/-${seen.toOutside}, specks ${liningSpecks}, revived ${revived}), σ=${BORDER_SIGMA_MM}mm (${(BORDER_SIGMA_MM / edgeMm).toFixed(1)} edges, ` +
      `${pf.iterations} it, band ${pf.bandSize}), reassigned ${reassignedTotal}, border tris ${crossingTotal}  ` +
      `${Date.now() - t0} ms -> ${path.relative(ROOT, out)}`
  );
}

const files = process.argv.slice(2).length ? process.argv.slice(2).map((f) => path.resolve(f)) : DEFAULT_MODELS;
console.log("Building part seam maps");
for (const file of files) processModel(file);
