"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PRODUCTS_LIST } from "@/data/product";

interface ProductListProps {
  onSelectProduct?: (productId: string) => void;
  onCustomizeDirectly?: (productId: string) => void;
}

export default function ProductList({
  onSelectProduct,
  onCustomizeDirectly,
}: ProductListProps) {
  const [activeCategory, setActiveCategory] = useState<string>("Alle Modelle");
  const categories = ["Alle Modelle", "Sneaker", "Halbschuhe", "Knöchelhoch"];

  const filteredShoes = PRODUCTS_LIST.filter((shoe) => {
    if (activeCategory === "Alle Modelle") return true;
    return shoe.category === activeCategory;
  });

  return (
    <div className="w-full min-h-screen bg-[#FAF6F2] text-[#2B2B2B] select-none flex flex-col font-sans">
      {/* =========================================================================
          TOP LUXURY HEADER
         ========================================================================= */}
      <header className="w-full h-[62px] border-b border-[#EAE3DA] bg-[#FAF6F2]/90 backdrop-blur-md sticky top-0 z-30 px-6 sm:px-10 lg:px-14 flex items-center justify-between">
        <div className="flex items-center gap-8">
          <Link href="/" className="cursor-pointer">
            <span className="text-[14px] font-bold tracking-[0.24em] uppercase text-[#1A1A1A]">
              FEETF1RST
            </span>
          </Link>
        </div>
      </header>

      {/* =========================================================================
          HERO BANNER SECTION (Full-Bleed Craft Atelier Style)
         ========================================================================= */}
      <section className="w-full relative overflow-hidden bg-[#FAF6F2]">
        {/* Full-Bleed Right Atelier Imagery (Desktop) */}
        <div className="hidden lg:block absolute top-0 right-0 w-[52%] xl:w-[54%] h-full pointer-events-none select-none z-0">
          <div className="relative w-full h-full">
            <img
              src="/images/craft-banner.jpg"
              alt="Handcrafted leather footwear atelier crafting table"
              className="w-full h-full object-cover object-right"
              style={{
                WebkitMaskImage:
                  "linear-gradient(to right, transparent 0%, rgba(0, 0, 0, 0.5) 15%, black 35%)",
                maskImage:
                  "linear-gradient(to right, transparent 0%, rgba(0, 0, 0, 0.5) 15%, black 35%)",
              }}
            />
            {/* Smooth left-edge gradient overlay matching page background */}
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  "linear-gradient(to right, #FAF6F2 0%, rgba(250, 246, 242, 0.5) 15%, rgba(250, 246, 242, 0) 35%)",
              }}
            />
            {/* Subtle bottom fade to seamlessly transition into cards section */}
            <div
              className="absolute inset-x-0 bottom-0 h-10 pointer-events-none"
              style={{
                background:
                  "linear-gradient(to top, #FAF6F2 0%, rgba(250, 246, 242, 0) 100%)",
              }}
            />
          </div>
        </div>

        {/* Hero Content (Aligned with card grid below) */}
        <div className="relative z-10 max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-14 pt-8 sm:pt-10 pb-8 sm:pb-10">
          <div className="w-full lg:max-w-[580px] flex flex-col">
            {/* Kicker */}
            <span className="text-[11px] font-bold tracking-[0.22em] uppercase text-[#1A3828] mb-2.5">
              DEIN SCHUH. DEIN STIL.
            </span>

            {/* Main Editorial Serif Heading */}
            <h1 className="text-[36px] sm:text-[46px] lg:text-[50px] font-serif-luxury font-medium text-[#141414] leading-[1.12] tracking-tight mb-3">
              Gestalte deinen Maßschuh.
            </h1>

            {/* Subheading */}
            <p className="text-[14px] sm:text-[15px] text-[#6A6A6A] leading-relaxed mb-6 font-normal">
              Wähle dein Modell und passe es Schritt für Schritt an.
            </p>

            {/* Step Indicator */}
            <div className="flex items-center gap-4 mb-7">
              <span className="text-[10.5px] font-bold tracking-[0.16em] uppercase text-[#1A1A1A]">
                01 / 03 MODELL WÄHLEN
              </span>
              <div className="flex items-center gap-2">
                <span className="w-[38px] h-[3.5px] bg-[#1A3828] rounded-full inline-block" />
                <span className="w-[38px] h-[3.5px] bg-[#E2DCD3] rounded-full inline-block" />
                <span className="w-[38px] h-[3.5px] bg-[#E2DCD3] rounded-full inline-block" />
              </div>
            </div>

            {/* Filter Pills */}
            <div className="flex items-center gap-2.5 flex-wrap">
              {categories.map((cat) => {
                const isActive = activeCategory === cat;
                return (
                  <button
                    key={cat}
                    onClick={() => setActiveCategory(cat)}
                    className={`px-4 py-1.5 rounded-full text-[12px] font-medium tracking-wide transition-all cursor-pointer ${
                      isActive
                        ? "bg-[#1A3828] text-white border border-[#1A3828] shadow-xs"
                        : "bg-white/80 text-[#4A4A4A] border border-[#E4DDD3] hover:border-[#1A3828] hover:text-[#1A1A1A]"
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Mobile-only craft banner fallback */}
          <div className="block lg:hidden mt-8 w-full h-[180px] sm:h-[210px] relative rounded-xl overflow-hidden shadow-xs">
            <img
              src="/images/craft-banner.jpg"
              alt="Handcrafted leather footwear atelier crafting table"
              className="w-full h-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#FAF6F2] via-transparent to-transparent opacity-40" />
          </div>
        </div>
      </section>

      {/* =========================================================================
          PRODUCT LIST GRID
         ========================================================================= */}
      <main className="flex-1 max-w-[1360px] w-full mx-auto px-6 sm:px-10 lg:px-14 pb-16 pt-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
          {filteredShoes.map((shoe) => (
            <div
              key={shoe.id}
              className="bg-white rounded-2xl border border-[#EDE8E1] p-5 flex flex-col justify-between shadow-[0_2px_12px_rgba(0,0,0,0.02)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.06)] transition-all duration-300 group"
            >
              {/* Product Image Area (Clickable to 3D Customizer) */}
              <Link
                href={`/customize/${shoe.shoeConfigId || shoe.id}`}
                onClick={() => onCustomizeDirectly?.(shoe.shoeConfigId || shoe.id)}
                className="w-full h-[155px] flex items-center justify-center p-3 relative cursor-pointer"
              >
                <img
                  src={shoe.thumbnail}
                  alt={shoe.name}
                  className="max-h-[135px] w-auto object-contain mix-blend-multiply group-hover:scale-105 transition-transform duration-500"
                  loading="lazy"
                />
              </Link>

              {/* Product Info & CTA */}
              <div className="pt-2 flex flex-col">
                {/* Shoe Name */}
                <div className="mb-3.5 px-0.5">
                  <h3 className="text-[13px] font-bold tracking-[0.1em] text-[#1A1A1A] uppercase">
                    {shoe.name}
                  </h3>
                </div>

                {/* Primary Action Button - Direct to 3D Configurator */}
                <Link
                  href={`/customize/${shoe.shoeConfigId || shoe.id}`}
                  onClick={() => onCustomizeDirectly?.(shoe.shoeConfigId || shoe.id)}
                  title={`Configure ${shoe.name} in 3D`}
                  className="w-full h-[36px] bg-[#1A3828] hover:bg-[#12281D] active:scale-[0.99] text-white rounded-md flex items-center justify-between px-4 transition-all cursor-pointer group/btn shadow-xs"
                >
                  <span className="flex-1 text-center text-[10px] font-semibold tracking-[0.16em] uppercase">
                    MODELL WÄHLEN
                  </span>
                  <ArrowRight
                    size={14}
                    strokeWidth={2}
                    className="group-hover/btn:translate-x-0.5 transition-transform shrink-0"
                  />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
