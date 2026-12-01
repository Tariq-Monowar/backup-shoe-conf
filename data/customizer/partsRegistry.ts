import { MasterPartDefinition } from "./types";

/**
 * Master Shoe Part Registry (Standard Shoe Anatomy & UI Display Metadata)
 */
export const MASTER_PART_REGISTRY: Record<string, MasterPartDefinition> = {
  vamp: {
    id: "vamp",
    name: "VAMP / FRONT",
    meshNames: ["vamp", "front", "mesh_vamp", "mesh_front"],
  },
  front: {
    id: "vamp",
    name: "VAMP / FRONT",
    meshNames: ["vamp", "front", "mesh_vamp", "mesh_front"],
  },
  toeCap: {
    id: "toeCap",
    name: "TOE CAP",
    meshNames: ["toecap", "toe", "toe_cap", "mesh_toe"],
  },
  toe: {
    id: "toeCap",
    name: "TOE CAP",
    meshNames: ["toecap", "toe", "toe_cap", "mesh_toe"],
  },
  collar: {
    id: "collar",
    name: "COLLAR",
    meshNames: ["collar", "mesh_collar", "Collar"],
  },
  quarter: {
    id: "quarter",
    name: "QUARTER",
    meshNames: ["quarter", "mesh_quarter", "Quarter"],
  },
  quarterOverlays: {
    id: "quarterOverlays",
    name: "QUARTER OVERLAYS",
    meshNames: [
      "overlay",
      "stripe",
      "center_stripe",
      "quarter_overlay",
      "quarteroverlay",
      "quarteroverlays",
    ],
  },
  quarter_overlay: {
    id: "quarterOverlays",
    name: "QUARTER OVERLAYS",
    meshNames: [
      "overlay",
      "stripe",
      "center_stripe",
      "quarter_overlay",
      "quarteroverlay",
      "quarteroverlays",
    ],
  },
  overlay: {
    id: "overlay",
    name: "OVERLAY",
    meshNames: ["overlay", "mesh_overlay", "Overlay"],
  },
  quarterOverlay: {
    id: "quarterOverlay",
    name: "QUARTER OVERLAY",
    meshNames: ["quarterOverlay", "quarter_overlay", "quarteroverlay"],
  },
  quarterPanel: {
    id: "quarterPanel",
    name: "QUARTER PANEL",
    meshNames: ["quarterPanel", "quarter_panel", "quarterpanel"],
  },
  foxing: {
    id: "foxing",
    name: "FOXING",
    meshNames: ["foxing", "mesh_foxing", "heel", "Foxing"],
  },
  laces: {
    id: "laces",
    name: "LACES",
    meshNames: ["laces", "shoelace", "mesh_laces", "Shoelace"],
  },
  shoelace: {
    id: "laces",
    name: "LACES",
    meshNames: ["laces", "shoelace", "mesh_laces", "Shoelace"],
  },
  sole: {
    id: "sole",
    name: "SOLE",
    meshNames: ["sole", "mesh_sole", "outsole", "midsole", "Sole"],
  },
  tongue: {
    id: "tongue",
    name: "TONGUE",
    meshNames: ["tongue", "mesh_tongue", "Tongue"],
  },
  eyestays: {
    id: "eyestays",
    name: "EYESTAYS",
    meshNames: ["eyestay", "mesh_eyestay", "eyestays", "Eyestay"],
  },
  eyestay: {
    id: "eyestays",
    name: "EYESTAYS",
    meshNames: ["eyestay", "mesh_eyestay", "eyestays", "Eyestay"],
  },
  heelTab: {
    id: "heelTab",
    name: "HEEL TAB",
    meshNames: ["heeltab", "heel_tab", "heel", "heelTab"],
  },
  heelCounter: {
    id: "heelCounter",
    name: "HEEL COUNTER",
    meshNames: ["heel_counter", "heelcounter"],
  },
  quarterFront: {
    id: "quarterFront",
    name: "QUARTER FRONT",
    meshNames: ["quarter_front"],
  },
  quarterMid: {
    id: "quarterMid",
    name: "QUARTER MIDDLE",
    meshNames: ["quarter_mid"],
  },
  quarterRear: {
    id: "quarterRear",
    name: "QUARTER BACK",
    meshNames: ["quarter_rear"],
  },
  eyelets: {
    id: "eyelets",
    name: "EYELETS",
    meshNames: ["eyelets", "eyelet"],
  },
  lining: {
    id: "lining",
    name: "LINING",
    meshNames: ["lining"],
  },
  insole: {
    id: "insole",
    name: "INSOLE",
    meshNames: ["insole"],
  },
  eyestayGuard: {
    id: "eyestayGuard",
    name: "EYESTAYS & TOE GUARD",
    meshNames: ["eyestay_guard"],
  },
  zipper: {
    id: "zipper",
    name: "ZIPPERS",
    meshNames: ["zipper", "zip"],
  },
  midsole: {
    id: "midsole",
    name: "MIDSOLE",
    meshNames: ["midsole"],
  },
  outsole: {
    id: "outsole",
    name: "OUTSOLE",
    meshNames: ["outsole"],
  },
  mudguard: {
    id: "mudguard",
    name: "MUDGUARD",
    meshNames: ["mudguard"],
  },
  saddle: {
    id: "saddle",
    name: "SADDLE",
    meshNames: ["saddle"],
  },
  toeBox: {
    id: "toeBox",
    name: "TOE BOX",
    meshNames: ["toebox", "toe_box"],
  },
  upper_sole: {
    id: "upper_sole",
    name: "UPPER SOLE",
    meshNames: ["upper_sole"],
  },
  shoeEyestay: {
    id: "shoeEyestay",
    name: "EYESTAY",
    meshNames: ["shoeEyestay", "eyestay"],
  },
  straps: {
    id: "straps",
    name: "STRAPS",
    meshNames: ["straps", "strap"],
  },
  backStay: {
    id: "backStay",
    name: "BACK STAY",
    meshNames: ["backStay", "back_stay"],
  },
};

// Canonical backwards-compatible alias
export const PARTS_MAP = MASTER_PART_REGISTRY;

export const SOLE_PART_IDS = new Set([
  "sole",
  "midsole",
  "outsole",
  "upper_sole",
]);

export function isSolePart(partId: string): boolean {
  return SOLE_PART_IDS.has((partId || "").toLowerCase().trim());
}
