// Story timeline, 20 dynamic Camera Grammar v3.3 shots, rack-focus DoF stops,
// & impact kicks for "Gosip yang Diulang Tiga Kali Jadi Terasa Benar"
// (`gosip-tiga-kampung`, 57.22s @ 30fps = 1717f).
//
// Shot boundaries are locked to `voice/words.json` (171 words, verified
// against `voice/lines.json` by `qa_lipsync.mjs`, incl. the two standalone
// "—" tokens): every shot starts on the first word of its phrase and ends
// on the next shot's first word, so inter-beat pauses ride on the outgoing
// shot's tail. Two-shot beats split at a clause boundary (see SHOT_BEATS):
//   beat 1 -> shots 1-2 (split at "Satu"), beat 2 -> 3,
//   beat 3 -> 4-5 (split at "Mahal"), beat 4 -> 6, beat 5 -> 7-8
//   (split at "Gila,"), beat 6 -> 9, beat 7 -> 10-11 (split at "Makanya"),
//   beat 8 -> 12, beat 9 -> 13-14 (split at "dan"), beat 10 -> 15-16
//   (split at "otak"), beat 11 -> 17-18 (split at "padahal"),
//   beat 12 -> 19-20 (split at "Warga").
//
// Rule B (L040): every shot declares `transition` — `dissolve` (12f) on a
// location/subject change, `cut` ONLY on the same subject with a shot-size
// and/or angle change, paired with camera movement inside the incoming shot.
// Golden afternoon sun az -18 / el 16 (L020), 2D-welded handheld props only
// (phone / sarung / kunci mobil / dompet live in `world.ts` via `HeldProp`,
// never a 3D socket), zero green-white signboards. Shots 13-16 drive the
// `createGossipTruthMeterRig` diorama (sentence belt orbits, truth meter
// 1 -> 2 -> 3, Hasher 1977 graph 4,2 -> 4,6 -> 4,7) via `cutawayBrollShot` /
// `orbitArcShot` / `lowRevealShot`.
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
  dutchReactionShot,
  followTrackShot,
  fullCam,
  lowRevealShot,
  macroInsertShot,
  orbitArcShot,
  overShoulderShot,
  parallaxRevealShot,
  shotAt,
  speakerCloseShot,
  twoShotDialogue,
} from "../../core/camera";
import { WordTiming } from "../../core/Subtitles";
import {
  BU_SITI_BALAI_BASE,
  BU_SITI_BASE,
  CUTAWAY_CORE,
  PAK_RT_BALAI_BASE,
  PAK_RT_TERAS_BASE,
  PAK_UDIN_BALAI_BASE,
  PAK_UDIN_RONDA_BASE,
  PAK_UDIN_WALK_END,
  PAK_UDIN_WALK_START,
  PHONE_DOCK_POS,
  WARGA_RONDA_BASE,
} from "./breakdown";
import rawWords from "./voice/words.json";

export const TOTAL = 1717; // 57.22s @ 30fps (voice.wav is 57.22s)
export const TOTAL_FRAMES = TOTAL;
export const WORDS = rawWords as WordTiming[];

/** Shot id -> script beat id (12 beats, 20 shots). */
export const SHOT_BEATS: Record<number, number> = {
  1: 1, 2: 1, 3: 2, 4: 3, 5: 3, 6: 4, 7: 5, 8: 5, 9: 6, 10: 7,
  11: 7, 12: 8, 13: 9, 14: 9, 15: 10, 16: 10, 17: 11, 18: 11, 19: 12, 20: 12,
};

/** Cutaway chamber centre (breakdown CUTAWAY_CORE = [0, 1.35, 140]). */
export const CUTAWAY_Z = 140;

const SUN_AZ = -18; // L020: golden afternoon sun, az -18 deg, el 16 deg
const SUN_EL = 16;

