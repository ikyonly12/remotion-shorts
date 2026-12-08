// Story timeline, 22 Camera Grammar v3.3 shots, DoF stops & impact kicks
// for "Kampung Ini Berubah Sendiri" (Ramadan Transition Opener)
// (kampung-ini-berubah-sendiri, RETIMED 2026-12-08 from the real ElevenLabs
// `voice/words.json`: 164 words per aligner (160 per script — the 5 audio
// tags + 4 em-dash tokens count in the aligner), last word ends 69.01 s,
// 2.45 w/s).
//
// TIMING — REAL (retimed 2026-12-08 from the real ElevenLabs
// `voice/words.json`). The voice track carries a 2.0 s leading silence
// (visual-only hook S1, f0-60, no words — hook_type visual_only);
// words.json + voice.wav were both shifted +2.0 s after TTS so the first
// word ("Pagi") lands at f60. Every shot starts on the first word of its
// phrase and ends on the next shot's first word, so inter-line pauses
// ride on the outgoing shot's tail (jamu-air-gula / fakta-unik retime
// precedent). Shot starts are round(word.s * 30); split lines cut at the
// phrase boundary (L1 "dan", L4 "Bedug"/"Tenda", L5 "Kampung", L6
// "Bukan", L11 "Hari kedua"/"Hari ketiga"). Longest shot S20 = 168f
// (5.6 s, under the 6.5 s [CHECK SHOTS] cap); mean shot 94.1f (3.14 s,
// format band 2.5-3.0 s + 0.2 tol). Shortest shot S7 = 32f (1.1 s, real
// voice timing for "Bedug di pos ronda.").
//
// GEOMETRY — from SITE_PLAN.md (SitePlan v2 roll, seed 366353), NOT yet
// measured against a built street: the world worker MUST verify every
// base against the real `createVillageStreet` replay before stills
// (see breakdown.ts header). Hero lot RIGHT z=-16 (rumah Pak RT centre
// [5.3, 0, -16.0], front faces WEST); road |x| <= 2.2, z -25..25.
// Pak RT stands at the gate [3.0, -16.0] — 0.5 m east of the lampion
// [2.5, -16.0], so the S3 lampion close-up and the S7 bedug macro both
// clear the 0.5 m G9 macro clearance. Pos ronda + bedug north on the
// east shoulder [bedug 4.0, -24.0; post 6.2, -24.6]; tenda takjil
// against the pondok wall [-3.2, -20.0]; gerbang pondok [-2.8, -26.0].
//
// Scene taxonomy: `scene` encodes the BLUEPRINT's stagings of the THREE
// non-cutaway locations on the ONE rolled site — `rumah_pak_rt` (hook /
// theory, staged at the hero lot), `jalan_kampung` (evidence list /
// rewind montage / twist + closing, on the street), `pos_ronda`
// (night stakeout + bedug interrogation, north end) — plus NO cutaway
// scene at all (this episode has no edu cutaway, user order 2026-12-08).
// Dissolves follow Rule B: 12f on a scene/subject/time change, 8f where
// the subject stays, `cut` ONLY on S5 (same subject Pak RT, CU -> wide
// + parallax movement in the incoming shot). TimeJump: S11 (morning ->
// NIGHT, said in the narration "Maka malam itu"), S17 (night -> three
// days earlier, said "tiga hari sebelumnya"), S20 (rewind -> present
// night, said "dalam semalam").
// Morning-mist light ("day") for S1-S10 + S17-S19 (rewind mornings);
// night light ("night") for S11-S16 + S20-S22 (lampion glow + oil lamp
// warm vs moon cool).
// Pak RT walks from the street spot [0.8, -18.0] to the becak [3.4,
// -23.4] during S11 (follow-track, on screen) — the remaining 3.4 m are
// covered off-screen during the S11->S12 cut (fakta-unik precedent:
// repositioning off-screen between shots, never a visible teleport
// mid-shot).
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
  followTrackShot,
  fullCam,
  glide,
  lerp,
  macroInsertShot,
  orbitArcShot,
  parallaxRevealShot,
  shotAt,
} from "../../core/camera";
import { WordTiming } from "../../core/Subtitles";
import {
  BECAK_POS,
  BEDUG_POS,
  LAMPION_PAGAR_POS,
  PAK_RT_BASE,
  PAK_RT_JALAN,
  PAK_RT_RONDA,
  TENDA_TAKJIL_POS,
} from "./breakdown";

