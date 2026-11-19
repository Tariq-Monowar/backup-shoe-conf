"use client";

import React, { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, ContactShadows, Html } from "@react-three/drei";
import { ShoeCatalogItem } from "@/data/customizerConfig";
import DynamicShoeModel from "./DynamicShoeModel";

interface CustomizerCanvasProps {
  shoeConfig: ShoeCatalogItem;
  customizerState: Record<string, { materialId: string; colorHex: string }>;
  activePartId: string;
  onSelectPart: (partId: string) => void;
}

function CanvasLoader() {
  return (
    <Html center>
      <div className="flex flex-col items-center justify-center gap-2.5 select-none pointer-events-none">
        <div className="w-5 h-5 border-2 border-[#DCDCDC] border-t-[#2B2B2B] animate-spin" />
        <span className="text-[11px] uppercase tracking-[0.18em] text-[#666666] font-medium whitespace-nowrap">
          loading..
        </span>
      </div>
    </Html>
  );
}

export default function CustomizerCanvas({
  shoeConfig,
  customizerState,
  activePartId,
  onSelectPart,
}: CustomizerCanvasProps) {
  return (
    <div className="w-full h-full relative select-none bg-[#F3F3F3]">
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [2.2, 0.85, 2.6], fov: 34 }}
        className="w-full h-full"
      >
        {/* Studio Lighting */}
        <ambientLight intensity={0.75} />
        <directionalLight
          position={[5, 8, 5]}
          intensity={1.2}
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
          shadow-bias={-0.0001}
        />
        <directionalLight position={[-5, 4, -4]} intensity={0.5} />
        <directionalLight position={[0, -2, 2]} intensity={0.3} />

        {/* Soft Contact Ground Shadow directly under the shoe floor */}
        <ContactShadows
          position={[0, -0.72, 0]}
          opacity={0.5}
          scale={5.5}
          blur={2.0}
          far={2}
        />

        {/* Dynamic 3D Shoe Model */}
        <Suspense fallback={<CanvasLoader />}>
          <DynamicShoeModel
            shoeConfig={shoeConfig}
            customizerState={customizerState}
            activePartId={activePartId}
            onSelectPart={onSelectPart}
          />
        </Suspense>

        {/* Orbit Controls centered on the optical center of the shoe */}
        <OrbitControls
          target={[0, -0.05, 0]}
          enablePan={false}
          minDistance={1.6}
          maxDistance={5}
          maxPolarAngle={Math.PI / 2 - 0.05}
          enableDamping
          dampingFactor={0.05}
        />
      </Canvas>
    </div>
  );
}
