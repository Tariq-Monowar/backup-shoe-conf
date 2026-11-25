import * as THREE from "three";

/**
 * Triplanar leather shader for MeshPhysicalMaterial
 * (Leather Rendering Guide §1 "Shader Execution" and §3).
 *
 * - Local-space triplanar projection: texture coordinates come from the
 *   surface position in shoe space, so the fragmented UV islands of the
 *   generated meshes never cause grain direction clashes.
 * - Seam-free bump: the height field H(P) is continuous in 3D, and its
 *   gradient comes from a pre-computed derivative map (see
 *   leatherTextureLoader.ts). That is the analytic form of the guide's
 *   dFdx(H)/dFdy(H), without the blocky 2×2-pixel derivative artefacts.
 * - 4-phase cyclic quilt blending (anti-tiling) with sin² windows and a
 *   variance-preserving blend, so the grain keeps its contrast.
 *
 * The material's own `map` / `bumpMap` slots stay empty on purpose: three's
 * UV-based chunks are never engaged for the leather layer. The model's baked
 * `normalMap` (stitching, edge rolls, creases) still works, and the grain is
 * layered on top of it.
 */

export interface TriplanarLeatherParams {
  albedoMap: THREE.Texture;
  /** RG = encoded dH/du, dH/dv; B = height. */
  surfaceMap: THREE.Texture;
  /** Decodes RG into height change per UV unit. */
  surfaceGradScale: number;
  triplanarScale: number;
  bumpScale: number;
  /** 1 = tint the grain with material.color, 0 = keep the map's natural colour. */
  tint: number;
  grainRoughness: number;
  cavity: number;
  antiTiling: boolean;
}

type LeatherUniforms = {
  uAlbedoMap: THREE.IUniform<THREE.Texture>;
  uSurfaceMap: THREE.IUniform<THREE.Texture>;
  uSurfaceGradScale: THREE.IUniform<number>;
  uTriplanarScale: THREE.IUniform<number>;
  uLeatherBump: THREE.IUniform<number>;
  uLeatherTint: THREE.IUniform<number>;
  uGrainRoughness: THREE.IUniform<number>;
  uCavity: THREE.IUniform<number>;
  /** Mesh object space -> shoe space (world scale, no root translation/rotation). */
  uShoeSpace: THREE.IUniform<THREE.Matrix4>;
  /** Shoe-space axes expressed in world space. */
  uShoeToWorld: THREE.IUniform<THREE.Matrix3>;
};

/** Bump when the GLSL changes, so three recompiles cached programs. */
const SHADER_VERSION = "leather-triplanar-v3";

/** Neutral 1×1 placeholders so the shader never samples an unbound texture while maps stream in. */
function solidTexture(r: number, g: number, b: number, colorSpace: THREE.ColorSpace) {
  const tex = new THREE.DataTexture(new Uint8Array([r, g, b, 255]), 1, 1);
  tex.colorSpace = colorSpace;
  tex.needsUpdate = true;
  return tex;
}
const NEUTRAL_ALBEDO = solidTexture(255, 255, 255, THREE.SRGBColorSpace);
const NEUTRAL_SURFACE = solidTexture(128, 128, 128, THREE.NoColorSpace);

const VERTEX_PARS = /* glsl */ `
uniform mat4 uShoeSpace;
varying vec3 vShoePos;
varying vec3 vShoeNormal;
`;

const VERTEX_MAIN = /* glsl */ `
vShoePos = ( uShoeSpace * vec4( transformed, 1.0 ) ).xyz;
vShoeNormal = mat3( uShoeSpace ) * objectNormal;
`;