import rawWords from "./voice/words.json";

export const TOTAL = 2070; // 69.01s @ 30fps (RETIMED from real voice/words.json — last word ends 69.01 s; 164 aligner words, 2.45 w/s; includes the 2.0 s visual-only hook silence at the head)
export const TOTAL_FRAMES = TOTAL;
export const WORDS = rawWords as WordTiming[];

// Shot id -> structural beat id (14 beats = 14 voice lines, 22 shots;
// S1 is the silent visual hook and belongs to beat 1's staging).
export const SHOT_BEATS: Record<number, number> = {
  1: 1, 2: 1, 3: 1, 4: 2, 5: 3, 6: 4, 7: 4, 8: 4, 9: 5, 10: 5,
  11: 6, 12: 6, 13: 7, 14: 8, 15: 9, 16: 10, 17: 11, 18: 11, 19: 11,
  20: 12, 21: 13, 22: 14,
};

export const SHOTS: ShotSpec[] = [
  { id: 1, a: 0, b: 60, light: "day", scene: "rumah_pak_rt", subject: "lampion_pagar" },
  { id: 2, a: 60, b: 125, light: "day", scene: "rumah_pak_rt", subject: "pak_rt", transition: "dissolve", dissolveFrames: 12 },
  { id: 3, a: 125, b: 234, light: "day", scene: "rumah_pak_rt", subject: "lampion_pagar", transition: "dissolve", dissolveFrames: 12 },
  { id: 4, a: 234, b: 337, light: "day", scene: "rumah_pak_rt", subject: "pak_rt", transition: "dissolve", dissolveFrames: 12 },
  { id: 5, a: 337, b: 488, light: "day", scene: "rumah_pak_rt", subject: "pak_rt", transition: "cut" },
  { id: 6, a: 488, b: 528, light: "day", scene: "jalan_kampung", subject: "lampion_pagar", transition: "dissolve", dissolveFrames: 12 },
  { id: 7, a: 528, b: 560, light: "day", scene: "jalan_kampung", subject: "bedug_ronda", transition: "dissolve", dissolveFrames: 12 },
  { id: 8, a: 560, b: 624, light: "day", scene: "jalan_kampung", subject: "tenda_takjil", transition: "dissolve", dissolveFrames: 12 },
  { id: 9, a: 624, b: 682, light: "day", scene: "jalan_kampung", subject: "pak_rt", transition: "dissolve", dissolveFrames: 12 },
  { id: 10, a: 682, b: 767, light: "day", scene: "jalan_kampung", subject: "pak_rt", transition: "dissolve", dissolveFrames: 8 },
  { id: 11, a: 767, b: 824, light: "night", scene: "pos_ronda", subject: "pak_rt", transition: "dissolve", dissolveFrames: 12, timeJump: true },
  { id: 12, a: 824, b: 917, light: "night", scene: "pos_ronda", subject: "pak_rt", transition: "dissolve", dissolveFrames: 8 },
  { id: 13, a: 917, b: 1056, light: "night", scene: "pos_ronda", subject: "pak_rt", transition: "dissolve", dissolveFrames: 8 },
  { id: 14, a: 1056, b: 1184, light: "night", scene: "pos_ronda", subject: "pak_rt", transition: "dissolve", dissolveFrames: 8 },
  { id: 15, a: 1184, b: 1268, light: "night", scene: "pos_ronda", subject: "bedug_ronda", transition: "dissolve", dissolveFrames: 12 },
  { id: 16, a: 1268, b: 1410, light: "night", scene: "pos_ronda", subject: "pak_rt", transition: "dissolve", dissolveFrames: 12 },
  { id: 17, a: 1410, b: 1462, light: "day", scene: "jalan_kampung", subject: "lampion_pagar", transition: "dissolve", dissolveFrames: 12, timeJump: true },
  { id: 18, a: 1462, b: 1536, light: "day", scene: "jalan_kampung", subject: "tenda_takjil", transition: "dissolve", dissolveFrames: 12 },
  { id: 19, a: 1536, b: 1613, light: "day", scene: "jalan_kampung", subject: "bedug_ronda", transition: "dissolve", dissolveFrames: 12 },
  { id: 20, a: 1613, b: 1781, light: "night", scene: "jalan_kampung", subject: "pak_rt", transition: "dissolve", dissolveFrames: 12, timeJump: true },
  { id: 21, a: 1781, b: 1953, light: "night", scene: "jalan_kampung", subject: "pak_rt", transition: "dissolve", dissolveFrames: 8 },
  { id: 22, a: 1953, b: TOTAL, light: "night", scene: "jalan_kampung", subject: "pak_rt", transition: "dissolve", dissolveFrames: 8 },
];

