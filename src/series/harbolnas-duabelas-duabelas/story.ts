// Story timeline, 24 dynamic Camera Grammar v3.3 shots, rack-focus DoF
// stops & impact kicks for "Harbolnas Duabelas-Duabelas"
// (harbolnas-duabelas-duabelas, 69.75 s @ 30fps = 2092f).
//
// TIMING — REAL (RETIMED this pass): `voice/words.json` is the REAL
// ElevenLabs timing (voice agent, commit f11ea03 — 176 words, last word
// ends 69.7505 s, voice.wav 69.7505 s, mix.wav 69.75 s, −14.29 LUFS).
// The frame table below (shot boundaries, kicks, DoF stops) is re-locked
// word-by-word to the real timings — TOTAL 2092f = 69.75 s @ 30fps.
// Every shot starts on the first word of its phrase and ends on the next
// shot's first word, so inter-beat pauses ride on the outgoing shot's tail
// (jamu-air-gula retime precedent, commit 149b674); boundaries are
// round(word_start_s × 30).
// One split moved vs the BLUEPRINT's pre-voice estimate: S13/S14 — the
// final line 7 lost the repeated "atap" ("...ngukur atap. Atap balai
// desa, diukur!" → "...ngukur atap balai desa. Diukur!"), so S14 now
// starts at "atap" (f1059, 35.31 s) and carries the BLUEPRINT's exact S14
// phrase "atap balai desa. Diukur!"; S13 ends on the hinge verb "ngukur"
// (f1002–f1059). The naive split before "Diukur!" would have made S14 a
// 14-frame flash — never shipped that way.
//
// Scene taxonomy (preflight fix, retime pass): `scene` encodes the
// BLUEPRINT's own 3 locations — `confessional` (talking-head bench),
// `pasar_malam` (reenactment / B-roll on the street), `cutaway_*`
// (diorama + S5 macro HP insert) — so the episode's mockumentary shape
// (confessionals interleaved with reenactments) is visible to the gates.
// The build had labelled every street shot `pasar_malam`, so
// qa_story_variety measured 1 location / 2 cutaway blocks against the
// format's 2–4 / 3–6 windows (pre-existing failure, verified on HEAD
// before this retime). L090's "ONE exterior location" is about world
// geometry (one street build, no collapse), not shot taxonomy: the bench
// and the street are different stagings of the same lot. Dissolves
// follow Rule B on the new boundaries: 12f on a scene change, 8f where
// the scene stays (S2/S11/S22/S23).
//
// Rule B (L040): every shot declares `transition` — `dissolve` (12f) on a
// location change, `dissolve` (8f) on a same-location subject change
// (L104: > 8f same-location warns [TRANSITION_SAME_SCENE_GHOST]), `cut`
// ONLY on the same subject with a shot-size and/or angle change, paired
// with camera movement inside the incoming shot.
// Blue moonlight night (light "night" + blue-moon profile override in
// world.ts): luminous blue moon, NOT grey fog; warm artificial lights
// (warung lamp, string lights, blue HP screens) as the warm/cool pair.
// 2D-welded handheld phone only (HeldProp kind "phone", never a 3D
// socket), zero green-white signboards.
// Deviations from BLUEPRINT (flagged for the coordinator):
//  - S12: BLUEPRINT says `overShoulderShot` — violates D7 (no over-shoulder
//    anywhere). Replaced with a west driftCam: Pak RT in his new blue batik
//    against the east house row (the "rumah kusam").
//  - S7 "sujud syukur": no sujud/bow pose exists in toon.ts (ArmPose has no
//    bow); staged as `mode: "kneel"` + `hands_up_shock` + closed-mouth
//    `smile_closed` (world.ts).
//  - S14 "di atap balai desa": Pak RT stands on the WARUNG roof eave
//    (feet y 2.78, head 4.26); Dutch camera from the south at y ~4.3.
//  - S19 combines edu shots E3 (crane sweep) + E4 (mirror + wide) into one
//    parallax pull-back, because `craneSweepShot` cannot end looking at the
//    mirror (mirror falls outside the frame at the sweep end); E1+E2 are
//    combined in S17 via parallax dolly-in.
//  - S21 "kardus di pangkuan": the giant box cannot sit in his lap — a
//    small open box on the bench beside him is the visual (world.ts).
import {
  Cam,
  DofStop,
  FPS,
  Kick,
  ShotSpec,
  clamp01,
  crashZoomShot,
  driftCam,
  dutchReactionShot,
  fullCam,
  lowRevealShot,
  macroInsertShot,
  parallaxRevealShot,
  shotAt,
  speakerCloseShot,
} from "../../core/camera";
import { WordTiming } from "../../core/Subtitles";
import {
  BANG_JALI_BASE,
  BU_RATNA_BASE,
  CUTAWAY_MIRROR,
  KURIR_BASE,
  PAK_RT_BAJU_BARU,
  PAK_RT_BASE,
  PAK_RT_LEMARI,
  PAK_RT_ROOF,
  PAK_RT_SUJUD,
} from "./breakdown";

