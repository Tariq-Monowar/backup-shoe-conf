"use client";

import React, { useMemo } from "react";
import * as THREE from "three";
import { ShoePartConfig, MATERIAL_REGISTRY } from "@/data/customizerConfig";
import { getProceduralTextures } from "./proceduralTextures";

interface ProceduralShoeProps {
  customizerState: Record<string, { materialId: string; colorHex: string }>;
  pulsingPart: string | null;
  onSelectPart?: (partId: string) => void;
}

export default function ProceduralShoe({
  customizerState,
  pulsingPart,
  onSelectPart,
}: ProceduralShoeProps) {
  // Create or get material for each part dynamically based on customizerState
  const getMaterial = (partId: string) => {
    const config = customizerState[partId] || {
      materialId: "smooth_leather",
      colorHex: "#111111",
    };
    const matDef = MATERIAL_REGISTRY[config.materialId] || MATERIAL_REGISTRY.smooth_leather;
    const { normalMap } = getProceduralTextures(matDef);

    const isPulsing = pulsingPart === partId;

    return new THREE.MeshStandardMaterial({
      color: new THREE.Color(config.colorHex),
      roughness: matDef.roughness,
      metalness: matDef.metalness,
      normalMap: normalMap || undefined,
      normalScale: new THREE.Vector2(matDef.normalScale, matDef.normalScale),
      emissive: new THREE.Color(isPulsing ? "#00E5FF" : "#000000"),
      emissiveIntensity: isPulsing ? 0.35 : 0.0,
    });
  };

  // Build the 8 procedural geometries representing the high-top shoe in the screenshot
  const geometries = useMemo(() => {
    // 1. SOLE: Flat bevel rubber cupsole
    const soleShape = new THREE.Shape();
    soleShape.moveTo(-0.9, -0.4);
    soleShape.lineTo(1.1, -0.4);
    soleShape.bezierCurveTo(1.4, -0.4, 1.45, -0.1, 1.35, 0.1);
    soleShape.bezierCurveTo(1.2, 0.35, 0.8, 0.45, 0.0, 0.42);
    soleShape.bezierCurveTo(-0.6, 0.4, -0.9, 0.35, -1.0, 0.1);
    soleShape.bezierCurveTo(-1.05, -0.1, -1.0, -0.4, -0.9, -0.4);

    const soleGeo = new THREE.BoxGeometry(2.35, 0.32, 1.15, 8, 2, 8);

    // 2. TOEBOX: Front tapered dome
    const toeboxGeo = new THREE.SphereGeometry(0.58, 24, 20, 0, Math.PI * 2, 0, Math.PI / 2);

    // 3. QUARTER: Main lateral side panel
    const quarterGeo = new THREE.BoxGeometry(1.25, 0.95, 0.92, 6, 6, 6);

    // 4. QUARTER OVERLAY: Diagonal perforated accent stripe
    const overlayGeo = new THREE.BoxGeometry(0.24, 0.98, 0.97);

    // 5. FOXING: Heel counter
    const foxingGeo = new THREE.CylinderGeometry(0.52, 0.58, 0.95, 24, 1, false, 0, Math.PI);

    // 6. COLLAR: High-top ankle collar with 3 padded horizontal ribbed rings
    const collarGeo1 = new THREE.CylinderGeometry(0.48, 0.5, 0.18, 24);
    const collarGeo2 = new THREE.CylinderGeometry(0.49, 0.51, 0.18, 24);
    const collarGeo3 = new THREE.CylinderGeometry(0.5, 0.52, 0.18, 24);

    // 7. TONGUE: Front padded rising tongue
    const tongueGeo = new THREE.BoxGeometry(0.46, 1.25, 0.22);

    // 8. EYESTAY: Lacing trim panels along both sides
    const eyestayGeoL = new THREE.BoxGeometry(0.12, 1.05, 0.18);
    const eyestayGeoR = new THREE.BoxGeometry(0.12, 1.05, 0.18);

    // 9. SHOELACES: Crossed cylinders
    const laceGeo = new THREE.CylinderGeometry(0.025, 0.025, 0.52, 8);

    return {
      soleGeo,
      toeboxGeo,
      quarterGeo,
      overlayGeo,
      foxingGeo,
      collarGeo1,
      collarGeo2,
      collarGeo3,
      tongueGeo,
      eyestayGeoL,
      eyestayGeoR,
      laceGeo,
    };
  }, []);

  return (
    <group position={[0, -0.38, 0]} rotation={[0, 0.2, 0]}>
      {/* 1. SOLE (Mesh name: "sole") */}
      <mesh
        name="sole"
        geometry={geometries.soleGeo}
        material={getMaterial("sole")}
        position={[0.08, -0.04, 0]}
        castShadow
        receiveShadow
        onClick={(e) => {
          e.stopPropagation();
          onSelectPart?.("sole");
        }}
      />

      {/* 2. TONGUE / TOEBOX (Mesh name: "tongue") */}
      <group
        name="tongue"
        onClick={(e) => {
          e.stopPropagation();
          onSelectPart?.("tongue");
        }}
      >
        <mesh
          geometry={geometries.toeboxGeo}
          material={getMaterial("tongue")}
          position={[0.72, 0.08, 0]}
          scale={[1.1, 0.72, 0.9]}
          castShadow
          receiveShadow
        />
        <mesh
          geometry={geometries.tongueGeo}
          material={getMaterial("tongue")}
          position={[0.22, 0.85, 0]}
          rotation={[0, 0, -0.32]}
          castShadow
          receiveShadow
        />
      </group>

      {/* 3. QUARTER (Mesh name: "quarter") */}
      <mesh
        name="quarter"
        geometry={geometries.quarterGeo}
        material={getMaterial("quarter")}
        position={[0.02, 0.45, 0]}
        castShadow
        receiveShadow
        onClick={(e) => {
          e.stopPropagation();
          onSelectPart?.("quarter");
        }}
      />

      {/* 4. QUARTER OVERLAY (Mesh name: "quarter_overlay") */}
      <mesh
        name="quarter_overlay"
        geometry={geometries.overlayGeo}
        material={getMaterial("quarter_overlay")}
        position={[-0.04, 0.48, 0]}
        rotation={[0, 0, -0.48]}
        castShadow
        receiveShadow
        onClick={(e) => {
          e.stopPropagation();
          onSelectPart?.("quarter_overlay");
        }}
      />

      {/* 5. FOXING / HEEL (Mesh name: "foxing") */}
      <mesh
        name="foxing"
        geometry={geometries.foxingGeo}
        material={getMaterial("foxing")}
        position={[-0.58, 0.48, 0]}
        rotation={[0, -Math.PI / 2, 0]}
        castShadow
        receiveShadow
        onClick={(e) => {
          e.stopPropagation();
          onSelectPart?.("foxing");
        }}
      />

      {/* 6. COLLAR (Mesh name: "collar") */}
      <group
        name="collar"
        position={[-0.42, 0.95, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectPart?.("collar");
        }}
      >
        <mesh
          geometry={geometries.collarGeo3}
          material={getMaterial("collar")}
          position={[0, 0.38, 0]}
          castShadow
          receiveShadow
        />
        <mesh
          geometry={geometries.collarGeo2}
          material={getMaterial("collar")}
          position={[0, 0.2, 0]}
          castShadow
          receiveShadow
        />
        <mesh
          geometry={geometries.collarGeo1}
          material={getMaterial("collar")}
          position={[0, 0.02, 0]}
          castShadow
          receiveShadow
        />
      </group>

      {/* 7. EYESTAY (Mesh name: "eyestay") */}
      <group
        name="eyestay"
        position={[0.22, 0.72, 0]}
        rotation={[0, 0, -0.32]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectPart?.("eyestay");
        }}
      >
        <mesh
          geometry={geometries.eyestayGeoL}
          material={getMaterial("eyestay")}
          position={[0, 0, 0.24]}
          castShadow
          receiveShadow
        />
        <mesh
          geometry={geometries.eyestayGeoR}
          material={getMaterial("eyestay")}
          position={[0, 0, -0.24]}
          castShadow
          receiveShadow
        />
      </group>

      {/* 8. SHOELACE (Mesh name: "shoelace") */}
      <group
        name="shoelace"
        position={[0.22, 0.65, 0]}
        rotation={[0, 0, -0.32]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectPart?.("shoelace");
        }}
      >
        {[0, 0.16, 0.32, 0.48, 0.64].map((y, i) => (
          <React.Fragment key={i}>
            <mesh
              geometry={geometries.laceGeo}
              material={getMaterial("shoelace")}
              position={[0.02, y - 0.25, 0]}
              rotation={[Math.PI / 2, 0, 0]}
              castShadow
            />
          </React.Fragment>
        ))}
      </group>
    </group>
  );
}

