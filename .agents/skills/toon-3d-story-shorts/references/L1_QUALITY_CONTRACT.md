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
- **Mandatory `validateStoryBreakdown(breakdown)` Gates (`v2.1.0`)**:
  - `[HORIZON_GROUNDING]`: Fails any exterior location with `terrainRadiusM < 140` or `horizon.center` diverging `> 32m` from hero props.
  - `[CAMERA_DIVERSITY]`: Fails consecutive beats in the same location with near-identical camera pos/FOV (`dp < 0.35m && dfov < 4`).
  - `[SCRIPT_VISUAL_MATCH]`: Fails any beat whose `requiredInFrameProps[]` falls outside the active camera frustum (`isPointInCameraFrustum`).
  - `[SPEAKER_FRAMING]`: Dialogue beats (`speakingActor.isDialogue = true`) MUST frame the speaker in MCU/MS (`dist <= 5.8m`, `fov <= 54°`, head inside safe NDC `[±0.78, ±0.85]`) using `speakerCloseShot()`.
  - `[VISUAL_CUE_SYNC]`: Visual reveal (`visualCueFrame`) must align within `<= 3f` (`0.1s`) of audio cue (`audioCueFrame`).
  - `[LOCOMOTION]`: Any `walk` / `run` / `ride_bike` / `ride_moto` pose over `>= 0.4s` MUST translate `>= 0.20m` in XZ (use `locomotionPhase()` — zero walk-in-place).
  - `[DOOR_CLEARANCE]`: Actors standing near animated doors must clear the door hinge swing radius (`doorWidth + 0.12m`).
  - `[ACTION_CORE_ASSET]`: Scripted vehicle/tool actions (`ride_bike`, `ride_moto`, etc.) MUST reference an actual prop/rig (use `src/core/vehicles.ts` or build & promote a new reusable rig from scratch).
- Pass `resolveShotProfile={(shotId) => audit.synthesizedMoods[shotId]?.profile}` into `<ShortComposition />` so post-processing color grading (`fx.grade`) and auto portrait DoF update dynamically per shot.

---

## 4. Atmosphere & Particles (`src/core/atmosphere.ts`)
Drive scene weather via `createMoodAtmosphere(parent, bounds, mood.particles, opts)`:
- **`rain_streaks`**: Tapered vertical gradient planes (`makeStreakTex`) paired with **`rain_splashes`** expanding rings on wet ground (`minCamDist >= 2.0m`). Keep exterior rain `bounds.x` at least `>= 0.8m` outside indoor window glass.
- **`steam`**: Keep mug/stall steam delicate and localized (`count ~10`, `size ~0.16`, `opacity ~0.16`, `minY..maxY` max `+0.65m`) so white wisps never form a face-blocking cloud pillar.
- **`ground_mist`**: Soft Gaussian radial wisps (`opacity: 0.16–0.24`) kept low (`0.08–0.72m`) paired with crisp `sunlit_dust` (`density` in dawn mist `<= 0.016` so foreground greens keep `sat_mean >= 0.17`).
- **`embers` & `fireflies`**: Additive radial bokeh drifting up from `emberOrigin` and pulsing smoothly at forest edges (`night` + `hasWarmSource`).

---

## 5. PBR Optical DoF, Lifted Film Blacks, Night Practicals & Editorial Characters (`v2.1.0`)
- **`ShortComposition`**: `renderMode="cinematic_pbr"`, `toneMapping="agx"`, `WorldNormalPass` + `SSAOEffect`, thin-lens **`LensBlur`** driven automatically via `computeAutoDofCInf(focusDist, fov, prof.post.defaultDofCInf)` (`defaultDofCInf: 11.5–13.5`, targeting `bg/subj_lap` `DOF_RATIO ~0.35–0.65` on MCU/MS shots rather than flat `0.90–1.07`), soft film grain (`0.008`, `cellPx: 2.0`), and warm lifted-black film curves (`ky[0] = 0.022–0.032` so `dark<28 <= 8%` and night scenes never crush into neon black mud).
- **Night Practicals & Visual Analogy Props (`src/core/practicals.ts`, `src/core/vehicles.ts`)**: Illuminate night/dusk streets with `createStringBokehLights()` and `createPracticalStreetLamp()` (warm glowing bokeh bulbs + balanced PointLights). For abstract time-skip/cognitive bias narration, anchor physical 3D props like `createComicClockBoard3D()`. For cycling/scooter beats, animate `createBicycleRig()` / `createMotorbikeRig()` synced via `setDistance(m)` + `getRiderWorldPos()`.
- **Editorial 2D Characters, Lip-Sync & Locomotion (`src/core/toon.ts`, `src/core/cast.ts`, `src/core/cardshade.ts`)**: `setCardLook("editorial")`, `SKIN_EDITORIAL = "#f0eae0"`, proportional ink weight, synced rim/side tinting via `CHAR.uCharTint`, `CARD_K.uPbrRim`, dynamic blinking (`blinkAt`), phonetic word lip-sync (`speechLipAt(t, words, speaker)` -> `mouthOverride` + `headTilt`), `locomotionPhase()` (zero walk-in-place), and `ride_bike` / `ride_moto` poses.

