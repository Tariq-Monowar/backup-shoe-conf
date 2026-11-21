"use client";

import React, { useState } from "react";
import Link from "next/link";
import { User, ShoppingBag, ArrowRight, Sparkles, SlidersHorizontal } from "lucide-react";
import { PRODUCTS_LIST, ProductData } from "@/data/product";

interface ProductListProps {
  onSelectProduct?: (productId: string) => void;
  onCustomizeDirectly?: (productId: string) => void;
}

export default function ProductList({
  onSelectProduct,
  onCustomizeDirectly,
}: ProductListProps) {
  const [activeCategory, setActiveCategory] = useState<string>("ALL");
  const categories = ["ALL", "SNEAKERS", "LOW TOP", "RUNNER", "EDITIONS"];

  return (
    <div className="w-full min-h-screen bg-[#FBFBFB] text-[#2B2B2B] select-none flex flex-col font-sans">
      {/* =========================================================================
          TOP LUXURY HEADER
         ========================================================================= */}
      <header className="w-full h-[64px] border-b border-[#EAEAEA] bg-white/80 backdrop-blur-md sticky top-0 z-30 px-6 sm:px-10 flex items-center justify-between">
        <div className="flex items-center gap-8">
          <span className="text-[14px] font-bold tracking-[0.24em] uppercase text-[#1A1A1A]">
            FEETF1RST
          </span>
          <nav className="hidden md:flex items-center gap-6 text-[10.5px] tracking-[0.16em] uppercase text-[#777777]">
            <span className="text-[#1A1A1A] font-semibold cursor-pointer">COLLECTIONS</span>
            <span className="hover:text-[#1A1A1A] transition-colors cursor-pointer">BESPOKE 3D</span>
            <span className="hover:text-[#1A1A1A] transition-colors cursor-pointer">LEATHERS</span>
            <span className="hover:text-[#1A1A1A] transition-colors cursor-pointer">ATELIER</span>
          </nav>
        </div>

        <div className="flex items-center gap-5 text-[#2B2B2B]">
          <button
            aria-label="User profile"
            className="hover:opacity-60 transition-opacity cursor-pointer p-1"
          >
            <User size={19} strokeWidth={1.25} />
          </button>
          <button
            aria-label="Shopping bag"
            className="hover:opacity-60 transition-opacity cursor-pointer p-1 relative"
          >
            <ShoppingBag size={19} strokeWidth={1.25} />
            <span className="absolute -top-1 -right-1 w-[15px] h-[15px] bg-[#2B2B2B] text-white text-[9px] flex items-center justify-center rounded-full font-medium">
              0
            </span>
          </button>
        </div>
      </header>

      {/* =========================================================================
          PRODUCT LIST GRID
         ========================================================================= */}
      <main className="flex-1 max-w-[1300px] w-full mx-auto px-6 sm:px-10 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
          {PRODUCTS_LIST.map((shoe) => (
            <div
              key={shoe.id}
              className="group bg-white border border-[#EAEAEA] hover:border-[#2B2B2B] transition-all duration-300 flex flex-col justify-between overflow-hidden shadow-[0_2px_8px_rgba(0,0,0,0.02)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.06)]"
            >
              {/* Product Image Stage (Links to /shoes/[id]) */}
              <Link
                href={`/shoes/${shoe.id}`}
                onClick={() => onSelectProduct?.(shoe.id)}
                className="relative w-full aspect-[4/3] bg-[#F4F4F4] overflow-hidden flex items-center justify-center p-6 block cursor-pointer"
              >
                <img
                  src={shoe.thumbnail}
                  alt={shoe.name}
                  className="w-full h-full object-contain select-none transition-transform duration-500 group-hover:scale-105"
                  loading="lazy"
                />
              </Link>

              {/* Product Info Block */}
              <div className="p-5 flex flex-col flex-1 justify-between bg-white border-t border-[#F0F0F0]">
                <Link
                  href={`/shoes/${shoe.id}`}
                  onClick={() => onSelectProduct?.(shoe.id)}
                  className="block cursor-pointer"
                >
                  <div className="flex items-baseline justify-between mb-1">
                    <h3 className="text-[14px] font-medium tracking-[0.12em] text-[#1A1A1A] uppercase group-hover:text-[#8B4513] transition-colors">
                      {shoe.name}
                    </h3>
                    <span className="text-[13px] font-normal text-[#2B2B2B] tracking-wide">
                      {shoe.formattedPrice}
                    </span>
                  </div>
                  <p className="text-[10px] text-[#888888] tracking-[0.06em] uppercase truncate">
                    {shoe.subtitle}
                  </p>
                </Link>

                {/* Action Buttons */}
                <div className="mt-5 pt-4 border-t border-[#F2F2F2] flex items-center gap-2">
                  <Link
                    href={`/shoes/${shoe.id}`}
                    onClick={() => onSelectProduct?.(shoe.id)}
                    className="flex-1 h-[36px] bg-[#F7F7F7] hover:bg-[#EAEAEA] text-[#2B2B2B] text-[9.5px] font-medium tracking-[0.14em] uppercase flex items-center justify-center transition-colors cursor-pointer border border-[#E0E0E0]"
                  >
                    VIEW DETAILS
                  </Link>

                  <Link
                    href={`/customize/${shoe.id}`}
                    onClick={() => onCustomizeDirectly?.(shoe.id)}
                    title={`Launch 3D Customizer for ${shoe.name}`}
                    className="w-[36px] h-[36px] bg-[#2B2B2B] hover:bg-[#111111] text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
                  >
                    <ArrowRight size={14} strokeWidth={1.5} />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
