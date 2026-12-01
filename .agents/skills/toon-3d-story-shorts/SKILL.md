---
name: toon-3d-story-shorts
description: >-
  Use when creating, scripting, staging 3D worlds and characters, debugging visual quality,
  mixing adaptive audio, or cloud-rendering 1080x1920 30fps animated toon story shorts with
  Remotion and Three.js.
license: MIT
metadata:
  version: "2.1.0"
  format: "1080x1920@30fps"
  render_mode: "cinematic_pbr"
---

# Toon 3D Story Shorts (`1080x1920`, `30 fps`)

Produce original vertical animated story shorts in a **2D-editorial-characters-in-3D-PBR-worlds** pipeline (Remotion + Three.js + Postprocessing + Python `-14 LUFS` audio mastering). This skill bundles the full tuned L1 engine (`templates/src/core/`), deterministic QA gates (`templates/scripts/`), and cloud rendering workflows (`templates/workflows/`).

---

## Step 0: Bootstrap Workspace (New or Outdated Repos)

If the target project is new or missing `src/core/horizon.ts`, `src/core/sceneBlueprint.ts`, or `scripts/qa_breakdown.mjs`, install the tuned engine into the project root before coding:

```bash
python <this-skill-dir>/scripts/bootstrap_workspace.py --target .
npm install
```

- `--target .` copies tuned L1 engine modules (`src/core/*`), deterministic QA/TTS/audio scripts (`scripts/*`), GitHub Actions CI workflows (`.github/workflows/*`), and starter configs (`package.json`, `tsconfig.json`, `eslint.config.mjs`, `remotion.config.ts`) without overwriting existing `src/series/` episodes.
- By default it also downloads the 1K CC0 **Poly Haven** HDRIs and PBR texture sets into `public/pbr/` (pass `--skip-assets` in offline tests).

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

### 3. Expressive Voiceover & Mixed Score (`-14 LUFS`, 48 kHz)
1. Author `src/series/<slug>/voice/lines.json` with phrase styles (`hook`, `narrate`, `amused`, `intense`, `soft`, `wonder`, `punchline`, `dialogue`), distinct speaker timbres (`ensure_speaker_timbre_diversity()` auto-separates Edge speaker collisions), and genuine comedic/narrative breathing pauses (`0.18–0.45s` on beat turns for `LRA >= 3.0 LU`; never crush with `atempo`).
2. Generate clean broadcast-EQ TTS (`<250Hz` mud removed, `2.8kHz` presence lifted, `cent_hz ~2100–2500 Hz`) + exact word timings:
   ```bash
   # Free tuning mode (Edge Neural + automatic formant speaker separation):
   python scripts/tts_engine.py src/series/<slug>/voice/lines.json --engine edge \
     --out-wav src/series/<slug>/voice/voice.wav --out-words src/series/<slug>/voice/words.json
   # Production mode (ElevenLabs multi-speaker native voices; reads ELEVENLABS_API_KEY from gitignored `.env`):
   python scripts/tts_engine.py src/series/<slug>/voice/lines.json --engine elevenlabs \
     --out-wav src/series/<slug>/voice/voice.wav --out-words src/series/<slug>/voice/words.json
   ```
   > **Secret Safety**: Store `ELEVENLABS_API_KEY` ONLY in gitignored `.env` (never commit keys into `lines.json`, `scripts/`, or workflows).
3. Source CC0/permissive SFX cleanly (e.g., using a Freesound skill/API or local procedural foley in `scripts/audio_core/sfx_gen.py`), author `src/series/<slug>/audio/audio_plan.json` with narrative `sections[]`, and master to `-14.2 LUFS` / `<= -1.0 dBTP` (`Voice -14.6 LUFS`, `Music -24.5 LUFS` ducking `-5.5 dB` -> `~-30 LUFS` under speech, `SNR ~14–16 dB`, 4× oversampled true-peak limiter):
   ```bash
   python scripts/audio_core/hybrid_mix.py --plan src/series/<slug>/audio/audio_plan.json \
     --voice src/series/<slug>/voice/voice.wav --words src/series/<slug>/voice/words.json \
     --out src/series/<slug>/audio/mix.wav
   ```

