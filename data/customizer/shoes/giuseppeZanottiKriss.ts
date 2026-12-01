import { ShoeModelDefinition } from "../types";

export const giuseppeZanottiKrissDefinition: ShoeModelDefinition = {
  id: "shoe-11",
  name: "GIUSEPPE ZANOTTI KRISS",
  modelUrl: "/models/11.glb",
  initialCameraPosition: [2.4, 1.2, 2.8],
  partIds: [
    "toeCap",
    "quarter",
    "collar",
    "laces",
    "heelCounter",
    "quarterOverlay",
    "zipper",
    "sole",
  ],
  meshMap: {
    vamp: ["tripo_part_9"],
    toeCap: ["tripo_part_11", "tripo_part_new_2"],
    quarter: ["tripo_part_1", "tripo_part_6"],
    collar: ["tripo_part_new_2", "tripo_part_4"],
    laces: ["tripo_part_new_1"],
    heelCounter: ["tripo_part_5", "tripo_part_8"],
    quarterOverlay: ["tripo_part_new_0"],
    zipper: ["tripo_part_3"],
    sole: ["tripo_part_2", "tripo_part_7", "tripo_part_15"],
  },
};