---

## 6. 15-Item Pre-Render Visual Inspection Checklist (`v2.1.0`)
When reviewing the cloud-rendered `scale=1` contact sheet before launching 20-shard rendering:
1. Continuous grounded horizon to fog distance on all exterior shots (`horizon.center` aligned; zero floating islands / sky gaps under terrain).
2. Real-world layout & safety logic intact (no buildings hugging tracks, gates facing roadways, doors clear of fences/actors).
3. Scripted beat anchors visibly framed (`requiredInFrameProps` unobstructed in shot; visual reveals aligned `<= 3f` to audio cues).
4. Zero white/bloom glare on signboards, posters, or paper characters (`CLIP% < 1.0%`).
5. Handheld props & vehicles proportional (`umbrella >= 2.0x` head width; bicycle/motorbike rigs physically present & ridden when scripted).
6. Zero water clipping or terrace/pier overhang on props and actors.
7. Zero foreground barrier/pole/rail/door-panel occlusion slicing faces or bodies (see §7 for the full framing rules).
8. Enclosed interiors have solid bottom-faced ceilings, architectural trim/wainscoting, and real window openings when looking out.
9. Atmosphere particles readable without obstructing faces (`steam` subtle, `rain_streaks` + `rain_splashes` crisp, `minCamDist` culling active).
10. Strong optical DoF separation (`DOF_RATIO <= 0.72` on MCU/MS shots; background clearly softer than hero subject).
11. Lifted warm film contrast & night practicals (`dark<28 <= 8%`, zero dark neon oversaturation `SAT > 0.50`, warm bokeh lights in night exteriors).
12. Varied continuous camera motion & smooth transitions (`driftCam`, `speakerCloseShot`, `smoothDissolveShots` `xfade: 8–14f`; MCU/MS >= 60% of timeline).
13. Active speaker framed & lip-synced (`speechLipAt` mouth movement + `speakerCloseShot` on all character dialogue lines; head + hat fully in frame at u=0 AND u=1, see §7).
14. Zero walk/pedal-in-place (`locomotionPhase` ties step/crank phase strictly to real XZ displacement).
15. Persistent lower-third watermark + single-chunk word-highlighted subtitles (watermark stays visible across breath gaps and tail frames).

---

## 7. Framing, Text & Time-Varying-Camera Rules (ep07, `v3.3.3`)
Every rule below is a defect class that passed first-build stills and was caught only in later QA rounds. The static gates live in `scripts/qa_camera.mjs` (G1 hard-fails preflight; G2–G6 warn and force a stills verification); the rest is a build-time checklist.

