---
name: toon-3d-story-shorts
description: >-
  Use when creating, scripting, staging 3D worlds and characters, debugging visual quality,
  mixing adaptive audio, or cloud-rendering 1080x1920 30fps animated toon story shorts with
  Remotion and Three.js.
license: MIT
metadata:
  version: "3.2.0"
  format: "1080x1920@30fps"
  render_mode: "cinematic_pbr"
  learning_automation: "auto-evolve"
  asset_acquisition: "autonomous-cc0"
  cross_llm_portable: "true"
---

# Toon 3D Story Shorts (`1080×1920`, `30 fps`, Systemic Reality Engine v3.2)

Produce original vertical animated story shorts in a **2D-editorial-characters-in-Blender-grade-3D-PBR-worlds** pipeline (Remotion + Three.js + Poly Haven & AmbientCG CC0 glTF/PBR/Decals + Commercial-Safe CC0 SFX + Voice DSP + ElevenLabs Character Casting + Python `-14.2 LUFS` mastering + Real-3D `Box3` Physics QA + Automated **Learning by Experience** + Mandatory **Multimodal MP4 Critique**).

> **CRITICAL FOR ANY LLM IN A NEW SESSION OR NEW REPOSITORY**:
> Read [references/LLM_EXECUTION_PLAYBOOK.md](references/LLM_EXECUTION_PLAYBOOK.md) FIRST! It contains exact bootstrap commands, copy-pasteable v3.2 API patterns, the 15-item anti-pattern rejection table, and the exact exit-code-0 preflight + multimodal MP4 critique protocol.

---

## Step 0: Bootstrap (If New Repo), Experience Recall & Autonomous Asset Acquisition

1. **If bootstrapping a brand-new repository** (copies `src/core/`, `scripts/`, `experience/`, `workflows/`, `public/models/` & `public/sfx/` manifests, and configs):
   ```bash
   python <this-skill-dir>/scripts/bootstrap_workspace.py --target .
   npm install
   python scripts/fetch_cc0_assets.py --build-index --install-pack tier1_full --register-ts
   ```
2. **Run Experience Recall FIRST** (prints active weighted lessons `L001–L017`, forbidden archetype/mood repeats & creative surprise recommendations):
   ```bash
   python scripts/learn_from_episode.py --mode recall --slug <new-slug>
   ```
3. **Write `SCRIPT.md` FIRST** — derive setting, unique buildings, hero props, signage styles, and audio needs strictly from the story (NEVER warp a story to fit generic templates).
4. **Autonomous CC0 Asset & Commercial-Safe SFX Acquisition**:
   - **3D Models / PBR / Decals**: check `public/models/MANIFEST.json` & [references/CATALOG.md](references/CATALOG.md). If missing locally, auto-acquire from the 2,773+ CC0 Poly Haven + AmbientCG Tier 2 catalog:
     ```bash
     python scripts/fetch_cc0_assets.py --auto-acquire "<setting & hero keywords>" --max-models 3 --max-pbr 1 --max-decals 1
     ```
     Respect `CC0_RESTRICTED_CULTURE_TAGS` (`checkPropCulturalFit`) so Western cafe/highway assets never leak into rural Indonesian kampung worlds. For hyper-specific local props not on CC0 APIs, sculpt with `ExtrudeGeometry`/`LatheGeometry`/`TubeGeometry` (zero raw BoxGeometry slabs) and promote into `src/core/`.
   - **Commercial-Safe YouTube SFX (`public/sfx/`)**:
     ```bash
     python scripts/fetch_cc0_sfx.py --list
     python scripts/fetch_cc0_sfx.py --search-wikimedia "<real sound query>"
     ```
     Use ONLY `CC0-1.0` / `Public-Domain` / `CC-BY-4.0` (w/ credit) audio — NEVER `CC-BY-NC` or `Sampling+`. Note: `intent: "real_world"` sounds MUST use real CC0 recordings, while intentional fake recordings / speaker gags (`intent: "comedic_gag" | "speaker_recording"`) are explicitly allowed!

---

## Non-Negotiable Production & Systemic Prevention Rules (`v3.2.0`)

