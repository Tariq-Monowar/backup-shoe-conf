"use client";

import React, { useState } from "react";
import { X, RotateCcw, Eye, Sparkles, Layers, Sliders } from "lucide-react";
import { ProductData } from "@/data/product";

interface CustomizerModalProps {
  isOpen: boolean;
  onClose: () => void;
  product: ProductData;
  selectedSize: string;
}

export default function CustomizerModal({
  isOpen,
  onClose,
  product,
  selectedSize,
}: CustomizerModalProps) {
  const [material, setMaterial] = useState("Matte Calfskin");
  const [soleColor, setSoleColor] = useState("Monolith Black");
  const [hardware, setHardware] = useState("Gunmetal");
  const [rotation, setRotation] = useState(0);
  const [isRotating, setIsRotating] = useState(false);

  if (!isOpen) return null;

  const materials = [
    { id: "Matte Calfskin", label: "Matte Calfskin", hex: "#1F1F1F" },
    { id: "Polished Box Calf", label: "Polished Box Calf", hex: "#0D0D0D" },
    { id: "Suede Nubuck", label: "Suede Nubuck", hex: "#2A2A2A" },
    { id: "Pebble Grain", label: "Pebble Grain", hex: "#181818" },
  ];

  const soles = [
    { id: "Monolith Black", label: "Monolith Black", hex: "#141414" },
    { id: "Smoked Gum", label: "Smoked Gum", hex: "#3A352F" },
    { id: "Slate Charcoal", label: "Slate Charcoal", hex: "#2D3033" },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex flex-col bg-[#111111] text-[#EFEFEF] select-none"
    >
      {/* Top Bar */}
      <div className="h-[60px] border-b border-[#2B2B2B] px-8 flex items-center justify-between bg-[#141414]">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <svg
              className="w-4 h-4 fill-current text-white"
              viewBox="0 0 24 24"
            >
              <path d="M12 2C8.5 2 6 5.5 6 9.5C6 13 8 16 9.5 18.5C10.2 19.7 11 21 11.5 22H12.5C13 21 13.8 19.7 14.5 18.5C16 16 18 13 18 9.5C18 5.5 15.5 2 12 2ZM8.5 6.5C9.3 6.5 10 5.8 10 5C10 4.2 9.3 3.5 8.5 3.5C7.7 3.5 7 4.2 7 5C7 5.8 7.7 6.5 8.5 6.5ZM15.5 6.5C16.3 6.5 17 5.8 17 5C17 4.2 16.3 3.5 15.5 3.5C14.7 3.5 14 4.2 14 5C14 5.8 14.7 6.5 15.5 6.5Z" />
            </svg>
            <span className="text-[12px] tracking-[0.2em] font-bold text-white">
              FEET FIRST
            </span>
            <span className="text-[10px] tracking-[0.15em] text-[#8E8E8E] uppercase ml-2 border-l border-[#333333] pl-3">
              3D Bespoke Studio
            </span>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <div className="text-[11px] tracking-wider text-[#8E8E8E]">
            CONFIGURING: <span className="text-white font-medium">{product.name}</span> (SIZE {selectedSize})
          </div>
          <button
            onClick={onClose}
            aria-label="Close Customizer"
            className="w-8 h-8 flex items-center justify-center border border-[#333333] hover:border-white transition-colors cursor-pointer text-[#8E8E8E] hover:text-white"
          >
            <X size={16} strokeWidth={1.5} />
          </button>
        </div>
      </div>

      {/* Main Studio Viewport */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        {/* 3D Canvas Stage */}
        <div className="flex-1 relative bg-radial from-[#222222] via-[#151515] to-[#0A0A0A] flex items-center justify-center overflow-hidden">
          {/* Subtle Grid Background */}
          <div
            className="absolute inset-0 opacity-[0.06] pointer-events-none"
            style={{
              backgroundImage:
                "linear-gradient(#FFFFFF 1px, transparent 1px), linear-gradient(90deg, #FFFFFF 1px, transparent 1px)",
              backgroundSize: "40px 40px",
            }}
          />

          {/* 3D Model Visual Simulation */}
          <div
            className="relative w-full max-w-[620px] aspect-[16/9] flex items-center justify-center transition-transform duration-500 ease-out"
            style={{
              transform: `rotateY(${rotation}deg)`,
            }}
          >
            <img
              src="/images/shoe-front.svg"
              alt="3D Shoe Model Simulation"
              className="w-full h-full object-contain filter drop-shadow-[0_20px_40px_rgba(0,0,0,0.8)]"
            />
          </div>

          {/* Interactive Canvas Controls */}
          <div className="absolute bottom-6 left-8 flex items-center gap-3">
            <button
              onClick={() => setRotation((prev) => prev - 45)}
              className="px-3 py-2 bg-[#1C1C1C] border border-[#333333] text-[10px] tracking-wider uppercase text-[#CCCCCC] hover:text-white hover:border-[#666666] flex items-center gap-2 cursor-pointer transition-colors"
            >
              <RotateCcw size={12} /> Rotate Left
            </button>
            <button
              onClick={() => setRotation((prev) => prev + 45)}
              className="px-3 py-2 bg-[#1C1C1C] border border-[#333333] text-[10px] tracking-wider uppercase text-[#CCCCCC] hover:text-white hover:border-[#666666] flex items-center gap-2 cursor-pointer transition-colors"
            >
              <RotateCcw size={12} className="scale-x-[-1]" /> Rotate Right
            </button>
            <button
              onClick={() => setRotation(0)}
              className="px-3 py-2 bg-[#1C1C1C] border border-[#333333] text-[10px] tracking-wider uppercase text-[#8E8E8E] hover:text-white cursor-pointer transition-colors"
            >
              Reset View
            </button>
          </div>

          <div className="absolute top-6 left-8 flex items-center gap-2 text-[10px] tracking-widest uppercase text-[#666666] bg-[#141414]/80 px-3 py-1.5 border border-[#222222]">
            <Eye size={12} /> Real-Time 3D Raytraced Canvas
          </div>
        </div>

        {/* Right Configuration Sidebar */}
        <div className="w-full lg:w-[380px] bg-[#141414] border-l border-[#2B2B2B] p-8 flex flex-col justify-between overflow-y-auto">
          <div className="space-y-7">
            <div>
              <div className="text-[10px] tracking-[0.2em] uppercase text-[#8E8E8E] mb-1">
                CUSTOMIZATION SUITE
              </div>
              <h2 className="text-[20px] font-normal tracking-wide text-white uppercase">
                {product.name} TAILORED
              </h2>
            </div>

            {/* Upper Material Option */}
            <div className="space-y-3">
              <div className="flex justify-between items-center text-[11px] uppercase tracking-wider">
                <span className="text-[#8E8E8E]">Upper Leather</span>
                <span className="text-white font-medium">{material}</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {materials.map((m) => (
                  <button
                    key={m.id}
                    onClick={() => setMaterial(m.id)}
                    className={`h-[42px] px-3 flex items-center gap-2.5 border text-left cursor-pointer transition-colors ${
                      material === m.id
                        ? "border-white bg-[#222222] text-white"
                        : "border-[#2B2B2B] bg-[#181818] text-[#8E8E8E] hover:text-white hover:border-[#444444]"
                    }`}
                  >
                    <span
                      className="w-3.5 h-3.5 border border-[#444444] shrink-0"
                      style={{ backgroundColor: m.hex }}
                    />
                    <span className="text-[10px] uppercase tracking-wider truncate">
                      {m.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Sole Compound Option */}
            <div className="space-y-3">
              <div className="flex justify-between items-center text-[11px] uppercase tracking-wider">
                <span className="text-[#8E8E8E]">Sole Compound</span>
                <span className="text-white font-medium">{soleColor}</span>
              </div>
              <div className="grid grid-cols-1 gap-2">
                {soles.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => setSoleColor(s.id)}
                    className={`h-[40px] px-3.5 flex items-center justify-between border cursor-pointer transition-colors ${
                      soleColor === s.id
                        ? "border-white bg-[#222222] text-white"
                        : "border-[#2B2B2B] bg-[#181818] text-[#8E8E8E] hover:text-white hover:border-[#444444]"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span
                        className="w-3 h-3 border border-[#444444]"
                        style={{ backgroundColor: s.hex }}
                      />
                      <span className="text-[10px] uppercase tracking-wider">
                        {s.label}
                      </span>
                    </div>
                    {soleColor === s.id && (
                      <span className="text-[9px] text-[#A0A0A0] uppercase tracking-widest">
                        SELECTED
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Pull Loop Hardware */}
            <div className="space-y-3">
              <div className="flex justify-between items-center text-[11px] uppercase tracking-wider">
                <span className="text-[#8E8E8E]">Stitching & Accents</span>
                <span className="text-white font-medium">{hardware}</span>
              </div>
              <div className="flex gap-2">
                {["Gunmetal", "Matte Black", "Sterling Silver"].map((h) => (
                  <button
                    key={h}
                    onClick={() => setHardware(h)}
                    className={`flex-1 h-[36px] text-[10px] uppercase tracking-wider border cursor-pointer transition-colors ${
                      hardware === h
                        ? "border-white bg-[#222222] text-white"
                        : "border-[#2B2B2B] bg-[#181818] text-[#8E8E8E] hover:text-white"
                    }`}
                  >
                    {h}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Bottom Actions */}
          <div className="pt-8 space-y-3 border-t border-[#222222]">
            <div className="flex justify-between items-baseline mb-2">
              <span className="text-[10px] uppercase tracking-widest text-[#8E8E8E]">
                TOTAL CONFIGURATION
              </span>
              <span className="text-[18px] font-medium text-white">
                {product.formattedPrice}
              </span>
            </div>
            <button
              onClick={onClose}
              className="w-full h-[44px] bg-white text-[#111111] hover:bg-[#EFEFEF] transition-colors text-[11px] font-medium uppercase tracking-[0.15em] flex items-center justify-center cursor-pointer"
            >
              CONFIRM & APPLY TO ORDER
            </button>
            <button
              onClick={onClose}
              className="w-full h-[38px] border border-[#333333] text-[#8E8E8E] hover:text-white text-[10px] uppercase tracking-wider transition-colors cursor-pointer"
            >
              DISCARD CHANGES
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

