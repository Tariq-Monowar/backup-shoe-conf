"use client";

import React, { useRef, useState, useMemo, useLayoutEffect, useEffect } from "react";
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

// Exact 6 categories + Alle matching Digitale Farbkarte
const LEATHER_CATEGORIES = [
  { id: "all", label: "Alle", count: 58 },
  { id: "Kalbleder Vitello", label: "Kalbleder Vitello", count: 12 },
  { id: "Nappa (Weiches Glattleder)", label: "Nappa (Weiches Glattleder)", count: 7 },
  { id: "Softvelour Leder", label: "Softvelour Leder", count: 12 },
  { id: "Nubukleder", label: "Nubukleder", count: 6 },
  { id: "Hirschleder", label: "Hirschleder", count: 4 },
  { id: "Sonstige", label: "Sonstige", count: 17 },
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

  const materialList = LEATHER_TYPES; // 58 items
  const colorList = COLOR_SWATCHES;   // authentic solid colors

  // View state: 'split' | 'leathers' | 'colors'
  const [viewMode, setViewMode] = useState<"split" | "leathers" | "colors">("leathers");
  // Category filter
  const [activeCategory, setActiveCategory] = useState<string>("all");
  // Digitale Farbkarte modal state
  const [isGridModalOpen, setIsGridModalOpen] = useState(false);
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

  // ---- Part bar: sliding highlight, step, keys, auto-scroll ----
  const partTrackRef = useRef<HTMLDivElement>(null);
  const partRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [indicator, setIndicator] = useState({ left: 0, width: 0 });
  const activeIndex = Math.max(0, parts.findIndex((p) => p.id === activePartId));

  useLayoutEffect(() => {
    const el = partRefs.current[activePartId];
    if (!el) return;
    const place = () => setIndicator({ left: el.offsetLeft, width: el.offsetWidth });
    place();
    el.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, [activePartId, parts]);

  const stepPart = (dir: number) => {
    if (!parts.length) return;
    const next = parts[(activeIndex + dir + parts.length) % parts.length];
    onSelectPart(next.id);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return;
      if (e.key === "Escape" && isGridModalOpen) setIsGridModalOpen(false);
      if (e.key === "ArrowRight") stepPart(1);
      if (e.key === "ArrowLeft") stepPart(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  /**
   * What each part tab says under its name: "Original" while the part shows the model's own look,
   * otherwise the chosen colour or leather (name + round swatch).
   */
  const partChoice = (part: ShoePartConfig) => {
    const st = customizerState[part.id];
    const keep = ["model", "default"]; // the model's own look
    const leatherOwn = ["original", "texture"]; // leather picked, in its own colour
    const colorSet = !!st?.colorHex && !keep.includes(st.colorHex) && !leatherOwn.includes(st.colorHex);
    const leatherSet = !!st && (leatherOwn.includes(st.colorHex) || (!!st.materialId && st.materialId !== part.defaultMaterialId));
    if (colorSet) {
      const col = colorList.find((c) => c.hex.toLowerCase() === st!.colorHex.toLowerCase());
      return { changed: true, label: col?.name || st!.colorHex, key: st!.colorHex, style: { backgroundColor: st!.colorHex } };
    }
    if (leatherSet) {
      const mat = materialList.find((m) => m.id === st!.materialId);
      return {
        changed: true,
        label: mat?.name || st!.materialId,
        key: st!.materialId,
        style: {
          backgroundColor: mat?.swatchHex || "#999999",
          backgroundImage: mat?.textureUrl ? `url(${mat.textureUrl})` : undefined,
          backgroundSize: "300%",
          backgroundPosition: "center",
          backgroundBlendMode: "multiply" as const,
        },
      };
    }
    return { changed: false, label: "Original", key: "original", style: {} };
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
      (m) => m.category.toLowerCase() === activeCategory.toLowerCase()
    );
  }, [materialList, activeCategory]);

  // Filtered list for Digitale Farbkarte Modal
  const modalMaterials = useMemo(() => {
    let list = materialList;
    if (activeCategory !== "all") {
      list = list.filter((m) => m.category.toLowerCase() === activeCategory.toLowerCase());
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (m) =>
          m.name.toLowerCase().includes(q) ||
          (m.subtitle && m.subtitle.toLowerCase().includes(q)) ||
          m.category.toLowerCase().includes(q) ||
          m.swatchHex.toLowerCase().includes(q)
      );
    }
    return list;
  }, [materialList, activeCategory, searchQuery]);

  return (
    <footer className="w-full flex flex-col border-t border-[#DCDCDC] z-20 select-none shadow-[0_-2px_12px_rgba(0,0,0,0.06)] bg-[#ECECEC]">
      {/* =========================================================================
          ROW 1 — Part Selector Bar: full names, sliding highlight, chosen-material dot,
          prev / next + counter, ← → keys, active part scrolls into view
         ========================================================================= */}
      <div className="w-full h-[76px] flex items-stretch bg-[#F1F1F1] border-b border-[#DCDCDC]">
        <button
          onClick={() => stepPart(-1)}
          className="w-11 shrink-0 flex items-center justify-center text-[#555555] hover:text-[#111111] hover:bg-[#E5E5E5] transition-colors active:scale-90"
          title="Vorheriges Teil (←)"
          aria-label="Vorheriges Teil"
        >
          <ChevronLeft size={18} />
        </button>

        <div
          ref={partTrackRef}
          className="relative flex-1 overflow-x-auto scroll-smooth [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
        >
          <div className="relative flex items-stretch h-full w-max min-w-full justify-center">
            {/* sliding highlight behind the active part */}
            <div
              aria-hidden
              className="absolute top-0 bottom-0 bg-gradient-to-b from-[#2E2E2E] to-[#161616] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] shadow-[0_6px_18px_rgba(0,0,0,0.22)]"
              style={{ left: indicator.left, width: indicator.width, opacity: indicator.width ? 1 : 0 }}
            >
              {/* same cyan as the glow on the 3D shoe */}
              <span className="absolute left-3 right-3 bottom-0 h-[3px] bg-[#00B4D8]" />
            </div>
            {parts.map((part, idx) => {
              const isActive = part.id === activePartId;
              const choice = partChoice(part);
              return (
                <button
                  key={part.id}
                  ref={(el) => {
                    partRefs.current[part.id] = el;
                  }}
                  onClick={() => onSelectPart(part.id)}
                  className={`relative z-10 min-w-[108px] max-w-[156px] px-3 h-full flex flex-col items-center justify-center gap-1.5 cursor-pointer transition-colors duration-200 ${
                    isActive ? "text-[#FFFFFF]" : "text-[#555555] hover:text-[#111111] hover:bg-[#E7E7E7]"
                  }`}
                  title={`${part.name} – ${choice.changed ? choice.label : "Originalfarbe des Modells"}`}
                >
                  <span className="text-[9.5px] font-bold tracking-[0.14em] uppercase text-center leading-[1.25] line-clamp-2">
                    {part.name}
                  </span>
                  {/* what this part shows now: "Original" or the chosen leather / colour */}
                  <span
                    key={choice.key}
                    className={`dock-pop inline-flex items-center gap-1 max-w-full text-[9.5px] leading-none ${
                      choice.changed
                        ? isActive ? "text-white font-semibold" : "text-[#222222] font-semibold"
                        : isActive ? "text-white/60" : "text-[#9A9A9A]"
                    }`}
                  >
                    {/* circles via clip-path: globals.css forces square corners everywhere */}
                    {choice.changed ? (
                      <span
                        className={`block shrink-0 w-[12px] h-[12px] ${isActive ? "bg-white/80" : "bg-black/25"} p-[1.5px]`}
                        style={{ clipPath: "circle(50%)" }}
                      >
                        <span className="block w-full h-full" style={{ ...choice.style, clipPath: "circle(50%)" }} />
                      </span>
                    ) : (
                      <span
                        className={`block shrink-0 w-[9px] h-[9px] ${isActive ? "bg-white/55" : "bg-[#B5B5B5]"} p-[1.5px]`}
                        style={{ clipPath: "circle(50%)" }}
                      >
                        <span className={`block w-full h-full ${isActive ? "bg-[#1E1E1E]" : "bg-[#F1F1F1]"}`} style={{ clipPath: "circle(50%)" }} />
                      </span>
                    )}
                    <span className="truncate">{choice.label}</span>
                  </span>
                  <span className="sr-only">{`Teil ${idx + 1} von ${parts.length}`}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="shrink-0 hidden sm:flex items-center px-2 text-[10px] font-bold tracking-widest text-[#888888] tabular-nums">
          {activeIndex + 1} / {parts.length}
        </div>
        <button
          onClick={() => stepPart(1)}
          className="w-11 shrink-0 flex items-center justify-center text-[#555555] hover:text-[#111111] hover:bg-[#E5E5E5] transition-colors active:scale-90"
          title="Nächstes Teil (→)"
          aria-label="Nächstes Teil"
        >
          <ChevronRight size={18} />
        </button>
      </div>

      {/* =========================================================================
          ROW 2 TOOLBAR HEADER — Mode Switcher Tabs + "Digitale Farbkarte" Button
         ========================================================================= */}
      <div className="w-full h-[38px] bg-[#E4E4E4] border-b border-[#D8D8D8] px-3 sm:px-6 flex items-center justify-between">
        {/* Left: View Mode Tabs */}
        <div className="flex items-center gap-1 sm:gap-2">
          <button
            onClick={() => setViewMode("leathers")}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-md text-[11px] font-semibold transition-all ${
              viewMode === "leathers"
                ? "bg-[#FFFFFF] text-[#111111] shadow-sm border border-[#CCCCCC]"
                : "text-[#666666] hover:text-[#111111] hover:bg-[#ECECEC]"
            }`}
            title="Materialien & Leder (58)"
          >
            <Layers size={13} strokeWidth={2} />
            <span>Materialien & Leder</span>
            <span className="text-[10px] bg-[#D4D4D4] px-1.5 py-0.2 rounded-full font-bold text-[#333333]">
              {materialList.length}
            </span>
          </button>

          <button
            onClick={() => setViewMode("colors")}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-md text-[11px] font-semibold transition-all ${
              viewMode === "colors"
                ? "bg-[#FFFFFF] text-[#111111] shadow-sm border border-[#CCCCCC]"
                : "text-[#666666] hover:text-[#111111] hover:bg-[#ECECEC]"
            }`}
            title="Farben"
          >
            <Palette size={13} strokeWidth={2} />
            <span>Farben</span>
            <span className="text-[10px] bg-[#D4D4D4] px-1.5 py-0.2 rounded-full font-bold text-[#333333]">
              {colorList.length}
            </span>
          </button>

          <button
            onClick={() => setViewMode("split")}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-semibold transition-all ${
              viewMode === "split"
                ? "bg-[#FFFFFF] text-[#111111] shadow-sm border border-[#CCCCCC]"
                : "text-[#666666] hover:text-[#111111] hover:bg-[#ECECEC]"
            }`}
            title="Split View"
          >
            <SlidersHorizontal size={13} strokeWidth={2} />
            <span className="hidden sm:inline">Split View</span>
          </button>
        </div>

        {/* Right: Digitale Farbkarte Button */}
        <button
          onClick={() => setIsGridModalOpen(true)}
          className="flex items-center gap-1.5 px-3 py-1 rounded-md text-[11px] font-bold bg-[#FFFFFF] hover:bg-[#F8F8F8] text-[#111111] border border-[#CCCCCC] shadow-sm transition-all active:scale-95"
          title="Digitale Farbkarte öffnen"
        >
          <LayoutGrid size={13} strokeWidth={2} />
          <span>Digitale Farbkarte</span>
        </button>
      </div>

      {/* =========================================================================
          ROW 2 CONTENT: FULL-WIDTH MATERIALS VIEW WITH 6 EXACT CATEGORIES
         ========================================================================= */}
      {viewMode === "leathers" && (
        <div key={`leathers-${currentPart.id}`} className="dock-fade-up w-full flex flex-col bg-[#ECECEC] px-3 sm:px-6 py-2">
          {/* Exact 6 Category Tabs (+ Alle) */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1.5 [&::-webkit-scrollbar]:hidden">
            {LEATHER_CATEGORIES.map((cat) => {
              const isCatActive = activeCategory.toLowerCase() === cat.id.toLowerCase();
              return (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`px-3 py-1 rounded-full text-[11px] font-bold whitespace-nowrap transition-colors flex items-center gap-1.5 ${
                    isCatActive
                      ? "bg-[#111111] text-[#FFFFFF]"
                      : "bg-[#DFDFDF] text-[#555555] hover:bg-[#D0D0D0] hover:text-[#222222]"
                  }`}
                >
                  <span>{cat.label}</span>
                  <span
                    className={`text-[9.5px] px-1.5 py-0.2 rounded-full ${
                      isCatActive
                        ? "bg-[#333333] text-[#FFFFFF]"
                        : "bg-[#CCCCCC] text-[#444444]"
                    }`}
                  >
                    {cat.count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Full-width Leathers Rail with Scroll Chevrons */}
          <div className="flex items-center gap-2 relative mt-1">
            <button
              onClick={() => scrollTrack(leatherTrackRef, -260)}
              className="w-8 h-8 rounded-full bg-[#FFFFFF]/95 hover:bg-[#FFFFFF] text-[#222222] shadow-sm border border-[#CECECE] flex items-center justify-center shrink-0 transition-transform active:scale-90 z-10"
              title="Nach links scrollen"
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
                    title={`${mat.name} (${mat.subtitle || mat.category})`}
                    className={`group relative flex items-center gap-2.5 px-2.5 py-1.5 rounded-xl bg-[#FFFFFF] border transition-all duration-200 shrink-0 cursor-pointer active:scale-[0.97] ${
                      isSelected
                        ? "border-[#111111] ring-2 ring-[#111111] shadow-md"
                        : "border-[#D4D4D4] hover:border-[#999999] hover:-translate-y-0.5 hover:shadow-md"
                    }`}
                  >
                    {isSelected ? (
                      <span className="dock-pop absolute -top-1.5 -right-1.5 w-[18px] h-[18px] rounded-full bg-[#111111] text-white flex items-center justify-center shadow">
                        <Check size={11} strokeWidth={3} />
                      </span>
                    ) : null}
                    <div
                      className="w-[34px] h-[34px] rounded-[7px] overflow-hidden shrink-0 border border-[#DDDDDD] relative transition-transform duration-200 group-hover:scale-110"
                      style={{
                        backgroundColor: mat.swatchHex,
                        backgroundImage: mat.textureUrl ? `url(${mat.textureUrl})` : undefined,
                        backgroundSize:
                          mat.category === "Kalbleder Vitello"
                            ? "75px"
                            : mat.category === "Nappa (Weiches Glattleder)"
                            ? "65px"
                            : mat.category === "Softvelour Leder"
                            ? "110px"
                            : mat.category === "Nubukleder"
                            ? "85px"
                            : "cover",
                        backgroundPosition: "center",
                        backgroundBlendMode: "multiply",
                      }}
                    >
                      <div
                        className={`absolute inset-0 pointer-events-none ${
                          mat.category === "Softvelour Leder"
                            ? "bg-gradient-to-tr from-black/20 via-transparent to-white/10"
                            : "bg-gradient-to-br from-white/35 via-white/10 to-black/15"
                        }`}
                      />
                    </div>
                    <div className="flex flex-col text-left pr-1">
                      <span className="text-[11.5px] font-bold text-[#1A1A1A] leading-tight truncate max-w-[130px]">
                        {mat.name}
                      </span>
                      <span className="text-[9px] text-[#777777] uppercase tracking-wider truncate max-w-[130px]">
                        {mat.subtitle || mat.category}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            <button
              onClick={() => scrollTrack(leatherTrackRef, 260)}
              className="w-8 h-8 rounded-full bg-[#FFFFFF]/95 hover:bg-[#FFFFFF] text-[#222222] shadow-sm border border-[#CECECE] flex items-center justify-center shrink-0 transition-transform active:scale-90 z-10"
              title="Nach rechts scrollen"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      )}

      {/* FULL-WIDTH COLORS MODE */}
      {viewMode === "colors" && (
        <div key={`colors-${currentPart.id}`} className="dock-fade-up w-full flex items-center gap-2 bg-[#ECECEC] px-3 sm:px-6 py-3">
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
                  className={`group flex items-center gap-2 px-2.5 py-1.5 rounded-full bg-[#FFFFFF] border transition-all duration-200 shrink-0 cursor-pointer active:scale-[0.96] ${
                    isSelected
                      ? "border-[#111111] ring-2 ring-[#111111] shadow-md"
                      : "border-[#D4D4D4] hover:border-[#999999] hover:-translate-y-0.5 hover:shadow-md"
                  }`}
                >
                  <div
                    className="w-[24px] h-[24px] rounded-full border border-black/10 shrink-0 flex items-center justify-center transition-transform duration-200 group-hover:scale-110"
                    style={{ backgroundColor: col.hex }}
                  >
                    {isSelected ? <Check key={col.hex} size={12} strokeWidth={3} className="dock-pop text-white mix-blend-difference" /> : null}
                  </div>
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

      {/* SPLIT VIEW MODE */}
      {viewMode === "split" && (
        <div key={`split-${currentPart.id}`} className="dock-fade-up w-full h-[78px] bg-[#ECECEC] grid grid-cols-2 divide-x divide-[#D0D0D0] px-2 sm:px-6">
          {/* Left Track: Leathers */}
          <div className="flex items-center gap-1 sm:gap-2 overflow-hidden pr-2 sm:pr-4 relative">
            <button
              onClick={() => scrollTrack(leatherTrackRef, -180)}
              className="w-7 h-7 rounded-full bg-[#FFFFFF]/90 hover:bg-[#FFFFFF] text-[#333333] shadow-sm border border-[#D0D0D0] flex items-center justify-center shrink-0 transition-transform active:scale-90 z-10"
              title="Scroll Left"
            >
              <ChevronLeft size={16} />
            </button>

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
                    title={`${mat.name} (${mat.subtitle || mat.category})`}
                    className={`w-[38px] h-[38px] rounded-[8px] cursor-pointer transition-all shrink-0 p-[2px] ${
                      isSelected
                        ? "ring-2 ring-[#111111] ring-offset-2 ring-offset-[#ECECEC]"
                        : "border border-[#C8C8C8] hover:border-[#888888]"
                    }`}
                  >
                    <div
                      className="w-full h-full rounded-[6px] overflow-hidden relative"
                      style={{
                        backgroundColor: mat.swatchHex,
                        backgroundImage: mat.textureUrl ? `url(${mat.textureUrl})` : undefined,
                        backgroundSize:
                          mat.category === "Kalbleder Vitello"
                            ? "75px"
                            : mat.category === "Nappa (Weiches Glattleder)"
                            ? "65px"
                            : mat.category === "Softvelour Leder"
                            ? "110px"
                            : mat.category === "Nubukleder"
                            ? "85px"
                            : "cover",
                        backgroundPosition: "center",
                        backgroundBlendMode: "multiply",
                      }}
                    >
                      <div
                        className={`absolute inset-0 pointer-events-none ${
                          mat.category === "Softvelour Leder"
                            ? "bg-gradient-to-tr from-black/20 via-transparent to-white/10"
                            : "bg-gradient-to-br from-white/35 via-white/10 to-black/15"
                        }`}
                      />
                    </div>
                  </button>
                );
              })}
            </div>

            <button
              onClick={() => scrollTrack(leatherTrackRef, 180)}
              className="w-7 h-7 rounded-full bg-[#FFFFFF]/90 hover:bg-[#FFFFFF] text-[#333333] shadow-sm border border-[#D0D0D0] flex items-center justify-center shrink-0 transition-transform active:scale-90 z-10"
              title="Scroll Right"
            >
              <ChevronRight size={16} />
            </button>
          </div>

          {/* Right Track: Colors */}
          <div className="flex items-center gap-1 sm:gap-2 overflow-hidden pl-2 sm:pl-4 relative">
            <button
              onClick={() => scrollTrack(colorTrackRef, -180)}
              className="w-7 h-7 rounded-full bg-[#FFFFFF]/90 hover:bg-[#FFFFFF] text-[#333333] shadow-sm border border-[#D0D0D0] flex items-center justify-center shrink-0 transition-transform active:scale-90 z-10"
              title="Scroll Colors Left"
            >
              <ChevronLeft size={16} />
            </button>

            <div
              ref={colorTrackRef}
              onWheel={handleWheelScroll}
              className="flex items-center gap-2 sm:gap-2.5 overflow-x-auto py-2.5 flex-1 scroll-smooth select-none [&::-webkit-scrollbar]:h-[5px] [&::-webkit-scrollbar-track]:bg-[#DFDFDF] [&::-webkit-scrollbar-thumb]:bg-[#A5A5A5] [&::-webkit-scrollbar-thumb]:rounded-full hover:[&::-webkit-scrollbar-thumb]:bg-[#666666]"
            >
              {colorList.map((col) => {
                const isSelected =
                  currentPartState.colorHex?.toLowerCase() === col.hex.toLowerCase();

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

      {/* =========================================================================
          DIGITALE FARBKARTE — big picker: part switcher, counted filters, live preview footer
         ========================================================================= */}
      {isGridModalOpen && (() => {
        const chosen = materialList.find((m) => m.id === currentPartState.materialId);
        const choice = partChoice(currentPart);
        const countOf = (id: string) =>
          id === "all" ? materialList.length : materialList.filter((m) => m.category.toLowerCase() === id.toLowerCase()).length;
        const texSize = (cat: string) =>
          cat === "Kalbleder Vitello" ? "120px"
          : cat === "Nappa (Weiches Glattleder)" ? "85px"
          : cat === "Softvelour Leder" ? "130px"
          : cat === "Nubukleder" ? "105px"
          : cat === "Hirschleder" ? "95px"
          : "cover";
        return (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B0B0B]/65 backdrop-blur-[3px] p-3 sm:p-6 dock-fade-up"
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) setIsGridModalOpen(false);
            }}
          >
            <div className="bg-white shadow-[0_30px_80px_rgba(0,0,0,0.35)] w-full max-w-6xl h-[88vh] flex flex-col overflow-hidden dock-pop">
              {/* Header: title + which part is being edited (switchable) */}
              <div className="px-6 pt-5 pb-4 flex items-start justify-between gap-4 bg-[#111111] text-white">
                <div className="min-w-0">
                  <p className="text-[10px] uppercase tracking-[0.22em] text-[#00B4D8] font-bold">Digitale Farbkarte</p>
                  <h3 className="text-[22px] font-extrabold tracking-tight leading-tight mt-1">Leder für dieses Teil wählen</h3>
                  <div className="mt-3 flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => stepPart(-1)}
                      className="w-8 h-8 flex items-center justify-center bg-white/10 hover:bg-white/20 transition-colors cursor-pointer"
                      title="Vorheriges Teil"
                    >
                      <ChevronLeft size={16} />
                    </button>
                    <div key={currentPart.id} className="h-8 px-3 flex items-center gap-2 bg-white/10 dock-fade-up">
                      <span className="w-2 h-2 bg-[#00B4D8]" style={{ clipPath: "circle(50%)" }} />
                      <span className="text-[12px] font-bold uppercase tracking-wider">{currentPart.name}</span>
                      <span className="text-[11px] text-white/50 tabular-nums">
                        {activeIndex + 1}/{parts.length}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => stepPart(1)}
                      className="w-8 h-8 flex items-center justify-center bg-white/10 hover:bg-white/20 transition-colors cursor-pointer"
                      title="Nächstes Teil"
                    >
                      <ChevronRight size={16} />
                    </button>
                  </div>
                </div>
                <button
                  onClick={() => setIsGridModalOpen(false)}
                  className="w-9 h-9 flex items-center justify-center text-white/70 hover:text-white hover:bg-white/10 hover:rotate-90 transition-all duration-300 cursor-pointer"
                  title="Schließen (Esc)"
                >
                  <X size={20} />
                </button>
              </div>

              {/* Search + filters */}
              <div className="px-6 pt-4 pb-3 bg-white border-b border-[#EDEDED] flex flex-col gap-3">
                <div className="relative w-full">
                  <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#999999]" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Farbe oder Material suchen … (z. B. Nero, Marrone, Kalbleder)"
                    className="w-full pl-10 pr-10 py-3 text-sm bg-[#F5F5F5] border border-transparent focus:bg-white focus:border-[#111111] focus:outline-none transition-all"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery("")}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 w-6 h-6 flex items-center justify-center text-[#777777] hover:text-[#111111] hover:bg-[#E5E5E5] cursor-pointer"
                      title="Suche löschen"
                    >
                      <X size={14} />
                    </button>
                  )}
                </div>
                <div className="flex items-center gap-1.5 overflow-x-auto [&::-webkit-scrollbar]:hidden">
                  {LEATHER_CATEGORIES.map((cat) => {
                    const isActive = activeCategory.toLowerCase() === cat.id.toLowerCase();
                    return (
                      <button
                        key={cat.id}
                        onClick={() => setActiveCategory(cat.id)}
                        className={`h-8 px-3 flex items-center gap-2 text-[12px] font-semibold whitespace-nowrap transition-all cursor-pointer ${
                          isActive
                            ? "bg-[#111111] text-white shadow-[inset_0_-3px_0_#00B4D8]"
                            : "bg-[#F3F3F3] text-[#555555] hover:bg-[#E8E8E8] hover:text-[#111111]"
                        }`}
                      >
                        {cat.label}
                        <span className={`text-[10px] tabular-nums ${isActive ? "text-white/60" : "text-[#9A9A9A]"}`}>
                          {countOf(cat.id)}
                        </span>
                      </button>
                    );
                  })}
                  <span className="ml-auto pl-3 text-[11px] text-[#8A8A8A] whitespace-nowrap tabular-nums">
                    {modalMaterials.length} Leder
                  </span>
                </div>
              </div>

              {/* Grid */}
              <div className="flex-1 overflow-y-auto px-6 py-5 bg-[#FAFAFA]">
                {modalMaterials.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center gap-3 text-[#777777] dock-fade-up">
                    <Search size={28} className="text-[#C4C4C4]" />
                    <p className="text-sm">
                      Nichts gefunden für <strong className="text-[#111111]">„{searchQuery}“</strong>
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery("");
                        setActiveCategory("all");
                      }}
                      className="h-9 px-4 bg-[#111111] text-white text-xs font-bold cursor-pointer hover:bg-black"
                    >
                      Filter zurücksetzen
                    </button>
                  </div>
                ) : (
                  <div key={activeCategory + "|" + searchQuery} className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 sm:gap-4 dock-fade-up">
                    {modalMaterials.map((mat) => {
                      const isSelected = currentPartState.materialId === mat.id;
                      return (
                        <button
                          key={mat.id}
                          type="button"
                          onClick={() => onSelectMaterial(currentPart.id, mat.id)}
                          onMouseEnter={() => onHoverMaterial?.(mat.id)}
                          onMouseLeave={() => onHoverMaterial?.(null)}
                          className={`group relative flex flex-col bg-white text-left transition-all duration-200 cursor-pointer active:scale-[0.97] ${
                            isSelected
                              ? "outline outline-2 outline-[#111111] shadow-[0_10px_24px_rgba(0,0,0,0.16)] -translate-y-0.5"
                              : "outline outline-1 outline-[#E6E6E6] hover:outline-[#B5B5B5] hover:-translate-y-1 hover:shadow-[0_12px_26px_rgba(0,0,0,0.12)]"
                          }`}
                        >
                          <div className="relative h-24 sm:h-28 w-full overflow-hidden">
                            <div
                              className="absolute inset-0 transition-transform duration-500 ease-out group-hover:scale-110"
                              style={{
                                backgroundColor: mat.swatchHex,
                                backgroundImage: mat.textureUrl ? `url(${mat.textureUrl})` : undefined,
                                backgroundSize: texSize(mat.category),
                                backgroundPosition: "center",
                                backgroundBlendMode: "multiply",
                              }}
                            />
                            <div
                              className={`absolute inset-0 pointer-events-none ${
                                mat.category === "Softvelour Leder" || mat.category === "Nubukleder"
                                  ? "bg-gradient-to-tr from-black/20 via-transparent to-white/10"
                                  : "bg-gradient-to-br from-white/35 via-white/10 to-black/15"
                              }`}
                            />
                            {/* hover hint */}
                            {!isSelected && (
                              <span className="absolute inset-x-0 bottom-0 py-1 text-center text-[10px] font-bold uppercase tracking-wider text-white bg-black/55 translate-y-full group-hover:translate-y-0 transition-transform duration-200">
                                Auswählen
                              </span>
                            )}
                            {isSelected && (
                              <span className="dock-pop absolute top-0 left-0 h-6 px-2 flex items-center gap-1 bg-[#111111] text-white text-[10px] font-bold uppercase tracking-wider">
                                <Check size={11} strokeWidth={3} className="text-[#00B4D8]" /> Gewählt
                              </span>
                            )}
                          </div>
                          <div className={`px-2.5 py-2 border-t ${isSelected ? "border-[#111111]" : "border-[#EFEFEF]"}`}>
                            <p className="text-[9px] uppercase tracking-[0.12em] text-[#9A9A9A] font-semibold truncate">{mat.category}</p>
                            <h4 className="text-[13px] font-bold text-[#111111] leading-tight mt-0.5 truncate">{mat.name}</h4>
                            <p className="text-[11px] text-[#888888] truncate mt-0.5">{mat.subtitle || mat.name}</p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Footer: live summary of the choice */}
              <div className="px-6 py-3 border-t border-[#E6E6E6] bg-white flex items-center justify-between gap-4">
                <div key={currentPart.id + choice.key} className="flex items-center gap-3 min-w-0 dock-fade-up">
                  <span
                    className="w-10 h-10 shrink-0 outline outline-1 outline-black/10"
                    style={
                      choice.changed
                        ? choice.style
                        : chosen
                        ? { backgroundColor: chosen.swatchHex, backgroundImage: chosen.textureUrl ? `url(${chosen.textureUrl})` : undefined, backgroundSize: "300%", backgroundBlendMode: "multiply" }
                        : { background: "repeating-linear-gradient(45deg,#EEE 0 4px,#F8F8F8 4px 8px)" }
                    }
                  />
                  <div className="min-w-0">
                    <p className="text-[10px] uppercase tracking-[0.16em] text-[#8A8A8A] font-semibold">{currentPart.name}</p>
                    <p className="text-[14px] font-bold text-[#111111] truncate">
                      {choice.changed ? choice.label : "Original (wie Modell)"}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className="hidden sm:inline text-[11px] text-[#9A9A9A]">← → Teil wechseln · Esc schließen</span>
                  <button
                    onClick={() => setIsGridModalOpen(false)}
                    className="h-10 px-6 bg-[#111111] text-white font-bold text-xs uppercase tracking-wider hover:bg-black active:scale-95 transition-all cursor-pointer flex items-center gap-2"
                  >
                    <Check size={14} strokeWidth={3} /> Fertig
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })()}
    </footer>
  );
}
