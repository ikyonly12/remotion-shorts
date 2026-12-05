// Story timeline, 21 dynamic Camera Grammar v3.3 shots, rack-focus DoF stops,
// & impact kicks for "Hampir Menang" (`hampir-menang`, 62.92s @ 30fps = 1888f).
//
// TIMING: `voice/words.json` is the REAL ElevenLabs timing (voice agent,
// 165 words, last word ends 62.919 s, voice 62.92 s).
// RETIMED (this pass): the frame table below (shot boundaries, kicks, DoF
// stops) is re-locked word-by-word to the real timings — TOTAL 1888f =
// ceil(62.9189 s x 30), so the full voice + mix fit with no truncation.
// Every shot starts on the first word of its phrase and ends on the next
// shot's first word, so inter-beat pauses ride on the outgoing shot's tail.
// Two-shot beats split at a clause boundary (see SHOT_BEATS):
//   line 0 -> shots 1-4 (splits at "Tapi" / "Namanya" / "Sambil"),
//   line 1 -> 5, line 2 -> 6-7 (split at "hampir"), line 3 -> 8,
//   line 4 -> 9-10 (split at "Sekali"), line 5 -> 11,
//   line 6 -> 12-15 (splits at "hampir" / "Itu" / "Makanya"),
//   line 7 -> 16-17 (split at "karena"), line 8 -> 18-19
//   (split at "Sekampung"), line 9 -> 20-21 (split at "Itu").
//
// Rule B (L040): every shot declares `transition` — `dissolve` (12f) on a
// location/subject change, `cut` ONLY on the same subject with a shot-size
// and/or angle change, paired with camera movement inside the incoming shot.
// Same-location dissolves use 8f (L104: > 8f same-location warns
// [TRANSITION_SAME_SCENE_GHOST]); location changes use 12f.
// Golden sore sun az 18 / el 17 (L020: bright warm golden, never grey),
// god rays world-anchored (L037), 2D-welded handheld phone only
// (HeldProp kind "phone", never a 3D socket), zero green-white signboards.
import {
  Cam,
  DofStop,
  FPS,
  Kick,
  ShotSpec,
  clamp01,
  craneSweepShot,
  crashZoomShot,
  cutawayBrollShot,
  driftCam,
  fullCam,
  lowRevealShot,
  macroInsertShot,
  orbitArcShot,
  parallaxRevealShot,
  shotAt,
  speakerCloseShot,
} from "../../core/camera";
import { WordTiming } from "../../core/Subtitles";
import {
  BAGAS_BASE,
  CUTAWAY_CORE,
  CUTAWAY_GRAPH,
  NENG_SARI_BASE,
  PAK_RT_BASE,
  PAPAN_SKOR_POS,
  WARGA_RAYA_BASE,
} from "./breakdown";
import rawWords from "./voice/words.json";

export const TOTAL = 1888; // 62.92s @ 30fps (REAL voice timing — ceil(62.9189s x 30))
export const TOTAL_FRAMES = TOTAL;
export const WORDS = rawWords as WordTiming[];

// Shot id -> structural beat id (9 beats, 21 shots — the 12 narrative
// moments in SCRIPT.md are grouped: B1 = hook+setting (S1-4),
// B2 = prestasi+papan (S5-7), B4 = pinjam+teguran (S9-11),
// B6 = interlude+graph (S14-15)).
export const SHOT_BEATS: Record<number, number> = {
  1: 1, 2: 1, 3: 1, 4: 1, 5: 2, 6: 2, 7: 2, 8: 3, 9: 4, 10: 4,
  11: 4, 12: 5, 13: 5, 14: 6, 15: 6, 16: 7, 17: 7, 18: 8, 19: 8,
  20: 9, 21: 9,
};

/** Cutaway chamber centre (breakdown CUTAWAY_CORE = [-0.7, 1.62, 140]). */
export const CUTAWAY_Z = 140;

const SUN_AZ = 18; // L020: warm golden sore sun, az 18 deg, el 17 deg
const SUN_EL = 17;

