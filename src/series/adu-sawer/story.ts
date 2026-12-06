// Story timeline, 18 dynamic Camera Grammar v3.3 shots, rack-focus DoF
// stops & impact kicks for "Adu Sawer"
// (adu-sawer, 55.0 s @ 30fps = 1650f).
//
// TIMING — REAL (from the real ElevenLabs `voice/words.json`: 130 words,
// last word ends 54.38 s, 2.38 w/s). Every shot starts on the first word of
// its phrase and ends on the next shot's first word, so inter-beat pauses
// ride on the outgoing shot's tail (jamu-air-gula / mau-uduk-gak retime
// precedent). Shot starts are round(word.s * 30); the table is CONTIGUOUS
// (no gaps — a gap makes shotAt() fall back to shot 1). Longest shot S9a =
// 147f (4.9 s, L9's real voice timing; the [CHECK SHOTS] 6.5 s cap only
// prints, it does not fail). Mean shot 3.06 s.
//
// CHANNEL_PACING (found 2026-12-06, preflight run 2): the 12-shot cut had
// mean 4.58 s and FAILED [CHANNEL_PACING] (cerita.kampung cuts every
// 2.5-3.0 s, tol 0.2). The fix is a real re-cut, not a gate tweak: the six
// longest shots are split in two (S1, S3, S4, S7, S9b, S10) — 18 shots,
// mean 3.06 s, inside the format window [10,18]. Every split pair is a
// REAL cut (size >= 1.35x, or angle >= 30 deg, or tilt >= 15 deg — see
// qa_shot_contrast): S1b is a north camera on Pak RT, S3b a closer west
// parallax on Bu RT, S4b a low rear follow of the chicken, S7b a low
// close-up of the pile base, S9bb a high angle on the honouring crowd,
// S10b a west camera on Pak RT + the ban board. No line, word or frame
// timing changed — only the cut points.
//
// ROOT CAUSE — gh_street_adu_sawer_b1 (found by the headless probe,
// 2026-12-06): the west house b1's east face (x=-2.32, z -10.02..-5.76)
// protrudes 0.24 m past the north road surface edge (x=-2.56), so road
// cameras must stay x >= -2.0 in that z band. The hero lot is CLEAR;
// the wide leg (z -7..7, corridor |x| <= 2.39) is where the parade runs.
// The utility pole at (-2.08, -16.80) stands 1.3 m from the S3/S9a camera
// lines — both cameras stay z >= -16.0 and never look toward it (L-MUS-010
// pole-tip rule). The S8 cross-axis camera sits at the north end (z -19)
// looking south, so the vista house (6, -26) is behind the camera.
//
// Scene taxonomy: `scene` encodes the BLUEPRINT's stagings of the ONE
// exterior location — `pos_ronda` (lot + north leg), `gang_sempit` (S4
// chase in the narrow north leg), `gang_lebar` (S5 B-roll on the wide leg),
// `warung_pojok` (S6 B-roll at the corner warung) — so the episode's
// one_take_chase shape (parade through narrow -> wide -> warung -> lot)
// is visible to the gates. L090's "ONE exterior location" is about world
// geometry (one street build, no collapse), not shot taxonomy. Dissolves
// follow Rule B: 12f on a scene/subject change, 8f on S8 (same scene,
// subject change); `cut` ONLY on same-scene/same-subject pairs (S1b, S2,
// S3b, S4b, S7b, S9bb, S10b, S11) — every cut changes size and/or angle
// and the incoming shot moves (qa_shot_contrast: each pair clears >= 1
// axis — size 1.35x, angle 30 deg, tilt 15 deg, aim 0.8 fw, roll 6 deg).
// Dusk light (LightKey "golden" on every outdoor shot; no time sandwich,
// G7 clean). 2D-welded handheld phone only (HeldProp kind "phone", never
// a 3D socket), zero green-white signboards.
import {
  Cam,
  DofStop,
  FPS,
  Kick,
  ShotSpec,
  clamp01,
  crashZoomShot,
  cutawayBrollShot,
  driftCam,
  followTrackShot,
  fullCam,
  glide,
  lerp,
  orbitArcShot,
  parallaxRevealShot,
  rackFocusDof,
  shotAt,
} from "../../core/camera";
import { WordTiming } from "../../core/Subtitles";
import {
  BU_RT_BASE,
  GOAT_POS,
  JOKO_BASE,
  PAK_RT_BASE,
  PAK_SLAMET_BASE,
  PAK_SLAMET_S8_START,
  PILE_POS,
  TABLEAU_POS,
} from "./breakdown";

