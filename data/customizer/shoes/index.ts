import { ShoeCatalogItem, ShoePartConfig } from "../types";
import {
  ALL_LEATHER_IDS,
  COLOR_SWATCHES,
  SOLE_MATERIAL_IDS,
  SOLE_COLOR_SWATCHES,
} from "../materials";
import { MASTER_PART_REGISTRY, isSolePart } from "../partsRegistry";
import { palermoDefinition } from "./palermo";
import { sienaDefinition } from "./siena";
import { milanoDefinition } from "./milano";
import { veronaDefinition } from "./verona";
import { aquaDefinition } from "./aqua";
import { garmischDefinition } from "./garmisch";
import { sideZipHighTopDefinition } from "./sideZipHighTop";
import { classicSneakerDefinition } from "./classicSneaker";
import { highTopCourtDefinition } from "./highTopCourt";
import { retroRunnerDefinition } from "./retroRunner";
import { giuseppeZanottiKrissDefinition } from "./giuseppeZanottiKriss";
import { blackSneakerDefinition } from "./blackSneaker";
import { runnerSneakerDefinition } from "./runnerSneaker";
import { meranoDefinition } from "./merano";

export * from "./palermo";
export * from "./siena";
export * from "./milano";
export * from "./verona";
export * from "./aqua";
export * from "./garmisch";
export * from "./sideZipHighTop";
export * from "./classicSneaker";
export * from "./highTopCourt";
export * from "./retroRunner";
export * from "./giuseppeZanottiKriss";
export * from "./blackSneaker";
export * from "./runnerSneaker";
export * from "./merano";

const ALL_DEFINITIONS = [
  palermoDefinition,
  sienaDefinition,
  milanoDefinition,
  veronaDefinition,
  aquaDefinition,
  garmischDefinition,
  sideZipHighTopDefinition,
  classicSneakerDefinition,
  highTopCourtDefinition,
  retroRunnerDefinition,
  giuseppeZanottiKrissDefinition,
  blackSneakerDefinition,
  runnerSneakerDefinition,
  meranoDefinition,
];

// =========================================================================
// 1. Dynamic Model Mesh Registry (Specific Mesh Names per Model's .glb)
// =========================================================================
export const SHOE_MODEL_MESHES: Record<string, Record<string, string[]>> = {};

// =========================================================================
// 2. Model Configuration Schema (Active Editable Parts per Model)
// =========================================================================
export const shoeConfigs: Record<string, string[]> = {};

// Populate registries from modular shoe definitions
for (const def of ALL_DEFINITIONS) {
  const normKey = def.id.toLowerCase().trim();
  SHOE_MODEL_MESHES[normKey] = def.meshMap;
  shoeConfigs[normKey] = def.partIds;

  // Map by name as well (e.g. "palermo", "siena", "milano", "aqua", etc.)
  const nameKey = def.name.toLowerCase().trim();
  SHOE_MODEL_MESHES[nameKey] = def.meshMap;
  shoeConfigs[nameKey] = def.partIds;
}

// Aliases for shoe catalog IDs and legacy keys
SHOE_MODEL_MESHES["siena"] = sienaDefinition.meshMap;
shoeConfigs["siena"] = sienaDefinition.partIds;
SHOE_MODEL_MESHES["shoe-2"] = sienaDefinition.meshMap;
shoeConfigs["shoe-2"] = sienaDefinition.partIds;

SHOE_MODEL_MESHES["milano"] = milanoDefinition.meshMap;
shoeConfigs["shoe-3"] = milanoDefinition.partIds;

SHOE_MODEL_MESHES["verona"] = veronaDefinition.meshMap;
shoeConfigs["shoe-4"] = veronaDefinition.partIds;

SHOE_MODEL_MESHES["aqua"] = aquaDefinition.meshMap;
shoeConfigs["shoe-5"] = aquaDefinition.partIds;