export const SHOTS: ShotSpec[] = [
  { id: 1, a: 0, b: 47, light: "golden", scene: "pangkalan_ojek", subject: "shelter_warung_kopi", sunAz: SUN_AZ, sunEl: SUN_EL },
  { id: 2, a: 47, b: 128, light: "golden", scene: "pangkalan_ojek", subject: "bagas", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "dissolve", dissolveFrames: 8 },
  { id: 3, a: 128, b: 195, light: "golden", scene: "pangkalan_ojek", subject: "shelter_warung_kopi", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "dissolve", dissolveFrames: 8 },
  { id: 4, a: 195, b: 258, light: "golden", scene: "pangkalan_ojek", subject: "bagas", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "dissolve", dissolveFrames: 8 },
  { id: 5, a: 258, b: 371, light: "golden", scene: "pangkalan_ojek", subject: "bagas", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "cut" },
  { id: 6, a: 371, b: 438, light: "golden", scene: "pangkalan_ojek", subject: "papan_skor", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "dissolve", dissolveFrames: 8 },
  { id: 7, a: 438, b: 494, light: "golden", scene: "pangkalan_ojek", subject: "papan_skor", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "dissolve", dissolveFrames: 8 },
  { id: 8, a: 494, b: 587, light: "golden", scene: "pangkalan_ojek", subject: "pak_rt", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "dissolve", dissolveFrames: 8 },
  { id: 9, a: 587, b: 675, light: "golden", scene: "pangkalan_ojek", subject: "bagas", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "dissolve", dissolveFrames: 8 },
  { id: 10, a: 675, b: 741, light: "golden", scene: "pangkalan_ojek", subject: "bagas", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "cut" },
  { id: 11, a: 741, b: 933, light: "golden", scene: "pangkalan_ojek", subject: "neng_sari", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "dissolve", dissolveFrames: 8 },
  { id: 12, a: 933, b: 1079, light: "night", scene: "cutaway_otak", subject: "otak_hampir_menang", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "dissolve", dissolveFrames: 12 },
  { id: 13, a: 1079, b: 1167, light: "night", scene: "cutaway_otak", subject: "otak_label", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "dissolve", dissolveFrames: 8 },
  { id: 14, a: 1167, b: 1272, light: "golden", scene: "pangkalan_ojek", subject: "bagas", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "dissolve", dissolveFrames: 12 },
  { id: 15, a: 1272, b: 1359, light: "night", scene: "cutaway_otak", subject: "grafik_keinginan", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "dissolve", dissolveFrames: 12 },
  { id: 16, a: 1359, b: 1490, light: "golden", scene: "pangkalan_ojek", subject: "bagas", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "dissolve", dissolveFrames: 12 },
  { id: 17, a: 1490, b: 1552, light: "golden", scene: "pangkalan_ojek", subject: "bagas", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "dissolve", dissolveFrames: 8 },
  { id: 18, a: 1552, b: 1630, light: "golden", scene: "pangkalan_ojek", subject: "perayaan_tikungan", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "dissolve", dissolveFrames: 8 },
  { id: 19, a: 1630, b: 1673, light: "golden", scene: "pangkalan_ojek", subject: "warga_raya", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "dissolve", dissolveFrames: 8 },
  { id: 20, a: 1673, b: 1774, light: "golden", scene: "pangkalan_ojek", subject: "bagas", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "dissolve", dissolveFrames: 8 },
  { id: 21, a: 1774, b: TOTAL, light: "golden", scene: "pangkalan_ojek", subject: "bagas", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "cut" },
];

export const KICKS: Kick[] = [
  { t: 1.2, amp: 0.04, dur: 6 }, // Hook punch: "kalah empat puluh tujuh KALI!" (kali! @ 1.15s)
  { t: 8.6, amp: 0.05, dur: 7 }, // Crash zoom: "TUH! Hampir menang lagi!" (Tuh @ 8.60s)
  { t: 52.5, amp: 0.045, dur: 7 }, // Callback crane: "Akhirnya Bagas MENANG juga" (menang @ 52.51s)
];

