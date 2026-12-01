# L1 Quality Engine Contract & Visual Standards (`cinematic_pbr`)

Authoritative engineering rules distilled from multi-biome L1 calibration. Every episode and reusable builder MUST satisfy these invariants before cloud rendering.

---

## 1. Horizon Grounding & Skybox Safety (`src/core/horizon.ts`, `src/core/worldHelpers.ts`)
- **Minimum Exterior Radius (`>= 140m`, default `220m`)**: Every exterior location MUST set `horizon.terrainRadiusM >= 140` in `LocationBible` and embed `createHorizonEnvironment(...)` (`forest_valley`, `urban_district`, `suburban_rail`, `coastal_bay`). Stopping ground plates at `20–30m` creates a floating-island edge over skybox clouds.
- **360-Degree Layering**:
  - `forest_valley` / `suburban_rail`: continuous 220m ground disc + rounded multi-height foliage/woodland ring + distant mountain ridge silhouettes (`r = 128–180m`). Avoid stark needle pyramids for broadleaf parks.
  - `urban_district` (rooftops & dense streets): extend supporting building shaft down to `-9m` urban street plane + populate 50+ varied multi-tier city buildings + skyline ridges all the way around so parapet views look down onto real streets/roofs.
  - `indoor_enclosed` with exterior windows: carve true wall apertures around window mullions (`createClassroomKit`) and place exterior greenery, brick walls, and falling rain outside the glass.
- **Below-Horizon Skybox Fade**: `applyPBRShotLighting` activates `uBelowHorizonFade = 1.0`, blending fragments at `el <= 0` smoothly into dark ground-haze (`fogColor * 0.72`) while clouds stay elevated (`y >= 92m`).

---