SHOE_MODEL_MESHES["garmisch"] = garmischDefinition.meshMap;
shoeConfigs["shoe-6"] = garmischDefinition.partIds;
shoeConfigs["garmishch"] = garmischDefinition.partIds;

SHOE_MODEL_MESHES["side_zip_high_top_sneaker"] = sideZipHighTopDefinition.meshMap;
shoeConfigs["side_zip_high_top_sneaker"] = sideZipHighTopDefinition.partIds;
SHOE_MODEL_MESHES["shoe-7"] = sideZipHighTopDefinition.meshMap;
shoeConfigs["shoe-7"] = sideZipHighTopDefinition.partIds;
SHOE_MODEL_MESHES["7"] = sideZipHighTopDefinition.meshMap;
shoeConfigs["7"] = sideZipHighTopDefinition.partIds;
SHOE_MODEL_MESHES["sneaker7"] = sideZipHighTopDefinition.meshMap;
shoeConfigs["sneaker7"] = sideZipHighTopDefinition.partIds;
SHOE_MODEL_MESHES["side-zip-high-top-sneaker"] = sideZipHighTopDefinition.meshMap;
shoeConfigs["side-zip-high-top-sneaker"] = sideZipHighTopDefinition.partIds;

SHOE_MODEL_MESHES["classic_sneaker"] = classicSneakerDefinition.meshMap;
shoeConfigs["classic_sneaker"] = classicSneakerDefinition.partIds;
SHOE_MODEL_MESHES["shoe-8"] = classicSneakerDefinition.meshMap;
shoeConfigs["shoe-8"] = classicSneakerDefinition.partIds;

SHOE_MODEL_MESHES["high_top_court"] = highTopCourtDefinition.meshMap;
shoeConfigs["high_top_court"] = highTopCourtDefinition.partIds;
SHOE_MODEL_MESHES["high-top-court"] = highTopCourtDefinition.meshMap;
shoeConfigs["high-top-court"] = highTopCourtDefinition.partIds;
SHOE_MODEL_MESHES["shoe-9"] = highTopCourtDefinition.meshMap;
shoeConfigs["shoe-9"] = highTopCourtDefinition.partIds;
SHOE_MODEL_MESHES["9"] = highTopCourtDefinition.meshMap;
shoeConfigs["9"] = highTopCourtDefinition.partIds;

SHOE_MODEL_MESHES["retro_runner"] = retroRunnerDefinition.meshMap;
shoeConfigs["retro_runner"] = retroRunnerDefinition.partIds;
SHOE_MODEL_MESHES["retro-runner"] = retroRunnerDefinition.meshMap;
shoeConfigs["retro-runner"] = retroRunnerDefinition.partIds;
SHOE_MODEL_MESHES["low_top_retro_runner"] = retroRunnerDefinition.meshMap;
shoeConfigs["low_top_retro_runner"] = retroRunnerDefinition.partIds;
SHOE_MODEL_MESHES["low-top-retro-runner"] = retroRunnerDefinition.meshMap;
shoeConfigs["low-top-retro-runner"] = retroRunnerDefinition.partIds;
SHOE_MODEL_MESHES["low_top_retro_runner_sneaker"] = retroRunnerDefinition.meshMap;
shoeConfigs["low_top_retro_runner_sneaker"] = retroRunnerDefinition.partIds;
SHOE_MODEL_MESHES["low-top-retro-runner-sneaker"] = retroRunnerDefinition.meshMap;
shoeConfigs["low-top-retro-runner-sneaker"] = retroRunnerDefinition.partIds;
SHOE_MODEL_MESHES["shoe-10"] = retroRunnerDefinition.meshMap;
shoeConfigs["shoe-10"] = retroRunnerDefinition.partIds;
SHOE_MODEL_MESHES["10"] = retroRunnerDefinition.meshMap;
shoeConfigs["10"] = retroRunnerDefinition.partIds;

