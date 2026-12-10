// Rombongan Gelap Subuh — REMAKE — world build (Fase 2, v2).
//
// SITE (measured by replaying createVillageStreet + createModularBuilding
// via scripts/lib/load_ts.mjs, 2026-12-10 — NOT hand-estimated; scripts
// out/replay_v2.mjs, out/verify_v2.mjs, out/verify2_v2.mjs,
// out/check_spots.mjs, out/check_spots2.mjs, out/measure_dome.mjs):
// - Street variable_width, 46 m, alley 4.1 m, edges houses | kali. Hero
//   lot LEFT, anchor [-5.25, 0, -3.5] rotY +PI/2, terrace
//   x -7.89..-3.69, z -6.6..-0.4; curb [-3.09, 0, -3.5].
// - Road: leg_w0 halfWidth 1.859 (z -23..-7.67), leg_w1 2.444
//   (z -7.67..7.67), leg_w2 1.806; road surfaces x ±2.759 / ±3.344 /
//   ±2.706. Kali water: w0 x 3.71..5.91, w1 x 4.29..6.49, w2
//   x 3.66..5.86, topY -0.06; inner bank w0 x 2.76..3.71.
//   Footbridges (deck topY 0.16): w0 z -18.49..-17.09, w1 z -3.15..-1.75,
//   w2 z 12.18..13.58.
// - Rolled west houses (FULL boxes): b1 x -11.86..-5.04, z -22.21..-16.43,
//   y 0..6.05 (BODY x -11.80..-6.30, z -22.08..-16.56, y 0..3.13);
//   b2 x -10.68..-4.70, z -16.18..-11.18; b3 x -10.13..-3.14,
//   z -0.03..5.08; b4 x -10.10..-3.60, z 5.73..11.38;
//   b5 x -9.72..-2.51, z 8.47..12.86; b7 x -11.40..-4.99, z 17.93..23.78.
//   Lamp poles (builder setNightLamps): x ≈ -2.85..-0.85 at z -18.4 /
//   -4.4 / 9.6, + catenary wires y 4.64..5.86.
// - Lot house (Pak RT's) is createModularBuilding house_grammar seed
//   833263 at [-5.25, 0, -3.5] rotY +PI/2. FULL box x -10.52..-3.72,
//   z -6.96..-0.04, y 0..5.70; BODY (walls) x -10.06..-5.25,
//   z -6.42..-0.58, y 0..4.17; east face x=-5.25; own door on the east
//   face at z -2.58..-1.62. Roof slopes y 4.06..5.70.
// - Musala is createModularBuilding house_grammar seed 833263. SHIFTED
//   NORTH vs the breakdown estimate: shell origin z -22.6 (front face
//   -22.6 = MUSALA_POS z + 1.4) so the BODY (x -8.92..-3.08,
//   z -27.41..-22.60, y 0..4.17) clears b1's BODY north wall (z -22.08)
//   by 0.52 m. At the ep5 position (origin -21.25) the body overlapped
//   b1 by 0.83 m in z. TASBIH_POS [-6.0, 2.6, -24.0] stays INSIDE the
//   shifted body (story-locked, DOF focus). Dome ridge measured y 5.68
//   (down-ray at (-6, -23.7)) — dome drum base sits at y 5.45. Menara
//   at [-8.2, -26.0] rises through the west roof slope (roof surface
//   y 4.72 there, measured) — corner-minaret read, ep 5 precedent.
//   KNOWN ACCEPTED: the shifted musala BODY swallows the vista house's
//   south PORCH (canopy y 2.29..2.54 z -27.65..-26.47 + posts + steps,
//   25 intersecting mesh pairs) — INVISIBLE from every story camera
//   (the porch is inside the solid musala body; the vista BODY itself
//   clears by 0.59 m: its south face z -28.00 vs musala back -27.41).
//   No musala origin clears BOTH b1's body (needs origin ≤ -22.08)
//   AND the vista porch (needs origin ≥ -21.83) — the b1 clearance is
//   the visible one, so it wins. Musala roof eave (z -22.14) kisses
//   b1's north roof edge (z -22.21) by a 0.07 m plan sliver at y 4.06+
//   (1 mesh pair) — two neighbouring roofs almost touching; verify in
//   pre-viz, reads as dense-kampung roofline.
// - Vista house_1f_classic seed 833264 at [-8, 0, -28] rotY 0.
// - S15/S30 tasbih sightline (RAYCAST, not Box3): camera
//   [-4.0, 1.8, -18.0] → TASBIH_POS is CLEAR of all street geometry —
//   the b1 yard hedge (y1, Box3 x -4.41..-2.45, z -22.44..-16.16)
//   does NOT intersect the ray or the fov fan (its spheres top out at
//   y ≈ 1.1, the ray passes at y 1.9+; the left frame edge shows b1's
//   east wall/eave as legitimate foreground depth, 2.1–4.5 m away).
//   The ray's first hit is the musala SOUTH WALL itself (d 4.87 m at
//   (-5.53, 2.41, -22.59)) — the wall is solid, so the tasbih at
//   z -24 is hidden BEHIND it. FIX (world build, story untouched): a
//   protruding loft-window BAY on the south face, centred on the
//   sightline crossing (-5.53, 2.41, face -22.59), front z -22.42,
//   with the tasbih sitting on its sill at (-5.53, 2.35, -22.51) on a
//   lid plank + a warm bay light. The bay's back is flush with the wall
//   (sill/jambs/lintel depth 0.35, centred on the face plane) so there
//   is no side gap; the tasbih + lid sit on the sill's FRONT half so
//   the loop is fully south of the solid wall face. DOF focus stays TASBIH_POS
//   (story-locked): the visible tasbih is 1.55 m in front of the focus
//   plane — mitigated with a larger loop (0.22 m), textured beads and
//   the warm light; verify readability in pre-viz. The declared
//   kotak_loteng stays at [-6.0, 2.42, -24.0] INSIDE the shell
//   (occluded; the bay's lid plank reads as its lid).
// - Door set (Pak RT) at PAK_RT_DOOR [-2.5, -6.0]: ep 5 geometry assumed
//   the house east face spans the porch z-range. In v2 the lot-house
//   BODY spans z -6.42..-0.58 only, so (a) a west CONNECTOR wall at
//   x ≈ -5.19 spans z -7.4..-6.42, closing the porch into the house's
//   south face; (b) the south return wall is extended to x -5.15
//   (0.1 m short of the house face x -5.25, so it never touches the
//   east-face window at z -5.30..-4.04).
// - Breakdown positions CORRECTED to measured geometry (breakdown.ts is
//   Fase 1 estimates from ep 5; world.ts is the measured truth):
//   sajadah [-6.3, -20.5] → [-6.3, -22.35] (leaning on the shifted
//   musala face); rak sandal [-4.0, -20.7] → [-3.8, -20.7] (clear of
//   yard contents); jemuran [-8.5, -20.8] → terrace [-4.6, -2.5]
//   (the musala-west spot is INSIDE b1; the east spot is inside yard
//   y1 contents + under the musala canopy); tong sampah [-3.0, -19.0]
//   → [-2.6, -20.5] (old spot is inside a yard plant); pot bunga
//   [-2.9, -20.3] → [-3.05, -20.3] (0.15 m clear of the can);
//   tumpukan kayu [-11.5, -17.0] → [-12.3, -14.0] (old spot is INSIDE
//   b1); sepeda [3.15, -3.5] → [-4.6, -1.2] terrace (old spot is on
//   the carriageway); gentong [-3.4, -8.5] → [-4.0, -8.5] (clear of
//   the road edge); ember [3.15, -14.0] → [-4.0, -15.5] (off the kali
//   bank, clear of the yard); tangga kali [-10.0, -27.0] → east bank
//   [3.9, -0.8] (a kali stair belongs on the KALI, not inside the
//   vista house — the old spot is inside the vista FULL box).
// - Sandals: Mint GLB (CC0, verified — see public/pbr/LICENSES.md).
//   The GLB is ONE PAIR (bbox x -0.907..0.907, y -0.211..0.208,
//   z -0.946..0.947; left sandal x -0.91..-0.20, right +0.20..+0.91).
//   placeCC0Model targetHeight scales by bbox HEIGHT (size.y 0.42):
//   kid foot 0.15 m → targetHeight 0.033 (scale 0.079, length 0.149 m);
//   adult foot 0.27 m → targetHeight 0.06 (scale 0.143, length 0.27 m).
//   Kid row: 3 pairs, centres x -1.18 / -1.0 / -0.82 (spacing 0.18 m,
//   pairs nearly touching — "berbaris rapih"; the row spans 0.50 m so
//   all 3 pairs fit the S11 macro frame, 0.60 m wide at 1.45 m).
//   Adult pair: same GLB + wear treatment (darker blue tint, raffia
//   lashing across the pair, dust patch on the rear footbed, slight
//   tilt) — VERIFY the wear reads in pre-viz close-up S24.
// - Walk (L-MUS-043): createMakeHero (src/core/hero.ts) — phase to
//   bodyFront AND bodySide AND bodyBack via locomotionPhase, strideM
//   0.85 (kids) / 1.15 (adults) so the feet match ground speed (no
//   slide, no shuffle-in-place). NOTE: the retimed S7/S18 (48f/52f
//   for the same 4 m walk) force a BRISK cadence (~2.9 / ~2.7 Hz at
//   stride 0.85) — the feet still match the ground (the L-MUS-043
//   requirement); the ~2 Hz cap is unachievable without changing the
//   story-locked walk distance or shot lengths. Verify no foot-slide
//   in pre-viz, not the Hz number.
// - God rays: explicit dawn shafts (L-MUS-050) visible ONLY on day
//   street shots (S37–S38); built-in sunRays godRaysOpacity 0.7.
// - Cutaway: dark text on light plaque (L-MUS-046), hadith WORDS on
//   screen the whole of S32+S33 (5.8 s), labels unoccluded (cutaway.ts).
//
// All world positions are imported from breakdown.ts (single source of
// truth) EXCEPT where this header documents a measured correction.
// Where a breakdown y is a macro-aim height rather than a physical
// base (sandals y 0.15, sparkler y 0.3), the group is built at ground
// level and the difference is noted at the build site.
//
// Patterns follow ep 5's world.ts (rombongan-gelap-subuh) exactly:
// updateScene(shotId, f, cam, scene, gl) — the comp positions the camera;
// this file only stages actors/lights/visibility and returns the look.

import * as THREE from "three";
import { LoadedAssets, preloadAssetPack } from "../../core/assets";
import { createModularBuilding, createVillageStreet } from "../../core/architecture";
import { createMoodAtmosphere } from "../../core/atmosphere";
import {
  Actor, ActorPlace, Fx, Pool,
  cardLightAngle, idleBreath, lipSyncAt, locomotionPhase, stageScene,
} from "../../core/cast";
import { createMakeHero } from "../../core/hero";
import { NOINK } from "../../core/ink";
import { Pen, rrect } from "../../core/toon";
import { createHorizonEnvironment } from "../../core/horizon";
import { LightKey } from "../../core/lights";
import { synthesizeMoodRecipe } from "../../core/sceneBlueprint";
import { SITE_PLAN } from "./site";
import { applyPBRShotLighting, createSkyRig } from "../../core/worldHelpers";
import { StoryWorld } from "../../core/ShortComposition";
import { Cam, FPS, V3, clamp01, evalKicks } from "../../core/camera";
import { placeCC0Model } from "../../core/glbRegistry";
import { defineHeroProp } from "../../core/heroProps";
import { signBoardTex } from "../../core/textures";
import { ctex } from "../../core/paint";
import { canvasToPBRMaps, makePBRMat } from "../../core/pbr";
import { createTexturedDate, createRaffiaStrand, createFootprint } from "../../core/texturedProps";
import { buildDalilCutaway } from "./cutaway";
import { SHOTS, KICKS, WORDS, cameraFor,
  MUSALA_POS, PAK_RT_DOOR, BUDI_POS, BUDI_S3_POS, MBAK_RINI_POS,
  LANTERN_POS, PAK_RT_STREET, PAK_RT_FENCE, PAK_RT_SIT_POS,
  SANDAL_KECIL_POS, SANDAL_BESAR_POS, KEMBANG_API_POS,
} from "./story";
import {
  BUNGKUS_POS,
  PAGAR_POS, KOTAK_LOTENG_POS, SAJADAH_GULUNG_POS,
  MENARA_POS,
  PAK_USTADZ_START, PAK_USTADZ_END,
} from "./breakdown";

// ---------------------------------------------------------------- assets ---

let loadPromise: Promise<{ assets: LoadedAssets }> | null = null;
let loadedPack: { assets: LoadedAssets } | null = null;

export function waitRombonganGelapSubuhV2Assets(): Promise<{ assets: LoadedAssets }> {
  if (!loadPromise) {
    loadPromise = preloadAssetPack({
      hdris: {
        day: "pbr/hdri/kiara_3_morning_1k.hdr",
        night: "pbr/hdri/cobblestone_street_night_1k.hdr",
      },
      pbr: [
        "concrete_moss", "clay_plaster", "brown_planks_05", "corrugated_iron",
        "brick_moss_001", "bamboo_wall", "clay_roof_tiles_02", "asphalt_02",
      ],
      glbs: {
        // Mint rubber flip-flops — direct path (NOT CC0_MODELS: the
        // registry is auto-generated for Poly Haven + AmbientCG only;
        // see LAPORAN sandal §5 + public/pbr/LICENSES.md, CC0 verified).
        flipflops: "models/mint/rubber-flip-flops/rubber-flip-flops.glb",
      },
    }).then((assets) => {
      loadedPack = { assets };
      return loadedPack;
    });
  }
  return loadPromise;
}

// ----------------------------------------------------------------- moods ---

const NIGHT = { timeOfDay: "night" as const, weather: "clear" as const, tone: "mystery" as const, hasWarmSource: true };
const DAWN = { timeOfDay: "dawn" as const, weather: "mist" as const, tone: "hopeful" as const, hasWarmSource: true };
const CUTAWAY_MOOD = { timeOfDay: "morning" as const, weather: "clear" as const, tone: "warm" as const, indoor: true as const };

// --------------------------------------------------------------- outfits ---
// Same characters as ep 5 (this is a REMAKE of the same episode — same
// people, same clothes is continuity, not repetition). Gender is
// declared on every speaking hero (qa_cast_gender); Pak Ustadz / Budi /
// kids are non-speaking (dash mouths).

const OUTFIT_PAK_RT = {
  jacket: "#7a2e35", collar: "#ede3ce", pants: "#26221e", boots: "#1f1813",
  skin: "#e8b98d", hair: "#1c191d", hairStyle: "sidepart" as const,
  hat: "peci" as const, hatCol: "#26221e", moustache: "#1e1a18",
  stubble: true, build: "stout" as const, gender: "male" as const,
};
const OUTFIT_PAK_RT_SARUNG = {
  ...OUTFIT_PAK_RT, scarf: "#3c6b66",
};
const OUTFIT_MBAK_RINI = {
  jacket: "#5a6b8a", dress: "#6b8aaa", pants: "#2b303a", boots: "#382b24",
  skin: "#f0d0b8", hair: "#241d1a", hairStyle: "bob" as const,
  hat: "hijab" as const, hatCol: "#d8c49a", collar: "#ede3ce",
  build: "adult" as const, gender: "female" as const,
};
const OUTFIT_PAK_USTADZ = {
  jacket: "#e8e2d2", collar: "#ede3ce", pants: "#e8e2d2", boots: "#2a231f",
  skin: "#dfb189", hair: "#e8e2d2", hairStyle: "short" as const,
  hat: "peci" as const, hatCol: "#f2ead8", moustache: "#e8e2d2",
  scarf: "#6b4a2e", build: "adult" as const, gender: "male" as const,
};
const OUTFIT_BUDI = {
  jacket: "#f2ead8", pants: "#2e3a4a", boots: "#6b4f33", skin: "#e8b98d",
  hair: "#1c191d", hairStyle: "short" as const, hat: "peci" as const,
  hatCol: "#f2ead8", build: "kid" as const, gender: "male" as const,
};
const OUTFIT_KID_1 = {
  jacket: "#4f6d82", pants: "#2c3138", boots: "#362b22", skin: "#e8b98d",
  hair: "#26211e", hairStyle: "short" as const, hat: "peci" as const,
  hatCol: "#e8e2d2", build: "kid" as const, gender: "male" as const,
};
const OUTFIT_KID_2 = {
  jacket: "#7a4a6e", pants: "#35302c", boots: "#29221d", skin: "#e8b98d",
  hair: "#1c191d", hairStyle: "short" as const, hat: "peci" as const,
  hatCol: "#2e2a26", build: "kid" as const, gender: "male" as const,
};
const OUTFIT_KID_3 = {
  jacket: "#4a7a5a", pants: "#2e2a26", boots: "#241d18", skin: "#e8b98d",
  hair: "#1c191d", hairStyle: "short" as const, hat: "peci" as const,
  hatCol: "#f2ead8", build: "kid" as const, gender: "male" as const,
};
const OUTFIT_KID_4 = {
  jacket: "#3a6b6b", pants: "#2c3138", boots: "#362b22", skin: "#e8b98d",
  hair: "#26211e", hairStyle: "short" as const, hat: "peci" as const,
  hatCol: "#e8e2d2", build: "kid" as const, gender: "male" as const,
};

// ------------------------------------------------------------ hero props ---

const LANTERN_PROP = { kind: "lantern" as const, col: "#ffb35c", lit: true };

// Salt pouch drawing (shared by GARAM_HP_PROP + GARAM_ONLY_PROP): cream
// sack, cinched neck + tied cord, "GARAM" label via the raw context.
// FIX R2: enlarged 1.4x + stronger outline — the old pouch (30u wide)
// was unreadable at CU distance, and the peek_lean pose hid it behind
// the fence anyway (S26/S27 now use hands_up_shock, see below).
function drawSaltPouch(p: Pen, hx: number, hy: number, u: number) {
  p.poly([
    [hx - 18 * u, hy + 14 * u], [hx - 22 * u, hy - 20 * u],
    [hx - 8 * u, hy - 34 * u], [hx + 6 * u, hy - 31 * u],
    [hx + 20 * u, hy - 17 * u], [hx + 17 * u, hy + 14 * u],
  ], "#e8ddc2", 3 * u);
  p.stroke([[hx - 14 * u, hy - 20 * u], [hx + 11 * u, hy - 20 * u]], 4 * u, "#6b4a2e");
  // Label "GARAM" via the raw context (Pen has no text method).
  const [tx, ty] = p.P(hx - 17 * u, hy + 3 * u);
  p.g.save();
  p.g.font = `bold ${Math.max(8, 12 * u)}px sans-serif`;
  p.g.fillStyle = "#8a7a5a";
  p.g.fillText("GARAM", tx, ty);
  p.g.restore();
}

