"use client";

import React, { useState, useMemo, useEffect } from "react";
import dynamic from "next/dynamic";
import { ArrowLeft, Check, Undo2 } from "lucide-react";
import {
  DEFAULT_SHOE,
  ShoeCatalogItem,
  getModelParts,
  SOLE_MATERIALS,
  isSolePart,
} from "@/data/customizerConfig";
import { PRODUCTS_LIST } from "@/data/product";
import BottomControlDock from "./BottomControlDock";
import Link from "next/link";

// Dynamically import Three.js Canvas to prevent SSR hydration mismatch
const CustomizerCanvas = dynamic(() => import("./CustomizerCanvas"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex items-center justify-center bg-[#F9F8F4] text-[#888888] text-[11px] uppercase tracking-widest">
      Studio wird geladen...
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

  // Match corresponding product for title and live price
  const matchedProduct = useMemo(() => {
    const norm = (shoeConfig.id || "").toLowerCase().trim();
    return (
      PRODUCTS_LIST.find(
        (p) =>
          p.id.toLowerCase() === norm ||
          p.shoeConfigId.toLowerCase() === norm ||
          p.name.toLowerCase() === (shoeConfig.name || "").toLowerCase()
      ) || PRODUCTS_LIST[0]
    );
  }, [shoeConfig]);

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

  // Camera presets & auto-rotation state
  const [cameraPreset, setCameraPreset] = useState<
    "default" | "front" | "side" | "top" | "heel"
  >("default");
  const [autoRotate, setAutoRotate] = useState<boolean>(false);

  // Snapshot history for instant undo
  const [undoSnapshot, setUndoSnapshot] = useState<
    Record<string, { materialId: string; colorHex: string }> | null
  >(null);

  // Toast notification state
  const [toast, setToast] = useState<{
    message: string;
    showUndo?: boolean;
  } | null>(null);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => {
      setToast(null);
    }, 4500);
    return () => clearTimeout(timer);
  }, [toast]);

  // Determine if any part has been customized away from default
  const hasChanges = useMemo(() => {
    return activeParts.some((p) => {
      const current = customizerState[p.id];
      if (!current) return false;
      const defMat = p.defaultMaterialId || "rosso";
      const defCol = p.defaultColorHex || "model";
      return current.materialId !== defMat || current.colorHex !== defCol;
    });
  }, [activeParts, customizerState]);

  const handleSelectMaterial = (partId: string, materialId: string) => {
    setCustomizerState((prev) => ({
      ...prev,
      [partId]: {
        materialId,
        colorHex: "original",
      },
    }));
  };

  const handleSelectColor = (partId: string, colorHex: string) => {
    const partDefaultMat =
      activeParts.find((p) => p.id === partId)?.defaultMaterialId || "rosso";
    const matchedSoleMat = isSolePart(partId)
      ? SOLE_MATERIALS.find(
          (m) => m.swatchHex.toLowerCase() === colorHex.toLowerCase()
        )?.id
      : undefined;
    setCustomizerState((prev) => ({
      ...prev,
      [partId]: {
        materialId: matchedSoleMat || prev[partId]?.materialId || partDefaultMat,
        colorHex,
      },
    }));
  };

  // Reset SINGLE part back to original default
  const handleResetPart = (partId: string) => {
    const part = activeParts.find((p) => p.id === partId);
    if (!part) return;
    setCustomizerState((prev) => ({
      ...prev,
      [partId]: {
        materialId: part.defaultMaterialId || "rosso",
        colorHex: part.defaultColorHex || "model",
      },
    }));
    setToast({
      message: `${part.name} zurückgesetzt`,
      showUndo: false,
    });
  };

  // Undo reset
  const handleUndoReset = () => {
    if (undoSnapshot) {
      setCustomizerState(undoSnapshot);
      setUndoSnapshot(null);
      setToast({
        message: "Anpassungen wiederhergestellt",
        showUndo: false,
      });
    }
  };

  // Currently hovered material swatch
  const [hoveredMaterialId, setHoveredMaterialId] = useState<string | null>(null);

  return (
    <div className="fixed inset-0 z-50 h-screen w-screen overflow-hidden flex flex-col bg-[#F9F8F4] select-none font-sans">
      {/* =========================================================================
          TOP BACK BUTTON (Minimal luxury pill)
         ========================================================================= */}
      <div className="absolute top-4 left-4 sm:left-6 z-40 pointer-events-auto">
        <Link
          href="/"
          onClick={() => {
            if (onClose) onClose();
          }}
          aria-label="Zurück zur Modellübersicht"
          className="flex items-center gap-2 px-3.5 py-1.5 bg-white/90 hover:bg-white text-[#1B362D] rounded-full shadow-xs hover:shadow-sm border border-[#E5E2DC] transition-all cursor-pointer text-[11px] font-bold tracking-wider hover:scale-105 active:scale-95"
        >
          <ArrowLeft size={13} strokeWidth={2.4} />
          <span>Back</span>
        </Link>
        {/* <button
          onClick={onClose}
          aria-label="Zurück zur Modellübersicht"
          className="flex items-center gap-2 px-3.5 py-1.5 bg-white/90 hover:bg-white text-[#1B362D] rounded-full shadow-xs hover:shadow-sm border border-[#E5E2DC] transition-all cursor-pointer text-[11px] font-bold tracking-wider hover:scale-105 active:scale-95"
        >
          <ArrowLeft size={13} strokeWidth={2.4} />
          <span>MODELL</span>
        </button> */}
      </div>

      {/* =========================================================================
          FLOATING TOAST NOTIFICATION WITH UNDO
         ========================================================================= */}
      {toast && (
        <div className="absolute top-16 left-1/2 -translate-x-1/2 z-50 dock-fade-up pointer-events-auto">
          <div className="flex items-center gap-3 px-4 py-2 bg-[#1B362D] text-white rounded-full shadow-lg border border-[#142A23] text-xs font-medium">
            <span className="flex items-center gap-1.5">
              <Check size={14} className="text-[#E5C35C]" strokeWidth={2.5} />
              {toast.message}
            </span>
            {toast.showUndo && (
              <button
                onClick={handleUndoReset}
                className="flex items-center gap-1 pl-2 border-l border-white/20 text-[#E5C35C] hover:underline font-bold text-[11px] cursor-pointer"
              >
                <Undo2 size={12} />
                <span>Rückgängig</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* =========================================================================
          TOP 3D STAGE (flex-1)
         ========================================================================= */}
      <main className="flex-1 w-full relative overflow-hidden bg-transparent">
        <CustomizerCanvas
          shoeConfig={dynamicShoeConfig}
          customizerState={customizerState}
          activePartId={activePartId}
          onSelectPart={setActivePartId}
          cameraPreset={cameraPreset}
          autoRotate={autoRotate}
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
        onHoverMaterial={setHoveredMaterialId}
        onResetPart={handleResetPart}
      />
    </div>
  );
}
