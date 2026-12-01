import { ShoeModelDefinition } from "../types";

export const retroRunnerDefinition: ShoeModelDefinition = {
  id: "shoe-10",
  name: "LOW-TOP RETRO RUNNER",
  modelUrl: "/models/10.glb",
  initialCameraPosition: [2.4, 1.2, 2.8],
  partIds: [
    "vamp",
    "toeCap",
    "quarter",
    "eyestays",
    "tongue",
    "heelCounter",
    "heelTab",
    "laces",
    "sole",
  ],
  meshMap: {
    vamp: ["tripo_part_new_0"],
    toeCap: ["tripo_part_new_1"],
    quarter: ["tripo_part_2"],
    eyestays: ["tripo_part_3"],
    tongue: ["tripo_part_5"],
    heelCounter: ["tripo_part_12"],
    heelTab: ["tripo_part_10"],
    laces: ["tripo_part_7"],
    sole: ["tripo_part_9", "tripo_part_11"],
  },
};
