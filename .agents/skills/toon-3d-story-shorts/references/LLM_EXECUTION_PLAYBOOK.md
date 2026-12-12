# Cross-LLM Execution Playbook (`v3.3.0` — Model-Agnostic Operating Manual)

> **Audience**: ANY AI coding agent or LLM (Claude, GPT, Gemini, Cursor, Codex, Windsurf) running in a fresh session or brand-new repository.
> **Purpose**: Guarantee that you produce **1080×1920 30fps Blender-grade PBR + Editorial 2D story shorts** matching our calibrated v3.3 standards (2D-welded handheld props, visible golden sunlight/god-rays, varied Indonesian architecture & crowds, Camera Grammar v3.3, zero green-white signs, & 100% clean commercial release) WITHOUT repeating any historical failure classes (`experience/lessons.json` `L001–L040`).

---

## 0A. Multi-LLM Shared-Repo Sync Protocol (`LLM_COMMS.md`)

When working in a repository shared with other LLMs or remote operators committing to `origin/main`:
0. **If the workspace has `comms/README.md` (multi-agent protocol), follow it instead of `LLM_COMMS.md` (frozen archive): `AGENT_ID` + `Agent: <id>` trailer on every commit, `python scripts/agent_guard.py status` at start, lock claims in `comms/locks/`, your own log `comms/<id>.md`, namespaced lesson files `experience/lessons.d/<id>/`.**
1. **Fetch & Analyze First**: Always run `git fetch origin` before modifying code or claiming an episode. If `HEAD..origin/main` has unseen commits, inspect `git log --oneline HEAD..origin/main` and `git diff --stat HEAD..origin/main` (focusing on `src/core/`, `scripts/`, `experience/`, `.github/`, and `src/Root.tsx`), then fast-forward cleanly (never `--force`).
2. **Coordinate via `LLM_COMMS.md`**: Read `LLM_COMMS.md` (if present at workspace root) for active episode/`src/core/` locks, breaking engine/QA rules, and peer analysis. Reserve your episode/core lock before starting, and append a structured commit entry (`Timestamp`, `LLM`, `Commit/Range`, `Changes`, `API/QA Notes`, `Verification`) before pushing. Keep `LLM_COMMS.md` at repo root only — never mirror it or private episode chatter into `.agents/skills/`.

---

## 0. Bootstrapping a Brand-New Repository (Zero Prior Context & Clean Commercial Baseline)

If the current repository does NOT yet contain `src/core/`, `scripts/`, and `experience/`:

```bash
python <this-skill-dir>/scripts/bootstrap_workspace.py --target .
npm install
python scripts/fetch_cc0_assets.py --build-index --install-pack tier1_full --register-ts
python scripts/fetch_cc0_sfx.py --list
node scripts/test_subtitles.mjs && node scripts/qa_contract.mjs && node scripts/qa_scene_physics.mjs && node scripts/qa_breakdown.mjs
```

> **Self-Contained Clean Experience Brain!** `bootstrap_workspace.py` installs a 100% sanitized commercial `experience/` directory (all calibrated `L001–L040` rules & `creative_playbook.json` pre-loaded, empty `episodes.jsonl` & clean `anti_repetition_ledger.json`, ZERO private creator video leaks!). Anti-repetition works purely from each workspace's own `experience/anti_repetition_ledger.json` even if older `src/series/*` folders are removed!

---

## 1. Golden API Cheat Sheet (v3.3 Patterns — CHOOSE, Never Copy!)

> **Stage 3 (L078–L081, L087): there is NO single correct street pattern to copy.** The old title of this section said "Copy-Paste Correct" and gave one street snippet — three shipped episodes copied it byte-for-byte (same seed, same dressing block, same hero outfits, 48% identical lines). Pick ONE of the three patterns below that fits the story's geography, change the seed, generate the dressing from that seed, and rotate the cast. The novelty gate (`scripts/qa_set_novelty.mjs`, hard preflight gate) rejects a repeated street seed, a copied dressing block (>= 4 identical template+x+z triples), a too-similar set (similarity >= 0.60), and a repeated hero outfit — all as hard fails.

### A. Urban Street Zoning & Varied Architecture — Story-Fitted Visual Settings (`L089–L090`, NEVER Place a Building Mid-Road!)

**Pattern 1 — wide straight street, morning market (layout `"straight"`):**
```ts
// 1. Derive a UNIQUE story seed + bespoke setting palette (`src/core/storyWorldSettings.ts`, L089)
//    NEVER copy an old episode's `seed` or cram a specialized setting into a mismatched template!
const bespokePal = defineBespokeStreetSetting({
  id: "ep_bespoke_setting",
  description: "Story-matched commercial roadside asphalt corridor",
  walls: ["#e5dfd1", "#cfd9df", "#e4cfb8", "#d2dbd0"],
  accents: ["#3f586e", "#874b34", "#4a6656"],
  roofs: ["#5f676e", "#94543b", "#78533f"],
  kinds: ["warung_shophouse", "corner_kiosk", "house_2f_balkon"],
  roadPbr: "asphalt_02",
  roadCol: "#52565c",
  defaultWidthM: 5.2,
  openGardenChance: 0.08,
  posterLines: null,
});
const street = createVillageStreet({
  key: "ep_st",
  archetype: "ep_bespoke_setting", // bespoke setting above — pick UNUSED archetype from `learn_from_episode.py --mode recall`!
  customPalette: bespokePal,
  assets,
  seed: createSeedFromStoryTag("ep-slug-location"), // Unique per story & per street!
  lengthM: 52,
  alleyWidthM: 5.2,                      // wide: market stalls + becak pass each other
  layout: "straight",
  reserveHeroLot: { side: "right", z: -9.5, width: 6.0 }, // z comes VERBATIM from SITE_PLAN.street.heroLotZ (rolled bucket, never hand-picked, never -4 — see L1 §2 item 12)
  sideDetail: "both",
});
```

**Pattern 2 — bending street + plaza, dusk gossip (layout `"bend"` + `"plaza"`):**
```ts
const street = createVillageStreet({
  key: "ep_st",
  archetype: "perumahan_lama_80an",
  assets,
  seed: 20261221,                        // fresh seed — bend/plaza params derive from it
  lengthM: 44,
  layout: "bend",                        // road turns at a seed-derived z, side leg along X
  bendDir: "left",                       // or omit: derived from the seed
  reserveHeroLot: { side: "left", z: -8.8, width: 6.4 }, // z from SITE_PLAN.street.heroLotZ (rolled bucket, never -4)
});
// A second street further down the road gives the plaza:
// createVillageStreet({ ..., layout: "plaza", plazaLenM: 12, plazaExtraM: 1.4, ... })
// — widened mid-section + raised sitting-pad terrace opposite the hero lot.
```

**Pattern 3 — dead-end alley, night patrol (layout `"dead_end"`):**
```ts
const street = createVillageStreet({
  key: "ep_st",
  archetype: "desa_lereng_gunung",
  assets,
  seed: 20261222,
  lengthM: 36,
  alleyWidthM: 3.2,                      // narrow: intimate 3.2 m alley, not a highway
  layout: "dead_end",                    // turnaround square + end-cap building facing down the street
  withDrainGutter: false,                // no gutter on a patrol alley (ditch opt-in, L061)
  reserveHeroLot: { side: "right", z: -7.2, width: 5.2 }, // z from SITE_PLAN.street.heroLotZ (rolled bucket, never -4)
});
```
```ts
const lot = street.zoning.heroLots[0];
heroWarung.group.position.set(...lot.pos);
heroWarung.group.rotation.y = lot.rotY;
// Pass `street.zoning.roadCorridor` directly into `LocationBible.hazardCorridors` in `breakdown.ts`!
// Write every createVillageStreet call out in full: the gates replay the street from the call
// text alone, so a shared-opts spread hides archetype/seed and makes the street UNREPLAYABLE.
// Multi-location guard (L090): if your story uses 2+ streets or 2+ createHorizonEnvironment() rings
// (e.g. workshop + residential), wrap EACH inside its own THREE.Group toggled exclusively via `.visible`!
```

> **Bare side walls (L033, mechanism L035):** houses are detailed ONLY on the front face (z≈0) — the side faces (x=±w/2) and back are bare plaster. When you block a shot that looks along the gang or from the side, aim at a DETAILED front facade; a bare side wall filling the frame is a defect, not a background. If a house side is unavoidably exposed (next to a hero lot, a gap, or a street end), dress that side with `sideDetail: "both"` on `createVillageStreet` (or `"left"`/`"right"`/`"both"` on a single `createModularBuilding`) — it adds a barred side window + roster vent + checker dado + plaster lis, default `"none"` so shipped episodes are untouched. Never skip wall dressing with a bare "afraid it will float" excuse — anchor decals to facades whose positions come from `street.zoning` (`wallFaceDist` / `heroLots`).
> **Dressing is generated from the episode seed, NEVER copied between episodes (Stage 3, L080–L081):** a dressing block copied from an earlier episode fails the novelty gate `[DRESSING_COPY]` (>= 4 identical template+x+z triples) and usually also `[SET_TOO_SIMILAR]`. Generate pot/bin/chair/lamp positions from the new seed (vary x/z by metres, not centimetres), and never paste a `placeCC0Model` block from another episode's `world.ts`. The same rule covers cast: a hero outfit reused from the previous episode fails `[CAST_OUTFIT_REPEAT]` — pick an unworn preset from `cast.ts` `HERO_OUTFIT_PRESETS` (L087, rotation window N=3).
> **Ditch opt-in + water is data (Stage 1, L061–L064):** `withDrainGutter` defaults to `false` — do NOT copy-paste `withDrainGutter: true` from old episodes. A gutter belongs only on an ordinary kampung road, away from the warung door / hero lot / staging area, and when opted in the builder puts it on the FAR side from `reserveHeroLot` (hero lot right → gutter left). NEVER copy dressing coordinates from an old episode: the old fern/utility-box coords (x≈−2.2) now sit in the gutter water and `placeCC0Model` throws `[WATER_CLIP]` on them. Every water surface is a registered `SurfaceZone` (`kind: "water"`); every placement goes through the street's registry (`registryFromZones(street.surfaces)`) and is ground-checked — water / void / no-surface REJECTS. In `breakdown.ts`, declare the water zone and split the ground around it — NEVER a giant blanket `ground` zone (`[SURFACE_OVERLAP]`). The world audit (`qa_world_audit.mjs`, hard preflight gate) replays the REAL `world.ts` street geometry: a prop the breakdown never declares fails `[WORLD_UNDECLARED_PROP]`, and a street group offset MUST use literal numbers (`.group.position.set(0, 0, -70)`) or the audit fails `[WORLD_AUDIT_UNREPLAYABLE]`.
> **God-rays must be world-anchored on moving cameras (L037):** `rig.sunRays` follows the camera look target every frame by default (`godRaysAnchor: "camera"`) — on parallax/crane/orbit/crash-zoom shots the beams slide through rooftops and tent, read as diagonal smears over poles and signs, and are frozen in time. On any moving-camera golden/day shot pass `godRaysAnchor: "world"` (+ `godRaysShimmer` ≤ 0.25 with `godRaysTime` = frame/30) in the `world.ts` lighting opts. Never sandwich a single golden shot between night shots — dusk→night must be monotonic. Volumetric light cones (`createVolumetricLightCone`, L038) are gradient + Fresnel feathered — never ship a flat-opacity light shell.