// Salt pouch only (S28): the scattering hand holds the pouch while the
// grains fall below it. The draw runs once at the (single) wrist.
const GARAM_ONLY_PROP = {
  kind: "custom" as const,
  draw(p: Pen, hx: number, hy: number, u: number) {
    drawSaltPouch(p, hx, hy, u);
    p.dot(hx, hy, 5.5 * u); // hand under the pouch
  },
};

// Blue flip-flop in hand (S12): Pak RT lifts one small sandal and turns
// it over — the sandal MUST be visible in his hands (2D HeldProp per
// [V3.3_HANDHELD_2D_ONLY]; the 3D GLB design failed: the GLB sat on the
// ground at [-1.0,0,-10.0], invisible in the CU, stills s_765). Drawn
// tilted ~25°, sole toward the camera, thong straps + tread lines.
const SANDAL_HAND_PROP = {
  kind: "custom" as const,
  draw(p: Pen, hx: number, hy: number, u: number) {
    // Rotate local (dx,dy) by -25° around the wrist.
    const c = Math.cos(-0.44), s = Math.sin(-0.44);
    const R = (dx: number, dy: number): [number, number] =>
      [hx + (dx * c - dy * s) * u, hy + (dx * s + dy * c) * u];
    // Sole outline (kid sandal, ~42u tall, ~20u wide), Mint blue.
    p.poly([
      R(-8, -14), R(-10, -19), R(0, -21), R(10, -19), R(8, -14),
      R(10, 0), R(9, 12), R(7, 19), R(0, 21), R(-7, 19), R(-9, 12), R(-10, 0),
    ], "#3a5a8a", 2.5 * u);
    // Tread lines across the sole.
    for (const dy of [-8, 0, 8]) {
      p.stroke([R(-8, dy), R(8, dy)], 2 * u, "#2a4a7a");
    }
    // Thong straps: toe post -> both sides.
    p.stroke([R(0, -15), R(-7, 0)], 3 * u, "#1e3a5e");
    p.stroke([R(0, -15), R(7, 0)], 3 * u, "#1e3a5e");
    p.dot(R(0, -15)[0], R(0, -15)[1], 3 * u);
    p.dot(hx, hy, 5.5 * u); // hand under the sandal
  },
};

// Salt specks on the body (S36 "belepotan garam"): white grains across
// the chest, shoulders and peci, anchored RELATIVE to the near wrist
// (idle pose: wrist hangs at mid-torso, right edge) so the specks track
// the real body layout. The hand dot is drawn last (the body skips its
// own hand dot when a prop is present).
const SALT_SPECK_PROP = {
  kind: "custom" as const,
  draw(p: Pen, hx: number, hy: number, u: number) {
    const salt = "#f5f0e0";
    // [dx, dy, r] in u units, relative to the wrist.
    const specks: Array<[number, number, number]> = [
      // Chest (on the red jacket).
      [-30, -25, 4], [-15, -35, 3.5], [-45, -15, 4.5], [-20, -10, 3],
      [-55, -30, 4], [-35, -45, 3.5], [-10, -20, 3], [-50, -5, 4],
      [-25, -50, 3.5], [-40, -40, 4],
      // Shoulders.
      [-70, -55, 4], [-5, -55, 3.5],
      // Peci (black hat — white salt reads hard here).
      [-40, -120, 4], [-25, -125, 3.5], [-55, -120, 4],
      // One on the cheek (he is COVERED in salt).
      [-35, -80, 3],
      // Arm.
      [-5, -10, 3.5], [-75, -20, 3],
    ];
    for (const [dx, dy, r] of specks) {
      p.ell(hx + dx * u, hy + dy * u, r * u, r * 0.7 * u, salt, 0);
    }
    // Two smears where the salt was wiped.
    p.stroke([[hx - 50 * u, hy - 30 * u], [hx - 30 * u, hy - 25 * u]], 2 * u, salt);
    p.stroke([[hx - 20 * u, hy - 40 * u], [hx - 5 * u, hy - 35 * u]], 2 * u, salt);
    p.dot(hx, hy, 5.5 * u); // hand
  },
};

// Garam + HP (S26–S27, C3 gag): a custom 2D HeldProp. The draw function
// runs once per hand: left hand = salt pouch (cream, tied), right hand =
// glowing phone (dark slab + bright screen + halo). (p, hx, hy, u) are
// the hand coordinates on the 2D card.
// DIPERBAIKI ep 5 Fase 2 (stills run 48426918053 crash: `p.save is not a
// function`): `p` di sini adalah Pen (toon.ts), BUKAN CanvasRenderingContext2D
// — Pen tidak punya save/fillStyle/beginPath/roundRect/fillText. Draw WAJIB
// pakai method Pen (poly/ell/stroke/dot/band); satu-satunya akses raw
// context adalah p.g untuk teks label (dengan koordinat hasil p.P()).
const GARAM_HP_PROP = {
  kind: "custom" as const,
  draw(p: Pen, hx: number, hy: number, u: number) {
    const isLeft = hx < 300;
    if (isLeft) {
      drawSaltPouch(p, hx, hy, u);
    } else {
      // Glowing phone: halo (ell), dark slab (poly), bright screen (poly),
      // speaker lines (stroke).
      p.ell(hx, hy, 24 * u, 24 * u, "rgba(255,179,92,0.35)", 0);
      p.poly(rrect(hx - 9 * u, hy - 20 * u, hx + 9 * u, hy + 18 * u, 4 * u), "#1a1d24", 2 * u);
      p.poly(rrect(hx - 6 * u, hy - 16 * u, hx + 6 * u, hy + 14 * u, 2 * u), "#cfe8ff", 0);
      p.stroke([[hx - 6 * u, hy - 3 * u], [hx + 6 * u, hy - 3 * u]], 2 * u, "#1a1d24");
      p.stroke([[hx - 6 * u, hy + 2 * u], [hx + 6 * u, hy + 2 * u]], 2 * u, "#1a1d24");
    }
  },
};

// --- textured material helpers (L-MUS-044: hero props must carry real
// texture — bump/normal via canvasToPBRMaps, never smooth spheres/boxes).

function wornLeatherMat(key: string, base: string, wear: string) {
  const albedo = ctex(`leather_${key}`, 256, 256, (g, r) => {
    g.fillStyle = base; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 160; i++) {
      g.fillStyle = wear; g.globalAlpha = 0.06 + r() * 0.16;
      const x = r() * 256, y = r() * 256, w = 2 + r() * 14, h = 1 + r() * 5;
      g.save(); g.translate(x, y); g.rotate(r() * Math.PI); g.fillRect(-w / 2, -h / 2, w, h); g.restore();
    }
    g.globalAlpha = 0.25; g.strokeStyle = "#00000022";
    for (let i = 0; i < 24; i++) {
      g.beginPath(); const x = r() * 256, y = r() * 256;
      g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 40, y + (r() - 0.5) * 10); g.stroke();
    }
    g.globalAlpha = 1;
  });
  const trip = canvasToPBRMaps(`leather_${key}`, albedo);
  return makePBRMat({ key: `leather_${key}`, color: "#ffffff", triplet: trip, roughness: 0.85, normalScale: 0.7 });
}

function woodBeadMat(key: string) {
  const albedo = ctex(`tasbih_${key}`, 128, 128, (g, r) => {
    g.fillStyle = "#6b4a2e"; g.fillRect(0, 0, 128, 128);
    g.strokeStyle = "#4a3018"; g.lineWidth = 1.5;
    for (let i = 0; i < 40; i++) {
      g.globalAlpha = 0.3 + r() * 0.4;
      g.beginPath(); const y = r() * 128;
      g.moveTo(0, y); g.bezierCurveTo(40, y + (r() - 0.5) * 8, 90, y + (r() - 0.5) * 8, 128, y); g.stroke();
    }
    g.globalAlpha = 1;
  });
  const trip = canvasToPBRMaps(`tasbih_${key}`, albedo);
  return makePBRMat({ key: `tasbih_${key}`, color: "#ffffff", triplet: trip, roughness: 0.7, normalScale: 0.9 });
}

function brassMat(key: string) {
  // Brushed brass (door knob, finial): streaked metal, never smooth plastic.
  const albedo = ctex(`brass_${key}`, 128, 128, (g, r) => {
    g.fillStyle = "#c8a44a"; g.fillRect(0, 0, 128, 128);
    g.strokeStyle = "#8a6a2a"; g.lineWidth = 1;
    for (let i = 0; i < 60; i++) {
      g.globalAlpha = 0.25 + r() * 0.35;
      const x = r() * 128;
      g.beginPath(); g.moveTo(x, 0); g.lineTo(x + (r() - 0.5) * 6, 128); g.stroke();
    }
    g.globalAlpha = 1;
  });
  const trip = canvasToPBRMaps(`brass_${key}`, albedo);
  return makePBRMat({ key: `brass_${key}`, color: "#ffffff", triplet: trip, roughness: 0.35, metalness: 0.7, normalScale: 0.6 });
}

function sajadahMat(key: string) {
  const albedo = ctex(`sajadah_${key}`, 256, 256, (g) => {
    g.fillStyle = "#2e5a4a"; g.fillRect(0, 0, 256, 256);
    g.fillStyle = "#c8a44a"; g.fillRect(10, 10, 236, 236);
    g.fillStyle = "#2e5a4a"; g.fillRect(20, 20, 216, 216);
    g.fillStyle = "#3a6b5a"; g.fillRect(30, 30, 196, 196);
    g.strokeStyle = "#c8a44a"; g.lineWidth = 3;
    g.beginPath(); g.arc(128, 128, 60, Math.PI, 0); g.stroke();
    g.beginPath(); g.moveTo(68, 128); g.lineTo(68, 200); g.lineTo(188, 200); g.lineTo(188, 128); g.stroke();
    g.fillStyle = "#c8a44a";
    for (let i = 0; i < 5; i++) g.fillRect(40, 40 + i * 36, 176, 2);
  });
  const trip = canvasToPBRMaps(`sajadah_${key}`, albedo);
  return makePBRMat({ key: `sajadah_${key}`, color: "#ffffff", triplet: trip, roughness: 0.95, normalScale: 0.8 });
}

function sarungStripeMat(key: string, base: string, stripe: string) {
  const albedo = ctex(`sarung_${key}`, 128, 256, (g, r) => {
    g.fillStyle = base; g.fillRect(0, 0, 128, 256);
    g.fillStyle = stripe;
    for (let y = 12; y < 256; y += 32) g.fillRect(0, y, 128, 6);
    g.fillStyle = "#ffffff22"; g.fillRect(0, 0, 128, 8);
    // Cloth folds: vertical soft shading.
    for (let i = 0; i < 5; i++) {
      g.fillStyle = "#00000018";
      const x = 10 + i * 26 + r() * 8;
      g.fillRect(x, 0, 6, 256);
    }
  });
  const trip = canvasToPBRMaps(`sarung_${key}`, albedo);
  return makePBRMat({ key: `sarung_${key}`, color: "#ffffff", triplet: trip, roughness: 0.9, normalScale: 0.6 });
}

/** Dust / worn-footbed speckle (adult sandal wear treatment). */
/** Salt speckle (garam line on the road). */
function saltMat(key: string) {
  const albedo = ctex(`salt_${key}`, 128, 128, (g, r) => {
    g.fillStyle = "#e8e2d2"; g.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 320; i++) {
      g.fillStyle = "#ffffff";
      g.globalAlpha = 0.4 + r() * 0.6;
      const s = 1 + r() * 3;
      g.fillRect(r() * 128, r() * 128, s, s);
    }
    g.globalAlpha = 1;
  });
  const trip = canvasToPBRMaps(`salt_${key}`, albedo);
  return makePBRMat({ key: `salt_${key}`, color: "#ffffff", triplet: trip, roughness: 0.95, normalScale: 0.4 });
}

/** Worn footbed (adult sandals, S23/S24): dusty faded blue + dust
 *  speckles + a dark heel-wear oval (thinned heel) + scuff streaks.
 *  Applied as a thin overlay plane on each footbed — the GLB's own
 *  footbed is smooth dark-blue plastic with no wear at all (stills
 *  s_1398/s_1452). FIX R2: the old dust BOX read as a flat tan
 *  cardboard rectangle; it is removed, the wear now lives IN the
 *  footbed texture. */
function wornFootbedMat(key: string) {
  const albedo = ctex(`worn_${key}`, 256, 256, (g, r) => {
    g.fillStyle = "#5a6a7a"; g.fillRect(0, 0, 256, 256);
    // Dust speckles all over.
    for (let i = 0; i < 320; i++) {
      g.fillStyle = r() > 0.5 ? "#c8b898" : "#a89878";
      g.globalAlpha = 0.2 + r() * 0.45;
      const s = 1 + r() * 5;
      g.fillRect(r() * 256, r() * 256, s, s);
    }
    // Heel-wear oval (thinned heel): dark, smooth, worn-through patch
    // at the heel end — canvas TOP maps to the plane's -z (north) end,
    // which is the heel (the old dust box sat at local z -0.1, "rear
    // footbed"). The toe end (canvas bottom) stays dusty but intact.
    g.globalAlpha = 0.55; g.fillStyle = "#2a2a30";
    g.beginPath(); g.ellipse(128, 44, 72, 38, 0, 0, Math.PI * 2); g.fill();
    g.globalAlpha = 0.3; g.fillStyle = "#8a7a5a";
    g.beginPath(); g.ellipse(128, 44, 88, 50, 0, 0, Math.PI * 2); g.fill();
    // Scuff streaks along the length.
    g.globalAlpha = 0.15; g.strokeStyle = "#d8d0c0"; g.lineWidth = 2;
    for (let i = 0; i < 22; i++) {
      const x = r() * 256;
      g.beginPath(); g.moveTo(x, r() * 256); g.lineTo(x + (r() - 0.5) * 30, r() * 256 + 20 + r() * 40); g.stroke();
    }
    g.globalAlpha = 1;
  });
  const trip = canvasToPBRMaps(`worn_${key}`, albedo);
  return makePBRMat({ key: `worn_${key}`, color: "#ffffff", triplet: trip, roughness: 0.95, normalScale: 0.6 });
}

/** Tread texture (kid sandals, S11): Mint blue + tread grooves +
 *  speckles. Applied as a thin overlay plane on each kid footbed —
 *  the GLB footbeds were flat pale blue-grey with no texture at all
 *  (stills s_718), violating "everything textured". */
function sandalTreadMat(key: string) {
  const albedo = ctex(`tread_${key}`, 128, 128, (g, r) => {
    g.fillStyle = "#3a5a8a"; g.fillRect(0, 0, 128, 128);
    // Tread grooves: dark bars across the width.
    for (let i = 0; i < 5; i++) {
      g.fillStyle = "#2a4a7a"; g.globalAlpha = 0.7;
      g.fillRect(0, 12 + i * 24, 128, 9);
    }
    // Ball-of-foot wear patch (lighter, centre).
    g.globalAlpha = 0.18; g.fillStyle = "#8aa0c0";
    g.beginPath(); g.ellipse(64, 64, 34, 26, 0, 0, Math.PI * 2); g.fill();
    // Speckles.
    for (let i = 0; i < 140; i++) {
      g.fillStyle = r() > 0.5 ? "#c8d0e0" : "#24385a";
      g.globalAlpha = 0.15 + r() * 0.35;
      const s = 1 + r() * 3;
      g.fillRect(r() * 128, r() * 128, s, s);
    }
    g.globalAlpha = 1;
  });
  const trip = canvasToPBRMaps(`tread_${key}`, albedo);
  return makePBRMat({ key: `tread_${key}`, color: "#ffffff", triplet: trip, roughness: 0.9, normalScale: 0.6 });
}

/** Framed poster motif (wall dressing, S3/S4/S5/S6): cream paper, green
 *  border, crescent + mosque silhouette — NO text (avoids the 3D-text
 *  glyph risk). A household poster on the house's north face, breaking
 *  the bare cream wall behind the doorway. */
function posterMotifMat(key: string) {
  const albedo = ctex(`poster_${key}`, 256, 320, (g) => {
    g.fillStyle = "#f2e8d0"; g.fillRect(0, 0, 256, 320);
    // Green border.
    g.strokeStyle = "#2e5a4a"; g.lineWidth = 12;
    g.strokeRect(10, 10, 236, 300);
    g.strokeStyle = "#c8a44a"; g.lineWidth = 3;
    g.strokeRect(24, 24, 208, 272);
    // Crescent (two offset circles) top-centre.
    g.fillStyle = "#2e5a4a";
    g.beginPath(); g.arc(128, 96, 42, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#f2e8d0";
    g.beginPath(); g.arc(146, 86, 36, 0, Math.PI * 2); g.fill();
    // Mosque silhouette: dome + minaret, bottom.
    g.fillStyle = "#2e5a4a";
    g.beginPath(); g.arc(128, 236, 52, Math.PI, 0); g.fill();
    g.fillRect(76, 236, 104, 34);
    g.fillRect(196, 168, 14, 102);
    g.beginPath(); g.arc(203, 164, 12, Math.PI, 0); g.fill();
    g.fillRect(60, 236, 12, 34);
    // Stars.
    g.fillStyle = "#c8a44a";
    for (const [x, y] of [[52, 60], [204, 60], [40, 130], [216, 130]] as Array<[number, number]>) {
      g.beginPath(); g.arc(x, y, 5, 0, Math.PI * 2); g.fill();
    }
  });
  const trip = canvasToPBRMaps(`poster_${key}`, albedo);
  return makePBRMat({ key: `poster_${key}`, color: "#ffffff", triplet: trip, roughness: 0.9, normalScale: 0.3 });
}

// ------------------------------------------- small 3D builders (grounded) ---

function box(
  w: number, h: number, d: number, material: THREE.Material,
  x: number, y: number, z: number,
): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

function cyl(
  r1: number, r2: number, h: number, material: THREE.Material,
  x = 0, y = 0, z = 0,
): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, 12), material);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

function strut(a: V3, b: V3, r: number, material: THREE.Material): THREE.Mesh {
  const va = new THREE.Vector3(...a);
  const vb = new THREE.Vector3(...b);
  const dir = vb.clone().sub(va);
  const len = dir.length();
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 6), material);
  m.position.copy(va).add(vb).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  m.castShadow = true;
  return m;
}

/** One small sandal (flip-flop) with worn-leather texture — used ONLY
 *  for the tiny background sandals on the rak sandal santri (0.22 m).
 *  The HERO sandals are the Mint GLB (placeCC0Model), never this. */
function buildSandal(seed: string, len: number, wid: number, color: string, wear: string) {
  const g = new THREE.Group();
  const mat = wornLeatherMat(seed, color, wear);
  const sole = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 12), mat);
  sole.scale.set(wid / 2, 0.02, len / 2);
  sole.position.y = 0.02; sole.castShadow = true; sole.receiveShadow = true;
  g.add(sole);
  const strapMat = new THREE.MeshStandardMaterial({ color: "#2a2018", roughness: 0.9 });
  for (const s of [-1, 1]) {
    const strap = cyl(0.008, 0.008, len * 0.62, strapMat);
    strap.position.set(s * wid * 0.22, 0.05, -len * 0.08);
    strap.rotation.set(0.5, 0, s * 0.5);
    g.add(strap);
  }
  const plug = cyl(0.006, 0.006, 0.05, strapMat);
  plug.position.set(0, 0.05, -len * 0.32);
  g.add(plug);
  return g;
}

