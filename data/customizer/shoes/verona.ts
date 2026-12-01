import { ShoeModelDefinition } from "../types";

export const veronaDefinition: ShoeModelDefinition = {
  id: "shoe-4",
  name: "VERONA",
  modelUrl: "/models/4.2.glb",
  initialCameraPosition: [2.4, 1.2, 2.8],
  partIds: [
    "shoeEyestay",
    "toeCap",
    "backStay",
    "quarter",
    "quarterOverlays",
    "tongue",
    "laces",
    "heelCounter",
  ],
  meshMap: {
    shoeEyestay: ["shoe_part_13"],
    toeCap: ["shoe_part_8"],
    backStay: ["shoe_part_15"],
    quarter: ["shoe_part_6", "shoe_part_14"],
    quarterOverlays: ["shoe_part_new_0", "shoe_part_new_1"],
    tongue: ["shoe_part_9"],
    laces: ["shoe_part_3"],
    heelCounter: ["shoe_part_5"],
  },
};
