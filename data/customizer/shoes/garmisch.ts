import { ShoeModelDefinition } from "../types";

export const garmischDefinition: ShoeModelDefinition = {
  id: "shoe-6",
  name: "GARMISCH",
  modelUrl: "/models/6.glb",
  initialCameraPosition: [2.4, 1.2, 2.8],
  partIds: ["vamp", "mudguard", "quarter", "quarterOverlays", "collar", "tongue", "laces", "backstrap", "eyestay", "heel_counter","anklecollar", "forefoot", "sole"],
    meshMap: {
    vamp: ["tripo_part_10"],
    mudguard: ["tripo_part_3"],
    quarter: ["tripo_part_4"],
    collar: ["tripo_part_new_1"],
    quarterOverlays: ["tripo_part_new_2"],
    tongue: ["tripo_part_6"],
    laces: ["tripo_part_2"],
    backstrap: ["tripo_part_new_1"],
    eyestay: ["tripo_part_1"],
    heel_counter: ["tripo_part_new_0"],
    anklecollar: ["tripo_part_8"],
    forefoot: ["tripo_part_new_3"],
    sole: ["tripo_part_5"],
  },
};
