import * as THREE from "three";
import type { ShoeCatalogItem } from "@/data/customizerConfig";
import { applySeams, type SeamMap } from "./partSeams";
import { findPartForMesh, publicMeshName } from "./shoeParts";
import { disposeMeshResources, initMeshMaterials, meshData } from "./shoeMaterials";
import { STAGE } from "./stage";

/**
 * Turns a loaded GLTF scene into the shoe shown on the stage:
 *  1. clone it (the GLTF cache is shared and must stay untouched),
 *  2. scale and centre it to the stage size,
 *  3. clean the part borders with the seam map, if there is one,
 *  4. give every mesh its own materials and measure its model colour.
 */
export function prepareShoeScene(gltfScene: THREE.Object3D, seamMap: SeamMap | null): THREE.Object3D {
  const root = gltfScene.clone(true);
  fitToStage(root);

  forEachMesh(root, (mesh) => {
    mesh.castShadow = true;
    mesh.receiveShadow = true;

    const sharedGeometry = mesh.geometry;
    const segments = applySeams(mesh, seamMap?.meshes[mesh.name]).map(publicMeshName);
    mesh.name = segments[0];
    initMeshMaterials(mesh, segments, mesh.geometry !== sharedGeometry);
  });

  // Each mesh's typical colour, by name: segments of other meshes that belong
  // to it show its colour in the "model" look.
  const modelColors = new Map<string, THREE.Color>();
  forEachMesh(root, (mesh) => {
    const color = meshData(mesh).modelColor;
    if (color) modelColors.set(mesh.name, color);
  });
  root.userData.modelColors = modelColors;

  return root;
}

/**
 * The shoe's clean lining colour: the model colour of the part named by
 * `shoe.liningMatchesPart`, or undefined (lining keeps the model's own look).
 */
export function liningColorFor(root: THREE.Object3D, shoe: ShoeCatalogItem): THREE.Color | undefined {
  const part = shoe.parts.find((p) => p.id === shoe.liningMatchesPart);
  if (!part) return undefined;
  const modelColors = root.userData.modelColors as Map<string, THREE.Color>;
  const meshName = [...modelColors.keys()].find((name) => findPartForMesh([part], name));
  return meshName ? modelColors.get(meshName) : undefined;
}

/** Frees everything `prepareShoeScene` created. */
export function disposeShoeScene(root: THREE.Object3D): void {
  root.traverse(disposeMeshResources);
}

export function forEachMesh(root: THREE.Object3D, visit: (mesh: THREE.Mesh) => void): void {
  root.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) visit(child as THREE.Mesh);
  });
}

/** Scales the model so its longest side is `STAGE.shoeLength`, centred on the stage. */
function fitToStage(root: THREE.Object3D): void {
  const box = new THREE.Box3().setFromObject(root);
  const size = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());
  const longest = Math.max(size.x, size.y, size.z);
  const scale = longest > 0 ? STAGE.shoeLength / longest : 1;

  root.scale.setScalar(scale);
  root.position.set(-center.x * scale, STAGE.shoeCenterY - center.y * scale, -center.z * scale);
  root.updateMatrixWorld(true);
}

/** Development aid: prints each mesh and the part it maps to. */
export function logShoeMeshes(root: THREE.Object3D, shoe: ShoeCatalogItem): void {
  const rows: Record<string, string | number | undefined>[] = [];
  forEachMesh(root, (mesh) => {
    rows.push({
      mesh: mesh.name || "(unnamed)",
      material: meshData(mesh).originalMaterial?.name,
      vertices: mesh.geometry.attributes.position?.count,
      part: findPartForMesh(shoe.parts, mesh.name)?.name ?? "(unmapped)",
      seamSegments: meshData(mesh).segments.length - 1,
    });
  });
  console.groupCollapsed(`[shoe] ${shoe.name}: ${rows.length} meshes (${shoe.modelUrl})`);
  console.table(rows);
  console.groupEnd();
}