## 2. Prop Placement, Scale, & Real-World Spatial Logic (`src/core/propContract.ts`)
All props in a `LocationBible` run through `validateAndSnapProps`:
1. **`[SURFACE]` / `[WATER_CLIP]` / `[DECK_OVERHANG]`**: Non-aquatic props MUST resolve to solid zones (`deck`, `terrace`, `interior_floor`, `ground`). Use `snapOnSurface(zone, x, z, radius, margin)` to keep stalls, signs, and benches strictly inside bridge/pier decks and rooftop terraces.
2. **`[REAL_WORLD_LOGIC]` & `[HAZARD_ZONE]` (`HazardCorridor`)**:
   - Inhabited structures (`house`, `shop`, `stall`, `structure`) MUST maintain explicit setback outside active rail/road hazard corridors (`halfWidth + structureSetback`, e.g., `>= 5.25m` from active railroad axis).
   - Railroad level crossings MUST orient paved roads + `STOP` markings perpendicularly across steel tracks, point crossing boom arms across road lanes (never across railway tracks or through characters' faces), and run track ballast + catenary masts deep into background haze (`-120m+`).
3. **`[CLEARANCE]` & `[SILHOUETTE]`**: Enforce minimum XZ radius separation (`>= 0.22m` margin) and NDC horizontal separation (`>= 0.08` between hero subjects in active camera shots).
4. **`[SCALE]` (`CANONICAL_PROP_SCALE` in `src/core/toon.ts`)**:
   - Reference 2D character head width = `100u` on the `600x1000` design canvas.
   - Held `"umbrella"` canopy span MUST be `>= 2.0x` head width (`214u`) lifted clear (`175u`) above the hand/head.
   - Standard held props include `umbrella`, `lantern`, `basket`, `book`, `skewer`, `coffee`, `net`.
5. **`[COLOR]` Matte Signage Standard (`src/core/textures.ts`, `src/core/pbrProps.ts`)**:
   - Never pass unlit pure white `#ffffff` / `#f6f0dc` signboard faces under PBR HDRI light. Pass `weathered: true` to `signBoardTex()` (clamps pale grounds to `#b0a388`) and configure sign faces with `roughness: 0.88–0.92`, `metalness: 0.0–0.02`, and `layers.set(NOINK)`.

---

## 3. Orthogonal `LocationBible x MoodRecipe` & Script-to-Visual Gate (`src/core/sceneBlueprint.ts`)
- **Axis A (`LocationBible`)**: Contains ONLY spatial truth—`horizon`, `surfaces`, `hazardCorridors`, `heroProps`, `ambientProps`, `baseMaterialPalette`, `hazardWatchlist`. Zero hardcoded weather or camera moods.
- **Axis B (`MoodInput` -> `synthesizeMoodRecipe`)**: Generates `lightKey`, `profile` (`PbrQualityProfile`), `particles[]`, and `audioHint` cleanly from `{ timeOfDay, weather, tone, indoor, underwater, hasWarmSource, hasSteamCue }`.
- **Mandatory `validateStoryBreakdown(breakdown)` Gates**:
  - `[HORIZON_GROUNDING]`: Fails any exterior location with `terrainRadiusM < 140`.
  - `[CAMERA_DIVERSITY]`: Fails consecutive beats in the same location with near-identical camera pos/FOV (`dp < 0.35m && dfov < 4`).
  - `[SCRIPT_VISUAL_MATCH]`: Fails any beat whose `requiredInFrameProps[]` falls outside the active camera frustum (`isPointInCameraFrustum`).
- Pass `resolveShotProfile={(shotId) => audit.synthesizedMoods[shotId]?.profile}` into `<ShortComposition />` so post-processing color grading (`fx.grade`) updates dynamically per shot via serialized `gradeKey`.

---

## 4. Atmosphere & Particles (`src/core/atmosphere.ts`)
Drive scene weather via `createMoodAtmosphere(parent, bounds, mood.particles, opts)`:
- **`rain_streaks`**: Tapered vertical gradient planes (`makeStreakTex`) paired with **`rain_splashes`** expanding rings on wet ground (`minCamDist >= 2.0m`). Keep exterior rain `bounds.x` at least `>= 0.8m` outside indoor window glass.
- **`steam`**: Keep mug/stall steam delicate and localized (`count ~10`, `size ~0.16`, `opacity ~0.16`, `minY..maxY` max `+0.65m`) so white wisps never form a face-blocking cloud pillar.
- **`ground_mist`**: Soft Gaussian radial wisps (`opacity: 0.16–0.24`) kept low (`0.08–0.72m`) paired with crisp `sunlit_dust` (`density` in dawn mist `<= 0.016` so foreground greens keep `sat_mean >= 0.17`).
- **`embers` & `fireflies`**: Additive radial bokeh drifting up from `emberOrigin` and pulsing smoothly at forest edges (`night` + `hasWarmSource`).

---

## 5. PBR Tone, Exposure, & Editorial Characters
- **`ShortComposition`**: `renderMode="cinematic_pbr"`, `toneMapping="agx"`, `WorldNormalPass` + `SSAOEffect`, `LensBlur` (`cInf: 3.5–6.2` keyed in `DOF_STOPS`), bloom luminance threshold clamped `>= 1.25` (zero white paper blowout).
- **Editorial 2D Characters (`src/core/toon.ts`, `src/core/cardshade.ts`)**: `setCardLook("editorial")`, `SKIN_EDITORIAL = "#f0eae0"`, proportional ink weight, synced rim/side tinting via `CHAR.uCharTint`, `CARD_K.uPbrRim`, and dynamic blinking (`blinkAt`). Never emit boxy geometry for indoor ceiling (`boxGeo(..., bottom = true)` on interior ceilings!).

---

## 6. 12-Item Pre-Render Visual Inspection Checklist
When reviewing the cloud-rendered `scale=1` contact sheet before launching 20-shard rendering:
1. Continuous grounded horizon to fog distance on all exterior shots (zero floating islands / sky gaps under terrain).
2. Real-world layout & safety logic intact (no buildings hugging tracks, gates facing roadways, desks facing boards).
3. Scripted beat anchors visibly framed (`requiredInFrameProps` unobstructed in shot).
4. Zero white/bloom glare on signboards, posters, or paper characters (`CLIP% < 1.0%`).
5. Handheld props proportional (`umbrella >= 2.0x` head width) and seated neatly in hands.
6. Zero water clipping or terrace/pier overhang on props and actors.
7. Zero foreground barrier/pole/rail occlusion slicing faces.
8. Enclosed interiors have solid bottom-faced ceilings, architectural trim/wainscoting, and real window openings when looking out (no harsh white decal rectangles on walls).
9. Atmosphere particles readable without obstructing faces (`steam` subtle, `rain_streaks` + `rain_splashes` crisp, `minCamDist` culling active).
10. Strong silhouette separation between hero actors & signs (`ADJ_MAD >= 13`, `LUM_SPREAD` natural, `FLAT_CYAN% == 0%`).
11. Varied camera angles & focal depths (`FOV 38°–68°`, crane/worm's-eye/OTS/CU diversity + readable DOF bokeh).
12. Dynamic single-chunk lower-third subtitles clear of character faces and bottom gesture zone.