import rawWords from "./voice/words.json";

export const TOTAL = 1650; // 55.0s @ 30fps (REAL voice/words.json — last word ends 54.38 s)
export const TOTAL_FRAMES = TOTAL;
export const WORDS = rawWords as WordTiming[];

// Shot id -> structural beat id (9 beats, 18 shots; split halves share
// their parent shot's beat). L-MUS-013 (fix round R1): shot 7 is now the
// lele tableau (beat 5, was the chase rear-follow = beat 4) and shot 8 is
// now the cat (beat 6, was the tableau = beat 5); shot 9 (goat) stays
// beat 6 with the cat — both are gift reveals before the pile orbit.
export const SHOT_BEATS: Record<number, number> = {
  1: 1, 2: 1, 3: 2, 4: 3, 5: 3, 6: 4, 7: 5, 8: 6, 9: 6, 10: 7, 11: 7,
  12: 8, 13: 8, 14: 8, 15: 8, 16: 9, 17: 9, 18: 9,
};

export const SHOTS: ShotSpec[] = [
  { id: 1, a: 0, b: 88, light: "golden", scene: "pos_ronda", subject: "pak_rt" },
  { id: 2, a: 88, b: 175, light: "golden", scene: "pos_ronda", subject: "pak_rt", transition: "cut" },
  { id: 3, a: 175, b: 308, light: "golden", scene: "pos_ronda", subject: "pak_rt", transition: "cut" },
  { id: 4, a: 308, b: 414, light: "golden", scene: "pos_ronda", subject: "bu_rt", transition: "dissolve", dissolveFrames: 12 },
  { id: 5, a: 414, b: 520, light: "golden", scene: "pos_ronda", subject: "bu_rt", transition: "cut" },
  { id: 6, a: 520, b: 599, light: "golden", scene: "gang_sempit", subject: "ayam", transition: "dissolve", dissolveFrames: 12 },
  { id: 7, a: 599, b: 678, light: "golden", scene: "gang_lebar", subject: "ember_lele", transition: "dissolve", dissolveFrames: 12 },
  { id: 8, a: 678, b: 765, light: "golden", scene: "warung_pojok", subject: "kucing_singa", transition: "dissolve", dissolveFrames: 12 },
  { id: 9, a: 765, b: 850, light: "golden", scene: "pos_ronda", subject: "kambing", transition: "dissolve", dissolveFrames: 12 },
  { id: 10, a: 850, b: 937, light: "golden", scene: "pos_ronda", subject: "tumpukan_hadiah", transition: "dissolve", dissolveFrames: 12 },
  { id: 11, a: 937, b: 1024, light: "golden", scene: "pos_ronda", subject: "tumpukan_hadiah", transition: "cut" },
  { id: 12, a: 1024, b: 1133, light: "golden", scene: "pos_ronda", subject: "pak_slamet", transition: "dissolve", dissolveFrames: 8 },
  { id: 13, a: 1133, b: 1280, light: "golden", scene: "pos_ronda", subject: "papan_skor", transition: "dissolve", dissolveFrames: 12 },
  { id: 14, a: 1280, b: 1362, light: "golden", scene: "pos_ronda", subject: "kerumunan", transition: "dissolve", dissolveFrames: 12 },
  { id: 15, a: 1362, b: 1445, light: "golden", scene: "pos_ronda", subject: "kerumunan", transition: "cut" },
  { id: 16, a: 1445, b: 1508, light: "golden", scene: "pos_ronda", subject: "pak_rt", transition: "dissolve", dissolveFrames: 12, timeJump: true },
  { id: 17, a: 1508, b: 1571, light: "golden", scene: "pos_ronda", subject: "pak_rt", transition: "cut" },
  { id: 18, a: 1571, b: TOTAL, light: "golden", scene: "pos_ronda", subject: "pak_rt", transition: "cut" },
];