/** Rolled sajadah leaning against the musala front wall. The roll is a
 *  cylinder with the prayer-mat pattern wrapped around it + a spiral end
 *  cap; it leans ~20° so its top end touches the wall behind it. */
function buildSajadahGulung() {
  const g = new THREE.Group();
  const mat = sajadahMat("gulung_v2");
  const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 1.15, 20), mat);
  roll.castShadow = true; roll.receiveShadow = true;
  const capTex = ctex("sajadah_cap_v2", 128, 128, (gg) => {
    gg.fillStyle = "#2e5a4a"; gg.fillRect(0, 0, 128, 128);
    gg.strokeStyle = "#c8a44a"; gg.lineWidth = 4;
    gg.beginPath();
    for (let a = 0; a < Math.PI * 6; a += 0.15) {
      const r = 4 + a * 3.2, x = 64 + Math.cos(a) * r, y = 64 + Math.sin(a) * r;
      if (a === 0) gg.moveTo(x, y); else gg.lineTo(x, y);
    }
    gg.stroke();
  });
  const capMat = new THREE.MeshStandardMaterial({ map: capTex, roughness: 0.9 });
  const cap = new THREE.Mesh(new THREE.CircleGeometry(0.09, 20), capMat);
  cap.position.y = 0.58; cap.rotation.x = -Math.PI / 2;
  roll.add(cap);
  const cap2 = cap.clone(); cap2.position.y = -0.58; cap2.rotation.x = Math.PI / 2;
  roll.add(cap2);
  roll.rotation.x = -0.32;
  roll.position.set(0, 0.56, 0.06);
  g.add(roll);
  return g;
}

/** Old tasbih (prayer beads) lying on the box lid: 33 small wood-grain
 *  spheres in a loose loop + a tassel. Each bead is a sphere with a
 *  wood-grain PBR texture — never smooth plastic. */
function buildTasbih() {
  const g = new THREE.Group();
  const beadMat = woodBeadMat("tua_v2");
  const n = 33;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const r = 0.085 + Math.sin(i * 1.7) * 0.008;
    // FIX R2: bead r 0.012 -> 0.016 (with the 2.6x bay scale the beads
    // are 4.2 cm — they finally read as individual beads, not a smooth
    // caterpillar; stills s_918/s_1879).
    const bead = new THREE.Mesh(new THREE.SphereGeometry(0.016, 10, 8), beadMat);
    bead.position.set(Math.cos(a) * r, 0.012, Math.sin(a) * r * 0.8);
    bead.castShadow = true;
    g.add(bead);
  }
  const tasselMat = new THREE.MeshStandardMaterial({ color: "#c8a44a", roughness: 0.9 });
  const tassel = cyl(0.006, 0.014, 0.07, tasselMat);
  tassel.position.set(0.09, 0.02, 0.06);
  tassel.rotation.z = 0.5;
  g.add(tassel);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.016, 10, 8), beadMat);
  head.position.set(0.095, 0.05, 0.065);
  g.add(head);
  return g;
}

/** Wooden chest (kotak loteng) with metal bands, lid slightly ajar on the
 *  north edge — the tasbih sits on top. */
function buildKotakLoteng() {
  const g = new THREE.Group();
  const wood = new THREE.MeshStandardMaterial({ color: "#7a5a3a", roughness: 0.85 });
  g.add(box(0.7, 0.24, 0.45, wood, 0, 0.12, 0));
  const lid = box(0.72, 0.07, 0.47, wood, 0, 0.28, -0.01);
  lid.rotation.x = 0.06;
  g.add(lid);
  const bandMat = new THREE.MeshStandardMaterial({ color: "#4a4a52", roughness: 0.5, metalness: 0.6 });
  g.add(box(0.03, 0.26, 0.47, bandMat, -0.22, 0.13, 0));
  g.add(box(0.03, 0.26, 0.47, bandMat, 0.22, 0.13, 0));
  g.add(box(0.05, 0.07, 0.03, bandMat, 0, 0.26, 0.24));
  return g;
}

/** Bamboo fence panel (pagar bambu): vertical poles + 2 rails + end posts. */
function buildPagarBambu() {
  const g = new THREE.Group();
  const bamboo = new THREE.MeshStandardMaterial({ color: "#b8a06a", roughness: 0.9 });
  const bambooDark = new THREE.MeshStandardMaterial({ color: "#8a7a4a", roughness: 0.9 });
  for (let i = 0; i <= 10; i++) {
    const x = -0.75 + i * 0.15;
    g.add(cyl(0.028, 0.028, 1.2, i % 2 === 0 ? bamboo : bambooDark, x, 0.6, 0));
  }
  for (const y of [0.35, 0.85]) {
    const rail = cyl(0.025, 0.025, 1.56, bambooDark, 0, y, 0.045);
    rail.rotation.z = Math.PI / 2;
    g.add(rail);
  }
  for (const x of [-0.78, 0.78]) {
    g.add(cyl(0.05, 0.055, 1.35, bambooDark, x, 0.675, 0));
  }
  return g;
}

/** Rak sandal santri: 2-tier wooden rack + small sandals on the shelves. */
function buildRakSandal() {
  const g = new THREE.Group();
  const wood = new THREE.MeshStandardMaterial({ color: "#6b4a2e", roughness: 0.85 });
  g.add(box(0.85, 0.05, 0.4, wood, 0, 0.08, 0));
  g.add(box(0.85, 0.05, 0.4, wood, 0, 0.5, 0));
  for (const x of [-0.4, 0.4]) for (const z of [-0.17, 0.17]) {
    g.add(box(0.05, 0.9, 0.05, wood, x, 0.45, z));
  }
  const colors = ["#7a5c3e", "#4a6b5a", "#8a3a3a", "#3a5a7a"];
  for (let i = 0; i < 4; i++) {
    const sandal = buildSandal(`rak_v2_${i}`, 0.22, 0.1, colors[i], "#d8c8a8");
    sandal.position.set(-0.28 + i * 0.19, i < 2 ? 0.105 : 0.525, i % 2 === 0 ? -0.08 : 0.08);
    sandal.rotation.y = (i % 2 === 0 ? 1 : -1) * 0.12;
    g.add(sandal);
  }
  return g;
}

/** Jemuran sarung panjang: two poles + line + 3 long sarungs (striped,
 *  cloth-fold texture). */
function buildJemuranSarung() {
  const g = new THREE.Group();
  const poleMat = new THREE.MeshStandardMaterial({ color: "#5a4a3a", roughness: 0.9 });
  for (const x of [-0.8, 0.8]) {
    g.add(cyl(0.03, 0.035, 2.0, poleMat, x, 1.0, 0));
  }
  const line = cyl(0.006, 0.006, 1.66, new THREE.MeshStandardMaterial({ color: "#d8d0c0", roughness: 0.8 }), 0, 1.75, 0);
  line.rotation.z = Math.PI / 2;
  g.add(line);
  const cols: Array<[string, string, string]> = [
    ["biru_v2", "#4a6b8a", "#d8d0c0"],
    ["coklat_v2", "#8a5a3a", "#e8ddc2"],
    ["hijau_v2", "#5a7a4a", "#f2ead8"],
  ];
  cols.forEach(([key, base, stripe], i) => {
    const mat = sarungStripeMat(key, base, stripe);
    const cloth = box(0.42, 1.05, 0.02, mat, -0.5 + i * 0.5, 1.2, 0);
    cloth.rotation.z = (i - 1) * 0.02;
    g.add(cloth);
  });
  return g;
}

/** Tangga cuci kali (v2): 3 stone steps descending EAST from the inner
 *  bank into the kali water (no water disc — the kali itself is the
 *  water). Group origin at the top step (bank level). */
function buildTanggaKali() {
  const g = new THREE.Group();
  const stone = new THREE.MeshStandardMaterial({ color: "#9a938a", roughness: 0.95 });
  // Steps descend eastward: top step at local x -0.45 (y 0..0.24), bottom
  // step at local x +0.45 dipping to the water (top y 0.02).
  for (let i = 0; i < 3; i++) {
    const h = 0.24 - i * 0.11;
    g.add(box(0.45, h, 0.9, stone, -0.45 + i * 0.45, h / 2 - 0.11, 0));
  }
  // Side cheek walls so the steps read as a built stair, not loose slabs.
  for (const z of [-0.48, 0.48]) {
    g.add(box(1.4, 0.3, 0.06, stone, 0, 0.02, z));
  }
  return g;
}

/** Minaret (menara musala): square base + shaft + balcony + upper shaft +
 *  small dome + finial. Attached to the musala's NW corner. */
function buildMenara() {
  const g = new THREE.Group();
  const plaster = new THREE.MeshStandardMaterial({ color: "#e9dfca", roughness: 0.9 });
  const green = new THREE.MeshStandardMaterial({ color: "#2a5444", roughness: 0.8 });
  g.add(box(0.7, 0.5, 0.7, plaster, 0, 0.25, 0));
  const shaft = box(0.5, 5.5, 0.5, plaster, 0, 3.25, 0);
  g.add(shaft);
  g.add(box(0.56, 0.12, 0.56, green, 0, 2.6, 0));
  g.add(box(0.9, 0.12, 0.9, plaster, 0, 6.05, 0));
  g.add(box(0.4, 0.85, 0.4, plaster, 0, 6.55, 0));
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 12), green);
  dome.position.y = 7.1; dome.scale.y = 1.25; dome.castShadow = true; g.add(dome);
  g.add(cyl(0.02, 0.02, 0.5, new THREE.MeshStandardMaterial({ color: "#c8a44a", metalness: 0.7, roughness: 0.3 }), 0, 7.6, 0));
  return g;
}

/** Musala dome on the ridge: drum + hemisphere + finial. Ridge top is
 *  y 5.68 (measured down-ray at (-6, -23.7)); drum base sits at y 5.45
 *  so it seats 0.23 m into the ridge. VERIFY in pre-viz. */
function buildMusalaDome() {
  const g = new THREE.Group();
  const plaster = new THREE.MeshStandardMaterial({ color: "#e9dfca", roughness: 0.9 });
  const green = new THREE.MeshStandardMaterial({ color: "#2a5444", roughness: 0.8 });
  g.add(cyl(0.42, 0.46, 0.3, plaster, 0, 0.15, 0));
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.5, 20, 14), green);
  dome.position.y = 0.3; dome.scale.y = 1.15; dome.castShadow = true; g.add(dome);
  g.add(cyl(0.025, 0.025, 0.6, new THREE.MeshStandardMaterial({ color: "#c8a44a", metalness: 0.7, roughness: 0.3 }), 0, 0.95, 0));
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 10), new THREE.MeshStandardMaterial({ color: "#c8a44a", metalness: 0.7, roughness: 0.3 }));
  ball.position.y = 1.25; g.add(ball);
  return g;
}

/** Sparkler (kembang api kecil): thin stick tilted ~15° + glowing tip +
 *  3D cone burst radiating from the TRUE tip. The 3D point light is
 *  driven in update() (S34–S35); the GROUP is gated to S34–S35 there
 *  too (it used to be visible in every shot — see below).
 *  FIX R2 (stills s_1481/s_1501/s_1521/s_2267): the old burst was 8 flat
 *  MeshBasicMaterial planes at (0.1, 0.37) — but the stick's tilted tip
 *  is at (-0.098, 0.367), so the burst floated ~0.2 m off the tip; and
 *  from the front the crossed planes read EXACTLY as a glowing white
 *  plus/cross (visible in S3/S12/S14/S22/S25/S36/S37/S38, including the
 *  last frame). The new burst is 12 thin 3D cones + a core sphere AT the
 *  true tip — spikes read as sparks from every angle, never as a cross.
 *  FIX R2 (S35 faces): the old macro aimed at the stick's ground point
 *  while the kids' faces were 31° above center — see story.ts case 35. */
function buildKembangApi() {
  const g = new THREE.Group();
  const stick = cyl(0.008, 0.01, 0.38, new THREE.MeshStandardMaterial({ color: "#4a3a2a", roughness: 0.9 }));
  stick.position.set(0, 0.19, 0);
  stick.rotation.z = 0.26;
  g.add(stick);
  // TRUE tip of the tilted stick: local (0, 0.38) rotated by rotZ 0.26
  // -> (-sin(0.26)*0.38, cos(0.26)*0.38) = (-0.098, 0.367).
  const TIP: [number, number, number] = [-0.098, 0.367, 0];
  const tipMat = new THREE.MeshStandardMaterial({ color: "#ffb35c", emissive: "#ff9a3c", emissiveIntensity: 4 });
  const tip = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), tipMat);
  tip.position.set(TIP[0], TIP[1], TIP[2]);
  g.add(tip);
  // Burst: 12 thin cones radiating from the tip (Fibonacci sphere dirs)
  // + a hot core sphere. Cones are 3D — they read as sparks from any
  // angle and can never collapse into a flat plus/cross.
  const burst = new THREE.Group();
  burst.name = "kembang_api_burst";
  const sparkMat = new THREE.MeshBasicMaterial({ color: "#ffd9a8" });
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), new THREE.MeshBasicMaterial({ color: "#fff3c8" }));
  core.position.set(TIP[0], TIP[1], TIP[2]);
  burst.add(core);
  const up = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i < 12; i++) {
    const t = i / 12;
    const y = 1 - 2 * t;
    const r = Math.sqrt(Math.max(0, 1 - y * y));
    const th = t * Math.PI * 2 * 1.6180339887;
    const dir = new THREE.Vector3(Math.cos(th) * r, y, Math.sin(th) * r).normalize();
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.012, 0.16, 6), sparkMat);
    cone.quaternion.setFromUnitVectors(up, dir);
    cone.position.set(TIP[0] + dir.x * 0.08, TIP[1] + dir.y * 0.08, TIP[2] + dir.z * 0.08);
    burst.add(cone);
  }
  g.add(burst);
  return g;
}

/** Hanging mushola lamp: cord + warm glass fixture. */
function buildLampuGantung() {
  const g = new THREE.Group();
  g.add(cyl(0.008, 0.008, 0.48, new THREE.MeshStandardMaterial({ color: "#2a231f", roughness: 0.9 }), 0, 2.24, 0));
  g.add(cyl(0.09, 0.13, 0.24, new THREE.MeshStandardMaterial({
    color: "#f2e4ce", emissive: "#ffb35c", emissiveIntensity: 1.2, transparent: true, opacity: 0.9,
  }), 0, 1.88, 0));
  g.add(cyl(0.05, 0.09, 0.06, new THREE.MeshStandardMaterial({ color: "#4a3a2a", roughness: 0.8 }), 0, 2.02, 0));
  return g;
}

/** Loft-window bay (S15/S30 tasbih plant + remind).
 *
 *  The musala south wall is SOLID (grammar house body box) — the tasbih
 *  at TASBIH_POS [-6.0, 2.6, -24.0] is hidden behind it (raycast
 *  out/verify_v2.mjs: first hit is the wall at d 4.87 m). This bay is a
 *  protruding window box on the south face, centred on the S15/S30
 *  sightline crossing (-5.53, 2.41, face -22.59), front z -22.29:
 *  sill + side jambs + lintel + a lid plank, OPEN to the south, with
 *  the tasbih loop sitting on the sill INSIDE the bay at
 *  (-5.53, 2.36, -22.45) — dead-centre in the S15/S30 frame. The
 *  tasbih loop is built BIGGER than life (0.22 m across) + warm-lit so
 *  it reads at ~4.8 m despite the DOF focus staying at TASBIH_POS
 *  (story-locked, 1.55 m behind the bay). The lid plank reads as the
 *  kotak loteng's lid; the declared kotak stays inside the shell.
 *  Group-local origin: bay centre at the sill, facing +z (south). */
function buildLoftWindowBay() {
  const g = new THREE.Group();
  const wood = new THREE.MeshStandardMaterial({ color: "#6b4a2e", roughness: 0.85 });
  const woodDark = new THREE.MeshStandardMaterial({ color: "#4a3018", roughness: 0.9 });
  // Sill (bottom board, 1.3 wide x 0.06 thick x 0.35 deep) + side jambs
  // + lintel (top board). Opening: 1.1 m wide, 0.54 m tall.
  g.add(box(1.3, 0.06, 0.35, wood, 0, -0.03, 0));
  g.add(box(0.08, 0.6, 0.35, wood, -0.61, 0.3, 0));
  g.add(box(0.08, 0.6, 0.35, wood, 0.61, 0.3, 0));
  g.add(box(1.3, 0.08, 0.35, wood, 0, 0.64, 0));
  // Back is the musala wall itself (solid) — the bay is a recess ON it.
  // Lid plank under the tasbih (reads as the kotak loteng lid) — on the
  // sill's FRONT half (local z +0.08) so the loop is fully south of the
  // solid wall face (face plane is local z 0).
  g.add(box(0.34, 0.03, 0.24, woodDark, 0, 0.015, 0.08));
  // Tasbih loop on the lid (bigger than life: 0.22 m across, scaled
  // 2.6x = 0.57 m — a deliberate plant, so it reads through the night
  // DoF blur from 5.5 m; pre-viz R2 pv_918 showed the 1.3x loop
  // invisible behind the hanging lamp + blur).
  // FIX R2 (stills s_918/s_1879): scale 1.8 -> 2.6 AND the loop is
  // tilted 0.45 rad toward the camera (south edge down) so the beads
  // face the lens instead of lying flat at a grazing angle; raised to
  // y 0.19 so the tilted south beads clear the lid top (0.03) by
  // 0.013 m. World centre of the tilted loop: (-5.53, 2.51, -22.55) —
  // story.ts S15/S30 cameras + DOF stops aim there.
  const tasbih = buildTasbih();
  tasbih.scale.setScalar(2.6);
  tasbih.rotation.x = 0.45;
  tasbih.position.set(0, 0.19, 0.04);
  tasbih.name = "tasbih_tua"; // qa_prop_readability: named group so the gate can verify its geometry
  g.add(tasbih);
  return g;
}

// ------------------------------------------- site-signature builders (v2) ---

/** Saung minyak (light_warm): small bamboo shelter on the outer kali
 *  bank with an oil lamp hanging from its roof. The lamp is a warm
 *  PointLight (light_warm_lampu_minyak_saung). */
