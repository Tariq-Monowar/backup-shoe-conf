"use client";

import React, { useEffect, useMemo, useState } from "react";
import type * as THREE from "three";
import type { ThreeEvent } from "@react-three/fiber";
import { useGLTF, Html } from "@react-three/drei";
import type { CustomizerPartState, ShoeCatalogItem, ShoePartConfig } from "@/data/customizerConfig";
import { partFieldAt, useSeamMap } from "./partSeams";
import { disposeShoeScene, forEachMesh, liningColorFor, logShoeMeshes, prepareShoeScene } from "./prepareShoeScene";
import { findPartForMesh } from "./shoeParts";
import { materialForSegment, meshData, setHighlight } from "./shoeMaterials";

/** How long a part flashes after it is selected. */
const HIGHLIGHT_MS = 250;

type Selections = Record<string, CustomizerPartState>;

interface DynamicShoeModelProps {
  shoeConfig: ShoeCatalogItem;
  customizerState: Selections;
  activePartId: string;
  onSelectPart: (partId: string) => void;
}

const selectionFor = (part: ShoePartConfig, selections: Selections): CustomizerPartState =>
  selections[part.id] ?? { materialId: part.defaultMaterialId, colorHex: part.defaultColorHex };

/**
 * The segment label under the pointer. On a smoothed part border both clipped
 * copies are hit at the same depth; take the one whose part covers that pixel.
 */
function segmentLabelAt(event: ThreeEvent<MouseEvent>): string {
  const nearest = event.intersections[0]?.distance ?? event.distance;
  const hit =
    event.intersections.find((h) => h.distance - nearest < 1e-4 && partFieldAt(h) >= 0) ??
    event.intersections[0] ??
    event;
  return meshData(hit.object).segments?.[hit.face?.materialIndex ?? 0] ?? hit.object.name;
}

function ShoeModel({
  shoeConfig,
  customizerState,
  highlightedPartId,
  onSelectPart,
}: {
  shoeConfig: ShoeCatalogItem;
  customizerState: Selections;
  highlightedPartId: string | null;
  onSelectPart: (partId: string) => void;
}) {
  const { scene } = useGLTF(shoeConfig.modelUrl);
  const seamMap = useSeamMap(shoeConfig.seamMapUrl);
  const shoeRoot = useMemo(() => prepareShoeScene(scene, seamMap), [scene, seamMap]);
  const [clickedLabel, setClickedLabel] = useState<string | null>(null);

  useEffect(() => () => disposeShoeScene(shoeRoot), [shoeRoot]);

  useEffect(() => {
    if (process.env.NODE_ENV !== "production") logShoeMeshes(shoeRoot, shoeConfig);
  }, [shoeRoot, shoeConfig]);

  // Show every segment with its part's current leather and colour.
  useEffect(() => {
    const { parts } = shoeConfig;
    const liningColor = liningColorFor(shoeRoot, shoeConfig);
    const clickedPartId = clickedLabel ? findPartForMesh(parts, clickedLabel)?.id : undefined;

    forEachMesh(shoeRoot, (mesh) => {
      const materials = meshData(mesh).segments.map((label, segment) => {
        const part = findPartForMesh(parts, label);
        const selection = part ? selectionFor(part, customizerState) : undefined;
        // The lining takes the clean lining colour, except behind the listed parts.
        const meshPartId = findPartForMesh(parts, meshData(mesh).segments[0])?.id;
        const recolorLining = !(meshPartId && shoeConfig.liningKeepParts?.includes(meshPartId));
        const material = materialForSegment(mesh, segment, part?.id, selection, shoeRoot, recolorLining ? liningColor : undefined);

        const highlighted =
          label === clickedLabel || (part !== undefined && (part.id === highlightedPartId || part.id === clickedPartId));
        setHighlight(material, highlighted);
        return material;
      });

      if (materials.some((m) => !m)) return; // mesh without a material: leave it as loaded
      mesh.material = materials.length === 1 ? materials[0]! : (materials as THREE.Material[]);
    });
  }, [shoeRoot, shoeConfig, customizerState, highlightedPartId, clickedLabel]);

  const handleClick = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    const label = segmentLabelAt(event);

    setClickedLabel(label);
    setTimeout(() => setClickedLabel((current) => (current === label ? null : current)), HIGHLIGHT_MS);

    const part = findPartForMesh(shoeConfig.parts, label);
    if (part) onSelectPart(part.id);
  };

  return <primitive object={shoeRoot} onClick={handleClick} />;
}

class ModelErrorBoundary extends React.Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: unknown) {
    console.warn("GLTF model failed to load:", error);
  }

  render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}

export default function DynamicShoeModel({
  shoeConfig,
  customizerState,
  activePartId,
  onSelectPart,
}: DynamicShoeModelProps) {
  // A part picked in the bottom dock flashes until its timer marks it expired.
  const [expiredHighlight, setExpiredHighlight] = useState<string | null>(null);
  const highlightedPartId = activePartId && activePartId !== expiredHighlight ? activePartId : null;

  useEffect(() => {
    if (!activePartId) return;
    const timer = setTimeout(() => setExpiredHighlight(activePartId), HIGHLIGHT_MS);
    return () => clearTimeout(timer);
  }, [activePartId]);

  return (
    <ModelErrorBoundary
      key={shoeConfig.modelUrl}
      fallback={
        <Html center>
          <div className="flex flex-col items-center justify-center gap-2 select-none px-4 py-3 bg-white/90 border border-[#DCDCDC] text-center shadow-sm">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#2B2B2B]">
              3D Model Loading Issue
            </span>
            <span className="text-[10px] text-[#777777]">
              Unable to load {shoeConfig.name} asset ({shoeConfig.modelUrl})
            </span>
          </div>
        </Html>
      }
    >
      <ShoeModel
        shoeConfig={shoeConfig}
        customizerState={customizerState}
        highlightedPartId={highlightedPartId}
        onSelectPart={onSelectPart}
      />
    </ModelErrorBoundary>
  );
}

useGLTF.preload("/models/PALERMO.glb");