const FRAGMENT_PARS = /* glsl */ `
uniform sampler2D uAlbedoMap;
uniform sampler2D uSurfaceMap;
uniform float uSurfaceGradScale;
uniform float uTriplanarScale;
uniform float uLeatherBump;
uniform float uLeatherTint;
uniform float uGrainRoughness;
uniform float uCavity;
uniform mat3 uShoeToWorld;
varying vec3 vShoePos;
varying vec3 vShoeNormal;

float leatherLuma( vec3 c ) {
  return dot( c, vec3( 0.2126, 0.7152, 0.0722 ) );
}

vec2 leatherHash22( vec2 p ) {
  vec3 p3 = fract( vec3( p.xyx ) * vec3( 0.1031, 0.1030, 0.0973 ) );
  p3 += dot( p3, p3.yzx + 33.33 );
  return fract( ( p3.xx + p3.yz ) * p3.zy );
}

// One projection plane. Derivatives are passed in explicitly because this runs
// inside non-uniform branches, where implicit derivatives are undefined.
void leatherSamplePlane( vec2 uv, vec2 dx, vec2 dy, out vec4 albedo, out vec3 surface ) {
#ifdef LEATHER_ANTI_TILING
  // 4-phase cyclic quilt: four sample grids shifted by half a tile, each with a
  // random offset per cell. Window weight sin²(πu)·sin²(πv) is zero exactly
  // where that grid's offset jumps, and the four weights sum to 1.
  vec4 aSum = vec4( 0.0 );
  vec3 sSum = vec3( 0.0 );
  float wSq = 0.0;
  for ( int k = 0; k < 4; k ++ ) {
    vec2 phase = 0.5 * vec2( float( k & 1 ), float( k >> 1 ) );
    vec2 p = uv + phase;
    vec2 cell = floor( p );
    vec2 s = sin( PI * ( p - cell ) );
    float w = s.x * s.x * s.y * s.y;
    vec2 offset = leatherHash22( cell * 1.37 + phase * 17.0 + 3.1 );
    aSum += w * textureGrad( uAlbedoMap, uv + offset, dx, dy );
    sSum += w * textureGrad( uSurfaceMap, uv + offset, dx, dy ).rgb;
    wSq += w * w;
  }
  // Variance-preserving blend: averaging four samples would wash out the grain.
  vec4 aMean = textureLod( uAlbedoMap, vec2( 0.5 ), 16.0 );
  vec3 sMean = textureLod( uSurfaceMap, vec2( 0.5 ), 16.0 ).rgb;
  float norm = inversesqrt( max( wSq, 1e-4 ) );
  albedo = aMean + ( aSum - aMean ) * norm;
  surface = sMean + ( sSum - sMean ) * norm;
#else
  albedo = textureGrad( uAlbedoMap, uv, dx, dy );
  surface = textureGrad( uSurfaceMap, uv, dx, dy ).rgb;
#endif
}

// Triplanar albedo + height + shoe-space height gradient.
// Weights: W_i = |N_i|^4 / sum_j |N_j|^4 (guide §3).
void leatherTriplanar( out vec4 albedo, out vec3 gradient, out float height ) {
  vec3 n = normalize( vShoeNormal );
  vec3 w = pow( abs( n ), vec3( 4.0 ) );
  w /= dot( w, vec3( 1.0 ) );

  vec3 P = vShoePos * uTriplanarScale;
  vec3 dPdx = dFdx( P );
  vec3 dPdy = dFdy( P );

  albedo = vec4( 0.0 );
  gradient = vec3( 0.0 );
  height = 0.0;
  float total = 0.0;
  vec4 a;
  vec3 s;
  vec2 d;

  if ( w.x > 0.01 ) {
    leatherSamplePlane( P.zy, dPdx.zy, dPdy.zy, a, s );
    d = ( s.rg - 0.5 ) * uSurfaceGradScale;
    albedo += w.x * a; gradient += w.x * vec3( 0.0, d.y, d.x ); height += w.x * s.b; total += w.x;
  }
  if ( w.y > 0.01 ) {
    leatherSamplePlane( P.xz, dPdx.xz, dPdy.xz, a, s );
    d = ( s.rg - 0.5 ) * uSurfaceGradScale;
    albedo += w.y * a; gradient += w.y * vec3( d.x, 0.0, d.y ); height += w.y * s.b; total += w.y;
  }
  if ( w.z > 0.01 ) {
    leatherSamplePlane( P.xy, dPdx.xy, dPdy.xy, a, s );
    d = ( s.rg - 0.5 ) * uSurfaceGradScale;
    albedo += w.z * a; gradient += w.z * vec3( d.x, d.y, 0.0 ); height += w.z * s.b; total += w.z;
  }

  albedo /= total;
  height /= total;
  // Chain rule: uv = position * scale, so dH/dP = dH/duv * scale.
  gradient *= uTriplanarScale / total;
}
`;

