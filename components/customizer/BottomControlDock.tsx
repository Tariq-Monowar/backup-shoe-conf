"use client";

import React from "react";
import { Layers, Palette } from "lucide-react";
import {
  ShoePartConfig,
  MaterialOption,
  ColorOption,
  MATERIAL_REGISTRY,
  COLOR_REGISTRY,
} from "@/data/customizerConfig";

interface BottomControlDockProps {
  parts: ShoePartConfig[];
  activePartId: string;
  onSelectPart: (partId: string) => void;
  customizerState: Record<string, { materialId: string; colorHex: string }>;
  onSelectMaterial: (partId: string, materialId: string) => void;
  onSelectColor: (partId: string, colorHex: string) => void;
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

  return (
    <svg viewBox="0 0 60 40" className="w-[48px] h-[32px] select-none">
      {/* Base shoe silhouette */}
      <path
        d="M 12 12 C 14 6, 22 5, 28 8 C 30 12, 33 18, 38 22 C 44 24, 50 25, 52 27 C 50 30, 42 32, 30 32 C 18 32, 10 29, 8 23 C 8 18, 10 14, 12 12 Z"
        fill={baseColor}
      />

      {/* Specific highlighted part */}
      {partId === "collar" && (
        <path
          d="M 12 12 C 14 6, 22 5, 28 8 L 26 15 C 19 14, 15 14, 12 12 Z"
          fill={highlightColor}
        />
      )}

      {partId === "tongue" && (
        <path
          d="M 38 22 C 44 24, 50 25, 52 27 C 50 30, 42 32, 35 32 L 34 23 Z"
          fill={highlightColor}
        />
      )}

      {partId === "foxing" && (
        <path
          d="M 8 23 C 8 18, 10 14, 12 12 L 17 18 L 14 30 C 10 28, 8 26, 8 23 Z"
          fill={highlightColor}
        />
      )}

      {partId === "quarter" && (
        <path
          d="M 17 16 C 22 16, 27 17, 30 20 L 32 27 L 19 29 Z"
          fill={highlightColor}
        />
      )}

      {partId === "quarter_overlay" && (
        <path d="M 25 14 L 30 16 L 23 30 L 19 28 Z" fill={highlightColor} />
      )}

      {partId === "eyestay" && (
        <path d="M 26 12 L 29 14 L 37 23 L 33 25 Z" fill={highlightColor} />
      )}

      {partId === "shoelace" && (
        <path
          d="M 27 14 L 31 16 M 29 17 L 33 19 M 31 20 L 35 22"
          stroke={highlightColor}
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      )}

      {partId === "sole" && (
        <path
          d="M 8 29 C 18 32, 40 33, 52 29 L 52 32 C 40 34, 18 34, 8 31 Z"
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
}: BottomControlDockProps) {
  const currentPart =
    parts.find((p) => p.id === activePartId) || parts[0];

  const currentPartState = customizerState[currentPart.id] || {
    materialId: currentPart.defaultMaterialId,
    colorHex: currentPart.defaultColorHex,
  };

  // Filter allowed materials for current active part
  const allowedMaterials: MaterialOption[] = currentPart.allowedMaterials
    .map((mId) => MATERIAL_REGISTRY[mId])
    .filter(Boolean);

  // Filter allowed colors for current active part
  const allowedColors: ColorOption[] = currentPart.allowedColors
    .map((hex) => COLOR_REGISTRY.find((c) => c.hex.toLowerCase() === hex.toLowerCase()))
    .filter((c): c is ColorOption => Boolean(c));

  return (
    <footer className="w-full h-[24%] min-h-[175px] max-h-[220px] flex flex-col border-t border-[#DCDCDC] z-20 select-none shadow-[0_-2px_12px_rgba(0,0,0,0.04)]">
      {/* =========================================================================
          ROW 1 — Part Selector Bar (#EAEAEA / #F5F5F5 background, border-b border-[#DCDCDC])
         ========================================================================= */}
      <div className="w-full flex-1 flex items-stretch justify-center bg-[#F1F1F1] border-b border-[#DCDCDC] overflow-x-auto">
        <div className="flex items-stretch justify-center w-full max-w-[1100px] h-full">
          {parts.map((part) => {
            const isActive = part.id === activePartId;
            return (
              <button
                key={part.id}
                onClick={() => onSelectPart(part.id)}
                className={`flex-1 min-w-[90px] max-w-[130px] h-full flex flex-col items-center justify-center cursor-pointer transition-colors px-1 ${
                  isActive
                    ? "bg-gradient-to-b from-[#333333] to-[#222222] text-[#FFFFFF]"
                    : "bg-transparent text-[#555555] hover:bg-[#E5E5E5] hover:text-[#222222]"
                }`}
              >
                {/* Silhouette Icon with highlighted part */}
                <div className="w-[48px] h-[32px] flex items-center justify-center mb-1">
                  {/* <ShoePartSilhouette partId={part.id} isActive={isActive} /> */}
                </div>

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
          ROW 2 — Split Material & Color Bar (#F7F7F7 background, grid-cols-2 with 1px solid #DCDCDC center divider)
         ========================================================================= */}
      <div className="w-full h-[50%] min-h-[82px] bg-[#F7F7F7] grid grid-cols-2 relative">
        {/* Vertical Center Divider */}
        <div className="absolute top-2 bottom-2 left-1/2 w-[1px] bg-[#DCDCDC] -translate-x-1/2" />

        {/* LEFT HALF: Material / Texture Swatches */}
        <div className="w-full h-full flex items-center justify-center pl-6 pr-4 sm:px-8">
          <div className="flex items-center gap-4 sm:gap-6">
            {/* Far left: Thin outline layers/material icon (20px, #7A7A7A) */}
            <div className="text-[#7A7A7A] shrink-0">
              <Layers size={20} strokeWidth={1.5} />
            </div>

            {/* Material Swatch list (40px x 40px, rounded-[6px]) */}
            <div className="flex items-center gap-3">
              {allowedMaterials.map((mat) => {
                const isSelected = currentPartState.materialId === mat.id;
                return (
                  <button
                    key={mat.id}
                    onClick={() => onSelectMaterial(currentPart.id, mat.id)}
                    title={mat.name}
                    className={`w-[40px] h-[40px] rounded-[6px] overflow-hidden cursor-pointer transition-all shrink-0 ${
                      isSelected
                        ? "ring-2 ring-[#2B2B2B] ring-offset-2 ring-offset-white scale-105"
                        : "border border-[#C8C8C8] hover:border-[#8E8E8E]"
                    }`}
                  >
                    <div
                      className="w-full h-full relative"
                      style={{ background: mat.previewCss }}
                    >
                      {mat.type === "croc" && (
                        <div
                          className="w-full h-full opacity-40"
                          style={{
                            backgroundImage:
                              "radial-gradient(#FFF 15%, transparent 16%)",
                            backgroundSize: "8px 8px",
                          }}
                        />
                      )}
                      {mat.type === "perforated" && (
                        <div
                          className="w-full h-full opacity-50"
                          style={{
                            backgroundImage:
                              "radial-gradient(#000 20%, transparent 20%)",
                            backgroundSize: "5px 5px",
                          }}
                        />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* RIGHT HALF: Color Swatches */}
        <div className="w-full h-full flex items-center justify-between pl-6 pr-6 sm:px-8">
          <div className="flex items-center gap-4 sm:gap-6">
            {/* Far left: Thin outline artist palette icon (20px, #7A7A7A) */}
            <div className="text-[#7A7A7A] shrink-0">
              <Palette size={20} strokeWidth={1.5} />
            </div>

            {/* Color Swatch list (36px x 36px, rounded-full) */}
            <div className="flex items-center gap-2.5 sm:gap-3">
              {allowedColors.map((col) => {
                const isSelected =
                  currentPartState.colorHex.toLowerCase() ===
                  col.hex.toLowerCase();
                return (
                  <button
                    key={col.id}
                    onClick={() => onSelectColor(currentPart.id, col.hex)}
                    title={col.name}
                    className={`w-[36px] h-[36px] rounded-full cursor-pointer transition-all shrink-0 ${
                      isSelected
                        ? "ring-2 ring-[#2B2B2B] ring-offset-2 ring-offset-white scale-105"
                        : "border border-[#D0D0D0] hover:scale-105"
                    }`}
                    style={{ backgroundColor: col.hex }}
                  />
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
