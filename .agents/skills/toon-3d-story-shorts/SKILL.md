---
name: toon-3d-story-shorts
description: >-
  Use when creating, scripting, staging 3D worlds and characters, debugging visual quality,
  mixing adaptive audio, or cloud-rendering 1080x1920 30fps animated toon story shorts with
  Remotion and Three.js.
license: MIT
metadata:
  version: "3.1.0"
  format: "1080x1920@30fps"
  render_mode: "cinematic_pbr"
  learning_automation: "auto-evolve"
  asset_acquisition: "autonomous-cc0"
---

# Toon 3D Story Shorts (`1080x1920`, `30 fps`, Self-Evolving v3.1)

Produce original vertical animated story shorts in a **2D-editorial-characters-in-Blender-grade-3D-PBR-worlds** pipeline (Remotion + Three.js + Poly Haven & AmbientCG CC0 glTF/PBR/Decals + Postprocessing + ElevenLabs Character Casting + Python `-14 LUFS` mastering + Automated **Learning by Experience** + **Autonomous CC0 Asset Acquisition**).

---

## Step 0: Pre-Production Recall & Autonomous Asset Acquisition Decision Tree (MANDATORY)

Before writing a single line of 3D code for a new episode:

1. **Run Experience Recall** (loads weighted lessons, anti-repetition locks & surprise recommendations):
   ```bash
   python scripts/learn_from_episode.py --mode recall --slug <new-slug>
   ```