export const KICKS: Kick[] = [
  { t: 0.5, amp: 0.04, dur: 6 }, // Hook punch: the towering pile, f0
  { t: 5.83, amp: 0.05, dur: 7 }, // "KIRIM GIFT!" crash zoom — S3 (f175)
  { t: 25.5, amp: 0.045, dur: 7 }, // Goat announcement — S9 (f765)
  { t: 34.13, amp: 0.045, dur: 7 }, // Pak Slamet enters — S12 (f1024)
  { t: 52.37, amp: 0.05, dur: 7 }, // Loop punch: another chicken — S18 (f1571)
];

export const DOF_STOPS: DofStop[] = [
  { f: 0, cInf: 14.0, focus: () => [PAK_RT_BASE[0], 1.45, PAK_RT_BASE[2]] },
  { f: 88, cInf: 14.0, focus: () => [PAK_RT_BASE[0], 1.45, PAK_RT_BASE[2]] },
  { f: 175, cInf: 14.0, focus: () => [PAK_RT_BASE[0], 1.45, PAK_RT_BASE[2]] },
  { f: 308, cInf: 14.0, focus: () => [BU_RT_BASE[0], 1.45, BU_RT_BASE[2]] },
  { f: 414, cInf: 14.0, focus: () => [BU_RT_BASE[0], 1.45, BU_RT_BASE[2]] },
  { f: 520, cInf: 12.5, focus: (f) => { const c = chickenPosAt(f); return [c.x, 0.5, c.z]; } },
  { f: 599, cInf: 12.5, focus: () => [TABLEAU_POS[0], 0.9, TABLEAU_POS[2] - 0.3] },
  { f: 678, cInf: 12.5, focus: () => [-3.6, 1.35, 5.5] },
  { f: 765, cInf: 12.5, focus: () => [GOAT_POS[0], 0.8, GOAT_POS[2]] },
  { f: 850, cInf: 11.0, focus: () => [PILE_POS[0], 1.2, PILE_POS[2]] },
  { f: 937, cInf: 11.0, focus: () => [-3.43, 0.72, -10.88] },
  { f: 1024, cInf: 12.5, focus: (f) => { const s = pakSlametPosAt(f); return [s.x, 1.45, s.z]; } },
  { f: 1133, cInf: 14.0, focus: () => [-5.6, 1.5, -15.6] },
  // S9 rack focus: chalk headline -> score lines on the same board.
  rackFocusDof({ fromTarget: [-5.6, 1.75, -15.6], toTarget: [-5.6, 1.15, -15.6], startF: 1140, endF: 1230, cInf: 14.0 }),
  { f: 1280, cInf: 12.0, focus: () => [-3.3, 1.45, -13.5] },
  { f: 1362, cInf: 12.0, focus: () => [-2.6, 1.3, -13.2] },
  { f: 1445, cInf: 14.0, focus: () => [PAK_RT_BASE[0], 1.45, PAK_RT_BASE[2]] },
  { f: 1508, cInf: 14.0, focus: () => [PAK_RT_BASE[0], 1.45, PAK_RT_BASE[2]] },
  { f: 1571, cInf: 14.0, focus: () => [PAK_RT_BASE[0], 1.45, PAK_RT_BASE[2]] },
];

// ---------------------------------------------------------------------------
// Animal + actor trajectories (deterministic, frame-indexed). world.ts
// imports these for the chicken / goat / cat rigs; cameraFor uses them
// for the S4 follow-track. L120 does not apply (no motorbikes), but the
// same rule holds: no teleports mid-shot — every move is a continuous
// walk/run inside its shot, repositioning happens OFF-SCREEN between shots.
// ---------------------------------------------------------------------------
const ss = (u: number): number => {
  const x = clamp01(u);
  return x * x * (3 - 2 * x);
};

/** Joko's chicken: held (shots 1-2) -> runs south down the narrow leg
 * (shots 6-7) -> perched on the gift pile (shots 8-17) -> held again
 * (shot 18 loop). */