1. **Zero Local WebGL Rendering**: NEVER run `renderStill`, `renderMedia`, `remotion render`, `remotion studio`, or `scripts/render-still.mjs` locally. All WebGL stills (`render-stills.yml`, `scale=1`) and full 1080p renders (`render-sharded.yml`, 20 shards × 2 tabs, `grain: false`, `<= 55 MB`) execute on GitHub Actions.
2. **Strict Per-Episode Folder Isolation**: Every new episode lives solely in `src/series/<slug>/` (`SCRIPT.md`, `breakdown.ts`, `story.ts`, `world.ts`, `voice/`, `audio/`). Never edit or overwrite previous episodes (`src/videos/*`, older `src/series/*`). Only register the new `<Composition>` in `src/Root.tsx`.
3. **Zero Cloned Green-White Signboards (`[V3.2_SIGNAGE_ANTI_CLONE]`)**: ALWAYS pass explicit `style` to `signBoardTex()` (`spanduk_warung`, `papan_kayu_cat`, `papan_kapur`, `seng_jadul`, `neon_box`, `poster_kertas`; `plang_rt_rw` strictly for civic RT/RW boards). Use `wallArtworkTex()` for interior paintings and `clockFaceTexAt(key, worldClockTime)` so all clocks agree!
4. **Urban Road Right-of-Way Zoning (`[ROAD_RIGHT_OF_WAY]` & `[ROAD_RIGHT_OF_WAY_3D]`)**: NEVER place buildings/warungs/kiosks in the middle of an active road carriageway! Use `createVillageStreet({ reserveHeroLot, layout })` and bind `street.zoning.roadCorridor` into `LocationBible.hazardCorridors` (`roadZoningApplied: true`).
5. **Real-3D Collision, Room Shell & Zero-Floating (`scripts/qa_scene_physics.mjs`)**: Use `createPBRRoomShell({ roomType: "empty_shell" | "bedroom" })` so CC0 furniture never double-stacks and bedrooms have real beds; ensure zero floating bulbs/roofs/sachets, realistic indoor dust sizes (`<= 0.016`), and zero props inside display cases.
6. **2D→3D Character Realism & Continuity**:
   - Use `bodyBack()` whenever riding away from camera (`hat: "helmet"` on motorbikes) or facing buildings away from camera.
   - Use `sleep_lying` / `sleep_desk` for sleeping, `attachPropToActorSocket()` for handheld 3D props (megaphones/tools), `poseAtBeat()` (`<= 2.2s` pose hold), `groundY` for grounded blob shadows, `actorShadow: true` across day/night/indoor, and `stateTransitions` + `propTimelines` in `breakdown.ts` so sleeping actors stay asleep in background shots and vehicles never teleport!
   - Use hard cuts (`xfade: 0`) across location changes (`[TRANSITION_GHOSTING]`) and validate `passiveActors` against `[EDGE_CROP_ACTOR]`.
7. **Bilingual Flexibility (`en` | `id`)**: Match the user's language across narration, dialogue, signage, and `Subtitles.tsx`.

---

## End-to-End Production Workflow

Read [references/LLM_EXECUTION_PLAYBOOK.md](references/LLM_EXECUTION_PLAYBOOK.md), [references/L1_QUALITY_CONTRACT.md](references/L1_QUALITY_CONTRACT.md), and [references/NARRATIVE_AND_AUDIO.md](references/NARRATIVE_AND_AUDIO.md) before authoring scenes or scripts.

1. **Script (`src/series/<slug>/SCRIPT.md`)**: 55–72s (~165–220 words), punchy hook → escalation → cutaway → twist/mechanism → callback payoff.
2. **Voice & Mix (`-14.2 LUFS`, 48 kHz)**:
   ```bash
   python scripts/tts_engine.py src/series/<slug>/voice/lines.json --check-casting
   python scripts/tts_engine.py src/series/<slug>/voice/lines.json --engine elevenlabs \
     --out-wav src/series/<slug>/voice/voice.wav --out-words src/series/<slug>/voice/words.json
   python scripts/fetch_cc0_sfx.py --check-plan src/series/<slug>/audio/audio_plan.json --strict
   python scripts/audio_core/hybrid_mix.py --plan src/series/<slug>/audio/audio_plan.json \
     --voice src/series/<slug>/voice/voice.wav --words src/series/<slug>/voice/words.json \
     --out src/series/<slug>/audio/mix.wav
   ```
   > Keep `ELEVENLABS_API_KEY` strictly in gitignored `.env`. Use `voice_fx` (`megaphone`/`pa_horn`/`phone`/`muffled_next_room`) on lines spoken through horns/phones/walls, and `weight: "elder_gravel"` for 65+ elders.
3. **Orthogonal Breakdown + 3D World + Cinema Camera v3** (`breakdown.ts`, `story.ts`, `world.ts`, `<Comp>.tsx`, register in `src/Root.tsx`):
   - `LocationBible` (with `horizon.terrainRadiusM >= 200`, `hazardCorridors`, `worldClockTime`) × `MoodRecipe`, plus `worldContext` (`signStylesUsed`, `roadZoningApplied`), `stateTransitions`, `propTimelines`, `passiveActors`, `maxSinglePoseSec`.
   - `16–24` shots across `>= 4` Camera Grammar v3 families + `>= 1` `cutawayBrollShot`.
4. **Full Preflight Gate (ALL v3.1 + v3.2 Blockers Must Exit 0!)**:
   ```bash
   python -u scripts/check_and_render.py --slug <slug> --comp <CompId> --stage preflight
   ```
5. **Cloud Stills QA → Cloud 20-Shard 1080p Render → `short_qa.py`**:
   Commit (0 secrets), push, run `render-stills.yml` (`scale=1`), inspect `sheet.jpg`, fix any visual flaws, then run `render-sharded.yml` (`<= 55 MB`), download stitched MP4, and run `python scripts/short_qa.py <mp4> out/qa/<slug>/mp4_qa`.
6. **MANDATORY Stage 6.5 — Multimodal MP4 Critique & Post-Episode Auto-Learn**:
   - **Open the stitched MP4 directly** via multimodal `read_file` (watch full video + listen to full audio — NEVER rely on metrics/grids alone!) and audit all 7 dimensions in [references/LLM_EXECUTION_PLAYBOOK.md](references/LLM_EXECUTION_PLAYBOOK.md#4-mandatory-stage-65-multimodal-mp4-critique-never-skip).
   - Run auto-learning & sync the skill so every LLM & repo inherits the upgrade:
     ```bash
     python scripts/learn_from_episode.py --mode learn --slug <slug> \
       --mp4 out/final/<slug>/<slug>-1080p.mp4 --qa-dir out/qa/<slug>/mp4_qa \
       --archetype <archetype> --time-mood <mood> --surprises "<dev1>,<dev2>" --auto-sync
     ```
   - Ingest any multimodal or user critique immediately via `--mode feedback --auto-sync`.