const FRAGMENT_ALBEDO = /* glsl */ `
vec4 leatherAlbedo;
vec3 leatherGradient;
float leatherHeight;
leatherTriplanar( leatherAlbedo, leatherGradient, leatherHeight );
{
  // Tint mode: keep only the grain's luminance, normalised to the map average,
  // so the chosen colour comes out exactly as the catalogue swatch.
  float meanLuma = max( leatherLuma( textureLod( uAlbedoMap, vec2( 0.5 ), 16.0 ).rgb ), 1e-3 );
  vec3 tinted = vec3( leatherLuma( leatherAlbedo.rgb ) / meanLuma );
  float cavity = 1.0 - uCavity * clamp( ( 0.5 - leatherHeight ) * 2.0, 0.0, 1.0 );
  diffuseColor.rgb *= mix( leatherAlbedo.rgb, tinted, uLeatherTint ) * cavity;
}
`;

const FRAGMENT_ROUGHNESS = /* glsl */ `
// Pores scatter more light than the polished grain tops.
roughnessFactor = clamp( roughnessFactor + uGrainRoughness * ( 0.5 - leatherHeight ) * 2.0, 0.04, 1.0 );
`;

const FRAGMENT_NORMAL = /* glsl */ `
{
  // Surface-gradient bump (Mikkelsen): project the 3D height gradient onto the
  // surface and tilt the normal against it. Works on top of any baked normal map.
  vec3 g = ( viewMatrix * vec4( uShoeToWorld * leatherGradient, 0.0 ) ).xyz;
  vec3 surfGrad = g - normal * dot( normal, g );
  normal = normalize( normal - uLeatherBump * surfGrad );
}
{
  // Specular anti-aliasing (Tokuyoshi & Kaplanyan, as in Filament): where the
  // normal varies within a pixel, widen the lobe instead of letting single
  // grain facets sparkle. Matters most on metallic and dark glossy leathers.
  vec3 dndx = dFdx( normal );
  vec3 dndy = dFdy( normal );
  float kernel = min( 2.0 * 0.15 * ( dot( dndx, dndx ) + dot( dndy, dndy ) ), 0.2 );
  float alpha = roughnessFactor * roughnessFactor;
  roughnessFactor = sqrt( sqrt( clamp( alpha * alpha + kernel, 0.0, 1.0 ) ) );
}
`;

/** Inserts `code` right after three's `#include <chunk>`; fails loudly if three renamed it. */
function insertAfter(source: string, chunk: string, code: string): string {
  const include = `#include <${chunk}>`;
  if (!source.includes(include)) {
    throw new Error(`[triplanarShader] three.js chunk <${chunk}> not found; shader layout changed.`);
  }
  return source.replace(include, `${include}\n${code}`);
}

function getUniforms(material: THREE.MeshPhysicalMaterial): LeatherUniforms {
  return material.userData.leatherUniforms as LeatherUniforms;
}

/**
 * Turns a MeshPhysicalMaterial into a triplanar leather material. Idempotent.
 * Update values afterwards with {@link setTriplanarLeather}.
 */