export const KICKS: Kick[] = [
  { t: 11.03, amp: 0.04, dur: 6 }, // Gasp punch: "kosong!" — S4 (f331)
  { t: 20.8, amp: 0.04, dur: 6 }, // Theory punch: "Semalam!" — S9 (f624)
  { t: 40.03, amp: 0.04, dur: 6 }, // Interrogation punch: "Ngaku!" — S15 (f1201)
  { t: 68.05, amp: 0.05, dur: 7 }, // Closing button: "Biar genap." — S22 (f2042)
];

export const DOF_STOPS: DofStop[] = [
  { f: 0, cInf: 14.0, focus: () => [LAMPION_PAGAR_POS[0], 1.7, LAMPION_PAGAR_POS[2]] },
  { f: 60, cInf: 13.0, focus: () => [PAK_RT_BASE[0], 1.45, PAK_RT_BASE[2]] },
  { f: 125, cInf: 12.0, focus: () => [LAMPION_PAGAR_POS[0], 1.7, LAMPION_PAGAR_POS[2]] },
  { f: 234, cInf: 13.0, focus: () => [PAK_RT_BASE[0], 1.45, PAK_RT_BASE[2]] },
  { f: 337, cInf: 14.0, focus: () => [PAK_RT_BASE[0], 1.45, PAK_RT_BASE[2]] },
  { f: 488, cInf: 14.0, focus: () => [0, 1.8, -20.0] },
  { f: 528, cInf: 10.5, focus: () => [BEDUG_POS[0], 1.0, BEDUG_POS[2]] },
  { f: 560, cInf: 13.0, focus: () => [TENDA_TAKJIL_POS[0], 1.2, TENDA_TAKJIL_POS[2]] },
  { f: 624, cInf: 13.0, focus: () => [PAK_RT_BASE[0], 1.45, PAK_RT_BASE[2]] },
  { f: 682, cInf: 13.0, focus: () => [PAK_RT_BASE[0], 1.45, PAK_RT_BASE[2]] },
  { f: 767, cInf: 14.0, focus: () => [PAK_RT_JALAN[0], 1.4, PAK_RT_JALAN[2]] },
  { f: 824, cInf: 13.0, focus: () => [PAK_RT_RONDA[0], 1.35, PAK_RT_RONDA[2]] },
  { f: 917, cInf: 13.0, focus: () => [PAK_RT_RONDA[0], 1.35, PAK_RT_RONDA[2]] },
  { f: 1056, cInf: 13.0, focus: () => [PAK_RT_RONDA[0], 1.3, PAK_RT_RONDA[2]] },
  { f: 1184, cInf: 12.0, focus: () => [BEDUG_POS[0], 1.2, BEDUG_POS[2]] },
  { f: 1268, cInf: 13.0, focus: () => [3.7, 1.2, -23.8] },
  { f: 1410, cInf: 12.0, focus: () => [LAMPION_PAGAR_POS[0], 1.6, LAMPION_PAGAR_POS[2]] },
  { f: 1462, cInf: 14.0, focus: () => [0, 1.5, -18.0] },
  { f: 1536, cInf: 13.0, focus: () => [2.3, 1.0, -21.0] },
  { f: 1613, cInf: 14.0, focus: () => [PAK_RT_BASE[0], 1.45, PAK_RT_BASE[2]] },
  { f: 1781, cInf: 14.0, focus: () => [0, 1.6, -19.0] },
  { f: 1953, cInf: 14.0, focus: () => [PAK_RT_BASE[0], 1.45, PAK_RT_BASE[2]] },
];

