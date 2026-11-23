"use client";

import React from "react";
import { Copy, Palette } from "lucide-react";
import {
  ShoePartConfig,
  LEATHER_TYPES,
  COLOR_SWATCHES,
} from "@/data/customizerConfig";

interface BottomControlDockProps {
  parts: ShoePartConfig[];
  activePartId: string;
  onSelectPart: (partId: string) => void;
  customizerState: Record<string, { materialId: string; colorHex: string }>;
  onSelectMaterial: (partId: string, materialId: string) => void;
  onSelectColor: (partId: string, colorHex: string) => void;
  onHoverMaterial?: (materialId: string | null) => void;
}

// Custom Silhouette SVG highlighting a specific shoe part in crisp white
function ShoePartSilhouette({
  partId,
  isActive,
}: {
  partId: string;
  isActive: boolean;
}) {
  const baseColor = isActive ? "#555555" : "#B0B0B0";
  const highlightColor = "#FFFFFF";
  const normId = (partId || "").toLowerCase();

  return (
    <svg viewBox="0 0 60 40" className="w-[46px] h-[30px] select-none">
      {/* Base shoe silhouette */}
      <path
        d="M 12 12 C 14 6, 22 5, 28 8 C 30 12, 33 18, 38 22 C 44 24, 50 25, 52 27 C 50 30, 42 32, 30 32 C 18 32, 10 29, 8 23 C 8 18, 10 14, 12 12 Z"
        fill={baseColor}
      />

      {/* Collar */}
      {normId === "collar" && (
        <path
          d="M 12 12 C 14 6, 22 5, 28 8 L 26 15 C 19 14, 15 14, 12 12 Z"
          fill={highlightColor}
        />
      )}

      {/* Vamp / Front */}
      {(normId === "vamp" || normId === "front") && (
        <path
          d="M 38 22 C 44 24, 50 25, 52 27 C 50 30, 42 32, 35 32 L 34 23 Z"
          fill={highlightColor}
        />
      )}

      {/* Toe Cap */}
      {(normId === "toecap" || normId === "toe") && (
        <path
          d="M 45 25 C 49 26, 52 27, 52 28 C 50 31, 45 32, 42 32 L 43 26 Z"
          fill={highlightColor}
        />
      )}

      {/* Tongue */}
      {normId === "tongue" && (
        <path
          d="M 27 10 L 32 10 L 36 20 L 30 20 Z"
          fill={highlightColor}
        />
      )}

      {/* Foxing */}
      {normId === "foxing" && (
        <path
          d="M 8 23 C 8 18, 10 14, 12 12 L 17 18 L 14 30 C 10 28, 8 26, 8 23 Z"
          fill={highlightColor}
        />
      )}

      {/* Quarter */}
      {normId === "quarter" && (
        <path
          d="M 17 16 C 22 16, 27 17, 30 20 L 32 27 L 19 29 Z"
          fill={highlightColor}
        />
      )}

      {/* Quarter Overlays */}
      {(normId === "quarteroverlays" || normId === "quarter_overlay") && (
        <path d="M 25 14 L 30 16 L 23 30 L 19 28 Z" fill={highlightColor} />
      )}

      {/* Eyestays */}
      {(normId === "eyestays" || normId === "eyestay") && (
        <path d="M 26 12 L 29 14 L 37 23 L 33 25 Z" fill={highlightColor} />
      )}

      {/* Laces / Shoelace */}
      {(normId === "laces" || normId === "shoelace") && (
        <path
          d="M 27 14 L 31 16 M 29 17 L 33 19 M 31 20 L 35 22"
          stroke={highlightColor}
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      )}

      {/* Sole */}
      {normId === "sole" && (
        <path
          d="M 8 29 C 18 32, 40 33, 52 29 L 52 32 C 40 34, 18 34, 8 31 Z"
          fill={highlightColor}
        />
      )}

      {/* Heel Tab */}
      {(normId === "heeltab" || normId === "heel") && (
        <path
          d="M 9 17 C 8 18, 8 22, 10 25 L 13 24 L 11 16 Z"
          fill={highlightColor}
        />
      )}
    </svg>
  );
}

