"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useGLTF, Html } from "@react-three/drei";
import { ShoeCatalogItem, MATERIAL_REGISTRY } from "@/data/customizerConfig";
import { getProceduralTextures } from "./proceduralTextures";

interface DynamicShoeModelProps {
  shoeConfig: ShoeCatalogItem;
  customizerState: Record<string, { materialId: string; colorHex: string }>;
  activePartId: string;
  onSelectPart: (partId: string) => void;
}

// Strict matching helper to ensure tripo_part_1 doesn't false-match tripo_part_10..14
function isMeshPartMatch(meshName: string, pattern: string): boolean {
  const normMesh = meshName.toLowerCase().trim();
  const normPat = pattern.toLowerCase().trim();
  if (normMesh === normPat) return true;
  if (normPat.startsWith("tripo_")) {
    return (
      normMesh === normPat ||
      normMesh.startsWith(normPat + ".") ||
      normMesh.startsWith(normPat + "_")
    );
  }
  return normMesh.includes(normPat);
}

// Inner component that loads and renders the GLTF model
function GLTFModelRenderer({
  modelUrl,
  shoeConfig,
  customizerState,
  pulsingPart,
  onSelectPart,
}: {
  modelUrl: string;
  shoeConfig: ShoeCatalogItem;
  customizerState: Record<string, { materialId: string; colorHex: string }>;
  pulsingPart: string | null;
  onSelectPart: (partId: string) => void;
}) {
  const { scene } = useGLTF(modelUrl);

  // Track dynamically clicked mesh for 250ms emissive feedback
  const [clickedMeshName, setClickedMeshName] = useState<string | null>(null);

  // Compute bounding box and normalize scene ONCE to avoid re-renders / blinking
  const normalizedScene = useMemo(() => {
    if (!scene) return null;

    // Clone scene so we don't mutate cached GLTF directly
    const cloned = scene.clone(true);

    const box = new THREE.Box3().setFromObject(cloned);
    const size = new THREE.Vector3();
    box.getSize(size);
    const center = new THREE.Vector3();
    box.getCenter(center);

    // Normalize max dimension to ~2.2 units
    const maxDim = Math.max(size.x, size.y, size.z);
    const scale = maxDim > 0 ? 2.2 / maxDim : 1;

    // Center at (0, -0.05, 0)
    cloned.scale.set(scale, scale, scale);
    cloned.position.set(
      -center.x * scale,
      -0.05 - center.y * scale,
      -center.z * scale
    );

    cloned.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });

    return cloned;
  }, [scene]);

  // Mesh Inspection: Log meshes and materials once on mount
  const hasLogged = useRef(false);
  useEffect(() => {
    if (!normalizedScene || hasLogged.current) return;
    hasLogged.current = true;

    console.group(
      `%c👟 [3D Shoe Engine] Discovered Meshes in ${shoeConfig.name} (${modelUrl})`,
      "background: #1A1A1A; color: #00E5FF; font-weight: bold; font-size: 12px; padding: 4px 8px; border-radius: 2px;"
    );

    const meshList: {
      index: number;
      meshName: string;
      materialName: string;
      vertices?: number;
      mappedPart?: string;
    }[] = [];

    let count = 0;
    normalizedScene.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        const meshName = mesh.name || `(unnamed_${count + 1})`;
        const mat = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material;
        const matName = mat?.name || "(default_material)";

        const matched = shoeConfig.parts.find((p) =>
          p.meshNames.some((m) => isMeshPartMatch(meshName, m))
        );

        meshList.push({
          index: ++count,
          meshName,
          materialName: matName,
          vertices: mesh.geometry?.attributes?.position?.count,
          mappedPart: matched ? matched.name : "(Unmapped — preserving embedded material)",
        });
      }
    });

    if (meshList.length > 0) {
      console.table(meshList);
    }
    console.groupEnd();
  }, [normalizedScene, shoeConfig, modelUrl]);

  // Dynamic Material & Color Binding (Updates existing materials in place for peak performance)
  useEffect(() => {
    if (!normalizedScene) return;

    normalizedScene.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        const meshName = (mesh.name || "").toLowerCase();

        const matchedPart = shoeConfig.parts.find((p) =>
          p.meshNames.some((m) => isMeshPartMatch(mesh.name || "", m))
        );

        const isClickedDirectly = clickedMeshName === mesh.name;
        const isPartSelected = Boolean(matchedPart && pulsingPart === matchedPart.id);
        const isPartOfClickedGroup = Boolean(
          matchedPart &&
            clickedMeshName &&
            matchedPart.meshNames.some((m) => isMeshPartMatch(clickedMeshName, m))
        );

        const isPulsing = isClickedDirectly || isPartSelected || isPartOfClickedGroup;

        if (matchedPart) {
          const config = customizerState[matchedPart.id] || {
            materialId: matchedPart.defaultMaterialId,
            colorHex: matchedPart.defaultColorHex,
          };
          const matDef =
            MATERIAL_REGISTRY[config.materialId] ||
            MATERIAL_REGISTRY.smooth_leather;
          const { normalMap } = getProceduralTextures(matDef);

          if (mesh.material instanceof THREE.MeshStandardMaterial) {
            mesh.material.map = null; // Clear embedded baked map so custom color & material show purely
            mesh.material.color.set(config.colorHex);
            mesh.material.roughness = matDef.roughness;
            mesh.material.metalness = matDef.metalness;
            mesh.material.normalMap = normalMap || null;
            mesh.material.normalScale.set(matDef.normalScale, matDef.normalScale);
            mesh.material.emissive.set(isPulsing ? "#00E5FF" : "#000000");
            mesh.material.emissiveIntensity = isPulsing ? 0.45 : 0.0;
            mesh.material.needsUpdate = true;
          } else {
            mesh.material = new THREE.MeshStandardMaterial({
              color: new THREE.Color(config.colorHex),
              roughness: matDef.roughness,
              metalness: matDef.metalness,
              normalMap: normalMap || undefined,
              normalScale: new THREE.Vector2(
                matDef.normalScale,
                matDef.normalScale
              ),
              emissive: new THREE.Color(isPulsing ? "#00E5FF" : "#000000"),
              emissiveIntensity: isPulsing ? 0.45 : 0.0,
            });
          }
        } else {
          // Unmapped mesh: preserve original embedded material, handle pulse
          const mat = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material;
          if (mat && "emissive" in mat && (mat as any).emissive) {
            (mat as any).emissive.set(isPulsing ? "#00E5FF" : "#000000");
            (mat as any).emissiveIntensity = isPulsing ? 0.45 : 0.0;
          }
        }
      }
    });
  }, [normalizedScene, customizerState, pulsingPart, clickedMeshName, shoeConfig]);

  // Click-to-Identify Handler
  const handlePointerDown = (e: any) => {
    e.stopPropagation();
    const mesh = e.object as THREE.Mesh;
    if (!mesh || !mesh.isMesh) return;

    const meshName = mesh.name || "(unnamed_mesh)";
    const mat = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material;
    const matName = mat?.name || "(default_material)";

    console.log(
      `%c🎯 [3D Mesh Clicked] Mesh: "${meshName}" | Material: "${matName}"`,
      "background: #111; color: #00E5FF; font-size: 12px; font-weight: bold; padding: 3px 6px; border-left: 3px solid #00E5FF;"
    );

    setClickedMeshName(meshName);
    setTimeout(() => {
      setClickedMeshName((current) => (current === meshName ? null : current));
    }, 250);

    const matchedPart = shoeConfig.parts.find((p) =>
      p.meshNames.some((m) => isMeshPartMatch(meshName, m))
    );
    if (matchedPart) {
      onSelectPart(matchedPart.id);
    }
  };

  if (!normalizedScene) return null;

  return (
    <primitive
      object={normalizedScene}
      onClick={handlePointerDown}
    />
  );
}

