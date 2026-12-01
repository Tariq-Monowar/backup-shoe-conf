import { ShoeModelDefinition } from "../types";

export const sienaDefinition: ShoeModelDefinition = {
  id: "shoe-2",
  name: "SIENA",
  modelUrl: "/models/2.glb",
  initialCameraPosition: [2.4, 1.2, 2.8],
  partIds: [
    "vamp",
    "toeCap",
    "laces",
    "quarter",
    "quarterOverlays",
    "collar",
    "mudguard",
  ],
  meshMap: {
    vamp: ["vamp"],
    toeCap: ["toeCap"],
    laces: ["laces"],
    quarter: ["quarter_1", "quarter_2", "quarter_3"],
    quarterOverlays: ["quarterOverlays_1", "quarterOverlays_2"],
    collar: ["collar"],
    mudguard: ["mudguard"],
  },
};