SHOE_MODEL_MESHES["giuseppe_zanotti_kriss"] = giuseppeZanottiKrissDefinition.meshMap;
shoeConfigs["giuseppe_zanotti_kriss"] = giuseppeZanottiKrissDefinition.partIds;
SHOE_MODEL_MESHES["giuseppe-zanotti-kriss"] = giuseppeZanottiKrissDefinition.meshMap;
shoeConfigs["giuseppe-zanotti-kriss"] = giuseppeZanottiKrissDefinition.partIds;
SHOE_MODEL_MESHES["kriss"] = giuseppeZanottiKrissDefinition.meshMap;
shoeConfigs["kriss"] = giuseppeZanottiKrissDefinition.partIds;
SHOE_MODEL_MESHES["shoe-11"] = giuseppeZanottiKrissDefinition.meshMap;
shoeConfigs["shoe-11"] = giuseppeZanottiKrissDefinition.partIds;
SHOE_MODEL_MESHES["11"] = giuseppeZanottiKrissDefinition.meshMap;
shoeConfigs["11"] = giuseppeZanottiKrissDefinition.partIds;

SHOE_MODEL_MESHES["black_sneaker"] = blackSneakerDefinition.meshMap;
shoeConfigs["black_sneaker"] = blackSneakerDefinition.partIds;
SHOE_MODEL_MESHES["black-sneaker"] = blackSneakerDefinition.meshMap;
shoeConfigs["black-sneaker"] = blackSneakerDefinition.partIds;
SHOE_MODEL_MESHES["blacksneaker"] = blackSneakerDefinition.meshMap;
shoeConfigs["blacksneaker"] = blackSneakerDefinition.partIds;
SHOE_MODEL_MESHES["blacksneaker_parts_web"] = blackSneakerDefinition.meshMap;
shoeConfigs["blacksneaker_parts_web"] = blackSneakerDefinition.partIds;
SHOE_MODEL_MESHES["blacksneaker-parts-web"] = blackSneakerDefinition.meshMap;
shoeConfigs["blacksneaker-parts-web"] = blackSneakerDefinition.partIds;
SHOE_MODEL_MESHES["shoe-12"] = blackSneakerDefinition.meshMap;
shoeConfigs["shoe-12"] = blackSneakerDefinition.partIds;
SHOE_MODEL_MESHES["12"] = blackSneakerDefinition.meshMap;
shoeConfigs["12"] = blackSneakerDefinition.partIds;

SHOE_MODEL_MESHES["runner"] = runnerSneakerDefinition.meshMap;
shoeConfigs["runner"] = runnerSneakerDefinition.partIds;
SHOE_MODEL_MESHES["runner_sneaker"] = runnerSneakerDefinition.meshMap;
shoeConfigs["runner_sneaker"] = runnerSneakerDefinition.partIds;
SHOE_MODEL_MESHES["runner-sneaker"] = runnerSneakerDefinition.meshMap;
shoeConfigs["runner-sneaker"] = runnerSneakerDefinition.partIds;
SHOE_MODEL_MESHES["runnersneaker"] = runnerSneakerDefinition.meshMap;
shoeConfigs["runnersneaker"] = runnerSneakerDefinition.partIds;
SHOE_MODEL_MESHES["runner_parts_web"] = runnerSneakerDefinition.meshMap;
shoeConfigs["runner_parts_web"] = runnerSneakerDefinition.partIds;
SHOE_MODEL_MESHES["runner-parts-web"] = runnerSneakerDefinition.meshMap;
shoeConfigs["runner-parts-web"] = runnerSneakerDefinition.partIds;
SHOE_MODEL_MESHES["shoe-13"] = runnerSneakerDefinition.meshMap;
shoeConfigs["shoe-13"] = runnerSneakerDefinition.partIds;
SHOE_MODEL_MESHES["13"] = runnerSneakerDefinition.meshMap;
shoeConfigs["13"] = runnerSneakerDefinition.partIds;

SHOE_MODEL_MESHES["14"] = meranoDefinition.meshMap;
shoeConfigs["14"] = meranoDefinition.partIds;

