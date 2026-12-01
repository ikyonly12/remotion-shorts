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
| `src/core/pbr.ts` | `makePBRMat`, `applyWorldDirtShader`, `setPBRWetness`, `canvasToPBRMaps`, `createInstancedGLBCluster` | Standard PBR normal/roughness maps, world-space FBM stain/moss weathering, reactive rain puddle gloss (`wetness`), 1-draw-call GLB scatters |
| `src/core/pbrProps.ts` | `createPBRHouse`, `createPBRTVSet`, `createPBRWarungCart`, `createPBRSignPost`, `createPBRWallPlaque`, `scatterPBRGutterWeeds` | Deep 3D recessed window casings/shutters/grilles, lit weathered PBR signage & wall plaques, spoked handcart wheels, curved instanced grass tufts |
| `src/core/foliage.ts` | `createOrganicTreeCluster`, `createOrganicBushCluster`, `createCurvedGrassTuftMesh`, `createTropicalFrondCluster` | Non-cubic instanced branching trees w/ alpha leaf-card crowns, organic bushes, arched grass tufts, arched tropical banana fronds |
| `src/core/dressing.ts` | `createUtilityPole`, `addUtilityCableBundle`, `createStreetClutterCluster`, `createPBRRoomKit`, `createStreetDrainageChannel`, `createTimberBridgeDeck`, `createMarketStall`, `createShopfrontUnit`, `createWoodenBoat` | Utility poles w/ insulators & streetlamps, coiled telecom wires, crates/sacks/pails, cozy two-tone SpotLight living room kit, drainage selokan, timber bridges/piers, rolling shutters, boats |
| `src/core/qualityProfile.ts` | `PBR_PROFILES`, `resolvePbrProfile` (`golden_hour`, `midday_clear`, `overcast_soft`, `night_rain`, `interior_warm`, `underwater`) | Canonical L1 Style DNA: saturated sky gradients, Mie sun scatter + night stars, ~4–5:1 sun:fill contrast, Exp2 haze, split-tone grade curves, PBR character rim |
| `src/core/underwater.ts` | `createUnderwaterBiome`, `createDetailedAquaticFish` | Underwater surface ceiling waves, textured swaying reeds, mineral mossy boulders, drifting plankton, schooling fry, scaled iridescent hero fish |
| `src/core/worldHelpers.ts` | `createSkyRig`, `applyShotLighting`, `applyPBRShotLighting` | Directional sky sun-scatter glow, night sky stars & clouds, HDRI PMREM IBL, `FogExp2` haze, synced `CARD_K` PBR rim & `setPBRWetness` |
| `src/core/camera.ts` | `evalCamKeys`, `glide`, `easeOut`, `pushK`, `dollyTo`, `evalKicks`, `layersAt`, `evalDof`, `corridorPerspectiveShot`, `lowForegroundShot`, `overShoulderShot`, `macroInsertShot`, `establishShot`, `lowRevealShot`, `dutchReactionShot`, `twoShotDialogue`, `handheldSway`, `resolveCameraOcclusion` | 3-layer perspective shots, 9:16 portrait auto-distance two-shot, dutch/low-angle reveals, continuous handheld sway, 3D + character-card raycast anti-occlusion w/ min-blocked fallback |
| `src/core/paint.ts` | `ctex`, `rep`, `jit`, `grass`, `cobble`, `stone`, `planks`, `planksHD`, `beam`, `water`, `bed`, `roof`, `brick`, `facadeHD`, `waterNear`, `waterFar`, `cloudHD` | Color palettes, tile scales, seeds |
| `src/core/textures.ts` | `applyWeathering`, `concreteAlleyHD`, `tileWallHD`, `plasterWallHD`, `signBoardTex` (`weathered`), `drawTextilePattern` (`scales`, `parang`, `stripes`, `dots`, `plaid`) | Base hues, grime/moss intensity, tile colors, weathered aged sign textures |
| `src/core/water.ts` | `createSurfaceWater`, `createCausticsMaterial`, `createGodRays`, `createToonFish` | Water tint/opacity, ripple origin, caustics color, fish scale/colors |
| `src/core/atmosphere.ts` | `createDustMotes`, `createWeatherStreaks`, `createCatenaryCable`, `createSunShafts` | Camera-distance culling (`minCamDist`), bokeh dust, rain streaks, catenary cables + lights, 4-edge feathered volumetric sunlight shafts |
| `src/core/props.ts` | `Batch`, `boxGeo`, `quad`, `beamBetween`, `makeToonMat`, `addTree`, `addBush`, `addStreetPole`, `createCar`, `createSignPost`, `createStreetCart`, `createBucket`, `createWallet`, `createCafeTable`, `createAtmBooth`, `createKampungHouse`, `createWarmLightPool`, `createMotorbike`, `createPosRonda`, `createPottedPlant`, `createWarungTable`, `createLaundryLine` | Legacy `"toon_ink"` prop builders & shared `boxGeo` / vehicle primitives |
| `src/core/toon.ts` | `Pen`, `SKIN_EDITORIAL`, `bodyFront`, `bodySide`, `fxBurst`, `fxSplash`, `fxSparkle`, `fxContact`, `fxCloud` | `editorial` / `outlineScale` preset, `armPose` (`idle`, `point`, `akimbo`), shaded waist apron, `HeldProp` (`umbrella`, `lantern`, `basket`, `coffee`, etc.) |
| `src/core/cast.ts` | `Pool`, `Actor`, `Fx`, `blinkAt`, `cardLightAngle`, `stageScene` | Dynamic per-episode actor arrays & shadow blobs |
| `src/core/cardshade.ts` | `cardShade`, `blobMaterial`, `CARD_K`, `setCardLook` | Toggle `"comic"` vs `"editorial"` + PBR crown/skin/torso rim shader |
| `src/core/Subtitles.tsx` | `Subtitles` (`subtitleStyle: "bold" \| "editorial"`), `CalloutOverlay`, `chunkWords` | Compact 46px editorial style w/ thin stroke + small watermark, or bold comic captions |
| `src/core/ShortComposition.tsx` | `ShortComposition` (dual `"toon_ink"` / `"cinematic_pbr"` composer, `WorldNormalPass` + `SSAOEffect`, `AgX`/`ACES`, `pbrProfile`, `resolveShotProfile`, `subtitleStyle`, async `waitForAssets`, subtitles, audio) | `renderMode`, `toneMapping`, `exposure`, `pbrProfile`, `resolveShotProfile`, `subtitleStyle`, `waitForAssets`, `shots`, `dofStops` |
| `src/core/atmosphere.ts` | `createDustMotes`, `createWeatherStreaks`, `createCatenaryCable`, `createSunShafts`, `createMoodAtmosphere` | Multi-layer tapered rain streaks, ground `rain_splashes`, glowing `embers`/`fireflies`/`steam`/`ground_mist`/`sunlit_dust` |
| `src/core/horizon.ts` | `HorizonBiome`, `HorizonOpts`, `createHorizonEnvironment` | 220m 360° far-terrain disc, woodland/hill ridges, urban street district & rail embankment extensions (zero floating islands) |
| `src/core/propContract.ts` | `SurfaceZone`, `PlacedPropSpec`, `HazardCorridor`, `resolveSurfaceAt`, `snapOnSurface`, `validateAndSnapProps`, `isPointInCameraFrustum` | Prop Placement Contract + real-world setback & corridor gates (`[WATER_CLIP]`, `[REAL_WORLD_LOGIC]`, `[HORIZON_GROUNDING]`, `[SCRIPT_VISUAL_MATCH]`) |
| `src/core/sceneBlueprint.ts` | `LocationBible`, `MoodInput`, `MoodRecipe`, `synthesizeMoodRecipe`, `moodRecipeToPbrProfile`, `StoryBreakdown`, `validateStoryBreakdown` | Orthogonal Axis A (location + horizon truth) × Axis B (`{timeOfDay, weather, tone}` lighting/particle synthesis) & pre-render gate |
| `src/core/dressing.ts` | `createUtilityPole`, `addUtilityCableBundle`, `createStreetClutterCluster`, `createPBRRoomKit`, `createStreetDrainageChannel`, `createTimberBridgeDeck`, `createMarketStall`, `createShopfrontUnit`, `createWoodenBoat`, `createParkTrailKit`, `createClassroomKit`, `createRailroadCrossingKit`, `createCampClearingKit`, `createRooftopTerraceKit` | Parametric PBR biome & architectural builders (`park`, `classroom`, `railroad`, `camp`, `rooftop`, `street`, `bridge`, `harbor`) |