export function chickenPosAt(frame: number): { x: number; y: number; z: number; held: boolean } {
  if (frame < 175) {
    return { x: JOKO_BASE[0], y: 1.0, z: JOKO_BASE[2], held: true };
  }
  if (frame < 308) {
    // Shot 3: behind Pak RT's left shoulder, held by Joko (NOT JOKO_BASE —
    // from the S2 crash-zoom camera that spot is 18 deg off-axis, out of
    // the 10.4 deg horizontal half-FOV at fov 36).
    return { x: -3.9, y: 1.0, z: -14.3, held: true };
  }
  if (frame < 520) {
    return { x: JOKO_BASE[0], y: 1.0, z: JOKO_BASE[2], held: true };
  }
  if (frame < 678) {
    const u = clamp01((frame - 520) / 158);
    const z = -14.0 + u * 5.5;
    const x = 0.3 + 0.25 * Math.sin(u * 5.0);
    return { x, y: 0.35, z, held: false };
  }
  if (frame < 1571) {
    // Perched on the gift pile (the pile chicken) — feet ON durian A
    // (top 1.445 m; L-MUS-013 fix round R1: the old y 1.55 floated 0.425 m
    // above the 1.125 m sack top, and the old x/z sat 0.32 m off the
    // nearest durian, so the chicken read as floating).
    return { x: PILE_POS[0] - 0.15, y: 1.445, z: PILE_POS[2] + 0.1, held: false };
  }
  return { x: JOKO_BASE[0], y: 1.0, z: JOKO_BASE[2], held: true };
}

/** Joko: frame edge (shots 1-2) -> chasing 1.6 m behind the chicken
 * (shots 6-7) -> watching at the lot (shots 8-17, off-frame or background)
 * -> enters again (shot 18). */
export function jokoPosAt(frame: number): { x: number; z: number } {
  if (frame < 175) return { x: JOKO_BASE[0], z: JOKO_BASE[2] };
  // Shot 3: behind Pak RT's left shoulder (north side) so the crash-zoom MCU
  // keeps him in frame (JOKO_BASE is 18 deg off-axis there — out of frame).
  if (frame < 308) return { x: -3.9, z: -14.3 };
  if (frame < 520) return { x: JOKO_BASE[0], z: JOKO_BASE[2] };
  if (frame < 678) {
    const c = chickenPosAt(frame);
    return { x: c.x - 0.3, z: c.z - 1.6 };
  }
  if (frame < 1571) return { x: JOKO_BASE[0], z: JOKO_BASE[2] };
  // Shot 18: walks in from the south (0.5, -9.0) to the frame edge over 30f.
  const u = ss((frame - 1571) / 30);
  return { x: 0.5 + (JOKO_BASE[0] - 0.5) * u, z: -9.0 + (JOKO_BASE[2] + 9.0) * u };
}

/** Pak Slamet: off-screen north (shots 1-11) -> walks north into the
 * cross-axis shot (shot 12) -> stands at the lot (shot 13) -> honoured
 * at (-3.3, -13.5) (shots 14-18). */
export function pakSlametPosAt(frame: number): { x: number; z: number } {
  if (frame < 1024) return { x: 0.5, z: -19.5 };
  if (frame < 1133) {
    const u = ss((frame - 1024) / 109);
    return {
      x: PAK_SLAMET_S8_START[0] + (PAK_SLAMET_BASE[0] - PAK_SLAMET_S8_START[0]) * u,
      z: PAK_SLAMET_S8_START[2] + (PAK_SLAMET_BASE[2] - PAK_SLAMET_S8_START[2]) * u,
    };
  }
  if (frame < 1280) return { x: PAK_SLAMET_BASE[0], z: PAK_SLAMET_BASE[2] };
  return { x: -3.3, z: -13.5 };
}