import rawWords from "./voice/words.json";

export const TOTAL = 2092; // 69.75s @ 30fps (REAL voice timing — voice.wav 69.7505s, mix.wav 69.75s)
export const TOTAL_FRAMES = TOTAL;
export const WORDS = rawWords as WordTiming[];

// Shot id -> structural beat id (10 beats, 24 shots).
export const SHOT_BEATS: Record<number, number> = {
  1: 1, 2: 2, 3: 2, 4: 2, 5: 2, 6: 3, 7: 3, 8: 4, 9: 4, 10: 4,
  11: 5, 12: 5, 13: 6, 14: 6, 15: 7, 16: 7, 17: 8, 18: 8, 19: 8,
  20: 9, 21: 9, 22: 10, 23: 10, 24: 10,
};

/** Cutaway chamber centre (breakdown CUTAWAY_CORE = [0, 1.35, 140]). */
export const CUTAWAY_Z = 140;

export const SHOTS: ShotSpec[] = [
  { id: 1, a: 0, b: 139, light: "night", scene: "confessional", subject: "pak_rt" },
  { id: 2, a: 139, b: 246, light: "night", scene: "confessional", subject: "bu_ratna", transition: "dissolve", dissolveFrames: 8 },
  { id: 3, a: 246, b: 294, light: "night", scene: "pasar_malam", subject: "crowd_warung", transition: "dissolve", dissolveFrames: 12 },
  { id: 4, a: 294, b: 409, light: "night", scene: "confessional", subject: "pak_rt", transition: "dissolve", dissolveFrames: 12 },
  { id: 5, a: 409, b: 446, light: "night", scene: "cutaway_macro", subject: "hp_layar", transition: "dissolve", dissolveFrames: 12 },
  { id: 6, a: 446, b: 541, light: "night", scene: "confessional", subject: "bang_jali", transition: "dissolve", dissolveFrames: 12 },
  { id: 7, a: 541, b: 573, light: "night", scene: "pasar_malam", subject: "pak_rt", transition: "dissolve", dissolveFrames: 12 },
  { id: 8, a: 573, b: 688, light: "night", scene: "confessional", subject: "pak_rt", transition: "dissolve", dissolveFrames: 12 },
  { id: 9, a: 688, b: 740, light: "night", scene: "pasar_malam", subject: "hp_baru_lama", transition: "dissolve", dissolveFrames: 12 },
  { id: 10, a: 740, b: 885, light: "night", scene: "confessional", subject: "bu_ratna", transition: "dissolve", dissolveFrames: 12 },
  { id: 11, a: 885, b: 972, light: "night", scene: "confessional", subject: "pak_rt", transition: "dissolve", dissolveFrames: 8 },
  { id: 12, a: 972, b: 1002, light: "night", scene: "pasar_malam", subject: "baju_baru", transition: "dissolve", dissolveFrames: 12 },
  { id: 13, a: 1002, b: 1059, light: "night", scene: "confessional", subject: "bang_jali", transition: "dissolve", dissolveFrames: 12 },
  { id: 14, a: 1059, b: 1101, light: "night", scene: "pasar_malam", subject: "pak_rt", transition: "dissolve", dissolveFrames: 12 },
  { id: 15, a: 1101, b: 1179, light: "night", scene: "confessional", subject: "pak_rt", transition: "dissolve", dissolveFrames: 12 },
  { id: 16, a: 1179, b: 1233, light: "night", scene: "pasar_malam", subject: "warung_renovasi", transition: "dissolve", dissolveFrames: 12 },
  { id: 17, a: 1233, b: 1401, light: "night", scene: "cutaway_diderot", subject: "rig_diderot", transition: "dissolve", dissolveFrames: 12 },
  { id: 18, a: 1401, b: 1458, light: "night", scene: "confessional", subject: "bu_ratna", transition: "dissolve", dissolveFrames: 12 },
  { id: 19, a: 1458, b: 1641, light: "night", scene: "cutaway_diderot", subject: "rig_diderot", transition: "dissolve", dissolveFrames: 12 },
  { id: 20, a: 1641, b: 1722, light: "night", scene: "pasar_malam", subject: "kurir", transition: "dissolve", dissolveFrames: 12 },
  { id: 21, a: 1722, b: 1816, light: "night", scene: "confessional", subject: "pak_rt", transition: "dissolve", dissolveFrames: 12 },
  { id: 22, a: 1816, b: 1907, light: "night", scene: "confessional", subject: "bang_jali", transition: "dissolve", dissolveFrames: 8 },
  { id: 23, a: 1907, b: 2006, light: "night", scene: "confessional", subject: "pak_rt", transition: "dissolve", dissolveFrames: 8 },
  { id: 24, a: 2006, b: TOTAL, light: "night", scene: "confessional", subject: "pak_rt", transition: "cut" },
];