### B. Multi-Style Signage & Interior Art (ZERO Green-White Boards — `plang_rt_rw` & `classic_enamel` DELETED!)
```ts
// 1. Always pass explicit authentic `style:` matching the real-world object:
const shopTex = signBoardTex("ep_warung_sign", ["WARUNG SOTO PAK DHE", "BUKA 05.30 • SOTO AYAM"], {
  style: "spanduk_warung", // Valid v3.3 styles: "spanduk_warung" | "papan_kayu_cat" | "papan_kapur" | "seng_jadul" | "neon_box" | "poster_kertas" | "plat_nomor_rumah"
  weathered: true,
});

// 2. NEVER use signBoardTex for room paintings! Use `wallArtworkTex()` + synced `clockFaceTexAt()`:
const artTex = wallArtworkTex("room_art_1", "rice_terrace", { caption: "PAGI DI DESA" });
const clockTex = clockFaceTexAt("room_clk", "05:30");
```

### C. Visible Golden Sunlight, Volumetric God-Rays & Crisp Shadows (`worldHelpers.ts`)
```ts
// Use `sunMode: "world"` for physically consistent alley sunlight, or place camera-relative sun ahead-diagonal (`sunAz: -24..+24`, `sunEl: 12..20`)!
// Volumetric god-ray light shafts (`rig.sunRays`), warm sun flare (`rig.sunFlare`), & painterly wispy `cloudHD` activate automatically on golden/dawn/dusk/clear exteriors!
const sunDir = applyPBRShotLighting(skyRig, shot.id, mood.lightKey, camSpec, camera, scene, {
  gl,
  hdriTex: assets.hdris[mood.profile.hdri],
  profileOverride: mood.profile,
  sunMode: "world",
  sunAz: 18,
  sunEl: 15,
  godRaysOpacity: 0.18,
});
```

### D. 2D-Welded Handheld Props, Dynamic Crowds, Sprint/Squash & Direction Realism (ZERO Floating 3D Props!)
```ts
// 1. ALL handheld/interactive props MUST be 2D-welded via `HeldProp` inside `bodyFront`/`bodySide`/`bodyBack`!
//    NEVER use deprecated 3D `attachPropToActorSocket()` on new episodes!
bodyFront(p, OUTFIT_HERO, {
  mode: "run", // Dynamic sprint w/ bent knees & dust puffs!
  phase: stepPhase,
  expr: "jaw_drop", // New v3.3 expressions: "tongue_focus" | "jaw_drop" | "eye_roll"
  prop: { kind: "bucket", wood: true, water: true, tilt: -0.25 }, // Also: megaphone, lantern, mallet, broom, spatula, plastic_bag, tray, fishing_rod!
  propHand: "right",
  squash: impactSquash, // 0.12 bounce on landings/reactions!
  breath: t, light: lA, editorial: true,
});

//    Seated motorbike acting (L120 — NEVER teleport rider to mode: "stand" mid-ride!):
//    Use legKickLeft (0..1.2), lookDown: true, wave, armPose: "point" | "hands_up_shock" while mode === "ride_moto"!
bodyFront(p, OUTFIT_RIDER, { mode: "ride_moto", legKickLeft: 0.95, lookDown: true, expr: "nervous", mouthOverride: lip.mouth, breath: t, light: lA, editorial: true });

//    Rider hands ON the grips (L-MUS-009 — mau-uduk-gak shipped dangling "no-hands freestyle" hands):
//    riding wrists are welded to the [RIDER_GRIP] anchors in toon.ts (RIDE_GRIP_HALF_X/Y/SIDE_X) —
//    NEVER pose riding arms from shoulder/chin/hip alone. A one-handed wave/point keeps the OTHER
//    hand on the grip; only hands_up_shock (both arms up, a gag) is exempt. Gate: qa_rider_grip.mjs.

//    Wide-shot readability (L-MUS-010 — mau-uduk-gak S11 f758 shipped five items a viewer reads as
//    "bukan bagian dari world building"): NEVER verify a wide shot's framing at a single u —
//    check the mid-shot still AND u≈0.05/u≈0.95. Canopies must be multi-lobed clusters, never a
//    single smooth sphere (at 30-50 m a sphere reads as a giant dark ball); vines need a stem
//    (disconnected spheres read as grapes); distant riders must be >= 120 px tall or they read
//    as floating heads (their dark 3D bikes vanish on a shadowed road); a low near-level camera
//    over a shadowed road fills the frame with black void (ground > 52% + nothing within 6 m =
//    fail); a pole is either FULLY in frame or FULLY out — never a lone black tip at the edge.
//    Gate: qa_wide_readability.mjs [CANOPY_BALL] [VINE_FLOATING] [RIDER_MIN_SIZE] [ROAD_FRACTION];
//    checklist: no_pole_tip_at_edge.

//    Prop readability (L-MUS-012 — adu-sawer shipped 7 prop defects that only stills caught, i.e.
//    a full fix round each: smooth floating durians, a red-on-red rooster comb (RGB distance 24,
//    read as a red ball), a faceless lion-cat (orange blob), a featureless lele (bent blue pipe),
//    an unlabeled gift pile (plain cardboard boxes), Bu RT delivering dialogue in side profile
//    (second eye never visible), text boards cut mid-word at the frame edge). EVERY hero prop
//    must pass `qa_prop_readability.mjs` BEFORE stills: (a) its declared distinguishing features
//    MUST exist in the built geometry — durian = spikes + stem, rooster/chicken = comb + beak +
//    tail + legs, lele = head + eye + fin + whisker + tail, lion-cat = face + mane + tail + ears,
//    goat = horns + beard + legs; a comb must differ from its body by RGB distance >= 60;
//    (b) every part must REST on a support (<= 3 cm gap), attach to a sibling, or hang from a
//    support above (<= 5 cm) — a perched/held position from a `*PosAt` is checked the same way;
//    (c) a pile/box/shop/sign/board (and an upright sack) MUST carry a label mesh (thin
//    signBoardTex face plane; literal bg/textCol need WCAG contrast >= 3.0); a tipped sack is
//    exempt — its spilled contents identify it; (d) a speaking hero who IS the shot's subject
//    must face the camera (front), never side/back profile while standing — run/walk chase
//    shots are exempt; (e) a text board's face must be whole or out of frame, never 5-95%
//    in frame (mid-word cut); (f) every hero prop must be in-frame AND unoccluded AND >= 40 px
//    tall in at least one still frame. Declare EVERY hero prop via `defineHeroProp` AND build it
//    in a group named after its id (`<group>.name = "<id>"`) — a declared prop with no locatable
//    group cannot be checked and FAILS (shared-builder props — shop/structure/sign/board built
//    by a src/core builder — are exempt as proven builders). Gate: qa_prop_readability.mjs
//    [PROP_FEATURE] [PROP_FEATURE_LOW_CONTRAST] [PROP_FLOATING] [PROP_LABEL]
//    [PROP_LABEL_LOW_CONTRAST] [PROP_UNREGISTERED] [FACE_PROFILE_DIALOGUE]
//    [BOARD_CLIPPED] [PROP_NEVER_VISIBLE]; self-test: `node scripts/qa_prop_readability.mjs --self-test`.

//    VERIFIED-PROPS REUSE RULE (L-MUS-012): the world/layout/seed/dressing of every episode MUST
//    still be brand new (never copy a street, a denah, or a dressing block), BUT a prop whose
//    builder lives in src/core/ AND has passed stills QA in a shipped episode MAY be reused —
//    it passes the readability gate by construction, so reusing it SAVES a fix round instead of
//    risking one. Registry: experience/verified_props.json (builder + verifying episode + the
//    stills that proved it). Adding an entry needs: builder in src/core/, a green stills
//    checklist in the verifying episode, and a lesson entry. Reuse means CALLING the shared
//    builder (e.g. createMotorbikeRig from src/core/vehicles.ts) — never copy-pasting the prop's
//    meshes from another episode's world.ts (that is a dressing copy and fails the novelty gate).

// 2. Running/riding away from camera (`-Z`) or facing building away -> use `bodyBack()` (supports `prop`, `mode: "run"`, `hijab`, `caping`!):
bodyBack(p, { ...OUTFIT_RIDER, hat: "helmet" }, { mode: "ride_moto", armPose: "ride", breath: t, light: lA, editorial: true });

// 3. Speaking character posing -> smooth pose transitions <= 2.2s via `poseAtBeat()` (returns `{ pose, expr, squash, blend }`!):
//    ALWAYS forward the returned `expr` into `bodyFront`/`bodySide` — a cycle helper that returns
//    pose+squash only freezes the face for the whole shot (L034: ep07 shipped exactly this bug).
//    For scripted face beats use `exprAtBeat(t, shotStartSec, [{ afterSec: 0, expr: "shock" }, ...])`;
//    for dialogue use `speakingExpr(t, WORDS, id, "grin", "neutral")` + `mouthOverride: speechLipAt(t, WORDS, id).mouth`.
const act = poseAtBeat(t, shotStartSec, [
  { afterSec: 0.0, pose: "hands_up_shock", expr: "shock" },
  { afterSec: 1.6, pose: "head_scratch", expr: "nervous" },
  { afterSec: 3.1, pose: "point", expr: "grin" },
]);

// 4. Vary cast size naturally (2–6+ speaking roles) & populate crowd scenes w/ `createVillageCrowd()` (4–10+ villagers w/ hijabs, pecis, caping, 2D props!):
const crowd = createVillageCrowd([
  { id: "w1", x: -2.1, z: -5.2, expr: "shock", prop: { kind: "plastic_bag" } },
  { id: "w2", x: 1.9, z: -6.4, facing: "back", mode: "walk", phase: t * 1.4 },
  { id: "w3", x: -1.4, z: -8.0, expr: "laugh", armPose: "gossip_whisper" },
  { id: "w4", x: 2.3, z: -7.5, expr: "shock", prop: { kind: "lantern", lit: true } },
], t, lA);
actors.push(...crowd);
```