/**
 * Returns the dynamic list of editable parts strictly configured for the given model ID,
 * resolving the exact mesh names mapped specifically to this model's .glb file.
 */
export function getModelParts(modelId: string): ShoePartConfig[] {
  const normKey = (modelId || "palermo").toLowerCase().trim();
  const partIds = shoeConfigs[normKey] || shoeConfigs.palermo || palermoDefinition.partIds;
  const modelMeshMap = SHOE_MODEL_MESHES[normKey] || SHOE_MODEL_MESHES.palermo || palermoDefinition.meshMap;

  const seen = new Set<string>();
  const parts: ShoePartConfig[] = [];

  for (const key of partIds) {
    const meta = MASTER_PART_REGISTRY[key] || {
      id: key,
      name: key.toUpperCase(),
      meshNames: [key],
    };

    if (!seen.has(meta.id)) {
      seen.add(meta.id);

      const resolvedMeshNames =
        modelMeshMap[key] ||
        modelMeshMap[meta.id] ||
        meta.meshNames ||
        [meta.id];

      const solePart = isSolePart(meta.id);

      parts.push({
        id: meta.id,
        name: meta.name,
        meshNames: resolvedMeshNames,
        defaultMaterialId: solePart ? "sole-black" : "rosso",
        defaultColorHex: "model",
        allowedMaterials: solePart ? SOLE_MATERIAL_IDS : ALL_LEATHER_IDS,
        allowedColors: solePart
          ? SOLE_COLOR_SWATCHES.map((c) => c.hex)
          : COLOR_SWATCHES.map((c) => c.hex),
      });
    }
  }

  return parts;
}

// =========================================================================
// 3. Concrete Shoe Catalog Items
// =========================================================================
export const PALERMO_SHOE: ShoeCatalogItem = {
  id: palermoDefinition.id,
  name: palermoDefinition.name,
  modelUrl: palermoDefinition.modelUrl,
  initialCameraPosition: palermoDefinition.initialCameraPosition,
  parts: getModelParts(palermoDefinition.id),
};

export const SIENA_SHOE: ShoeCatalogItem = {
  id: sienaDefinition.id,
  name: sienaDefinition.name,
  modelUrl: sienaDefinition.modelUrl,
  initialCameraPosition: sienaDefinition.initialCameraPosition,
  parts: getModelParts(sienaDefinition.id),
};

export const MILANO_SHOE: ShoeCatalogItem = {
  id: milanoDefinition.id,
  name: milanoDefinition.name,
  modelUrl: milanoDefinition.modelUrl,
  initialCameraPosition: milanoDefinition.initialCameraPosition,
  parts: getModelParts(milanoDefinition.id),
};

export const VERONA_SHOE: ShoeCatalogItem = {
  id: veronaDefinition.id,
  name: veronaDefinition.name,
  modelUrl: veronaDefinition.modelUrl,
  initialCameraPosition: veronaDefinition.initialCameraPosition,
  parts: getModelParts(veronaDefinition.id),
};

export const AQUA_SHOE: ShoeCatalogItem = {
  id: aquaDefinition.id,
  name: aquaDefinition.name,
  modelUrl: aquaDefinition.modelUrl,
  initialCameraPosition: aquaDefinition.initialCameraPosition,
  parts: getModelParts(aquaDefinition.id),
};

export const GARMISCH: ShoeCatalogItem = {
  id: garmischDefinition.id,
  name: garmischDefinition.name,
  modelUrl: garmischDefinition.modelUrl,
  initialCameraPosition: garmischDefinition.initialCameraPosition,
  parts: getModelParts(garmischDefinition.id),
};

export const SNEAKER7: ShoeCatalogItem = {
  id: sideZipHighTopDefinition.id,
  name: sideZipHighTopDefinition.name,
  modelUrl: sideZipHighTopDefinition.modelUrl,
  initialCameraPosition: sideZipHighTopDefinition.initialCameraPosition,
  parts: getModelParts(sideZipHighTopDefinition.id),
};

