import { ShoeModelDefinition } from "../types";

export const milanoDefinition: ShoeModelDefinition = {
  id: "shoe-3",
  name: "MILANO",
  modelUrl: "/models/3.glb",
  initialCameraPosition: [2.4, 1.2, 2.8],
  partIds: [
    "quarter",
    "collar",
    "quarterOverlays",
    "saddle",
    "toeCap",
    "toeBox",
    "laces",
    "upper_sole",
    "outsole",
  ],
  meshMap: {
    foxing: ["shoe_node_c8e1baca-226b-46be-9c2f-45fe1cc65a00"],
    quarter: [
      "shoe_part_4",
      "shoe_part_9",
      "shoe_part_15",
      "shoe_part_16",
      "shoe_part_17",
    ],
    collar: ["shoe_part_6", "shoe_part_3"],
    quarterOverlays: ["shoe_part_10"],
    saddle: ["shoe_part_new_0"],
    toeCap: ["shoe_part_11"],
    toeBox: ["shoe_part_14"],
    laces: ["shoe_part_1"],
    upper_sole: ["tripo_part_0"],
    outsole: ["tripo_part_new_1"],
  },
};