export const SHOTS: ShotSpec[] = [
  { id: 1, a: 0, b: 87, light: "golden", scene: "warung_bu_siti", subject: "warung_bu_siti", sunAz: SUN_AZ, sunEl: SUN_EL },
  { id: 2, a: 87, b: 130, light: "golden", scene: "warung_bu_siti", subject: "bu_siti", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "dissolve", dissolveFrames: 12 },
  { id: 3, a: 130, b: 301, light: "golden", scene: "warung_bu_siti", subject: "bu_siti", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "cut" },
  { id: 4, a: 301, b: 392, light: "golden", scene: "warung_bu_siti", subject: "bu_siti", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "cut" },
  { id: 5, a: 392, b: 450, light: "golden", scene: "warung_bu_siti", subject: "bu_siti", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "cut" },
  { id: 6, a: 450, b: 580, light: "golden", scene: "pos_ronda", subject: "pak_udin", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "dissolve", dissolveFrames: 12 },
  { id: 7, a: 580, b: 648, light: "golden", scene: "pos_ronda", subject: "pak_udin_warga", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "dissolve", dissolveFrames: 12 },
  { id: 8, a: 648, b: 682, light: "golden", scene: "pos_ronda", subject: "pak_udin", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "dissolve", dissolveFrames: 12 },
  { id: 9, a: 682, b: 814, light: "golden", scene: "pos_ronda", subject: "hp_grup_rt", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "dissolve", dissolveFrames: 12 },
  { id: 10, a: 814, b: 887, light: "golden", scene: "pos_ronda", subject: "pak_udin", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "dissolve", dissolveFrames: 12 },
  { id: 11, a: 887, b: 925, light: "golden", scene: "pos_ronda", subject: "pak_udin", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "cut" },
  { id: 12, a: 925, b: 1023, light: "golden", scene: "teras_pak_rt", subject: "pak_rt", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "dissolve", dissolveFrames: 12 },
  { id: 13, a: 1023, b: 1102, light: "night", scene: "cutaway_gosip", subject: "meter_kebenaran", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "dissolve", dissolveFrames: 12 },
  { id: 14, a: 1102, b: 1151, light: "night", scene: "cutaway_gosip", subject: "meter_kebenaran", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "cut" },
  { id: 15, a: 1151, b: 1371, light: "night", scene: "cutaway_gosip", subject: "kalimat_berputar", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "dissolve", dissolveFrames: 12 },
  { id: 16, a: 1371, b: 1439, light: "night", scene: "cutaway_gosip", subject: "kalimat_berputar", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "cut" },
  { id: 17, a: 1439, b: 1565, light: "golden", scene: "balai_warga", subject: "pak_rt_warga", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "dissolve", dissolveFrames: 12 },
  { id: 18, a: 1565, b: 1613, light: "golden", scene: "balai_warga", subject: "pak_rt", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "dissolve", dissolveFrames: 12 },
  { id: 19, a: 1613, b: 1670, light: "golden", scene: "balai_warga", subject: "bu_siti", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "dissolve", dissolveFrames: 12 },
  { id: 20, a: 1670, b: TOTAL, light: "golden", scene: "balai_warga", subject: "balai_warga", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "dissolve", dissolveFrames: 12 },
];

export const KICKS: Kick[] = [
  { t: 13.08, amp: 0.05, dur: 7 }, // Crash zoom: "Mahal katanya, dari pasar kota!"
  { t: 21.6, amp: 0.04, dur: 6 }, // Dutch: "Gila, kaya mendadak dia!"
  { t: 52.18, amp: 0.045, dur: 7 }, // Crash zoom: "padahal tidak satu pun benar!"
];

/** Pak Udin's true walking position during shot 6 (L023: the follow-track
 *  camera in `cameraFor` tracks THIS — never a drifted phantom base). */
export function udinWalkPos(f: number): [number, number, number] {
  const s = SHOTS[5];
  const u = clamp01((f - s.a) / Math.max(1, s.b - s.a));
  return [
    PAK_UDIN_WALK_START[0] + (PAK_UDIN_WALK_END[0] - PAK_UDIN_WALK_START[0]) * u,
    0,
    PAK_UDIN_WALK_START[2] + (PAK_UDIN_WALK_END[2] - PAK_UDIN_WALK_START[2]) * u,
  ];
}

