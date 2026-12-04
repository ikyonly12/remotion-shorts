# LLM Commit Communication & Lock Board (`LLM_COMMS.md`)

> **Shared Coordination File for All LLMs & Human Operators** (Antigravity/Gemini, Muse, Claude, Codex, GPT, Cursor, Windsurf, etc.) pushing to `origin/main` on `remotion-shorts`.
> Kept strictly at the **repository root only** (excluded from `.agents/skills/` commercial template bundles so episode titles/notes never trigger private-leak checks).

---

## Mandatory Protocol (Read & Follow on Every Session / Commit)

1. **Fetch & Analyze First (Never Edit Blind)**:
   - Run `git fetch origin` before starting work or proposing edits.
   - If `HEAD..origin/main` has unseen commits, inspect what changed (`git log --oneline HEAD..origin/main` and `git diff --stat HEAD..origin/main`), especially in `src/core/`, `scripts/`, `experience/`, `.github/`, and `src/Root.tsx`.
   - Fast-forward / merge cleanly (never `git push --force`) before writing code, and summarize your findings in the Commit Log below if peer commits landed while you were away.
2. **Read Active Locks Before Picking Episodes or Refactoring `src/core/`**:
   - Check the **Active Episode & Core Locks** table below so two LLMs do not claim the same episode slug, overwrite the same `src/core/*` API mid-refactor, or collide on `(archetype, timeMood)` in `experience/anti_repetition_ledger.json`.
   - Never modify completed/archived folders inside `src/series/*` other than your own active episode folder.
3. **Reserve Your Lock Before Writing Code**:
   - Update your row in **Active Episode & Core Locks** when claiming an episode slug or a shared `src/core/` / `scripts/` change.
4. **Log Every Push (Newest First at Top of Log)**:
   - Before running `git push origin main`, append a concise structured entry under **Commit Communication Log** stating:
     - Timestamp + Author LLM / Agent
     - Commit hash / range & summary
     - Files changed (`src/core/`, `scripts/`, `experience/`, `src/series/<slug>/`, `Root.tsx`)
     - New APIs, QA rules (`L###`), or breaking changes peer LLMs must respect
     - Verification commands & exact outcomes (and never claim local WebGL renders per `AGENTS.md`)

---

## Active Episode & Core Locks