> **Larangan kloning mentah (P6, L148):** Objek sejenis TIDAK BOLEH diulang mentah — dua warga, dua rumah, dua warung, dua motor, dua gerobak yang posisinya, rotasinya, warnanya, DAN skalanya sama persis adalah klon; penonton mengenalinya sebelum ceritanya mulai. Aturan praktis: untuk tiap kelompok objek sejenis, variasikan MINIMAL 2 dari 4 ini antar objek: **posisi** (jangan di grid rapi), **rotasi** (yaw berbeda, jangan semua menghadap kamera), **warna** (palet berbeda, bukan sekadar terang-gelap), **skala** (0.9–1.1, anak 0.78). Crowd (`createVillageCrowd`): variasikan `facing` / `mode` / `expr` / `armPose` / `prop` antar figuran — kombinasi (outfit+rambut+pose) harus ≥90% unik dalam 20 figuran. Perhatian: bank outfit hanya berisi 18 entri, jadi di atas 18 figuran keunikan HANYA bisa datang dari variasi pose/prop yang ditulis author — bank saja tidak cukup. Rumah (`houseGrammar`): uji `[SAMEY]` yang sudah ada tetap berlaku (kombinasi atap/dinding/fasad/lantai harus bervariasi per jalan). Penegakan: self-test `node scripts/qa_site_plan.mjs --self-test` (§7 P6: varied-18 18/18, varied-20 ≥18/20, kontrol sensitivitas cloned-24 ≤19/24). TIDAK ADA gate per-episode untuk kloning — terlalu rapuh untuk teks statis; yang menegakkan di episode adalah aturan ini + checklist stills (`no_visible_twins`).
```

### E. Camera Grammar v3.3 & Immersive Micro-World Cutaways (`camera.ts`)
```ts
// Combine kinetic v3.3 moves with classic establishing/MCU framing + >= 1 immersive animated micro-world cutaway!
crashZoomShot({ target: [0, 1.48, -3.2], fromPos: [0.4, 1.5, 0.8], fromFov: 54, toFov: 36, progress: u, t }); // toFov >= 34: verify the face stays fully in frame at u=1 (L025)!
orbitArcShot({ center: [0, 1.25, -4.0], radius: 3.4, height: 1.55, startDeg: -36, endDeg: 32, progress: u, t });
followTrackShot({ actorPos: [rx, 0, rz], offset: [1.4, 1.35, 2.7], lookOffset: [0, 1.15, -0.4], t });
parallaxRevealShot({ subject: [0, 1.3, -4.5], startPos: [-2.1, 1.4, 0.6], endPos: [1.6, 1.4, 0.6], progress: u, t });
rackFocusDof({ fromTarget: [0.8, 1.1, -1.2], toTarget: [0, 1.35, -7.5], startF: 360, endF: 405, cInf: 15.0 });
```

> **FOLLOW-TRACK RULE (L023, `qa_camera.mjs:G1` hard fail):** `followTrackShot` tracks a genuinely MOVING actor only. NEVER add a `+ k*u` drift to a fixed `*_BASE` — the look point ends off a stationary actor and the speaker slides out of frame by u=1 while mid-shot stills still pass. Track the actor's TRUE position; get shot life from `swayAmp`/handheld + squash + pose cycling instead.
>
> **MACRO / OTS FLOORS (L024, L026):** Aim every macro at the IDENTIFYING FEATURE (animal HEAD, whole cabinet + context) so it fills 40–80% of frame height — never the body center. With a crowd between camera and subject, shoot OVER it (`overShoulderShot` `distBack >= 4.0`, `height >= 2.2`); a lone anchor passes at `distBack` 1.05–1.35.
>
> **SIGN BACKFACE (L028):** A `DoubleSide` sign plane renders MIRRORED from the back. Always clone the sign for the back side — NEVER rotate the whole group/assembly to fix one sign (the flip moves other objects out of frame and can put geometry across another shot's lens):
```ts
// Backface clone: same texture, rotated PI around the sign's facing axis, ~0.012m behind the front face.
const back = new THREE.Mesh(front.geometry, front.material);
back.rotation.y = front.rotation.y + Math.PI;
back.position.copy(front.position).add(new THREE.Vector3(0, 0, -0.012));
signGroup.add(back);
```

### Camera plan per layout (P9 — film the denah, don't just label it; L142–L146, L150)

A layout the cameras never visit is an unbuilt feature — `scripts/qa_floor_plan.mjs` fails it `[BEND_UNFILMED]` / `[LAYOUT_FEATURE_UNFILMED]`. Plan at least one shot per row before writing `story.ts`:

| Layout | Minimum camera plan (≥1 shot) | Gate |
|---|---|---|
| `bend` | ≥1 shot standing in the side leg, or looking into the side leg from the main leg | `[BEND_UNFILMED]` |
| `plaza` | Staging 360° — ≥1 shot from inside the plaza looking out + ≥1 looking in | `[LAYOUT_FEATURE_UNFILMED]` |
| `dead_end` | ≥1 shot from the closed end (turnaround) looking back out down the street | `[LAYOUT_FEATURE_UNFILMED]` |
| `t_junction` | ≥1 shot travelling along the cross-street (camera on the cross arm) | `[LAYOUT_FEATURE_UNFILMED]` |
| `variable_width` | ≥1 shot in the narrow segment + ≥1 in the wide segment | — (no feature check; cross-axis still required) |
| `straight` | At least 1 cross-axis shot (below) | `[NO_CROSS_AXIS]` |

Every layout also needs ≥1 cross-axis shot and a shot 1 that is not a copy of a previous episode's shot 1 (`[NO_CROSS_AXIS]`, `[S1_COPY_PASTE]`).

> **Pola `crossAxisEstablishing` — kamera dari ujung utara memandang selatan / dari timur memandang barat.** There is NO dedicated `crossAxisShot` helper yet — do NOT invent one inline and do NOT create a new camera file for it. Use the existing `parallaxRevealShot` with the axis flipped: camera at the north end, subject to the south, lateral drift across the street:
```ts
// Cross-axis establishing: camera at the NORTH end looking SOUTH down the street
// (the reverse of the usual south-camera-looking-north opening — this is what
// [NO_CROSS_AXIS] requires at least once per episode).
parallaxRevealShot({ subject: [0, 1.3, -6], startPos: [1.8, 1.6, -20], endPos: [-1.8, 1.6, -20], progress: u, t });
// Across the street (east camera looking west at the opposite row):
parallaxRevealShot({ subject: [-4.5, 1.3, -8], startPos: [4.5, 1.7, -6.5], endPos: [4.5, 1.7, -9.5], progress: u, t });
```
> **TODO (Tahap 4 — dicatat, BUKAN diimplementasikan):** bila pola di atas terbukti kikuk di episode nyata, a future stage may add ONE helper `crossAxisShot` in `src/core/camera.ts` next to `parallaxRevealShot` (same file — never a new file without reason), and this section must then be rewritten to use it. Until then the `parallaxRevealShot` pattern above is the rule.

### F. Interior Rooms Without Double-Furniture (`createPBRRoomShell`)
```ts
const room = createPBRRoomShell({ key: "ep_room", assets, roomType: "empty_shell", clockTime: "05:30", zOffset: 80 });
const bedroom = createPBRRoomShell({ key: "ep_bed", assets, roomType: "bedroom", clockTime: "05:30", zOffset: 80 });
```

### G. Commercial-Safe YouTube Audio, Diegetic vs Comedic Gag & Voice DSP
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

## 2. 40-Item Forbidden Anti-Pattern Rejection Matrix (`v3.3.3`)

| # | Forbidden Anti-Pattern | Automated Blocker / Fix |
|---|---|---|
| 1 | Legacy green-white boards (`plang_rt_rw` / `classic_enamel`) anywhere | `[V3.3_NO_GREEN_WHITE_SIGN]` → deleted from library; use `papan_kayu_cat`, `spanduk_warung`, `poster_kertas`, `plat_nomor_rumah`, etc. |
| 2 | 3D floating handheld props (`attachPropToActorSocket`) | `[V3.3_HANDHELD_2D_ONLY]` → ALL handheld props MUST be 2D-welded via `HeldProp` in `toon.ts`! |
| 3 | Dark overcast golden/senja skies with hidden sun | `worldHelpers.ts` (`sunRays`, `sunFlare`, `sunMode: "world"`) + luminous `dusk`/`dawn`/`golden` profiles! |
| 4 | Hardcoded 4-character casts or empty lifeless crowd scenes | Vary speaking cast (2–6+ roles) + populate lively streets with `createVillageCrowd()`! |
| 5 | Repetitive dark brown-brick boxes on every street | `architecture.ts` pastel plaster + `house_perumahan_kluster` + `house_2f_balkon` + open hillside garden gaps! |
| 6 | Private episode slugs leaked into `scripts/` or `.agents/skills/` | `sync_skill.py` auto-sanitizes `templates/experience/` + runs `scan_private_release_leaks()`! |
| 7 | Warung / building sitting in the middle of a road | `[ROAD_RIGHT_OF_WAY]` & `[ROAD_RIGHT_OF_WAY_3D]` → use `reserveHeroLot` / `t_junction` |
| 8 | CC0 sofa/table/TV stacked on default living-room `createPBRRoomKit` | `[V3.2_ROOM_NO_DOUBLE_FURNITURE]` → use `createPBRRoomShell({ roomType: "empty_shell" \| "bedroom" })` |
| 9 | Kettle/props clipping inside display case or unmounted floating props | `[REAL_3D_COLLISION]` & `[FLOATING_PROP_3D]` in `qa_scene_physics.mjs` |
| 10 | Floating lightbulbs w/o cords, detached Limasan roof tier, unstrung sachets | Fixed structurally in `warungAudioProps.ts` & `architecture.ts` |
| 11 | Riding motorbike sideways/backwards without helmet | Use `bodyBack()` + `hat: "helmet"` when riding away from camera |
| 12 | Two identical coffee mugs drawn in both hands | Fixed in `toon.ts` via `propHand` (default `"right"`) |
| 13 | Missing 2D→3D shadows in daytime/indoor or blob shadow flying on jump | Fixed in `lights.ts` (`actorShadow: true`, darkened `blob`) & `cast.ts` (`groundY`) |
| 14 | Sleeping actor snapping awake early in background before wake trigger | `[STATE_CONTINUITY]` in `sceneBlueprint.ts` (`stateTransitions`) |
| 15 | Vehicle already parked at destination before its arrival shot | `[PROP_CONTINUITY]` in `sceneBlueprint.ts` (`propTimelines`) |
| 16 | Speaking actor frozen in one pose (`hands_up_shock`) for > 2.4s | `[POSE_FREEZE]` → use `poseAtBeat()` |
| 17 | Western espresso cart / highway crosswalk strips in rural kampung | `[V3.2_PROP_CULTURAL_FIT]` + `checkPropCulturalFit()` |
| 18 | Jump cut across a location/subject change (no dissolve declared) or skipping MP4 critique | `[TRANSITION_JUMP_CUT]` (`scripts/qa_transitions.mjs`, L040), `[EDGE_CROP_ACTOR]`, & **Mandatory Stage 6.5 Multimodal MP4 Critique**! A declared 12f dissolve double-exposing 2D actors mid-blend is intended, not `[TRANSITION_GHOSTING]` — that tag fires on a declared dissolve `> 15f` (0.5 s cap, L103) or an UNDECLARED `xfade > 15f` across locations. Same-location dissolve `> 8f` warns `[TRANSITION_SAME_SCENE_GHOST]` (L104). |
| 19 | Mirrored sign text — `DoubleSide` sign seen from the back with no backface clone | Add a backface clone (same texture, rotated PI, ~0.012m behind); NEVER rotate the whole group to fix one sign! |
| 20 | `followTrackShot` on a stationary actor (`+ k*u` drift on a fixed `*_BASE`) | `[L023]` → `qa_camera.mjs:G1` HARD-FAILS preflight! Track the actor's TRUE position! |
| 21 | Single-frame stills sampling for time-varying cameras (follow-track, crash-zoom, push-in, drift) | `[L029]` → Sample >= 2 frames per shot (u≈0.15 and u≈0.85); single mid-shot frames hide end-of-shot defects! |
| 22 | Camera framing a bare house side wall — a giant blank plaster plane filling the frame | `[L033]`/`[L035]`/`[L044]` → Houses are detailed ONLY on the front (z≈0); sides/back are bare plaster. Aim at a detailed front facade; dress any unavoidably exposed side with `sideDetail: "both"` on `createVillageStreet` (barred side window + roster + dado + lis); never skip wall dressing with a bare "afraid it will float" excuse — anchor decals to zoning-known facades! `[L044]`: dressing must sit toward the FRONT of the side face (window at `along=-d*0.28`) and cover the upper band (1-floor vent window at `baseY+2.38`) — mid-depth dressing still reads blank in follow-track frames, and the O1 gate counts ANY dressing as DRESSED, so verify in stills! |
| 23 | Hero/listener face frozen on ONE `expr` for a whole shot (poses cycle, eyes/brows/mouth never change) | `[L034]`/`[L048]` → Change `expr` at least once per beat/dialogue clause via `exprAtBeat()` / `speakingExpr()` (+ `mouthOverride` from `speechLipAt` while speaking); ALWAYS forward the resolved `expr` into `bodyFront`/`bodySide` and include it in the actor Pool `key`! `[L048]`: the expr must ALSO read in a frozen still at the QA sample frame — a squint `laugh` + correctly-closed gap mouth reads ambiguous in a still, so keep eye-open exprs (`grin`) at sample frames and switch after them! |
| 24 | Speaking character's mouth does not match dialogue (frozen expr mouth while the voice speaks) | `[L036]` → `world.ts` MUST wire lip-sync for EVERY on-screen speaker: `lipSyncAt(t, WORDS, speaker)` (one call gives cue + cache `key` + `mouth`), `mouthOverride: lip.mouth`, and the mouth in the actor Pool `key` — a mouth missing from the key never visibly moves. Narrator is voice-only (exempt). `speechLipAt` returns closed mouth (`"dash"`) while idle and skips `"—"` tokens. Timing source of truth is `words.json` generated against the FINAL `voice.wav`. Gate: `node scripts/qa_lipsync.mjs src/series/<slug>` (hard-FAILS unwired speakers; grandfathered pre-lip-sync episodes warn only). |
| 25 | Horizon building overlapping the street corridor — a flat windowless grey wall behind the hero lot / along the gang | `[L039]` → `createHorizonEnvironment` MUST test the building footprint (`|x| - w/2 < corridorHalfW`, 5.2 urban / 11.5 rail, with z-overlap), never the centre: a 12 m-wide building centred outside the corridor still straddles it (ep07 b8: centre x=6.24, w=11.6, spanned x 0.44..12.04). Skip invaders, never reposition — the rest of the skyline stays byte-identical. |
| 26 | God-ray beams slide with the camera / read as diagonal smears over poles and signs / pop back on mid-night-sequence | `[L037]` → On moving-camera golden/day shots pass `godRaysAnchor: "world"` (+ `godRaysShimmer` ≤ 0.25, `godRaysTime` = frame/30) in `world.ts` lighting opts — default `"camera"` anchor re-centers the beam field on the look target every frame. Never sandwich one golden shot between night shots. Gates: `qa_camera.mjs:G7+G8` warn. |
| 27 | Volumetric light cone reads as a solid translucent tent (hard rim ring + hard outline) | `[L038]` → Never ship a flat-opacity light shell: `createVolumetricLightCone` is gradient-textured (0 at apex, peak below source, 0 at base rim) + Fresnel silhouette-feathered. Any future volumetric shell MUST feather its edges AND its silhouette. |
| 28 | `macroInsertShot` aimed at an actor's body point (chest/face) instead of a prop | `[L041]` → A macro on an actor frames the 2D character card, not the prop (ep08 S9: extreme close-up of the face, no phone). Target a standalone 3D prop with its own world position (docked phone, speaker stack); gate `qa_camera.mjs:G9` hard-fails targets < 0.5 m XZ from any hero base! |
| 29 | Mirrored text on a cutaway ring/belt (`DoubleSide` + transparent material) | `[L042]` → Belt text MUST be `FrontSide` + fully opaque (`transparent: false`, `opacity: 1`); the far side shows through mirrored otherwise. **CORRECTED (L060, L154): NEVER flip with `tex.repeat.x = -1` — that renders mirrored, it does not fix it; the old "-1 fallback" lore was a misread of small stills, twice. Belt text is drawn NORMALLY with `repeat.x = 1`; verify ONLY by high-magnification glyph inspection (E spine side, R bowl side, N diagonal). Gate: `scripts/qa_edu_cutaway.mjs [EDU_BELT_FLIPPED]`. Prefer no belt at all in new designs.** |
| 30 | Cutaway rig framed whole in 9:16 — ~40% of the frame top empty, rig piled in the bottom half | `[L043]` → A > 4 m rig cannot fit portrait whole. Frame a SLICE per shot (belt+meter, graph), look centred on the rig (~1.5 m), radius ~5.0, fov 48–50. Never widen to "fit everything". |
| 31 | Hero staged directly behind another hero on the camera axis (~70% covered) | `[L045]` → Lateral separation ≥ 0.8 m from the camera axis, or re-block the shot. Gate `qa_occlusion.mjs:O2-HERO` ray-tests 5 rays per hero (≥ 3/5 blocked = FAIL). A green O1 gate never implied heroes were visible! |
| 32 | Story-critical hero prop too small / dark / edge-cut / generic to read in a still | `[L046]` → Scale hero props ~2× (sarung 60u, key + red fob, open pale wallet, custom koran with red masthead), frame inside the shot, hand LOW at the sample frame. Verify every hero prop in its sample still! |
| 33 | Cutaway data graphic with near-identical bars + pale labels — no visible change | `[L047]` → Bar heights visibly stepped (last ≥ 2× first; decouple from raw values), graph as the shot subject. **SUPERSEDED on labels by L153: value labels MUST be ≥ 0.5 m wide with fontSize ≥ 40 — L047's 0.36 m labels were still unreadable in pixels (gate: `scripts/qa_edu_cutaway.mjs [EDU_LABEL_TOO_SMALL]`).** |
| 34 | Dodging `LEDGER_REPEAT_BLOCK` by editing the `villageArchetype` string in `breakdown.ts` or deleting/rewriting ledger history | `[L049]` → The archetype string must match the built world, and the ledger must record facts. The repeat check is a BUILD-time gate: it hard-fails unvoiced episodes and warns only once `voice/words.json` exists (archetype frozen). Fix stale ledger facts instead; never falsify metadata to make a gate green! |
| 35 | Land plant growing from water / road / plank deck / indoor tile (anthurium in the gutter, sprout through the deck) | `[SET_PLANT_SURFACE]` (`qa_set_logic.mjs`, L071) → plants grow from SOIL or from a POT only; a potted plant is allowed on the shoulder, never in the carriageway, never in water! |
| 36 | Bench / table / chair / crate standing in water or over a void; character staged in / on the gutter; hero lot with no dry-land access from the road | `[SET_FURNITURE_WATER]` / `[SET_FURNITURE_VOID]` / `[SET_CHARACTER_GUTTER]` / `[SET_LOT_ACCESS]` (`qa_set_logic.mjs`, L072–L074) → hard-fail preflight! |
| 37 | QA grid without a comparison frame vs the previous episode, or missing the callback beat; Dimensi 1 < 7/10 closed without a `spatial_logic` follow-up | `[COMPARE FAIL]` / `[COVERAGE FAIL]` (`build_contact_sheet.py`, L076) → the grid build FAILS; `[DIM1 BLOCK]` (`learn_from_episode.py`, L077) → `--mode learn` REFUSES to close the episode! |
| 38 | Archetype that changes only palette/kinds (pesisir without a sea, brick house on a stilt deck, house overlapping the hero lot) | `[ARCHETYPE_HOUSE_MISMATCH]` / `[ARCHETYPE_COASTAL_NO_SEA]` / `[ARCHETYPE_LOT_OVERLAP]` (`scripts/qa_archetype.mjs`, L097–L099, L106) → an archetype MUST change structure (sea + pier + boats, terraces, clamped alley); a `coastal_bay` horizon with no sea anywhere FAILS! |
| 39 | Macro model (giant phone / glass) standing freestanding in the road, or a macro rig built in `world.ts` but declared nowhere; the same hero prop with a different shape/colour/size in another shot | `[MACRO_MONUMENT]` / `[MACRO_UNDECLARED]` / `[PROP_CONFLICT]` (`scripts/qa_scale.mjs`, L101–L102) → declare `macro: true` + a `support` relation, and define the prop ONCE via `defineHeroProp(id, …)`! |
| 40 | Light mood jumping backwards in story time (night → golden) with no time marker in the script | `[TIME_JUMP_UNMARKED]` (`scripts/qa_transitions.mjs`, L105) → one timeline, one light mood; declare `timeJump: true` on the shot AND say the clock moved in the narration! Cutaway/diagram scenes are exempt. |
| 41 | Diving into `world.ts`/`story.ts` with no shot-by-shot speaker/action/DoF blueprint | `[BLUEPRINT_MISSING]` / `[BLUEPRINT_INCOMPLETE]` / `[BLUEPRINT_SPEAKER_OMISSION]` (`scripts/qa_blueprint.mjs`, L118) → author `BLUEPRINT.md` Shot Synchronization Matrix before building scenes! |
| 42 | Off-screen narrator or dialogue from actor A causing actor B's mouth to flap | `[LIPSYNC_SPEAKER_STRIPPED]` / `[LIPSYNC_CROSS_TALK]` (`scripts/qa_lipsync.mjs`, L119) → preserve `speaker` in `WordTiming`/`WORDS`; untagged or foreign lines stay strictly silent (`mouth: "dash"`). |
| 43 | Teleporting rider from `ride_moto` to distant `stand`, or riding with eyes squeezed shut | `[ACTOR_DISMOUNT_TELEPORT]` (`sceneBlueprint.ts`, L120) → use `legKickLeft`, `lookDown`, `wave`, `hands_up_shock` seated on scooter, keep eye-open `expr` while driving, and dismount `<= 0.90m` from stopped bike. |
| 44 | Scene cut (`street` ↔ `cutaway`) stays blurred for 2–3 s waiting for next `DofStop` | `[DOF_SCENE_CUT_BLUR]` (`scripts/qa_camera.mjs:G10`, L121) → add a `DofStop` within `[shot.a - 5 .. shot.a + 18]` aiming at the new scene's hero target! |
| 45 | Same-kind objects / crowd members cloned raw (same position + rotation + colour + scale; two villagers with the same outfit+hair+pose side by side) | `[CLONE]` self-test (`scripts/qa_site_plan.mjs --self-test` §7, L148) + stills checklist `no_visible_twins` → vary ≥2 of position / rotation / colour / scale per group; crowd (outfit+hair+pose) ≥90% unique in 20 figurants (vary `facing` / `mode` / `expr` / `armPose` / `prop` — the 18-entry outfit bank alone cannot do it above 18 figurants)! |
| 46 | Edu cutaway playing in an empty beige void — plinth + objects, no backdrop, no layers, no world | `[EDU_VOID_BACKDROP]` (`scripts/qa_edu_cutaway.mjs`, L152) → Every cutaway rig MUST build a backdrop: a sky/gradient panel, air-layer bands, or diorama wall ≥ 2 m wide behind the mechanism. 4 of 5 audited episodes played the whole edu phase in a void; the one with a real backdrop was visibly the best. Labels pinned to the backdrop read as part of a world; labels in a void read as a slideshow. |
| 47 | Cutaway labels too small to read — title fontSize 34–38, value labels 0.36 m, plaques 0.42 m; labels cut at the frame edge or hit by subtitles | `[EDU_LABEL_TOO_SMALL]` (`scripts/qa_edu_cutaway.mjs`, L153) → Every cutaway label ≥ 0.5 m wide AND fontSize ≥ 40 (titles ≥ 50). A label unreadable in a 540 px still is set dressing, not evidence — make it bigger or delete it. Keep labels out of the subtitle band (bottom 25% of frame) and off the portrait edges. |
| 48 | Brain rendered as a bare glowing sphere ("pink ball") — with gyri detail that vanishes in pixels (thin tubes, near-identical colour) | `[EDU_BRAIN_FLAT_SPHERE]` (`scripts/qa_edu_cutaway.mjs`, L155) → Gyri tubes radius ≥ 0.05 m AND gyri colour ≥ ΔRGB 60 from the brain colour, or do not use a brain at all. Detail that exists in code but is invisible in a still counts as NO detail — visualise the mechanism with real objects instead. |
| 49 | Edu mechanism never moves on screen — beam tilts ±0.012 rad, rig only pulses the brain; the lesson is told by a plaque, not shown | `[EDU_MECHANISM_STATIC]` (`scripts/qa_edu_cutaway.mjs`, L156) → `update(t)` MUST visibly change the mechanism's state: curve travel, continuous rotation, rotation amplitude ≥ 0.05 rad, or a stepped state change on ≥ 1 mechanism material. Brain-only pulsing does not count. If the lesson is "X causes Y", the viewer must SEE X cause Y. |
| 50 | Edu cutaway reuses the same template (teak plinth + brass pole + wood plaque + pink ball) with only the labels changed | L152–L156 + `qa_stills_checklist.mjs` cutaway checks → A new episode's cutaway must be a NEW diorama (new space, new mechanism objects, new backdrop), not the old rig with new text. The Diderot redesign (rack of real clothes + cascading warm light + flipping price tags, no brain, no belt, no wood plaques) is the reference shape: the mechanism is carried by real objects with real content, the change happens on screen, and at most 2 big labels exist. |
| 51 | High-emotion voice line that ships flat — narrator/character "cuma punya jeda", no laugh/sigh/word emphasis (harbolnas L12 "pink pink": both "pink" 0.325 vs 0.318 s, identical) | `[L174]` → `eleven_multilingual_v2` CANNOT laugh/sigh/stress one word (emotion = 3 global knobs per line). Use `eleven_v3` for dialogue + narrator story parts (hook, punchline, emotion), v2 for factual narration/deadpan/minor lines, `eleven_v4` for history only; write audio tags (`[laughs]`, `[sighs]`, …) in the line text with per-line `"model": "eleven_v3"` — only stability 0.5 is sent. Tag 5–8 lines/episode, take 1 only, script ~150–165 words (v3 runs ~1.7–1.9 words/s — a v3-heavy episode sits near the `[ACTING_WPS]` 2.3 floor). A high-emotion line (energy 4–5, or amused/excited/panic/angry/hook_punchy) with no vocalization tag FAILS `[ACTING_NO_VOCALIZATION]` (`scripts/qa_voice_acting.py`); `[pause]` is silence, not vocalization. Tags are filtered out of the alignment before `words.json`. See `VOICE_DIRECTION.md` § Audio tags. |

---

## 2C. Staged verified build — pre-viz local, first-time-right (L-MUS-021/023)

**Why:** the builder is BLIND until cloud stills. tiba-tiba-desember passed
preflight green 2x and still hit R1 51/59 — every defect class (montage months
indistinguishable, S24 plain-orange frame from an orbit through the roof, face
crops in ~7 close-ups, S1 calendar clipped to "EM", sandal unreadable) was only
visible in a rendered frame. Gates read declarations; they never see pixels.
A factory that cannot inspect its own product at the station cannot be
first-time-right. The fix is to see frames DURING the build, in small verified
stages — not build-all-then-discover.

**Pre-viz local — MUSE ONLY** (user authorization 2026-12-07 17:16 WIB; other
agents are forbidden — see AGENTS.md). Command:
```bash
AGENT_ID=muse node scripts/preview-local.mjs --slug <slug> --comp <CompId> --frames <f1,f2,...> [--scale 0.25]
```
Scale ≤ 0.5 (default 0.25 = 270×480), output `out/preview/<slug>/pv_<frame>.jpg`.
Measured on this VM (tiba-tiba-desember, SwiftShader): ~80–90 s/frame typical,
~155 s worst (heavy aula frame); a 5-frame set ≈ 7–8 min warm, 9 frames ≈
13–14 min. Key-frame set (5–9 frames, builder picks): S1, one per location,
the riskiest orbit/travel shot, a hero-prop close-up, the edu board, the final
shot. The builder READS each frame (eyes, chin, prop content, calendar text,
light change) before moving on. Pre-viz is for the builder's eyes only — never
a deliverable, never a substitute for the cloud stills grid, never a render.

**Stages (never skip a check):**
1. **World** → pre-viz 2 frames (wide + hero lot). Is the place readable? Is
   the layout actually filmed, not just labelled?
2. **Cameras** → pre-viz 3 frames (S1, one close-up, the riskiest orbit).
   Is every head whole? Is any camera inside a roof/wall (plain-colour frame)?
3. **Props** → pre-viz 2 frames (hero-prop close-ups). Is the distinguishing
   feature visible? Is the content REAL (a book with text, not blank pages)?
   Is the TEXTURE visible at a 1:1 crop — a smooth untextured hero prop fails
   here, not in stills (flat colour + roughness alone is not texture)?
3b. **Motion** → pre-viz a 3-frame sequence across any walk (start/mid/end)
   and across any camera kick. A translating character MUST show alternating
   foot lift + body bob — a figure sliding with frozen legs is the walk bug.
   A kick MUST show a readable frame-to-frame displacement — an amp that
   measures as nothing is not a punch, remove it or raise it by measurement.
   Never place a kick under a dissolve or on the last frames of the video.
4. **Preflight** (§3) → **cloud stills** → checklist → render.

**Pre-build checklist (BEFORE writing `world.ts`/`story.ts` — declarations
must match the world, or the gates verify phantoms):**
- Every seated speaking/passive actor: declared `headHeight` == the world's
  seated head centre (L-MUS-019: gates projected a 1.48 m standing head while
  the rendered seated head was ~1.04 m — 7 cropped close-ups passed green).
- Every hero prop's content must be REAL (drawn text/lines, never blank
  pages, never an empty board).
- Every walk MUST wire its phase to EVERY facing: the locomotion phase
  (distance-bound, from `locomotionPhase` in `src/core/cast.ts`) must reach
  the character draw call for front AND side AND back — a phase computed but
  passed to only one draw call is a frozen walk (legs never lift, body never
  bobs) even though the character translates. Verify in pre-viz (stage 3b),
  never by reading the wiring.
- Every hero/topic prop must carry visible texture at delivery framing
  (bump/normal/roughness variation or a canvas texture). Organic shapes are
  never plain boxes: fruit is a textured ellipsoid, a footprint is
  foot-shaped (heel + toes), string is strands, not flat bands. Verify at a
  1:1 crop in pre-viz (stage 3).
- Every camera kick declares its motivation in `story.ts` (which beat, why
  the camera reacts), lasts at most 7 frames, never overlaps a dissolve
  window, and never starts within the last 10 frames of the video.
- Every must-read on-screen text (cutaway titles, labels, hadith/verse text)
  must be READABLE — contrast + zero occlusion — for its full hold, minimum
  3–5 s by length. Measure READABLE seconds, not on-screen seconds. A
  glow/lit effect that floods its plaque, or a hand/prop covering any part
  of a label, fails the check. The hadith/verse wording (or its key phrase)
  appears as on-screen text when it is the education beat, not voice-only.
- When the beat involves feet, flour, or footprints, feet + the gag object
  must be inside the frame (verify by probe/NDC, not by eye). The hero prop
  must be fully visible (not blocked by a character, not clipped at the
  frame edge) in every shot where the narration names it. A held paper must
  never cover the speaker's mouth/chin. A clue prop's text must actually
  render (never placeholder dots).
- **Residual yang sudah diketahui di kelas framing kaki/gag/prop (kaki di
  luar frame, hero prop tertutup/terpotong, prop pegangan menutupi wajah,
  teks clue tidak terbaca) wajib diperbaiki di fix round, bukan dicatat lalu
  dikirim — residual yang dicatat tanpa diperbaiki adalah cacat, bukan
  dokumentasi (P6.2, L-MUS-048).**
- Every declared light effect (god rays, volumetric) must be VISIBLE in its
  shot's still — a label in `story.ts` is not a beam.
- Every declared light pair must be named in ≥1 shot (R2: pair in plan,
  never filmed).
- Every orbit/travel path must be checked against roof/wall geometry — run
  `node scripts/prebuild_probe.mjs <story.ts>` (advisory NDC head-box +
  camera-enclosure raycast probes, exit 0; it informs, it does not block).
  The probe covers shots the pre-viz set does not — but it only catches a
  camera inside a COMPACT volume; a camera inside a wide thin shell (the old
  S24 roof slab) is caught ONLY by pre-viz, and interior shells built with
  the episode-local `box()` helper are invisible to the probe (`buildModel`
  does not replay them).

**Fix-round rule:** any shot changed by a fix round is re-verified with
pre-viz BEFORE re-stills. tiba-tiba-desember S17 was a fix-round REGRESSION
(lean→idle pose change cropped the head) that reached R2 stills unchecked —
that must never happen again.

**Proven machinery:** layout / seed / world stay brand-new every episode
(standing rule), but camera rigs, prop builders and light profiles must come
from proven `src/core/` builders or `experience/verified_props.json`. Do not
invent a new rig per episode; a new helper that duplicates a proven builder
is a defect waiting to happen.

## 2D. Penetration prevention — volume discipline (L-MUS-057–061)

Root cause of object-through-object defects: placement was checked by centre
POINT and camera SIGHTLINE, never by VOLUME; no shared collider registry
exists, actors are billboard cards staged by centre, buildings are solid
boxes with applique doors, and several gates were report-only or unwired.
Build so penetration is impossible by construction, then prove it by gate.

**Set & props (decide before code):**
- **1 hero prop** per set — the story object. Everything else is dressing
  that must justify its footprint; a simple set with clear volumes beats a
  dense set nobody can collision-check. Every visible object textured, no
  exceptions.
- **Acting zone free of props:** around every speaking position keep a
  clear disc of radius ≥1.0 m (no pole, sign post, fence, table edge,
  clutter). Dressing lives outside acting zones and camera corridors.
- **Register every solid's AABB** (footprint incl. roof overhang 0.46 m/side,
  awning, fence, pole crossarm 1.15 m) in one collider list as you place it.
  House gap must exceed total overhang (≥0.92 m) or roofs interpenetrate.
  Centre-point checks (`(x,z)` in a surface zone) never prove a footprint fits.

**Actors:**
- Logical actor = **cylinder r = 0.35 m × scale**, `groundY` →
  `groundY + 1.75×scale` (sit: `seatY + 0.95`). The visual card is
  1.296×2.16 m and sweeps ±0.648×scale m as the camera moves — stage the
  cylinder clear of solids, and keep card-edge sweep off props.
- **Path locked to a corridor:** walk/crowd routes are declared corridors
  checked against the collider list before camera work; no verbatim spawn
  `x,z` without a cylinder-vs-solid check. Actor–actor centre distance
  ≥0.45 m (adult) on screen.
- **One `groundY` from the surface:** resolved from the surface registry at
  `(x,z)` or one explicit literal shared by body + blob shadow + support.
  Never two literals that can drift; sunk >0.02 m / floating >0.05 m
  without declared support or mount is a defect. Missing CC0 template or
  missing registry = loud throw, never a silent wrapper at origin;
  `placeCC0Model` always gets the registry (wall-mount = explicit
  `mountNormal` + depth/2 offset), `targetHeight` always set.

**Buildings & decals:**
- **Door/window = real opening** (segmented front + frame, plinth broken at
  the door) whenever an actor enters, looks through, or light passes;
  export/declare the aperture box. Solid-box + applique is background-only,
  and nothing may route through its fake openings.
- **Decals** (sign/poster/plate/front skin): offset **≥0.02 m** off the wall
  **+ `polygonOffset`**; ground layers step ≥0.01 m in one documented order.
  Millimetre stacking under near 0.2 / far 1500 z-fights and reads as
  penetration.

**Camera:**
- Use the **safe camera families** (proven helpers: speaker close, two-shot,
  parallax, crane, macro insert) inside their proven distance bands; any
  new rig or out-of-band offset needs a corridor check first.
- **Camera–solid distance ≥0.35 m** at every frame, path segment included
  (near plane 0.2 + margin) — interpolating helpers (crane/orbit/follow)
  cut corners between samples, so check the segment, not 5 points.
- **Exclusion zones:** poles and sign posts are camera/face hazards — keep
  pole/sign-to-face margin **>0.35 m** at every sample (not just mid-shot),
  and never place a pole/sign inside an acting zone, a staging corridor, or
  the camera corridor. A pole that can cross a face will.

**Light beam:**
- Cone only, **from a real aperture** (window gap, eave slit — declared box)
  **to the floor** (`to.y ≈ 0`, `from.y > 0.5`), opacity 0.06–0.14, dust
  only inside the cone. Built-in `sunRays` OFF in interiors; never anchor a
  beam to the look target through a roof/wall.

**Code checklist before render (all must be true, with evidence):**
1. Collider list complete: every solid placed this episode is in it,
   including street clutter, yard contents, poles, signs, bespoke set.
2. Acting zones + actor corridors + camera corridors clear of solids;
   actor cylinder r0.35, camera–solid ≥0.35 m, pole/face margin >0.35 m.
3. `groundY` single-sourced per actor/prop; openings real + apertures
   declared; decals ≥0.02 m + `polygonOffset`; beam aperture→floor.
4. **Gates green in ENFORCE mode, not report:** `qa_penetration` `[PEN_*]`
   (`[PEN_SOLID]` depth >0.03 m, `[PEN_ACTOR]`, `[PEN_CAMERA]`, `[PEN_BEAM]`,
   `[PEN_GROUND]`, `[PEN_MODEL_EMPTY]` fail-closed), `qa_shake_zero`
   `[SHAKE_ZERO]`, `qa_light_above_only` `[LIGHT_ABOVE_ONLY]` — each proven
   wired in `preflight_unified.mjs`, given the real slug, exit code
   blocking, `--self-test` negative controls failing on the defect shape.
   A report-only PASS (`enforce:false`), a fixture-only PASS, or a gate
   file nobody wired is NOT a pass — name it as unchecked in the log.
   Waivers are per-pair `{a, b, reason}` only, reported, never global;
   `--user-override` use is named in the delivery report.
5. Then §3 preflight → stills checklist → render → Stage 6.5 full watch.
   Penetration that only shows in motion is caught by watching, not by
   proof frames.

## 3. Exact Preflight Verification Sequence (ALL Must Exit 0 Before Cloud Render!)

```bash
python scripts/learn_from_episode.py --mode recall --slug <slug>
python scripts/tts_engine.py src/series/<slug>/voice/lines.json --check-casting
python scripts/fetch_cc0_sfx.py --check-plan src/series/<slug>/audio/audio_plan.json --strict
python -u scripts/check_and_render.py --slug <slug> --comp <CompId> --stage preflight
```
`--stage preflight` automatically enforces:
1. `test_subtitles.mjs` (0 overflows)
2. `qa_camera.mjs` (lens spread & anti-repetition + ep07 framing gates — **G1 follow-track phantom, G3 crash-zoom combo (toFov<34 + pull>0.22), G9 macro-on-actor, G10 DoF scene-cut blur and G11 head-box crop FAIL preflight**; G11 executes the story evaluator and projects the subject's WHOLE head box at u=0/0.5/1 — a distance number never proves a head in frame, L027 corrected in L135. G1/G5/G6/G9 scan ALL shots including the `default:` block. G2/G4/G5/G6/G7/G8 warn and force a stills verification)
3. `qa_occlusion.mjs` (real-builder replay gate — `scripts/qa_geometry.mjs` replays the REAL `createVillageStreet` + hero set, so bespoke archetypes and bend layouts are modelled; **FAILS preflight `[OCCLUSION_MODEL_EMPTY]` when the model is empty/unreplayable, `[OCCLUSION_FACE]` when a pole/jar/counter crosses the face region, and O2 centre/edge blocks of ANY kind**; O1 bare-side-wall and the wide two-shot edge warn and force a stills verification)
3b. `qa_sightline.mjs` (real-3D sightline gate — **FAILS preflight** when `auditCameraLineOfSight` finds a centre/face ray blocked by any real mesh including the hero set, or a camera path sweeping through a house; `[SIGHTLINE_MODEL_EMPTY]` fails closed. House bodies are FrontSide shells, so only the mesh raycast — never an AABB — decides camera-inside-geometry)
4. `qa_contract.mjs` (all L1 + v3.2 engine invariants)
5. `qa_scene_physics.mjs` (real Three.js `Box3` road ROW, collision, zero-floating & bedroom shell)
6. `qa_breakdown.mjs` (`LocationBible × MoodRecipe`, horizon, ROW, continuity, edge-crop, transition ghosting — **plus real-camera framing/extent checks on the executed story cameras**: `[SPEAKER_FRAMING_BOX]` / `[PASSIVE_FRAMING_BOX]` head-box projections and `[SCRIPT_VISUAL_MATCH_EXTENT]` board-corner projections with the real board w/h/postH, L136–L138)
7. `qa_world_audit.mjs` (**world audit HARD-FAILS preflight** — replays the REAL `createVillageStreet` geometry from `world.ts`; a prop on water/void, a blanket ground zone, or an undeclared prop fails)
8. `qa_world_collapse.mjs` (**world-collapse guard HARD-FAILS preflight** — unique seeds, bespoke-setting hygiene, zero spatial/horizon collapse)
9. `qa_set_logic.mjs` (**set-logic gate HARD-FAILS preflight**, L070–L074 — plant-vs-surface, furniture-vs-water/void, character staging vs gutter, dry-land access to every hero lot; a plant in the gutter, a bench on water, a character staged in the ditch, or a warung without dry access fails)
10. `qa_set_novelty.mjs` (**set-novelty gate HARD-FAILS preflight**, L078–L087 — seed uniqueness, dressing copy, set-content hash/similarity, cast rotation N=3)
11. `qa_archetype.mjs` (**archetype-structure gate HARD-FAILS preflight**, L097–L099, L106 — a heavy house on a stilt deck, a `coastal_bay` horizon with no sea, or a house overlapping a hero lot fails; proven by `src/series/scratch-stage5/` which passes all gates)
12. `qa_scale.mjs` (**scale gate HARD-FAILS preflight**, L101–L102 — a macro model freestanding in the carriageway, an undeclared macro rig, or two conflicting `defineHeroProp` definitions for one id fails)
13. `qa_transitions.mjs` (**transitions + time-lock gate HARD-FAILS preflight for Rule-B episodes**, L040, L103–L105 — a declared dissolve `> 15f` (0.5 s) or a legacy `xfade > 15f` fails `[TRANSITION_GHOSTING]`; a backward light step without `timeJump: true` fails `[TIME_JUMP_UNMARKED]`; same-location dissolve `> 8f` warns `[TRANSITION_SAME_SCENE_GHOST]`; legacy episodes warn only)
13b. `qa_far_field.mjs` + `qa_cast_gender.mjs` (**L122/L123 HARD-FAIL preflight for new episodes**): every `createHorizonEnvironment` call carries `setting:`/`farField:{theme,landmarks}` (the far background must show story-fitting silhouettes, never bare fog; `farField:false` forbidden) and every speaking hero `Outfit` declares `gender` matching the voice model (+ speaker-id prefix). Self-tests: `node scripts/qa_far_field.mjs --self-test`, `node scripts/qa_cast_gender.mjs --self-test`.
13c. `plan_site.mjs` → `qa_site_plan.mjs` (**L124 HARD-FAIL preflight for new episodes**): run `node scripts/plan_site.mjs --slug <slug> --brief "..."` BEFORE `world.ts`, paste the `SITE_PLAN.md` literals into `createVillageStreet({ ..., site: SITE_PLAN })`, build the 3 `sig_<id>` signatures and show them in shots. Drift/tampering/missing signatures fail; `qa_set_novelty` fails `[TYPOLOGY_REPEAT]` and `[WORLD_TOO_SIMILAR]` (>= 0.55). A different place = a different typology, edges and house DNA, never a recoloured copy of the previous street. Plus `node scripts/qa_floor_plan.mjs <slug>` (**L142–L146, L150 HARD-FAIL preflight for new episodes**, runs right after `qa_site_plan`): the denah itself must vary — `[FLOOR_PLAN_TOO_SIMILAR]` (≥ 0.60 vs the last 6 site-planned episodes), `[BEND_UNFILMED]` / `[LAYOUT_FEATURE_UNFILMED]` (film the bend / plaza / dead end / cross-street — see the per-layout camera table in §1E), `[NO_CROSS_AXIS]` (≥1 shot looking south or east-west), `[S1_COPY_PASTE]` (shot 1 must not copy a previous episode's shot 1). Legacy slugs in `config/gate_baselines.json` → `floor_plan` are report-only.
13d. `qa_prop_readability.mjs --slug <slug>` (**L-MUS-012 HARD-FAIL preflight for new episodes**): every hero prop must carry its distinguishing features, rest on a support, carry a readable label when it is a pile/box/shop/sign/board, never stage a speaking subject in side/back profile, never cut a text board mid-word at the frame edge, and appear on screen at least once — `[PROP_FEATURE]` / `[PROP_FEATURE_LOW_CONTRAST]` / `[PROP_FLOATING]` / `[PROP_LABEL]` / `[PROP_LABEL_LOW_CONTRAST]` / `[PROP_UNREGISTERED]` / `[FACE_PROFILE_DIALOGUE]` / `[BOARD_CLIPPED]` / `[PROP_NEVER_VISIBLE]`. Self-test: `node scripts/qa_prop_readability.mjs --self-test` (also wired into `qa_contract.mjs` §17).
14. `qa_blueprint.mjs` (**L118 pre-production blueprint gate HARD-FAILS preflight** when `BLUEPRINT.md` is missing or omits shot frame ranges / active speakers / non-speaker closed-mouth rules / Camera+DoF targets)
15. `qa_lipsync.mjs` (**L036 + L119 HARD-FAILS preflight** on `words.json` audio drift, stripped `WORDS` `speaker` tags `[LIPSYNC_SPEAKER_STRIPPED]`, or cross-talk `[LIPSYNC_CROSS_TALK]`; **L176**: speech energy in an inter-word gap next to a tagged v3/v4 line only warns `[LIPSYNC_TAG_GAP]` — tag vocalization, not a missing word — and the lines/words token count excludes `[...]` tag tokens; an energetic gap with no tagged line next to it still FAILS)
16. All v3.1 + v3.2 Anti-Laziness Hard Blockers (`check_v3_anti_laziness_gates`)
17. `npx tsc --noEmit` & `npx eslint`
> Check `gh run list --limit 5` BEFORE dispatching heavy cloud renders (`render-stills.yml` / `render-sharded.yml`) so parallel LLMs never collide on GitHub Actions runners.

> **Cloud stills sampling (L029, tightened L139):** stills frames are AUTO-GENERATED from the story SHOTS table by `check_and_render.py --stage stills` (`stills_frames_for_slug`): mid-shot for EVERY shot, plus u≈0.05 and u≈0.95 for every moving-camera shot (drift/parallax/crane/orbit/crash/follow/sliding/dolly) — 49 frames for a 21-shot episode. An explicit `--frames` overrides the auto-generation. A single mid-shot frame cannot catch defects that only exist at the ends of a shot (S4 lean crop at u→1, S6 board clip). After ANY world/camera fix, re-verify EVERY shot whose camera can see the changed object (L030) — never just the shot the fix was for.
>
> **Stills set-logic checklist (L075, tightened L139/L140):** stills QA is a STRUCTURED checklist per location AND per shot, not free-text review. The stills stage generates it (`out/qa/<slug>/stills_checklist.json` — one section per breakdown location: warung / gang / teras / cutaway / balai / interior, each with concrete must-see / must-not-see checks from L1 §6A, PLUS one check per shot: `hero_visible` (WHOLE face — both eyes + mouth + chin, head not cropped at the frame edge) for actor subjects, `subject_visible` (whole board/prop, text not cut) for sign/prop subjects, each verified on a still FROM THAT SHOT's frame range). Fill one verdict + the still frame it was verified on per check after reviewing the grid; a `fail` verdict needs a note. The checklist is a HARD gate before the 20-shard render (`check --stills-dir out/qa/<slug>/stills` must be complete AND green — every cited still file must exist and be >= 1080 px wide; a 540 px still hid the S16 belt misreading and the S6 board clip) — a fail means fix round, re-still, update the verdict. Never present a grid as QA without a filled checklist.

> **Render trigger rule (L140 — the ONLY legitimate render path):** a render runs ONLY via `python scripts/check_and_render.py --stage render` AFTER the green checklist check. That stage passes `checklist_green=true` to `render-sharded.yml` and writes `out/qa/<slug>/render_trigger.json` (via, run_id, checklist state, timestamp). The workflow's `checklist-gate` first job FAILS any direct `gh workflow run render-sharded.yml` dispatch (default `checklist_green=false`). The almost-menang render ran with 3 FAIL checklist verdicts because it was dispatched directly — that bypass is closed at the workflow level, not by convention.
>
> **Grid comparison frame + callback coverage (L076):** every QA grid carries exactly 1 comparison frame from the previous episode (same location if possible — `build_contact_sheet.py --prev-stills` + `--prev-story` auto-picks it by matching the dominant scene; `--require-compare` FAILS the build without one) and covers EVERY shot including the callback beat (`--story` + `--breakdown` FAIL the build when any shot — or the callback beat's shots — has no still in its frame range; ep08's 9-slot grid never covered beat 12, the callback). Sample >= 1 frame per shot (mid-shot), 2 for time-varying cameras — the old 5-frame default does NOT cover a 20-shot episode. Record the comparison verdict in the checklist: `fail` (too similar to the previous episode) blocks the render until the set is re-dressed or the user explicitly accepts the similarity, noted in the verdict.
>
> **Stills background-wall audit (L033/L035):** when reviewing stills, audit the BACKGROUND, not just the subject. Houses are detailed ONLY on the front face — a camera looking along the gang or from the side frames a bare plaster side wall. Flag any single blank plaster plane covering >~25% of the frame and re-block the shot (aim at a detailed front facade) or dress the exposed side with `sideDetail: "both"` on `createVillageStreet` before the cloud render. A flat grey/brown plane WIDER than the house behind it, with no windows, roofline or setback, is a horizon invader (L039), not a house wall: do not "fix" it by dressing the house — verify the horizon spawn instead.
>
> **Stills god-ray audit (L037/L038):** when reviewing stills, audit the LIGHT, not just the subject. Sample every god-ray shot at u≈0.15 AND u≈0.85: the beams must sit on the SAME rooftop/pole in both stills (a beam that moved relative to the world means the anchor is wrong — use `godRaysAnchor: "world"`), no beam may wash a sign unreadable, and no beam top may fade in empty sky with no sun at its origin. A volumetric cone must show no rim ring or hard outline against the sky.
>
> **Stills face audit (L034):** when reviewing stills, audit the FACE, not just the pose. Sample >= 2 stills per dialogue shot and confirm the hero's/listener's eyes, brows, and mouth visibly differ between beats — a character whose pose cycles while the face stays identical is the defect, even if every pose gate passes.
>
> **Lip-sync gate (L036):** before the cloud render, run `node scripts/qa_lipsync.mjs src/series/<slug>` — it anchors `words.json` to the FINAL `voice.wav` by audio energy (silent word intervals and speech inside inter-word gaps hard-fail), samples the REAL `speechLipAt` mid-word (mouth must open) and mid-gap (mouth must close), and statically checks all three wirings per on-screen speaker (call + `mouthOverride` + mouth in the Pool `key`). An unwired speaker FAILS preflight. **Tag vocalization is not a missing word (L176):** speech energy in a gap next to a tagged v3/v4 line only warns `[LIPSYNC_TAG_GAP]` (a laugh/sigh lead-in or tail), and the lines/words token count excludes `[...]` tag tokens — but an energetic gap with no tagged line next to it still FAILS.
>
> **Stills mouth audit (L036):** when reviewing stills, audit the MOUTH against the word being spoken. Sample one still mid-word (mouth must be OPEN, shape following the vowel) and one still in a pause between words (mouth must be CLOSED) per dialogue shot — a mouth that is open in the pause, or identical in both stills, is the defect even if the face otherwise changes.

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
   7. **Transitions, Framing & Subtitles**: Cross-dissolve on every location/subject change (jump cut = defect), hard cut ONLY on same-subject size/angle change with camera movement, no half-sliced edge actors, legible gold subtitles & clean watermark clearance?

   > **Motion & text addendum (L-MUS-043–048):** the 7 dimensions are scored on stills and miss MOTION and READABILITY. During the MP4 watch, also check: (a) every walk — extract 3+ frames across it; alternating foot lift + bob must be visible, a sliding figure with frozen legs is a defect; (b) every kick — it must read as a displacement, never under a dissolve, never on the last frames; (c) every must-read text — readable (contrast + 0% occlusion) for its full hold, min 3–5 s by length; (d) hero prop fully visible whenever the narration names it; feet + the gag object in frame when the beat involves them; (e) every declared light effect actually visible. Record failures in `defects.json` like any other defect class.
3. Log metrics & any discovered flaws permanently into the shared Experience Brain:
   ```bash
   python -u scripts/learn_from_episode.py --mode critique --slug <slug> --scores <scores.json>
   python -u scripts/learn_from_episode.py --mode draft-lessons --slug <slug>
   python -u scripts/learn_from_episode.py --mode learn --slug <slug> \
     --mp4 out/final/<slug>/<slug>-1080p.mp4 --qa-dir out/qa/<slug>/mp4_qa \
     --archetype <archetype> --time-mood <mood> --surprises "<dev1>,<dev2>" --auto-sync
   ```
   (`scores.json`: `{"dimensions": {"dim1": 8, "dim2": 7, "dim3": 7, "dim4": 8, "dim5": 9, "dim6": 8, "dim7": 7}, "notes": {"dim1": "..."}, "mp4": "out/final/<slug>/<slug>-1080p.mp4"}` — one score 0–10 per dimension + a note per dimension where you saw something.)
   > **CRITICAL (L077): Dimensi 1 below 7/10 BLOCKS closing the episode.** `--mode critique` records the scores; if Dimensi 1 "Urban Spatial Logic" is below 7/10 it exits 2 with a hard block, and `--mode learn` (the close step) REFUSES until a `spatial_logic` feedback lesson for the episode exists:
   > ```bash
   > python -u scripts/learn_from_episode.py --mode feedback --slug <slug> --category spatial_logic --note "<what is spatially wrong, where, and the fix>" --severity high --auto-sync
   > ```
   > A low D1 is never a warning to note and ship past — fix it in the fix round, record the lesson, then close. `--mode learn` also refuses when NO critique record exists at all (fail closed — an unscored episode cannot prove its spatial logic is sound).
   If any visual/audio flaw is spotted, record it immediately with `--mode feedback --auto-sync` and report it honestly to the user!

   > **CRITICAL (L131): a lesson is enforced by CODE or it is not enforced.** Every camera / occlusion / framing lesson MUST name the real enforcing gate script + `[TOKEN]` and carry the `gate_change` (commit/file) that implemented it. `learn_from_episode.py --mode audit-gates` returns `UNENFORCED` for human-only enforcement (`human_feedback:*`, stills QA) and `NEEDS_GATE_CHANGE` when a script-naming lesson carries no `gate_change` — both FAIL the audit. Human review passed 14 defective shots with "0 fail"; it is not a gate.

   > **CRITICAL (L091–L092, Stage 4 — supersedes L032): QA defect classes MUST become lessons.** L032 ("`--mode learn` does NOT create lessons from QA defects") is SUPERSEDED. QA final writes `qa/<slug>/defects.json` — one entry per defect class (`class`, `severity`, `detail`, `source`: a gate tag like `[SET_KEEPOUT]` or a stills class like `MIRROR_TEXT`) — and runs `--mode draft-lessons` to propose one DRAFT lesson per class for review BEFORE the close. `--mode learn` then promotes the drafts, boosts an existing active lesson for a recurring class, or creates the lesson on the spot. No defect class survives the close unrecorded — that is how the mirror-text class stopped recurring only after it was finally recorded.

   > **CRITICAL (L050): the 3×3 stills QA grid is a live-log report, NOT a gate.** After sending the grid to the user, NEVER stop to wait for a verdict — the user already waived approval (grid → 1 fix round → full cloud render, directly). ep08 lost ~11.5 h because the coordinator stopped after the grid and waited until the user complained. The only valid stops are hard technical blockers, reported immediately.

---

## 5. Production Flow — Fase 1 quick wins (L-MUS-014, 2026-12-07)

Measured baseline: ~303 min/episode (~5 h). These rules cut ~48 min with ZERO
change to the produced video (same render, stills, voice, mix — only the
schedule changes). Full numbers: `~/workspace/production-booster/laporan.md`.

### 5A. Voice ∥ world build (B3) — spawn in parallel after the script locks
- After `SCRIPT.md` + `breakdown.ts` are locked, spawn TWO workers in parallel:
  (1) voice + mix (`voice/lines.json` → TTS → `words.json` → `audio/mix.wav`);
  (2) world + site (`site.ts` → `world.ts`, `BLUEPRINT.md`).
- Only `story.ts` waits for `words.json` (lip-sync needs the final timing).
  `world.ts` does not need voice. Saves ~8 min/episode. Never serialize
  voice-then-world out of habit.

### 5B. Learn AFTER delivery (B5) — video first, lessons within 24 h
- Order: verify (ffprobe, audio correlation, LUFS, `short_qa.py`) → DELIVER the
  video to the user → THEN run §4 critique + draft-lessons + learn (≤24 h,
  logged in the tracked item).
- The close is DONE only when the critique record (`--mode critique`), `--mode learn`, `qa/<slug>/defects.json`, and the evaluation doc all exist and are linked in the comms log. "Watched it" without a written record = skipped. The NEXT episode's world build must read the previous episode's evaluation before building — walk-phase, texture, kick, and text-hold findings carry forward; a new episode never re-discovers the previous episode's defect.
- The automated verification above still gates delivery; only the 7-dimension
  critique + lesson writing move after delivery. If the post-delivery critique
  finds a ship-blocking defect, it becomes a revision + re-delivery — disclose
  it honestly, do not silently ship past it. Saves ~13 min to delivery.

### 5C. One coordinator end-to-end (B6) — no mid-episode handoffs
- ONE coordinator owns an episode from script lock to delivery. Do not hand
  off between phases (each handoff costs ~3 min wall-clock + a full context
  re-read in tokens).
- The coordinator keeps a running state file, `src/series/<slug>/STATE.md`:
  current phase, last commit, open defects (with frames), next step, ETA.
  Update it at every milestone; the parent compacts context from it.
  If a coordinator must stop mid-episode, it hands off via STATE.md + the
  tracked item — never via a bare status message. Saves ~8 min + re-read tokens.

### 5D. What Fase 1 deliberately does NOT change — UPDATED 2026-12-08 (analisis 1 jam)
- B2 parallel stills is LIVE (commit `e616991`, 2026-12-07) — STILLS_JOBS=6
  since 2026-12-08 (was 3; ~23 → ~10 min with 3 jobs, ~8 min with 6);
  rollback `--stills-jobs 1`.
- Shard cap stays 20 (user decision 2026-12-07 — never 40).
- Preflight gates stay SEQUENTIAL by default (2026-12-08, analisis 1 jam —
  parallel was implemented, MEASURED, and reverted to opt-in: 4 workers on
  this 1.5-CPU VM made it SLOWER, full parallel preflight 4m28 s vs ~2.5 min
  sequential — per-gate inflation ~3–4x from CPU contention, plus a
  qa_contract cache miss to 222 s because the cache key hashes `scripts/*`
  and editing `check_and_render.py` invalidated it. Opt-in only:
  `--preflight-parallel`; `run_gates_parallel()` in
  `scripts/check_and_render.py` documents the numbers). `tsc` + `eslint`
  run FIRST (fail-fast) instead of last. The `qa_contract.mjs` §10–§17
  self-test cache (B4) stays live: sub-gate self-tests re-run only when a
  gate script / core module / config file changes (`--no-cache` forces a
  full run).

### 5E. Micro-fix standing authorization (L-MUS-023, 2026-12-07)
- If R2 fails ONLY on generator bugs + at most 4 real defects, the coordinator
  proceeds to micro-fix + re-stills R3 WITHOUT waiting for a user decision.
  Standing authorization from the user (2026-12-07): the 12:45–15:06 stall
  cost 2.3 h of idle production waiting for a decision on exactly this case.
- If R2 fails on MORE than 4 real defects, or on a NEW defect class, STOP and
  ask — the standing authorization does not cover that.
- Any shot changed by a fix round is re-verified with pre-viz (§2C) BEFORE
  re-stills — a fix round must never introduce a defect that reaches a cloud
  round (tiba-tiba-desember S17 was a fix-round regression).

### 5F. Gate probation rule (L-MUS-022, 2026-12-07)
- A gate that false-positives in an episode MUST be fixed or disabled before
  the next episode's preflight. A gate with false positives in 2 episodes is
  removed from preflight until proven fixed by its `--self-test`.
- Full evidence: `docs/audit/gate-audit-tiba-tiba-desember.md` (R1 51/59,
  R2 82/28, R3 55/55). Verdict there: 0 KILL — every gate either caught
  something real, was already fixed (occlusion artifact, checklist
  generator), or was right and fed wrong data (cast_gender). Never kill a
  gate on vibes or on one silent episode.

### 5G. Fast path — when a slot is tight (2026-12-08, analisis 1 jam)
- Pre-viz 5 key frames instead of 16–18: S1 hook, mystery-note CU, cutaway,
  closing wide, + 1 riskiest camera. Saves ~19 min of machine time
  (18 × ~90 s → 5 × ~90 s). The cloud stills QA (62 stills, 1080p) stays
  the final guard and catches MORE than pre-viz — pre-viz only catches
  defects EARLIER. If R1 then needs a fix round (~25 min), the saving is
  roughly a wash: use the fast path when the slot matters, full pre-viz
  when the episode carries a new rig/prop/world risk.
- B3 (§5A) is a RULE, not a suggestion: the episode brief must spawn the
  voice worker and the world worker IN PARALLEL after the script locks.
  kampung-ini-berubah-sendiri ran Fase 1 (23 min) then Fase 2 (115 min)
  strictly sequentially because one coordinator did everything serially —
  that is the bug B3 exists to prevent.
- Machine floor (measured 2026-12-08, full 69 s episode): render ~28.5 min
  + stills ~8–12 min + pre-viz ~7–27 min + preflight ~1.5–2.5 min/run +
  downloads ~4 min ≈ 50–85 min BEFORE any agent work. A 1-hour full
  episode is NOT possible — see `~/workspace/production-speed/analisis-1-jam.md`
  for the measured floor and the levers that need a user decision
  (Ramadan world template reuse, shorter video).
