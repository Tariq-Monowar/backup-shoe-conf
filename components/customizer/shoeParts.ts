import type { ShoePartConfig } from "@/data/customizerConfig";
import { SPEC_MESH_PREFIX } from "@/data/customizerConfig";

/**
 * Which customizer part a mesh belongs to.
 *
 * Part configs list mesh-name patterns (`ShoePartConfig.meshNames`). Two kinds:
 *  - `spec:<name>`: models built to the 3D model spec. Matches the exact name
 *    plus an optional `_lateral` / `_medial` / `_2` suffix, so
 *    `spec:quarter` matches `quarter_lateral` but never `quarter_overlay`.
 *  - anything else: the older AI-generated models. Exact match; for
 *    `shoe_...` patterns also `<pattern>.x` / `<pattern>_x`; otherwise a
 *    substring match.
 */

/** Generated models name their nodes `tripo_*`; the app shows them as `shoe_*`. */
export const publicMeshName = (name: string) => name.replace(/^tripo_/i, "shoe_");

export function meshMatchesPattern(meshName: string, pattern: string): boolean {
  if (pattern.startsWith(SPEC_MESH_PREFIX)) {
    const base = pattern.slice(SPEC_MESH_PREFIX.length);
    return new RegExp(`^${base}(_(lateral|medial|\\d+))?$`).test(meshName);
  }

  const mesh = publicMeshName(meshName.toLowerCase().trim());
  const target = publicMeshName(pattern.toLowerCase().trim());
  if (mesh === target) return true;
  if (target.startsWith("shoe_")) return mesh.startsWith(`${target}.`) || mesh.startsWith(`${target}_`);
  return mesh.includes(target);
}

export function findPartForMesh(parts: ShoePartConfig[], meshName: string): ShoePartConfig | undefined {
  return parts.find((part) => part.meshNames.some((pattern) => meshMatchesPattern(meshName, pattern)));
}
