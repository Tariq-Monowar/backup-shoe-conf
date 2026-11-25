This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## 3D customizer: how it fits together

Rendering follows the *3D Shoe Customizer Leather Rendering & Configuration Guide*. A frame goes through these steps:

1. `CustomizerView` keeps the selection per part (`{ materialId, colorHex }`).
2. `CustomizerCanvas` builds the stage: studio lighting, shadows, ambient occlusion and tone mapping.
3. `DynamicShoeModel` loads the GLB and its seam map. `prepareShoeScene` then scales the shoe to the stage, cleans part borders and gives each mesh its own materials.
4. On every selection change, each mesh segment gets its material from `materialForSegment`. That is either the model's own look or a triplanar leather (`triplanarShader`) with maps from `leatherTextureLoader`.

| Piece | File |
| --- | --- |
| Materials, physical calibration matrix, map sets | `data/customizerConfig.ts` (`LEATHER_SURFACES`, `LEATHER_TEXTURES`, `LEATHER_TYPES`) |
| Triplanar shader: projection, seam-free bump, 4-phase anti-tiling | `components/customizer/triplanarShader.ts` |
| Map loading and the derivative (surface) map | `components/customizer/leatherTextureLoader.ts` |
| Shoe component (loading, selection, click to pick a part) | `components/customizer/DynamicShoeModel.tsx` |
| Scene setup: scale to stage, seam map, per-mesh materials | `components/customizer/prepareShoeScene.ts` |
| Which material each part shows (model look, leather, laces) | `components/customizer/shoeMaterials.ts` |
| "Model" look: clean leather in each part's measured colour | `components/customizer/modelColors.ts` |
| Which part a mesh belongs to | `components/customizer/shoeParts.ts` |
| Stage size, floor, camera, background | `components/customizer/stage.ts` |
| Studio lighting, self-shadows, ambient occlusion (N8AO) and tone mapping | `components/customizer/CustomizerCanvas.tsx` |
| Laces: always a braided textile cord (`laceMaterialFor`); the swatch only sets the colour | `data/customizerConfig.ts` |
| Swatch photo → albedo + height maps (plus the procedural `cord` lace texture) | `scripts/build-leather-maps.py` |
| Clean part borders of the GLB models (no colour leaks, smooth edges) | `scripts/build-part-seams.mjs` → `public/models/*.seams.json`, applied by `components/customizer/partSeams.ts` |

### New professional models (3D model spec)

New shoes are built by a 3D artist to the *Shoe 3D Model Specification* (shared doc: https://claude.ai/artifact/C3jsun82uHbJ2C2HC4Lp5M).

1. Validate every delivery: `pnpm models:validate path/to/model.glb`. Any FAIL goes back to the artist.
2. Copy it to `public/models/`, add a catalogue entry in `data/customizerConfig.ts`, list its parts in `shoeConfigs`, and map meshes with `SHOE_MODEL_MESHES.<id> = specMeshes(shoeConfigs.<id>)`. Spec mesh names need no per-model list.
3. These models need no seam map: their panels are separate pieces. Their baked AO map is used automatically.

### Adding or replacing a shoe model

Run `pnpm models:seams` after adding or changing any GLB in `public/models/`. Then set `seamMapUrl` on its catalogue entry in `data/customizerConfig.ts`.

The models are AI-generated, so their parts were split triangle by triangle, with torn edges and slivers of colour inside neighbouring seams. Each panel mesh also contains the lining behind it. The seam map fixes both without changing the GLB:

- inner surfaces (lining, insole, back of the tongue) are split off: first guessed from the vertex normals facing the foot, then corrected by what is actually visible from outside (software z-buffer from 48 low-angle views). They never take a custom colour; they keep the model's look, or a clean colour per model via `liningMatchesPart` / `liningKeepParts` in the catalogue;
- part borders become smooth curves (blurred along the surface, σ ≈ 1.8 mm), cut at pixel precision in the shader.

In "model" colours each customizable part shows clean leather in its measured colour, so no blurry baked texture or old panel colour shows at a border.

### Adding a new leather

1. Put the raw swatch photo in `public/textures/`. Use flat, even lighting and the highest resolution you have.
2. Register it in `SPECS` in `scripts/build-leather-maps.py` and run `pnpm textures:build` (needs Python 3 with Pillow and NumPy).
   This writes `public/textures/leathers/<key>-albedo.jpg` and `<key>-height.png`. Each output is square, power-of-two and seamless, with the photo's lighting removed. In the height map, `#808080` is the neutral surface level.
3. Add the map set to `LEATHER_TEXTURES` in `data/customizerConfig.ts`:
   - `"tint"` recolours the grain; `"natural"` keeps the photo's own colour.
   - Set `antiTiling` only for random grain. It would break regular patterns such as croco or mesh.
   - `relief` sets how deep this grain is compared with the others.
4. Add the entry to `LEATHER_TYPES`, spreading a calibration preset from `LEATHER_SURFACES`:
   ```ts
   { id: "vitello-cuoio", name: "Cuoio", category: "Kalbleder Vitello", swatchHex: "#9A5B2E",
     ...LEATHER_TEXTURES.calfskin, ...LEATHER_SURFACES.smoothCalfskin },
   ```
   Override single values after the spread when needed. Keep `metalness` at 0 for organic hides, `bumpScale` within 0.008–0.020, and tune `triplanarScale` until the grain matches the real swatch.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