export function applyTriplanarLeather(material: THREE.MeshPhysicalMaterial): void {
  if (material.userData.leatherUniforms) return;

  const uniforms: LeatherUniforms = {
    uAlbedoMap: { value: NEUTRAL_ALBEDO },
    uSurfaceMap: { value: NEUTRAL_SURFACE },
    uSurfaceGradScale: { value: 0 },
    uTriplanarScale: { value: 1 },
    uLeatherBump: { value: 0 },
    uLeatherTint: { value: 1 },
    uGrainRoughness: { value: 0 },
    uCavity: { value: 0 },
    uShoeSpace: { value: new THREE.Matrix4() },
    uShoeToWorld: { value: new THREE.Matrix3() },
  };
  material.userData.leatherUniforms = uniforms;
  material.defines = { ...material.defines };

  material.customProgramCacheKey = () =>
    `${SHADER_VERSION}|${material.defines?.LEATHER_ANTI_TILING ? "quilt" : "plain"}`;

  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);

    let vs = shader.vertexShader;
    vs = insertAfter(vs, "common", VERTEX_PARS);
    vs = insertAfter(vs, "begin_vertex", VERTEX_MAIN);
    shader.vertexShader = vs;

    // Order follows three's fragment shader: colour, roughness, then normal.
    let fs = shader.fragmentShader;
    fs = insertAfter(fs, "common", FRAGMENT_PARS);
    fs = insertAfter(fs, "map_fragment", FRAGMENT_ALBEDO);
    fs = insertAfter(fs, "roughnessmap_fragment", FRAGMENT_ROUGHNESS);
    fs = insertAfter(fs, "normal_fragment_maps", FRAGMENT_NORMAL);
    shader.fragmentShader = fs;
  };
  material.needsUpdate = true;
}

/** Updates the leather parameters. Recompiles only when anti-tiling is toggled. */
export function setTriplanarLeather(
  material: THREE.MeshPhysicalMaterial,
  params: Partial<TriplanarLeatherParams>
): void {
  const u = getUniforms(material);
  if (!u) throw new Error("[triplanarShader] call applyTriplanarLeather() first");

  if (params.albedoMap) u.uAlbedoMap.value = params.albedoMap;
  if (params.surfaceMap) u.uSurfaceMap.value = params.surfaceMap;
  if (params.surfaceGradScale !== undefined) u.uSurfaceGradScale.value = params.surfaceGradScale;
  if (params.triplanarScale !== undefined) u.uTriplanarScale.value = params.triplanarScale;
  if (params.bumpScale !== undefined) u.uLeatherBump.value = params.bumpScale;
  if (params.tint !== undefined) u.uLeatherTint.value = params.tint;
  if (params.grainRoughness !== undefined) u.uGrainRoughness.value = params.grainRoughness;
  if (params.cavity !== undefined) u.uCavity.value = params.cavity;

  if (params.antiTiling !== undefined) {
    const enabled = Boolean(material.defines?.LEATHER_ANTI_TILING);
    if (enabled !== params.antiTiling) {
      if (params.antiTiling) material.defines!.LEATHER_ANTI_TILING = "";
      else delete material.defines!.LEATHER_ANTI_TILING;
      material.needsUpdate = true;
    }
  }
}

/** Placeholder maps: grain off until the real maps finish loading. */
export function resetTriplanarLeatherMaps(material: THREE.MeshPhysicalMaterial): void {
  const u = getUniforms(material);
  u.uAlbedoMap.value = NEUTRAL_ALBEDO;
  u.uSurfaceMap.value = NEUTRAL_SURFACE;
  u.uSurfaceGradScale.value = 0;
}

const _rootInverse = new THREE.Matrix4();
const _rootScale = new THREE.Vector3();
const _rootRotation = new THREE.Matrix4();

/**
 * Binds the projection space to the normalised shoe root, so grain size is
 * identical on every model (whatever the GLB's native units) and stays glued
 * to the shoe if the root is ever moved or rotated.
 */
export function bindTriplanarSpace(
  material: THREE.MeshPhysicalMaterial,
  mesh: THREE.Object3D,
  shoeRoot: THREE.Object3D
): void {
  const u = getUniforms(material);
  shoeRoot.updateWorldMatrix(true, true);
  _rootScale.setFromMatrixScale(shoeRoot.matrixWorld);
  _rootInverse.copy(shoeRoot.matrixWorld).invert();

  u.uShoeSpace.value
    .makeScale(_rootScale.x, _rootScale.y, _rootScale.z)
    .multiply(_rootInverse)
    .multiply(mesh.matrixWorld);

  _rootRotation.extractRotation(shoeRoot.matrixWorld);
  u.uShoeToWorld.value.setFromMatrix4(_rootRotation);
}