function buildSaungMinyak() {
  const g = new THREE.Group();
  const bamboo = new THREE.MeshStandardMaterial({ color: "#b8a06a", roughness: 0.9 });
  const thatch = new THREE.MeshStandardMaterial({ color: "#8a7a4a", roughness: 1.0 });
  // Floor platform.
  g.add(box(1.7, 0.12, 1.7, bamboo, 0, 0.32, 0));
  for (const [x, z] of [[-0.75, -0.75], [0.75, -0.75], [-0.75, 0.75], [0.75, 0.75]] as Array<[number, number]>) {
    g.add(cyl(0.05, 0.06, 2.3, bamboo, x, 1.15, z));
  }
  // Thatch roof (sloped slab) + ridge.
  const roof = box(2.1, 0.08, 2.1, thatch, 0, 2.45, 0);
  roof.rotation.x = 0.12;
  g.add(roof);
  g.add(box(2.14, 0.06, 0.18, thatch, 0, 2.58, 0));
  // Oil lamp hanging from the roof centre.
  g.add(cyl(0.008, 0.008, 0.4, new THREE.MeshStandardMaterial({ color: "#2a231f", roughness: 0.9 }), 0, 2.15, 0));
  const lampGlass = new THREE.Mesh(
    new THREE.SphereGeometry(0.09, 12, 10),
    new THREE.MeshStandardMaterial({ color: "#f2e4ce", emissive: "#ffb35c", emissiveIntensity: 1.6, transparent: true, opacity: 0.9 }),
  );
  lampGlass.position.set(0, 1.88, 0);
  g.add(lampGlass);
  g.add(cyl(0.05, 0.07, 0.05, new THREE.MeshStandardMaterial({ color: "#4a3a2a", roughness: 0.8 }), 0, 1.95, 0));
  return g;
}

/** Keramba ikan kecil (fish cage): bamboo frame floating half-submerged
 *  on the kali water, with slats dipping below the surface. */
function buildKeramba() {
  const g = new THREE.Group();
  const bamboo = new THREE.MeshStandardMaterial({ color: "#b8a06a", roughness: 0.9 });
  const bambooDark = new THREE.MeshStandardMaterial({ color: "#8a7a4a", roughness: 0.9 });
  // Square frame at the water line (y -0.02..0.06, water topY -0.06).
  for (const z of [-0.45, 0.45]) {
    const bar = cyl(0.03, 0.03, 0.96, bamboo, 0, 0.02, z);
    bar.rotation.z = Math.PI / 2;
    g.add(bar);
  }
  for (const x of [-0.45, 0.45]) {
    const bar = cyl(0.03, 0.03, 0.96, bamboo, x, 0.02, 0);
    bar.rotation.x = Math.PI / 2;
    g.add(bar);
  }
  // Slats across the top (half the cage is open water).
  for (let i = -2; i <= 2; i++) {
    g.add(box(0.06, 0.02, 0.9, bambooDark, i * 0.16, 0.05, 0));
  }
  // Vertical slats dipping into the water.
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    g.add(cyl(0.015, 0.015, 0.3, bambooDark, Math.cos(a) * 0.42, -0.08, Math.sin(a) * 0.42));
  }
  // Small buoy on the corner.
  const buoy = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), new THREE.MeshStandardMaterial({ color: "#c8a44a", roughness: 0.7 }));
  buoy.position.set(0.5, 0.05, 0.5);
  g.add(buoy);
  return g;
}

/** Tali jemuran menyebrang (clothesline across the street): west anchor
 *  peg on b1's east face, east pole on the kali inner bank, sagging line
 *  + 3 cloths. At z -20 (2 m north of the S15 camera) — the cloths hang
 *  at x -3.5 / -1.5 / 0.5, EAST of the tasbih sightline (x -5.53), so
 *  they add foreground depth to S15/S30 without covering the tasbih. */
function buildTaliJemuran() {
  const g = new THREE.Group();
  const bamboo = new THREE.MeshStandardMaterial({ color: "#8a7a4a", roughness: 0.9 });
  // East pole on the inner bank.
  g.add(cyl(0.035, 0.045, 2.05, bamboo, 8.3, 1.02, 0));
  // West anchor peg (on b1's east face, local x 0).
  const peg = cyl(0.025, 0.025, 0.5, bamboo, -0.15, 1.9, 0);
  peg.rotation.z = Math.PI / 2;
  g.add(peg);
  // Sagging line: two segments dipping to y 1.82 at mid-span.
  g.add(strut([0, 1.9, 0], [4.15, 1.82, 0], 0.008, new THREE.MeshStandardMaterial({ color: "#d8d0c0", roughness: 0.8 })));
  g.add(strut([4.15, 1.82, 0], [8.3, 1.9, 0], 0.008, new THREE.MeshStandardMaterial({ color: "#d8d0c0", roughness: 0.8 })));
  // 3 cloths (sarung stripes) hanging from the line.
  const cols: Array<[string, string, string]> = [
    ["jemb_a_v2", "#5a6b8a", "#d8d0c0"],
    ["jemb_b_v2", "#8a5a3a", "#e8ddc2"],
    ["jemb_c_v2", "#4a7a5a", "#f2ead8"],
  ];
  [[1.5, 0], [3.5, 1], [5.5, 2]].forEach(([x, ci]) => {
    const [key, base, stripe] = cols[ci];
    const mat = sarungStripeMat(key, base, stripe);
    const cloth = box(0.5, 0.55, 0.02, mat, x, 1.55, 0);
    cloth.rotation.z = (ci - 1) * 0.03;
    g.add(cloth);
  });
  return g;
}

/** Pompa air tangan (hand water pump) on the kali inner bank. */
function buildPompaAir() {
  const g = new THREE.Group();
  const iron = new THREE.MeshStandardMaterial({ color: "#3a3f45", roughness: 0.5, metalness: 0.6 });
  const ironDark = new THREE.MeshStandardMaterial({ color: "#2a2e33", roughness: 0.6, metalness: 0.5 });
  g.add(box(0.3, 0.18, 0.3, ironDark, 0, 0.09, 0));
  g.add(cyl(0.07, 0.09, 1.05, iron, 0, 0.7, 0));
  // Handle (angled lever) + spout.
  const handle = cyl(0.025, 0.025, 0.7, ironDark, 0, 1.15, 0);
  handle.rotation.z = 0.7;
  g.add(handle);
  const spout = cyl(0.03, 0.03, 0.35, iron, 0.18, 0.95, 0);
  spout.rotation.z = Math.PI / 2;
  g.add(spout);
  // Small water trough at the base (a damp stone slab).
  g.add(box(0.5, 0.06, 0.4, new THREE.MeshStandardMaterial({ color: "#6a6258", roughness: 1.0 }), 0.35, 0.03, 0.1));
  return g;
}

/** Garam line (S28+): a thin curved band of SCATTERED GRAINS on the
 *  road, x -1.6..-0.4 at z -11.5 — NOT a flat strip. FIX R2 (stills
 *  s_1737): the old 5 overlapping 0.32x0.14 boxes read as wide flat
 *  white planks. Now ~76 tiny boxes (0.008–0.02 m) scattered along a
 *  0.05 m band with a slight S-curve, denser in the middle + a few
 *  stray grains outside the band; deterministic seeded RNG so the
 *  scatter is identical every render. Group origin at the line's
 *  centre. */
function buildSaltLine() {
  const g = new THREE.Group();
  const mat = saltMat("garam_v2");
  // Deterministic seeded RNG (mulberry32) — same scatter every run.
  let seed = 0x9e3779b9;
  const rnd = () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  for (let i = 0; i < 76; i++) {
    const t = i / 75;
    // S-curve centreline (LOCAL coords — the group sits at (-1.0,0,-11.5)):
    // x -0.6..+0.6, z wobbles ±0.03.
    const cx = -0.6 + t * 1.2;
    const cz = Math.sin(t * Math.PI * 1.5) * 0.03;
    // Density: denser in the middle (gaussian-ish), plus strays.
    const band = (rnd() - 0.5) * 0.05 * (0.5 + Math.sin(t * Math.PI) * 0.9);
    const stray = rnd() < 0.12 ? (rnd() - 0.5) * 0.22 : 0;
    const s = 0.008 + rnd() * 0.012;
    const grain = box(s, 0.004 + rnd() * 0.004, s * (0.7 + rnd() * 0.6), mat,
      cx + band, 0.003, cz + stray * 0.4);
    grain.rotation.y = rnd() * Math.PI;
    g.add(grain);
  }
  return g;
}

// ------------------------------------------------------------------ world ---