export function cameraFor(shotId: number, f: number): Cam {
  const s = SHOTS.find((x) => x.id === shotId) ?? SHOTS[0];
  const u = clamp01((f - s.a) / Math.max(1, s.b - s.a));
  const t = f / FPS;

  switch (shotId) {
    case 1: {
      // S1a medium push-in on the pos ronda: Pak RT with the phone, Joko +
      // chicken at the frame edge. First half of the old S1 push (the
      // second half is now the S1b north camera). (A wide start from
      // (2.0, -7.5) with the pile at the look centre was tried and
      // REVERTED: from that angle Joko (-2.0, -12.2) stood 0.17 m off
      // the Pak RT sightline and hid him 4-5/5 body rays (O2) — every
      // in-frame spot for Joko there is on the ray. The pile's
      // result-first reveal is carried by the S7 orbit instead.)
      // L-MUS-013 (fix round R1): JOKO_BASE is now [-2.6, -13.0] (same
      // depth as Pak RT, so the held chicken is in focus); the look
      // shifts 0.36 m north-west so more of the papan skor reads.
      // L-MUS-012 (fix round R1, board clip): the look shifts a further
      // 0.28 m north-west ([-3.6, -13.2] -> [-3.8, -13.4]) so the papan
      // skor's north end is whole in frame, not cut at 80%. A second
      // 0.15 m ([-3.8, -13.4] -> [-3.95, -13.55]) takes it 93% -> 100%
      // at u=0.05 — but the push-in re-cuts it (85% at u=0.5, 87% at
      // u=0.95), so the push-in is shrunk to a 0.11 m drift
      // ([0.8, -11.6] -> [1.15, -11.05] end): the board stays whole
      // through the shot and the opening still breathes.
      const k = glide(u);
      return {
        pos: [lerp(1.2, 1.15, k), lerp(1.65, 1.62, k), lerp(-11.0, -11.05, k)],
        look: [-4.0, 1.3, -13.6],
        fov: lerp(46, 45, k),
        roll: 0,
      };
    }
    case 2:
      // S1b north camera on Pak RT: from the north end of the narrow leg
      // looking SOUTH, the pile towering behind him, Joko at the frame
      // edge (1.76 m off the sightline from here — he cannot block Pak
      // RT). Cut vs S1a: size 1.60x + azimuth 52 deg (qa_shot_contrast).
      return driftCam(
        fullCam({ pos: [-0.5, 1.6, -15.0], look: [-3.5, 1.4, -13.0], fov: 36 }),
        u,
        { push: 0.1, fovDelta: -1.0 },
      );
    case 3:
      // S2 crashZoomShot MCU Pak RT shouting "KIRIM GIFT!"; Joko + chicken
      // behind his left shoulder (north side, (-3.9, -14.3)).
      // L-MUS-012 (fix round R1, board clip): fromPos moves south-east
      // ([0.2, -12.0] -> [0.8, -11.2]) so the papan skor and papan
      // larangan are whole in the wide start, not cut at 58%/44%.
      return crashZoomShot({
        target: [PAK_RT_BASE[0], 1.45, PAK_RT_BASE[2]],
        fromPos: [0.8, 1.55, -11.2],
        fromFov: 54,
        toFov: 36,
        pullFraction: 0.2,
        progress: u,
        snapEndU: 0.22,
        rollDeg: 3.8,
        t,
      });
    case 4:
      // S3a parallax at the papan skor: Bu RT writes, the board swings into
      // view beside her. Camera dollies SOUTH-EAST (never north past
      // z -14.2): the sig_papan_info_rt at (-2.7, -16.0) stands on the
      // old northward path and blocked Bu RT's face (O2) — and the pole
      // at (-2.08, -16.80) stays far behind the path. First half of the
      // old S3 parallax (S3b continues closer from the west).
      // L-MUS-013 (fix round R1): the look moves 0.42 m north-west
      // ([-4.7, -15.6] -> [-4.9, -15.9]) so the board's north end
      // ("BU RT 15") is inside the frame, not cut at the right edge.
      // (The board stays at z -15.9 — moving it south failed
      // qa_breakdown [CLEARANCE]; the look shift alone fixes the cut.)
      // L-MUS-012 (fix round R1, board clip): the look moves a further
      // 0.2 m north-west ([-4.9, -15.9] -> [-5.1, -15.9]) so the papan
      // skor is whole in frame at 90% -> 100%, and the info board is
      // pushed further out of the right edge. A second shift
      // ([-5.1, -15.9] -> [-5.4, -15.9]) plus the dolly path 0.3 m west
      // takes the info board 9% -> out of frame; the S3a camera never
      // goes north past z -14.2, so the info board stays behind the path.
      return parallaxRevealShot({
        subject: [-5.4, 1.4, -15.9],
        startPos: [-0.7, 1.55, -14.0],
        endPos: [-0.2, 1.58, -14.1],
        progress: u,
        fov: 44,
        t,
      });
    case 5:
      // S3b closer west parallax on Bu RT + the board: the camera jumps
      // west toward her (never north past z -14.8, so the info board
      // stays behind her and the pole stays clear). Cut vs S3a: size
      // 1.45x (fov 38, 4.09 m vs 5.03 m).
      // L-MUS-013 (fix round R1): same look shift as S3a (board fully in).
      // L-MUS-012 (fix round R1, board clip): same further 0.2 m
      // north-west as S3a ([-4.9, -15.9] -> [-5.1, -15.9]).
      return parallaxRevealShot({
        subject: [-5.1, 1.4, -15.9],
        startPos: [-0.8, 1.6, -14.4],
        endPos: [-1.6, 1.6, -14.8],
        progress: u,
        fov: 38,
        t,
      });
    case 6: {
      // S4a followTrack: the chicken runs SOUTH down the narrow leg, Joko
      // 1.6 m behind it. Camera south of them, slightly east (offset
      // [1.2,1.8,3.2], lookOffset [0,0.9,0.3] aimed between the chicken
      // and Joko's head): in portrait the horizontal half-FOV is only
      // 13.4 deg, so the look must sit between the two — Joko is 5.4 deg
      // horizontal / 12.4 deg vertical off-axis (ndc about (0.40, 0.52)),
      // the chicken 7.6 deg below the look (ndc.y about -0.31).
      const c = chickenPosAt(f);
      return followTrackShot({
        actorPos: [c.x, 0, c.z],
        offset: [1.2, 1.8, 3.2],
        lookOffset: [0, 0.9, 0.3],
        fov: 46,
        t,
      });
    }
    case 7:
      // S5 tableau B-roll (L-MUS-013 fix round R1 — REASSIGNED from shot 8):
      // the lele words (f613-676) now play over the dropped tableau, not
      // over the chicken rear-follow. A slow arc around the tableau
      // (ember lele + durians + tipped sack) on the wide leg's east
      // shoulder. B-roll: no actors (L041), Joko VO (he runs in the
      // background north, chasing the chicken). The cutawayBrollShot look
      // is the tableau centre (2.85, 0.45, -2.5) — open air south of the
      // ember (z -2.8); the durians are now NORTH-EAST of the bucket
      // (z -3.4), behind it from the arc, so they no longer block it.
      // The arc (radius 2.6, centred on the tableau) stays north of b8's
      // face (z >= -0.06 > -1.06) and clear of the pole (-2.81, -2.80).
      // L-MUS-012 (fix round R1, board clip): arcEndRad 0.35 -> 0.2 so
      // the arc's east end does not swing far enough for the papan skor
      // (33% in frame at u=0.95) to enter the frame's left edge.
      return cutawayBrollShot({
        center: [TABLEAU_POS[0], 0, TABLEAU_POS[2]],
        radius: 2.6,
        height: 1.05,
        fov: 38,
        arcEndRad: 0.2,
        progress: u,
      });
    case 8:
      // S6 parallax reveal of the lion-costume cat on the warung counter
      // (L-MUS-013 fix round R1 — REASSIGNED from shot 9): the cat words
      // (f678-763) now play over the cat, not over the tableau. B-roll:
      // no actors (L041), Bu RT VO. The look is at the cat's HEAD
      // (y 1.35, head centre 1.26): the old y 1.1 put the mouth/chin
      // face-rays INSIDE the 1.0 m counter (O2) — the counter top cuts
      // the face. At y 1.35 the mouth (1.23) and chin (1.13) rays clear
      // the counter's east top edge by ~0.14 m.
      return parallaxRevealShot({
        subject: [-3.6, 1.35, 5.5],
        startPos: [2.0, 1.6, 1.0],
        endPos: [2.0, 1.6, 8.5],
        progress: u,
        fov: 46,
        t,
      });
    case 9: {
      // S7 goat reveal (L-MUS-013 fix round R1 — NEW SHOT): the goat words
      // ("Kambing!" f765-844) now play over the goat, which was never
      // framed before (the old S9 was the cat). Camera south-east of the
      // goat looking north-west: the goat centred, the papan skor behind
      // it (its south end peeking left of the goat, north end right).
      // The sightline clears the info board (-2.7, -16.0) by ~2 m south
      // and never looks toward the pole (-2.08, -16.80).
      return parallaxRevealShot({
        subject: [-4.6, 0.8, -15.2],
        startPos: [-1.2, 1.6, -12.8],
        endPos: [-1.6, 1.5, -13.2],
        progress: u,
        fov: 42,
        t,
      });
    }
    case 10:
      // S7a orbit around the gift pile: Pak RT almost buried, the goat now
      // tied to the papan skor in the north background. Orbit 55->97 deg
      // (first half of the old 55->140 arc; S7b is a low close-up of the
      // pile base). Keeps >= 1.5 m from the pole at (-2.08, -16.80) and
      // never looks toward it; fov 48 (< 55, so L-MUS-010 ROAD_FRACTION
      // cannot fire).
      return orbitArcShot({
        center: [-4.6, 0, -11.8],
        radius: 4.0,
        height: 1.7,
        startDeg: 55,
        endDeg: 97,
        progress: u,
        fov: 48,
        lookYOffset: 1.1,
        t,
      });
    case 11:
      // S7b low close-up of the pile base: sacks, durians, the lele bucket
      // and the perched chicken fill the frame; Pak RT peeks over the top
      // edge. Cut vs S7a: size 1.51x + azimuth 30.5 deg. Low camera
      // (y 0.9) but fov 44 (< 55) so L-MUS-010 ROAD_FRACTION cannot fire;
      // the pile is 2.66 m out, inside the 6 m foreground rule. The look
      // is ON the sackTop's east face (-3.43, 0.72, -10.88) — the pile
      // centre (-3.7, 0.7, -11.0) is INSIDE the sacks, and a look there
      // fails O2 (sackTop blocks the sightline 0.30 m before the look
      // point). The face rays around the look hit the flat sack faces at
      // the subject distance (sackTop2's face above, sackTop's below).
      return driftCam(
        fullCam({ pos: [-1.0, 0.9, -9.8], look: [-3.43, 0.72, -10.88], fov: 44 }),
        u,
        { push: 0.1, fovDelta: -1.0 },
      );
    case 12:
      // S8 CROSS-AXIS: camera at the north end looking SOUTH; Pak Slamet
      // walks north from (0.3, -12.2) toward the look point (-1.2, -14.0)
      // and grows into the frame centre. Fixed-subject parallax (the look
      // is his END position — he is 19.7 deg off-axis at u=0, inside the
      // 23 deg vertical half-FOV, and centred by u=1; 5.01 m from the lens
      // at the end, inside the 5.8 m [SPEAKER_FRAMING] cap).
      return parallaxRevealShot({
        subject: [-1.2, 1.45, -14.0],
        startPos: [1.0, 1.7, -18.5],
        endPos: [0.0, 1.6, -16.8],
        progress: u,
        fov: 46,
        t,
      });
    case 13:
      // S9a close on the papan skor: chalk headline + scores fill the
      // frame; the rack focus (DOF_STOPS) pulls headline -> score lines.
      // Camera sits SOUTH-EAST of the old spot: the sig_papan_info_rt at
      // (-2.7, -16.0) stood on the old (-1.6, -15.6) sightline and blocked
      // the board (O2). From (-1.0, -14.8) the sightline passes 0.4 m
      // south of the info board; the board is still a 4.7 m close-up.
      return driftCam(
        fullCam({ pos: [-1.0, 1.5, -14.8], look: [-5.6, 1.5, -15.6], fov: 40 }),
        u,
        { push: 0.15, fovDelta: -1.0 },
      );
    case 14:
      // S9ba orbit around the crowd honouring Pak Slamet: 5 villagers in a
      // semicircle east of him, the rooster now on top of the pile.
      // First half of the old 45->135 arc (45->90); S9bb is a high angle.
      return orbitArcShot({
        center: [-2.6, 0, -13.2],
        radius: 4.0,
        height: 1.7,
        startDeg: 45,
        endDeg: 90,
        progress: u,
        fov: 48,
        lookYOffset: 1.2,
        t,
      });
    case 15:
      // S9bb high angle on the honouring crowd: from 3.8 m up the whole
      // circle reads — Slamet humbled at the centre, the villagers around
      // him. Cut vs S9ba: tilt 27 deg. The sightline clears the crowd
      // members' heads by >= 0.20 m (the ray to the look point passes
      // 1.90 m over the (-2.2, -11.6) member's head at 1.7 m).
      return driftCam(
        fullCam({ pos: [0.5, 3.8, -11.0], look: [-2.6, 1.2, -13.2], fov: 44 }),
        u,
        { push: 0.05, fovDelta: -1.0 },
      );
    case 16:
      // S10a callback (timeJump "Minggu depan"): Pak RT deadpan in front of
      // the ban board; medium shot, same senja light a week later.
      // L-MUS-013 (fix round R1): the look moves to [-3.9, -13.1] (between
      // Pak RT and the ban board, now at [-4.1, -12.9]) so the board is
      // fully in frame, not cut at the left edge.
      return driftCam(
        fullCam({ pos: [0.2, 1.55, -12.6], look: [-3.9, 1.4, -13.1], fov: 42 }),
        u,
        { push: 0.1, fovDelta: -1.0 },
      );
    case 17:
      // S10b west camera on Pak RT + the ban board: from the terrace
      // looking south-east, the board's post in the left foreground, Pak
      // RT deadpan at the centre. Cut vs S10a: size 1.65x + azimuth 115
      // deg. Joko (-2.6, -13.0) stands east of Pak RT — behind him from
      // here, so he cannot block the sightline.
      // L-MUS-013 (fix round R1): the camera moves 0.6 m east
      // (x -5.2 -> -4.6) — at the old spot an orange vertical bar
      // (pos ronda post / house edge) intruded at the frame's left edge.
      // The look shifts 0.2 m east ([-3.8, -13.2] -> [-3.6, -13.3]) so
      // Pak RT's head stays fully in frame at u=1 after the drift
      // (the east move alone put his head at ndc 0.98 — [CAMERA_HEAD_CROP]).
      // L-MUS-013 (correction, R2 stills): the 0.6 m move was NOT enough
      // — a blue pos-ronda post still covers half of Pak RT's face for
      // the WHOLE shot (s_1511/s_1539/s_1567), and the orange bar is
      // still at the left edge. The camera moves a further 1.0 m east
      // (x -4.6 -> -3.6) so the sightline to Pak RT clears the post
      // (the post falls ~26 deg left of the look = out of the 19 deg
      // half-FOV); the look recentres on Pak RT ([-3.4, -13.4]).
      return driftCam(
        fullCam({ pos: [-3.6, 1.5, -11.2], look: [-3.4, 1.4, -13.4], fov: 38 }),
        u,
        { push: 0.1, fovDelta: -1.0 },
      );
    case 18:
      // S11 LOOP: Joko enters again with a chicken; crash zoom on Pak RT's
      // reaction. Same subject as S10 (pak_rt) -> hard cut is legal.
      // L-MUS-012 (fix round R1, board clip): same south-east fromPos
      // as S3 ([0.2, -12.0] -> [0.8, -11.2]) so the papan skor and
      // papan larangan are whole in the wide start. A further move to
      // [1.2, -10.8] took the larangan 59% -> 73%, [1.8, -10.4] took it
      // to 94%; [2.0, -10.2] clears 95%.
      return crashZoomShot({
        target: [PAK_RT_BASE[0], 1.45, PAK_RT_BASE[2]],
        fromPos: [2.0, 1.55, -10.2],
        fromFov: 54,
        toFov: 36,
        pullFraction: 0.2,
        progress: u,
        snapEndU: 0.22,
        rollDeg: 3.8,
        t,
      });
    default:
      return fullCam({ pos: [0.4, 1.6, -12.2], look: [PAK_RT_BASE[0], 1.45, PAK_RT_BASE[2]], fov: 42 });
  }
}

/** Frame-based camera evaluation: resolves the shot, then `cameraFor`. */
export function evalCam(f: number): Cam {
  return cameraFor(shotAt(SHOTS, f).id, f);
}

export function lowHeroPreviewCam(): Cam {
  return fullCam({ pos: [0.4, 1.6, -12.2], look: [PAK_RT_BASE[0], 1.45, PAK_RT_BASE[2]], fov: 42 });
}
