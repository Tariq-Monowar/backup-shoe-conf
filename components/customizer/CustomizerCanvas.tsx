"use client";

import React, { Suspense, useLayoutEffect, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, ContactShadows, Environment, Lightformer, useProgress } from "@react-three/drei";
import { EffectComposer, N8AO, ToneMapping } from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";
import type { CustomizerPartState, ShoeCatalogItem } from "@/data/customizerConfig";
import DynamicShoeModel from "./DynamicShoeModel";
import { STAGE } from "./stage";

interface CustomizerCanvasProps {
  shoeConfig: ShoeCatalogItem;
  customizerState: Record<string, CustomizerPartState>;
  activePartId: string;
  onSelectPart: (partId: string) => void;
}

export default function CustomizerCanvas({
  shoeConfig,
  customizerState,
  activePartId,
  onSelectPart,
}: CustomizerCanvasProps) {
  return (
    <div className="w-full h-full relative select-none" style={{ background: STAGE.background }}>
      <Canvas
        shadows="percentage"
        dpr={[1, 2]}
        camera={STAGE.camera}
        // Anti-aliasing and tone mapping happen in the post-processing chain.
        gl={{ antialias: false }}
        className="w-full h-full"
      >
        {/* Opaque, page-coloured background: see preToneMappedGrey. */}
        <color attach="background" args={[preToneMappedGrey(STAGE.background)]} />
        <StudioLighting />
        <GroundShadow />

        <Suspense fallback={null}>
          <DynamicShoeModel
            shoeConfig={shoeConfig}
            customizerState={customizerState}
            activePartId={activePartId}
            onSelectPart={onSelectPart}
          />
        </Suspense>

        <PostEffects />
        <OrbitControls
          target={[0, STAGE.shoeCenterY, 0]}
          enablePan={false}
          minDistance={1.6}
          maxDistance={5}
          maxPolarAngle={Math.PI / 2 - 0.05}
          enableDamping
          dampingFactor={0.05}
        />
      </Canvas>
      <LoadingOverlay />
    </div>
  );
}

/**
 * Product-photography studio, generated locally (no HDR download).
 *
 * The environment (image-based light) is what lets sheen, roughness and grain
 * read as leather instead of plastic: a large overhead softbox, strips on the
 * left, right, back and front, a narrow kicker and a faint floor bounce, all
 * against dark walls so metallic leathers get real highlights and
 * reflections. Calibrated so a lit panel renders within ~10 % of its swatch
 * colour. The key light adds a direction for the grain to catch and the
 * shadows laces, overlays and the collar cast onto the upper.
 */
function StudioLighting() {
  const e = STAGE.shadowExtent;
  return (
    <>
      <Environment resolution={512} frames={1}>
        {/* Dark studio walls: metals (gold / silver nappa) need contrast to reflect. */}
        <color attach="background" args={["#2e2e2e"]} />
        <Lightformer form="rect" intensity={4} position={[0, 6, 0]} scale={[10, 10, 1]} />
        <Lightformer form="rect" intensity={3} position={[-6, 1.5, 3]} scale={[3, 8, 1]} />
        <Lightformer form="rect" intensity={2.2} position={[6, 1, 2]} scale={[3, 8, 1]} />
        <Lightformer form="rect" intensity={1.6} position={[0, 2, -7]} scale={[12, 3, 1]} />
        <Lightformer form="rect" intensity={2.5} position={[3, 3, 6]} scale={[6, 1.2, 1]} />
        <Lightformer form="rect" intensity={1.5} position={[-4, 4, -4]} scale={[1, 6, 1]} />
        <Lightformer form="rect" intensity={0.5} position={[0, -4, 0]} scale={[10, 10, 1]} />
      </Environment>

      <directionalLight
        position={[4, 7, 4]}
        intensity={1.6}
        castShadow
        shadow-mapSize={[4096, 4096]}
        shadow-bias={-0.0001}
        shadow-normalBias={0.008}
        shadow-radius={3}
        shadow-camera-left={-e}
        shadow-camera-right={e}
        shadow-camera-top={e}
        shadow-camera-bottom={-e}
        shadow-camera-near={2}
        shadow-camera-far={16}
      />
    </>
  );
}

