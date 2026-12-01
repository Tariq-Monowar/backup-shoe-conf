"use client";

import React from "react";
import { LeatherTypeConfig } from "@/data/customizerConfig";

interface MaterialPreviewCardProps {
  partName: string;
  activeSwatch: LeatherTypeConfig;
  hoveredSwatch?: LeatherTypeConfig | null;
  appliedColorHex?: string;
}

/**
 * Surface Finish Badge derived dynamically from swatch.roughness
 * <= 0.45: "Glossy Finish"
 * <= 0.72: "Natural Grain"
 *  > 0.72: "Matte / Suede"
 */
function getSurfaceFinish(
  roughness: number,
  category?: string,
  swatchId?: string
): { label: string; badgeClasses: string } {
  if (category === "Nubukleder") {
    return {
      label: "Fine Sanded Velvety Nap",
      badgeClasses: "bg-amber-600/10 text-amber-950 border-amber-600/25",
    };
  }

  if (category === "Softvelour Leder") {
    return {
      label: "Brushed Velvety Suede",
      badgeClasses: "bg-rose-500/10 text-rose-950 border-rose-500/25",
    };
  }

  if (category === "Nappa (Weiches Glattleder)") {
    if (swatchId === "nappa-gold" || swatchId === "nappa-silver") {
      return {
        label: "Metallic Satin Sheen",
        badgeClasses: "bg-amber-500/10 text-amber-950 border-amber-500/25",
      };
    }
    return {
      label: "Soft Supple Satin",
      badgeClasses: "bg-amber-500/10 text-amber-950 border-amber-500/25",
    };
  }

  if (category === "Hirschleder") {
    return {
      label: "Supple Natural Deerskin Grain",
      badgeClasses: "bg-amber-800/10 text-amber-950 border-amber-800/25",
    };
  }

  if (category === "Kalbleder Vitello") {
    return {
      label: "Subtle Calf Grain",
      badgeClasses: "bg-indigo-500/10 text-indigo-950 border-indigo-500/25",
    };
  }

  if (category === "Gummisohle") {
    return {
      label: "Matte Rubber Sole",
      badgeClasses: "bg-stone-500/10 text-stone-900 border-stone-500/25",
    };
  }

  if (roughness <= 0.42) {
    return {
      label: "Glossy Finish",
      badgeClasses: "bg-amber-500/10 text-amber-900 border-amber-500/20",
    };
  }
  if (roughness <= 0.52) {
    return {
      label: "Supple Natural Sheen",
      badgeClasses: "bg-indigo-500/10 text-indigo-950 border-indigo-500/25",
    };
  }
  if (roughness <= 0.75) {
    return {
      label: "Natural Grain",
      badgeClasses: "bg-emerald-500/10 text-emerald-900 border-emerald-500/20",
    };
  }
  return {
    label: "Matte / Suede",
    badgeClasses: "bg-slate-500/10 text-slate-800 border-slate-500/20",
  };
}

export default function MaterialPreviewCard({
  partName,
  activeSwatch,
  hoveredSwatch,
  appliedColorHex,
}: MaterialPreviewCardProps) {
  const displaySwatch = hoveredSwatch || activeSwatch;
  const isHovered = Boolean(hoveredSwatch && hoveredSwatch.id !== activeSwatch.id);
  const finish = getSurfaceFinish(
    displaySwatch.roughness ?? 0.9,
    displaySwatch.category,
    displaySwatch.id
  );

  const hasColorTint =
    !isHovered &&
    appliedColorHex &&
    appliedColorHex !== "model" &&
    appliedColorHex !== "original";

  return (
    <aside
      aria-label="Material & Texture Preview"
      className="absolute top-5 right-5 z-30 pointer-events-none select-none max-w-[290px] bg-white/85 backdrop-blur-md border border-black/10 rounded-2xl shadow-lg p-3 transition-all duration-200 ease-out"
    >
      <div className="flex items-center gap-3">
        {/* High-Res Swatch Thumbnail (68x68px, rounded-xl) with 140% zoom & depth gradient */}
        <div className="relative w-[68px] h-[68px] shrink-0 rounded-xl overflow-hidden border border-black/10 shadow-inner bg-[#EAEAEA]">
          <div
            className="w-full h-full transition-transform duration-300 ease-out"
            style={{
              backgroundColor: (hasColorTint ? appliedColorHex : displaySwatch.swatchHex?.slice(0, 7)) || "#222222",
              backgroundImage: displaySwatch.textureUrl ? `url(${displaySwatch.textureUrl})` : undefined,
              backgroundSize:
                displaySwatch.category === "Nubukleder"
                  ? "90px"
                  : displaySwatch.category === "Softvelour Leder"
                  ? "85px"
                  : displaySwatch.category === "Kalbleder Vitello"
                  ? "120px"
                  : displaySwatch.category === "Nappa (Weiches Glattleder)"
                  ? "100%"
                  : "140%",
              backgroundPosition: "center",
              backgroundBlendMode: "multiply",
            }}
          />

          {/* Lighting Depth Gradient Overlay */}
          <div
            className={`absolute inset-0 pointer-events-none ${
              displaySwatch.category === "Softvelour Leder"
                ? "bg-gradient-to-tr from-black/25 via-transparent to-white/10"
                : "bg-gradient-to-tr from-black/25 via-transparent to-white/20"
            }`}
          />

          {/* Applied Custom Color Indicator Dot */}
          {hasColorTint && (
            <div
              className="absolute bottom-1 right-1 w-4 h-4 rounded-full border border-white shadow-sm ring-1 ring-black/10"
              style={{ backgroundColor: appliedColorHex }}
              title={`Applied Color Tint: ${appliedColorHex}`}
            />
          )}

          {/* Hover Preview Tag */}
          {isHovered && (
            <span className="absolute top-1 left-1 px-1 py-0.2 bg-black/70 text-white text-[8px] uppercase tracking-wider font-semibold rounded">
              Hover
            </span>
          )}
        </div>

        {/* Material & Part Details */}
        <div className="flex flex-col min-w-0 pr-1">
          {/* Active Shoe Part Label */}
          <span className="text-[10px] uppercase tracking-[0.16em] text-[#777777] font-semibold truncate">
            {isHovered ? `Preview • ${partName}` : partName}
          </span>

          {/* Material Name */}
          <h4 className="text-[13.5px] font-bold text-[#1A1A1A] tracking-tight truncate leading-tight mt-0.5">
            {displaySwatch.name}
            {displaySwatch.subtitle && displaySwatch.subtitle !== displaySwatch.name && (
              <span className="text-[11.5px] font-normal text-[#777777] ml-1.5">
                ({displaySwatch.subtitle})
              </span>
            )}
          </h4>

          {/* Category */}
          {displaySwatch.category && (
            <span className="text-[11px] text-[#666666] font-medium truncate">
              {displaySwatch.category}
            </span>
          )}

          {/* Surface Finish Badge */}
          <div className="mt-1.5 flex items-center">
            <span
              className={`inline-flex items-center px-2 py-0.5 rounded-full text-[9.5px] font-medium border ${finish.badgeClasses}`}
            >
              {finish.label}
            </span>
          </div>
        </div>
      </div>
    </aside>
  );
}
