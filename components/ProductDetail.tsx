"use client";

import React, { useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Heart,
  User,
  ShoppingBag,
  Check,
} from "lucide-react";
import { productData, SizeRegion } from "@/data/product";
import CustomizerView from "./customizer/CustomizerView";

export default function ProductDetail() {
  // Media state: index 3 is the video thumbnail (default active media as per specification)
  const [activeMediaIndex, setActiveMediaIndex] = useState(3);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);

  // Sizing & Region state: EU 37 is the default selected size
  const [selectedRegion, setSelectedRegion] = useState<SizeRegion>(
    productData.defaultRegion
  );
  const [selectedSize, setSelectedSize] = useState<string>(
    productData.defaultSize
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
  const [isCustomizerOpen, setIsCustomizerOpen] = useState(false);

  // Media navigation handlers
  const handlePrevMedia = () => {
    setActiveMediaIndex((prev) =>
      prev === 0 ? productData.media.length - 1 : prev - 1
    );
    setIsVideoPlaying(false);
  };

  const handleNextMedia = () => {
    setActiveMediaIndex((prev) =>
      prev === productData.media.length - 1 ? 0 : prev + 1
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
    const sizes = productData.sizeRegions[region];
    const currentIndex = productData.sizeRegions[selectedRegion].indexOf(selectedSize);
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

  const currentMedia = productData.media[activeMediaIndex];
  const currentSizes = productData.sizeRegions[selectedRegion];

  return (
    <main className="w-full min-h-screen flex flex-col lg:flex-row m-0 p-0 overflow-x-hidden font-sans select-none bg-white">
      {/* =========================================================================
          LEFT COLUMN (56% width, Solid light cool-gray #EFEFEF)
         ========================================================================= */}
      <section className="w-full lg:w-[60%] bg-[#EFEFEF] flex flex-col justify-between p-6 sm:p-8 lg:p-12 lg:h-screen lg:overflow-y-auto">

        {/* Product Title Block (Left-aligned, below navbar) */}
        <div className="w-full mt-6 sm:mt-8">
          <div className="flex items-start justify-between">
            <div>
              {/* Small uppercase muted label (10px, #8E8E8E) */}
              <div className="text-[10px] font-medium tracking-[0.16em] uppercase text-[#8E8E8E] mb-1.5">
                {productData.subtitle}
              </div>
              {/* Large uppercase title (36px, regular/medium weight, #2B2B2B) */}
              <h1 className="text-[36px] font-normal tracking-tight text-[#2B2B2B] uppercase leading-none">
                {productData.name}
              </h1>
              {/* Price below title (14px, #2B2B2B) */}
              <div className="text-[14px] font-normal text-[#2B2B2B] mt-2">
                {productData.formattedPrice}
              </div>
            </div>

            {/* Wishlist Icon: Thin outline heart icon (18px) aligned on right side of left column at same vertical level as KOLO */}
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
            {/* Left Thin Chevron (<) */}
            <button
              onClick={handlePrevMedia}
              aria-label="Previous image"
              className="w-10 h-10 flex items-center justify-center text-[#2B2B2B] hover:opacity-40 transition-opacity cursor-pointer shrink-0 z-10"
            >
              <ChevronLeft size={28} strokeWidth={1} />
            </button>

            {/* Centered rectangular media frame (16:9 aspect ratio) */}
            <div className="relative w-full max-w-[560px] mx-2 sm:mx-6 aspect-[16/9] bg-[#E8E8E8] overflow-hidden flex items-center justify-center select-none shadow-none rounded-none">
              {/* <img
                src={currentMedia.src}
                alt={currentMedia.alt}
                className={`w-full h-full object-cover select-none transition-all duration-300 ${
                  currentMedia.type === "video" && !isVideoPlaying
                    ? "filter blur-[1px] scale-[1.01]"
                    : ""
                }`}
              /> */}

              {/* Default active media shows blurred background with crisp white outline play triangle icon (48px) centered */}
              {currentMedia.type === "video" && (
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
                      {/* Equilateral centered play triangle outline */}
                      <polygon points="18,12 36,24 18,36" fill="none" />
                    </svg>
                  </div>
                </button>
              )}
            </div>

            {/* Right Thin Chevron (>) */}
            <button
              onClick={handleNextMedia}
              aria-label="Next image"
              className="w-10 h-10 flex items-center justify-center text-[#2B2B2B] hover:opacity-40 transition-opacity cursor-pointer shrink-0 z-10"
            >
              <ChevronRight size={28} strokeWidth={1} />
            </button>
          </div>
        </div>

        {/* Bottom Thumbnail Strip: Centered row of 4 square thumbnail boxes (64px x 64px, #E5E5E5 / #F8F8F8 background, 12px gap) */}
        <div className="w-full flex items-center justify-center gap-[12px] pb-1">
          {productData.media.map((item, idx) => {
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
                {/* <img
                  src={item.src}
                  alt={item.thumbnailLabel}
                  className="w-full h-full object-cover"
                /> */}

                {/* Box 4: Video thumbnail box with centered thin outline play triangle icon */}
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
          RIGHT COLUMN (44% width, Solid pure white #FFFFFF)
         ========================================================================= */}
      <section className="w-full lg:w-[40%] bg-[#FFFFFF] flex flex-col justify-between p-6 sm:p-8 lg:p-12 min-h-screen lg:h-screen lg:overflow-y-auto">
        {/* Top-Right Utility Icons: Right-aligned thin outline User Profile (20px) and Shopping Bag (20px) with 24px spacing */}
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
              <span className="absolute -top-1 -right-1.5 w-4 h-4 bg-[#2B2B2B] text-white text-[9px] font-bold flex items-center justify-center rounded-none leading-none">
                {bagCount}
              </span>
            )}
          </button>
        </div>

        {/* Middle Content Section */}
        <div className="w-full my-auto py-6 space-y-6">
          {/* Size Selector Section */}
          <div className="w-full">
            {/* Header Row (with 1px solid #D8D8D8 bottom border) */}
            <div className="flex items-center justify-between pb-2.5 border-b border-[#D8D8D8]">
              <div className="flex items-center gap-3">
                <span className="text-[11px] font-medium tracking-[0.14em] uppercase text-[#2B2B2B]">
                  SELECT SIZE
                </span>
                {/* Inline Region Tabs: EU (bold/active #2B2B2B) / UK / US / JPN (#A0A0A0, interactive switcher) */}
                <div className="flex items-center gap-1.5 text-[11px] tracking-[0.12em]">
                  {(["EU", "UK", "US", "JPN"] as SizeRegion[]).map(
                    (region, idx) => (
                      <React.Fragment key={region}>
                        {idx > 0 && <span className="text-[#A0A0A0]">/</span>}
                        <button
                          onClick={() => handleRegionChange(region)}
                          className={`cursor-pointer transition-colors ${
                            selectedRegion === region
                              ? "font-bold text-[#2B2B2B]"
                              : "font-normal text-[#A0A0A0] hover:text-[#2B2B2B]"
                          }`}
                        >
                          {region}
                        </button>
                      </React.Fragment>
                    )
                  )}
                </div>
              </div>

              {/* Far Right: Thin downward chevron (v) */}
              <div className="text-[#2B2B2B]">
                <ChevronDown size={14} strokeWidth={1.25} />
              </div>
            </div>

            {/* Size Grid (2 rows x 6 columns, 8px gap, sharp square 0px corners) */}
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

          {/* Primary Customizer Button */}
          {/* Full-width rectangular button (height: 44px, 0px radius, solid #2B2B2B fill, #FFFFFF uppercase 11px tracking-wider text) */}
          <button
            onClick={() => setIsCustomizerOpen(true)}
            className="w-full h-[44px] bg-[#2B2B2B] text-[#FFFFFF] text-[11px] font-normal tracking-[0.18em] uppercase flex items-center justify-center cursor-pointer hover:bg-[#1A1A1A] transition-colors rounded-none mt-2"
          >
            CUSTOMIZE YOUR SHOE
          </button>

          {/* Accordion Rows: Two full-width rows separated by 1px solid #D8D8D8 bottom borders (padding: 16px 0) */}
          <div className="w-full pt-1">
            {/* Row 1: DESCRIPTION */}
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
                  {productData.description.map((paragraph, index) => (
                    <p key={index}>{paragraph}</p>
                  ))}
                </div>
              )}
            </div>

            {/* Row 2: SPECIFICATION */}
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
                <div className="pb-4 pt-1 text-[12px] text-[#555555] leading-relaxed divide-y divide-[#EFEFEF]">
                  {productData.specifications.map((spec) => (
                    <div
                      key={spec.label}
                      className="py-1.5 flex justify-between items-baseline text-[11px]"
                    >
                      <span className="text-[#8E8E8E] uppercase tracking-wider">
                        {spec.label}
                      </span>
                      <span className="text-[#2B2B2B] font-medium text-right max-w-[65%]">
                        {spec.value}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Bottom Purchase Bar (Pinned near bottom of right column) */}
        <div className="w-full pt-4">
          <div className="w-full flex items-center justify-between gap-[3%]">
            {/* Left (22% width, height: 44px): Sharp rectangular quantity dropdown box */}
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

              {/* Quantity Options Dropdown */}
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

            {/* Right (75% width, height: 44px): Solid #2B2B2B rectangular button with #FFFFFF uppercase 11px text: ADD TO BAG */}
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

      {/* 3D Customizer Full-screen 1:1 Implementation */}
      {isCustomizerOpen && (
        <CustomizerView onClose={() => setIsCustomizerOpen(false)} />
      )}
    </main>
  );
}