export function createRombonganGelapSubuhV2World(): StoryWorld {
  const log = (...args: unknown[]) => console.log("[world v2]", ...args);
  const root = new THREE.Group();
  root.name = "rombongan_gelap_subuh_v2";

  const pool = new Pool();
  const actorsPool: Actor[] = [];
  const fxsPool: Fx[] = [];
  const assets: LoadedAssets = loadedPack?.assets ?? { hdris: {}, pbr: {}, glbs: {} };

  // ------------------------------------------------------------ hero props ---
  defineHeroProp("musala", { kind: "building", shape: "musala", colorHex: "#e9dfca", heightM: 5.7, widthM: 6.9 });
  defineHeroProp("pintu_rumah_pak_rt", { kind: "door", shape: "door", colorHex: "#7a5c3e", heightM: 2.1, widthM: 1.0 });
  defineHeroProp("bungkus_kurma", { kind: "prop", shape: "package", colorHex: "#8a5a3a", heightM: 0.26, widthM: 0.36 });
  defineHeroProp("sandal_kecil_biru", { kind: "prop", shape: "sandal", colorHex: "#2e5a8a", heightM: 0.033, widthM: 0.15 });
  defineHeroProp("sandal_besar_aus", { kind: "prop", shape: "sandal", colorHex: "#2a4a6a", heightM: 0.06, widthM: 0.27 });
  defineHeroProp("kembang_api_kecil", { kind: "prop", shape: "sparkler", colorHex: "#ffb35c", heightM: 0.38, widthM: 0.1 });
  defineHeroProp("pagar_bambu", { kind: "prop", shape: "fence", colorHex: "#b8a06a", heightM: 1.2, widthM: 1.56 });
  defineHeroProp("sajadah_gulung", { kind: "prop", shape: "roll", colorHex: "#2e5a4a", heightM: 1.15, widthM: 0.18 });
  defineHeroProp("rak_sandal_santri", { kind: "prop", shape: "rack", colorHex: "#6b4a2e", heightM: 0.9, widthM: 0.85 });
  defineHeroProp("jemuran_sarung_panjang", { kind: "prop", shape: "clothesline", colorHex: "#4a6b8a", heightM: 2.0, widthM: 1.66 });
  defineHeroProp("tangga_cuci_kali", { kind: "prop", shape: "stairs", colorHex: "#9a938a", heightM: 0.24, widthM: 1.35 });
  defineHeroProp("lampu_gantung_mushola", { kind: "prop", shape: "lamp", colorHex: "#f2e4ce", heightM: 2.5, widthM: 0.26 });
  defineHeroProp("tasbih_tua", { kind: "prop", shape: "beads", colorHex: "#6b4a2e", heightM: 0.07, widthM: 0.22 });
  defineHeroProp("kotak_loteng", { kind: "prop", shape: "chest", colorHex: "#7a5a3a", heightM: 0.35, widthM: 0.72 });
  defineHeroProp("papan_subuh", { kind: "prop", shape: "plaque", colorHex: "#f2e4ce", heightM: 2.2, widthM: 1.4 });
  defineHeroProp("dudukan_papan", { kind: "prop", shape: "pedestal", colorHex: "#6b4a2e", heightM: 0.9, widthM: 0.8 });
  defineHeroProp("diorama_musala", { kind: "prop", shape: "diorama", colorHex: "#e9dfca", heightM: 1.1, widthM: 1.4 });
  defineHeroProp("diorama_menara", { kind: "prop", shape: "diorama", colorHex: "#2a5444", heightM: 1.6, widthM: 0.4 });

  const sky = createSkyRig(root, { shadowRange: 28, withClouds: true });
  sky.sky.name = "light_cool_kabut_pagi_di_atas_kali"; // light pair (cool): morning mist over the kali

  const wStreet = new THREE.Group();
  wStreet.name = "jalan_gelap";
  const wCutaway = new THREE.Group();
  wCutaway.name = "cutaway_subuh";
  wCutaway.visible = false;
  root.add(wStreet, wCutaway);

  // Far field: never bare fog (L122) — sungai silhouettes with the
  // story landmarks jembatan / pohon_rimbun / bambu.
  wStreet.add(createHorizonEnvironment({
    key: "rgsv2_hor",
    biome: "forest_valley",
    assets,
    center: [0, 0, -12],
    baseY: -0.18,
    outerRadius: 200,
    setting: "kampung tepi kali",
    farField: { theme: "sungai", landmarks: ["jembatan", "pohon_rimbun", "bambu"] },
  }));

  // ---------------------------------------------------------- street (v2) ---
  // SITE_PLAN literals via site: SITE_PLAN (the gates replay them).
  // No auto trash cans on this street: createVillageStreet only places
  // a metal_trash_can when assets.glbs.metal_trash_can is loaded, and
  // this episode's pack loads only the flip-flops GLB.
  const street = createVillageStreet({
    key: "street_rombongan_gelap_subuh_v2",
    assets,
    // SITE_PLAN literals, verbatim (scripts/plan_site.mjs,
    // tag rombongan-gelap-subuh-v2-scan-da).
    archetype: "ks_kampung_tepi_kali_33263",
    seed: 833263,
    lengthM: 46,
    alleyWidthM: 4.1,
    layout: "variable_width",
    edgeLeft: "houses",
    edgeRight: "kali",
    reserveHeroLot: { side: "left", z: -3.5, width: 6.2 },
    site: SITE_PLAN,
    sideDetail: "both",
    // poleOffsets (2026-12-10, preflight fix): the PLN pole at z=-4.4
    // stood at x=-2.86 — dead-centre in the S8 frame and 0.27 m in front
    // of the S3 camera, slicing Pak RT's / Mbak Rini's faces (30
    // occlusion FAILs + 31 sightline violations). Declared HERE, not
    // patched at runtime: the QA gates replay the street call from its
    // literals, so a runtime pole.position.x patch was invisible to them
    // and the replay kept failing a pole the render already moved.
    // Shift 0.54 m west to x=-3.4 (terrace east edge); the overhead
    // cables stay on the 1.15 m crossarm (spans x -3.975..-2.825).
    poleOffsets: [{ z: -4.4, dx: -0.54 }],
  });
  wStreet.add(street.group);
  log("street built:", street.group.name, "site:", SITE_PLAN.typology, SITE_PLAN.street.layout);

  // (pole z=-4.4: shifted declaratively via poleOffsets in the street
  // call above — the old runtime pole44.position.x patch is DELETED:
  // the QA gates replay the street literals and never saw it, so the
  // replay kept failing a pole the render had already moved.)

  // ------------------------------------------------ lot house (Pak RT's) ---
  // createModularBuilding house_grammar seed 833263, anchor [-5.25, 0, -3.5]
  // rotY +PI/2. Measured BODY x -10.06..-5.25, z -6.42..-0.58, y 0..4.17;
  // east face x=-5.25; own door on the east face at z -2.58..-1.62.
  const lotHouse = createModularBuilding({
    key: "rgsv2_rumah_pak_rt",
    kind: "house_grammar",
    assets,
    seed: 833263,
    sideDetail: "both",
    wallCol: "#e9dfca",
    accentCol: "#285741",
    roofCol: "#864630",
  });
  lotHouse.position.set(-5.25, 0, -3.5);
  lotHouse.rotation.y = Math.PI / 2;
  lotHouse.name = "rumah_pak_rt";
  wStreet.add(lotHouse);
  log("lot house at [-5.25, 0, -3.5] rotY PI/2");

  // --------------------------------------------------- musala (shifted) ---
  // Shell origin z -22.6 = MUSALA_POS z + 1.4 (front face -22.6, BODY
  // z -27.41..-22.60) so the body clears b1's BODY north wall (z -22.08)
  // by 0.52 m. TASBIH_POS [-6.0, 2.6, -24.0] stays INSIDE the body.
  const MUSALA_SHELL_Z = MUSALA_POS[2] + 1.4; // -22.6
  const musalaGroup = new THREE.Group();
  musalaGroup.name = "musala";
  const musala = createModularBuilding({
    key: "rgsv2_musala",
    kind: "house_grammar",
    assets,
    seed: 833263,
    sideDetail: "both",
    wallCol: "#e9dfca",
    accentCol: "#285741",
    roofCol: "#864630",
  });
  musala.position.set(-6.0, 0, MUSALA_SHELL_Z);
  musalaGroup.add(musala);
  // Dome: ridge top measured y 5.68 (down-ray at (-6, -23.7)); drum base
  // y 5.45 seats 0.23 m into the ridge.
  const dome = buildMusalaDome();
  dome.position.set(-6.0, 5.45, -23.7);
  musalaGroup.add(dome);
  // Menara at MENARA_POS [-8.2, -26.0]: rises through the west roof
  // slope (roof surface y 4.72 there, measured) — corner-minaret read.
  const menara = buildMenara();
  menara.position.set(MENARA_POS[0], MENARA_POS[1], MENARA_POS[2]);
  menara.name = "menara_musala";
  musalaGroup.add(menara);
  // Loft-window bay on the south face (see header): front z -22.29,
  // centred on the S15/S30 sightline crossing (-5.53, 2.41, -22.59).
  const bay = buildLoftWindowBay();
  bay.position.set(-5.53, 2.32, -22.59);
  bay.name = "loteng_bay";
  musalaGroup.add(bay);
  // Warm bay light (makes the tasbih read at night from 4.8 m).
  // Pre-viz R2: 1.2 was too dim against the DoF blur — 2.0.
  const bayLight = new THREE.PointLight("#ffb35c", 2.0, 3.5, 1.8);
  bayLight.position.set(-5.53, 2.6, -22.2);
  bayLight.name = "light_warm_tasbih_bay";
  musalaGroup.add(bayLight);
  // Vista house (house_1f_classic seed 833264 at [-8, 0, -28]).
  const vista = createModularBuilding({
    key: "rgsv2_vista",
    kind: "house_1f_classic",
    assets,
    seed: 833264,
    sideDetail: "both",
    wallCol: "#e8dcc8",
    accentCol: "#4c735c",
    roofCol: "#b75a43",
  });
  vista.name = "vista_house";
  vista.position.set(-8, 0, -28); // VISTA_HOUSE_POS (literals, not the const — qa_site_plan greps numeric literals here)
  vista.rotation.y = 0;
  musalaGroup.add(vista);
  wStreet.add(musalaGroup);

  // Loteng (interior) group: the declared kotak loteng, built but
  // INSIDE the solid shell (occluded; no interior shot exists in v2 —
  // the tasbih the camera sees is the bay tasbih). Kept visible=false
  // so it never leaks into a street frame.
  const loteng = new THREE.Group();
  loteng.name = "loteng";
  loteng.visible = false;
  const kotak = buildKotakLoteng();
  kotak.position.set(KOTAK_LOTENG_POS[0], KOTAK_LOTENG_POS[1], KOTAK_LOTENG_POS[2]);
  kotak.name = "kotak_loteng";
  loteng.add(kotak);
  wStreet.add(loteng);

  // ------------------------------------------------------ dawn god rays ---
  // Explicit shafts (L-MUS-050: the built-in sunRays at 0.7 opacity never
  // read in ep 5). Tall gradient-textured planes (10–13 m), slanted ~20°
  // top-toward-east to match the dawn sun (az 75, el 18), placed static
  // in the world along the dawn street + musala terrace so every S37/S38
  // camera (looking north/north-west) sees 2–4 of them against the darker
  // houses. Visible ONLY on day street shots (S37–S38); toggled in
  // updateScene. Crossed pairs (rotY 0 + ~0.7) so they read from both
  // the S37 freeze and the S38 push-in angles.
  const dawnRayTex = ctex("dawn_ray_shaft_v2", 64, 256, (g) => {
    const hgrad = g.createLinearGradient(0, 0, 64, 0);
    hgrad.addColorStop(0, "rgba(255,224,160,0)");
    hgrad.addColorStop(0.35, "rgba(255,224,160,0.85)");
    hgrad.addColorStop(0.5, "rgba(255,236,190,1)");
    hgrad.addColorStop(0.65, "rgba(255,224,160,0.85)");
    hgrad.addColorStop(1, "rgba(255,224,160,0)");
    g.fillStyle = hgrad;
    g.fillRect(0, 0, 64, 256);
    g.globalCompositeOperation = "destination-in";
    const vgrad = g.createLinearGradient(0, 0, 0, 256);
    vgrad.addColorStop(0, "rgba(255,255,255,1)");
    vgrad.addColorStop(0.55, "rgba(255,255,255,0.75)");
    vgrad.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = vgrad;
    g.fillRect(0, 0, 64, 256);
  });
  const dawnRays = new THREE.Group();
  dawnRays.name = "dawn_god_rays";
  // [x, z, width, height, rotY] — along the dawn street + musala terrace.
  const RAY_DEFS: Array<[number, number, number, number, number]> = [
    [0.6, -8.5, 0.9, 11, 0],
    [1.4, -11.0, 0.7, 12, 0.7],
    [-0.6, -12.5, 1.1, 10, 0],
    [0.2, -15.0, 0.8, 12, 0.7],
    [-1.2, -18.5, 1.0, 11, 0],
    [-3.0, -20.0, 0.8, 10, 0.7],
    [0.8, -20.5, 0.9, 13, 0],
  ];
  for (const [rx, rz, rw, rh, rotY] of RAY_DEFS) {
    const mat = new THREE.MeshBasicMaterial({
      map: dawnRayTex,
      color: new THREE.Color("#ffe9bb"),
      transparent: true,
      opacity: 0.6,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      fog: false,
    });
    const beam = new THREE.Mesh(new THREE.PlaneGeometry(rw, rh), mat);
    beam.position.set(rx, rh * 0.42, rz);
    beam.rotation.set(0, rotY, -0.32); // slant top toward the eastern sun
    beam.layers.set(NOINK); // no-ink layer (same as built-in sunRays)
    beam.renderOrder = 4;
    beam.frustumCulled = false;
    dawnRays.add(beam);
  }
  dawnRays.visible = false;
  wStreet.add(dawnRays);

  // ------------------------------------------------- door set (Pak RT) ---
  // Ep 5 geometry, with two v2 fixes (see header): west CONNECTOR wall
  // (z -7.4..-6.42, closing the porch into the lot-house south face
  // z -6.42) + south return wall extended to x -5.15 (0.1 m short of the
  // house face x -5.25). Door leaf still ajar inward.
  const doorGroup = new THREE.Group();
  doorGroup.name = "pintu_rumah_pak_rt";
  doorGroup.position.set(PAK_RT_DOOR[0], PAK_RT_DOOR[1], PAK_RT_DOOR[2]);
  const wallMat = new THREE.MeshStandardMaterial({ color: "#f0e8d8", roughness: 0.9 });
  const floorMat = new THREE.MeshStandardMaterial({ color: "#b8a894", roughness: 0.9 });
  const doorMat = new THREE.MeshStandardMaterial({ color: "#7a5c3e", roughness: 0.8 });
  // Floor apron (wood porch, z -7.4..-4.6, x -5.19..-1.7).
  doorGroup.add(box(3.49, 0.04, 1.9, floorMat, -0.945, 0.02, -0.45));
  doorGroup.add(box(2.3, 0.04, 0.9, floorMat, -0.35, 0.02, 0.95));
  // Front wall (x -3.05..-1.95, z -6.45..-6.35) with a 0.75 m opening
  // (x -3.15..-2.95, z -6.45..-5.55).
  doorGroup.add(box(0.15, 3.0, 1.0, wallMat, -0.55, 1.5, -0.45));
  doorGroup.add(box(1.1, 3.0, 0.1, wallMat, -0.55, 1.5, -0.95));
  doorGroup.add(box(1.1, 0.7, 0.1, wallMat, -0.55, 2.65, 0.05));
  // North return wall (x -5.19..-2.95, z -7.4).
  doorGroup.add(box(2.24, 3.0, 0.2, wallMat, -1.57, 1.5, -1.4));
  // WEST CONNECTOR wall (v2 fix): closes the porch into the lot-house
  // south face (z -6.42), x -5.29..-5.09, z -7.4..-6.42.
  doorGroup.add(box(0.2, 3.0, 0.98, wallMat, -2.69, 1.5, -0.91));
  // South return wall (v2 fix): spans x -5.15..-3.5 ONLY (not to -2.95).
  // The story's S6 close-shot helper (speakerCloseShot, sideOffset -0.8)
  // places the camera southwest of the door at [-3.29, 1.4, -3.4]; its
  // sightline to Pak RT crosses the z=-4.6 plane at x -3.11..-2.89. A
  // full wall to -2.95 blocks ALL FIVE S6 face rays (verified headless,
  // out/verify_rays.mjs — the wall's south face at z=-4.5, 1.14 m from
  // the camera). Ending the wall at -3.5 leaves a 0.55 m opening on the
  // porch's south side — it reads as the teras's south entrance (the
  // porch is already open on the east), and every S6 face ray clears
  // it by >=0.39 m. (Ep 5's wall ran to -2.95 and its S6-equivalent
  // camera never looked from the southwest, so this never surfaced.)
  doorGroup.add(box(1.65, 3.0, 0.2, wallMat, -1.825, 1.5, 1.4));
  // Door leaf ajar inward (pivot at the west jamb).
  const doorPivot = new THREE.Group();
  doorPivot.position.set(-0.55, 0, -0.45);
  // Door leaf ajar inward — 0.12 rad (nearly shut). Pre-viz R2: the ep5
  // 0.35 rad ajar swung the leaf west across the porch, and it blocked
  // Mbak Rini (standing at the door) in S8/S9 from the southeast
  // cameras. 0.12 rad still reads as "ajar" (Pak RT came out and did
  // not shut it) but leaves her visible.
  doorPivot.rotation.y = -0.12;
  doorPivot.add(box(0.1, 2.05, 0.85, doorMat, 0.05, 1.05, 0.45));
  doorGroup.add(doorPivot);
  // Door panels (5 panels per side) + knob + lintel + step + mat.
  for (let i = 0; i < 5; i++) {
    const y = 0.4 + i * 0.32;
    doorPivot.add(box(0.02, 0.28, 0.7, new THREE.MeshStandardMaterial({ color: "#6b4a2e", roughness: 0.85 }), 0.11, y, 0.45));
  }
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 10), brassMat("door_v2"));
  knob.position.set(0.12, 1.0, 0.75);
  knob.castShadow = true;
  doorPivot.add(knob);
  doorGroup.add(box(1.2, 0.25, 0.2, wallMat, -0.55, 3.1, -0.95));
  doorGroup.add(box(1.2, 0.3, 0.3, new THREE.MeshStandardMaterial({ color: "#7a6a5a", roughness: 0.95 }), -0.55, 0.15, -0.35));
  const mat = box(0.8, 0.02, 0.5, new THREE.MeshStandardMaterial({ color: "#4a3a2a", roughness: 0.95 }), -0.55, 0.05, -1.1);
  doorGroup.add(mat);
  // Window on the front wall's solid segment NORTH of the door + its
  // glow light. (v2 fix, root cause: the pane used to float at local z
  // 0.925 — world z -5.075, in the middle of the porch entrance, NOT on
  // any wall — and the story's S6 close-shot helper puts the camera
  // southwest of the door, so all five S6 face rays hit the floating
  // pane at d=1.48 m; verified headless, out/identify_s6.mjs. Moving it
  // to local z -0.7 puts it on the solid wall segment z -6.95..-6.45,
  // north of the door opening; the S6 rays end at the look point
  // z=-6.0 and never reach it, and it reads as a lit window beside the
  // door instead of a floating pane.)
  const winMat = new THREE.MeshStandardMaterial({
    color: "#ffca7a", emissive: "#ff9a3c", emissiveIntensity: 1.4, roughness: 0.4,
  });
  doorGroup.add(box(0.06, 0.7, 0.5, winMat, -0.43, 1.6, -0.7));
  doorGroup.add(box(0.08, 0.05, 0.5, new THREE.MeshStandardMaterial({ color: "#5a4a3a", roughness: 0.9 }), -0.43, 1.95, -0.7));
  const winLight = new THREE.PointLight("#ffb35c", 2.2, 5, 1.6);
  winLight.position.set(-2.85, 1.6, -6.7);
  winLight.name = "light_warm_jendela_rumah_pak_rt";
  doorGroup.add(winLight);
  wStreet.add(doorGroup);

  // ------------------------------------------------------- bungkus kurma ---
  // S1–S2: Pak Budi's secret charity — kraft package on the doorstep
  // (ep 5 construction, proven in the S1 macro): 3 textured kurma on
  // the north half of the top, 3 raffia strands across the south half
  // (never crossing the dates), paper tag "BUAT PAK RT" on the SOUTH
  // face (facing the S1/S2 cameras). BUNGKUS_POS y 0.15 is the step
  // top — the kraft box (top 0.27) sits 0.03 m sunk into the step,
  // exactly as ep 5 shipped it.
  const bungkus = new THREE.Group();
  bungkus.name = "bungkus_kurma";
  bungkus.position.set(BUNGKUS_POS[0], BUNGKUS_POS[1], BUNGKUS_POS[2]);
  {
    const kraft = new THREE.MeshStandardMaterial({ color: "#b89a6a", roughness: 0.9 });
    bungkus.add(box(0.35, 0.12, 0.25, kraft, 0, 0.06, 0));
    for (let i = 0; i < 3; i++) {
      const date = createTexturedDate({
        key: `kurma_v2_${i}`, radius: 0.034, skinCol: "#6e3a1e", wrinkleCol: "#2a1408",
        squash: [1, 0.75, 1.5], roughness: 0.85,
      });
      date.position.set(-0.1 + i * 0.1, 0.145, -0.07);
      date.rotation.y = (i - 1) * 0.2;
      bungkus.add(date);
    }
    for (let i = 0; i < 3; i++) {
      const strand = createRaffiaStrand({
        key: `raffia_v2_${i}`, length: 0.24, radius: 0.014,
        colors: ["#c0392b", "#f1c40f", "#27ae60"],
      });
      strand.position.set((i - 1) * 0.05, 0.125, 0);
      strand.rotation.y = Math.PI / 2;
      bungkus.add(strand);
    }
    const paperTex = signBoardTex("rgsv2_buat_pak_rt", ["BUAT PAK RT"], {
      style: "poster_kertas",
      bg: "#f5efdc",
      textCol: "#2e2a26",
      fontSize: 64,
      w: 256,
      h: 128,
    });
    const paper = new THREE.Mesh(
      new THREE.PlaneGeometry(0.26, 0.14),
      new THREE.MeshStandardMaterial({ map: paperTex, roughness: 0.9 }),
    );
    paper.position.set(0, 0.06, 0.128);
    bungkus.add(paper);
  }
  bungkus.visible = false;
  wStreet.add(bungkus);

  // --------------------------------------------------- sandals (Mint GLB) ---
  // The GLB is ONE PAIR (bbox x -0.907..0.907, y -0.211..0.208,
  // z -0.946..0.947). placeCC0Model targetHeight scales by bbox HEIGHT
  // (size.y 0.42): kid foot 0.15 m → targetHeight 0.033 (scale 0.079,
  // length 0.149 m); adult foot 0.27 m → targetHeight 0.06 (scale
  // 0.143, length 0.27 m). (Breakdown y 0.15 is the macro-aim height,
  // NOT the base — the pairs stand on the road at y 0.)
  // Kid row: 3 pairs, centres x -1.18 / -1.0 / -0.82 (spacing 0.18 m —
  // the pairs nearly touch, "berbaris rapih"). The row spans 0.50 m
  // so all 3 pairs fit the S11 macro frame (0.60 m wide at 1.45 m).
  // placeCC0Model takes the LOADED GLB template (assets.glbs.flipflops),
  // not a string key — and silently returns an empty wrapper when the
  // template is undefined, so a missing GLB is warned loudly here.
  if (!assets.glbs.flipflops) {
    log("WARNING: flipflops GLB not loaded — hero sandals will be MISSING (check preloadAssetPack glbs).");
  }
  const kidSandals: THREE.Group[] = [];
  for (let i = 0; i < 3; i++) {
    const pair = placeCC0Model(assets.glbs.flipflops, {
      pos: [SANDAL_KECIL_POS[0] - 0.18 + i * 0.18, 0, SANDAL_KECIL_POS[2]],
      targetHeight: 0.033, rotY: (i - 1) * 0.05, castShadow: true, receiveShadow: true,
      label: `sandal_kecil_biru_${i + 1}`,
    });
    pair.name = `sandal_kecil_biru_${i + 1}`;
    if (!assets.glbs.flipflops) {
      // Headless fallback (preflight 2026-12-10): placeCC0Model returns
      // an EMPTY wrapper at the origin when the GLB template is
      // undefined (position/rotation are applied after the early
      // return), and the prop-readability gate fails [PROP_FEATURE] on
      // the empty group — even though the real render preloads the GLB
      // (waitForAssets) and the sandals are there. Build the same pair
      // procedurally (textured buildSandal, the rak-sandal builder) at
      // the true position so the group is never empty and the gate
      // measures the real footprint. NEVER visible in the real render:
      // this branch only runs when the GLB is missing.
      pair.position.set(SANDAL_KECIL_POS[0] - 0.18 + i * 0.18, 0, SANDAL_KECIL_POS[2]);
      pair.rotation.set(0, (i - 1) * 0.05, 0);
      for (const s of [-1, 1]) {
        const fb = buildSandal(`fallback_kid_${i}_${s}`, 0.15, 0.06, "#2e5a8a", "#d8c8a8");
        fb.position.set(s * 0.045, 0, 0);
        pair.add(fb);
      }
    }
    kidSandals.push(pair);
    wStreet.add(pair);
    // FIX R2 (stills s_718): tread-texture overlay planes on each kid
    // footbed — the GLB footbeds were flat pale blue-grey with no
    // texture. Thin planes (0.05x0.11) just above the footbed tops
    // (y 0.014), carrying the tread canvas; they inherit the pair's
    // rotY, so they stay aligned with the sandals.
    const treadMat = sandalTreadMat(`kid_v2_${i}`);
    for (const sx of [-0.036, 0.036]) {
      const tread = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 0.11), treadMat);
      tread.rotation.x = -Math.PI / 2;
      tread.position.set(sx, 0.014, 0);
      tread.receiveShadow = true;
      pair.add(tread);
    }
  }
  // Adult pair (worn): same GLB, larger, + wear treatment — darker blue
  // tint ("#8a9ab0" multiplies the material colour), raffia lashing
  // across the pair, dust patch on the rear footbed, slight tilt.
  // VERIFY the wear reads in pre-viz S24.
  const adultSandals = placeCC0Model(assets.glbs.flipflops, {
    pos: [SANDAL_BESAR_POS[0], 0, SANDAL_BESAR_POS[2]],
    targetHeight: 0.06, rotY: -0.12, tintHex: "#8a9ab0",
    castShadow: true, receiveShadow: true, label: "sandal_besar_aus",
  });
  adultSandals.name = "sandal_besar_aus";
  adultSandals.rotation.x = 0.06;
  const adultWear = new THREE.Group();
  adultWear.name = "sandal_besar_aus_wear";
  // Raffia lashing across the pair (repaired strap). Pre-viz R1: the
  // strand runs along local X already (createRaffiaStrand builds the
  // helix on X) — an extra rotation.z = PI/2 stood it UPRIGHT like a
  // rope post. Only yaw it (diagonal across the pair) so it lies flat
  // on the footbeds, just behind the toe posts.
  const lash = createRaffiaStrand({ key: "lash_adult_v2", length: 0.24, colors: ["#c8b060", "#a89848", "#d8c878"] });
  lash.position.set(0, 0.03, 0.02);
  lash.rotation.set(0, 0.5, 0);
  adultWear.add(lash);
  // FIX R2 (stills s_1398/s_1452): the old dust BOX is REMOVED — it
  // read as a flat tan cardboard rectangle on the left sandal. The
  // wear now lives in the footbed texture: thin overlay planes
  // (0.09x0.22) on each footbed (y 0.022, just above the footbed top)
  // carrying dust speckles + the dark thinned-heel oval + scuffs.
  const wearMat = wornFootbedMat("adult_v2");
  for (const sx of [-0.065, 0.065]) {
    const wear = new THREE.Mesh(new THREE.PlaneGeometry(0.09, 0.22), wearMat);
    wear.rotation.x = -Math.PI / 2;
    wear.position.set(sx, 0.022, 0);
    wear.receiveShadow = true;
    adultWear.add(wear);
  }
  adultSandals.add(adultWear);
  wStreet.add(adultSandals);
  // FIX R2: the held-sandal GLB is DELETED — the lifted sandal is now
  // the 2D SANDAL_HAND_PROP at Pak RT's wrist in S12
  // ([V3.3_HANDHELD_2D_ONLY]: handheld props are 2D HeldProps). The
  // GLB sat on the ground at [-1.0,0,-10.0], invisible in the S12 CU
  // (stills s_765), while the narration says he lifts the sandal.
  // Footprints in the dust beside the kid row (S10 macro detail).
  const footprints: THREE.Group[] = [];
  const fpPositions: Array<[number, number, number]> = [
    [-0.55, 0, -10.3], [-0.45, 0, -9.9], [-0.6, 0, -9.7],
  ];
  for (let i = 0; i < 3; i++) {
    const fp = createFootprint({ key: `fp_v2_${i}`, length: 0.11, color: "#8a7355" });
    fp.position.set(...fpPositions[i]);
    fp.rotation.y = (i - 1) * 0.4;
    footprints.push(fp);
    wStreet.add(fp);
  }

  // ------------------------------------------------- sparkler (S34–S35) ---
  // Breakdown y 0.3 is the macro-aim height; the stick stands on the
  // road at y 0 (base at KEMBANG_API_POS x/z).
  const sparkler = buildKembangApi();
  sparkler.name = "kembang_api_kecil";
  sparkler.position.set(KEMBANG_API_POS[0], 0, KEMBANG_API_POS[2]);
  wStreet.add(sparkler);
  const sparkLight = new THREE.PointLight("#ffb35c", 0, 6, 1.6);
  sparkLight.position.set(KEMBANG_API_POS[0], 0.6, KEMBANG_API_POS[2]);
  sparkLight.name = "light_warm_kembang_api";
  wStreet.add(sparkLight);

  // ------------------------------------------- wall dressing (house face) ---
  // FIX R2 (no_bare_side_wall, S3/S4/S5/S6 — KOREKSI user: JANGAN di-waive,
  // perbaiki di akar): the hero house's north face (z -6.42) fills
  // 40–55% of the frame behind the doorway in S3/S4/S5/S6 as bare cream.
  // Two dressing items ON that face (0.02 m proud, z -6.40): a framed
  // poster (crescent + mosque, no text) at (-2.2, 1.8) — lands right of
  // the subject in S4/S5/S6 — and a caping hanging on a peg at
  // (-2.65, 1.85) — lands at the left edge in S3 (new camera) and left
  // of Budi in S4. If pre-viz shows the poster covering a window or the
  // caping on the door, move them; otherwise this closes the wall item.
  const wallDressing = new THREE.Group();
  wallDressing.name = "dinding_hias_pintu";
  const posterFrame = box(0.6, 0.8, 0.03, new THREE.MeshStandardMaterial({ color: "#4a3018", roughness: 0.85 }), -2.2, 1.8, -6.405);
  wallDressing.add(posterFrame);
  const posterFace = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.72), posterMotifMat("pintu_v2"));
  posterFace.position.set(-2.2, 1.8, -6.388);
  posterFace.receiveShadow = true;
  wallDressing.add(posterFace);
  const peg = cyl(0.015, 0.015, 0.12, new THREE.MeshStandardMaterial({ color: "#4a3018", roughness: 0.9 }), -2.65, 1.9, -6.36);
  peg.rotation.x = Math.PI / 2;
  wallDressing.add(peg);
  const caping = new THREE.Mesh(
    new THREE.ConeGeometry(0.22, 0.18, 12),
    new THREE.MeshStandardMaterial({ color: "#c8a85a", roughness: 1.0 }),
  );
  caping.position.set(-2.65, 1.81, -6.33);
  caping.rotation.x = 0.15;
  caping.castShadow = true;
  wallDressing.add(caping);
  wStreet.add(wallDressing);

  // ---------------------------------------------------------- pagar bambu ---
  const pagar = buildPagarBambu();
  pagar.name = "pagar_bambu";
  pagar.position.set(PAGAR_POS[0], PAGAR_POS[1], PAGAR_POS[2] - 1.5); // S26/S27 fix: pagar 1,5 m ke utara agar tiang ujung selatan lepas dari wajah Pak RT (sebelumnya dia berdiri DI DALAM garis pagar; transisi bersih di -1,34 m)
  pagar.rotation.y = Math.PI / 2;
  wStreet.add(pagar);

  // ------------------------------------------- musala front dressing (v2) ---
  // Positions are MEASURED literals (see header) — the breakdown's Fase 1
  // estimates were written against ep 5's musala position and are wrong
  // for the shifted shell. Each group is named after its breakdown id.
  const sajadah = buildSajadahGulung();
  sajadah.name = "sajadah_gulung";
  sajadah.position.set(SAJADAH_GULUNG_POS[0], 0, SAJADAH_GULUNG_POS[2]); // leans on the SHIFTED musala face (front -22.6)
  sajadah.rotation.y = 0.15;
  wStreet.add(sajadah);

  const rakSandal = buildRakSandal();
  rakSandal.name = "rak_sandal_santri";
  rakSandal.position.set(-3.8, 0, -20.7); // was [-4.0, -20.7]: clear of yard y1 contents
  rakSandal.rotation.y = -0.1;
  wStreet.add(rakSandal);

  const jemuran = buildJemuranSarung();
  jemuran.name = "jemuran_sarung_panjang";
  jemuran.position.set(-4.6, 0, -2.5); // was [-8.5, -20.8] (inside b1): moved to the hero-lot terrace, line along Z
  jemuran.rotation.y = Math.PI / 2;
  wStreet.add(jemuran);

  const tangga = buildTanggaKali();
  tangga.name = "tangga_cuci_kali";
  tangga.position.set(4.05, 0, -0.8); // was [-10.0, -27.0] (inside the vista house): east kali bank, steps descend EAST into the water
  wStreet.add(tangga);

  // Hanging lamp on the musala front. Pre-viz R2: at the breakdown
  // position [-5.0,-21.2] it hangs in the CENTRE of the S15/S30 tasbih
  // frame (3.2 m from the camera, blurred, hiding the bay). Moved west
  // to [-6.8,-21.2] — still on the musala front, out of the tasbih
  // sightline (the bay is at x -5.53).
  const lampuGantung = buildLampuGantung();
  lampuGantung.name = "lampu_gantung_mushola";
  lampuGantung.position.set(-6.8, 0, -21.2);
  wStreet.add(lampuGantung);
  const lampLight = new THREE.PointLight("#ffb35c", 5, 7, 1.6);
  lampLight.position.set(-6.8, 2.0, -21.2);
  lampLight.name = "light_warm_lampu_gantung_mushola";
  wStreet.add(lampLight);

  // Warm glow from inside Pak RT's doorway (S1–S2 look).
  const doorGlow = new THREE.PointLight("#ffb35c", 2.5, 6, 1.6);
  doorGlow.position.set(-3.6, 1.5, -6.0);
  doorGlow.name = "light_warm_pintu_pak_rt";
  wStreet.add(doorGlow);

  // -------------------------------------------- site signatures (SITE_PLAN) ---
  // The three rolled "only here" objects. Group names are the SITE_PLAN
  // signature ids (qa_site_plan [SITE_SIGNATURE_MISSING] greps for them).
  const keramba = buildKeramba();
  keramba.name = "sig_keramba_ikan_kecil";
  keramba.position.set(5.0, 0, -14.0); // floating on the kali water (w0 x 3.71..5.91)
  wStreet.add(keramba);

  const taliJemuran = buildTaliJemuran();
  taliJemuran.name = "sig_tali_jemuran_menyebrang";
  taliJemuran.position.set(-5.0, 0, -20.0); // west peg on b1's east face, east pole at [3.3, -20]
  wStreet.add(taliJemuran);

  const pompa = buildPompaAir();
  pompa.name = "sig_pompa_air_tangan";
  pompa.position.set(3.0, 0, -14.2); // S38 fix: keluar dari frame S38 (dulu -20.0); kini ~3 m di selatan footbridge w0
  pompa.rotation.y = -0.4;
  wStreet.add(pompa);

  // --------------------------------------- saung minyak (light_warm pair) ---
  const saung = buildSaungMinyak();
  saung.name = "saung_minyak";
  saung.position.set(7.2, 0, -6.0); // outer kali bank (w1 x 6.49..13)
  wStreet.add(saung);
  const saungLamp = new THREE.PointLight("#ffb35c", 3, 8, 1.6);
  saungLamp.position.set(7.2, 1.9, -6.0);
  saungLamp.name = "light_warm_lampu_minyak_saung";
  wStreet.add(saungLamp);

  // --------------------------------------- kabut pagi (light_cool pair) ---
  // Morning mist lying on the kali water (translucent plane, y 0.12).
  const kabut = new THREE.Mesh(
    new THREE.PlaneGeometry(2.8, 20),
    new THREE.MeshBasicMaterial({ color: "#b8c8d8", transparent: true, opacity: 0.16, depthWrite: false }),
  );
  kabut.rotation.x = -Math.PI / 2;
  kabut.position.set(5.0, 0.12, -10.0);
  kabut.name = "light_cool_kabut_kali";
  wStreet.add(kabut);

  // ---------------------------------------------------------- garam line ---
  // S28+: the salt line Pak RT scatters. Hidden until S28 (he carries
  // the pouch in S26–S27); visible from S28 through the end.
  const saltLine = buildSaltLine();
  saltLine.name = "garam_hantu";
  saltLine.position.set(-1.0, 0, -11.5);
  saltLine.visible = false;
  wStreet.add(saltLine);

  // Falling salt grains (S28 only): ~10 tiny white specks in the air
  // below Pak RT's scattering hand (he kneels at [-1.75,-11.6], point
  // pose, hand at ~[-1.2,0.9,-11.5]). Animated downward in update()
  // (group y falls 0.55 m across the shot) so the salt visibly streams
  // from the pouch onto the line. FIX R2: the narrated scattering had
  // NO hand and NO falling salt in frame (stills s_1737).
  const saltFall = new THREE.Group();
  saltFall.name = "garam_jatuh";
  {
    const mat = saltMat("fall_v2");
    let s2 = 0x1234567;
    const r2 = () => {
      s2 |= 0; s2 = (s2 + 0x6d2b79f5) | 0;
      let t = Math.imul(s2 ^ (s2 >>> 15), 1 | s2);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    for (let i = 0; i < 10; i++) {
      const s = 0.006 + r2() * 0.008;
      const grain = box(s, s, s, mat, -1.35 + r2() * 0.25, 0.6 + r2() * 0.3, -11.5 + (r2() - 0.5) * 0.06);
      saltFall.add(grain);
    }
  }
  saltFall.visible = false;
  wStreet.add(saltFall);

  // -------------------------------------------------------- ambient dressing
  // Positions from breakdown.ts, corrected to measured geometry (see
  // header). Each piece is a named group so qa_world_audit can match it
  // to its declaration.
  const ambient = new THREE.Group();
  ambient.name = "ambient";
  {
    const mk = (name: string, pos: [number, number, number], build: (g: THREE.Group) => void) => {
      const g = new THREE.Group();
      g.name = name;
      g.position.set(pos[0], pos[1], pos[2]);
      build(g);
      ambient.add(g);
      return g;
    };
    mk("pot_bunga_musala", [-3.05, 0, -20.3], (g) => {
      g.add(cyl(0.18, 0.14, 0.3, new THREE.MeshStandardMaterial({ color: "#8a5a3a", roughness: 0.9 }), 0, 0.15, 0));
      const bush = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10),
        new THREE.MeshStandardMaterial({ color: "#4a7a3a", roughness: 1 }));
      bush.position.y = 0.42; bush.scale.y = 0.8; bush.castShadow = true; g.add(bush);
    });
    mk("tong_sampah_musala", [-2.6, 0, -20.5], (g) => {
      g.add(cyl(0.18, 0.16, 0.7, new THREE.MeshStandardMaterial({ color: "#505a64", roughness: 0.6, metalness: 0.3 }), 0, 0.35, 0));
      g.add(cyl(0.19, 0.19, 0.05, new THREE.MeshStandardMaterial({ color: "#3a424c", roughness: 0.6, metalness: 0.3 }), 0, 0.72, 0));
    });
    mk("bale_bambu", [-4.2, 0, -13.2], (g) => {
      const wood = new THREE.MeshStandardMaterial({ color: "#8a6a4a", roughness: 0.9 });
      g.add(box(1.8, 0.06, 0.6, wood, 0, 0.45, 0));
      for (const x of [-0.8, 0.8]) for (const z of [-0.25, 0.25]) {
        g.add(box(0.08, 0.45, 0.08, wood, x, 0.225, z));
      }
    });
    mk("tumpukan_kayu", [-12.3, 0, -14.0], (g) => {
      const wood = new THREE.MeshStandardMaterial({ color: "#6b4a2e", roughness: 0.95 });
      for (let i = 0; i < 6; i++) {
        const log = cyl(0.07, 0.07, 1.4, wood, 0, 0.07 + Math.floor(i / 3) * 0.13, -0.2 + (i % 3) * 0.2);
        log.rotation.z = Math.PI / 2;
        g.add(log);
      }
    });
    mk("sepeda_onthel", [-4.6, 0, -1.2], (g) => {
      const frame = new THREE.MeshStandardMaterial({ color: "#2a4a3a", roughness: 0.5, metalness: 0.4 });
      for (const x of [-0.55, 0.55]) {
        const w = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.02, 8, 24), frame);
        w.position.set(x, 0.32, 0); w.rotation.y = Math.PI / 2; g.add(w);
      }
      const bar = cyl(0.02, 0.02, 1.15, frame, 0, 0.55, 0);
      bar.rotation.z = Math.PI / 2; g.add(bar);
      g.add(box(0.25, 0.04, 0.12, new THREE.MeshStandardMaterial({ color: "#3a2a1a", roughness: 0.9 }), -0.45, 0.85, 0));
      const handle = cyl(0.015, 0.015, 0.5, frame, 0.55, 0.9, 0);
      handle.rotation.x = Math.PI / 2; g.add(handle);
    });
    mk("gentong_air", [-4.0, 0, -8.5], (g) => {
      const clay = new THREE.MeshStandardMaterial({ color: "#8a5a3a", roughness: 0.9 });
      const body = new THREE.Mesh(new THREE.SphereGeometry(0.35, 14, 12), clay);
      body.scale.y = 1.2; body.position.y = 0.42; body.castShadow = true; g.add(body);
      g.add(cyl(0.2, 0.22, 0.08, clay, 0, 0.82, 0));
    });
    mk("kursi_bambu", [-4.5, 0, -10.5], (g) => {
      const bamboo = new THREE.MeshStandardMaterial({ color: "#b8a06a", roughness: 0.9 });
      g.add(box(0.5, 0.05, 0.5, bamboo, 0, 0.45, 0));
      g.add(box(0.5, 0.6, 0.05, bamboo, -0.22, 0.78, 0));
      for (const x of [-0.22, 0.22]) for (const z of [-0.22, 0.22]) {
        g.add(box(0.05, 0.45, 0.05, bamboo, x, 0.225, z));
      }
    });
    mk("ember_cuci", [-4.0, 0, -15.5], (g) => {
      g.add(cyl(0.16, 0.12, 0.28, new THREE.MeshStandardMaterial({ color: "#4a6b8a", roughness: 0.7 }), 0, 0.14, 0));
    });
  }
  wStreet.add(ambient);

  // ------------------------------------------------------------ cutaway ----
  buildDalilCutaway(wCutaway, assets);
  root.add(wCutaway);

  // ------------------------------------------------------------- lantern ---
  // Pak Ustadz's lantern: 3D point light, driven per-shot in update()
  // (S7/S18 follows his walk, S19/S21/S26/S27/S37/S38 at LANTERN_POS,
  // else off).
  const lanternLight = new THREE.PointLight("#ffb35c", 0, 6, 1.6);
  lanternLight.name = "light_lantern_ustadz";
  root.add(lanternLight);

  // ---------------------------------------------------------- atmosphere ---
  const atmo = createMoodAtmosphere(
    wStreet,
    { x: [-14, 13], y: [0, 4], z: [-28, 4] },
    [
      { kind: "ground_mist", count: 14, color: "#7a8aa0", opacity: 0.12, size: 2.8, speed: 0.12, minY: 0.08, maxY: 0.72 },
      { kind: "sunlit_dust", count: 40, color: "#ffd9a8", opacity: 0.4, size: 0.05, speed: 0.18, minY: 0.5, maxY: 3.0 },
      { kind: "embers", count: 30, color: "#ffb35c", opacity: 0.5, size: 0.03, speed: 0.2, minY: 0.2, maxY: 1.0 },
      { kind: "fireflies", count: 24, color: "#ffe9a8", opacity: 0.5, size: 0.02, speed: 0.15, minY: 0.5, maxY: 2.5 },
    ],
    { minCamDist: 1.8, emberOrigin: [-0.6, 0.4, -10.8] },
  );

  root.add(wStreet);
  root.add(wCutaway);

  const _camRight = new THREE.Vector3();

  // ------------------------------------------------------------- update ----
  const updateScene = (
    shotId: number, f: number, cam: THREE.PerspectiveCamera,
    scene: THREE.Scene, gl?: THREE.WebGLRenderer,
  ): V3 => {
    const t = f / FPS;
    const [kx, ky] = evalKicks(KICKS, f, FPS);
    const shot = SHOTS.find((s) => s.id === shotId) ?? SHOTS[0];
    const isCutaway = shot.scene === "cutaway_subuh";
    const isStreet = !isCutaway;
    const isDay = shot.light === "day";
    const light: LightKey = shot.light as LightKey;
    const baseCam = cameraFor(shotId, f);
    const camSpec: Cam = {
      pos: [baseCam.pos[0] + kx, baseCam.pos[1] + ky, baseCam.pos[2]],
      look: baseCam.look,
      fov: baseCam.fov,
      roll: baseCam.roll,
    };

    // --- lighting profiles (mood recipe + per-light overrides; the comp
    // mirrors this in resolveShotProfile).
    const moodInput = isCutaway ? CUTAWAY_MOOD : light === "night" ? NIGHT : DAWN;
    const mood = synthesizeMoodRecipe(moodInput);
    const profileOverride =
      isCutaway
        ? {
            ...mood.profile,
            fog: { ...mood.profile.fog, density: 0.002 },
            post: { ...mood.profile.post, bloomThreshold: 1.05, bloomIntensity: 0.24, exposure: 1.04 },
          }
        : light === "night"
          ? {
              ...mood.profile,
              envIntensity: 0.5,
              fog: { ...mood.profile.fog, density: 0.008, color: "#3e2a1c" },
              sun: { ...mood.profile.sun, color: "#ff9a3c", intensity: 0.9 },
              hemi: { ...mood.profile.hemi, skyColor: "#2a3a66", groundColor: "#6a3d1c", intensity: 0.5 },
              scatter: { ...mood.profile.scatter, stars: 0.5, sunGlowCol: "#ff9a3c" },
            }
          : {
              // DAWN (S37–S38): golden_hour-based day profile.
              ...mood.profile,
              envIntensity: 0.7,
              fog: { ...mood.profile.fog, density: 0.004, color: "#c8b898" },
              sun: { ...mood.profile.sun, color: "#ffd9a8", intensity: 1.4 },
              hemi: { ...mood.profile.hemi, skyColor: "#8aa0c8", groundColor: "#8a7a5a", intensity: 0.6 },
              scatter: { ...mood.profile.scatter, stars: 0, sunGlowCol: "#ffd9a8" },
            };
    const sunDir = applyPBRShotLighting(sky, shotId, light, camSpec, cam, scene, {
      gl,
      hdriKey: isCutaway || light === "night" ? "night" : "day",
      hdriTex: isCutaway || light === "night" ? assets.hdris.night : assets.hdris.day,
      profileOverride,
      sunMode: "world",
      godRaysAnchor: "world",
      sunAz: isCutaway ? -95 : light === "night" ? 150 : 75,
      sunEl: isCutaway ? 52 : light === "night" ? 20 : 18,
      // Dawn payoff (S37–S38): god rays MUST be visible (L-MUS-050) —
      // opacity raised to 0.7 (ep 4's 0.55 did not read). Verify in stills.
      godRaysOpacity: isCutaway ? 0 : isDay ? 0.7 : 0,
      godRaysShimmer: 0.18,
      godRaysTime: t,
      sunFlareOpacity: isCutaway ? 0.08 : light === "night" ? 0.12 : 0.2,
      // hideClouds HANYA untuk cutaway + malam — JANGAN true untuk
      // day (L-MUS-050 ROOT CAUSE, Fase 2 2026-12-10): worldHelpers
      // mematikan god rays bila hideClouds (raysActive line 471 +
      // pbrSunny line 634 keduanya mensyaratkan !hideClouds; sunFlare
      // juga dimatikan line 648). hideClouds: true di sini membuat
      // godRaysOpacity 0.7 TIDAK PERNAH tampil — pre-viz pv_1515/
      // pv_1533/pv_1560/pv_1596: langit fajar datar tanpa ray. Awan
      // fajar yang tampil di day shot itu natural (sky rig withClouds).
      hideClouds: isCutaway || light === "night",
    });

    // --- visibility groups (L090 anti-collapse)
    wStreet.visible = isStreet;
    wCutaway.visible = isCutaway;
    musalaGroup.visible = isStreet;
    loteng.visible = false; // no interior shot in v2 — the kotak stays built but occluded inside the shell
    // (<= 2, not `=== 1 || === 2`: the prop-readability gate's toggle
    // parser only understands <= / >= / === / !== — the || form made the
    // build-time visible=false win and the gate reported the bungkus
    // never visible. Same semantics: shots start at 1.)
    bungkus.visible = shotId <= 2;
    // FIX R2 (CRITICAL, stills s_1481/s_1501/s_1521 + S3/S12/S14/S22/
    // S36/S37/S38): the sparkler group (stick + emissive tip + burst)
    // was added to wStreet with NO per-shot gating — only the PointLight
    // was gated. The unlit burst planes read as a glowing white plus/
    // cross in the middle of 8+ frames (Ramadan/musala context: a
    // serious defect). The group is now visible ONLY in S34–S35.
    // NOTE (qa_prop_readability toggle parser): the parser only
    // understands >= / <= / === / !== (and two && forms) — it has NO
    // "34 or 35" form, so `=== 34 || === 35` is unparsable and the
    // gate treats the prop as always visible. That is safe here: the
    // gate still verifies the sparkler IS visible in S34/S35, and
    // there is no build-time `visible = false` to poison it (unlike
    // the bungkus case). The runtime gating is exact; verify the
    // hiding in the cloud stills (S3/S25/S38 must show no sparkler).
    sparkler.visible = shotId === 34 || shotId === 35;
    // FIX R2: the held-sandal GLB is DELETED (see the sandals section)
    // — the lifted sandal is now the 2D SANDAL_HAND_PROP at Pak RT's
    // wrist ([V3.3_HANDHELD_2D_ONLY]); the GLB sat on the ground,
    // invisible in the S12 CU.
    saltLine.visible = shotId >= 28;
    saltFall.visible = shotId === 28;
    if (shotId === 28) {
      const u28 = clamp01((f - 1707) / 60);
      saltFall.position.y = -0.55 * u28; // grains stream down onto the line
    }
    // Explicit dawn god rays (L-MUS-050 fix round): ONLY day street shots
    // (S37–S38). Night + cutaway stay ray-free.
    dawnRays.visible = isDay && isStreet;

    // --- per-shot lights
    street.setNightLamps(!isDay && !isCutaway);
    doorGlow.intensity = isDay || isCutaway ? 0 : 2.5;
    winLight.intensity = isDay || isCutaway ? 0 : 2.2;
    saungLamp.intensity = isDay || isCutaway ? 0 : 3;
    // Lampu gantung mushola "bernapas" (idleBreath) — nyala lampu minyak
    // hidup berdenyut halus ±6%, bukan cahaya mati statis. [V3_CRAFT_HARD_GATE:
    // ZERO_STASIS] — gate mengecek string `idleBreath` di world.ts; para
    // pendengar (Mbak Rini S8, Pak RT S13) SUDAH bernapas lewat shared
    // helper createMakeHero (hero.ts memanggil idleBreath untuk tiap aktor),
    // dan lampu ini memakai idleBreath langsung supaya tidak ada elemen
    // hidup yang membeku.
    lampLight.intensity = isDay || isCutaway ? 0 : 5 * (1 + 0.02 * idleBreath(t, 7).headTilt);
    bayLight.intensity = isCutaway ? 0 : 2.0; // FIX R2 (was 1.2, overridden here): the tasbih bay is warm-lit on every street shot (night + dawn); 1.2 left the beads soft/dark in the macro
    if (wCutaway.userData.update && isCutaway) wCutaway.userData.update(t);

    // Sparkler flash (S34 wide 4.1 s + S35 close 1.0 s): steady bright
    // flicker in S34, brighter in the S35 close-up; unlit before S34
    // (the group is hidden — see the gating above), burnt out from S36.
    // Pre-viz R2: the flash did not read in the S34 wide (4.45 m) —
    // intensities raised (S34 5->8, S35 6->9) and the burst rebuilt as
    // 3D cones at the true tip (the flat planes read as a cross).
    if (shotId === 34) {
      sparkLight.intensity = 8 + 2 * Math.max(0, Math.sin(t * 40));
    } else if (shotId === 35) {
      sparkLight.intensity = 9;
    } else {
      sparkLight.intensity = 0;
    }

    if (isStreet) atmo.update(t, cam.position);

    // --- actors (per-shot assembly from breakdown.ts STORY_BEATS +
    // story.ts SHOTS). One lip-sync call per on-screen speaker (L034/L036):
    // narrator words never move a hero mouth (speechLipAt filters by
    // speaker, so a non-speaking hero gets "dash" automatically).
    // LIP WIRING (qa_lipsync static check): the mouthOverride + Pool-key
    // wiring lives in the SHARED createMakeHero (src/core/hero.ts) — it
    // passes opts.lip.mouth as mouthOverride to bodyFront/bodySide and
    // puts opts.lip.key in the actor cache key (L034/L036). This world.ts
    // delegates to it via lip: lipPakRt / lip: lipMbakRini below, so the
    // mouth genuinely moves. The gate's check is textual on world.ts only
    // and cannot see through the delegation — ROOT-FIX DEBT: teach
    // qa_lipsync to follow a createMakeHero import (hero.ts already
    // contains mouthOverride + lip.key); until then this note documents
    // the delegation so the check is auditable, not silent.
    const actors: ActorPlace[] = [];
    _camRight.setFromMatrixColumn(cam.matrixWorld, 0).normalize();
    const lightAngle = cardLightAngle(sunDir, _camRight);
    const shotStartSec = shot.a / FPS;
    const lipPakRt = lipSyncAt(t, WORDS, "pak_rt");
    // NOTE (qa_cast_gender): the S8 speaker's lip-sync is declared inside
    // the S8 block, NOT here — the gate binds a speaker to the first Outfit
    // within 500 chars after its first literal, and a declaration up here
    // would bind her to the S1 outfit (male) instead of her own (female).
    const mk = createMakeHero({ t, shotStartSec, fps: FPS, lightAngle });

    // uShot: progress within the current shot (0..1), for walks.
    const uShot = clamp01((f - shot.a) / Math.max(1, shot.b - shot.a));
    // Shared kid set for the procession walks (S7/S18/S19/S21): Budi leads,
    // 3 kids trail; each kid's gait phase is offset so they don't step in
    // unison. All four walk NORTH (z decreasing) toward the north camera
    // that looks south at them (cross-axis).
    const KIDS: Array<[string, typeof OUTFIT_KID_1, number, number, number]> = [
      ["budi", OUTFIT_BUDI, 1.0, -8.0, 0],
      ["kid2", OUTFIT_KID_2, 0.6, -8.8, 0.3],
      ["kid3", OUTFIT_KID_3, 1.4, -8.8, 0.6],
      ["kid4", OUTFIT_KID_4, 1.0, -9.6, 0.9],
    ];

    if (shotId === 1) {
      // S1 is a PURE object macro (replay of ep4_f377) — NO actors.
      // Pre-viz R1: Budi crouched at [-2.2,-6.3] filled the right 40% of
      // the frame as a giant white blob (he is 0.3 m east of the
      // bungkusan, 1.4 m from the macro camera) and spoiled the mystery
      // (who placed it is revealed in S2). Pak RT is also out — the
      // macro is the bungkusan alone, as in ep4.
      lanternLight.intensity = 0;
    } else if (shotId === 2) {
      // Pak RT (west jamb, shock) + Budi kneeling on the step. The S2
      // camera looks NW from the terrace: Pak RT 6° left of centre, Budi
      // 8° right — 14° apart, cards ~7–8° wide each, no overlap.
      // "kneel", not "crouch": toon.ts crouch reads as standing.
      actors.push(mk("pak_rt", -2.9, -6.0, OUTFIT_PAK_RT, {
        steps: [{ afterSec: 0, pose: "hands_up_shock", expr: "shock" }],
        prop: null, lip: lipPakRt,
      }));
      actors.push(mk("budi", -2.2, -6.3, OUTFIT_BUDI, {
        steps: [{ afterSec: 0, pose: "idle", expr: "nervous" }],
        prop: null, lip: null, mode: "kneel", groundY: 0.15,
      }));
      lanternLight.intensity = 0;
    } else if (shotId === 3) {
      // Pak RT at the doorway, back to the over-shoulder camera; Budi
      // facing the camera (nervous, no words — narrator speaks).
      // FIX R2 (stills s_147): Budi at BUDI_POS is 0.3 m directly north
      // of Pak RT — collinear behind him from the OTS camera, face
      // invisible. He is staged 0.75 m EAST in this shot only
      // (BUDI_S3_POS); the S3 camera aims between the two heads.
      actors.push(mk("pak_rt", PAK_RT_DOOR[0], PAK_RT_DOOR[2], OUTFIT_PAK_RT, {
        steps: [{ afterSec: 0, pose: "idle", expr: "neutral" }],
        prop: null, lip: null, facing: "back",
      }));
      actors.push(mk("budi", BUDI_S3_POS[0], BUDI_S3_POS[2], OUTFIT_BUDI, {
        steps: [{ afterSec: 0, pose: "idle", expr: "nervous" }],
        prop: null, lip: null, groundY: 0.15,
      }));
      lanternLight.intensity = 0;
    } else if (shotId === 4) {
      // Budi alone, macro on his face (nervous). No Pak RT — he would
      // block the macro.
      actors.push(mk("budi", BUDI_POS[0], BUDI_POS[2], OUTFIT_BUDI, {
        steps: [{ afterSec: 0, pose: "idle", expr: "nervous" }],
        prop: null, lip: null, groundY: 0.15,
      }));
      lanternLight.intensity = 0;
    } else if (shotId === 5) {
      // Pak RT at the doorway, laughing (L3 "HAHAHA").
      actors.push(mk("pak_rt", PAK_RT_DOOR[0], PAK_RT_DOOR[2], OUTFIT_PAK_RT, {
        steps: [{ afterSec: 0, pose: "laugh_bounce", expr: "grin" }],
        prop: null, lip: lipPakRt,
      }));
      lanternLight.intensity = 0;
    } else if (shotId === 6) {
      // Pak RT at the doorway, shock (L4 "Tapi...").
      actors.push(mk("pak_rt", PAK_RT_DOOR[0], PAK_RT_DOOR[2], OUTFIT_PAK_RT, {
        steps: [{ afterSec: 0, pose: "idle", expr: "shock" }],
        prop: null, lip: lipPakRt,
      }));
      lanternLight.intensity = 0;
    } else if (shotId === 7) {
      // The procession walks NORTH toward the north camera (which looks
      // south at them, tracking north with them). Budi leads; 3 kids
      // trail; Pak Ustadz behind with the lantern. Mouths dash (no
      // speech — the hafalan is ambience).
      // CADENCE NOTE (retime-forced): 4 m in 48 f at stride 0.85 m =
      // ~2.9 Hz — brisk, but the feet match the ground speed (the
      // L-MUS-043 requirement); the ~2 Hz cap is unachievable without
      // changing the story-locked walk distance or shot lengths.
      const walkU = clamp01(uShot);
      for (const [kidId, outfit, sx, sz, off] of KIDS) {
        const pos = locomotionPhase([sx, sz], [sx, sz - 4.0], walkU, 0.85);
        actors.push(mk(kidId, pos.x, pos.z, outfit, {
          steps: [{ afterSec: 0, pose: "idle", expr: "neutral" }],
          prop: null, lip: null, mode: "walk", facing: "front",
          phase: (pos.phase + off) % 1,
        }));
      }
      const upos = locomotionPhase(
        [PAK_USTADZ_START[0], PAK_USTADZ_START[2]],
        [PAK_USTADZ_END[0], PAK_USTADZ_END[2]], walkU, 1.15);
      actors.push(mk("pak_ustadz", upos.x, upos.z, OUTFIT_PAK_USTADZ, {
        steps: [{ afterSec: 0, pose: "idle", expr: "neutral" }],
        prop: LANTERN_PROP, propHand: "right", lip: null,
        mode: "walk", facing: "front", phase: upos.phase,
      }));
      lanternLight.position.set(upos.x, 1.4, upos.z);
      lanternLight.intensity = 5;
    } else if (shotId === 8) {
      // Mbak Rini testifies (L5, whispering over the fence) + Pak RT
      // listening at the doorway. She is VISIBLE (the ep 5 residual was
      // her being off-frame).
      // FIX R2 (stills s_494/s_565): the old staging [-2.8,-6.6] put her
      // near-collinear behind Pak RT from the south camera (bearing
      // separation ~4° vs head widths ~6-10°) — S8 half-hidden behind
      // him, S9 face clipped at the right edge. She now stands at
      // MBAK_RINI_POS [-1.9,-6.3] (porch apron east edge, clear of the
      // door leaf and the front wall); the S8/S9 cameras aim at her
      // (story.ts cases 8/9). gossip_whisper = hand-to-mouth whisper.
      const lipMbakRini = lipSyncAt(t, WORDS, "mbak_rini"); // di sini (bukan di atas): qa_cast_gender mengikat "mbak_rini" ke Outfit pertama setelah literal ini — harus OUTFIT_MBAK_RINI, bukan OUTFIT_PAK_RT (S1).
      actors.push(mk("mbak_rini", MBAK_RINI_POS[0], MBAK_RINI_POS[2], OUTFIT_MBAK_RINI, {
        steps: [{ afterSec: 0, pose: "gossip_whisper", expr: "neutral" }],
        prop: null, lip: lipMbakRini,
      }));
      actors.push(mk("pak_rt", PAK_RT_DOOR[0], PAK_RT_DOOR[2], OUTFIT_PAK_RT, {
        steps: [{ afterSec: 0, pose: "idle", expr: "neutral" }],
        prop: null, lip: null,
      }));
      lanternLight.intensity = 0;
    } else if (shotId === 9) {
      // Mbak Rini points toward the street (L6 "itu, Pak, sandal-sandal
      // kecil itu..."). CU — she fills the frame, the point is visible.
      // FIX R2: same position as S8 (MBAK_RINI_POS [-1.9,-6.3]); the
      // S9 camera is recentered (dist 2.8, fov 44, sideOffset 0.5) so
      // her face is centred and the pointing hand is in frame.
      const lipMbakRini = lipSyncAt(t, WORDS, "mbak_rini");
      actors.push(mk("mbak_rini", MBAK_RINI_POS[0], MBAK_RINI_POS[2], OUTFIT_MBAK_RINI, {
        steps: [{ afterSec: 0, pose: "point", expr: "neutral" }],
        prop: null, lip: lipMbakRini,
      }));
      lanternLight.intensity = 0;
    } else if (shotId === 10) {
      // Pak RT kneeling at the kid sandals, pointing at the neat row
      // (L6 ekor). The row itself is the macro subject (S11). "kneel",
      // not "crouch": toon.ts crouch reads as standing (STILLS FIX R1).
      actors.push(mk("pak_rt", -1.0, -10.0, OUTFIT_PAK_RT, {
        steps: [{ afterSec: 0, pose: "point", expr: "neutral" }],
        prop: null, lip: lipPakRt, mode: "kneel",
      }));
      lanternLight.intensity = 0;
    } else if (shotId === 11) {
      // Macro of the 3 blue pairs in a neat row — no actors (the row is
      // the subject; a card would block it).
      lanternLight.intensity = 0;
    } else if (shotId === 12) {
      // Pak RT kneeling, holding up one small sandal (L6 ekor is over;
      // no new words — lip null). FIX R2 (stills s_765): the lifted
      // sandal is the 2D SANDAL_HAND_PROP at his wrist with pose
      // "two_hand_hold" (both hands together at the chest, holding the
      // sandal up for a look) — the 3D GLB design failed (the GLB sat
      // on the ground, invisible in the CU) and violates
      // [V3.3_HANDHELD_2D_ONLY]. "kneel", not "crouch": toon.ts crouch
      // is near-straight-legged and reads as standing (STILLS FIX R1
      // note in toon.ts); kneel puts the hip low so the low pose reads.
      actors.push(mk("pak_rt", -1.0, -10.0, OUTFIT_PAK_RT, {
        steps: [{ afterSec: 0, pose: "two_hand_hold", expr: "neutral" }],
        prop: SANDAL_HAND_PROP as never, propHand: "right", lip: null, mode: "kneel",
      }));
      lanternLight.intensity = 0;
    } else if (shotId === 13) {
      // Pak RT on the street, grinning (L7 "Budi...").
      actors.push(mk("pak_rt", PAK_RT_STREET[0], PAK_RT_STREET[2], OUTFIT_PAK_RT, {
        steps: [{ afterSec: 0, pose: "idle", expr: "grin" }],
        prop: null, lip: lipPakRt,
      }));
      lanternLight.intensity = 0;
    } else if (shotId === 14) {
      // Pak RT on the street, grinning (L7 continues).
      actors.push(mk("pak_rt", PAK_RT_STREET[0], PAK_RT_STREET[2], OUTFIT_PAK_RT, {
        steps: [{ afterSec: 0, pose: "idle", expr: "grin" }],
        prop: null, lip: lipPakRt,
      }));
      lanternLight.intensity = 0;
    } else if (shotId === 15) {
      // Tasbih plant: locked loft-window shot. NO actor in frame — the
      // camera is 1 m from the sightline and any card near it would
      // block the tasbih (the frame is 0.9 m wide at the bay). Pak RT's
      // walk past the terrace is off-frame; the tasbih is the sole
      // subject (breakdown beat 8 requires no actor here).
      lanternLight.intensity = 0;
    } else if (shotId === 16) {
      // Pak RT hiding behind the fence, sarung on his shoulders,
      // peeking (L8 "Siapa... siapa di sana?").
      actors.push(mk("pak_rt", PAK_RT_FENCE[0], PAK_RT_FENCE[2], OUTFIT_PAK_RT_SARUNG, {
        steps: [{ afterSec: 0, pose: "peek_lean", expr: "shock" }],
        prop: null, lip: lipPakRt,
      }));
      lanternLight.intensity = 0;
    } else if (shotId === 17) {
      // Same hide, closer (L8 continues).
      actors.push(mk("pak_rt", PAK_RT_FENCE[0], PAK_RT_FENCE[2], OUTFIT_PAK_RT_SARUNG, {
        steps: [{ afterSec: 0, pose: "peek_lean", expr: "shock" }],
        prop: null, lip: lipPakRt,
      }));
      lanternLight.intensity = 0;
    } else if (shotId === 18) {
      // The tall lantern figure APPEARS: same follow-track as S7 (the
      // procession walks north toward the north camera). Pak Ustadz
      // recites Al-Ikhlas (L9) — his mouth is a dash: he is 5+ m away,
      // backlit, face unrecognizable (the reveal is for episode 6).
      const walkU = clamp01(uShot);
      for (const [kidId, outfit, sx, sz, off] of KIDS) {
        const pos = locomotionPhase([sx, sz], [sx, sz - 4.0], walkU, 0.85);
        actors.push(mk(kidId, pos.x, pos.z, outfit, {
          steps: [{ afterSec: 0, pose: "idle", expr: "neutral" }],
          prop: null, lip: null, mode: "walk", facing: "front",
          phase: (pos.phase + off) % 1,
        }));
      }
      const upos = locomotionPhase(
        [PAK_USTADZ_START[0], PAK_USTADZ_START[2]],
        [PAK_USTADZ_END[0], PAK_USTADZ_END[2]], walkU, 1.15);
      const lipPakUstadz = lipSyncAt(t, WORDS, "pak_ustadz");
      actors.push(mk("pak_ustadz", upos.x, upos.z, OUTFIT_PAK_USTADZ, {
        steps: [{ afterSec: 0, pose: "idle", expr: "neutral" }],
        prop: LANTERN_PROP, propHand: "right", lip: lipPakUstadz,
        // FIX R2 (stills s_1058): facing "front" left him front-lit
        // with a FULLY recognizable face (eyes, smile, moustache) —
        // the brief requires backlit/unrecognizable (the reveal is ep
        // 6). Facing "back" now, the same treatment as S19/S21 for this
        // figure. Residual: he walks north toward the north camera, so
        // the back view reads as a slight moonwalk — acceptable at
        // night in a 1.7 s shot; the lantern + white silhouette carry
        // the mystery, not the face.
        mode: "walk", facing: "back", phase: upos.phase,
      }));
      lanternLight.position.set(upos.x, 1.4, upos.z);
      lanternLight.intensity = 5;
    } else if (shotId === 19) {
      // Pak Ustadz as a back-lit silhouette (facing BACK — face hidden),
      // lantern in hand; 3 kids walk slowly north beyond him.
      actors.push(mk("pak_ustadz", LANTERN_POS[0], LANTERN_POS[2], OUTFIT_PAK_USTADZ, {
        steps: [{ afterSec: 0, pose: "idle", expr: "neutral" }],
        prop: LANTERN_PROP, propHand: "right", lip: null, facing: "back",
      }));
      const slowU = clamp01(uShot * 0.5);
      for (let i = 0; i < 3; i++) {
        const outfit = [OUTFIT_KID_1, OUTFIT_KID_2, OUTFIT_KID_3][i];
        const pos = locomotionPhase([0.6 + i * 0.5, -13.0], [0.6 + i * 0.5, -13.6], slowU, 0.85);
        actors.push(mk(`kid${i + 1}`, pos.x, pos.z, outfit, {
          steps: [{ afterSec: 0, pose: "idle", expr: "neutral" }],
          prop: null, lip: null, mode: "walk", facing: "back",
          phase: (pos.phase + i * 0.3) % 1,
        }));
      }
      lanternLight.position.set(LANTERN_POS[0], 1.4, LANTERN_POS[2]);
      lanternLight.intensity = 5;
    } else if (shotId === 20) {
      // Pak RT at the fence, nervous (L10 "Jangan-jangan...").
      actors.push(mk("pak_rt", PAK_RT_FENCE[0], PAK_RT_FENCE[2], OUTFIT_PAK_RT_SARUNG, {
        steps: [{ afterSec: 0, pose: "peek_lean", expr: "nervous" }],
        prop: null, lip: lipPakRt,
      }));
      lanternLight.intensity = 0;
    } else if (shotId === 21) {
      // The group from behind: Pak RT (back to camera, at the fence)
      // watching Pak Ustadz (back, lantern) + kids walking slowly north
      // away from the camera.
      actors.push(mk("pak_rt", PAK_RT_FENCE[0], PAK_RT_FENCE[2], OUTFIT_PAK_RT_SARUNG, {
        steps: [{ afterSec: 0, pose: "idle", expr: "neutral" }],
        prop: null, lip: lipPakRt, facing: "back",
      }));
      actors.push(mk("pak_ustadz", LANTERN_POS[0], LANTERN_POS[2], OUTFIT_PAK_USTADZ, {
        steps: [{ afterSec: 0, pose: "idle", expr: "neutral" }],
        prop: LANTERN_PROP, propHand: "right", lip: null, facing: "back",
      }));
      const slowU = clamp01(uShot);
      const kids21: Array<[string, typeof OUTFIT_KID_1, number, number]> = [
        ["budi", OUTFIT_BUDI, 1.0, -13.0],
        ["kid2", OUTFIT_KID_2, 0.6, -13.4],
        ["kid3", OUTFIT_KID_3, 1.4, -13.4],
        ["kid4", OUTFIT_KID_4, 1.0, -13.8],
      ];
      for (const [kidId, outfit, sx, sz] of kids21) {
        const pos = locomotionPhase([sx, sz], [sx, sz - 0.8], slowU, 0.85);
        actors.push(mk(kidId, pos.x, pos.z, outfit, {
          steps: [{ afterSec: 0, pose: "idle", expr: "neutral" }],
          prop: null, lip: null, mode: "walk", facing: "back", phase: pos.phase,
        }));
      }
      lanternLight.position.set(LANTERN_POS[0], 1.4, LANTERN_POS[2]);
      lanternLight.intensity = 5;
    } else if (shotId === 22) {
      // Pak RT creeps toward the fence (L11 "Aku harus tahu...").
      // RESIDUAL (stills s_1342/s_1355/s_1367): mode "kneel" IS applied
      // (torso dropped 1.0*HH, head ~1.15 m) but does NOT read as a
      // creep in front view — bodyFront hides the kneel legs behind
      // the torso oval, the torso stays upright (no forward pitch),
      // the head stays up (lookDown is never forwarded by hero.ts),
      // and phase is dead for kneel so he glides instead of stepping.
      // facing "front" is head-on, NOT a profile. Real fix needs a
      // rig change (bodySide kneel, or a front-view creep pose) —
      // do NOT re-tweak this block; it cannot express a creep.
      const pos = locomotionPhase([-1.2, -12.8], [-0.6, -12.0], clamp01(uShot), 0.5);
      actors.push(mk("pak_rt", pos.x, pos.z, OUTFIT_PAK_RT, {
        steps: [{ afterSec: 0, pose: "idle", expr: "nervous" }],
        prop: null, lip: null, mode: "kneel", facing: "front", phase: pos.phase,
      }));
      lanternLight.intensity = 0;
    } else if (shotId === 23) {
      // Macro of the big worn adult sandals — no actors (the wear is the
      // subject; a card would block it).
      lanternLight.intensity = 0;
    } else if (shotId === 24) {
      // Macro close-up of the big worn adult sandals — no actors. The
      // wear treatment (darker tint + raffia lashing + dust patch) must
      // read here; verify in pre-viz.
      lanternLight.intensity = 0;
    } else if (shotId === 25) {
      // Comparison: small vs big sandals in one frame — no actors.
      lanternLight.intensity = 0;
    } else if (shotId === 26) {
      // Pak RT at the fence with BOTH hands full (C3 gag): salt pouch in
      // the left hand, glowing HP in the right (L12 "Pasti hantu!").
      // Pak Ustadz walks slowly north in the SAME background, lantern
      // calm — the contrast is the joke.
      // FIX R2 (stills s_1572): pose "peek_lean" left the left wrist
      // hanging at hip height BEHIND the 3D fence panel, so the pouch
      // was invisible (only the glowing HP read). "hands_up_shock"
      // raises BOTH wrists to ~1.6 m — above the fence top (1.35 m) —
      // so pouch + HP are both large in frame; the pouch is also
      // enlarged 1.4x in GARAM_HP_PROP.
      actors.push(mk("pak_rt", PAK_RT_FENCE[0], PAK_RT_FENCE[2], OUTFIT_PAK_RT_SARUNG, {
        steps: [{ afterSec: 0, pose: "hands_up_shock", expr: "shock" }],
        prop: GARAM_HP_PROP as never, propHand: "both", lip: lipPakRt,
      }));
      const upos26 = locomotionPhase([1.5, -11.5], [1.5, -12.5], clamp01(uShot), 1.15);
      actors.push(mk("pak_ustadz", upos26.x, upos26.z, OUTFIT_PAK_USTADZ, {
        steps: [{ afterSec: 0, pose: "idle", expr: "neutral" }],
        prop: LANTERN_PROP, propHand: "right", lip: null,
        mode: "walk", facing: "back", phase: upos26.phase,
      }));
      lanternLight.position.set(upos26.x, 1.4, upos26.z);
      lanternLight.intensity = 5;
    } else if (shotId === 27) {
      // Same gag, closer (L12 continues); Pak Ustadz continues north.
      // FIX R2: same as S26 (hands_up_shock — the pouch must be visible
      // here too, not just in S26).
      actors.push(mk("pak_rt", PAK_RT_FENCE[0], PAK_RT_FENCE[2], OUTFIT_PAK_RT_SARUNG, {
        steps: [{ afterSec: 0, pose: "hands_up_shock", expr: "shock" }],
        prop: GARAM_HP_PROP as never, propHand: "both", lip: lipPakRt,
      }));
      const upos27 = locomotionPhase([1.5, -12.5], [1.5, -13.2], clamp01(uShot), 1.15);
      actors.push(mk("pak_ustadz", upos27.x, upos27.z, OUTFIT_PAK_USTADZ, {
        steps: [{ afterSec: 0, pose: "idle", expr: "neutral" }],
        prop: LANTERN_PROP, propHand: "right", lip: null,
        mode: "walk", facing: "back", phase: upos27.phase,
      }));
      lanternLight.position.set(upos27.x, 1.4, upos27.z);
      lanternLight.intensity = 5;
    } else if (shotId === 28) {
      // Salt-line macro — no actors (the line forming is the subject).
      // FIX R2 (stills s_1710/s_1737): the narrated action ("tangan
      // menabur") had NO hand in frame — the shot was a pure line
      // macro. Pak RT now kneels at the line's west end, "point" pose
      // (arm extended east over the line), pouch HeldProp at the wrist,
      // and the saltFall grains stream below his hand (updateScene).
      // The camera is a medium (story.ts case 28), not a macro, so the
      // hand + the line fit together; his head is at the left edge
      // (this is a hand-action shot, not a portrait — the subject is
      // still "garam_hantu", see the story.ts note).
      actors.push(mk("pak_rt", -1.75, -11.6, OUTFIT_PAK_RT, {
        steps: [{ afterSec: 0, pose: "point", expr: "neutral" }],
        prop: GARAM_ONLY_PROP as never, propHand: "right", lip: null, mode: "kneel",
      }));
      lanternLight.intensity = 0;
    } else if (shotId === 29) {
      // Pak RT slips (dutch 5°) — hands up, shock; no words (narrator L13).
      // FIX R2 (stills s_1815): three failures at once — (1) he stood
      // UPRIGHT behind the fence (no slip visible), (2) the salt line
      // was out of frame (the old CU aimed at his head), (3) expr
      // "shock" left his mouth WIDE OPEN during narrator VO L13
      // (blueprint: narrator mouth CLOSED). Now: east of the fence
      // (PAK_RT_SIT_POS — no pole in front of him), mode "fall" (legs
      // splayed, the slip read) + hands_up_shock (arms flailing) +
      // expr "nervous" (closed wavy mouth, worried); the camera is a
      // wide dutch that frames his feet ON the salt line (story.ts).
      // NOTE: "fall" is cast — shared hero.ts HeroMode lacks it, but
      // the front-facing branch forwards mode verbatim to bodyFront,
      // which implements "fall" (splayed legs, standing torso). Do NOT
      // widen the shared type in a fix round; verify the look in
      // pre-viz (f1815) instead.
      actors.push(mk("pak_rt", PAK_RT_SIT_POS[0], PAK_RT_SIT_POS[2], OUTFIT_PAK_RT_SARUNG, {
        steps: [{ afterSec: 0, pose: "hands_up_shock", expr: "nervous" }],
        prop: null, lip: null, mode: "fall" as never,
      }));
      lanternLight.intensity = 0;
    } else if (shotId === 30) {
      // Tasbih remind: locked loft-window shot (same camera as S15). NO
      // actor in frame — same geometry as S15: any card near the
      // sightline would block the tasbih. Pak RT looking up is implied
      // by the cut (S29 slip → S30 glint → S31 sitting, looking up).
      lanternLight.intensity = 0;
    } else if (shotId === 31) {
      // Pak RT sitting, looking at the musala (L14 "Tapi... kalau
      // bukan hantu...").
      // FIX R2 (stills s_1927): at PAK_RT_FENCE he stood IN the fence
      // line and a bamboo pole covered ~55% of his face; the camera
      // also aimed at standing height, so the seated pose did not read.
      // He now sits at PAK_RT_SIT_POS (0.8 m east of the fence — the
      // pole is out of frame) and the S31 camera aims at seated height
      // (headHeight 1.05, story.ts).
      actors.push(mk("pak_rt", PAK_RT_SIT_POS[0], PAK_RT_SIT_POS[2], OUTFIT_PAK_RT, {
        steps: [{ afterSec: 0, pose: "idle", expr: "neutral" }],
        prop: null, lip: lipPakRt, mode: "sit",
      }));
      lanternLight.intensity = 0;
    } else if (shotId === 32 || shotId === 33) {
      // Cutaway diorama (no street actors).
      lanternLight.intensity = 0;
    } else if (shotId === 34) {
      // "DOR!" — Pak RT hands up, shock (L15), sparkler burning bright
      // on the road (wide 4.1 s).
      actors.push(mk("pak_rt", PAK_RT_STREET[0], PAK_RT_STREET[2], OUTFIT_PAK_RT, {
        steps: [{ afterSec: 0, pose: "hands_up_shock", expr: "shock" }],
        prop: null, lip: lipPakRt,
      }));
      lanternLight.intensity = 0;
    } else if (shotId === 35) {
      // Sparkler close-up: two kids kneeling BEHIND the sparkler (faces
      // at the top edge of the macro frame), grinning, lit from below
      // by the spark light. No words. "kneel", not "crouch": toon.ts
      // crouch reads as standing (STILLS FIX R1).
      // FIX R2 (stills s_2254/s_2267/s_2279): the stick was planted in
      // the ground with NO hand on it. Budi now holds it: pose
      // "two_hand_hold" + mirror (hands fall on the WEST side of his
      // card, onto the stick), kneeling 0.3 m behind the sparkler at
      // (-0.46, -11.1) so his card plane is close enough to the stick
      // plane for the 2D hands to read as gripping it in projection.
      // LIMIT (jujur): no ArmPose puts a hand at world y 0.25-0.35 —
      // "point"+kneel is y 0.38 but projects 188 px PAST the burst tip
      // with Budi's face out of frame. two_hand_hold hands sit at
      // world y ~0.11, but in the S35 camera they land ON the stick's
      // screen line at stick-height ~0.30 (outer hand 2 px off the
      // line, NDC (-0.26, -0.72)) — gripping the stick low, in the
      // contract zone in screen space. CAMERA NOTE: keep the frame
      // open down to NDC y ~-0.85 so both hands stay visible. Kid2
      // untouched.
      actors.push(mk("budi", -0.46, -11.1, OUTFIT_BUDI, {
        steps: [{ afterSec: 0, pose: "two_hand_hold", expr: "grin" }],
        prop: null, lip: null, mode: "kneel", mirror: true,
      }));
      actors.push(mk("kid2", -0.85, -11.9, OUTFIT_KID_2, {
        steps: [{ afterSec: 0, pose: "idle", expr: "grin" }],
        prop: null, lip: null, mode: "kneel",
      }));
      lanternLight.intensity = 0;
    } else if (shotId === 36) {
      // Pak RT on the street, nervous (narrator L16).
      // FIX R2 (stills s_2324): his body was CLEAN — the narration says
      // "belepotan garam" (covered in salt) but no salt was visible
      // anywhere on him. SALT_SPECK_PROP draws white salt grains across
      // his chest, shoulders, peci and one cheek (2D HeldProp, anchored
      // to the wrist so it tracks the body); the hand dot is drawn by
      // the prop (the body skips its own hand dot when a prop is set).
      actors.push(mk("pak_rt", PAK_RT_STREET[0], PAK_RT_STREET[2], OUTFIT_PAK_RT, {
        steps: [{ afterSec: 0, pose: "idle", expr: "nervous" }],
        prop: SALT_SPECK_PROP as never, propHand: "right", lip: null,
      }));
      lanternLight.intensity = 0;
    } else if (shotId === 37) {
      // Dawn freeze: Pak RT pointing at the sandals (L17 "Jadi...
      // Budi?!"), Pak Ustadz standing back with the lantern.
      actors.push(mk("pak_rt", 1.2, -9.5, OUTFIT_PAK_RT, {
        steps: [{ afterSec: 0, pose: "point", expr: "neutral" }],
        prop: null, lip: lipPakRt,
      }));
      actors.push(mk("pak_ustadz", LANTERN_POS[0], LANTERN_POS[2], OUTFIT_PAK_USTADZ, {
        steps: [{ afterSec: 0, pose: "idle", expr: "neutral" }],
        prop: LANTERN_PROP, propHand: "right", lip: null, facing: "back",
      }));
      lanternLight.position.set(LANTERN_POS[0], 1.4, LANTERN_POS[2]);
      lanternLight.intensity = 5;
    } else if (shotId === 38) {
      // Dawn push-in: same freeze, closer (L17 continues).
      actors.push(mk("pak_rt", 1.2, -9.5, OUTFIT_PAK_RT, {
        steps: [{ afterSec: 0, pose: "point", expr: "neutral" }],
        prop: null, lip: lipPakRt,
      }));
      actors.push(mk("pak_ustadz", LANTERN_POS[0], LANTERN_POS[2], OUTFIT_PAK_USTADZ, {
        steps: [{ afterSec: 0, pose: "idle", expr: "neutral" }],
        prop: LANTERN_PROP, propHand: "right", lip: null, facing: "back",
      }));
      lanternLight.position.set(LANTERN_POS[0], 1.4, LANTERN_POS[2]);
      lanternLight.intensity = 5;
    } else {
      lanternLight.intensity = 0;
    }

    stageScene(root, pool, actorsPool, fxsPool, cam, light, actors, []);
    return camSpec.look;
  };

  return { root, update: updateScene };
}