export default function BottomControlDock({
  parts,
  activePartId,
  onSelectPart,
  customizerState,
  onSelectMaterial,
  onSelectColor,
  onHoverMaterial,
}: BottomControlDockProps) {
  const currentPart =
    parts.find((p) => p.id === activePartId) || parts[0] || {
      id: "vamp",
      name: "VAMP",
      defaultMaterialId: "rosso",
      defaultColorHex: "model",
    };

  const currentPartState = customizerState[currentPart.id] || {
    materialId: currentPart.defaultMaterialId,
    colorHex: currentPart.defaultColorHex,
  };

  const materialList = LEATHER_TYPES;
  // Primary 6 color swatches matching the exact reference toolbar
  const primaryColors = COLOR_SWATCHES.slice(0, 6);

  return (
    <footer className="w-full flex flex-col border-t border-[#DCDCDC] z-20 select-none shadow-[0_-2px_12px_rgba(0,0,0,0.04)]">
      {/* =========================================================================
          ROW 1 — Part Selector Bar (Dynamic Segmentation per Model)
         ========================================================================= */}
      <div className="w-full h-[78px] flex items-stretch justify-center bg-[#F1F1F1] border-b border-[#DCDCDC] overflow-x-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
        <div className="flex items-stretch justify-center w-full max-w-[1100px] h-full">
          {parts.map((part) => {
            const isActive = part.id === activePartId;
            return (
              <button
                key={part.id}
                onClick={() => onSelectPart(part.id)}
                className={`flex-1 min-w-[85px] max-w-[125px] h-full flex flex-col items-center justify-center cursor-pointer transition-colors px-1 ${
                  isActive
                    ? "bg-gradient-to-b from-[#333333] to-[#222222] text-[#FFFFFF]"
                    : "bg-transparent text-[#555555] hover:bg-[#E5E5E5] hover:text-[#222222]"
                }`}
              >
                {/* Silhouette Icon with highlighted part */}
                {/* <div className="w-[48px] h-[30px] flex items-center justify-center mb-1">
                  <ShoePartSilhouette partId={part.id} isActive={isActive} />
                </div> */}

                {/* Tiny uppercase tracking-wider label (9px–10px, bold) */}
                <span
                  className={`text-[9.5px] font-bold tracking-[0.16em] uppercase text-center truncate w-full px-1 ${
                    isActive ? "text-[#FFFFFF]" : "text-[#555555]"
                  }`}
                >
                  {part.name}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* =========================================================================
          ROW 2 — Material & Color Toolbar (1:1 visual match with reference screenshot)
         ========================================================================= */}
      <div className="w-full h-[64px] bg-[#ECECEC] flex items-center justify-center px-4 overflow-x-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
        <div className="flex items-center gap-4 sm:gap-6 shrink-0">
          {/* LEFT GROUP: Copy / Texture Icon + 4 Rounded Square Material Swatches */}
          <div className="flex items-center gap-3">
            <div className="text-[#666666] shrink-0 p-1">
              <Copy size={17} strokeWidth={1.75} />
            </div>

            <div className="flex items-center gap-2 sm:gap-2.5">
              {materialList.map((mat) => {
                const isSelected = currentPartState.materialId === mat.id;

                return (
                  <button
                    key={mat.id}
                    onClick={() => onSelectMaterial(currentPart.id, mat.id)}
                    onMouseEnter={() => onHoverMaterial?.(mat.id)}
                    onMouseLeave={() => onHoverMaterial?.(null)}
                    title={`${mat.name} (${mat.category || "Leather"})`}
                    className={`w-[36px] h-[36px] rounded-[7px] cursor-pointer transition-all shrink-0 p-[2px] ${
                      isSelected
                        ? "ring-2 ring-[#111111] ring-offset-2 ring-offset-[#ECECEC]"
                        : "border border-[#C8C8C8] hover:border-[#888888]"
                    }`}
                  >
                    <div
                      className="w-full h-full rounded-[5px] overflow-hidden"
                      style={{
                        backgroundColor: mat.swatchHex?.slice(0, 7) || "#222222",
                        backgroundImage: `url(${mat.textureUrl})`,
                        backgroundSize: "cover",
                        backgroundPosition: "center",
                      }}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* CENTER VERTICAL DIVIDER */}
          <div className="w-[1px] h-[26px] bg-[#D0D0D0] shrink-0 mx-1 sm:mx-2" />

          {/* RIGHT GROUP: Artist Palette Icon + 6 Circular Color Swatches */}
          <div className="flex items-center gap-3">
            <div className="text-[#666666] shrink-0 p-1">
              <Palette size={18} strokeWidth={1.75} />
            </div>

            <div className="flex items-center gap-2 sm:gap-2.5">
              {primaryColors.map((col) => {
                const isSelected =
                  currentPartState.colorHex?.toLowerCase() ===
                  col.hex.toLowerCase();

                return (
                  <button
                    key={col.id}
                    onClick={() => onSelectColor(currentPart.id, col.hex)}
                    title={col.name}
                    className={`w-[32px] h-[32px] rounded-full cursor-pointer transition-all shrink-0 p-[2px] ${
                      isSelected
                        ? "ring-2 ring-[#111111] ring-offset-2 ring-offset-[#ECECEC]"
                        : "border border-[#CECECE] hover:scale-105"
                    }`}
                  >
                    <div
                      className="w-full h-full rounded-full"
                      style={{ backgroundColor: col.hex }}
                    />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