// Fallback boundary to cleanly show "loading.." if model fails to load
class GLTFErrorBoundary extends React.Component<
  {
    fallback: React.ReactNode;
    children: React.ReactNode;
  },
  { hasError: boolean }
> {
  constructor(props: { fallback: React.ReactNode; children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: unknown) {
    console.warn("GLTF Model loading issue:", error);
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

export default function DynamicShoeModel({
  shoeConfig,
  customizerState,
  activePartId,
  onSelectPart,
}: DynamicShoeModelProps) {
  const [pulsingPart, setPulsingPart] = useState<string | null>(null);

  // Emissive pulse for 250ms when part is selected from bottom dock
  useEffect(() => {
    if (activePartId) {
      setPulsingPart(activePartId);
      const timer = setTimeout(() => {
        setPulsingPart(null);
      }, 250);
      return () => clearTimeout(timer);
    }
  }, [activePartId]);

  return (
    <GLTFErrorBoundary
      fallback={
        <Html center>
          <div className="flex flex-col items-center justify-center gap-2.5 select-none pointer-events-none">
            <div className="w-5 h-5 border-2 border-[#DCDCDC] border-t-[#2B2B2B] animate-spin" />
            <span className="text-[11px] uppercase tracking-[0.18em] text-[#666666] font-medium whitespace-nowrap">
              loading..
            </span>
          </div>
        </Html>
      }
    >
      <GLTFModelRenderer
        modelUrl={shoeConfig.modelUrl}
        shoeConfig={shoeConfig}
        customizerState={customizerState}
        pulsingPart={pulsingPart}
        onSelectPart={onSelectPart}
      />
    </GLTFErrorBoundary>
  );
}

// Preload PALERMO.glb into cache for instantaneous loading
useGLTF.preload("/models/PALERMO.glb");
