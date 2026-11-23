"use client";

import React, { useRef, useState, useMemo } from "react";
import {
  Layers,
  Palette,
  SlidersHorizontal,
  LayoutGrid,
  ChevronLeft,
  ChevronRight,
  X,
  Search,
  Check,
} from "lucide-react";
import {
  ShoePartConfig,
  LEATHER_TYPES,
  COLOR_SWATCHES,
  LeatherTypeConfig,
  ColorSwatchConfig,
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

// Categories list for quick filtering
const LEATHER_CATEGORIES = [
  { id: "all", label: "All Leathers" },
  { id: "Calfskin Vitello", label: "Calfskin Vitello" },
  { id: "Soft Velour", label: "Soft Velour" },
  { id: "Nubuck Leather", label: "Nubuck" },
  { id: "Nappa", label: "Nappa" },
  { id: "Deerskin", label: "Deerskin" },
  { id: "Python", label: "Python" },
  { id: "Crocodile", label: "Crocodile" },
  { id: "Performance", label: "Performance" },
  { id: "Mesh", label: "Mesh Fabrics" },
  { id: "Softtouch", label: "Softtouch" },
];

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
  const colorList = COLOR_SWATCHES;

  // View state: 'split' | 'leathers' | 'colors'
  const [viewMode, setViewMode] = useState<"split" | "leathers" | "colors">("split");
  // Category filter for leathers
  const [activeCategory, setActiveCategory] = useState<string>("all");
  // Grid modal state
  const [isGridModalOpen, setIsGridModalOpen] = useState(false);
  const [gridTab, setGridTab] = useState<"leathers" | "colors">("leathers");
  const [searchQuery, setSearchQuery] = useState("");

  // Refs for smooth scroll navigation
  const leatherTrackRef = useRef<HTMLDivElement>(null);
  const colorTrackRef = useRef<HTMLDivElement>(null);

  // Smooth scroll helper
  const scrollTrack = (
    ref: React.RefObject<HTMLDivElement | null>,
    distance: number
  ) => {
    if (ref.current) {
      ref.current.scrollBy({ left: distance, behavior: "smooth" });
    }
  };

  // Horizontal mouse-wheel handler
  const handleWheelScroll = (e: React.WheelEvent<HTMLDivElement>) => {
    if (e.deltaY !== 0) {
      e.currentTarget.scrollLeft += e.deltaY * 1.1;
    }
  };

  // Filtered materials based on active category
  const filteredMaterials = useMemo(() => {
    if (activeCategory === "all") return materialList;
    return materialList.filter(
      (m) =>
        m.category?.toLowerCase() === activeCategory.toLowerCase() ||
        (activeCategory === "Python" && m.category === "Python") ||
        (activeCategory === "Crocodile" && m.category === "Crocodile")
    );
  }, [materialList, activeCategory]);

  // Filtered list for Grid Modal
  const modalMaterials = useMemo(() => {
    let list = materialList;
    if (activeCategory !== "all") {
      list = list.filter((m) => m.category?.toLowerCase() === activeCategory.toLowerCase());
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (m) =>
          m.name.toLowerCase().includes(q) ||
          (m.category && m.category.toLowerCase().includes(q))
      );
    }
    return list;
  }, [materialList, activeCategory, searchQuery]);

  const modalColors = useMemo(() => {
    if (!searchQuery.trim()) return colorList;
    const q = searchQuery.toLowerCase();
    return colorList.filter(
      (c) => c.name.toLowerCase().includes(q) || c.hex.toLowerCase().includes(q)
    );
  }, [colorList, searchQuery]);

  return (
    <footer className="w-full flex flex-col border-t border-[#DCDCDC] z-20 select-none shadow-[0_-2px_12px_rgba(0,0,0,0.06)] bg-[#ECECEC]">
      {/* =========================================================================
          ROW 1 — Part Selector Bar (Dynamic Segmentation per Model)
         ========================================================================= */}
      <div className="w-full h-[76px] flex items-stretch justify-center bg-[#F1F1F1] border-b border-[#DCDCDC] overflow-x-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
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

                {/* Tiny uppercase tracking-wider label */}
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
          ROW 2 TOOLBAR HEADER — Mode Switcher Tabs + "Browse All" Button
         ========================================================================= */}
      <div className="w-full h-[36px] bg-[#E4E4E4] border-b border-[#D8D8D8] px-3 sm:px-6 flex items-center justify-between">
        {/* Left: View Mode Tabs */}
        <div className="flex items-center gap-1 sm:gap-2">
          <button
            onClick={() => setViewMode("split")}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-semibold transition-all ${
              viewMode === "split"
                ? "bg-[#FFFFFF] text-[#111111] shadow-sm border border-[#CCCCCC]"
                : "text-[#666666] hover:text-[#111111] hover:bg-[#ECECEC]"
            }`}
            title="Show both Leathers and Colors side-by-side"
          >
            <SlidersHorizontal size={13} strokeWidth={2} />
            <span className="hidden sm:inline">Split View</span>
            <span className="text-[10px] text-[#888888] font-normal">
              ({materialList.length}+{colorList.length})
            </span>
          </button>

          <button
            onClick={() => setViewMode("leathers")}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-semibold transition-all ${
              viewMode === "leathers"
                ? "bg-[#FFFFFF] text-[#111111] shadow-sm border border-[#CCCCCC]"
                : "text-[#666666] hover:text-[#111111] hover:bg-[#ECECEC]"
            }`}
            title="Expand Leathers to full width"
          >
            <Layers size={13} strokeWidth={2} />
            <span>Textures & Leathers</span>
            <span className="text-[10px] bg-[#D4D4D4] px-1.5 py-0.2 rounded-full font-bold text-[#333333]">
              {materialList.length}
            </span>
          </button>

          <button
            onClick={() => setViewMode("colors")}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-semibold transition-all ${
              viewMode === "colors"
                ? "bg-[#FFFFFF] text-[#111111] shadow-sm border border-[#CCCCCC]"
                : "text-[#666666] hover:text-[#111111] hover:bg-[#ECECEC]"
            }`}
            title="Expand Colors to full width"
          >
            <Palette size={13} strokeWidth={2} />
            <span>Solid Colors</span>
            <span className="text-[10px] bg-[#D4D4D4] px-1.5 py-0.2 rounded-full font-bold text-[#333333]">
              {colorList.length}
            </span>
          </button>
        </div>

        {/* Right: Browse All Grid View Button */}
        <button
          onClick={() => {
            setGridTab(viewMode === "colors" ? "colors" : "leathers");
            setIsGridModalOpen(true);
          }}
          className="flex items-center gap-1.5 px-3 py-1 rounded-md text-[11px] font-semibold bg-[#FFFFFF] hover:bg-[#F8F8F8] text-[#222222] border border-[#CCCCCC] shadow-sm transition-all active:scale-95"
          title="Browse all items in full catalog grid"
        >
          <LayoutGrid size={13} strokeWidth={2} />
          <span className="font-bold">Browse All Grid</span>
        </button>
      </div>

      {/* =========================================================================
          ROW 2 CONTENT — Swatch Rails with Scroll Chevrons & Visible Scrollbars
         ========================================================================= */}
      {viewMode === "split" && (
        <div className="w-full h-[78px] bg-[#ECECEC] grid grid-cols-2 divide-x divide-[#D0D0D0] px-2 sm:px-6">
          {/* LEFT GROUP: Leathers with Chevrons and Visible Scrollbar */}
          <div className="flex items-center gap-1 sm:gap-2 overflow-hidden pr-2 sm:pr-4 relative">
            {/* Scroll Left Button */}
            <button
              onClick={() => scrollTrack(leatherTrackRef, -180)}
              className="w-7 h-7 rounded-full bg-[#FFFFFF]/90 hover:bg-[#FFFFFF] text-[#333333] shadow-sm border border-[#D0D0D0] flex items-center justify-center shrink-0 transition-transform active:scale-90 z-10"
              title="Scroll Leathers Left"
            >
              <ChevronLeft size={16} />
            </button>

            {/* Scroll Track */}
            <div
              ref={leatherTrackRef}
              onWheel={handleWheelScroll}
              className="flex items-center gap-2 sm:gap-2.5 overflow-x-auto py-2.5 flex-1 scroll-smooth select-none [&::-webkit-scrollbar]:h-[5px] [&::-webkit-scrollbar-track]:bg-[#DFDFDF] [&::-webkit-scrollbar-thumb]:bg-[#A5A5A5] [&::-webkit-scrollbar-thumb]:rounded-full hover:[&::-webkit-scrollbar-thumb]:bg-[#666666]"
            >
              {materialList.map((mat) => {
                const isSelected = currentPartState.materialId === mat.id;

                return (
                  <button
                    key={mat.id}
                    onClick={() => onSelectMaterial(currentPart.id, mat.id)}
                    onMouseEnter={() => onHoverMaterial?.(mat.id)}
                    onMouseLeave={() => onHoverMaterial?.(null)}
                    title={`${mat.name} (${mat.category || "Leather"})`}
                    className={`w-[38px] h-[38px] rounded-[7px] cursor-pointer transition-all shrink-0 p-[2px] ${
                      isSelected
                        ? "ring-2 ring-[#111111] ring-offset-2 ring-offset-[#ECECEC]"
                        : "border border-[#C8C8C8] hover:border-[#888888]"
                    }`}
                  >
                    <div
                      className="w-full h-full rounded-[5px] overflow-hidden"
                      style={{
                        backgroundColor: mat.swatchHex?.slice(0, 7) || "#222222",
                        backgroundImage: mat.textureUrl ? `url(${mat.textureUrl})` : undefined,
                        backgroundSize: "cover",
                        backgroundPosition: "center",
                        backgroundBlendMode: "multiply",
                      }}
                    />
                  </button>
                );
              })}
            </div>

            {/* Scroll Right Button */}
            <button
              onClick={() => scrollTrack(leatherTrackRef, 180)}
              className="w-7 h-7 rounded-full bg-[#FFFFFF]/90 hover:bg-[#FFFFFF] text-[#333333] shadow-sm border border-[#D0D0D0] flex items-center justify-center shrink-0 transition-transform active:scale-90 z-10"
              title="Scroll Leathers Right"
            >
              <ChevronRight size={16} />
            </button>
          </div>

          {/* RIGHT GROUP: Colors with Chevrons and Visible Scrollbar */}
          <div className="flex items-center gap-1 sm:gap-2 overflow-hidden pl-2 sm:pl-4 relative">
            {/* Scroll Left Button */}
            <button
              onClick={() => scrollTrack(colorTrackRef, -180)}
              className="w-7 h-7 rounded-full bg-[#FFFFFF]/90 hover:bg-[#FFFFFF] text-[#333333] shadow-sm border border-[#D0D0D0] flex items-center justify-center shrink-0 transition-transform active:scale-90 z-10"
              title="Scroll Colors Left"
            >
              <ChevronLeft size={16} />
            </button>

            {/* Scroll Track */}
            <div
              ref={colorTrackRef}
              onWheel={handleWheelScroll}
              className="flex items-center gap-2 sm:gap-2.5 overflow-x-auto py-2.5 flex-1 scroll-smooth select-none [&::-webkit-scrollbar]:h-[5px] [&::-webkit-scrollbar-track]:bg-[#DFDFDF] [&::-webkit-scrollbar-thumb]:bg-[#A5A5A5] [&::-webkit-scrollbar-thumb]:rounded-full hover:[&::-webkit-scrollbar-thumb]:bg-[#666666]"
            >
              {colorList.map((col) => {
                const isSelected =
                  currentPartState.colorHex?.toLowerCase() ===
                  col.hex.toLowerCase();

                return (
                  <button
                    key={col.id}
                    onClick={() => onSelectColor(currentPart.id, col.hex)}
                    title={col.name}
                    className={`w-[34px] h-[34px] rounded-full cursor-pointer transition-all shrink-0 p-[2px] ${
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

            {/* Scroll Right Button */}
            <button
              onClick={() => scrollTrack(colorTrackRef, 180)}
              className="w-7 h-7 rounded-full bg-[#FFFFFF]/90 hover:bg-[#FFFFFF] text-[#333333] shadow-sm border border-[#D0D0D0] flex items-center justify-center shrink-0 transition-transform active:scale-90 z-10"
              title="Scroll Colors Right"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}

      {/* FULL-WIDTH LEATHERS MODE WITH CATEGORY PILLS */}
      {viewMode === "leathers" && (
        <div className="w-full flex flex-col bg-[#ECECEC] px-3 sm:px-6 py-2">
          {/* Category Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1.5 [&::-webkit-scrollbar]:hidden">
            {LEATHER_CATEGORIES.map((cat) => {
              const isCatActive = activeCategory.toLowerCase() === cat.id.toLowerCase();
              return (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`px-2.5 py-1 rounded-full text-[10.5px] font-bold whitespace-nowrap transition-colors ${
                    isCatActive
                      ? "bg-[#222222] text-[#FFFFFF]"
                      : "bg-[#DFDFDF] text-[#555555] hover:bg-[#D0D0D0] hover:text-[#222222]"
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>

          {/* Full-width Leathers Track with Chevrons */}
          <div className="flex items-center gap-2 relative mt-1">
            <button
              onClick={() => scrollTrack(leatherTrackRef, -260)}
              className="w-8 h-8 rounded-full bg-[#FFFFFF]/95 hover:bg-[#FFFFFF] text-[#222222] shadow-sm border border-[#CECECE] flex items-center justify-center shrink-0 transition-transform active:scale-90 z-10"
              title="Scroll Left"
            >
              <ChevronLeft size={18} />
            </button>

            <div
              ref={leatherTrackRef}
              onWheel={handleWheelScroll}
              className="flex items-center gap-2.5 overflow-x-auto py-2 flex-1 scroll-smooth select-none [&::-webkit-scrollbar]:h-[6px] [&::-webkit-scrollbar-track]:bg-[#DFDFDF] [&::-webkit-scrollbar-thumb]:bg-[#9E9E9E] [&::-webkit-scrollbar-thumb]:rounded-full hover:[&::-webkit-scrollbar-thumb]:bg-[#555555]"
            >
              {filteredMaterials.map((mat) => {
                const isSelected = currentPartState.materialId === mat.id;
                return (
                  <button
                    key={mat.id}
                    onClick={() => onSelectMaterial(currentPart.id, mat.id)}
                    onMouseEnter={() => onHoverMaterial?.(mat.id)}
                    onMouseLeave={() => onHoverMaterial?.(null)}
                    title={`${mat.name} (${mat.category || "Leather"})`}
                    className={`group flex items-center gap-2 px-2 py-1.5 rounded-[8px] bg-[#FFFFFF] border transition-all shrink-0 cursor-pointer ${
                      isSelected
                        ? "border-[#111111] ring-2 ring-[#111111] shadow-sm"
                        : "border-[#D4D4D4] hover:border-[#999999]"
                    }`}
                  >
                    <div
                      className="w-[30px] h-[30px] rounded-[5px] overflow-hidden shrink-0 border border-[#DDDDDD]"
                      style={{
                        backgroundColor: mat.swatchHex?.slice(0, 7) || "#222222",
                        backgroundImage: mat.textureUrl ? `url(${mat.textureUrl})` : undefined,
                        backgroundSize: "cover",
                        backgroundPosition: "center",
                        backgroundBlendMode: "multiply",
                      }}
                    />
                    <div className="flex flex-col text-left pr-1">
                      <span className="text-[11px] font-bold text-[#1A1A1A] leading-tight truncate max-w-[130px]">
                        {mat.name.replace(/^.*–\s*/, "")}
                      </span>
                      <span className="text-[9px] text-[#777777] uppercase tracking-wider truncate max-w-[130px]">
                        {mat.category}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            <button
              onClick={() => scrollTrack(leatherTrackRef, 260)}
              className="w-8 h-8 rounded-full bg-[#FFFFFF]/95 hover:bg-[#FFFFFF] text-[#222222] shadow-sm border border-[#CECECE] flex items-center justify-center shrink-0 transition-transform active:scale-90 z-10"
              title="Scroll Right"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      )}

      {/* FULL-WIDTH COLORS MODE */}
      {viewMode === "colors" && (
        <div className="w-full flex items-center gap-2 bg-[#ECECEC] px-3 sm:px-6 py-3">
          <button
            onClick={() => scrollTrack(colorTrackRef, -260)}
            className="w-8 h-8 rounded-full bg-[#FFFFFF]/95 hover:bg-[#FFFFFF] text-[#222222] shadow-sm border border-[#CECECE] flex items-center justify-center shrink-0 transition-transform active:scale-90 z-10"
            title="Scroll Colors Left"
          >
            <ChevronLeft size={18} />
          </button>

          <div
            ref={colorTrackRef}
            onWheel={handleWheelScroll}
            className="flex items-center gap-3 overflow-x-auto py-2 flex-1 scroll-smooth select-none [&::-webkit-scrollbar]:h-[6px] [&::-webkit-scrollbar-track]:bg-[#DFDFDF] [&::-webkit-scrollbar-thumb]:bg-[#9E9E9E] [&::-webkit-scrollbar-thumb]:rounded-full hover:[&::-webkit-scrollbar-thumb]:bg-[#555555]"
          >
            {colorList.map((col) => {
              const isSelected =
                currentPartState.colorHex?.toLowerCase() === col.hex.toLowerCase();
              return (
                <button
                  key={col.id}
                  onClick={() => onSelectColor(currentPart.id, col.hex)}
                  title={`${col.name} (${col.hex})`}
                  className={`group flex items-center gap-2 px-2.5 py-1.5 rounded-full bg-[#FFFFFF] border transition-all shrink-0 cursor-pointer ${
                    isSelected
                      ? "border-[#111111] ring-2 ring-[#111111] shadow-sm"
                      : "border-[#D4D4D4] hover:border-[#999999]"
                  }`}
                >
                  <div
                    className="w-[24px] h-[24px] rounded-full border border-black/10 shrink-0"
                    style={{ backgroundColor: col.hex }}
                  />
                  <span className="text-[11px] font-bold text-[#222222] pr-1">
                    {col.name}
                  </span>
                </button>
              );
            })}
          </div>

          <button
            onClick={() => scrollTrack(colorTrackRef, 260)}
            className="w-8 h-8 rounded-full bg-[#FFFFFF]/95 hover:bg-[#FFFFFF] text-[#222222] shadow-sm border border-[#CECECE] flex items-center justify-center shrink-0 transition-transform active:scale-90 z-10"
            title="Scroll Colors Right"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      )}

      {/* =========================================================================
          BROWSE ALL CATALOG (GRID MODAL)
         ========================================================================= */}
      {isGridModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 sm:p-6 animate-in fade-in duration-200">
          <div className="bg-[#FFFFFF] rounded-2xl shadow-2xl w-full max-w-5xl max-h-[85vh] flex flex-col overflow-hidden border border-[#DCDCDC]">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-[#E5E5E5] flex items-center justify-between bg-[#F8F8F8]">
              <div>
                <h3 className="text-lg font-bold text-[#1A1A1A] flex items-center gap-2">
                  <LayoutGrid size={20} />
                  <span>Material & Color Catalog</span>
                </h3>
                <p className="text-xs text-[#777777] mt-0.5">
                  Select a leather texture or color swatch for{" "}
                  <strong className="text-[#111111] uppercase tracking-wide">
                    {currentPart.name}
                  </strong>
                </p>
              </div>

              <button
                onClick={() => setIsGridModalOpen(false)}
                className="w-8 h-8 rounded-full bg-[#ECECEC] hover:bg-[#E0E0E0] text-[#333333] flex items-center justify-center transition-all"
                title="Close"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Controls: Tabs & Search */}
            <div className="p-4 sm:px-6 border-b border-[#EEEEEE] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-[#FAFAFA]">
              {/* Tab Switcher */}
              <div className="flex items-center gap-2 bg-[#EBEBEB] p-1 rounded-xl">
                <button
                  onClick={() => setGridTab("leathers")}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    gridTab === "leathers"
                      ? "bg-[#FFFFFF] text-[#111111] shadow-sm"
                      : "text-[#666666] hover:text-[#111111]"
                  }`}
                >
                  <Layers size={14} />
                  <span>Textures & Leathers ({materialList.length})</span>
                </button>
                <button
                  onClick={() => setGridTab("colors")}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    gridTab === "colors"
                      ? "bg-[#FFFFFF] text-[#111111] shadow-sm"
                      : "text-[#666666] hover:text-[#111111]"
                  }`}
                >
                  <Palette size={14} />
                  <span>Solid Colors ({colorList.length})</span>
                </button>
              </div>

              {/* Search Bar */}
              <div className="relative min-w-[240px]">
                <Search
                  size={15}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-[#888888]"
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={
                    gridTab === "leathers"
                      ? "Search leathers (e.g. Timberland, Vitello, Python)..."
                      : "Search colors (e.g. Gold, Blue, Bianco)..."
                  }
                  className="w-full pl-9 pr-3 py-1.5 text-xs bg-[#FFFFFF] border border-[#CCCCCC] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#222222]"
                />
              </div>
            </div>

            {/* Category Pills (for Leathers Tab) */}
            {gridTab === "leathers" && (
              <div className="px-6 py-2.5 border-b border-[#EEEEEE] flex items-center gap-2 overflow-x-auto bg-[#FFFFFF]">
                {LEATHER_CATEGORIES.map((cat) => {
                  const isActive = activeCategory.toLowerCase() === cat.id.toLowerCase();
                  return (
                    <button
                      key={cat.id}
                      onClick={() => setActiveCategory(cat.id)}
                      className={`px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap transition-colors ${
                        isActive
                          ? "bg-[#111111] text-[#FFFFFF]"
                          : "bg-[#EFEFEF] text-[#666666] hover:bg-[#E0E0E0] hover:text-[#111111]"
                      }`}
                    >
                      {cat.label}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Modal Body: Grid Items */}
            <div className="flex-1 overflow-y-auto p-6 bg-[#F5F5F5]">
              {gridTab === "leathers" ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3.5">
                  {modalMaterials.map((mat) => {
                    const isSelected = currentPartState.materialId === mat.id;
                    return (
                      <button
                        key={mat.id}
                        type="button"
                        onClick={() => {
                          onSelectMaterial(currentPart.id, mat.id);
                        }}
                        onMouseEnter={() => onHoverMaterial?.(mat.id)}
                        onMouseLeave={() => onHoverMaterial?.(null)}
                        className={`group relative flex flex-col overflow-hidden rounded-xl border bg-white text-left transition-all hover:-translate-y-0.5 hover:shadow-md cursor-pointer ${
                          isSelected
                            ? "border-[#111111] ring-2 ring-[#111111]"
                            : "border-[#DCDCDC] hover:border-[#AAAAAA]"
                        }`}
                      >
                        {/* High-Res Swatch Preview */}
                        <div
                          className="relative h-24 w-full overflow-hidden"
                          style={{
                            backgroundColor: mat.swatchHex?.slice(0, 7) || "#222222",
                            backgroundImage: mat.textureUrl ? `url(${mat.textureUrl})` : undefined,
                            backgroundSize: "cover",
                            backgroundPosition: "center",
                            backgroundBlendMode: "multiply",
                          }}
                        >
                          {isSelected && (
                            <span className="absolute top-2 right-2 w-6 h-6 rounded-full bg-[#111111] text-[#FFFFFF] flex items-center justify-center shadow">
                              <Check size={14} strokeWidth={2.5} />
                            </span>
                          )}
                        </div>

                        {/* Details */}
                        <div className="p-2.5 flex flex-col justify-between flex-1">
                          <div>
                            <p className="text-[10px] uppercase tracking-wide text-[#777777] font-semibold truncate">
                              {mat.category || "Leather"}
                            </p>
                            <h4 className="text-xs font-bold text-[#1A1A1A] leading-tight mt-0.5 truncate">
                              {mat.name.replace(/^.*–\s*/, "")}
                            </h4>
                          </div>

                          <div className="mt-2 flex items-center justify-between text-[10px] text-[#888888]">
                            <span>
                              {mat.roughness <= 0.45
                                ? "Glossy"
                                : mat.roughness <= 0.72
                                ? "Natural"
                                : "Matte"}
                            </span>
                            <span className="font-mono text-[9px] uppercase">
                              {mat.swatchHex}
                            </span>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
                  {modalColors.map((col) => {
                    const isSelected =
                      currentPartState.colorHex?.toLowerCase() ===
                      col.hex.toLowerCase();
                    return (
                      <button
                        key={col.id}
                        type="button"
                        onClick={() => {
                          onSelectColor(currentPart.id, col.hex);
                        }}
                        className={`group flex items-center gap-2.5 p-2 rounded-xl bg-white border transition-all cursor-pointer ${
                          isSelected
                            ? "border-[#111111] ring-2 ring-[#111111] shadow-sm"
                            : "border-[#DCDCDC] hover:border-[#AAAAAA]"
                        }`}
                      >
                        <div
                          className="w-7 h-7 rounded-full border border-black/10 shrink-0 flex items-center justify-center"
                          style={{ backgroundColor: col.hex }}
                        >
                          {isSelected && (
                            <Check
                              size={13}
                              strokeWidth={3}
                              className={
                                col.hex.toLowerCase() === "#ffffff"
                                  ? "text-black"
                                  : "text-white"
                              }
                            />
                          )}
                        </div>
                        <div className="flex flex-col text-left truncate">
                          <span className="text-xs font-bold text-[#1A1A1A] truncate">
                            {col.name}
                          </span>
                          <span className="text-[9px] font-mono text-[#888888] uppercase">
                            {col.hex}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-3 border-t border-[#E5E5E5] bg-[#F8F8F8] flex items-center justify-between text-xs text-[#666666]">
              <span>
                Tip: Click any swatch to apply it directly to{" "}
                <strong>{currentPart.name}</strong>.
              </span>
              <button
                onClick={() => setIsGridModalOpen(false)}
                className="px-4 py-1.5 rounded-lg bg-[#222222] text-[#FFFFFF] font-bold text-xs hover:bg-[#000000] transition-colors"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </footer>
  );
}