export const CLASSIC_SNEAKER: ShoeCatalogItem = {
  id: classicSneakerDefinition.id,
  name: classicSneakerDefinition.name,
  modelUrl: classicSneakerDefinition.modelUrl,
  initialCameraPosition: classicSneakerDefinition.initialCameraPosition,
  parts: getModelParts(classicSneakerDefinition.id),
};

export const HIGH_TOP_COURT: ShoeCatalogItem = {
  id: highTopCourtDefinition.id,
  name: highTopCourtDefinition.name,
  modelUrl: highTopCourtDefinition.modelUrl,
  initialCameraPosition: highTopCourtDefinition.initialCameraPosition,
  parts: getModelParts(highTopCourtDefinition.id),
};

export const RETRO_RUNNER: ShoeCatalogItem = {
  id: retroRunnerDefinition.id,
  name: retroRunnerDefinition.name,
  modelUrl: retroRunnerDefinition.modelUrl,
  initialCameraPosition: retroRunnerDefinition.initialCameraPosition,
  parts: getModelParts(retroRunnerDefinition.id),
};

export const GIUSEPPE_ZANOTTI_KRISS: ShoeCatalogItem = {
  id: giuseppeZanottiKrissDefinition.id,
  name: giuseppeZanottiKrissDefinition.name,
  modelUrl: giuseppeZanottiKrissDefinition.modelUrl,
  initialCameraPosition: giuseppeZanottiKrissDefinition.initialCameraPosition,
  parts: getModelParts(giuseppeZanottiKrissDefinition.id),
};

export const BLACK_SNEAKER: ShoeCatalogItem = {
  id: blackSneakerDefinition.id,
  name: blackSneakerDefinition.name,
  modelUrl: blackSneakerDefinition.modelUrl,
  initialCameraPosition: blackSneakerDefinition.initialCameraPosition,
  parts: getModelParts(blackSneakerDefinition.id),
};

export const RUNNER_SNEAKER: ShoeCatalogItem = {
  id: runnerSneakerDefinition.id,
  name: runnerSneakerDefinition.name,
  modelUrl: runnerSneakerDefinition.modelUrl,
  initialCameraPosition: runnerSneakerDefinition.initialCameraPosition,
  parts: getModelParts(runnerSneakerDefinition.id),
};

export const MERANO_SHOE: ShoeCatalogItem = {
  id: meranoDefinition.id,
  name: meranoDefinition.name,
  modelUrl: meranoDefinition.modelUrl,
  initialCameraPosition: meranoDefinition.initialCameraPosition,
  parts: getModelParts(meranoDefinition.id),
};

export const DEFAULT_SHOE: ShoeCatalogItem = PALERMO_SHOE;

export const SHOE_CATALOG: ShoeCatalogItem[] = [
  PALERMO_SHOE,
  SIENA_SHOE,
  MILANO_SHOE,
  VERONA_SHOE,
  AQUA_SHOE,
  GARMISCH,
  SNEAKER7,
  CLASSIC_SNEAKER,
  HIGH_TOP_COURT,
  RETRO_RUNNER,
  GIUSEPPE_ZANOTTI_KRISS,
  BLACK_SNEAKER,
  RUNNER_SNEAKER,
  MERANO_SHOE,
];

export function getShoeConfigById(id: string): ShoeCatalogItem {
  const normId = (id || "palermo").toLowerCase().trim();
  const found =
    SHOE_CATALOG.find((s) => s.id.toLowerCase() === normId) ||
    SHOE_CATALOG.find((s) => s.id.toLowerCase() === `shoe-${normId}`) ||
    SHOE_CATALOG.find((s) => s.name.toLowerCase() === normId) ||
    SHOE_CATALOG.find(
      (s) =>
        s.name.toLowerCase().replace(/[\s-_]+/g, "") ===
        normId.replace(/[\s-_]+/g, "")
    ) ||
    PALERMO_SHOE;

  return {
    ...found,
    parts: getModelParts(found.id),
  };
}
