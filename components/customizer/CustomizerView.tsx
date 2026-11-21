"use client";

import React, { useState, useMemo, useEffect } from "react";
import dynamic from "next/dynamic";
import { ChevronLeft } from "lucide-react";
import {
  DEFAULT_SHOE,
  ShoeCatalogItem,
  getModelParts,
} from "@/data/customizerConfig";
import BottomControlDock from "./BottomControlDock";

// Dynamically import Three.js Canvas to prevent SSR hydration mismatch
const CustomizerCanvas = dynamic(() => import("./CustomizerCanvas"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex items-center justify-center bg-[#F3F3F3] text-[#888888] text-[11px] uppercase tracking-widest">
      Loading 3D Studio...
    </div>
  ),
});

interface CustomizerViewProps {
  shoeConfig?: ShoeCatalogItem;
  onClose: () => void;
}

export default function CustomizerView({
  shoeConfig = DEFAULT_SHOE,
  onClose,
}: CustomizerViewProps) {
  // Dynamically resolve editable parts strictly according to model configuration schema
  const activeParts = useMemo(
    () => getModelParts(shoeConfig.id),
    [shoeConfig.id]
  );

  const dynamicShoeConfig = useMemo(
    () => ({
      ...shoeConfig,
      parts: activeParts,
    }),
    [shoeConfig, activeParts]
  );

  // Active selected part in Row 1 (defaults to first available configured part)
  const [activePartId, setActivePartId] = useState<string>(
    () => activeParts[0]?.id || "vamp"
  );

  // Keep activePartId synchronized if model changes
  useEffect(() => {
    if (!activeParts.some((p) => p.id === activePartId)) {
      setActivePartId(activeParts[0]?.id || "vamp");
    }
  }, [activeParts, activePartId]);

  // Track each part's active material and color hex
  const [customizerState, setCustomizerState] = useState<
    Record<string, { materialId: string; colorHex: string }>
  >(() => {
    const initial: Record<string, { materialId: string; colorHex: string }> = {};
    activeParts.forEach((p) => {
      initial[p.id] = {
        materialId: p.defaultMaterialId || "rosso",
        colorHex: p.defaultColorHex || "model",
      };
    });
    return initial;
  });

  // Ensure state exists for all active parts
  useEffect(() => {
    setCustomizerState((prev) => {
      let updated = false;
      const next = { ...prev };
      activeParts.forEach((p) => {
        if (!next[p.id]) {
          next[p.id] = {
            materialId: p.defaultMaterialId || "rosso",
            colorHex: p.defaultColorHex || "model",
          };
          updated = true;
        }
      });
      return updated ? next : prev;
    });
  }, [activeParts]);

  const handleSelectMaterial = (partId: string, materialId: string) => {
    setCustomizerState((prev) => {
      const current = prev[partId];
      // If user has already chosen a color, keep that color over the new material;
      // otherwise, set to "original" so the authentic texture shows immediately!
      const colorHex =
        current && current.colorHex !== "model" ? current.colorHex : "original";
      return {
        ...prev,
        [partId]: {
          materialId,
          colorHex,
        },
      };
    });
  };

  const handleSelectColor = (partId: string, colorHex: string) => {
    setCustomizerState((prev) => ({
      ...prev,
      [partId]: {
        materialId: prev[partId]?.materialId || "rosso",
        colorHex, // Apply selected color on top of leather texture
      },
    }));
  };

  return (
    <div className="fixed inset-0 z-50 h-screen w-screen overflow-hidden flex flex-col bg-[#F3F3F3] select-none">
      {/* Subtle top-left close/back button to return to the PDP */}
      <button
        onClick={onClose}
        aria-label="Back to Product Detail"
        className="absolute top-5 left-6 z-30 flex items-center gap-1.5 px-3 py-1.5 bg-white/70 hover:bg-white text-[#2B2B2B] transition-all cursor-pointer border border-[#DCDCDC] text-[10px] uppercase tracking-widest font-medium"
      >
        <ChevronLeft size={14} strokeWidth={1.5} />
        <span>BACK</span>
      </button>

      {/* =========================================================================
          TOP 3D STAGE (flex-1): Clean studio light-gray (#F3F3F3)
         ========================================================================= */}
      <main className="flex-1 w-full relative overflow-hidden bg-[#F3F3F3]">
        <CustomizerCanvas
          shoeConfig={dynamicShoeConfig}
          customizerState={customizerState}
          activePartId={activePartId}
          onSelectPart={setActivePartId}
        />
      </main>

      {/* =========================================================================
          BOTTOM CONTROL DOCK (Row 1: Dynamic Parts, Row 2: Textures & Colors)
         ========================================================================= */}
      <BottomControlDock
        parts={activeParts}
        activePartId={activePartId}
        onSelectPart={setActivePartId}
        customizerState={customizerState}
        onSelectMaterial={handleSelectMaterial}
        onSelectColor={handleSelectColor}
      />
    </div>
  );
}
