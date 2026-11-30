# `src/core/` Living Component Library Catalog

This catalog tracks reusable 3D/2D primitives, shaders, textures, atmosphere kits, and UI layers available to every episode in `src/series/<judul-slug>/`.

## Living Library & Anti-Repetition Protocol (MANDATORY)
1. **Not a Fixed Cage**: Never force a story to fit only what is listed here. Every episode's script drives its own visuals.
2. **Reuse with Mandatory Variation**: When a script calls for an element already in `src/core/`, you may import it to save build time and LLM tokens—**but NEVER reuse it identically**. Always modify color palettes, proportions, weathering, textile patterns, lighting angles, or props so viewers never detect repetition.
3. **Build From Scratch (`0`) & Promote**: Whenever a story needs a new prop, biome, shader, creature, vehicle, or effect not in `src/core/`, build it fresh from scratch for the episode, then extract the generalized reusable primitive into `src/core/` and register it below so future episodes benefit.

---

## Current Library Inventory

| Module | Exported Primitives / Capabilities | Customization Knobs (Always Vary!) |
| :--- | :--- | :--- |
| `src/core/ink.ts` | `InkPass`, `NOINK`, `noInkFallback` | `widthNear`, `widthFar`, `color`, `creaseScale`, `fogInk` |
| `src/core/lensblur.ts` | `LensBlur`, `GrainEffect` | `maxCoC`, `nearScale`, per-shot `cInf` & `focus` |
| `src/core/shade.ts` | `twoTone`, `untone`, `TONE`, `CHAR`, `LFB` | Driven by `LIGHTS`/`LOOK` per shot |
| `src/core/cardshade.ts` | `cardShade`, `blobMaterial`, `CARD_K` | Tint, gradient, inner rim under warm/golden lighting |
| `src/core/lights.ts` | `LIGHTS`, `LOOK` (`day`, `golden`, `night`, `underwater`, `indoor`, `moody`) | Override `sunAz`, `sunEl`, or define custom episode preset |
| `src/core/grade.ts` | `GradeEffect`, `GRADES`, `gradeFor` | Tone curve knots, saturation, shadow/mid/highlight split-tone, vignette |
| `src/core/assets.ts` | `preloadAssetPack`, `loadHDRI`, `loadPBRTriplet`, `loadGLB`, `bakePMREMEnv`, `repPBR`, `createMediaScreenTex` | CC0 HDRI keys, Poly Haven PBR IDs, Kenney `.glb` models, non-placeholder media screens |
| `src/core/pbr.ts` | `makePBRMat`, `applyWorldDirtShader`, `canvasToPBRMaps`, `createInstancedGLBCluster` | Standard PBR normal/roughness maps, height-based damp/moss weathering, 1-draw-call GLB scatters |
| `src/core/pbrProps.ts` | `createPBRHouse`, `createPBRTVSet`, `createPBRWarungCart`, `scatterPBRGutterWeeds` | Semi-realistic PBR houses (plaster/brick/clay tiles/AC/pipe/birdcage), non-placeholder broadcast TVs, instanced grass/weed scatters |
| `src/core/worldHelpers.ts` | `createSkyRig`, `applyShotLighting`, `applyPBRShotLighting` | `shadowRange`, `withClouds`, per-shot `sunAz`/`sunEl`, HDRI `PMREMGenerator` IBL & distance haze |
| `src/core/camera.ts` | `evalCamKeys`, `glide`, `easeOut`, `pushK`, `dollyTo`, `evalKicks`, `layersAt`, `evalDof`, `corridorPerspectiveShot`, `lowForegroundShot`, `overShoulderShot`, `macroInsertShot` | Semantic 3-layer perspective shot builders, `xfade` (6–8f), `fov`, `roll`, punch-in rates |
| `src/core/paint.ts` | `ctex`, `rep`, `jit`, `grass`, `cobble`, `stone`, `planks`, `beam`, `water`, `bed`, `roof`, `brick`, `facadeHD`, `waterNear`, `waterFar`, `cloudHD` | Color palettes, tile scales, seeds |
| `src/core/textures.ts` | `applyWeathering`, `concreteAlleyHD`, `tileWallHD`, `plasterWallHD`, `signBoardTex`, `drawTextilePattern` (`scales`, `parang`, `stripes`, `dots`, `plaid`) | Base hues, grime/moss intensity, tile colors, custom sign text |
| `src/core/water.ts` | `createSurfaceWater`, `createCausticsMaterial`, `createGodRays`, `createToonFish` | Water tint/opacity, ripple origin, caustics color, fish scale/colors |
| `src/core/atmosphere.ts` | `createDustMotes`, `createWeatherStreaks`, `createCatenaryCable` (wires + glowing string-lights) | Camera-distance culling (`minCamDist`), micro-bokeh dust, rain/ash streaks, cable sag |
| `src/core/props.ts` | `Batch`, `boxGeo`, `quad`, `beamBetween`, `makeToonMat`, `addTree`, `addBush`, `addStreetPole`, `createCar`, `createSignPost`, `createStreetCart`, `createBucket`, `createWallet`, `createCafeTable`, `createAtmBooth`, `createKampungHouse`, `createWarmLightPool`, `createMotorbike`, `createPosRonda`, `createPottedPlant`, `createWarungTable`, `createLaundryLine` | Dimensions, colors, signage text, facadeHD/roof/veranda/tile fence, light spill, motorbike/Pos Ronda, potted plants, warung dining table, hanging laundry line |
| `src/core/toon.ts` | `Pen`, `SKIN_EDITORIAL`, `bodyFront`, `bodySide`, `fxBurst`, `fxSplash`, `fxSparkle`, `fxContact`, `fxCloud` | `editorial` / `outlineScale` preset, `Outfit` patterns/hats/glasses/stubble, `Expr` (15 moods), `HeldProp` |
| `src/core/cast.ts` | `Pool`, `Actor`, `Fx`, `blinkAt`, `cardLightAngle`, `stageScene` | Dynamic per-episode actor arrays & shadow blobs |
| `src/core/cardshade.ts` | `cardShade`, `blobMaterial`, `CARD_K`, `setCardLook` | Toggle `"comic"` vs `"editorial"` soft IBL card integration |
| `src/core/Subtitles.tsx` | `Subtitles`, `CalloutOverlay`, `chunkWords` | `maxWords`, `bottomPx`, `fontSize`, `highlightColor`, 2D diagram callouts |
| `src/core/ShortComposition.tsx` | `ShortComposition` (dual `"toon_ink"` / `"cinematic_pbr"` composer, `WorldNormalPass` + `SSAOEffect`, `AgX`/`ACES`, async `waitForAssets`, subtitles, audio) | `renderMode`, `toneMapping`, `exposure`, `waitForAssets`, `shots`, `dofStops` |