export const DOF_STOPS: DofStop[] = [
  { f: 0, cInf: 11.0, focus: () => [3.2, 1.5, -4.2] },
  { f: 87, cInf: 14.5, focus: () => [BU_SITI_BASE[0], 1.45, BU_SITI_BASE[2]] },
  { f: 130, cInf: 10.5, focus: () => [3.2, 1.4, -4.0] },
  { f: 301, cInf: 15.5, focus: () => [BU_SITI_BASE[0], 1.45, BU_SITI_BASE[2]] },
  { f: 392, cInf: 15.0, focus: () => [BU_SITI_BASE[0], 1.45, BU_SITI_BASE[2]] },
  { f: 450, cInf: 14.0, focus: (f) => { const p = udinWalkPos(f); return [p[0], 1.35, p[2]]; } },
  { f: 580, cInf: 12.5, focus: () => [0, 1.35, -18.55] },
  { f: 648, cInf: 14.0, focus: () => [PAK_UDIN_RONDA_BASE[0], 1.45, PAK_UDIN_RONDA_BASE[2]] },
  { f: 682, cInf: 15.5, focus: () => [PHONE_DOCK_POS[0], PHONE_DOCK_POS[1], PHONE_DOCK_POS[2]] },
  { f: 814, cInf: 14.5, focus: () => [PAK_UDIN_RONDA_BASE[0], 1.45, PAK_UDIN_RONDA_BASE[2]] },
  { f: 887, cInf: 14.0, focus: () => [PAK_UDIN_RONDA_BASE[0], 1.45, PAK_UDIN_RONDA_BASE[2]] },
  { f: 925, cInf: 14.5, focus: () => [PAK_RT_TERAS_BASE[0], 1.45, PAK_RT_TERAS_BASE[2]] },
  { f: 1023, cInf: 10.5, focus: () => [CUTAWAY_CORE[0], 1.35, CUTAWAY_CORE[2]] },
  { f: 1102, cInf: 12.0, focus: () => [CUTAWAY_CORE[0], 1.5, CUTAWAY_CORE[2]] },
  { f: 1151, cInf: 11.0, focus: () => [1.6, 0.9, CUTAWAY_Z] },
  { f: 1371, cInf: 10.0, focus: () => [CUTAWAY_CORE[0], 1.1, CUTAWAY_CORE[2]] },
  { f: 1439, cInf: 12.5, focus: () => [0, 1.35, -22.7] },
  { f: 1565, cInf: 14.5, focus: () => [PAK_RT_BALAI_BASE[0], 1.45, PAK_RT_BALAI_BASE[2]] },
  { f: 1613, cInf: 14.5, focus: () => [BU_SITI_BALAI_BASE[0], 1.45, BU_SITI_BALAI_BASE[2]] },
  { f: 1670, cInf: 10.5, focus: () => [0, 1.1, -22.5] },
];