export const DOF_STOPS: DofStop[] = [
  { f: 0, cInf: 11.0, focus: () => [4.6, 1.5, -4.0] },
  { f: 47, cInf: 14.5, focus: () => [BAGAS_BASE[0], 1.45, BAGAS_BASE[2]] },
  { f: 128, cInf: 10.5, focus: () => [4.6, 1.25, -4.0] },
  { f: 195, cInf: 15.0, focus: () => [BAGAS_BASE[0], 1.45, BAGAS_BASE[2]] },
  { f: 258, cInf: 14.0, focus: () => [BAGAS_BASE[0], 1.45, BAGAS_BASE[2]] },
  { f: 371, cInf: 12.5, focus: () => [2.2, 1.3, -6.2] },
  { f: 438, cInf: 15.5, focus: () => [PAPAN_SKOR_POS[0], 1.35, PAPAN_SKOR_POS[2]] },
  { f: 494, cInf: 14.5, focus: () => [PAK_RT_BASE[0], 1.45, PAK_RT_BASE[2]] },
  { f: 587, cInf: 12.5, focus: () => [5.5, 1.45, -2.3] }, // FIX R1b: was [4.75,1.45,-4.3] — S9 pair mid moved north with Neng Sari
  { f: 675, cInf: 14.0, focus: () => [BAGAS_BASE[0], 1.45, BAGAS_BASE[2]] },
  { f: 741, cInf: 14.5, focus: () => [NENG_SARI_BASE[0], 1.45, NENG_SARI_BASE[2]] },
  { f: 933, cInf: 10.5, focus: () => [-0.7, 1.6, CUTAWAY_CORE[2]] },
  { f: 1079, cInf: 12.0, focus: () => [0.3, 2.0, CUTAWAY_CORE[2]] },
  { f: 1167, cInf: 14.0, focus: () => [BAGAS_BASE[0], 1.45, BAGAS_BASE[2]] },
  { f: 1272, cInf: 10.0, focus: () => [CUTAWAY_GRAPH[0], 1.1, CUTAWAY_GRAPH[2]] },
  { f: 1359, cInf: 12.5, focus: () => [4.6, 1.4, -3.4] },
  { f: 1490, cInf: 14.0, focus: () => [BAGAS_BASE[0], 1.45, BAGAS_BASE[2]] },
  { f: 1552, cInf: 10.5, focus: () => [2.5, 1.35, -1.6] }, // FIX R1b-2: was [2.2,1.35,-1.5] — S18 celebration centre moved with the crowd arc + west camera
  { f: 1630, cInf: 14.0, focus: () => [WARGA_RAYA_BASE[0], 1.45, WARGA_RAYA_BASE[2]] },
  { f: 1673, cInf: 12.5, focus: () => [BAGAS_BASE[0], 1.3, BAGAS_BASE[2]] },
  { f: 1774, cInf: 11.0, focus: () => [BAGAS_BASE[0], 1.45, BAGAS_BASE[2]] },
];

