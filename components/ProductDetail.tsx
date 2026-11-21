"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Heart,
  User,
  ShoppingBag,
  Check,
  ArrowLeft,
  Sparkles,
} from "lucide-react";
import { productData, SizeRegion, ProductData } from "@/data/product";
import { getShoeConfigById } from "@/data/customizerConfig";
import CustomizerView from "./customizer/CustomizerView";

interface ProductDetailProps {
  product?: ProductData;
  onBackToCatalog?: () => void;
  initialOpenCustomizer?: boolean;
}

export default function ProductDetail({
  product = productData,
  onBackToCatalog,
  initialOpenCustomizer = false,
}: ProductDetailProps) {
  const activeProduct = product;

  // Media state: defaults to index 0 (the primary product photo)
  const [activeMediaIndex, setActiveMediaIndex] = useState(0);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);

  // Sizing & Region state
  const [selectedRegion, setSelectedRegion] = useState<SizeRegion>(
    activeProduct.defaultRegion
  );
  const [selectedSize, setSelectedSize] = useState<string>(
    activeProduct.defaultSize
  );

  // Accordion open/close state
  const [descriptionOpen, setDescriptionOpen] = useState(false);
  const [specificationsOpen, setSpecificationsOpen] = useState(false);

  // Wishlist toggle state
  const [isWishlisted, setIsWishlisted] = useState(false);

  // Quantity dropdown state (default 1)
  const [quantity, setQuantity] = useState(1);
  const [isQtyOpen, setIsQtyOpen] = useState(false);

  // Bag counter & feedback
  const [bagCount, setBagCount] = useState(0);
  const [addedAnimation, setAddedAnimation] = useState(false);

  // 3D Customizer modal
  const [isCustomizerOpen, setIsCustomizerOpen] = useState(initialOpenCustomizer);

  // Media navigation handlers
  const handlePrevMedia = () => {
    setActiveMediaIndex((prev) =>
      prev === 0 ? activeProduct.media.length - 1 : prev - 1
    );
    setIsVideoPlaying(false);
  };

  const handleNextMedia = () => {
    setActiveMediaIndex((prev) =>
      prev === activeProduct.media.length - 1 ? 0 : prev + 1
    );
    setIsVideoPlaying(false);
  };

  const handleThumbnailClick = (index: number) => {
    setActiveMediaIndex(index);
    if (index !== 3) {
      setIsVideoPlaying(false);
    }
  };

  // Region switcher handler
  const handleRegionChange = (region: SizeRegion) => {
    setSelectedRegion(region);
    const sizes = activeProduct.sizeRegions[region];
    const currentIndex = activeProduct.sizeRegions[selectedRegion].indexOf(selectedSize);
    if (currentIndex !== -1 && sizes[currentIndex]) {
      setSelectedSize(sizes[currentIndex]);
    } else {
      setSelectedSize(sizes[3] || sizes[0]);
    }
  };

  // Add to Bag handler
  const handleAddToBag = () => {
    setBagCount((prev) => prev + quantity);
    setAddedAnimation(true);
    setTimeout(() => {
      setAddedAnimation(false);
    }, 1600);
  };

  const currentMedia = activeProduct.media[activeMediaIndex] || activeProduct.media[0];
  const currentSizes = activeProduct.sizeRegions[selectedRegion];

  // Specific 3D model config for this shoe
  const currentShoeConfig = getShoeConfigById(activeProduct.shoeConfigId);

  return (
    <main className="w-full min-h-screen flex flex-col lg:flex-row m-0 p-0 overflow-x-hidden font-sans select-none bg-white">
      {/* =========================================================================
          LEFT COLUMN (60% width, Solid light cool-gray #EFEFEF)
         ========================================================================= */}
      <section className="w-full lg:w-[60%] bg-[#EFEFEF] flex flex-col justify-between p-6 sm:p-8 lg:p-12 lg:h-screen lg:overflow-y-auto">
        {/* Navigation & Back Row */}
        <div className="w-full flex items-center justify-between">
          {onBackToCatalog ? (
            <button
              onClick={onBackToCatalog}
              className="flex items-center gap-2 text-[10px] font-semibold tracking-[0.18em] uppercase text-[#555555] hover:text-[#111111] transition-colors cursor-pointer py-1 group"
            >
              <ArrowLeft size={14} className="group-hover:-translate-x-1 transition-transform" />
              <span>ALL SHOES</span>
            </button>
          ) : (
            <Link
              href="/"
              className="flex items-center gap-2 text-[10px] font-semibold tracking-[0.18em] uppercase text-[#555555] hover:text-[#111111] transition-colors cursor-pointer py-1 group"
            >
              <ArrowLeft size={14} className="group-hover:-translate-x-1 transition-transform" />
              <span>ALL SHOES</span>
            </Link>
          )}

          <div className="flex items-center gap-2">
            <span className="text-[9px] font-semibold tracking-[0.14em] uppercase text-[#777777] bg-white/70 px-2.5 py-1 border border-[#D8D8D8]">
              {activeProduct.name} EDITION
            </span>
          </div>
        </div>

        {/* Product Title Block */}
        <div className="w-full mt-4 sm:mt-6">
          <div className="flex items-start justify-between">
            <div>
              <div className="text-[10px] font-medium tracking-[0.16em] uppercase text-[#8E8E8E] mb-1">
                {activeProduct.subtitle}
              </div>
              <h1 className="text-[34px] sm:text-[38px] font-normal tracking-tight text-[#2B2B2B] uppercase leading-none">
                {activeProduct.name}
              </h1>
              <div className="text-[14px] font-normal text-[#2B2B2B] mt-2">
                {activeProduct.formattedPrice}
              </div>
            </div>

            <button
              onClick={() => setIsWishlisted(!isWishlisted)}
              aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
              className="mt-3.5 mr-1 text-[#2B2B2B] hover:opacity-60 transition-opacity cursor-pointer p-1"
            >
              <Heart
                size={18}
                strokeWidth={1.25}
                className={
                  isWishlisted
                    ? "fill-[#2B2B2B] text-[#2B2B2B]"
                    : "text-[#2B2B2B] fill-none"
                }
              />
            </button>
          </div>
        </div>

        {/* Center Media Stage */}
        <div className="w-full flex-1 flex flex-col justify-center my-4 lg:my-6">
          <div className="relative w-full flex items-center justify-between">
            <button
              onClick={handlePrevMedia}
              aria-label="Previous image"
              className="w-10 h-10 flex items-center justify-center text-[#2B2B2B] hover:opacity-40 transition-opacity cursor-pointer shrink-0 z-10"
            >
              <ChevronLeft size={28} strokeWidth={1} />
            </button>

            {/* Media Frame showing the actual shoe photo */}
            <div className="relative w-full max-w-[560px] mx-2 sm:mx-6 aspect-[16/9] bg-[#E8E8E8] overflow-hidden flex items-center justify-center select-none shadow-none rounded-none">
              <img
                src={currentMedia?.src || activeProduct.thumbnail}
                alt={currentMedia?.alt || activeProduct.name}
                className={`w-full h-full object-contain p-2 select-none transition-all duration-300 ${
                  currentMedia?.type === "video" && !isVideoPlaying
                    ? "filter blur-[1px] scale-[1.01]"
                    : ""
                }`}
              />

              {currentMedia?.type === "video" && (
                <button
                  onClick={() => setIsVideoPlaying(!isVideoPlaying)}
                  aria-label={isVideoPlaying ? "Pause video preview" : "Play video preview"}
                  className="absolute inset-0 flex items-center justify-center cursor-pointer group bg-black/10 hover:bg-black/20 transition-colors"
                >
                  <div className="w-[48px] h-[48px] flex items-center justify-center">
                    <svg
                      viewBox="0 0 48 48"
                      className="w-[48px] h-[48px] text-white stroke-current fill-none transition-transform duration-200 group-hover:scale-110"
                      strokeWidth="1.25"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <polygon points="18,12 36,24 18,36" fill="none" />
                    </svg>
                  </div>
                </button>
              )}
            </div>

            <button
              onClick={handleNextMedia}
              aria-label="Next image"
              className="w-10 h-10 flex items-center justify-center text-[#2B2B2B] hover:opacity-40 transition-opacity cursor-pointer shrink-0 z-10"
            >
              <ChevronRight size={28} strokeWidth={1} />
            </button>
          </div>
        </div>

        {/* Bottom Thumbnail Strip */}
        <div className="w-full flex items-center justify-center gap-[12px] pb-1">
          {activeProduct.media.map((item, idx) => {
            const isActive = activeMediaIndex === idx;
            return (
              <button
                key={item.id}
                onClick={() => handleThumbnailClick(idx)}
                aria-label={`Select ${item.thumbnailLabel}`}
                className={`w-[64px] h-[64px] relative bg-[#E5E5E5] flex items-center justify-center overflow-hidden cursor-pointer rounded-none transition-all ${
                  isActive
                    ? "border-2 border-[#2B2B2B]"
                    : "border border-[#D8D8D8] hover:border-[#8E8E8E]"
                }`}
              >
                <img
                  src={item.src}
                  alt={item.thumbnailLabel}
                  className="w-full h-full object-contain p-1"
                />

                {item.type === "video" && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/25">
                    <svg
                      viewBox="0 0 24 24"
                      className="w-[18px] h-[18px] text-white stroke-current fill-none"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <polygon points="8,5 19,12 8,19" fill="none" />
                    </svg>
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* =========================================================================
          RIGHT COLUMN (40% width, Solid pure white #FFFFFF)
         ========================================================================= */}
      <section className="w-full lg:w-[40%] bg-[#FFFFFF] flex flex-col justify-between p-6 sm:p-8 lg:p-12 min-h-screen lg:h-screen lg:overflow-y-auto">
        <div className="w-full flex items-center justify-end gap-[24px] h-[40px]">
          <button
            aria-label="User profile"
            className="text-[#2B2B2B] hover:opacity-60 transition-opacity cursor-pointer p-0.5"
          >
            <User size={20} strokeWidth={1.25} />
          </button>

          <button
            aria-label="Shopping cart"
            className="text-[#2B2B2B] hover:opacity-60 transition-opacity cursor-pointer p-0.5 relative"
          >
            <ShoppingBag size={20} strokeWidth={1.25} />
            {bagCount > 0 && (
              <span className="absolute -top-1 -right-1 w-[14px] h-[14px] bg-[#2B2B2B] text-white text-[9px] flex items-center justify-center rounded-full font-medium">
                {bagCount}
              </span>
            )}
          </button>
        </div>

        {/* Middle Configuration Stack */}
        <div className="w-full my-auto py-6 flex flex-col justify-center">
          {/* Region Tabs */}
          <div className="w-full flex items-center justify-start gap-[16px] border-b border-[#D8D8D8] pb-1">
            {(["EU", "UK", "US", "JPN"] as SizeRegion[]).map((region) => {
              const isActive = selectedRegion === region;
              return (
                <button
                  key={region}
                  onClick={() => handleRegionChange(region)}
                  className={`text-[12px] font-normal tracking-[0.14em] uppercase py-1 cursor-pointer transition-colors relative ${
                    isActive
                      ? "text-[#2B2B2B] font-medium"
                      : "text-[#8E8E8E] hover:text-[#2B2B2B]"
                  }`}
                >
                  {region}
                  {isActive && (
                    <span className="absolute bottom-[-5px] left-0 w-full h-[2px] bg-[#2B2B2B]" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Size Section */}
          <div className="w-full my-6">
            <div className="flex items-center justify-between text-[11px] font-normal tracking-[0.14em] uppercase text-[#2B2B2B]">
              <span>SELECT SIZE</span>
              <span className="text-[#8E8E8E] underline cursor-pointer hover:text-[#2B2B2B] transition-colors">
                FIND YOUR SIZE
              </span>
            </div>

            <div className="grid grid-cols-6 gap-[8px] mt-4 w-full lg:w-1/2">
              {currentSizes.map((size) => {
                const isSelected = selectedSize === size;
                return (
                  <button
                    key={size}
                    onClick={() => setSelectedSize(size)}
                    className={`h-[40px] flex items-center justify-center text-[12px] font-normal transition-colors cursor-pointer rounded-none ${
                      isSelected
                        ? "bg-[#2B2B2B] text-[#FFFFFF] border border-[#2B2B2B]"
                        : "bg-white text-[#2B2B2B] border border-[#D8D8D8] hover:border-[#8E8E8E]"
                    }`}
                  >
                    {size}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Primary Customizer Button (Direct URL navigation to /customize/[id]) */}
          <Link
            href={`/customize/${activeProduct.id}`}
            className="w-full h-[46px] bg-[#2B2B2B] text-[#FFFFFF] text-[11px] font-medium tracking-[0.2em] uppercase flex items-center justify-center gap-2 cursor-pointer hover:bg-[#111111] transition-all rounded-none mt-2 shadow-sm group"
          >
            <Sparkles size={14} className="text-[#E0A96D] group-hover:scale-110 transition-transform" />
            <span>CUSTOMIZE THIS {activeProduct.name} IN 3D</span>
          </Link>

          {/* Accordion Rows */}
          <div className="w-full pt-4">
            <div className="border-b border-[#D8D8D8]">
              <button
                onClick={() => setDescriptionOpen(!descriptionOpen)}
                className="w-full py-[16px] flex items-center justify-between text-left cursor-pointer group"
              >
                <span className="text-[11px] font-medium tracking-[0.14em] uppercase text-[#2B2B2B] group-hover:opacity-75 transition-opacity">
                  DESCRIPTION
                </span>
                <ChevronDown
                  size={14}
                  strokeWidth={1.25}
                  className={`text-[#2B2B2B] transition-transform duration-200 ${
                    descriptionOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {descriptionOpen && (
                <div className="pb-4 pt-1 text-[12px] text-[#555555] leading-relaxed space-y-2">
                  {activeProduct.description.map((paragraph, index) => (
                    <p key={index}>{paragraph}</p>
                  ))}
                </div>
              )}
            </div>

            <div className="border-b border-[#D8D8D8]">
              <button
                onClick={() => setSpecificationsOpen(!specificationsOpen)}
                className="w-full py-[16px] flex items-center justify-between text-left cursor-pointer group"
              >
                <span className="text-[11px] font-medium tracking-[0.14em] uppercase text-[#2B2B2B] group-hover:opacity-75 transition-opacity">
                  SPECIFICATION
                </span>
                <ChevronDown
                  size={14}
                  strokeWidth={1.25}
                  className={`text-[#2B2B2B] transition-transform duration-200 ${
                    specificationsOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {specificationsOpen && (
                <div className="pb-4 pt-1 text-[11.5px] text-[#555555] space-y-2">
                  {activeProduct.specifications.map((spec, index) => (
                    <div
                      key={index}
                      className="flex items-start justify-between py-1 border-b border-[#F0F0F0] last:border-none"
                    >
                      <span className="font-medium text-[#2B2B2B]">{spec.label}</span>
                      <span className="text-right text-[#666666]">{spec.value}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Bottom CTA Block */}
        <div className="w-full pt-4">
          <div className="w-full flex items-center justify-between gap-[3%]">
            <div className="relative w-[22%]">
              <button
                onClick={() => setIsQtyOpen(!isQtyOpen)}
                className="w-full h-[44px] border border-[#D8D8D8] bg-white px-3 flex items-center justify-between cursor-pointer rounded-none hover:border-[#8E8E8E] transition-colors"
                aria-label="Select Quantity"
              >
                <span className="text-[12px] font-normal text-[#2B2B2B]">
                  {quantity}
                </span>
                <ChevronDown
                  size={14}
                  strokeWidth={1.25}
                  className={`text-[#2B2B2B] transition-transform duration-200 ${
                    isQtyOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {isQtyOpen && (
                <div className="absolute bottom-[46px] left-0 w-full bg-white border border-[#D8D8D8] shadow-sm z-20 rounded-none max-h-[160px] overflow-y-auto">
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((q) => (
                    <button
                      key={q}
                      onClick={() => {
                        setQuantity(q);
                        setIsQtyOpen(false);
                      }}
                      className={`w-full h-[32px] px-3 text-left text-[12px] flex items-center justify-between hover:bg-[#EFEFEF] transition-colors cursor-pointer ${
                        quantity === q
                          ? "bg-[#2B2B2B] text-white hover:bg-[#2B2B2B]"
                          : "text-[#2B2B2B]"
                      }`}
                    >
                      <span>{q}</span>
                      {quantity === q && <Check size={12} />}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              onClick={handleAddToBag}
              className={`w-[75%] h-[44px] text-[11px] font-normal tracking-[0.18em] uppercase flex items-center justify-center cursor-pointer transition-colors rounded-none ${
                addedAnimation
                  ? "bg-[#1E1E1E] text-white"
                  : "bg-[#2B2B2B] text-[#FFFFFF] hover:bg-[#1A1A1A]"
              }`}
            >
              {addedAnimation ? (
                <span className="flex items-center gap-2">
                  <Check size={14} strokeWidth={2} />
                  ADDED TO BAG ({selectedRegion} {selectedSize})
                </span>
              ) : (
                "ADD TO BAG"
              )}
            </button>
          </div>
        </div>
      </section>

      {/* 3D Customizer Full-screen 1:1 Implementation rendering this specific shoe's 3D model */}
      {isCustomizerOpen && (
        <CustomizerView
          shoeConfig={currentShoeConfig}
          onClose={() => setIsCustomizerOpen(false)}
        />
      )}
    </main>
  );
}