/**
 * Soft contact shadow under the shoe.
 *
 * Two guards keep its plane from ever showing as a grey board:
 *  - the renderer's clear alpha is reset to 0 right before the shadow is
 *    drawn each frame, so its texture starts fully transparent;
 *  - the plane fades to fully transparent towards its edges, so even a
 *    driver that draws it slightly tinted shows no edge, only a soft shadow.
 */
function GroundShadow() {
  const ref = useRef<THREE.Group>(null);

  // Runs before ContactShadows' own frame callback (lower priority first).
  useFrame(({ gl }) => gl.setClearAlpha(0), -1);

  useLayoutEffect(() => {
    ref.current?.traverse((child) => {
      const material = (child as THREE.Mesh).material as THREE.MeshBasicMaterial | undefined;
      if (!(child as THREE.Mesh).isMesh || !material?.map) return;
      material.onBeforeCompile = (shader) => {
        shader.fragmentShader = shader.fragmentShader.replace(
          "#include <alphamap_fragment>",
          "#include <alphamap_fragment>\ndiffuseColor.a *= 1.0 - smoothstep( 0.3, 0.5, length( vMapUv - 0.5 ) );"
        );
      };
      material.customProgramCacheKey = () => "ground-shadow-fade";
      material.needsUpdate = true;
    });
  }, []);

  return (
    <ContactShadows ref={ref} position={[0, STAGE.floorY, 0]} opacity={0.55} scale={5.5} blur={2.2} far={2} resolution={1024} />
  );
}

/**
 * Ambient occlusion: the soft darkening under laces, in seams and creases
 * that makes a product photo read as solid. Tone mapping must run after it,
 * so it lives here rather than on the renderer.
 */
function PostEffects() {
  return (
    <EffectComposer multisampling={4}>
      <N8AO aoRadius={0.05} distanceFalloff={0.4} intensity={2.2} quality="high" />
      <ToneMapping mode={ToneMappingMode.NEUTRAL} />
    </EffectComposer>
  );
}

/**
 * Plain DOM overlay driven by three's loading manager. Kept outside <Canvas>:
 * a drei <Html> inside a Suspense fallback mounts its own React root and
 * crashes on unmount under React 19 ("removeChild ... not a child").
 */
function LoadingOverlay() {
  const { active } = useProgress();
  if (!active) return null;
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-2.5 select-none pointer-events-none">
      <div className="w-5 h-5 border-2 border-[#DCDCDC] border-t-[#2B2B2B] animate-spin" />
      <span className="text-[11px] uppercase tracking-[0.18em] text-[#666666] font-medium whitespace-nowrap">
        loading..
      </span>
    </div>
  );
}

/**
 * The background colour to render so that, after Khronos PBR Neutral tone
 * mapping, it comes out exactly as `hex` (neutral greys only).
 *
 * Why the canvas is opaque at all: with a transparent canvas the composer
 * drops the alpha of the contact-shadow plane and draws it as a grey board.
 * Rendering the page colour inside the scene avoids that; this inverse keeps
 * it pixel-identical to the page around the canvas.
 */
function preToneMappedGrey(hex: string): THREE.Color {
  const target = new THREE.Color(hex).r; // linear working space
  const START = 0.76; // Neutral starts compressing highlights here (0.8 - 0.04)
  const D = 1 - START;
  const peak = target <= START ? target : START - D + (D * D) / (1 - target);
  const input = peak + 0.04; // Neutral subtracts 0.04 from inputs >= 0.08
  return new THREE.Color().setRGB(input, input, input);
}
