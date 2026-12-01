"use client";

import React, { Suspense, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { OrbitControls, ContactShadows } from "@react-three/drei";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { ShoeCatalogItem } from "@/data/customizerConfig";
import DynamicShoeModel from "./DynamicShoeModel";

interface CustomizerCanvasProps {
  shoeConfig: ShoeCatalogItem;
  customizerState: Record<string, { materialId: string; colorHex: string }>;
  activePartId: string;
  onSelectPart: (partId: string) => void;
  cameraPreset?: string;
  autoRotate?: boolean;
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

function CameraRig({
  preset,
  autoRotate,
  initialPosition,
}: {
  preset?: string;
  autoRotate?: boolean;
  initialPosition?: [number, number, number];
}) {
  const { camera } = useThree();
  const controlsRef = useRef<any>(null);

  useEffect(() => {
    if (!controlsRef.current) return;
    const controls = controlsRef.current;
    if (preset === "side") {
      camera.position.set(2.7, 0.15, 0.0);
      controls.target.set(0, 0.08, 0);
    } else if (preset === "front") {
      camera.position.set(1.9, 0.7, 2.3);
      controls.target.set(0, 0.08, 0);
    } else if (preset === "top") {
      camera.position.set(0.01, 3.2, 0.2);
      controls.target.set(0, 0.08, 0);
    } else if (preset === "heel") {
      camera.position.set(-2.6, 0.35, -0.9);
      controls.target.set(0, 0.08, 0);
    } else {
      const pos = initialPosition || [2.2, 0.95, 2.7];
      camera.position.set(pos[0], pos[1], pos[2]);
      controls.target.set(0, 0.08, 0);
    }
    controls.update();
  }, [preset, initialPosition, camera]);

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      target={[0, 0.08, 0]}
      enablePan={false}
      minDistance={1.6}
      maxDistance={5.2}
      maxPolarAngle={Math.PI / 2 - 0.05}
      enableDamping
      dampingFactor={0.06}
      autoRotate={autoRotate}
      autoRotateSpeed={1.8}
    />
  );
}

// Suspense fallback inside the canvas: only reports that the model is still loading.
// The label itself is plain DOM, because drei's <Html> throws when a fallback unmounts (React 19).
function LoadingSignal({ onChange }: { onChange: (loading: boolean) => void }) {
  useLayoutEffect(() => {
    onChange(true);
    return () => onChange(false);
  }, [onChange]);
  return null;
}

function CanvasLoader() {
  return (
    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
      <div className="flex flex-col items-center justify-center gap-2.5 select-none pointer-events-none">
        <div className="w-5 h-5 border-2 border-[#DCDCDC] border-t-[#1B362D] rounded-full animate-spin" />
        <span className="text-[11px] uppercase tracking-[0.18em] text-[#666666] font-medium whitespace-nowrap">
          Studio wird geladen...
        </span>
      </div>
    </div>
  );
}

export default function CustomizerCanvas({
  shoeConfig,
  customizerState,
  activePartId,
  onSelectPart,
  cameraPreset = "default",
  autoRotate = false,
}: CustomizerCanvasProps) {
  const [isLoading, setIsLoading] = useState(false);

  return (
    <div
      className="w-full h-full relative select-none"
      style={{
        background:
          "radial-gradient(circle at 50% 42%, #F9F8F4 0%, #F5F3ED 55%, #EFEDE8 100%)",
      }}
    >
      <Canvas
        shadows
        dpr={[1, 2]}
        gl={{
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.0,
        }}
        camera={{ position: [2.2, 0.95, 2.7], fov: 33 }}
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
          opacity={0.52}
          scale={6.0}
          blur={2.2}
          far={2.5}
          color="#181512"
        />

        {/* Dynamic 3D Shoe Model */}
        <Suspense fallback={<LoadingSignal onChange={setIsLoading} />}>
          <DynamicShoeModel
            shoeConfig={shoeConfig}
            customizerState={customizerState}
            activePartId={activePartId}
            onSelectPart={onSelectPart}
          />
        </Suspense>

        {/* Orbit Controls with Camera Rig Presets & Smooth Damping */}
        <CameraRig
          preset={cameraPreset}
          autoRotate={autoRotate}
          initialPosition={shoeConfig.initialCameraPosition}
        />
      </Canvas>
      {isLoading && <CanvasLoader />}
    </div>
  );
}