### 4. Scene Assembly (`src/series/<slug>/world.ts`, `story.ts`, Composition)
- **Visual Mode & Auto Portrait DoF**: Use `<ShortComposition renderMode="cinematic_pbr" toneMapping="agx" resolveShotProfile={(id) => AUDIT.synthesizedMoods[id]?.profile} />` (`src/core/ShortComposition.tsx`). v2.1 auto-computes thin-lens shallow bokeh (`computeAutoDofCInf`, target `DOF_RATIO ~0.35–0.65`) and lifted warm film blacks (`dark<28 <= 8%`). Use `smoothDissolveShots()` (`xfade: 8–14f`) and `driftCam()` / `speakerCloseShot()` instead of rapid hard-cut snaps.
- **World Grounding & Dressing**: Load CC0 1K HDRIs/PBR via `preloadAssetPack()`, wrap every outdoor set in `createHorizonEnvironment()` (`220m`, aligned `center`), reuse/customize kits in `src/core/dressing.ts`, `src/core/vehicles.ts` (`createBicycleRig`, `createMotorbikeRig`), `src/core/practicals.ts` (`createStringBokehLights`, `createPracticalStreetLamp`, `createComicClockBoard3D`), and `src/core/foliage.ts`.
- **Atmosphere & Lighting**: Drive lighting through `applyPBRShotLighting(..., { profileOverride: mood.profile })`, illuminate dusk/night streets with practical warm bokeh string lights (`createStringBokehLights`) so night luminance stays crisp without shadow crush, and spawn layered particles via `createMoodAtmosphere()` (`minCamDist >= 1.5–2.0m`).
- **Editorial Characters, Lip-Sync & Locomotion**: Use `setCardLook("editorial")`, `SKIN_EDITORIAL`, `editorial: true`, phonetic lip-sync `speechLipAt(t, WORDS, speaker)` -> `mouthOverride` + `headTilt`, distance-locked `locomotionPhase()` (zero walk-in-place), `ride_bike` / `ride_moto` poses paired with `vehicles.ts` rigs, canonical prop scales (`CANONICAL_PROP_SCALE`), weathered matte signboards (`weathered: true`, bg `#b0a388`, `roughness: 0.9`), and `resolveCameraOcclusion()`.

### 5. Preflight QA, Cloud Stills Grid (`scale=1`), & Sharded Render
1. Run full local static + deterministic verification:
   ```bash
   python -u scripts/check_and_render.py --slug <slug> --comp <CompId> --stage preflight
   ```
2. Commit and push to GitHub, then trigger Cloud Stills QA at full resolution (`scale=1`):
   ```bash
   gh workflow run render-stills.yml -f comp=<CompId> -f frames="30,150,300,450,600,900,1200,1500" -f scale=1
   ```
3. Download artifacts, inspect metrics and visual grid (`qa_stills.py` checks `DOF`, `DARK%`, `WARM`, `SAT`, `CLIP%`, `ADJ_MAD` + `build_contact_sheet.py`):
   ```bash
   gh run download <run_id> -n stills -D out/qa/<slug>/stills
   python scripts/qa_stills.py out/qa/<slug>/stills
   python scripts/build_contact_sheet.py out/qa/<slug>/stills out/qa/<slug>/sheet.jpg --cols 5
   ```
4. Visually inspect the rendered contact sheet and any suspect closeups against the 15-item checklist in [references/L1_QUALITY_CONTRACT.md](references/L1_QUALITY_CONTRACT.md). Only after **all visual, grounding, logic, and audio checks pass**, launch the 20-shard cloud render (`crf=18` default yields crisp `~40–75 MB` output instead of `380 MB` bloat):
   ```bash
   gh workflow run render-sharded.yml -f comp=<CompId> -f frame_start=0 -f frame_end=<TOTAL_MINUS_1> \
     -f scale=1 -f crf=18 -f shards=20 -f concurrency=2 \
     -f audio_path=src/series/<slug>/audio/mix.wav -f out_name=<slug>-1080p.mp4
   ```
5. Download the stitched MP4 artifact and run `python scripts/short_qa.py` to confirm zero dropped frames, `DOF` separation, `dark<28 <= 8%`, vocal spectral clarity, `LRA >= 2.8 LU`, and `-14 LUFS` / `<= -1.0 dBTP` broadcast loudness.
