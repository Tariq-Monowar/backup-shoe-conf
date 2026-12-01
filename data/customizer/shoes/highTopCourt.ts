import { ShoeModelDefinition } from "../types";

export const highTopCourtDefinition: ShoeModelDefinition = {
  id: "shoe-9",
  name: "HIGH-TOP COURT",
  modelUrl: "/models/9.glb",
  initialCameraPosition: [2.4, 1.2, 2.8],
  partIds: [
    "toeCap",
    "tongue",
    "eyestays",
    "quarter",
    "heelCounter",
    "laces"
  ],
  meshMap: {
    toeCap: ["tripo_part_new_3"],
    tongue: ["tripo_part_new_1"],
    eyestays: ["tripo_part_new_0"],
    quarter: ["tripo_part_0"],
    heelCounter: ["tripo_part_new_2"],
    laces: ["tripo_part_1"],
    eyelets: ["tripo_part_9", "tripo_part_11"],
    insole: ["tripo_part_2"],
    midsole: ["tripo_part_7"],
    outsole: ["tripo_part_4"],
  },
};
