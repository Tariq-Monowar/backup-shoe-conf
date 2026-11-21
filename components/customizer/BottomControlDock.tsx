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

      {partId === "front" && (
        <path
          d="M 38 22 C 44 24, 50 25, 52 27 C 50 30, 42 32, 35 32 L 34 23 Z"
          fill={highlightColor}
        />
      )}

      {partId === "tongue" && (
        <path
          d="M 27 10 L 32 10 L 36 20 L 30 20 Z"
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

  const materialList = LEATHER_TYPES;
  const colorList = COLOR_SWATCHES;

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
          ROW 2 — Split Material & Color Bar (1:1 visual match with reference screenshot)
         ========================================================================= */}
      <div className="w-full h-[50%] min-h-[82px] bg-[#EEEEEE] grid grid-cols-2 relative">
        {/* Vertical Center Divider */}
        <div className="absolute top-1/2 left-1/2 w-[1px] h-[40px] bg-[#D4D4D4] -translate-x-1/2 -translate-y-1/2" />

        {/* LEFT HALF: Copy Icon + Rounded Square Material Swatches */}
        <div className="w-full h-full flex items-center justify-center pl-6 pr-4 sm:px-8 overflow-hidden">
          <div className="flex items-center gap-3 sm:gap-5 max-w-full">
            {/* Far left: Copy / layers icon (matching screenshot) */}
            <div className="text-[#737373] shrink-0">
              <Copy size={20} strokeWidth={1.5} />
            </div>

            {/* Dynamic Leather Material Swatches (Smooth horizontal scroll for 100+ items) */}
            <div className="flex items-center gap-3 overflow-x-auto py-1 max-w-[calc(100%-36px)] [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
              {materialList.map((mat) => {
                const isSelected =
                  currentPartState.materialId === mat.id &&
                  currentPartState.colorHex !== "model";

                return (
                  <button
                    key={mat.id}
                    onClick={() => onSelectMaterial(currentPart.id, mat.id)}
                    title={`${mat.name} (${mat.category || "Leather"})`}
                    className={`w-[40px] h-[40px] rounded-[8px] overflow-hidden cursor-pointer transition-all shrink-0 ${
                      isSelected
                        ? "ring-2 ring-[#222222] ring-offset-2 ring-offset-[#EEEEEE] scale-105 shadow-sm"
                        : "border border-[#C0C0C0] hover:border-[#8E8E8E] hover:scale-105"
                    }`}
                  >
                    <div
                      className="w-full h-full relative"
                      style={{
                        backgroundColor: mat.swatchHex?.slice(0, 7) || "#8B4513",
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
        </div>

        {/* RIGHT HALF: Palette Icon + 6 Circular Color Swatches */}
        <div className="w-full h-full flex items-center justify-center pl-6 pr-6 sm:px-8">
          <div className="flex items-center gap-4 sm:gap-6">
            {/* Far left: Artist palette icon (20px, #737373) */}
            <div className="text-[#737373] shrink-0">
              <Palette size={20} strokeWidth={1.5} />
            </div>

            {/* 6 Circular Color Swatches (36px x 36px, rounded-full) */}
            <div className="flex items-center gap-2.5 sm:gap-3">
              {colorList.map((col) => {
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
                        ? "ring-2 ring-[#222222] ring-offset-2 ring-offset-[#EEEEEE] scale-105"
                        : "border border-[#CECECE] hover:scale-105"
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
