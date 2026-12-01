import * as THREE from "three";

/**
 * Injects local-space triplanar mapping into a MeshPhysicalMaterial.
 * This completely bypasses fragmented UV chart atlas seams from AI-generated / 3D-scanned meshes,
 * allowing genuine leather grain and bump mapping to flow continuously with ZERO seams,
 * ZERO rotated quad patches, and ZERO angular clashing.
 */
export function applyTriplanarMapping(
  material: THREE.MeshPhysicalMaterial,
  scale: number = 3.8
): void {
  material.customProgramCacheKey = () => `triplanar_pbr_${scale.toFixed(2)}`;

  material.onBeforeCompile = (shader) => {
    shader.uniforms.uTriplanarScale = { value: scale };

    // 1. Vertex Shader: Pass model-space position and normal
    shader.vertexShader = shader.vertexShader.replace(
      "#include <common>",
      `#include <common>
varying vec3 vTriplanarPos;
varying vec3 vTriplanarNorm;`
    );

    shader.vertexShader = shader.vertexShader.replace(
      "#include <begin_vertex>",
      `#include <begin_vertex>
vTriplanarPos = position;
vTriplanarNorm = normal;`
    );

    // 2. Fragment Shader: Triplanar projection functions
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <common>",
      `#include <common>
varying vec3 vTriplanarPos;
varying vec3 vTriplanarNorm;
uniform float uTriplanarScale;

vec4 sampleTriplanar(sampler2D tex, vec3 pos, vec3 norm, float s) {
  vec3 blendWeight = abs(norm);
  blendWeight = pow(blendWeight, vec3(4.0));
  float sum = blendWeight.x + blendWeight.y + blendWeight.z;
  blendWeight /= max(0.0001, sum);

  vec4 colX = texture2D(tex, pos.zy * s);
  vec4 colY = texture2D(tex, pos.xz * s);
  vec4 colZ = texture2D(tex, pos.xy * s);

  return colX * blendWeight.x + colY * blendWeight.y + colZ * blendWeight.z;
}

float sampleTriplanarHeight(sampler2D tex, vec3 pos, vec3 norm, float s) {
  vec3 blendWeight = abs(norm);
  blendWeight = pow(blendWeight, vec3(4.0));
  float sum = blendWeight.x + blendWeight.y + blendWeight.z;
  blendWeight /= max(0.0001, sum);

  float hX = texture2D(tex, pos.zy * s).r;
  float hY = texture2D(tex, pos.xz * s).r;
  float hZ = texture2D(tex, pos.xy * s).r;

  return hX * blendWeight.x + hY * blendWeight.y + hZ * blendWeight.z;
}`
    );

    // 3. Replace diffuse map chunk with luminance-based grain modulation
    // This preserves 100% of the authentic albedo color (so Nero, Testa di Moro, Bordeaux stay rich and distinct)
    // while preventing dark surfaces from clipping to zero or mutating alpha into transparency
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <map_fragment>",
      `#ifdef USE_MAP
	vec4 sampledDiffuseColor = sampleTriplanar( map, vTriplanarPos, vTriplanarNorm, uTriplanarScale );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	float grainLum = dot( sampledDiffuseColor.rgb, vec3( 0.299, 0.587, 0.114 ) );
	float grainMod = mix( 0.86, 1.14, grainLum );
	diffuseColor.rgb *= grainMod;
#endif`
    );

    // 4. Replace bumpmap chunk for continuous screen-space bump derivative without UV seams
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <bumpmap_pars_fragment>",
      `#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		float H = bumpScale * sampleTriplanarHeight( bumpMap, vTriplanarPos, vTriplanarNorm, uTriplanarScale );
		return vec2( dFdx(H), dFdy(H) );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`
    );
  };
}