export const KICKS: Kick[] = [
  { t: 0.5, amp: 0.04, dur: 6 }, // Hook punch: "Jam dua belas malam..." — lands on "malam," @ 0.524s (S1 cold open)
  { t: 22.94, amp: 0.05, dur: 7 }, // Crash zoom: HP baru vs HP lama — "Padahal" @ 22.939s (S9 @ f688)
  { t: 54.7, amp: 0.045, dur: 7 }, // Low-reveal whip: kurir masuk — "Kurir" @ 54.702s (S20 @ f1641)
  { t: 62.88, amp: 0.05, dur: 7 }, // Callback punch: "Pink!" @ 62.884s (S22 @ f1816)
];

export const DOF_STOPS: DofStop[] = [
  { f: 0, cInf: 14.0, focus: () => [PAK_RT_BASE[0], 1.45, PAK_RT_BASE[2]] },
  { f: 139, cInf: 14.0, focus: () => [BU_RATNA_BASE[0], 1.45, BU_RATNA_BASE[2]] },
  { f: 246, cInf: 11.0, focus: () => [-1.8, 1.3, -14.5] },
  { f: 294, cInf: 14.5, focus: () => [PAK_RT_BASE[0], 1.45, PAK_RT_BASE[2]] },
  { f: 409, cInf: 10.5, focus: () => [4.95, 1.45, -14.6] },
  { f: 446, cInf: 14.0, focus: () => [BANG_JALI_BASE[0], 1.45, BANG_JALI_BASE[2]] },
  { f: 541, cInf: 12.5, focus: () => [PAK_RT_SUJUD[0], 1.2, PAK_RT_SUJUD[2]] },
  { f: 573, cInf: 14.0, focus: () => [PAK_RT_BASE[0], 1.45, PAK_RT_BASE[2]] },
  { f: 688, cInf: 10.5, focus: () => [4.02, 0.95, -14.2] },
  { f: 740, cInf: 14.0, focus: () => [BU_RATNA_BASE[0], 1.45, BU_RATNA_BASE[2]] },
  { f: 885, cInf: 14.0, focus: () => [PAK_RT_BASE[0], 1.45, PAK_RT_BASE[2]] },
  { f: 972, cInf: 12.5, focus: () => [PAK_RT_BAJU_BARU[0], 1.4, PAK_RT_BAJU_BARU[2]] },
  { f: 1002, cInf: 14.0, focus: () => [BANG_JALI_BASE[0], 1.45, BANG_JALI_BASE[2]] },
  { f: 1059, cInf: 12.0, focus: () => [PAK_RT_ROOF[0], 4.26, PAK_RT_ROOF[2]] },
  { f: 1101, cInf: 14.0, focus: () => [PAK_RT_BASE[0], 1.45, PAK_RT_BASE[2]] },
  { f: 1179, cInf: 11.0, focus: () => [4.6, 1.5, -14.0] },
  { f: 1233, cInf: 10.5, focus: () => [-1.1, 1.5, CUTAWAY_Z] },
  { f: 1401, cInf: 14.0, focus: () => [BU_RATNA_BASE[0], 1.45, BU_RATNA_BASE[2]] },
  { f: 1458, cInf: 11.0, focus: () => [-0.2, 1.5, CUTAWAY_Z] }, // STILLS FIX R1: S19 subject recentered
  { f: 1641, cInf: 11.0, focus: () => [KURIR_BASE[0], 0.9, KURIR_BASE[2]] },
  { f: 1722, cInf: 13.0, focus: () => [PAK_RT_BASE[0], 1.45, PAK_RT_BASE[2]] },
  { f: 1816, cInf: 14.0, focus: () => [BANG_JALI_BASE[0], 1.45, BANG_JALI_BASE[2]] },
  { f: 1907, cInf: 12.0, focus: () => [PAK_RT_LEMARI[0], 1.35, PAK_RT_LEMARI[2]] },
  { f: 2006, cInf: 11.0, focus: () => [PAK_RT_LEMARI[0], 1.45, PAK_RT_LEMARI[2]] },
];