- **`[FOLLOW_TRACK]` (L023, `qa_camera.mjs:G1`)**: `followTrackShot` tracks a genuinely moving actor ONLY. Never add a `+ k*u` drift to a fixed `*_BASE` — the look point ends off a stationary actor and the speaker slides out of frame by u=1 while mid-shot stills still pass. Get shot life from `swayAmp`/handheld + squash + pose cycling instead.
- **`[MACRO_COVERAGE]` (L024, `qa_camera.mjs:G2`)**: A macro is readable only when its identifying feature fills 40–80% of frame height. Aim at the feature (animal HEAD, whole cabinet + context), never the body center. Distance alone is not the rule (the 95/100 champion uses ~1m macros on phone screens) — verify every macro in stills.
- **`[CRASH_ZOOM_END]` (L025, `qa_camera.mjs:G3`)**: Verify crash-zoom framing at u=0 AND u=1. A tight end fov + big pull crops the face at both edges at end state.
- **`[OTS_CROWD]` (L026, `qa_camera.mjs:G4`)**: With a crowd between camera and subject, shoot OVER the crowd (`distBack >= 4.0`, `height >= 2.2`); never through it — a foreground head fills the frame as a giant blurred blob. A lone anchor passes at `distBack` 1.05–1.35, so the rule is conditional on the crowd in the corridor.
- **`[SPEAKER_HEADWEAR]` (L027, `qa_camera.mjs:G5`)**: Speaker close-ups keep head AND hat fully inside the frame at u=0 AND u=1.
- **`[SIGN_BACKFACE]` (L028)**: Every text plane must read correctly from EVERY camera that sees it. A `DoubleSide` `signBoardTex` plane renders mirrored from the back — add a backface clone (same texture, rotated PI around the sign's facing axis, offset ~0.012m behind). NEVER fix one mirrored sign by rotating its whole group/assembly: the group flip moves other objects out of frame and can put geometry across another shot's lens. Minimal-scope fix only: clone the sign, touch nothing else.
- **`[SIGN_IN_FRAME]`**: Keep sign planes fully inside the frame — pull the camera back or shift the sign inward. Signs repeatedly cut at the frame edge ("HAJATAN PAK RT" / "GANG MELATI") read as a framing error, not a style choice; verify in stills.
- **`[TWO_FRAME_SAMPLING]` (L029)**: Sample >= 2 stills per shot (u≈0.15 and u≈0.85) for every time-varying camera (follow-track, crash-zoom, push-in, drift, handheld). Single-frame sampling cannot catch defects that only exist at the ends of a shot. Static shots need 1 frame; moving cameras need 2.
- **`[CUTAWAY_LABELS]` (L031)**: In `neon_box` plaques the main-line text color IS `accentBg` on a near-white glow — always pass a DARK `accentBg` (e.g. `#8a3d16`), never a pale one. Every cutaway label must clear the swept volume of moving elements (wave tubes, pulses) — place labels above the sweep or move the movers behind the label plane.
- **`[FIX_IMPACT]` (L030)**: After ANY world/camera fix, re-verify EVERY shot whose camera can see the changed object — not just the shot the fix was for. A fix is done only when all affected shots are re-still-checked.
- **`[BARE_SIDE_WALL]` (L033)**: A house is detailed ONLY on its front face — the body is one plain-plaster box and every detail (door, windows, roster, dado, posters, lamps) sits at z≈0 facing the street; the side faces (x=±w/2) and back are bare plaster. NEVER frame a bare side wall: when blocking a shot that looks along the gang or from the side, aim at a DETAILED front facade, or shift the camera/subject/angle until the background is a front, a dressed set, or the street vista itself. If a house side is unavoidably exposed (next to a hero lot, a gap, or a street end), that side MUST be dressed — mechanism (L035): pass `sideDetail: "both"` to `createVillageStreet` (or `"left"`/`"right"`/`"both"` to a single `createModularBuilding`); it adds a barred side window + roster vent + checker dado + plaster lis, default `"none"` so shipped episodes are untouched. NEVER skip wall dressing with a bare "afraid it will float" excuse — anchor decals to facades whose positions come from street zoning (`wallFaceDist` / `heroLots`), or dress the side structurally. In stills QA, audit the BACKGROUND, not just the subject: flag any single blank plaster plane covering >~25% of the frame.
- **`[EXPRESSION_PER_BEAT]` (L034)**: An 18-value expression system exists in `src/core/toon.ts` (`Expr` + `FACE` table: eyes/brows/mouth per expr) — the defect is never USING it per beat. Every on-screen hero/listener MUST change `expr` at least once per beat/dialogue clause; never one frozen expr for a whole shot. Resolve it with `exprAtBeat(t, shotStartSec, [{ afterSec, expr }])` for scripted beats or `speakingExpr(t, WORDS, speaker, speakingExpr, idleExpr)` for dialogue, and ALWAYS forward the resolved expr into `bodyFront`/`bodySide` — never write a pose-cycle helper that returns pose+squash only (that exact helper is what froze every face in ep07). While a character speaks, ALSO pass `speechLipAt(t, WORDS, speaker).mouth` as `mouthOverride`, and the actor Pool `key` MUST include the resolved expr or the Pool serves the stale cached face. Expr switches are hard cuts at beat boundaries (no morph/blendshape — faces are Canvas2D pen drawings, not meshes). Use ONLY the 18 valid `Expr` values. In stills QA, audit the FACE: sample >= 2 stills per dialogue shot and confirm eyes/brows/mouth visibly differ between beats.
- **`[LIPSYNC_WIRING]` (L036, `scripts/qa_lipsync.mjs`)**: Lip-sync is THREE wirings, not one call — ep07 had the mechanism (`speechLipAt`) and a `words.json` perfectly aligned to the final voice, yet shipped a frozen mouth because `world.ts` wired NONE of them. Every on-screen speaker MUST have (1) a `speechLipAt`/`lipSyncAt` call, (2) its cue passed as `mouthOverride` on the body draw, and (3) its mouth in the actor Pool cache `key` (a mouth missing from the key never visibly moves — the Pool serves the cached texture). Use the shared helper `lipSyncAt(t, WORDS, speaker)` from `src/core/cast.ts`: it returns `{ cue, key, mouth }` in one call so the three cannot drift apart. The narrator is voice-only (no body) and is exempt — never wire a narrator cue onto an on-screen character. Timing source of truth is ALWAYS `words.json` generated against the FINAL `voice.wav` (never re-derive timing from shot/beat tables or a stale `words.json`); `speechLipAt` returns a closed mouth (`"dash"`) while idle and ignores punctuation-only tokens (`"—"`). Gate `qa_lipsync.mjs` hard-fails an unwired speaker, a missing override/key, a word interval silent in `voice.wav`, speech energy inside an inter-word gap, or a mouth that never opens mid-word (calibrated: passes all 8 delivered episodes; the 3 pre-lip-sync episodes are grandfathered to WARN). In stills QA, audit the MOUTH: one still mid-word (mouth OPEN, shape following the vowel) and one still in a pause (mouth CLOSED) per dialogue shot.
