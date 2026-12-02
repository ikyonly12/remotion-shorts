# Cross-LLM Execution Playbook (`v3.2.0` — Model-Agnostic Operating Manual)

> **Audience**: ANY AI coding agent or LLM (Claude, GPT, Gemini, Cursor, Codex, Windsurf) running in a fresh session or brand-new repository.
> **Purpose**: Guarantee that you produce **1080×1920 30fps Blender-grade PBR + Editorial 2D story shorts** matching our calibrated v3.2 standards WITHOUT repeating any of the 15 historical failure classes (`experience/lessons.json` `L001–L017`).

---

## 0. Bootstrapping a Brand-New Repository (Zero Prior Context)

If the current repository does NOT yet contain `src/core/`, `scripts/`, and `experience/`:

```bash
python <this-skill-dir>/scripts/bootstrap_workspace.py --target .
npm install
python scripts/fetch_cc0_assets.py --build-index --install-pack tier1_full --register-ts
python scripts/fetch_cc0_sfx.py --list
node scripts/qa_contract.mjs && node scripts/qa_scene_physics.mjs && node scripts/qa_breakdown.mjs
```

> **Never skip `experience/lessons.json`!** `bootstrap_workspace.py` copies the entire `experience/` memory bank (`episodes.jsonl`, `lessons.json`, `anti_repetition_ledger.json`, `creative_playbook.json`, `CHANGELOG.md`) into the new workspace so you inherit every lesson from day 1.

---

## 1. Golden API Cheat Sheet (Copy-Paste Correct Patterns!)

### A. Urban Street Zoning (NEVER Place a Building in the Middle of a Road!)
```ts
const street = createVillageStreet({
  key: "ep_st",
  archetype: "perumahan_lama_80an", // Pick an UNUSED archetype from `learn_from_episode.py --mode recall`!
  assets,
  alleyWidthM: 4.0,
  layout: "straight", // or "t_junction" when hero shop faces approaching camera down an alley!
  reserveHeroLot: { side: "right", z: -4.0, width: 5.5 },
});
const lot = street.zoning.heroLots[0];
heroWarung.group.position.set(...lot.pos);
heroWarung.group.rotation.y = lot.rotY;
// Pass `street.zoning.roadCorridor` directly into `LocationBible.hazardCorridors` in `breakdown.ts`!
```

### B. Multi-Style Signage & Interior Wall Artwork (ZERO Cloned Green-White Metal Boards!)
```ts
// 1. Always pass explicit non-cloned `style:` matching the real-world object:
const shopTex = signBoardTex("ep_warung_sign", ["WARUNG SOTO PAK DHE", "BUKA 05.30 • SOTO AYAM"], {
  style: "spanduk_warung", // Options: "spanduk_warung" | "papan_kayu_cat" | "papan_kapur" | "seng_jadul" | "neon_box" | "poster_kertas" | "plang_rt_rw" (RT/RW ONLY!)
  weathered: true,
});

// 2. NEVER use signBoardTex for room paintings! Use `wallArtworkTex()` + synced `clockFaceTexAt()`:
const artTex = wallArtworkTex("room_art_1", "rice_terrace", { caption: "PAGI DI DESA" });
const clockTex = clockFaceTexAt("room_clk", "05:30"); // Same HH:MM as bedroom alarm clock!
```

### C. Interior Rooms Without Double-Furniture (`createPBRRoomShell`)
```ts
// If placing CC0 furniture (sofa_01, coffeetable_01, television_01), ALWAYS use `empty_shell`:
const room = createPBRRoomShell({ key: "ep_room", assets, roomType: "empty_shell", clockTime: "05:30", zOffset: 80 });
// If story says "bedroom / kamar tidur", ALWAYS use `roomType: "bedroom"` (real bed + pillow + guling + nightstand!):
const bedroom = createPBRRoomShell({ key: "ep_bed", assets, roomType: "bedroom", clockTime: "05:30", zOffset: 80 });
```

