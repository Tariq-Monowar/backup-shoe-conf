"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useGLTF, Html } from "@react-three/drei";
import { useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import {
  ShoeCatalogItem,
  LEATHER_TYPES,
  MATERIAL_REGISTRY,
} from "@/data/customizerConfig";
import {
  getLeatherTexture,
  getLeatherNormalTexture,
  getGrayscaleLeatherTexture,
  getOriginalLeatherTexture,
  preloadInitialLeather,
} from "./leatherTextureLoader";
import { getProceduralTextures } from "./proceduralTextures";
import { applyTriplanarMapping } from "./triplanarShader";

interface DynamicShoeModelProps {
  shoeConfig: ShoeCatalogItem;
  customizerState: Record<string, { materialId: string; colorHex: string }>;
  activePartId: string;
  onSelectPart: (partId: string) => void;
}

// Strict matching helper supporting professional 'shoe_' / 'mesh_' prefixes while transparently mapping underlying GLB nodes (including 'tripo_')
function isMeshPartMatch(meshName: string, pattern: string): boolean {
  // Normalize both by mapping tripo_ -> shoe_
  const normMesh = meshName.toLowerCase().trim().replace(/^tripo_/, "shoe_");
  const normPat = pattern.toLowerCase().trim().replace(/^tripo_/, "shoe_");
  if (normMesh === normPat) return true;
  if (normPat.startsWith("shoe_")) {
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
  activePartId,
  onSelectPart,
}: {
  modelUrl: string;
  shoeConfig: ShoeCatalogItem;
  customizerState: Record<string, { materialId: string; colorHex: string }>;
  pulsingPart: string | null;
  activePartId: string;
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
        const mesh = child as THREE.Mesh;
        mesh.castShadow = true;
        mesh.receiveShadow = true;

        // Anonymize internal generator mesh names so DevTools inspection displays clean, professional component names
        if (mesh.name && mesh.name.toLowerCase().startsWith("tripo_")) {
          mesh.name = mesh.name.replace(/^tripo_/i, "shoe_");
        }

        // Deep clone original material and store in userData so model color/textures can be restored anytime
        const originalMat = Array.isArray(mesh.material)
          ? mesh.material[0]
          : mesh.material;
        if (originalMat) {
          if (originalMat.name && originalMat.name.toLowerCase().includes("tripo_")) {
            originalMat.name = originalMat.name.replace(/tripo_/gi, "shoe_");
          }
          const savedMat = originalMat.clone();
          savedMat.userData = { isOriginal: true };
          mesh.userData.originalMaterial = savedMat;
        }
      }
    });

    return cloned;
  }, [scene]);

  // Preload initial active leather for zero-latency startup without blocking 100+ items
  useEffect(() => {
    preloadInitialLeather();
  }, []);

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

          const isModelColor =
            !config || config.colorHex === "model" || config.colorHex === "default";

          const currentMat = Array.isArray(mesh.material)
            ? mesh.material[0]
            : mesh.material;

          if (isModelColor) {
            // Restore original model material (authentic model color & baked texture from GLB)
            if (mesh.userData.originalMaterial) {
              const orig = mesh.userData.originalMaterial as THREE.Material;
              if (currentMat?.userData?.isCustom) {
                mesh.material = orig.clone();
              }
            }
            const mat = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material;
            if (mat && "emissive" in mat && (mat as any).emissive) {
              (mat as any).emissive.set(isPulsing ? "#00E5FF" : "#000000");
              (mat as any).emissiveIntensity = isPulsing ? 0.45 : 0.0;
            }
          } else {
            // Apply Leather / Pattern Material + Selected Color
            const isDirectTexture =
              config.colorHex === "original" ||
              config.colorHex === "texture" ||
              !config.colorHex;

            // Dynamically match active leather from LEATHER_TYPES (e.g. rosso, marrone, etc.)
            const matchingLeather =
              LEATHER_TYPES.find((l) => l.id === config.materialId) ||
              LEATHER_TYPES[0];

            if (matchingLeather) {
              const isColorOnly =
                !matchingLeather.textureUrl || matchingLeather.textureUrl.trim() === "";

              // Determine target color:
              // - If user explicitly selected a palette color: use config.colorHex!
              // - If isDirectTexture: use matchingLeather.swatchHex (the authentic color of this leather item)
              const hasExplicitCustomColor =
                !isDirectTexture &&
                Boolean(config.colorHex && config.colorHex !== "model" && config.colorHex !== "original");

              const targetColor = hasExplicitCustomColor
                ? config.colorHex
                : (matchingLeather.swatchHex || "#FFFFFF");

              // For textured leathers, use the authentic leather texture
              const texture = isColorOnly
                ? null
                : getLeatherTexture(matchingLeather, () => {
                    if (mesh.material) {
                      (mesh.material as THREE.Material).needsUpdate = true;
                    }
                  });

              const effectiveBumpScale = isColorOnly ? 0 : (matchingLeather.bumpScale || 0.05);
              const isSoftvelour = matchingLeather.category === "Softvelour Leder";
              const isNubuk = matchingLeather.category === "Nubukleder";
              const isHirschleder = matchingLeather.category === "Hirschleder";
              // Seamless bump mapping without normal map chart seams
              const normalTex = null;

              if (
                mesh.material instanceof THREE.MeshPhysicalMaterial &&
                currentMat?.userData?.isCustom
              ) {
                mesh.material.map = texture || null;
                mesh.material.bumpMap = texture || null;
                mesh.material.bumpScale = isSoftvelour
                  ? 0.020
                  : isNubuk
                  ? 0.016
                  : isHirschleder
                  ? 0.014
                  : effectiveBumpScale;
                mesh.material.normalMap = null;
                mesh.material.color.set(targetColor);
                mesh.material.transparent = false;
                mesh.material.opacity = 1.0;
                mesh.material.depthWrite = true;
                mesh.material.roughness = matchingLeather.roughness;
                mesh.material.metalness = matchingLeather.metalness ?? 0.0;
                const baseCol = new THREE.Color(targetColor);

                if (isSoftvelour) {
                  mesh.material.sheen = 0.22;
                  mesh.material.sheenRoughness = 0.85;
                  mesh.material.sheenColor = baseCol;
                } else if (isNubuk) {
                  mesh.material.sheen = 0.18;
                  mesh.material.sheenRoughness = 0.80;
                  mesh.material.sheenColor = baseCol;
                } else {
                  mesh.material.sheen = 0.0;
                }
                mesh.material.emissive.set(isPulsing ? "#00E5FF" : "#000000");
                mesh.material.emissiveIntensity = isPulsing ? 0.45 : 0.0;
                if (texture) {
                  const triplanarScale = matchingLeather.repeat?.[0] ? matchingLeather.repeat[0] * 0.95 : 3.8;
                  applyTriplanarMapping(mesh.material, triplanarScale);
                }
                mesh.material.needsUpdate = true;
              } else {
                const baseCol = new THREE.Color(targetColor);

                const customMat = new THREE.MeshPhysicalMaterial({
                  map: texture || undefined,
                  bumpMap: texture || undefined,
                  bumpScale: isSoftvelour
                    ? 0.020
                    : isNubuk
                    ? 0.016
                    : isHirschleder
                    ? 0.014
                    : effectiveBumpScale,
                  normalMap: undefined,
                  color: new THREE.Color(targetColor),
                  transparent: false,
                  opacity: 1.0,
                  depthWrite: true,
                  roughness: matchingLeather.roughness,
                  metalness: matchingLeather.metalness ?? 0.0,
                  sheen: isSoftvelour
                    ? 0.22
                    : isNubuk
                    ? 0.18
                    : 0.0,
                  sheenRoughness: isSoftvelour
                    ? 0.85
                    : isNubuk
                    ? 0.80
                    : 1.0,
                  sheenColor: (isSoftvelour || isNubuk)
                    ? baseCol
                    : undefined,
                  emissive: new THREE.Color(isPulsing ? "#00E5FF" : "#000000"),
                  emissiveIntensity: isPulsing ? 0.45 : 0.0,
                });
                if (texture) {
                  const triplanarScale = matchingLeather.repeat?.[0] ? matchingLeather.repeat[0] * 0.95 : 3.8;
                  applyTriplanarMapping(customMat, triplanarScale);
                }
                customMat.userData = { isCustom: true };
                mesh.material = customMat;
              }
            } else {
              // Fallback / expandable materials
              const matDef =
                MATERIAL_REGISTRY[config.materialId] ||
                MATERIAL_REGISTRY.rosso;
              const { map, bumpMap, bumpScale } = getProceduralTextures(matDef);

              if (
                mesh.material instanceof THREE.MeshStandardMaterial &&
                currentMat?.userData?.isCustom
              ) {
                mesh.material.map = map;
                mesh.material.bumpMap = bumpMap;
                mesh.material.bumpScale = bumpScale;
                mesh.material.color.set(config.colorHex);
                mesh.material.roughness = matDef.roughness;
                mesh.material.metalness = matDef.metalness;
                mesh.material.normalMap = null;
                mesh.material.emissive.set(isPulsing ? "#00E5FF" : "#000000");
                mesh.material.emissiveIntensity = isPulsing ? 0.45 : 0.0;
                mesh.material.needsUpdate = true;
              } else {
                const customMat = new THREE.MeshStandardMaterial({
                  map: map || undefined,
                  bumpMap: bumpMap || undefined,
                  bumpScale,
                  color: new THREE.Color(config.colorHex),
                  roughness: matDef.roughness,
                  metalness: matDef.metalness,
                  emissive: new THREE.Color(isPulsing ? "#00E5FF" : "#000000"),
                  emissiveIntensity: isPulsing ? 0.45 : 0.0,
                });
                customMat.userData = { isCustom: true };
                mesh.material = customMat;
              }
            }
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

  // ---------------------------------------------------------------------------
  // Selection feedback: a cyan glow layer (own material, so the real leather is never
  // touched) pulses twice on the selected part, a name label floats above it, and hovering
  // a part lights it softly with its name, so you always see what you are about to pick.
  // ---------------------------------------------------------------------------
  const partOfMesh = (name: string) =>
    shoeConfig.parts.find((p) => p.meshNames.some((m) => isMeshPartMatch(name, m))) || null;

  // glow material + one glow copy per mesh (shares geometry), kept in refs (mutated every frame)
  const glowMatRef = useRef<THREE.MeshBasicMaterial | null>(null);
  const hoverMatRef = useRef<THREE.MeshBasicMaterial | null>(null);
  const layersRef = useRef<Map<string, THREE.Mesh[]>>(new Map());
  const activeRef = useRef(activePartId);
  const hoverRef = useRef<string | null>(null);
  const pulseStart = useRef(0);

  useEffect(() => {
    if (!normalizedScene) return;
    const glow = new THREE.MeshBasicMaterial({
      color: "#00B4D8",
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.NormalBlending, // additive vanished on white leather
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });
    const hover = glow.clone();
    hover.opacity = 0.22;
    glowMatRef.current = glow;
    hoverMatRef.current = hover;
    const meshes: THREE.Mesh[] = [];
    normalizedScene.traverse((c) => {
      if ((c as THREE.Mesh).isMesh && !c.userData.isGlow) meshes.push(c as THREE.Mesh);
    });
    const map = new Map<string, THREE.Mesh[]>();
    for (const mesh of meshes) {
      const part = partOfMesh(mesh.name || "");
      if (!part) continue;
      const layer = new THREE.Mesh(mesh.geometry, glow);
      layer.userData.isGlow = true;
      layer.visible = false;
      layer.renderOrder = 10;
      layer.raycast = () => {}; // never catches clicks / hover
      mesh.add(layer);
      map.set(part.id, [...(map.get(part.id) || []), layer]);
    }
    layersRef.current = map;
    return () => {
      map.forEach((layers) => layers.forEach((l) => l.parent?.remove(l)));
      glow.dispose();
      hover.dispose();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [normalizedScene, shoeConfig]);

  const [hoverPart, setHoverPart] = useState<string | null>(null);
  const [labelPart, setLabelPart] = useState<string | null>(activePartId);
  const [prevActive, setPrevActive] = useState(activePartId);
  // a new selection shows its label (adjusted during render, not in an effect)
  if (prevActive !== activePartId) {
    setPrevActive(activePartId);
    setLabelPart(activePartId);
  }

  useEffect(() => {
    activeRef.current = activePartId;
    pulseStart.current = performance.now();
    const t = setTimeout(() => setLabelPart((cur) => (cur === activePartId ? null : cur)), 2200);
    return () => clearTimeout(t);
  }, [activePartId]);

  useEffect(() => {
    hoverRef.current = hoverPart;
  }, [hoverPart]);

  // ---- Camera turns to face a part picked in the dock (not when it was clicked on the shoe) ----
  const { camera, controls } = useThree();
  const fromClickRef = useRef(false);
  const firstSelectRef = useRef(true);
  const camAnim = useRef<{ from: THREE.Spherical; to: THREE.Spherical; start: number } | null>(null);
  const TARGET = useMemo(() => new THREE.Vector3(0, -0.05, 0), []);

  useEffect(() => {
    if (firstSelectRef.current) {
      firstSelectRef.current = false; // keep the opening view
      return;
    }
    if (fromClickRef.current) {
      fromClickRef.current = false;
      return;
    }
    if (!normalizedScene || !activePartId) return;
    const box = new THREE.Box3();
    let found = false;
    normalizedScene.updateMatrixWorld(true);
    normalizedScene.traverse((c) => {
      if ((c as THREE.Mesh).isMesh && !c.userData.isGlow && partOfMesh(c.name || "")?.id === activePartId) {
        box.expandByObject(c);
        found = true;
      }
    });
    if (!found) return;
    const dir = box.getCenter(new THREE.Vector3()).sub(TARGET);
    if (dir.lengthSq() < 0.0025) return; // part sits in the middle (sole, lining …): stay
    const from = new THREE.Spherical().setFromVector3(camera.position.clone().sub(TARGET));
    const to = new THREE.Spherical().setFromVector3(dir);
    to.radius = from.radius;
    // look slightly from above, never from below the floor
    to.phi = THREE.MathUtils.clamp(to.phi, 0.55, Math.PI / 2 - 0.12);
    // shortest way round
    let d = to.theta - from.theta;
    d = ((d + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;
    to.theta = from.theta + d;
    camAnim.current = { from, to, start: performance.now() };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activePartId]);

  useFrame(() => {
    const a = camAnim.current;
    if (!a) return;
    const k = Math.min(1, (performance.now() - a.start) / 700);
    const e = 1 - Math.pow(1 - k, 3); // ease-out
    const sph = new THREE.Spherical(
      THREE.MathUtils.lerp(a.from.radius, a.to.radius, e),
      THREE.MathUtils.lerp(a.from.phi, a.to.phi, e),
      THREE.MathUtils.lerp(a.from.theta, a.to.theta, e)
    );
    camera.position.copy(new THREE.Vector3().setFromSpherical(sph).add(TARGET));
    camera.lookAt(TARGET);
    (controls as unknown as { update?: () => void } | null)?.update?.();
    if (k >= 1) camAnim.current = null;
  });

  useFrame(() => {
    const glow = glowMatRef.current;
    const hover = hoverMatRef.current;
    if (!glow || !hover) return;
    const t = (performance.now() - pulseStart.current) / 1000;
    const pulsing = t < 1.6;
    // two soft pulses that fade out
    glow.opacity = pulsing ? 0.6 * Math.pow(Math.sin(Math.PI * (t / 0.8)), 2) * (1 - t / 1.6) + 0.06 : 0;
    layersRef.current.forEach((layers, partId) => {
      const showPulse = pulsing && partId === activeRef.current;
      const showHover = partId === hoverRef.current && !showPulse;
      for (const l of layers) {
        l.visible = showPulse || showHover;
        l.material = showHover ? hover : glow;
      }
    });
  });

  /** centre of a part (world space) for its floating label */
  const labelPos = useMemo(() => {
    const id = hoverPart || labelPart;
    if (!id || !normalizedScene) return null;
    const box = new THREE.Box3();
    let found = false;
    normalizedScene.updateMatrixWorld(true);
    normalizedScene.traverse((c) => {
      if ((c as THREE.Mesh).isMesh && !c.userData.isGlow && partOfMesh(c.name || "")?.id === id) {
        box.expandByObject(c);
        found = true;
      }
    });
    if (!found) return null;
    const ctr = box.getCenter(new THREE.Vector3());
    return [ctr.x, box.max.y + 0.06, ctr.z] as [number, number, number];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hoverPart, labelPart, normalizedScene, shoeConfig]);

  const labelName = shoeConfig.parts.find((p) => p.id === (hoverPart || labelPart))?.name;

  useEffect(() => {
    document.body.style.cursor = hoverPart ? "pointer" : "";
    return () => {
      document.body.style.cursor = "";
    };
  }, [hoverPart]);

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
      if (matchedPart.id !== activePartId) fromClickRef.current = true;
      onSelectPart(matchedPart.id);
    }
  };

  if (!normalizedScene) return null;

  return (
    <>
      <primitive
        object={normalizedScene}
        onClick={handlePointerDown}
        onPointerMove={(e: ThreeEvent<PointerEvent>) => {
          e.stopPropagation();
          setHoverPart(partOfMesh((e.object as THREE.Mesh)?.name || "")?.id ?? null);
        }}
        onPointerOut={() => setHoverPart(null)}
      />
      {labelPos && labelName ? (
        <Html position={labelPos} center zIndexRange={[20, 0]} style={{ pointerEvents: "none" }}>
          <div
            key={`${hoverPart || labelPart}`}
            className="dock-fade-up whitespace-nowrap rounded-full bg-[#111111]/90 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-white shadow-lg"
          >
            {labelName}
          </div>
        </Html>
      ) : null}
    </>
  );
}

// Fallback boundary to cleanly handle 3D model loading issues
class GLTFErrorBoundary extends React.Component<
  {
    fallback: React.ReactNode;
    children: React.ReactNode;
  },
  { hasError: boolean; errorMsg?: string }
> {
  constructor(props: { fallback: React.ReactNode; children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, errorMsg: error?.message };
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
      <GLTFModelRenderer
        modelUrl={shoeConfig.modelUrl}
        shoeConfig={shoeConfig}
        customizerState={customizerState}
        pulsingPart={pulsingPart}
        activePartId={activePartId}
        onSelectPart={onSelectPart}
      />
    </GLTFErrorBoundary>
  );
}

// Preload PALERMO.glb into cache for instantaneous loading
useGLTF.preload("/models/PALERMO.glb");
