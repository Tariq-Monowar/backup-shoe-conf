"use client";

import React, { Suspense, useEffect } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { OrbitControls, ContactShadows, Html } from "@react-three/drei";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { ShoeCatalogItem } from "@/data/customizerConfig";
import DynamicShoeModel from "./DynamicShoeModel";

interface CustomizerCanvasProps {
  shoeConfig: ShoeCatalogItem;
  customizerState: Record<string, { materialId: string; colorHex: string }>;
  activePartId: string;
  onSelectPart: (partId: string) => void;
}

function StudioEnvironment() {
  const { gl, scene } = useThree();
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    pmrem.compileEquirectangularShader();
    const room = new RoomEnvironment();
    const envMap = pmrem.fromScene(room, 0.04).texture;
    scene.environment = envMap;
    scene.environmentIntensity = 0.30;

    return () => {
      scene.environment = null;
      envMap.dispose();
      pmrem.dispose();
      room.dispose();
    };
  }, [gl, scene]);

  return null;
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
        gl={{
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.0,
        }}
        camera={{ position: [2.2, 0.85, 2.6], fov: 34 }}
        className="w-full h-full"
      >
        {/* Physical Studio Environment for natural PBR reflections */}
        <StudioEnvironment />

        {/* Studio Lighting - Balanced key and fill for deep rich leather tones */}
        <ambientLight intensity={0.35} />
        <directionalLight
          position={[5, 7, 5]}
          intensity={0.95}
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
          shadow-bias={-0.0001}
        />
        <directionalLight position={[-4, 3, -3]} intensity={0.25} />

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
          makeDefault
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