### D. 2D→3D Character Direction, Sockets, Grounded Shadows & Anti-Freeze Acting
```ts
// 1. Riding away from camera (`-Z`) or talking toward a building (`-Z`) -> use `bodyBack()` + `hat: "helmet"` on moto!
bodyBack(p, { ...OUTFIT_RIDER, hat: "helmet", hatCol: "#2b5972" }, { mode: "ride_moto", armPose: "ride", breath: t, light: lA, editorial: true });

// 2. Sleeping in bed or slumped on a warung counter -> use real sleep postures w/ Zzz:
bodyFront(p, OUTFIT_MBAH, { mode: "sleep_desk", zzz: true, breath: t, light: lA, editorial: true });

// 3. Speaking character posing -> transition poses every <= 2.2s (NEVER freeze 4s in hands_up_shock!):
const act = poseAtBeat(t, shotStartSec, [
  { afterSec: 0.0, pose: "hands_up_shock", expr: "shock" },
  { afterSec: 1.6, pose: "head_scratch", expr: "nervous" },
  { afterSec: 3.1, pose: "point", expr: "amused" },
]);

// 4. Holding a 3D prop (megaphone, flashlight, tool) -> attach via 2D->3D socket, NEVER guess XYZ!
attachPropToActorSocket(megaphoneObj, [bx, 0, bz], "mouth", cam, { aimTarget: warungPos, rotOffsetY: Math.PI });

// 5. Always pass `groundY` on ActorPlace when jumping/riding so contact blob shadow stays on the floor!
actors.push({ key: "...", draw: ..., x: bx, y: jumpY, z: bz, groundY: 0 });

// 6. Single-hand held 2D prop (e.g. coffee mug) -> defaults to `propHand: "right"` (never duplicates into both hands!).
```

### E. Commercial-Safe YouTube Audio, Diegetic vs Comedic Gag & Voice DSP
```json
// In `voice/lines.json`:
{
  "text": "Kukuruyuk, Mbah, kopinya udah ditunggu!",
  "mood": "shock",
  "voice": "id_pemuda_enerjik",
  "speaker": "bagas",
  "voice_fx": "megaphone",
  "pause": 0.14
}
// For elderly speakers (`mbah`/`kakek`), pair `id_sesepuh_jawa` with `"weight": "elder_gravel"` and `"speed": 1.04`!

// In `audio/audio_plan.json`:
{
  "sfx": [
    { "t": 2.8, "file": "public/sfx/animal/rooster_real.ogg", "gain_db": -12.0, "intent": "real_world" },
    { "t": 14.0, "kind": "rooster_fals", "pa_horn": true, "gain_db": -14.0, "intent": "speaker_recording" },
    { "t": 25.4, "file": "public/sfx/alarm/alarm_twin_bell.mp3", "clip_dur": 1.5, "gain_db": -13.0, "intent": "real_world" }
  ]
}
```
- **Commercial YouTube Rule**: Only use `CC0-1.0` / `Public-Domain` / `CC-BY-4.0` (with attribution) audio. **NEVER** download or mix `CC-BY-NC` or `Sampling+`. Prefer `python scripts/fetch_cc0_sfx.py --search-wikimedia "<query>"` (zero commercial API fees) or user-supplied YouTube Audio Library / manual CC0 downloads imported via `--import-file`.
- **Real vs Comedic Gag Rule**: Real-world animals/alarms/cooking MUST use real CC0 recordings (`public/sfx/`); intentional fake recordings, speaker gags, or cartoon accents (`intent: "comedic_gag" | "speaker_recording" | "cartoon_accent"`) are explicitly allowed as procedural/warped SFX!

---

## 2. 15-Item Forbidden Anti-Pattern Rejection Matrix

| # | Forbidden Anti-Pattern | Automated Blocker / Fix |
|---|---|---|
| 1 | Identical green-white metal boards (`#2e5945`/`#b0a388`) everywhere | `[V3.2_SIGNAGE_ANTI_CLONE]` → pass explicit `SignStyle` + `wallArtworkTex()` |
| 2 | Warung / building sitting in the middle of a road | `[ROAD_RIGHT_OF_WAY]` & `[ROAD_RIGHT_OF_WAY_3D]` → use `reserveHeroLot` / `t_junction` |
| 3 | CC0 sofa/table/TV stacked on default living-room `createPBRRoomKit` | `[V3.2_ROOM_NO_DOUBLE_FURNITURE]` → use `createPBRRoomShell({ roomType: "empty_shell" \| "bedroom" })` |
| 4 | Kettle/props clipping inside display case or unmounted floating props | `[REAL_3D_COLLISION]` & `[FLOATING_PROP_3D]` in `qa_scene_physics.mjs` |
| 5 | Floating lightbulbs w/o cords, detached Limasan roof tier, unstrung sachets | Fixed structurally in `warungAudioProps.ts` & `architecture.ts` |
| 6 | Riding motorbike sideways/backwards without helmet | Use `bodyBack()` + `hat: "helmet"` when riding away from camera |
| 7 | Floating 3D handheld props (megaphones/tools) at guessed XYZ | Always use `attachPropToActorSocket()` in `cast.ts` |
| 8 | Two identical coffee mugs drawn in both hands | Fixed in `toon.ts` via `propHand` (default `"right"`) |
| 9 | Missing 2D→3D shadows in daytime/indoor or blob shadow flying on jump | Fixed in `lights.ts` (`actorShadow: true`) & `cast.ts` (`groundY`) |
| 10 | Sleeping actor snapping awake early in background before wake trigger | `[STATE_CONTINUITY]` in `sceneBlueprint.ts` (`stateTransitions`) |
| 11 | Vehicle already parked at destination before its arrival shot | `[PROP_CONTINUITY]` in `sceneBlueprint.ts` (`propTimelines`) |
| 12 | Speaking actor frozen in one pose (`hands_up_shock`) for > 2.4s | `[POSE_FREEZE]` → use `poseAtBeat()` |
| 13 | Western espresso cart / highway crosswalk strips in rural kampung | `[V3.2_PROP_CULTURAL_FIT]` + `checkPropCulturalFit()` |
| 14 | Crossfade (`xfade > 0`) ghosting across location cuts or half-sliced edge actors | `[TRANSITION_GHOSTING]` & `[EDGE_CROP_ACTOR]` in `sceneBlueprint.ts` |
| 15 | Declaring episode done without watching/listening to final MP4 | **Mandatory Stage 6.5 Multimodal MP4 Critique** below! |