2. **Write `SCRIPT.md` FIRST (NEVER design a story around existing library props!)** — extract the script's real setting (`settingType`), unique structures (`contextualStructures[]`), and hero props/surfaces/moods.
3. **Autonomous Asset Acquisition Decision Tree** (for EVERY structure, prop, texture, or decal needed by the script):
   - **Check Local Library First**: inspect `public/models/MANIFEST.json` (61+ installed Poly Haven glTFs, 21+ PBRs, 11+ HDRIs, 6+ AmbientCG Decals) and `src/core/CATALOG.md`.
   - **Found Locally & Context Fits?** -> Reuse **ONLY with variation** (different archetype, palette, tint, layout, seed — NEVER copy-paste identical houses or last episode's archetype).
   - **Missing Locally (New Story Context / Prop / Texture / Wall Decal)?** -> **IMMEDIATELY search & auto-download from the 2,773+ CC0 Poly Haven + AmbientCG Tier 2 Catalog** and auto-promote into TypeScript (`src/core/glbRegistry.ts`) + `experience/CHANGELOG.md`:
     ```bash
     # Search bilingual Indonesian/English across 2,773+ CC0 models, PBRs, HDRIs & Decals:
     python scripts/fetch_cc0_assets.py --search "<kata kunci cerita>" --type models
     # Autonomous one-shot acquire -> downloads missing CC0 assets, updates MANIFEST + LICENSES + glbRegistry.ts + CHANGELOG:
     python scripts/fetch_cc0_assets.py --auto-acquire "<setting & hero keywords>" --max-models 3 --max-pbr 1 --max-decals 1
     ```
   - **Hyper-Specific Indonesian / Story Prop Not Found on Any CC0 API** (e.g., *gerobak mie ayam*, *becak*, *angkot*, *kentongan*, *motor matic*)? -> **Build Sculpted 3D From Scratch** (`ExtrudeGeometry`/`LatheGeometry`/`TubeGeometry` + Poly Haven PBR maps, ZERO raw BoxGeometry slabs!) -> promote generalized builder into `src/core/` -> document in `src/core/CATALOG.md` -> sync skill!
4. **Hard Anti-Laziness Compiler Gates (`scripts/check_and_render.py --stage preflight`)**:
   Every new episode is **hard-blocked (`exit 1`)** if it fails any of the 5 v3.1 gates:
   - `[LEDGER_REPEAT_BLOCK]`: forbids missing `worldContext` or repeating `villageArchetype` / `(archetype, timeMood)` from the last 2 episodes.
   - `[SCRIPT_TO_WORLD_FIT]`: scans `SCRIPT.md` setting domains (*bengkel, pasar, warung, sekolah, sungai/pantai, sawah/kebun, proyek*) and blocks generic fallback if `world.ts`/`breakdown.ts` lacks matching contextual structures/CC0 assets.
   - `[NO_CLONE_HOUSES]`: blocks lazy `createPBRHouse()` clone loops — mandates `createVillageStreet()` / `createModularBuilding()` or bespoke contextual buildings.
   - `[NOVELTY_AND_CC0_QUOTA]`: requires active `placeCC0Model()` / `createPBRDecal()` / `createVillageStreet()` AND `worldContext.newAssetsAdded.length >= 1`.
   - `[V3_CRAFT_HARD_GATE]`: runs `tts_engine.py --check-casting`, requires `>= 4` Camera Grammar v3 angle families + `>= 1` `cutawayBrollShot`, and `idleBreath()` + `>= 3` expressive `ArmPose` states.

- If bootstrapping a brand-new repository:
  ```bash
  python <this-skill-dir>/scripts/bootstrap_workspace.py --target .
  npm install
  python scripts/fetch_cc0_assets.py --build-index --install-pack tier1_full --register-ts
  ```

---

## Non-Negotiable Production Rules

1. **Zero Local WebGL Rendering**: NEVER run `renderStill`, `renderMedia`, `remotion render`, `remotion studio`, or `scripts/render-still.mjs` locally unless explicitly testing on hardware with GPU support in a separate workflow. Standard QA & rendering run on GitHub Actions (`render-stills.yml` at `scale=1`, then `render-sharded.yml`).
2. **Strict Per-Episode Folder Isolation**: Every new short lives solely in `src/series/<slug>/` (`SCRIPT.md`, `breakdown.ts`, `story.ts`, `world.ts`, `voice/`, `audio/`). Never modify or merge into existing episodes (`src/videos/*`, older `src/series/*`). Only register the new `<Composition>` in `src/Root.tsx`.
3. **Zero Hardcoded Story / Location Lock-In**: Keep `src/core/` parametric and reusable. Never bake episode character names, specific town names, or story captions into L1 files.
4. **Living Component Library (`src/core/`) & Anti-Repetition**: Check [references/CATALOG.md](references/CATALOG.md) (or `src/core/CATALOG.md`). Reuse existing structural kits when fitting—always varying palette, layout, weathering, and lighting mood—or build new reusable primitives from scratch and promote them back into `src/core/`.
5. **No Floating-Island Horizons ("No Sky Under Terrain")**: Every exterior camera angle MUST ground continuously out to `>= 140m` (recommended `200–220m`) via `createHorizonEnvironment()` (`src/core/horizon.ts`) + below-horizon skybox fade via `applyPBRShotLighting()`.
6. **Real-World Spatial Logic & Prop Contracts**: All props, buildings, railings, and camera shots MUST pass `validateAndSnapProps` (`src/core/propContract.ts`) and `validateStoryBreakdown` (`src/core/sceneBlueprint.ts`) before rendering—blocking water clipping, deck overhang, structural intersection with active rail/road hazard corridors, pale `#ffffff` unlit signs, tiny handheld props (`umbrella >= 2.0x` head width), and camera frustums that miss scripted story anchors (`requiredInFrameProps`).
7. **Bilingual Flexibility (`en` | `id`)**: Ask or match the user's language (**English** or **Bahasa Indonesia**) across voiceover, world signage, and lower-third subtitles (`Subtitles.tsx`).

---

## End-to-End Production Workflow

Read [references/L1_QUALITY_CONTRACT.md](references/L1_QUALITY_CONTRACT.md) and [references/NARRATIVE_AND_AUDIO.md](references/NARRATIVE_AND_AUDIO.md) before authoring scenes or scripts.

### 1. Script & Story Structure (`src/series/<slug>/SCRIPT.md`)
- Author a crisp 55–75s spoken script (~160–220 words): **Hook (0–4s paradox)** → **Setting & Escalation (3–5 beats)** → **Pivot ("You see / Ternyata...") + Visual Analogy** → **Callback / Ironic Payoff**.
- Note any factual citations at the top of `SCRIPT.md`.

### 2. Orthogonal Story Breakdown (`src/series/<slug>/breakdown.ts`)
Design the episode cleanly along two orthogonal axes before writing 3D scene code:
- **Axis A (`LocationBible`)**: Physical layout only—`horizon: { biome, terrainRadiusM: 220 }`, `surfaces: SurfaceZone[]`, `hazardCorridors`, `heroProps`, `ambientProps`, `baseMaterialPalette`, and `hazardWatchlist`. Snap props strictly inside solid `deck`/`terrace`/`ground` bounds using `snapOnSurface()`.
- **Axis B (`MoodInput` → `MoodRecipe`)**: Synthesize lighting, fog, clouds/stars, color grade, puddle wetness, particles, and audio mood per beat dynamically from `{ timeOfDay, weather, tone, indoor, hasWarmSource, hasSteamCue }` using `synthesizeMoodRecipe()`.
- **Script-to-Visual & v2.1 Lock**: For each `StoryBeat`, populate `requiredInFrameProps`, `speakingActor` (`isDialogue: true` enforces MCU/MS framing via `speakerCloseShot()`), `audioCueFrame` / `visualCueFrame` (`<= 3f` tolerance), `actorMotions` (blocks walk/pedal-in-place via `locomotionPhase()`), `doorClearances`, and `requiredCoreAssets` (forces building missing vehicle/tool rigs from scratch into `src/core/`). Run `validateStoryBreakdown(BREAKDOWN)` + `node scripts/qa_breakdown.mjs src/series/<slug>/breakdown.ts`.

### 3. Multi-Voice Character Casting & Mixed Score (`-14 LUFS`, 48 kHz)
1. Author `src/series/<slug>/voice/lines.json` using the **v3.0 Character Casting Matrix** (`scripts/tts_engine.py`): NEVER assign calm audiobook voices (`id_male_alt`/`id_male_warm`/`id_female`) to angry, gossip, elderly, or energetic dialogue. Use authentic Indonesian character voices synced to your ElevenLabs library (`--sync-character-voices`): `id_ibu_sepuh` (`Mama Mini`), `id_ibu_gosip` (`Arirang`), `id_bapak_tegas` (`Tigor`), `id_bapak_jawa` (`Alul`), `id_sesepuh_jawa` (`Dk Tirta`), `id_pemuda_enerjik` (`Ryan`), `id_warga_heboh` (`Arsal`), paired with expressive acting moods (`angry`, `gossip`, `shock`, `elder_chill`, `whisper_conspire`).
2. Validate casting fit (`--check-casting`), then synthesize TTS + exact word timings:
   ```bash
   python scripts/tts_engine.py src/series/<slug>/voice/lines.json --check-casting
   python scripts/tts_engine.py src/series/<slug>/voice/lines.json --engine elevenlabs \
     --out-wav src/series/<slug>/voice/voice.wav --out-words src/series/<slug>/voice/words.json
   ```
   > **Secret Safety**: Store `ELEVENLABS_API_KEY` ONLY in gitignored `.env` (never commit keys into `lines.json`, `scripts/`, or workflows).
3. Source CC0/permissive SFX cleanly (`freesound` or `scripts/audio_core/sfx_gen.py`), author `audio/audio_plan.json` with dynamic `sections[]`, and master to `-14.2 LUFS` / `<= -1.0 dBTP` (`SNR ~14–16 dB`):
   ```bash
   python scripts/audio_core/hybrid_mix.py --plan src/series/<slug>/audio/audio_plan.json \
     --voice src/series/<slug>/voice/voice.wav --words src/series/<slug>/voice/words.json \
     --out src/series/<slug>/audio/mix.wav
   ```

### 4. Blender-Grade World Building, Expressive Acting & Cinema Camera v3
- **Non-Repetitive Regional Village World (`src/core/architecture.ts` + `src/core/glbRegistry.ts`)**: NEVER copy-paste identical `createPBRHouse` boxes across a street or across episodes. Select an unused `VillageArchetype` (`gang_padat_kota`, `kampung_jawa_tradisional`, `perumahan_lama_80an`, `kampung_pesisir_panggung`, `desa_lereng_gunung`) via `createVillageStreet()` mixing `>= 3` modular building types (1F classic roster, 2F kontrakan, limasan, wood stilt, warung shophouse, kiosk), intimate `3.2–4.2m` alley proportions, and real downloaded Poly Haven CC0 glTF props (`placeCC0Model`).
- **Sculpted Vehicles & Ambient Life (`src/core/vehicles.ts` + `src/core/ambientLife.ts`)**: Use sculpted beveled `createMotorbikeRig`, `createClassicCarRig`, `createBicycleRig` (zero raw BoxGeometry slabs!) and breathe life into every scene with `createKampungCat`, `createSwayingLaundry`, and `createVolumetricLightCone`.
- **2D-in-3D Character Integration & Zero-Stasis Acting (`src/core/cast.ts` + `src/core/toon.ts`)**: Every 2D editorial actor automatically casts a real directional 3D shadow (`castShadow = true` via alpha-tested `customDepthMaterial`). Drive expressive physical acting with `idleBreath(t, seed)` (0% frozen listeners!) + 13 `ArmPose` states (`arms_crossed`, `lean_work`, `two_hand_hold`, `gossip_whisper`, `shrug`, `head_scratch`, `hands_up_shock`, `facepalm`, `laugh_bounce`, `peek_lean`, `point`, `akimbo`, `idle`) + `speechLipAt()` + `locomotionPhase()`.
- **Dynamic Cinema Camera Grammar v3 (`src/core/camera.ts`)**: Target `16–24` shots across `>= 4` distinct angle families (`corridorPerspectiveShot`, `lowRevealShot`, `dutchActionShot`, `foregroundFrameShot`, `overShoulderShot`, `macroInsertShot`, `craneSweepShot`, `whipPanMix`) PLUS at least **1 creative surprise Cutaway/B-Roll shot (`cutawayBrollShot`)**.
- **Lean High-Realism Encoding**: Keep temporal per-frame `GrainEffect` OFF (`grain: false` default in `ShortComposition.tsx`) so 60–70s 1080p MP4s stay **`<= 55 MB` (`<= 7.0 Mbps`)** while cleaner and sharper.

### 5. Preflight QA, Cloud Stills Grid, Sharded Render & Automatic Post-Episode Learning
1. Run full local static + deterministic verification:
   ```bash
   python -u scripts/check_and_render.py --slug <slug> --comp <CompId> --stage preflight
   ```
2. Commit, run staged-diff secret audit (`0` secrets), push, run Cloud Stills QA (`render-stills.yml`, `scale=1`), inspect `sheet.jpg`, then launch Cloud 20-shard render (`render-sharded.yml`, lean broadcast pass `<= 55 MB`).
3. Download the stitched MP4 and run `python scripts/short_qa.py <mp4> out/qa/<slug>/mp4_qa`.
4. **MANDATORY Post-Episode Auto-Learning (Closes the Self-Evolving Loop)**:
   ```bash
   python scripts/learn_from_episode.py --mode learn --slug <slug> \
     --mp4 out/final/<slug>/<slug>-1080p.mp4 --qa-dir out/qa/<slug>/mp4_qa \
     --archetype <archetype> --time-mood <mood> --surprises "<dev1>,<dev2>" --auto-sync
   ```
   When the user gives critiques, immediately ingest them so the skill permanently evolves:
   ```bash
   python scripts/learn_from_episode.py --mode feedback --slug <slug> \
     --category <cat> --severity critical --note "<critique>" --auto-sync
   ```