export function cameraFor(shotId: number, f: number): Cam {
  const s = SHOTS.find((x) => x.id === shotId) ?? SHOTS[0];
  const u = clamp01((f - s.a) / Math.max(1, s.b - s.a));
  const t = f / FPS;

  switch (shotId) {
    case 1:
      // S1 hook confessional: Pak RT, face lit by blue phone glow, fov 36.
      return speakerCloseShot({ speakerBase: PAK_RT_BASE, sideOffset: -0.6, dist: 2.6, fov: 36, progress: u, push: 0.2, t });
    case 2:
      // S2 Bu Ratna confessional: warung penuh, yang beli kopi nol.
      return speakerCloseShot({ speakerBase: BU_RATNA_BASE, sideOffset: -0.6, dist: 2.8, fov: 38, progress: u, t });
    case 3:
      // S3 B-roll crowd: camera on the road's west side sliding north,
      // looking WEST at the crowd on the shoulder — kali + moon behind
      // them, string lights crossing overhead.
      return parallaxRevealShot({
        subject: [-1.8, 1.3, -14.5],
        startPos: [-0.8, 1.7, -11.5],
        endPos: [-0.8, 1.7, -14.0],
        progress: u,
        fov: 52,
        t,
      });
    case 4:
      // S4 Pak RT confessional medium (other shoulder, looser).
      return speakerCloseShot({ speakerBase: PAK_RT_BASE, sideOffset: 0.6, dist: 3.4, fov: 44, progress: u, push: 0.2, t });
    case 5:
      // S5 macro HP screen on the counter: "TINGGAL 1%" — screen glow
      // carries it (no finger mesh exists); slow push. Target y 1.45 (not
      // 1.25): the gate casts face rays at look.y - 0.12 (mouth) and - 0.22
      // (chin) — at 1.25 the chin sat INSIDE the counter slab; at 1.45
      // mouth/chin land on the phone screen itself. Offset y 0.45 lifts
      // the +0.7m edge ray over the kerupuk jar (top 1.44).
      return driftCam(
        fullCam(macroInsertShot({ target: [4.95, 1.45, -14.6], offset: [-1.3, 0.45, 1.5], fov: 34 })),
        u,
        { push: 0.02, fovDelta: -0.5 },
      );
    case 6:
      // S6 Bang Jali confessional, half-whisper.
      return speakerCloseShot({ speakerBase: BANG_JALI_BASE, sideOffset: -0.6, dist: 2.6, fov: 36, progress: u, t });
    case 7:
      // S7 reenactment sujud syukur: Pak RT kneeling mid-road, camera from
      // the north-west looking SOUTH — the cross-axis sample (look.z - pos.z
      // > 0.5). World stages him kneeling + hands_up_shock.
      return driftCam(
        fullCam({ pos: [-1.8, 1.9, -13.5], look: [PAK_RT_SUJUD[0], 1.2, PAK_RT_SUJUD[2]], fov: 54 }),
        u,
        { push: 0.1, fovDelta: -1.0 },
      );
    case 8:
      // S8 Pak RT confessional: HP mendadak tua.
      return speakerCloseShot({ speakerBase: PAK_RT_BASE, sideOffset: -0.6, dist: 2.8, fov: 38, progress: u, t });
    case 9:
      // S9 crash-zoom: HP baru (bright) vs HP lama (dull) on the bench.
      // Target y 0.95 (not 0.75): the gate's mouth/chin face rays sit at
      // look.y - 0.12 / - 0.22 — at 0.75 they hit the small open box on
      // the bench (top 0.76) and the bench slab; at 0.95 they clear it.
      // The phones sit ~10 deg below centre at the end of the zoom.
      return crashZoomShot({
        target: [4.02, 0.95, -14.2],
        fromPos: [3.0, 2.0, -11.6],
        fromFov: 54,
        toFov: 34,
        pullFraction: 0.2,
        progress: u,
        snapEndU: 0.22,
        rollDeg: 3.8,
        t,
      });
    case 10:
      // S10 Bu Ratna confessional: mata sudah pindah standar.
      return speakerCloseShot({ speakerBase: BU_RATNA_BASE, sideOffset: 0.6, dist: 2.6, fov: 36, progress: u, t });
    case 11:
      // S11 Pak RT confessional: baju baru, rumah kusam.
      return speakerCloseShot({ speakerBase: PAK_RT_BASE, sideOffset: 0.6, dist: 3.0, fov: 40, progress: u, t });
    case 12:
      // S12 reenactment baju baru: camera from the WEST looking due EAST
      // (cross-axis sample) — Pak RT in bright blue batik at (1.6,-15.5),
      // warung + east house row ("rumah kusam") behind him.
      return driftCam(
        fullCam({ pos: [-1.8, 1.6, -15.5], look: [PAK_RT_BAJU_BARU[0], 1.4, PAK_RT_BAJU_BARU[2]], fov: 44 }),
        u,
        { push: 0.12, fovDelta: -1.0 },
      );
    case 13:
      // S13 Bang Jali confessional: jam tiga pagi.
      return speakerCloseShot({ speakerBase: BANG_JALI_BASE, sideOffset: 0.6, dist: 2.8, fov: 38, progress: u, t });
    case 14:
      // S14 Dutch atap: Pak RT on the warung roof eave (head y 4.26),
      // camera from the south at y ~4.3 — string lights (y <= 3.8) clear
      // the sightline by ~0.47 m.
      return dutchReactionShot({
        subjectHead: [PAK_RT_ROOF[0], 4.26, PAK_RT_ROOF[2]],
        sideOffset: 0.65,
        dist: 3.2,
        heightOffset: 0.04,
        fov: 42,
        rollDeg: 5.0,
        t,
      });
    case 15:
      // S15 Pak RT confessional: renovasi pakai voucher.
      return speakerCloseShot({ speakerBase: PAK_RT_BASE, sideOffset: -0.6, dist: 3.0, fov: 40, progress: u, t });
    case 16:
      // S16 parallax renovasi: lateral slide on the road's east side,
      // warung + voucher banner + paint buckets revealed. Path at z -11.0
      // (not -10.0), ending x 2.6 (not 3.2): the east house's porch post
      // at (3.37, -10.80) sliced the centre ray at the old path's end.
      return parallaxRevealShot({
        subject: [4.6, 1.5, -14.0],
        startPos: [1.0, 1.8, -11.0],
        endPos: [2.6, 1.8, -11.0],
        progress: u,
        fov: 50,
        t,
      });
    case 17:
      // S17 cutaway E1->E2: dolly-in on the Diderot rack — hero jacket
      // warm, old items still dull; first price tag flips mid-shot.
      // STILLS FIX R1 (checklist fail: title2 "SEMUA JADI KELIHATAN SALAH"
      // cut at the right frame edge at the dolly end, f1392): pull the
      // dolly end back + widen fov + drift the look right/up so the 1.9 m
      // title2 AND the hero jacket (left edge -1.85) both fit at the end.
      return parallaxRevealShot({
        subject: [-1.1, 1.5, CUTAWAY_Z],
        startPos: [-3.4, 1.9, 145.2],
        endPos: [-1.9, 1.7, 144.4],
        progress: u,
        fov: 56,
        lookDrift: [0.65, 0.4, 0],
        t,
      });
    case 18:
      // S18 Bu Ratna confessional (edu VO bridge): Diderot 1769.
      return speakerCloseShot({ speakerBase: BU_RATNA_BASE, sideOffset: 0.6, dist: 2.8, fov: 38, progress: u, t });
    case 19:
      // S19 cutaway E3->E4: pull-back ending wide on the mirror — the
      // contagion has spread, reflection dulls, titles cross-fade in.
      // STILLS FIX R1 (checklist fail: left garment cut at the left edge
      // in all 3 S19 stills, f1631): recenter the subject left, cut the
      // rightward look drift and pull the wide end back so the whole
      // rack (-1.85..+1.85) + mirror (right edge 2.23) fit at the end.
      return parallaxRevealShot({
        subject: [-0.2, 1.5, CUTAWAY_Z],
        startPos: [-3.0, 2.2, 145.0],
        endPos: [0.5, 2.0, 148.4],
        progress: u,
        fov: 50,
        lookDrift: [0.35, 0, 0],
        t,
      });
    case 20:
      // S20 low reveal kurir: camera near the ground at the kardus,
      // kurir behind it — low angle, wide fov, slight negative roll.
      return lowRevealShot({
        subject: [KURIR_BASE[0], 0.9, KURIR_BASE[2]],
        camOffset: [1.3, 0, 3.8],
        height: 0.45,
        fov: 72,
        rollDeg: -3.5,
        progress: u,
      });
    case 21:
      // S21 Pak RT confessional medium: buka kardus kecil di bangku.
      // Camera (1.6, 1.5, -12.2) -> look (3.7, 1.1, -14.3), fov 48: the
      // old camera (2.2, 1.5, -12.6) -> (3.5, 1.3, -14.2) put the small
      // box on the bench 20 deg off-axis — OUT of frame. The wider
      // two-subject framing holds Pak RT (upper left) + the box (lower
      // right) together.
      return driftCam(
        fullCam({ pos: [1.6, 1.5, -12.2], look: [3.7, 1.1, -14.3], fov: 48 }),
        u,
        { push: 0.1, fovDelta: -1.0 },
      );
    case 22:
      // S22 Bang Jali confessional from the EAST looking due WEST
      // (cross-axis sample) — camera on the lot edge, kali behind him.
      return driftCam(
        fullCam({ pos: [4.2, 1.6, -11.3], look: [BANG_JALI_BASE[0], 1.45, BANG_JALI_BASE[2]], fov: 40 }),
        u,
        { push: 0.08, fovDelta: -1.0 },
      );
    case 23:
      // S23 Pak RT + lemari: wide drift framing both — fov 52 (not 56)
      // to satisfy the speaker-framing gate (fov <= 54). Camera x 0.0
      // (not 1.2): the east house's porch post at (3.37, -10.80) sliced
      // the +0.35m face-edge ray from the old position.
      return driftCam(
        fullCam({ pos: [0.0, 1.7, -9.8], look: [5.4, 1.3, -12.1], fov: 52 }),
        u,
        { push: 0.1, fovDelta: -1.0 },
      );
    case 24:
    default:
      // S24 button push-in: same subject as S23, tighter + push — Rule B
      // `cut` (size change + camera movement). No fade at the end.
      return driftCam(
        fullCam({ pos: [2.6, 1.55, -10.9], look: [PAK_RT_LEMARI[0], 1.45, PAK_RT_LEMARI[2]], fov: 30 }),
        u,
        { push: 0.25, fovDelta: -1.0 },
      );
  }
}

/** Frame-based camera evaluation: resolves the shot, then `cameraFor`. */
export function evalCam(f: number): Cam {
  return cameraFor(shotAt(SHOTS, f).id, f);
}

export function lowHeroPreviewCam(): Cam {
  return lowRevealShot({ subject: PAK_RT_BASE, camOffset: [-1.1, 0, 2.8], height: 0.55, fov: 62 });
}

// Re-export for world.ts staging convenience.
export { CUTAWAY_MIRROR };