export function cameraFor(shotId: number, f: number): Cam {
  const s = SHOTS.find((x) => x.id === shotId) ?? SHOTS[0];
  const u = clamp01((f - s.a) / Math.max(1, s.b - s.a));
  const t = f / FPS;

  switch (shotId) {
    case 1:
      // Parallax reveal: lateral slide past the gang foreground onto Warung Bu Siti.
      return parallaxRevealShot({
        subject: [3.2, 1.5, -4.2],
        startPos: [-0.9, 1.9, 2.2],
        endPos: [0.4, 1.85, 1.4],
        progress: u,
        fov: 50,
        t,
      });
    case 2:
      // Low reveal: Bu Siti leaning in, whispering, hand half-covering her mouth.
      // Camera from the street front-left so the warung saung never blocks her.
      return lowRevealShot({
        subject: BU_SITI_BASE,
        camOffset: [-0.9, 0, 2.6],
        height: 0.7,
        fov: 46,
        rollDeg: 0,
        progress: u,
      });
    case 3:
      // Crane sweep down over the warung: etalase, kerupuk jars, folded sarung.
      return craneSweepShot({
        focusPoint: [3.2, 1.2, -4.0],
        startPos: [0.2, 4.2, 0.5],
        endPos: [1.4, 2.2, -0.6],
        progress: u,
        fovStart: 52,
        fovEnd: 46,
        t,
      });
    case 4:
      // Speaker close-up: Bu Siti shows off the sarung — MCU, dist 2.6 (L027:
      // head + kerudung fully in frame at u=0 AND u=1). L046/D6: the first
      // build used sideOffset -1.2, which pushed her pointing hand + the
      // sarung prop off the right frame edge (R1: a sliver of red at the
      // edge). More frontal (-0.6) + enlarged sarung prop keeps the prop
      // inside the frame.
      return speakerCloseShot({
        speakerBase: BU_SITI_BASE,
        sideOffset: -0.6,
        dist: 2.6,
        fov: 36,
        progress: u,
        push: 0.2,
        t,
      });
    case 5:
      // Crash zoom on "Mahal katanya!" — toFov 36 + pull 0.2 (L025: the ep07
      // 30 + 0.28 combo cropped the face at both edges; this combo does not).
      return crashZoomShot({
        target: [BU_SITI_BASE[0], 1.45, BU_SITI_BASE[2]],
        fromPos: [1.6, 1.5, -1.0],
        fromFov: 54,
        toFov: 36,
        pullFraction: 0.2,
        progress: u,
        snapEndU: 0.22,
        rollDeg: 3.8,
        t,
      });
    case 6: {
      // Follow track: Pak Udin GENUINELY WALKS down the gang to the pos ronda
      // (L023) — the camera tracks `udinWalkPos(f)`, his true position, with
      // zero drift on a fixed base. Shot life comes from swayAmp + squash +
      // pose cycling, never from a phantom dolly.
      const ap = udinWalkPos(f);
      return followTrackShot({
        actorPos: [ap[0], 0, ap[2]],
        offset: [1.3, 1.5, 2.6],
        lookOffset: [0, 1.3, -0.5],
        fov: 44,
        swayAmp: 0.012,
        t,
      });
    }
    case 7:
      // Two-shot dialogue: Pak Udin brandishes the car keys at the ronda warga.
      return twoShotDialogue({
        leftChar: PAK_UDIN_RONDA_BASE,
        rightChar: WARGA_RONDA_BASE,
        fov: 46,
        t,
      });
    case 8:
      // Dutch reaction: Pak Udin "kaya mendadak dia!" — warga laughing behind.
      return dutchReactionShot({
        subjectHead: [PAK_UDIN_RONDA_BASE[0], 1.48, PAK_UDIN_RONDA_BASE[2]],
        sideOffset: 1.3,
        dist: 2.45,
        fov: 38,
        rollDeg: 3.4,
        t,
      });
    case 9:
      // Macro insert: the RT-group chat phone — a STANDALONE 3D phone on a
      // dock (L041), NOT the 2D phone welded to Pak Udin's hand. The first
      // build aimed this macro at the actor's chest ([-0.6, 1.15, -18.2],
      // offset 1.14 m) and the actor card filled the frame — extreme
      // close-up of Pak Udin's face, no phone anywhere (R1 D1). The docked
      // phone is 0.44 m tall at ~1.1 m, fov 35 — the screen fills ~60% of
      // frame height (L024), same geometry as the champion's phone macros.
      // The macro approaches from +x (offset +0.46) — the dock stands on
      // the right shoulder, so nothing (lamp, sign, trash can) intrudes
      // into the narrow macro frame.
      return driftCam(
        fullCam(
          macroInsertShot({
            target: [PHONE_DOCK_POS[0], PHONE_DOCK_POS[1], PHONE_DOCK_POS[2]],
            offset: [0.46, 0.06, 0.98],
            fov: 35,
          }),
        ),
        u,
        { push: 0.1, fovDelta: -1.6 },
      );
    case 10:
      // Speaker close-up: Pak Udin reads the phone — HP 2D-welded in hand (L019).
      return speakerCloseShot({
        speakerBase: PAK_UDIN_RONDA_BASE,
        sideOffset: 1.2,
        dist: 2.5,
        fov: 36,
        progress: u,
        push: 0.2,
        t,
      });
    case 11:
      // Over the shoulder of the ronda warga to Pak Udin. Lone anchor (L026:
      // distBack 1.35 passes for a lone shoulder; a crowd would need >= 4.0).
      return driftCam(
        fullCam(
          overShoulderShot({
            anchor: WARGA_RONDA_BASE,
            subject: [PAK_UDIN_RONDA_BASE[0], 0.35, PAK_UDIN_RONDA_BASE[2]],
            shoulderSide: -1,
            distBack: 1.35,
            height: 1.9,
            fov: 42,
          }),
        ),
        u,
        { push: 0.2, fovDelta: -1.5 },
      );
    case 12:
      // Speaker close-up: Pak RT's shadow on the terrace first, then his face —
      // "masa sih saya menang lotre?" Camera looks at the detailed house
      // FRONT behind him (L033), never a bare side wall.
      return speakerCloseShot({
        speakerBase: PAK_RT_TERAS_BASE,
        sideOffset: 1.6,
        dist: 2.5,
        fov: 36,
        progress: u,
        push: 0.2,
        t,
      });
    case 13:
      // Cutaway B-roll orbit: the sentence belt turns, the truth meter climbs.
      // L043/D3: the first build orbited the WHOLE 4.2 m rig from 5.4 m with
      // look y=1.8 — a 9:16 frame cannot fit a wide rig whole, so the rig
      // sat in the bottom half with ~40% empty top (and the gapura beam cut
      // across the upper third). Portrait cutaways frame a SLICE: this shot
      // is the belt + meter slice (centre x=-0.35, look y=1.5 = rig centre),
      // so the rig fills the frame vertically with the beam near the top edge.
      return cutawayBrollShot({
        center: [-0.35, 1.05, CUTAWAY_Z],
        radius: 5.0,
        height: 0.55,
        arcStartRad: -0.35,
        arcEndRad: 0.15,
        fov: 50,
        progress: u,
      });
    case 14:
      // Orbit arc continues around the meter at full level 3, sentence glaring.
      // L043: reframed like S13 (radius 5.2, look y=1.7) instead of the
      // first build's high orbit (look y=2.65) that cropped the rig.
      return orbitArcShot({
        center: CUTAWAY_CORE,
        radius: 5.2,
        height: 1.2,
        startDeg: -30,
        endDeg: 25,
        progress: u,
        fov: 48,
        lookYOffset: 0.35,
        t,
      });
    case 15:
      // Cutaway B-roll orbit: HASHER 1977 + graph 4,2 -> 4,6 -> 4,7 lights up.
      // L043/D4: the first build centred the whole rig, so the graph sat at
      // the right frame edge as a cut-off white card. This shot is the
      // GRAPH slice (centre x=+0.85): graph + HASHER label + belt, all inside.
      return cutawayBrollShot({
        center: [0.85, 1.05, CUTAWAY_Z],
        radius: 5.0,
        height: 0.55,
        arcStartRad: 0.25,
        arcEndRad: 0.55,
        fov: 48,
        progress: u,
      });
    case 16:
      // Low reveal inside the chamber: the sentence belt blazes at full brightness.
      return lowRevealShot({
        subject: CUTAWAY_CORE,
        camOffset: [2.5, 0, 5.2],
        height: 0.85,
        fov: 48,
        rollDeg: -2.3,
        progress: u,
      });
    case 17:
      // Two-shot confrontation at the balai: Bu Siti (sarung) + Pak Udin (keys)
      // frame Pak RT standing in the middle; warga lotre behind with the paper.
      return twoShotDialogue({
        leftChar: BU_SITI_BALAI_BASE,
        rightChar: PAK_UDIN_BALAI_BASE,
        fov: 42,
        t,
      });
    case 18:
      // Crash zoom on Pak RT: "tidak satu pun benar!" — toFov 36 + pull 0.2.
      return crashZoomShot({
        target: [PAK_RT_BALAI_BASE[0], 1.45, PAK_RT_BALAI_BASE[2]],
        fromPos: [0.9, 1.5, -19.9],
        fromFov: 54,
        toFov: 36,
        pullFraction: 0.2,
        progress: u,
        snapEndU: 0.22,
        rollDeg: 3.8,
        t,
      });
    case 19:
      // Speaker close-up: Bu Siti protests, hand on hip — "itu tidak benar!"
      return speakerCloseShot({
        speakerBase: BU_SITI_BALAI_BASE,
        sideOffset: -1.2,
        dist: 2.5,
        fov: 36,
        progress: u,
        push: 0.2,
        t,
      });
    default: {
      // Shot 20: crane lifts away from the balai as the warga shrug in unison.
      return craneSweepShot({
        focusPoint: [0, 1.1, -22.5],
        startPos: [0.8, 4.8, -14.0],
        endPos: [0.2, 2.2, -18.6],
        progress: u,
        fovStart: 52,
        fovEnd: 46,
        t,
      });
    }
  }
}

/** Frame-based camera evaluation: resolves the shot, then `cameraFor`. */
export function evalCam(f: number): Cam {
  return cameraFor(shotAt(SHOTS, f).id, f);
}

export function lowHeroPreviewCam(): Cam {
  return lowRevealShot({ subject: BU_SITI_BASE, camOffset: [-1.1, 0, 2.8], height: 0.55, fov: 62 });
}