export function cameraFor(shotId: number, f: number): Cam {
  const s = SHOTS.find((x) => x.id === shotId) ?? SHOTS[0];
  const u = clamp01((f - s.a) / Math.max(1, s.b - s.a));
  const t = f / FPS;

  switch (shotId) {
    case 1:
      // S1 hook, visual-only (f0-60, NO words): Pak RT opens the door
      // in the morning mist — ONE ketupat lampion hangs on his gate, he
      // blinks. Camera on the road south-east of the gate, looking
      // north-west; the gate + lampion + house front whole in frame.
      return driftCam(
        fullCam({ pos: [0.6, 1.5, -13.2], look: [2.5, 1.6, -16.0], fov: 46 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 2:
      // S2 MCU: "Pagi itu, Pak RT membuka pintu —" — Pak RT at the gate,
      // the lampion swinging beside him. Camera south-west on the road.
      return driftCam(
        fullCam({ pos: [0.4, 1.55, -14.2], look: [PAK_RT_BASE[0], 1.45, PAK_RT_BASE[2]], fov: 42 }),
        u,
        { push: 0.1, fovDelta: -0.5 },
      );
    case 3:
      // S3 lampion close-up: "dan menemukan satu lampion ketupat
      // tergantung di pagarnya." — the woven ketupat lantern fills the
      // frame; Pak RT's shoulder at the right edge, reaching toward it.
      // NOT a macroInsertShot: the lampion is 0.5 m from Pak RT's base,
      // and the shot wants them together (G9 macro is for standalone
      // props only). Camera (1.2, 1.6, -14.0) looks at (2.6, 1.6, -16.0)
      // so the lampion [2.5, -16] sits centre-left and Pak RT [3.0, -16]
      // reads at the right edge: at 2.4 m, fov 44 gives a 12.7 deg
      // half-width and Pak RT sits at 9.5 deg off-centre (0.75 NDC).
      return driftCam(
        fullCam({ pos: [1.2, 1.6, -14.0], look: [2.6, 1.6, -16.0], fov: 44 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 4:
      // S4 crash-zoom shock: "[gasps] Loh... kemarin pagar saya masih
      // kosong!" — camera snaps from fov 54 to 36 on his gasp.
      return crashZoomShot({
        target: [PAK_RT_BASE[0], 1.45, PAK_RT_BASE[2]],
        fromPos: [1.0, 1.5, -13.5],
        fromFov: 54,
        toFov: 36,
        progress: u,
        t,
      });
    case 5:
      // S5 wide street reveal: "Dia berkedip. Lalu menoleh ke jalan —
      // dan jalan itu sudah bukan jalan kemarin." — parallax reveal down
      // the street: lampions everywhere, the pondok gate, the pos ronda,
      // the crowd hanging decorations; Pak RT at the gate, right of
      // frame. CUT from S4 (same subject Pak RT, CU -> wide + parallax
      // movement in the incoming shot).
      return parallaxRevealShot({
        subject: [1.0, 1.3, -19.0],
        startPos: [-1.6, 1.6, -11.0],
        endPos: [1.6, 1.6, -11.0],
        progress: u,
        fov: 50,
        t,
      });
    case 6:
      // S6 orbit wide of the lantern street: "Lampion di mana-mana." —
      // the whole street glows with ketupat lampions; orbit arc gives
      // the list its own motion (not another parallax like S5).
      return orbitArcShot({
        center: [0, 1.5, -18.0],
        radius: 4.5,
        height: 1.8,
        startDeg: -30,
        endDeg: 25,
        progress: u,
        fov: 52,
        t,
      });
    case 7:
      // S7 macro insert: the bedug. "Bedug di pos ronda." — camera
      // NORTH of the bedug looking south (2.5 m); the bedug's skin +
      // stand fill the frame. Macro target is 0.85 m from the nearest
      // hero base (PAK_RT_RONDA, 0.85 m) — clears the 0.5 m G9 floor;
      // Pak RT himself is at the gate, 8 m away, off-frame.
      return driftCam(
        fullCam(macroInsertShot({ target: [BEDUG_POS[0], 1.0, BEDUG_POS[2]], offset: [0, 0.5, -2.5], fov: 44 })),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 8:
      // S8 tenda takjil: "Tenda takjil berdiri di ujung gang." — camera
      // on the road looking north-west at the tent against the pondok
      // wall (dressed wall: gerbang + wudu + oil lamp in frame, never
      // bare plaster alone). Pak RT off-frame behind the camera.
      return driftCam(
        fullCam({ pos: [-0.6, 1.6, -17.5], look: [TENDA_TAKJIL_POS[0], 1.2, TENDA_TAKJIL_POS[2]], fov: 46 }),
        u,
        { push: 0.1, fovDelta: -1.0 },
      );
    case 9:
      // S9 Dutch-tilt theory: "[excited] Semalam! Pasti semalam!" —
      // dutchReactionShot (recall device: Dutch tilt + squash) — Pak RT
      // points down the lantern street like it is Exhibit A.
      return dutchReactionShot({
        subjectHead: [PAK_RT_BASE[0], 1.45, PAK_RT_BASE[2]],
        sideOffset: 1.2,
        dist: 3.0,
        fov: 42,
        rollDeg: 7,
        t,
      });
    case 10:
      // S10 tight CU, both arms up: "Kampung ini berubah diam-diam
      // dalam semalam!" — different ray from S9 (south, not Dutch
      // side) + tighter fov, so the cut is felt.
      return driftCam(
        fullCam({ pos: [1.0, 1.45, -13.8], look: [PAK_RT_BASE[0], 1.45, PAK_RT_BASE[2]], fov: 36 }),
        u,
        { push: 0.1, fovDelta: -0.5 },
      );
    case 11: {
      // S11 NIGHT (timeJump): "Maka malam itu, Pak RT ronda." —
      // follow-track: Pak RT walks north along the road east edge from
      // the street spot [0.8, -18.0] toward the becak [1.6, -20.5].
      // The tracked position is his TRUE position each frame (L023 —
      // no phantom drift on a fixed base).
      const px = lerp(PAK_RT_JALAN[0], 1.6, u);
      const pz = lerp(PAK_RT_JALAN[2], -20.5, u);
      return followTrackShot({
        actorPos: [px, 0, pz],
        offset: [1.6, 1.4, 2.6],
        lookOffset: [0, 1.15, -0.3],
        fov: 46,
        t,
      });
    }
    case 12:
      // S12 MCU crouch: "Bukan ronda biasa — ronda untuk menangkap
      // perubahan itu." — Pak RT has arrived at the becak (the remaining
      // 3.4 m were covered off-screen during the S11->S12 cut) and
      // crouches behind it; the becak sits between camera and him, at
      // the bottom of the frame, his face whole above it.
      return driftCam(
        fullCam({ pos: [0.6, 1.3, -20.6], look: [PAK_RT_RONDA[0], 1.0, PAK_RT_RONDA[2]], fov: 42 }),
        u,
        { push: 0.1, fovDelta: -0.5 },
      );
    case 13:
      // S13 tight CU whisper: "[whispers] Malam ini, saya tangkap
      // basah siapa yang mengubah kampung saya." — the sightline runs at
      // head height (y 1.35) OVER the becak's ~1.1 m top; the becak's
      // edge reads at the frame bottom, never across his face.
      return driftCam(
        fullCam({ pos: [1.4, 1.35, -21.2], look: [PAK_RT_RONDA[0], 1.35, PAK_RT_RONDA[2]], fov: 36 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 14:
      // S14 sarung-telescope gag (orbit): "Dia mengendap di balik
      // becak. Memakai sarung seperti teropong malam." — orbit around
      // Pak RT as he holds the rolled sarung to his eye like a
      // telescope, scanning the street; becak + bedug in frame.
      return orbitArcShot({
        center: [PAK_RT_RONDA[0], 1.2, PAK_RT_RONDA[2]],
        radius: 3.2,
        height: 1.5,
        startDeg: -40,
        endDeg: 10,
        progress: u,
        fov: 44,
        t,
      });
    case 15:
      // S15 bedug interrogation: "[curious] Bedug... kamu dari kapan di
      // sini? Ngaku!" — Pak RT leans in close to the bedug, finger
      // pointed; camera south-west, both in frame, pos ronda behind.
      return driftCam(
        fullCam({ pos: [1.8, 1.4, -21.6], look: [BEDUG_POS[0], 1.2, BEDUG_POS[2]], fov: 42 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 16:
      // S16 rewind cue: "Tapi bedug itu tidak menjawab. Karena
      // jawabannya ada tiga hari sebelumnya." — wider two-subject shot,
      // Pak RT waits with his ear to the bedug; the bedug says nothing.
      // The NEXT shot jumps three days back (timeJump on S17).
      return driftCam(
        fullCam({ pos: [2.2, 1.6, -21.8], look: [3.7, 1.2, -23.8], fov: 48 }),
        u,
        { push: 0.1, fovDelta: -1.0 },
      );
    case 17:
      // S17 REWIND day 1 (timeJump): "Hari pertama, satu lampion." —
      // morning mist, the gate with ONE lampion; a villager hangs it
      // while Pak RT walks past without noticing (background).
      return driftCam(
        fullCam({ pos: [-1.0, 1.6, -12.5], look: [LAMPION_PAGAR_POS[0], 1.6, LAMPION_PAGAR_POS[2]], fov: 46 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 18:
      // S18 rewind day 2: "Hari kedua, dua lampion dan satu tenda." —
      // parallax reveal: two lampions on the gate + the tent rising
      // against the pondok wall.
      return parallaxRevealShot({
        subject: [0, 1.5, -18.0],
        startPos: [-1.8, 1.7, -13.0],
        endPos: [1.8, 1.7, -13.0],
        progress: u,
        fov: 50,
        t,
      });
    case 19: {
      // S19 rewind day 3: "Hari ketiga, bedug datang diangkut becak." —
      // follow-track on the BECAK (a genuinely moving subject, L023):
      // it carries the bedug up the street from [2.0, -19.5] to
      // BECAK_POS [2.6, -22.6] (3.2 m in 2.6 s — a walking push, not a
      // race); the path ends exactly at the becak's parked spot.
      const bx = lerp(2.0, BECAK_POS[0], u);
      const bz = lerp(-19.5, BECAK_POS[2], u);
      return followTrackShot({
        actorPos: [bx, 0, bz],
        offset: [1.8, 1.4, 2.4],
        lookOffset: [0, 1.0, -0.3],
        fov: 46,
        t,
      });
    }
    case 20:
      // S20 TWIST (timeJump, back to the present night): "Tidak ada yang
      // berubah dalam semalam. Yang berubah hanya satu hal — perhatian
      // Pak RT." — CROSS-AXIS, camera NORTH looking SOUTH down the whole
      // street; the lantern street glows behind Pak RT; he lowers the
      // sarung-telescope, realization dawning.
      return driftCam(
        fullCam({ pos: [0.5, 1.8, -26.0], look: [2.6, 1.2, -16.0], fov: 50 }),
        u,
        { push: 0.1, fovDelta: -1.0 },
      );
    case 21:
      // S21 closing wide: "Enam puluh dua hari lagi, Ramadan tiba. Dan
      // kampung ini... sudah mulai menyambutnya." — parallax reveal of
      // the glowing lantern street, the minaret in the far field,
      // villagers hanging the last lampions.
      return parallaxRevealShot({
        subject: [0, 1.6, -19.0],
        startPos: [-1.8, 1.8, -12.0],
        endPos: [1.8, 1.8, -12.0],
        progress: u,
        fov: 52,
        t,
      });
    case 22: {
      // S22 final button, pull-back: "[chuckles] Kalau begitu... saya
      // pasang satu lampion lagi. Biar genap." — Pak RT hangs one more
      // ketupat lampion on his gate, chuckling; the camera pulls back to
      // the whole lantern street. Last frame = the street, NO fade.
      const k = glide(u);
      return {
        pos: [lerp(2.5, 1.5, k), lerp(1.7, 2.1, k), lerp(-12.5, -10.5, k)],
        look: [2.8, 1.4, -16.0],
        fov: lerp(50, 55, k),
        roll: 0,
      };
    }
    default:
      return fullCam({ pos: [0.6, 1.5, -13.2], look: [2.5, 1.6, -16.0], fov: 46 });
  }
}

/** Frame-based camera evaluation: resolves the shot, then `cameraFor`. */
export function evalCam(f: number): Cam {
  return cameraFor(shotAt(SHOTS, f).id, f);
}

export function lowHeroPreviewCam(): Cam {
  return fullCam({ pos: [0.6, 1.5, -13.2], look: [2.5, 1.6, -16.0], fov: 46 });
}
