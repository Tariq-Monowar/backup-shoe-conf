import { ShoeModelDefinition } from "../types";

export const meranoDefinition: ShoeModelDefinition = {
  id: "shoe-14",
  name: "MERANO",
  modelUrl: "/models/Merano_v2_parts_web.glb",
  initialCameraPosition: [2.4, 1.2, 2.8],
  partIds: [
    "vamp",
    "mudguard",
    "quarter",
    "eyestays",
    "tongue",
    "heelCounter",
    "heelTab",
    "laces",
    "eyelets",
    "lining",
    "sole",
  ],
  meshMap: {
    vamp: ["Merano_Vamp"],
    mudguard: ["Merano_Mudguard"],
    quarter: ["Merano_Quarter_Inner", "Merano_Quarter_Outer"],
    eyestays: ["Merano_Eyestay_Inner", "Merano_Eyestay_Outer"],
    tongue: ["Merano_Tongue"],
    heelCounter: ["Merano_Heel_Counter"],
    heelTab: ["Merano_Heel_Tab"],
    laces: ["Merano_Laces"],
    eyelets: ["Merano_Eyelets"],
    lining: ["Merano_Lining"],
    sole: ["Merano_Sole"],
  },
};