export function cameraFor(shotId: number, f: number): Cam {
  const s = SHOTS.find((x) => x.id === shotId) ?? SHOTS[0];
  const u = clamp01((f - s.a) / Math.max(1, s.b - s.a));
  const t = f / FPS;

  switch (shotId) {
    case 1:
      // Parallax reveal: lateral slide past the bend foreground onto the
      // pangkalan shelter — Bagas on the bench with his phone, motor
      // parked, golden rays through the shelter roof gap.
      return parallaxRevealShot({
        subject: [4.6, 1.5, -4.0],
        startPos: [-1.0, 2.2, 0.5], // FIX R1b (L124 fallout): was [-1.3,2.0,3.0] — camera sat INSIDE house #9 (side-leg house, x[-6.93,0.94] z[-2.93,3.28], on the road at the bend mouth); raycast blocked at 0.61 m (s_24). New path slides NORTH of the house's solid mass (z>=1) on the road's west edge.
        endPos: [0.2, 2.0, -0.3],
        progress: u,
        fov: 54,
        t,
      });
    case 2:
      // Drift from the street front-left, eye level: Bagas on the bench at
      // golden sore, phone in hand, shelter + warung kopi behind him.
      // FIX R1b (L124 fallout): was lowReveal (cam [2.2,0.8,-1.8]) — the
      // low sightline ran straight through the shelter counter + kerupuk
      // jars (lot shifted west with the 3.5 m alley); raycast blocked at
      // 2.25 m (s_87). Eye-level drift passes over the jars (~1.5 m top).
      // FIX R1b-3: fov 38 -> 32 — the drift sits at nearly S1's end
      // distance/angle, so the S1->S2 cut read as no cut at all
      // ([SHOT_TOO_SIMILAR]: size x1.25, angle 5 deg). The tighter fov
      // pushes the size step to ~x1.5, so the cut is felt.
      return driftCam(
        fullCam({ pos: [-1.0, 1.7, 0.5], look: [4.6, 1.3, -3.4], fov: 32 }),
        u,
        { push: 0.1, fovDelta: -1.0 },
      );
    case 3:
      // Crane sweep over the pangkalan: shelter "PANGKALAN OJEK RT 05" +
      // parked motorbikes + Bagas waiting. Background is the detailed
      // shelter FRONT, never a bare side wall (L033).
      return craneSweepShot({
        focusPoint: [4.6, 1.25, -4.0],
        startPos: [1.2, 5.0, 2.8],
        endPos: [0.4, 2.6, 1.4],
        progress: u,
        fovStart: 56,
        fovEnd: 56,
        t,
      });
    case 4:
      // Speaker close-up: Bagas waiting — "Sambil nunggu penumpang, dia
      // main game di HP" — MCU, dist 2.8 (L027: head + cap fully in
      // frame at u=0 AND u=1).
      return speakerCloseShot({
        speakerBase: BAGAS_BASE,
        sideOffset: -0.6,
        dist: 2.8,
        fov: 40,
        progress: u,
        push: 0.2,
        t,
      });
    case 5:
      // Crash zoom on "TUH! Hampir menang lagi!" — toFov 36 + pull 0.2
      // (L025: the ep07 30 + 0.28 combo cropped the face).
      return crashZoomShot({
        target: [BAGAS_BASE[0], 1.45, BAGAS_BASE[2]],
        fromPos: [6.0, 1.5, -0.6],
        fromFov: 54,
        toFov: 36,
        pullFraction: 0.2,
        progress: u,
        snapEndU: 0.22,
        rollDeg: 3.8,
        t,
      });
    case 6:
      // Drift wide on the scoreboard corner: warga_skor points at the
      // "HAMPIR MENANG: 47" board while Bagas beams behind him.
      return driftCam(
        fullCam({ pos: [-0.6, 1.9, -0.2], look: [1.8, 1.3, -6.0], fov: 60 }), // FIX R1: was [1.4,1.7,-2.0]/fov 52 — warga_skor + papan both outside the frame (s_404)
        u,
        { push: 0.12, fovDelta: -1.0 },
      );
    case 7:
      // Macro on the papan_skor signpost — "HAMPIR MENANG: 47" fills the
      // frame (L024). No actors staged (L041). The sign stands at the
      // lot north edge [3.6,-6.6] facing south-west (rot -0.75) and the
      // camera sits 3.5 m away in the street so the whole 1.5 m board
      // fits at fov 44. Face reads normally, never mirrored (L060).
      return driftCam(
        fullCam(
          macroInsertShot({
            target: [PAPAN_SKOR_POS[0], 1.35, PAPAN_SKOR_POS[2]],
            offset: [-2.4, 0.12, 2.6],
            fov: 44,
          }),
        ),
        u,
        { push: 0.02, fovDelta: -0.4 },
      );
    case 8:
      // Speaker close-up: Pak RT snatches the phone — "Bagas! HP-nya
      // saya sita!" — MCU, dist 2.6, face + peci whole (L027).
      return speakerCloseShot({
        speakerBase: PAK_RT_BASE,
        sideOffset: -0.6,
        dist: 2.6,
        fov: 36,
        progress: u,
        push: 0.2,
        t,
      });
    case 9:
      // Two-shot from the WEST, eye level: Bagas pleads to Neng Sari for
      // her phone while Pak RT shakes his head behind them. NOT
      // over-shoulder (D7) — both faces fully visible.
      // FIX R1b (L124 fallout): was twoShotDialogue (camera [5.5,1.24,4.14]
      // south) — the sightline ran through house #6 (x[2.37,7.51]
      // z[-0.82,3.79], the east house south of the lot); raycast blocked at
      // 2.71 m, frame was pure wall blur (s_631). West drift stays north of
      // both houses #6 and #9 (sightline at z -2.0..-2.3).
      return driftCam(
        fullCam({ pos: [-1.5, 1.6, -2.0], look: [5.0, 1.3, -2.3], fov: 56 }),
        u,
        { push: 0.08, fovDelta: -1.0 },
      );
    case 10:
      // Speaker close-up: Bagas, phone #2 in hand — "Sekali lagi,
      // katanya, pasti menang" — same subject as S9, angle change + push
      // (cut, Rule B).
      return speakerCloseShot({
        speakerBase: BAGAS_BASE,
        sideOffset: 0.6,
        dist: 2.8,
        fov: 40,
        progress: u,
        push: 0.2,
        t,
      });
    case 11:
      // Speaker close-up: Neng Sari scolds — "Mas, HP saya jangan dipakai
      // main begituan terus!" — MCU, bob + glasses whole (L027).
      return speakerCloseShot({
        speakerBase: NENG_SARI_BASE,
        sideOffset: -0.6,
        dist: 2.6,
        fov: 36,
        progress: u,
        push: 0.2,
        t,
      });
    case 12:
      // Cutaway B-roll orbit: the HAMPIR MENANG slice of the brain rig —
      // the glowing brain, the "HAMPIR MENANG" path lighting up.
      // L043: a SLICE, not the whole rig.
      return cutawayBrollShot({
        center: [-0.7, 1.8, CUTAWAY_Z], // FIX R1: was [-0.9,1.7]/r5.0/fov 50 — HAMPIR + MENANG plaques cut mid-word at both edges (s_1006)
        radius: 5.5,
        height: 0.25,
        arcStartRad: -0.05,
        arcEndRad: 0.08,
        fov: 56,
        progress: u,
      });
    case 13:
      // Cutaway B-roll orbit: the labels slice — "STRIATUM + INSULA",
      // both paths converging on the same glowing reward centre.
      return cutawayBrollShot({
        center: [0.0, 1.9, CUTAWAY_Z], // FIX R1: was [0.3,2.0]/r6.4/fov 52 — plaques cut at both edges, subtitle over STRIATUM (s_1123)
        radius: 7.5,
        height: 0.25,
        arcStartRad: -0.05,
        arcEndRad: 0.05,
        fov: 60,
        progress: u,
      });
    case 14:
      // Street interlude (live_experiment wants 2+ interleaved cutaway
      // blocks, not one mid block): back on the pangkalan as the narration
      // lands the mechanism — "Itu pusat hadiah yang sama seperti saat
      // menang beneran" — Bagas staring at his phone, the idea sinking in.
      // Cutaway scenes are exempt from the time lock (L105), so the
      // night->golden step back out of the chamber is legal.
      return parallaxRevealShot({
        subject: [BAGAS_BASE[0], 1.45, BAGAS_BASE[2]],
        startPos: [-1.0, 1.8, 2.4],
        endPos: [0.2, 1.7, 1.6],
        progress: u,
        fov: 50,
        t,
      });
    case 15:
      // Orbit arc continues onto the graph slice: the desire bars step
      // visibly upward — "makin kalah, makin pengin main lagi" (L047).
      // Subject changes (brain -> graph), so Rule B needs a dissolve 8f.
      return orbitArcShot({
        center: [1.7, 1.1, CUTAWAY_Z], // FIX R1: graph plaque re-centered at x 1.45 in the rig re-layout

        radius: 5.5,
        height: 0.5,
        startDeg: -20,
        endDeg: 25,
        progress: u,
        fov: 50,
        lookYOffset: 0.2,
        t,
      });
    case 16:
      // Wide drift back on the pangkalan: Bagas tense at the bench, phone
      // down, his parked motor idle — the news beat lands on a still street.
      return driftCam(
        fullCam({ pos: [0.0, 1.7, -0.5], look: [3.6, 1.3, -3.2], fov: 48 }), // FIX R1b (L124 fallout): was pos [0.0,1.7,1.6] — camera sat INSIDE house #9 (solid mass z>=1); raycast blocked at 0.62 m, frame was a featureless dark blur (s_1424). Moved north of the house; Pak RT/Bagas angles re-checked (-9.7 deg / +4.6 deg, inside the 14 deg half-FOV)
        u,
        { push: 0.12, fovDelta: -1.0 },
      );
    case 17:
      // Speaker close-up: Bagas hears the JakLingko news — face tightens
      // from nervous to pained (L034/L048: eye-open expr at sample frame).
      return speakerCloseShot({
        speakerBase: BAGAS_BASE,
        sideOffset: 0.6,
        dist: 2.8,
        fov: 40,
        progress: u,
        push: 0.2,
        t,
      });
    case 18:
      // Celebration drift: the pangkalan fills with warga as Bagas jumps
      // with his phone — "Akhirnya Bagas menang juga, lima puluh ribu!"
      // FIX R1b (L124 fallout): was craneSweep (path z 2.8..5.6, south) —
      // no camera south of the bend mouth can see Bagas: the sightline must
      // thread a 1.43 m corridor between house #9 (solid mass z>=1) and
      // house #6, and the eastward angle across the 4.1 m band is too steep
      // (raycast: Bagas sightline blocked by #6 at 4.05 m, s_1591).
      // FIX R1b-2: the first drift position [0.5,2.2,0.8] sat INSIDE #9's
      // east bamboo fence (x 0.41..0.57, z 0.2..1.45, two tiers to y 5.01)
      // — raycast blocked at 0.00-0.05 m on most rays. Moved west of the
      // fence; the crowd moved east into a shallow arc facing the camera so
      // all five + Bagas fit the 60 deg frame.
      return driftCam(
        fullCam({ pos: [-1.5, 2.2, 0.5], look: [2.5, 1.35, -1.6], fov: 60 }),
        u,
        { push: 0.1, fovDelta: -1.0 },
      );
    case 19:
      // Two-shot from the WEST, eye level: the celebrating warga laugh
      // along — subject changes (celebration wide -> warga pair), so Rule B
      // needs a dissolve 8f.
      // FIX R1b-3: was camera/look z -0.75 — the pair was only 0.3 m apart
      // laterally on that axis (raya z -0.6, raya2 z -0.9), so raya hid
      // 3/5 behind raya2 ([HERO_OCCLUSION]); raya2 moved to z +0.2, so the
      // pair is now 0.8 m apart around the new z -0.2 axis (raya 0.4 m
      // south, raya2 0.4 m north), both inside the 60 deg frame.
      return driftCam(
        fullCam({ pos: [-3.5, 1.6, -0.2], look: [-0.35, 1.3, -0.2], fov: 60 }),
        u,
        { push: 0.08, fovDelta: -1.0 },
      );
    default: {
      if (shotId === 20) {
        // Moral drift: Bagas stares at his empty wallet, grin fading —
        // the papan skor "HAMPIR MENANG: 47" behind him.
        return driftCam(
          fullCam({ pos: [2.6, 1.6, -0.4], look: [4.6, 1.3, -3.4], fov: 42 }),
          u,
          { push: 0.12, fovDelta: -1.0 },
        );
      }
      // Shot 21: drift up at Bagas + the scoreboard as the sun drops
      // behind the bend — "Hampir menang itu bukan menang, otakmu ditipu."
      // FIX R1b (L124 fallout): was lowReveal (cam [1.35,0.9,-2.83]) — same
      // counter/jars block as S2 (raycast 2.87 m, s_1831). Eye-level drift
      // from the west-southwest passes over the jars; fov 38 + 32.6 deg
      // angle step vs S20 keeps the cut felt.
      return driftCam(
        fullCam({ pos: [-2.0, 1.8, -0.5], look: [4.6, 1.3, -3.4], fov: 38 }),
        u,
        { push: 0.1, fovDelta: -1.0 },
      );
    }
  }
}

/** Frame-based camera evaluation: resolves the shot, then `cameraFor`. */
export function evalCam(f: number): Cam {
  return cameraFor(shotAt(SHOTS, f).id, f);
}

export function lowHeroPreviewCam(): Cam {
  return lowRevealShot({ subject: BAGAS_BASE, camOffset: [-1.1, 0, 2.8], height: 0.55, fov: 62 });
}