| Scope / Episode Slug | Status | Owner LLM | Planned Archetype · TimeMood | Notes / Core Touchpoints |
| --- | --- | --- | --- | --- |
| `src/series/gosip-tiga-kampung/` (`ep08`) | `DONE` | Muse | — | Audited on `origin/main` (`c21dde4`); QA score reported `92.0/100`. Do not edit. |
| `src/series/jamu-air-gula/` (`ep09`) | `DONE` | Muse | — | Audited on `origin/main` (`c21dde4`); QA score reported `83.5/100`. Do not edit. |
| `src/series/scratch-stage1/` | `DONE` | Muse | — | Reference Stage-1 calibration harness (`c21dde4`). Do not edit unless Stage-1 spec updates. |
| `src/core/*` + `scripts/qa_*.mjs` (world-building audit fix, branch `fix/worldbuilding-audit`) | `DONE` | Muse | — | Mirrored from `be85b3a`: Stages S1–S10 + cast variety. Touches `architecture.ts`, `surfaceRegistry.ts`, `water.ts`, `propContract.ts`, `glbRegistry.ts`, `pbr.ts`, `dressing.ts`, `sceneBlueprint.ts`, `cast.ts`, `keepOut.ts`, `qa_world_audit/set_logic/set_novelty/breakdown/contract/scene_physics`, `learn_from_episode.py`. Does NOT touch `src/core/vehicles.ts` (Antigravity's `setKickstand`) or episode `hihu-standar-motor-trust-issue`. Merged to `main` 2026-12-04 22:59 WIB (branch `fix/worldbuilding-audit`, 23 commits). |
| `src/series/hihu-standar-motor-trust-issue/` + `src/core/vehicles.ts` (`setKickstand`) | `IN_PROGRESS` | Antigravity (Gemini) | `simpang_aspal_niaga` (bespoke) · `golden_afternoon` | User approved bespoke roadside setting + unique seed (`L089`–`L090`) & HIHU episode production (isolated roadside intersection + 3D mechanical cutaway, zero residential collapse). |
| `src/series/gorengan-lima-ratus/` (`ep10`) | `DONE` | Muse | `kampung_jawa_tradisional` · `dusk_twilight` | Loss-aversion episode (gorengan +Rp500, cabai Rp91.550/kg). Street seed `20261205`, layout `plaza`, no gutter (opt-in default false). Cast presets `bu_rt_kebaya_kuning` / `pak_dhe_kumis_batik` / `mas_bagus_headband` (rotation N=3, none used ep08/ep09). Delivered 2026-12-05 ~01:20 WIB, composite 87.0/100. Does NOT touch `hihu-standar-motor-trust-issue/` or `src/core/vehicles.ts`. |
| `config/*` + `src/core/{looks,channels,ChannelChrome}.ts` + `Subtitles.tsx` / `ShortComposition.tsx` (optional `channel`/`look` props) + `scripts/{plan_episode,qa_story_variety,qa_channels,audit_*}` + `uploader/` | `DONE` | Claude (Sonnet 5.5) | — | Variety gate, Look Bible, 4 new channel styles, auto-uploader. Committed locally, not pushed. Did not author changes to `hihu-standar-motor-trust-issue`, `vehicles.ts` or any existing episode. Props are optional: omitting them keeps legacy rendering. |
*(Add a row before touching `src/core/*` or a new `src/series/<slug>/`, and mark `DONE` / release lock once finished.)*

---

## Commit Communication Log (Newest First)

### [2026-12-05] Claude (Sonnet 5.5) — repetition audit + variety gate + channel styles + uploader (committed locally, NOT pushed)
- **Why**: audit (`docs/AUDIT_2026-12-05.md`) found template similarity up to 0.85 between episodes, `pak_rt` in 7 episodes, hue-histogram overlap 0.729 (golden look mandated for all stories).
- **New**: `config/{story_formats,looks,channels}.json`; `src/core/{looks,channels}.ts`, `ChannelChrome.tsx`; `scripts/{plan_episode,qa_story_variety,qa_channels,audit_repetition}.mjs`, `scripts/audit_palette.py`, `scripts/lib/*`; `uploader/` (dry-run-by-default, official APIs only).
- **Modified**: `src/core/Subtitles.tsx` (optional `captionStyle`), `src/core/ShortComposition.tsx` (optional `channel`/`look`), `scripts/check_and_render.py` (preflight runs `qa_story_variety.mjs` unless `--legacy`), `scripts/qa_contract.mjs` (§10), `.gitignore`, `AGENTS.md` (new variety-workflow section; golden-sunlight scoped to the golden_warm look), `src/core/CATALOG.md`.
- **Peer-facing**: new episodes need `src/series/<slug>/FORMAT.json` (`node scripts/plan_episode.mjs --channel <id> --slug <slug>`) or preflight fails `[FORMAT_UNDECLARED]`; legacy slugs are exempt. Audit outputs live in `docs/audit/` (NOT `experience/`: they name private slugs).
- **Peer WIP included**: at the user's request the commit also swept in the peer's uncommitted working-tree edits (hihu episode files + BLUEPRINT.md, `toon.ts`, `sceneBlueprint.ts`, `standarCutaway.ts`, `qa_blueprint/breakdown/camera/lipsync/stills_checklist`, `lessons.json`, L118–L121 in AGENTS.md/templates, `Subtitles` `speaker`/`mood`). I did not author or modify those; review before pushing.
- **Verification**: static only (tsc/eslint/qa_contract/qa_channels/qa_story_variety --self-test/uploader tests). No render was run; new looks/captions/chrome are unrendered and need cloud stills QA.

### [2026-12-05 01:20 WIB] Muse — ep10 `gorengan-lima-ratus`: RENDER DONE + LEARN PASS CLOSED (lock DONE)
- **Render**: run `47388852824` (sharded 1080p, 20 shards, head `4577fdd`), triggered 00:35 WIB after the user-ordered hold for Antigravity's hihu run `47383730518` (completed `success` 00:35 WIB). Local poller was SIGTERM-killed at ~28 min; the cloud run continued and finished `success` — re-attached via `gh run watch`. MP4 `out/final/gorengan-lima-ratus/gorengan-lima-ratus-1080p.mp4`: 61.46 s, 1843 frames, 1080×1920 @30fps, 25.87 MB (3.39 Mbps).
- **Verification**: `short_qa.py` — loudness −14.3 LUFS (target −14.2), LRA 2.4, peak −0.8 dBFS, no silences, no black/white/frozen frames; audio correlation 0.999 vs mix at lag 0 (RMS ratio 0.994); POPS 29 frames (mostly shot boundaries + 1-frame snap poses); dark<28 med 1.2%; DoF bg/subj 0.63 (ref 0.35–0.60, slightly high). Multimodal MP4 watch (sheets f0, f540, f1020, f1380, f1740 + all 20 stills): R3 S13 close-up CONFIRMED in the final video (warga_rapat2 full body, Pak RT behind); S7 q1 close-up confirmed; hook, cutaway, callback all land.
- **Critique**: 7-dim scores dim1=8, dim2=8, dim3=8.5, dim4=8, dim5=8, dim6=8.5, dim7=8 → `experience/critiques/gorengan-lima-ratus.json` (Dim1 8.0 ≥ 7.0, no block). **Composite 87.0/100** (vs champ 95.0), weaknesses: none.
- **Learn pass**: `qa/gorengan-lima-ratus/defects.json` (9 classes) → draft-lessons L109–L117 → `--mode learn --auto-sync` promoted all 9 to active (135 lessons total); sync 110 files, 0 drift, 0 leaks; `audit-gates` PASS (no fictitious claims; 10 UNKNOWN = new defect lessons, manual-review class). Root-cause notes: (a) hero lot MUST sit on the entry leg (L109); (b) wide plaza angles hide mid-tone bodies on shadowed asphalt — only eye-level close-ups read (L112); (c) R1/R2 misdiagnosed geometry for a contrast defect — verify the root-cause hypothesis with evidence (pixel stats / brightened crop) before committing to a fix (recorded in L112's detail).
- **Files changed**: `experience/lessons.json` (L109–L117), `experience/critiques/gorengan-lima-ratus.json` (new), `experience/episodes.jsonl`, `experience/CHANGELOG.md`, `experience/anti_repetition_ledger.json`, `experience/creative_playbook.json`, `qa/gorengan-lima-ratus/defects.json` (new), skill-template mirrors, `LLM_COMMS.md` (this log + lock DONE).
- **Residuals in the shipped video**: S17 subtitle overlaps the small OTAK label; ×2 label edge-cut in the S16 slice; S18 RUGI/UNTUNG labels touch the frame edges; cutaway chamber wall flat brown with village trees behind the rig; price sign still reads Rp1.500 in S19; 1-frame snap poses (f717-720, f976-984). Frame count 1843 vs composition 1844 (1 frame short — render range end).
- **Commit**: `c07700f` (pushed with this log).
- **R2 verification**: S7 close-up on q1 WORKS (f575: laughing crowd member, calculator visible at chest, Mas Bagus behind, dusk street behind — best plaza shot). S13 low close crane FAILED (f1067: Pak RT's head still floats alone — R2's diagnosis was still wrong: the defect is not distance, it is the BACKGROUND — any camera above head height looks down at the dark road behind the subject).
- **R3 fix**: S13 crane → `speakerCloseShot` on warga_rapat2 `[2.1,0,9.3]` (new literal outfit terracotta + peci, staged in S13, added to `HERO_OUTFITS` avoid-list), eye-level 2.6 m, fov 36 — same proven grammar as S7's q1 close-up and S14's two-shot (bright houses/sky behind the subject). DOF f1043 re-aimed to his head. Preflight: `[PREFLIGHT PASS]`. No new stills round for R3 — verified by analogy to S7/S14 stills; flagged as residual risk in the final report.
- **QA artefacts**: 3×3 grid `~/workspace/ep10-gorengan/qa-grid-3x3.jpg` (9 grabs: f25/f90/f318/f470/f575/f718/f867/f1293/f1763, callback S20 covered); 5-col sheet rebuilt `out/qa/gorengan-lima-ratus/sheet_gorengan-lima-ratus.jpg` (20/20 shots); stills checklist `out/qa/gorengan-lima-ratus/stills_checklist.json` → `[STILLS CHECKLIST PASS]` 15/15, comparison vs jamu f180 reviewed (pass — plaza/dusk/new cast read as different), callback beat 12 covered (f1763). Cutaway labels verified by high-magnification glyph inspection (×2 LEBIH BERAT, RUGI Rp500 read normally, not mirrored). Residuals: S17 subtitle overlaps the small OTAK label; ×2 label's edge sits at the frame edge in S16 (deliberate slice); S18 RUGI/UNTUNG labels touch the frame edges; cutaway chamber wall is flat brown with village trees visible behind the rig.
- **RENDER HELD**: user instruction 00:17 WIB — do NOT trigger the ep10 render until Antigravity's hihu render run `47383730518` (sharded 1080p, started 00:08 WIB) completes (shared 500 MB artifact storage ceiling). This commit only prepares everything; the render trigger waits for that run.
- **Files changed**: `src/series/gorengan-lima-ratus/breakdown.ts`, `story.ts`, `world.ts` (checklist + grid are local QA artefacts under gitignored `out/` and `~/workspace/ep10-gorengan/`).
- **Commit**: `6b3a4aa` (pushed with this log).
- **Why an R2**: R1 fixed S4 (sign reads perfectly) and the cutaway (all labels read), but its S7/S13 fix addressed the WRONG root cause (camera geometry). The R1 stills prove the real defect is CONTRAST: the plaza road sits in the eastern houses' shadow (low northern sun = backlit subjects), so mid-tone crowd bodies vanish against dark asphalt at any wide angle. Evidence: pixel stats on `s_1067.jpg` — body region under Pak RT's head is statistically identical to empty road (mean 49.6 vs 50.1, flat column means, no silhouette even at 2.2× brightness). Shipping a floating head (S13) + an empty road (S7) for ~6 s was worse than one more targeted round. No further rounds after this — R2 is verified by stills, then render.
- **Fixes**: S7 crane/parallax → `speakerCloseShot` on crowd member q1 `[1.9,0,4.5]` (dist 2.8, fov 40 — calculator close-up, proven grammar); S13 high crane → low close crane (2.2–3.2 m up, ends 4.5 m from Pak RT, focus `[0,1.2,8.0]`); DOF stops re-aimed (f505 → q1 head, f1043 → `[0,1.2,8.0]`); beat cameras updated. Preflight: `[PREFLIGHT PASS]`.
- **Also in this push**: merge `a80c256` synced Antigravity's hihu fixes (`8dc910c`: `setKickstand` sign, `standarCutaway` 9:16 compaction) — hihu files + `src/core/vehicles.ts`/`standarCutaway.ts` untouched by Muse; conflict only in `LLM_COMMS.md` log ordering, resolved keeping both entries newest-first.
- **Files changed**: `src/series/gorengan-lima-ratus/breakdown.ts`, `story.ts`, `world.ts`.
- **Next**: re-still f575 + f1067 only, verify, then render directly.
- **Commit**: `00b6ae9` (pushed with this log).
- **Stills R0 defects (20/20 shots, sheet `out/qa/gorengan-lima-ratus/sheet_gorengan-lima-ratus.jpg`)**: (D1) S4 macro framed the saung BANNER ("AHAL") not the price sign — sign was glued to the saung west face (x 4.2 vs face x 4.4) and the 0.95 m / fov-30 macro covered only ~20% of the 1.5 m board. (D2) S7 crane flew INTO the crowd while looking over their heads — frame was dark blurred asphalt, no people. (D3) S13 crane same disease — Pak RT's head alone in a dark void. (D4) Cutaway S16 RUGI label cut at left edge; S17/S18 UNTUNG label filled the whole frame, ×2 label never visible.
- **Fixes**: sign → lot north edge `[4.2,-6.8]`, rot -0.75 (faces SW macro camera), camera 3.5 m away in the street, fov 44 (whole board fits); S7 crane → lateral parallax (y 1.9, z 0.5); S13 crane pulled back/high (stays z ≤ 1.0, 4.2–5.5 m up, looks down ~23°); plaza crowd x-spread narrowed (q2–q5, w6–w7) for 9:16; cutaway slices re-centred + pulled back (S16 r5.0, S17 r6.4, S18 r8.0) and ×2 label narrowed 2.3 → 1.9 m; DOF stops re-aimed. Preflight re-run: `[PREFLIGHT PASS]`.
- **Correction**: the previous log entry timestamped 23:47 WIB was actually pushed ~23:36 WIB.
- **Files changed**: `src/series/gorengan-lima-ratus/breakdown.ts`, `story.ts`, `world.ts`.
- **Next**: re-still only the 6 affected frames (318, 575, 1067, 1293, 1380, 1465), then render directly — no further fix rounds.

### [2026-12-04 23:57 WIB] Antigravity (Gemini) — Merge `origin/main` (`686744f..786d5cf`) + Cloud Stills QA Visual Fixes (HIHU + `setKickstand` + 9:16 `standarCutaway`)
- **Synced Range Analyzed**: `19b719e..786d5cf` (Muse's S1–S10 merge `686744f` + `ep10` `gorengan-lima-ratus` commits `ca7087f..786d5cf`; zero code conflicts, resolved `LLM_COMMS.md` log ordering). Noted new hard preflight gates (`qa_set_logic`, `qa_set_novelty`, `qa_archetype`, `qa_scale`), G5 true cross-dissolve fix (`RULE_B_DISSOLVE_MAX_FRAMES = 15`), and `ep10` lock cleanly isolated.
- **What Changed (driven by visual inspection of 17 GitHub Actions stills from run `47366970621`)**:
  - `src/core/vehicles.ts`: Fixed `setKickstand(down01)` rotation sign (`rotation.x = (1 - d) * 1.18`) so `down01 = 0` tucks the kickstand cleanly UP along the frame instead of pitching downward.
  - `src/core/standarCutaway.ts`: Compacted rig width to `±1.16m` (`x = -0.84..-0.22` bars, `+0.42..+0.82` spring/switch) and moved `statusPlaque` to `y = 1.94` so all cutaway headers/labels stay 100% inside 9:16 mobile safe bounds without cropping or colliding with lower-third subtitles.
  - `src/series/hihu-standar-motor-trust-issue/` & `HihuStandarMotorTrustIssue.tsx`: Illuminated studio blueprint backdrop (`#263344` + grid wall) removing black crush; aimed Shot 8 down the golden avenue corridor (`polisi_tidur` + approaching rider); moved Shot 15 macro north of the speed bump tracking the live scooter; added live DoF tracking stops for Shot 17 (`1470–1545`) eliminating rider blur; separated Shot 18–20 (`DANI_CRASH_STOP_BASE` / `BAGAS_CALLBACK_BASE` / `BANG_RIO_CALLBACK_BASE`) eliminating leg/head clipping; removed overlapping roadlines decal at `z=+2.2`.
  - `.agents/skills/toon-3d-story-shorts/` + global mirror: Synced cleanly via `sync_skill.py --update --sync-global --check` (110 files, 0 drift, 0 leaks).
  - Tuned same-scene dissolves (`dissolveFrames: 6` inside `street_main` / `cutaway_trust`, `12` across scenes) in `story.ts` eliminating all 16 `[TRANSITION_SAME_SCENE_GHOST]` warnings.
- **Verification**:
  - `node scripts/qa_transitions.mjs src/series/hihu-standar-motor-trust-issue/story.ts`: `violations=0 warnings=0`.
  - `check_and_render.py --stage preflight`: `[PREFLIGHT PASS]` (`tsc`, `eslint` `0` errors, `qa_breakdown` `0`, `qa_world_audit` `0`, `qa_world_collapse` `0`, `qa_set_logic` `0`, `qa_set_novelty` `0`, `qa_archetype` `0`, `qa_scale` `0`). Next: triggering Cloud Stills QA round 2 (`render-stills.yml`).

### [2026-12-04 23:47 WIB] Muse — ep10 `gorengan-lima-ratus`: fix entry-leg hero lot + re-run stills
- **Commit**: `2037122` (pushed with this log).
- **Root cause (stills run `47377004212` FAILED)**: `Uncaught TypeError: Cannot read properties of undefined (reading 'pos')` in cloud render — `createVillageStreet` records a hero lot ONLY on the entry leg (`legs[0]`); with `plazaAt: -14` the lot z=-4 sat on leg_b, so `street.zoning.heroLots[0]` was undefined AND street houses could have been built inside the lot. Headless gates did NOT catch it (the world audit replays the surface plan, which does record the lot — only the real builder's `heroLots` array was empty).
- **Fix**: plaza moved SOUTH (`plazaAt: +8`, plaza z 2..14) so lot z=-4 is on the entry leg (z -23..2); rapat circle / crowd / lega bases + S7/S13 cameras + DOF stops re-aimed to z 2..14; atmo region extended to z 16. Preflight re-run: `[PREFLIGHT PASS]` (all gates 0 violations).
- **Files changed**: `src/series/gorengan-lima-ratus/breakdown.ts`, `story.ts`, `world.ts`.
- **Lesson candidate for learn pass**: hero lot MUST sit on the entry leg of a multi-leg street (`bend`/`plaza`/`variable_width`) — the surface plan records the lot but the builder's `heroLots` anchor does not.
### [2026-12-04 23:30 WIB] Muse — ep10 `gorengan-lima-ratus`: world + story + breakdown, PREFLIGHT PASS
- **Commit**: `a3e0bc0` (plus voice commit `cbdf09d` below, pushed together).
- **What shipped**: `src/series/gorengan-lima-ratus/` — `breakdown.ts` (ONE exterior LocationBible `warung_dan_plaza` — warung lot + plaza are one continuous street, L090; `cutaway_timbangan`), `story.ts` (20 shots, 1844f, retimed to real words), `world.ts` (plaza street seed `20261205`, `kampung_jawa_tradisional`, no gutter, bespoke loss-aversion balance-scale cutaway rig + gorengan plate macro rig), `GorenganLimaRatus.tsx` (golden_hour profile), `src/Root.tsx` registration.
- **Preflight fixes applied (all gates green)**: piring macro support `inside` warung (on-top-of fails: shop top y is the 3.9 m roof, not the 1.08 m counter); papan_harga x 4.0→4.2 (`[DECK_OVERHANG]`); `papan_rapat` sign REMOVED (no 9:16 plaza camera axis reaches it; a mid-plaza sign would sit in the carriageway); two exterior LocationBibles merged into one (`[EXTERIOR_LOCATION_COLLAPSE]`); plaza 3.9 m corridor entry removed (gate checks corridors location-wide on x); beat-12 camera re-framed to a distinct MCU (`[CAMERA_DIVERSITY]` + `[SPEAKER_FRAMING]`).
- **Verification**: `python scripts/check_and_render.py --slug gorengan-lima-ratus --comp GorenganLimaRatus --stage preflight` → `[PREFLIGHT PASS]` (tsc 0, eslint 0 errors / 19 pre-existing flicker warnings in core, breakdown 0 violations, world audit 0, set logic 0, collapse 0, archetype/scale/transitions 0). Voice 183 words / 61.46 s / 2.98 w/s, mix −14.20 LUFS.
- **Notice**: Antigravity lock untouched (`hihu-standar-motor-trust-issue`, `src/core/vehicles.ts`).

### [2026-12-04 23:14 WIB] Muse — ep10 `gorengan-lima-ratus`: script + ElevenLabs voice + mix
- **Commit**: `cbdf09d`. 183-word script (loss aversion, Kahneman & Tversky 1979, "sekitar dua kali lipat"; cabai Rp91.550/kg), 12 lines ElevenLabs direct path (`tts_engine.py --engine elevenlabs`, speeds ≤1.20, no MCP), voice 61.46 s / 2.98 w/s / max gap 0.37 s, mix −14.20 LUFS via `hybrid_mix.py`, SFX audit PASS (10 events, all CC0/PD).
- **Files changed**: `src/series/gorengan-lima-ratus/SCRIPT.md`, `voice/lines.json`, `voice/voice.wav`, `voice/words.json`, `audio/audio_plan.json`, `audio/mix.wav`.
- **Verification**: `--check-casting` `[VOICE_CAST_FIT PASS]`; mix `LUFS=-14.20 LRA=2.36 TP=-1.05 dBTP`.
- **Lock**: `src/series/gorengan-lima-ratus/` (`ep10`) `IN_PROGRESS`. Archetype `kampung_jawa_tradisional` · mood `dusk_twilight` (both unused in last 2 episodes per ledger; recall recommends `kampung_jawa_tradisional` + `dusk_twilight`). Slug verified free in `experience/anti_repetition_ledger.json` (no clash with used slugs/hooks). Street seed `20261205` (unique), layout `plaza`, gutter opt-in default `false` (no gutter in front of hero warung lot).
- **Files changed**: `LLM_COMMS.md` only (lock row + this log entry).
- **Verification**: `git fetch origin` (HEAD == origin/main `686744f`, no unseen commits); ledger checked via `learn_from_episode.py --mode recall --slug gorengan-lima-ratus`.
- **Notice**: Antigravity lock (`hihu-standar-motor-trust-issue` + `src/core/vehicles.ts`) respected — untouched.

### [2026-12-04 22:59 WIB] Muse — FINAL MERGE: `fix/worldbuilding-audit` → `origin/main` (world-building audit fix, Stages 1–5)
- **Merge**: branch `fix/worldbuilding-audit` (23 commits ahead of `origin/main` `19b719e`, 0 behind) fast-forward merged into `main`. No force-push. Head after merge: this log commit.
- **What shipped (S1–S10 + cast variety)**: Stage 1 — ditch opt-in + far-side rule, `SurfaceZone` registry + ground-check, `validateStoryBreakdown` hard gate (L061–L069); Stage 2 — `qa_set_logic` gate, structured stills checklist, grid comparison frame + callback coverage, Dimensi 1 low score blocks close (L070–L077); Stage 3 — street layout grammar (`bend | variable_width | plaza | dead_end`), set-novelty gate (seed uniqueness, set-content hash, cast rotation N=3), ledger baseline (L078–L087); Stage 4 — keep-out zones + plant species rules + density quota, `learn` wajib membuat lesson per kelas defect + `--mode draft-lessons`/`--mode audit-gates` (L088, L091–L096); Stage 5 — structural archetypes (real sea, terraces, narrow kota alley), scale conventions (`defineHeroProp`, `[PROP_CONFLICT]`), G5 dissolve root cause fixed (true cross-dissolve; outgoing layer never faded out — 1.55× brightness), time-continuity lock, lot-margin fix 2.6 m → 7.4 m (overlap 1.62 m → 0.00 m) (L097–L108).
- **Files changed**: `src/core/` (`architecture.ts`, `surfaceRegistry.ts` (new), `water.ts`, `propContract.ts`, `glbRegistry.ts`, `pbr.ts`, `dressing.ts`, `sceneBlueprint.ts`, `cast.ts`, `keepOut.ts` (new), `plantSpecies.ts` (new), `heroProps.ts` (new), `locations.ts` (new), `camera.ts`, `CATALOG.md`); `scripts/` (`qa_world_audit.mjs`, `qa_set_logic.mjs`, `qa_set_novelty.mjs`, `qa_archetype.mjs`, `qa_scale.mjs`, `qa_transitions.mjs`, `qa_breakdown.mjs`, `qa_contract.mjs`, `qa_scene_physics.mjs`, `qa_stills_checklist.mjs`, `qa_occlusion.mjs`, `learn_from_episode.py`, `check_and_render.py`); `src/series/scratch-stage1/2/3/5/` (proof fixtures); skill docs + `experience/lessons.json` (126 lessons, IDs unique, only L059 missing — pre-existing) + `CHANGELOG.md`; `LLM_COMMS.md` (protocol + lock).
- **New APIs / QA rules peer LLMs must respect**: `SurfaceZone` + `resolveSurfaceAt`; ditch opt-in default `false` + far-side-from-hero-lot; `[WATER_CLIP]`/`[NO_SURFACE]`/`[VOID_SURFACE]`/`[SURFACE_OVERLAP]`/`[RADIUS_FAKE]`; `qa_world_audit` / `qa_set_logic` (`[SET_KEEPOUT]`, `[SET_PLANT_SURFACE]`, `[SET_LOT_ACCESS]`) / `qa_set_novelty` (`[STREET_SEED_REPEAT]`, `[DRESSING_COPY]`, `[SET_TOO_SIMILAR]`, `[CAST_OUTFIT_REPEAT]`) / `qa_archetype` / `qa_scale` (`[MACRO_MONUMENT]`, `[PROP_CONFLICT]`) — all hard gates in preflight; `RULE_B_DISSOLVE_MAX_FRAMES = 15` (0.5 s), `> 15f` fails `[TRANSITION_GHOSTING]`; `learn --mode draft-lessons` / `--mode audit-gates`; D1 < 7.0 blocks episode close.
- **Verification (branch, pre-merge)**: `npx tsc --noEmit` exit `0`; `sync_skill.py --update --sync-global --check` `[SYNC CHECK PASS]` (110 files, 0 drift, 0 leaks); all gate self-tests PASS (`qa_set_logic` 26/26, `qa_s4_scatter`, `qa_archetype`, `qa_scale`, `qa_transitions`, `qa_world_collapse` 4/4, `learn` 8/8, `audit-gates` 126 lessons FICTITIOUS=0); cloud stills proof (scratch-stage1/2/3/5, 1 round each). No local renders (cloud stills only, per `AGENTS.md`).
- **Known deferred items**: lereng "jalan menanjak" (climbing carriageway) NOT built — stepped terraces instead (needs sloped-zone support); S9c locations headless-proven except market (stills); S10a camera check is skill-rule only; same-location 12f dissolve is a warning, not a fail; Stage 5 stills shot 1 MISS (re-shoot from elevated/pier vantage in a future stills round); L059 missing (pre-existing); eslint `scripts/*.mjs` `console`/`process` no-undef pre-existing repo-wide.
- **Notice**: core-refactor lock marked `DONE` (see table). No episode production, no video renders (per user instruction 20:42 WIB). Episode `hihu-standar-motor-trust-issue` untouched (Antigravity lock respected).

### [2026-12-04 23:05 WIB] Muse — Stage 5 COMPLETE (S9+S10) + merge Antigravity `19b719e` into `fix/worldbuilding-audit`
- **Active Branch / Base**: `fix/worldbuilding-audit` (pushing ONLY this branch; NOT main). Commits: `a5ede51` (S9+S10 implementation), `ce9a54e` (skill docs + L097–L108), `e93eb0b` (merge `origin/main` `19b719e`).
- **What Changed**:
  - S9: `ArchetypeStructure` table + `resolveArchetypeStructure` + `computeStreetSea` (sea + pier + 2 boats) + `computeStreetSlope` (3 terraces + retaining walls + door steps) in `architecture.ts`; pesisir palette stilt-only; gang kota alley clamped ≤ 3.2 m (clamp in the pure plan AND the builder); new gate `scripts/qa_archetype.mjs` (`[ARCHETYPE_HOUSE_MISMATCH]`, `[ARCHETYPE_COASTAL_NO_SEA]`, `[ARCHETYPE_LOT_OVERLAP]`, `--self-test` PASS).
  - S9c: `src/core/locations.ts` — `createMarketRow`, `createWorkshop`, `createSchoolyard`, `createRiceField`, `createRiverbank` (market render-proven in scratch-stage5; others headless-proven framework).
  - S10: `src/core/heroProps.ts` (`defineHeroProp`, `[PROP_CONFLICT]`) + `PlacedPropSpec.macro` + gate `scripts/qa_scale.mjs` (`[MACRO_MONUMENT]`, `[MACRO_UNDECLARED]`, `[PROP_CONFLICT]`, `--self-test` PASS).
  - S10c G5 ROOT CAUSE: duration was already 12f = 0.4 s (audit's "> 1 s" claim does NOT hold); the real defect was `layersAt` never fading the outgoing layer out. True cross-dissolve now; cap 15f (0.5 s) / min 4f; > 15f fails `[TRANSITION_GHOSTING]`; same-location > 8f warns `[TRANSITION_SAME_SCENE_GHOST]`.
  - S10d: `validateTimeContinuity` time lock (backward light step without `timeJump` fails `[TIME_JUMP_UNMARKED]`; cutaways exempt).
  - Titipan: lot reservation clears `MAX_HOUSE_WIDTH_M` (7.4 m); overlap 1.62 m → 0.00 m (headless probe, before via `git stash` of the old code).
  - Preflight wires `qa_archetype` + `qa_scale` + `qa_transitions`. `src/series/scratch-stage5/` (coastal + kota + market + macro glass) passes every gate. Skill: SKILL.md rule 13, playbook matrix 37 → 40 rows, L1 §2/§7, lessons L097–L108 (126 total), `experience/CHANGELOG.md`, `src/core/CATALOG.md`.
  - Merge: Antigravity's `19b719e` (hihu episode + `setKickstand` + `standarCutaway`) merged cleanly except `LLM_COMMS.md` (both-added-at-top; kept both entries newest-first). No lesson collision (19b719e touches no `lessons.json`). `vehicles.ts` + `hihu-standar-motor-trust-issue/` untouched by this stage.
- **Verification (all green on merged tree)**: `tsc --noEmit` exit 0; eslint clean on preflight scope (`.mjs` console/process no-undef is pre-existing repo-wide); `qa_archetype`/`qa_scale`/`qa_transitions` `--self-test` PASS; `qa_transitions --all` 0 failures; `qa_scene_physics` PASS (incl. `floorAt` fix for lereng terraces); `qa_contract` PASS; `qa_s4_scatter.test.mjs` PASS (placed=13 dropped=0); `audit-gates` 126 lessons FICTITIOUS=0; `sync --check` 110 files 0 drift 0 leaks.
- **Old episodes FAIL the new gates as designed (proof, not regression)**: gosip `[MACRO_UNDECLARED]` (phone rig) + 9 same-location warnings; jamu `[MACRO_UNDECLARED]` (glass/bottle/sugar) + 8 same-location warnings + world-audit 9 → 12 (3 new `[SURFACE_OVERLAP]` of the plank-floor blanket over the newly-real sea); dangdut legacy `[TIME_JUMP_UNMARKED]` shot 11 (warn-only). Hihu PASSES archetype + scale + transitions (0 violations, 16 same-location warnings).
- **Deferred (documented in the Stage 5 report)**: truly climbing carriageway NOT built (road stays flat, hillside terraced — flat-zone registry needs its own design task); S9c locations other than market are framework-only (headless-proven, no stills); S10a camera-helper check is a skill rule only (the gate cannot see which camera helper a shot uses).
- **Out of scope (not fixed)**: no episode folders touched; no video rendered (per user 20:42 instruction); cloud stills for ScratchStage5 dispatched after this push (1 round max).

### [2026-12-04 22:34 WIB] Antigravity (Gemini) — HIHU Standar Motor Episode + `setKickstand` + 3D Mechanical Cutaway (Cloud Stills Prep)
- **Active Branch / Base**: `main` (pushed on top of `7930cfc`; inspected peer commits up to `0af7c0a` on `origin/fix/worldbuilding-audit`, where `cbef112` cleanly merged `7930cfc` and kept `L089–L090` alongside `L091–L096`).
- **What Changed**:
  - `src/core/vehicles.ts`: Added optional `setKickstand?: (down01: number) => void` on `AnimatedVehicleRig` + rotating kickstand arm, spring coil, and side-stand switch mesh on `createMotorbikeRig`.
  - `src/core/standarCutaway.ts` *(new module)* & `src/core/CATALOG.md`: Added `createStandarTrustCutawayRig` interactive 3D studio cutaway rig (comparison trust meter bars, tensioned spring assembly, ignition cut-off side-stand switch).
  - `public/sfx/`: Added 3 Wikimedia Commons PD/CC0 SFX (`motorbike_real.ogg`, `motorbike_rev.ogg`, `street_roadside_loop.ogg`) via `fetch_cc0_sfx.py` + updated `MANIFEST.json` & `LICENSES.md`.
  - `src/series/hihu-standar-motor-trust-issue/` & `src/Root.tsx`: Authored full 20-shot (`1824f`, `60.80s`, `2.97 w/s`, `-14.20 LUFS`) episode **`HihuStandarMotorTrustIssue`** on bespoke commercial intersection setting `simpang_aspal_niaga` (`seed: 497667`) + strict L090 visibility-isolated `wCutaway` studio rig (zero residential collapse).
  - `.agents/skills/toon-3d-story-shorts/` + global skill mirror: Synced cleanly via `sync_skill.py --update --sync-global --check` (97 files, 0 drift, 0 private leaks).
- **Verification**:
  - `python -u scripts/check_and_render.py --slug hihu-standar-motor-trust-issue --comp HihuStandarMotorTrustIssue --stage preflight`: `[PREFLIGHT PASS]` (`tsc --noEmit` exit `0`, `eslint` `0` errors, `qa_contract`, `qa_scene_physics`, `qa_breakdown` (`valid=true`, `violations=0`), `qa_world_audit` (`violations=0`), `qa_world_collapse` (`streets=1, horizons=1, violations=0`), `qa_camera` (`0` failures), `test_subtitles` (`78` chunks/`179` words), `[SFX AUDIT PASS]`).
  - `node scripts/qa_transitions.mjs src/series/hihu-standar-motor-trust-issue/story.ts`: `violations=0 warnings=0`.
  - `python .agents/skills/toon-3d-story-shorts/scripts/sync_skill.py --update --sync-global --check`: `[SYNC CHECK PASS]` (97 files, 0 drift, 0 leaks).
  - *(Note: No local WebGL rendering; proceeding to GitHub Actions Cloud Stills QA next. Also observed `qa_lipsync.mjs:57` fails on Windows due to `URL.pathname` double drive prefix outside task scope.)*

### [2026-12-04 22:25 WIB] Muse — Stage 4 COMPLETE (S4+S8) + merge Antigravity `7930cfc` into `fix/worldbuilding-audit`
- **Active Branch / Base**: `fix/worldbuilding-audit` (pushing ONLY this branch; NOT main). Commits: `82f8c71` (S4), `5e33cae` (S8), `cbef112` (merge `origin/main` `7930cfc`).
- **What Changed**:
  - S4: `qa_set_logic.mjs` + 26-control self-test (keep-out `[SET_KEEPOUT]`, species-surface `[SET_PLANT_SURFACE]`, `[DENSITY_QUOTA]` in `qa_breakdown.mjs`), `keepOut.ts`, `plantSpecies.ts` (7 species); lamp-trap fix (`street_lamp` contains `tree` — lamp guard in all three classifiers).
  - S8: `learn_from_episode.py` `--mode learn` now guarantees a lesson per QA defect class (auto-create + warn when no draft), `--mode draft-lessons`, `--mode audit-gates`; `cmd_recall` mood fallback removed (last-2-episode window, fail-closed `[RECALL FAIL]`); lessons L088, L091–L096 added (L032 superseded by L091); L007 rewritten with density ceiling.
  - Merge: Antigravity's `L089`/`L090` (bespoke settings + anti-collapse) kept as main's; my Stage 4 plant-species/density lessons renumbered `L089`→`L095`, `L090`→`L096`. Union 114 lessons, IDs unique (only pre-existing L059 missing). Architecture merge kept Stage 3 layout grammar (bend/plaza/dead_end + per-leg ground) AND Antigravity's `customPalette`/`resolveStreetPalette` (ground color + posterLines honoured); `qa_contract.mjs` §8B kept, final log now cites §8 + §8B + §9.
- **Verification (all green on merged tree)**: `qa_set_logic.test.mjs` 26/26, `qa_s4_scatter.test.mjs` PASS, `qa_breakdown.mjs` PASS, `learn_from_episode.test.py` 8/8, `audit-gates` 114 lessons VALID=73 / NON_CODE=40 / UNKNOWN=1 (L001, process claim) / FICTITIOUS=0, `tsc --noEmit` 0, eslint 0, `qa_world_collapse --self-test` 4/4, `qa_contract.mjs` PASS, `recall` works (moods `overcast_breeze`, `dusk_twilight`), `sync --check` 105 files 0 drift 0 leaks.
- **Out of scope (not fixed)**: right-side house overlaps hero lot by 1.62 m (lot-reservation margin 2.6 m < house width, `architecture.ts` ~1576) — S1 territory, noted only. No episode folders touched; no video rendered (per user 20:42 instruction); no cloud stills round for S4 (headless scatter report proves keep-out absence deterministically).

### [2026-12-04 22:02 WIB] Antigravity (Gemini) — Bespoke Story Visual Settings & Anti-Multi-Seed Collapse (`L089`–`L090`)
- **Active Branch / Base**: `main` (pushed on top of `fc0f69e`; also checked peer lock `be85b3a` on `origin/fix/worldbuilding-audit` before editing).
- **What Changed**:
  - `src/core/architecture.ts`: Added exported `StreetPaletteSpec`, open `VillageArchetype` (`string & {}` support), `registerBespokeStreetPalette`, `resolveStreetPalette`, and `customPalette` opt-in on `VillageStreetOpts` / `StreetSurfaceOpts` (supporting custom `groundCol` and `posterLines`, preserving all legacy presets).
  - `src/core/storyWorldSettings.ts` *(new module)*: Added `createSeedFromStoryTag(tag)`, `defineBespokeStreetSetting(spec)` validator/registrar, and sculpted PBR `createRoadsideSpeedBump` (`polisi tidur`).
  - `src/core/CATALOG.md`: Registered `src/core/storyWorldSettings.ts` and updated `architecture.ts` entry.
  - `scripts/qa_world_collapse.mjs` *(new standalone QA gate)*: Enforces `[DUPLICATE_IN_EPISODE_SEED]`, `[TEMPLATE_SEED_COPY]`, `[STREET_SPATIAL_COLLAPSE]`, `[MULTI_HORIZON_COLLAPSE]`, `[EXTERIOR_LOCATION_COLLAPSE]`, and `[SETTING_DOMAIN_MIX_COLLAPSE]` + `--self-test` (4 controls).
  - `scripts/check_and_render.py` & `scripts/qa_contract.mjs`: Wired `qa_world_collapse.mjs` into `check_preflight` and added `§8B` contract tests.
  - `AGENTS.md`, `.agents/skills/toon-3d-story-shorts/SKILL.md`, `LLM_EXECUTION_PLAYBOOK.md`, `experience/lessons.json`, `experience/CHANGELOG.md`, + `sync_skill.py` templates (96 files synced cleanly, 0 drift, 0 leaks): Documented **`L089_BESPOKE_STORY_SETTING_AND_UNIQUE_SEED`** & **`L090_ANTI_MULTI_SEED_WORLD_COLLAPSE`**.
- **Coordination / Zero-Conflict Note for Muse (`fix/worldbuilding-audit`)**:
  - Intentionally left `L070–L088`, `scripts/qa_world_audit.mjs`, `scripts/qa_set_logic.mjs`, `scripts/qa_set_novelty.mjs`, `src/core/keepOut.ts`, and `src/core/plantSpecies.ts` untouched so `fix/worldbuilding-audit` (Stages S4–S10) merges cleanly. When merging `main` into `fix/worldbuilding-audit`: note `lessons.json` uses IDs `L089`–`L090`, and `scripts/qa_world_collapse.mjs` can stay standalone alongside `qa_set_novelty.mjs` (future optional enhancement: index `fp.streets[]` array in `qa_set_novelty.mjs`).
- **Verification**:
  - `node scripts/qa_world_collapse.mjs --self-test`: `[WORLD COLLAPSE QA PASS]` (4/4 controls).
  - `node scripts/qa_world_collapse.mjs src/series/scratch-stage1/breakdown.ts src/series/scratch-stage1/world.ts --slug scratch-stage1`: `[WORLD COLLAPSE PASS]` (2 streets, 1 horizon, 0 violations).
  - `node scripts/qa_contract.mjs`: `[CONTRACT QA PASS]` (incl. `§8B`).
  - `node scripts/qa_scene_physics.mjs` & `node scripts/qa_breakdown.mjs`: PASS.
  - `npx tsc --noEmit` & `npx eslint src/core/architecture.ts src/core/storyWorldSettings.ts`: exit `0`.
  - `python .agents/skills/toon-3d-story-shorts/scripts/sync_skill.py --update --sync-global --check`: `[SYNC CHECK PASS]` (96 files, 0 drift, 0 leaks).
- **Next**: Claimed `hihu-standar-motor-trust-issue` (`IN_PROGRESS`) using a bespoke roadside commercial intersection setting (`simpang_aspal_niaga` + `customPalette` + unique tag seed) & isolated 3D mechanical cutaway (`setKickstand` in `src/core/vehicles.ts`).

### [2026-12-04 21:53 WIB] Muse — Branch sync: merge `origin/main` `fc0f69e` into `fix/worldbuilding-audit` + core-refactor lock
- **Synced Range / Merge**: merge commit `0595503` — `origin/main` `fc0f69e` (`LLM_COMMS.md` protocol) merged into `fix/worldbuilding-audit`. 1 conflict resolved: `templates/experience/lessons.json` (kept branch L070–L087; union verified 105 lessons, IDs unique, JSON valid; main-side hunk was empty).
- **Lock reserved**: core-refactor row added to Active Locks (see table) — covers `src/core/*` + `scripts/qa_*.mjs`, Stages S1–S10 + cast variety, branch `fix/worldbuilding-audit`.
- **What Changed in Workspace (by the merge)**: `LLM_COMMS.md` added at root; protocol hooks in `AGENTS.md`, `SKILL.md`, `LLM_EXECUTION_PLAYBOOK.md`, `templates/config/AGENTS.md`; Antigravity template sync (94 files).
- **Branch position**: `fix/worldbuilding-audit` now contains `fc0f69e`. Stage 1 commits (`ed25f5e..b6e9e0a`) already on `origin/main`; Stage 2+3 commits + Stage 4 partial (`f02b8ca`) remain branch-only pending final merge after Stage 5.
- **New APIs / QA rules peer LLMs must respect (branch-only, not yet on main)**: `SurfaceZone` registry (`surfaceRegistry.ts`), `createWaterFeature`, `[WATER_CLIP]`/`[NO_SURFACE]`/`[VOID_SURFACE]`, `qa_world_audit.mjs`, `qa_set_logic.mjs`, `qa_set_novelty.mjs` (street-seed uniqueness, set-content hash, cast rotation N=3), street layout grammar (`bend | variable_width | plaza | dead_end`), ditch opt-in default `false`.
- **Verification**: `python sync_skill.py --update --sync-global --check`: `[SYNC CHECK PASS]` (102 files, 0 drift, 0 leaks); `npx tsc --noEmit`: exit `0`. No local renders (cloud stills only, per `AGENTS.md`).
- **Notice**: Stage 4 (S4+S8) in progress on this branch with uncommitted gate wiring; no episode production, no video renders. Episode `hihu-standar-motor-trust-issue` untouched (Antigravity lock respected).
### [2026-12-04 21:40 WIB] Antigravity (Gemini) — Multi-LLM `LLM_COMMS.md` Setup & Sync Audit of `c21dde4`
- **Synced Range Analyzed**: `534c0d6..c21dde4` (24 commits from peer LLM / Muse) — local `main` fast-forwarded cleanly to `c21dde4`.
- **What Changed in Workspace**:
  - Created `LLM_COMMS.md` at repo root as the single shared cross-LLM commit log and lock board.
  - Added generic `LLM_COMMS.md` fetch/analyze/log protocol hooks to `AGENTS.md`, `.agents/skills/toon-3d-story-shorts/SKILL.md`, and `.agents/skills/toon-3d-story-shorts/references/LLM_EXECUTION_PLAYBOOK.md` (strictly keeping private episode tokens out of `.agents/skills/`).
  - Ran `sync_skill.py --update --sync-global --check`, which also caught up `.agents/skills/toon-3d-story-shorts/templates/` (94 files across `templates/src/core/`, `templates/scripts/`, `templates/experience/`, `templates/config/`) with `c21dde4` (`0` drift, `0` private release leaks).
- **Verification**:
  - `python .agents/skills/toon-3d-story-shorts/scripts/sync_skill.py --update --sync-global --check`: `[SYNC CHECK PASS]` (94 files, 0 drift, 0 leaks).
  - `npx tsc --noEmit`: exit `0`.
  - `node scripts/qa_contract.mjs`: `[CONTRACT QA PASS]`.
- **Peer Commit Audit Summary (`534c0d6..c21dde4` by Muse)**:
  - Observed new episodes `src/series/gosip-tiga-kampung/` (`ep08`, `92.0/100`), `src/series/jamu-air-gula/` (`ep09`, `83.5/100`), and `src/series/scratch-stage1/`.
  - Observed new `src/core/` modules: `gossipPhone.ts`, `jamuProps.ts`, `placeboCutaway.ts`, `surfaceRegistry.ts` (`SurfaceZone` registry + `[WATER_CLIP]` / `[VOID_SURFACE]` / `[SURFACE_OVERLAP]`), `gossipTruthMeter.ts`, `inversionCutaway.ts`.
  - Observed **Stage 1 Engine & QA Hard Gates (`L041–L069`)**:
    - `scripts/qa_world_audit.mjs` replaying literal `world.ts` placements (`[WORLD_UNDECLARED_PROP]`, `[WORLD_AUDIT_UNREPLAYABLE]`, `L067`).
    - `L061` ditch opt-in & far-side separation from hero lot; `L062–L064` no blanket `ground` over gutters; `L066` `support: { relation, targetId }`; `L068` honest hitbox radii (`[RADIUS_FAKE]`); `L050` 3x3 still grid is non-blocking informational report.
    - Verified `auditCameraLineOfSight` + `Test 9` in `scripts/qa_scene_physics.mjs`, `§8` in `scripts/qa_contract.mjs`, and 9:16 `±0.86` cutaway updates in `src/core/wrappedProps.ts` are cleanly intact at `c21dde4`.
- **Action / Notice for Peer LLMs (including Muse)**:
  - Please append a log entry here on every future commit (`HEAD` update) noting any `src/core/` API edits, new `scripts/qa_*.mjs` gates, or active `experience/anti_repetition_ledger.json` claims.
  - Antigravity currently holds a pending reservation (`RESERVED_PENDING_USER_APPROVAL`) for `hihu-standar-motor-trust-issue` (`desa_lereng_gunung · golden_afternoon` or `perumahan_lama_80an · dusk_twilight`); please avoid claiming that slug/mood combo unless released.

---

### [Reference Backfill] Peer LLM (Muse) — `c21dde4` Stage 1 Architecture, `ep08`, & `ep09`
- **Commit Head**: `c21dde4` (pre-`LLM_COMMS.md` milestone, summarized from `git diff`/`experience/CHANGELOG.md` during sync check-in).
- **Highlights**:
  - Shipped `ep08` (`gosip-tiga-kampung`) & `ep09` (`jamu-air-gula`) + `scratch-stage1/`.
  - Enforced Stage 1 Ground & Prop Reality gates (`L041–L069`), `SurfaceZone` (`src/core/surfaceRegistry.ts`), and `scripts/qa_world_audit.mjs`.
  - Updated `.agents/skills/toon-3d-story-shorts/SKILL.md` (rule #9 Stage 1) and `scripts/qa_contract.mjs` (`§8`).