---

## 3. Exact Preflight Verification Sequence (ALL Must Exit 0 Before Cloud Render!)

```bash
python scripts/learn_from_episode.py --mode recall --slug <slug>
python scripts/tts_engine.py src/series/<slug>/voice/lines.json --check-casting
python scripts/fetch_cc0_sfx.py --check-plan src/series/<slug>/audio/audio_plan.json --strict
python -u scripts/check_and_render.py --slug <slug> --comp <CompId> --stage preflight
```
`--stage preflight` automatically enforces:
1. `test_subtitles.mjs` (0 overflows)
2. `qa_camera.mjs` (lens spread & anti-repetition)
3. `qa_contract.mjs` (all L1 + v3.2 engine invariants)
4. `qa_scene_physics.mjs` (real Three.js `Box3` road ROW, collision, zero-floating & bedroom shell)
5. `qa_breakdown.mjs` (`LocationBible × MoodRecipe`, horizon, ROW, continuity, edge-crop, transition ghosting)
6. All v3.1 + v3.2 Anti-Laziness Hard Blockers (`check_v3_anti_laziness_gates`)
7. `npx tsc --noEmit` & `npx eslint`

---

## 4. Mandatory Stage 6.5: Multimodal MP4 Critique (NEVER Skip!)

After GitHub Actions finishes `render-sharded.yml` and you run `scripts/short_qa.py`:
1. **Open the actual stitched MP4 file directly** (`read_file` on `out/final/<slug>/<slug>-1080p.mp4` — watch video + listen to audio end-to-end, NOT only static grids!).
2. Audit all **7 Multimodal Dimensions**:
   1. **Urban Spatial Logic**: Are all buildings cleanly on roadside lots/curbs, zero road lines driving into walls?
   2. **Real-3D Geometry & Zero-Floating**: Zero colliding props, zero double furniture, corded lamps, joined roofs, realistic indoor dust size (`<= 0.016`)?
   3. **Signage & Artwork Diversity**: Zero identical green-white boards, authentic local banners/wood/chalk signs, real illustrated home art?
   4. **2D→3D Acting & Physics**: Correct facing (`bodyBack` when moving away), helmet on motorbike, handheld props anchored to sockets, grounded shadows, pose changes `<= 2.2s`?
   5. **Story State, Clock & Vehicle Continuity**: Sleeping actors stay asleep until wake beat, clocks agree, vehicles never teleport?
   6. **Audio Realism & Commercial Safety**: Commercial-safe CC0/PD audio for real-world sounds (`comedic_gag` clearly intentional), Voice DSP active on megaphones/phones/walls, elder voice sounds genuinely elder?
   7. **Transitions, Framing & Subtitles**: Hard cuts across locations (no ghosting), no half-sliced edge actors, legible gold subtitles & clean watermark clearance?
3. Log metrics & any discovered flaws permanently into the shared Experience Brain:
   ```bash
   python -u scripts/learn_from_episode.py --mode learn --slug <slug> \
     --mp4 out/final/<slug>/<slug>-1080p.mp4 --qa-dir out/qa/<slug>/mp4_qa \
     --archetype <archetype> --time-mood <mood> --surprises "<dev1>,<dev2>" --auto-sync
   ```
   If any visual/audio flaw is spotted, record it immediately with `--mode feedback --auto-sync` and report it honestly to the user!
