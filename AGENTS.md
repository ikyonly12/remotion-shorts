# Toon 3D Story Shorts — Workspace Rules

This workspace (`remotion-shorts`) uses the **Toon 3D Story Shorts** pipeline (`toon-3d-story-shorts` skill + `freesound` skill), rendered via **Remotion + Three.js (`@remotion/three`) + React Three Fiber + Postprocessing** and mastered via Python audio stems (`-14 LUFS`, 48 kHz).

## Strict Pipeline Isolation & Cloud-Only Rendering
- **Zero Local Rendering (MANDATORY)**: NEVER run `renderStill`, `renderMedia`, `remotion render`, `remotion studio`, or `scripts/render-still.mjs` locally on this machine. Local checks are strictly limited to lightweight static verification (`npx tsc --noEmit`, `npx eslint`, Python TTS/audio stem generation).
- **Cloud Rendering & Cloud Still QA**: All WebGL/Three.js rendering (both keyframe stills via `.github/workflows/render-stills.yml` and full `1080×1920` video via `.github/workflows/render-sharded.yml` with `20` shards × `2` tabs = `40` parallel Chromium workers) MUST execute on GitHub Actions.
- **Zero `lemo-opuscar` coupling**: This workspace is completely independent of `lemo-opuscar`. Do NOT apply `lemo-opuscar` protocols, 6-stage photoboards, `film-director` subagents, or `lemo-opuscar` constraints here.
- **Target Format**: Vertical `1080×1920` (`30 fps`), scaled at `1.0` unless explicitly requested otherwise.
- **Language Flexibility**: Supports both **Bahasa Indonesia** and **English**, matching narration, dialogue, world signage, and dynamic word-highlighted lower-third subtitles (`Subtitles.tsx`).
- **Zero Hardcoded Story/Cast/World & Strict Per-Video Isolation**:
  - Every new video MUST live in its own completely separate folder named after its title/slug (`src/series/<judul-slug>/`), containing its own `SCRIPT.md`, `voice/`, `audio/`, `story.ts`, `world.ts`, and composition entry.
  - NEVER edit, merge into, or overwrite any previous video's folder (`src/videos/bridge/`, `src/videos/town/`, `series/lampu/`, or any existing `src/series/<old-slug>/`). Only register the new composition in `src/Root.tsx`.
- **Living Component Library (`src/core/`) & Anti-Repetition Rule**:
  - Consult `src/core/CATALOG.md` before building a new episode.
  - If the script fits an existing element in `src/core/`, reuse it to save tokens — **but NEVER copy it identically** (always vary palette, proportions, textures, weathering, lighting, or details so viewers never feel visual repetition).
  - If the script needs any prop, biome, creature, shader, or animation NOT yet in `src/core/`, build it **from scratch (`0`)** for the episode, then promote the generalized reusable version into `src/core/` and document it in `src/core/CATALOG.md` so the library grows richer with every episode.
- **Default V2 Production Brain (`cinematic_pbr` + Editorial 2D)**:
  - New episodes default to `renderMode="cinematic_pbr"` (`ShortComposition`), `toneMapping="agx"`, `WorldNormalPass` + `SSAOEffect`, Poly Haven CC0 1K PBR textures (`public/pbr/`) + `canvasToPBRMaps` + `applyPBRShotLighting` (HDRI IBL via `PMREMGenerator` + tight `fogNear`/`fogFar` horizon haze, zero `InkPass` world black outlines), real Kenney `.glb` InstancedMesh vegetation, non-placeholder broadcast/UI screens (`createPBRTVSet`), near-camera particle/rain culling (`minCamDist >= 1.8m`), and `editorial: true` characters (`SKIN_EDITORIAL`, `setCardLook("editorial")`).
  - Camera choreography MUST use 3-layer depth framing (`corridorPerspectiveShot`, `lowForegroundShot`, `overShoulderShot`, `macroInsertShot`) with genuine angle diversity (verified by `scripts/qa_camera.mjs`), real `LensBlur` DOF (`cInf = 3.5..6.5`), and pre-render pixel QA (`scripts/qa_stills.py`).
- **Voiceover & Dynamic Score Standard**: Never apply destructive `atempo` speedup. Use `scripts/tts_engine.py --engine edge` (`story_style` + mood prosody + `rubberband` weights + organic inhales) during tuning or multi-line ElevenLabs (`Zephlyn`/`Mawar`/`Jarnathan`/`Lauren`) in production, and drive `scripts/audio_core/music_presets.py` with plot `sections[]` (`hook`, `groove`, `drop`, `tense`, `peak`, `payoff`).
- **Cloud Sharded Rendering**: Production renders run via GitHub Actions `.github/workflows/render-sharded.yml` (`20` shards × `2` tabs = `40` parallel Chromium workers on 4-vCPU runners with SwiftShader ANGLE + audio muxing).
