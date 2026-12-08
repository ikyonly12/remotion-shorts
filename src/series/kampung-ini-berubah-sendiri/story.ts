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
// GEOMETRY — VERIFIED 2026-12-08 (Fase 2) against the REAL
// `createVillageStreet` replay (seed 366353): hero lot RIGHT pos
// [5.55, 0, -16.0] rotY -PI/2 (front faces WEST); the street leaves the
// lot EMPTY and world.ts builds the house (createModularBuilding
// house_limasan, merged box x 4.02..10.89, z -18.83..-13.17, h 5.78).
// Pondok wall east face x -3.74 (h 2.92); utility poles x -2.62, z -20 /
// -6 / 8. Tenda takjil [-3.2, -18.4] (moved 1.6 m south from the Fase 1
// [-3.2, -20.0] — the z -20 pole pierced the old canopy); tempat wudu
// [-3.3, -22.0] (moved east from [-3.8, -23.5], which was inside the
// wall, then 1.5 m south in preflight #2 with the gerbang move). Pak RT
// stands at the gate [3.0, -16.0] — 0.5 m east of the lampion
// [2.5, -16.4], so the S3 lampion close-up and the S7 bedug macro both
// clear the 0.5 m G9 macro clearance. Pos ronda + bedug north on the
// east shoulder [bedug 4.0, -24.0; post 6.2, -24.6]; tenda takjil
// [-3.2, -18.4] against the pondok wall; gerbang pondok [-2.8, -24.5]
// (north gate, filmed in S5/S21 — NOT in S8).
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
        fullCam({ pos: [0.6, 1.5, -13.2], look: [2.5, 1.6, -16.4], fov: 46 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 2:
      // S2 MCU: "Pagi itu, Pak RT membuka pintu —" — Pak RT at the gate,
      // the lampion swinging beside him. Camera south-west on the road.
      // [FIX 2026-12-08 preflight #2 (shot contrast): the camera was
      // (0.4, 1.55, -14.2) fov 42 — the S1->S2 cut (size x1.27, angle
      // 25 deg) and the S2->S3 cut (size x1.03, angle 25 deg) both read
      // as the same shot. The camera moved WEST to (-0.5, -14.2) and the
      // fov tightened to 32: the azimuth swings 32 deg from S1 and 32
      // deg back to S3, so both cuts are felt; the lampion reads at the
      // left edge, Pak RT centre-right. Face rays clear gatePostN.]
      return driftCam(
        fullCam({ pos: [-0.5, 1.55, -14.2], look: [PAK_RT_BASE[0], 1.45, PAK_RT_BASE[2]], fov: 32 }),
        u,
        { push: 0.1, fovDelta: -0.5 },
      );
    case 3:
      // S3 lampion close-up: "dan menemukan satu lampion ketupat
      // tergantung di pagarnya." — the woven ketupat lantern fills the
      // frame; Pak RT's shoulder at the right edge, reaching toward it.
      // NOT a macroInsertShot: the lampion is 0.5 m from Pak RT's base,
      // and the shot wants them together (G9 macro is for standalone
      // props only). Camera (1.2, 1.6, -14.0) looks at (2.6, 1.6, -16.4)
      // so the lampion [2.5, -16.4] sits centre-left and Pak RT [3.0, -16]
      // reads at the right edge: at 2.4 m, fov 44 gives a 12.7 deg
      // half-width and Pak RT sits at 9.5 deg off-centre (0.75 NDC).
      return driftCam(
        fullCam({ pos: [1.2, 1.6, -14.0], look: [2.6, 1.6, -16.4], fov: 44 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 4:
      // S4 crash-zoom shock: "[gasps] Loh... kemarin pagar saya masih
      // kosong!" — camera snaps from fov 54 to 36 on his gasp. [FIX
      // 2026-12-08 preflight: fromPos was (1.0, 1.5, -13.5) — the
      // +0.35 m face-edge ray grazed gatePostN at the snap start
      // (f234); moved 0.3 m west so the ray clears by 0.16 m.]
      return crashZoomShot({
        target: [PAK_RT_BASE[0], 1.45, PAK_RT_BASE[2]],
        fromPos: [0.7, 1.5, -13.5],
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
      // S7 macro insert: the bedug. "Bedug di pos ronda." — camera DUE
      // WEST of the bedug looking east (2.55 m); the bedug's west skin
      // reads FACE-ON, centred, with the rope lacing + stand in frame
      // and the pos ronda behind it. [FIX 2026-12-08 pre-viz: the Fase 1
      // offset [0, 0.5, -2.5] (due south) showed a FEATURELESS brown
      // blur — the skin faces west and the drum's side had no detail.
      // FIX 2026-12-08 preflight: the SW offset [-2.0, 0.5, -1.5] still
      // aimed at the drum's CENTRE (4.0, 1.0, -24.0), which sits INSIDE
      // the drum's own AABB — the occlusion gate casts its face rays
      // around the LOOK point, so it failed the macro as a hidden face
      // (only `sign:` boxes are exempt). The target is now 0.4 m WEST
      // of the skin (3.05, 0.65, -24.0) with a due-west offset, so every
      // gate ray clears the drum's AABB and the skin stays centred (it
      // lies on the camera axis, 0.4 m behind the look point).] Macro
      // target is 0.69 m from the nearest hero base (PAK_RT_RONDA,
      // 0.85 m before the move) — clears the 0.5 m G9 floor; Pak RT
      // himself is at the gate, 8 m away, off-frame.
      return driftCam(
        fullCam(macroInsertShot({ target: [BEDUG_POS[0] - 0.95, 0.65, BEDUG_POS[2]], offset: [-2.55, 0.5, 0], fov: 44 })),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 8:
      // S8 tenda takjil: "Tenda takjil berdiri di ujung gang." — camera
      // on the road looking north-west at the lean-to tent against the
      // pondok wall (dressed wall: pilasters + cap + trees above it;
      // the gerbang sits 21 deg off-axis, OUT of this frame; the wudu
      // trough's south end reads at the left edge (12 deg) — a bonus
      // signature glimpse. Both read fully in the S5/S21 wides). Pak RT
      // off-frame behind the camera. [FIX 2026-12-08 pre-viz: the Fase 1/2 camera
      // (-0.6, 1.6, -15.9) put the tent's south front pole DEAD-CENTRE
      // in the frame (0.1 m from the camera->tent ray, 1.5 m from the
      // camera), blocking the tent — moved back to 6.2 m, where both
      // TAKJIL boards read and the pole is a thin tent pole. The tent
      // moved from z -20.0 to -18.4 in Fase 2 to clear the utility pole.]
      return driftCam(
        fullCam({ pos: [0.5, 1.7, -13.5], look: [TENDA_TAKJIL_POS[0], 1.2, TENDA_TAKJIL_POS[2]], fov: 46 }),
        u,
        { push: 0.1, fovDelta: -1.0 },
      );
    case 9:
      // S9 Dutch-tilt theory: "[excited] Semalam! Pasti semalam!" —
      // dutchReactionShot (recall device: Dutch tilt + squash) — Pak RT
      // points down the lantern street like it is Exhibit A. [FIX
      // 2026-12-08 preflight: sideOffset was +1.2, putting the camera
      // EAST of Pak RT (4.2, 1.48, -13.0) — inside the house AABB
      // (eave zone), so the gate failed all 5 face rays as wall-blocked.
      // FIX 2: sideOffset -1.2 put the camera on the ROAD (1.8, -13.0)
      // but the -0.35 m face-edge ray still grazed gatePostN's north
      // face (the post sits between the camera and Pak RT's west face
      // edge). sideOffset -2.2 + dist 2.0 moves the camera to
      // (0.8, 1.49, -14.0) — north-west of the post, so every face ray
      // clears it; he points north (screen-right) down the street.]
      return dutchReactionShot({
        subjectHead: [PAK_RT_BASE[0], 1.45, PAK_RT_BASE[2]],
        sideOffset: -2.2,
        dist: 2.0,
        fov: 42,
        rollDeg: 7,
        t,
      });
    case 10:
      // S10 tight CU, both arms up: "Kampung ini berubah diam-diam
      // dalam semalam!" — different ray from S9 (south, not Dutch
      // side) + tighter fov, so the cut is felt. [FIX 2026-12-08
      // preflight: pos was (1.0, 1.45, -13.8) — the +0.7 m body edge
      // sat behind gatePostN (warn); moved 0.3 m west so it clears.
      // FIX 2 (shot contrast): the S9->S10 cut read as the same shot
      // (size x1.10, angle 1 deg — the cameras sat 0.2 m apart and the
      // 7 deg dutch roll does not count: the gate reads roll in degrees
      // but Cam.roll is stored in radians, so the roll metric never
      // fires — see the coordinator report). The camera moved to
      // (0.9, -14.2) and the fov tightened 36 -> 28: the S9->S10 size
      // ratio is now x1.65, a felt push-in. Face rays clear gatePostN.]
      return driftCam(
        fullCam({ pos: [0.9, 1.45, -14.2], look: [PAK_RT_BASE[0], 1.45, PAK_RT_BASE[2]], fov: 28 }),
        u,
        { push: 0.1, fovDelta: -0.5 },
      );
    case 11: {
      // S11 NIGHT (timeJump): "Maka malam itu, Pak RT ronda." —
      // follow-track: Pak RT walks north along the road east edge from
      // the street spot [0.8, -18.0] toward the becak [1.6, -20.5].
      // The tracked position is his TRUE position each frame (L023 —
      // no phantom drift on a fixed base). [FIX 2026-12-08 preflight:
      // the offset x was +1.6, putting the camera ON THE LOT east of
      // the fence, right beside the gate leaf — leafStile1 blocked the
      // centre ray 0.67 m out (f781). Offset x -1.6 tracks on the ROAD,
      // west of the fence; the S11->S12 transition is smoother too
      // (both cameras now on the west side).]
      const px = lerp(PAK_RT_JALAN[0], 1.6, u);
      const pz = lerp(PAK_RT_JALAN[2], -20.5, u);
      return followTrackShot({
        actorPos: [px, 0, pz],
        offset: [-1.6, 1.4, 2.6],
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
      // head height (y 1.35) OVER the becak's 1.0 m top; the becak's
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
      // pointed; camera south-west, Pak RT centre with the bedug's skin
      // at the right edge, pos ronda behind. [FIX 2026-12-08 preflight:
      // the look was the BEDUG centre (4.0, 1.2, -24.0) — INSIDE the
      // drum's AABB, so the gate failed the mouth/chin rays as a hidden
      // face. The camera now looks at PAK RT's face (3.0, 1.2, -23.4)
      // (he stands at (3.0, -23.4) in world.ts, 0.35 m west of the
      // drum's AABB); the bedug's skin reads at ~8 deg off-axis.]
      return driftCam(
        fullCam({ pos: [1.8, 1.4, -21.6], look: [3.0, 1.2, -23.4], fov: 42 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 16:
      // S16 rewind cue: "Tapi bedug itu tidak menjawab. Karena
      // jawabannya ada tiga hari sebelumnya." — wider two-subject shot,
      // Pak RT waits with his ear to the bedug; the bedug says nothing.
      // The NEXT shot jumps three days back (timeJump on S17). [FIX
      // 2026-12-08 preflight: the look was (3.7, 1.2, -23.8) — INSIDE
      // the drum's AABB, same hidden-face fail as S15. Camera pulled
      // back to (0.5, 1.6, -20.0), fov 50, looking at Pak RT's face
      // (3.0, 1.2, -23.4) — the whole bedug reads at the right side
      // (6-10 deg off-axis). The S15->S16 distance nearly doubles
      // (2.5 m -> 4.2 m), a felt shot-size change.]
      return driftCam(
        fullCam({ pos: [0.5, 1.6, -20.0], look: [3.0, 1.2, -23.4], fov: 50 }),
        u,
        { push: 0.1, fovDelta: -1.0 },
      );
    case 17:
      // S17 REWIND day 1 (timeJump): "Hari pertama, satu lampion." —
      // morning mist, the gate with ONE lampion; a villager hangs it
      // while Pak RT walks past without noticing (background). [FIX
      // 2026-12-08 preflight: the look y was 1.6, putting the crown ray
      // through the gate beam (warn); lowered to 1.5 so it clears.]
      return driftCam(
        fullCam({ pos: [-1.0, 1.6, -12.5], look: [LAMPION_PAGAR_POS[0], 1.5, LAMPION_PAGAR_POS[2]], fov: 46 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 18:
      // S18 rewind day 2: "Hari kedua, dua lampion dan satu tenda." —
      // parallax reveal: the tent rising against the pondok wall, both
      // TAKJIL boards in frame, the lampion strings overhead. [FIX
      // 2026-12-08 pre-viz: the Fase 1 subject (0, 1.5, -18) put the
      // tent 23-34 deg off-axis — the shot showed an EMPTY ROAD. The
      // subject is now the tent itself; the gate lampions stay out of
      // frame and the "dua lampion" is carried by the narration + the
      // strings.]
      return parallaxRevealShot({
        subject: [TENDA_TAKJIL_POS[0], 1.2, TENDA_TAKJIL_POS[2]],
        startPos: [-1.8, 1.7, -13.0],
        endPos: [1.8, 1.7, -13.0],
        progress: u,
        fov: 50,
        t,
      });
    case 19: {
      // S19 rewind day 3: "Hari ketiga, bedug datang diangkut becak." —
      // follow-track on the BECAK (a genuinely moving subject, L023):
      // it carries the bedug up the street from [2.0, -20.5] to
      // BECAK_POS [2.6, -22.6] (2.2 m in 2.6 s — a walking push, not a
      // race); the path ends exactly at the becak's parked spot. [FIX
      // 2026-12-08 preflight: the start was [2.0, -19.5] — the becak
      // OVERLAPPED the fence post (2.2, -19.1) and the post blocked the
      // -0.35 m face-edge ray at f1536; start moved 1.0 m north. The
      // lookOffset y was 1.0 — the chin ray hit the becak's own
      // handlebar (f1593); raised to 1.2 so it clears by 0.14 m.]
      const bx = lerp(2.0, BECAK_POS[0], u);
      const bz = lerp(-20.5, BECAK_POS[2], u);
      return followTrackShot({
        actorPos: [bx, 0, bz],
        offset: [1.8, 1.4, 2.4],
        lookOffset: [0, 1.2, -0.3],
        fov: 46,
        t,
      });
    }
    case 20:
      // S20 TWIST (timeJump, back to the present night): "Tidak ada yang
      // berubah dalam semalam. Yang berubah hanya satu hal — perhatian
      // Pak RT." — CROSS-AXIS, camera NORTH looking SOUTH down the whole
      // street; the lantern street glows behind Pak RT; he lowers the
      // sarung-telescope, realization dawning. [FIX 2026-12-08
      // preflight: the look was (2.6, 1.2, -16.0) — the crown ray hit
      // the gate lampion (moved north to -16.4, now on the S20 ray) and
      // the mouth ray grazed the gate leaf's modelled slat (the gate's
      // parser ignores the leaf's rotation, so the slat reads as a flat
      // panel at z -16.51). FIX 2: the look (3.0, 1.0, -16.0) put the
      // centre ray ON the south fence post (2.2, -19.1) — the ray
      // crosses the fence line exactly at the post. The look is now
      // (2.8, 1.45, -16.0), Pak RT's face height 0.2 m west of his
      // face: every face ray passes above the leaf slat (chin clears
      // by 0.07 m), east of the lampion, and north of the south fence
      // post (crossing the fence line at z -18.6, above the rails).]
      return driftCam(
        fullCam({ pos: [0.5, 1.8, -26.0], look: [2.8, 1.45, -16.0], fov: 50 }),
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
      // [FIX 2026-12-08 preflight: the pull-back was (2.5, 1.7, -12.5)
      // -> (1.5, 2.1, -10.5) — at the end the -0.35 m face edge sat
      // behind gatePostN (f2040/f2069). FIX 2: the look was (2.8, 1.4,
      // -16.0), 0.2 m west of Pak RT's face, which put the face-edge
      // rays on the post's line — the look is now his face
      // (3.0, 1.4, -16.0), and the end moved east to (1.5, -10.5) so
      // the end rays clear the post by 0.07-0.14 m. Start moved west
      // to (2.0, -12.5) (also smoother from S21's end at (1.8, -12.0)).]
      const k = glide(u);
      return {
        pos: [lerp(2.0, 1.5, k), lerp(1.7, 2.1, k), lerp(-12.5, -10.5, k)],
        look: [3.0, 1.4, -16.0],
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
