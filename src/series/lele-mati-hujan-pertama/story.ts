// Story timeline, 23 Camera Grammar v3.3 shots, DoF stops (incl. the "Kolamnya
// tidak." rack-focus punchline) & impact kicks for "Tujuh Ratus Lele Mati
// Subuh Itu, Satu Kampung Bilang Santet" (`lele-mati-hujan-pertama`,
// 63.0 s @ 30 fps = 1890f).
//
// TIMING: `voice/words.json` is the REAL ElevenLabs timing (Voice Direction
// v2, 153 words, last word ends 62.977 s). Every shot starts on the first
// word of its phrase / line (see BLUEPRINT.md for the sync matrix); the
// inter-line pauses ride on the outgoing shot's tail.
//
// Rule B (L040): `dissolve` on every location / subject / time change (8f in
// the same location, 12f across locations or time jumps); `cut` ONLY on the
// same subject with a shot-size + angle change and a camera move inside the
// incoming shot (cutaway shots 15-17, Mas Jali 19, macro 22).
// L121: a DofStop sits at every scene change (shots 11, 14, 18, 21).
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
  followTrackShot,
  fullCam,
  macroInsertShot,
  orbitArcShot,
  parallaxRevealShot,
  rackFocusDof,
  shotAt,
  speakerCloseShot,
  twoShotDialogue,
} from "../../core/camera";
import { WordTiming } from "../../core/Subtitles";
import {
  BAMBANG_BASE,
  BU_NARTI_BASE,
  BU_NARTI_YARD_BASE,
  CUTAWAY_CORE,
  DUKUN_BASE,
  GOSIP_A_BASE,
  GOSIP_C_BASE,
  JALI_BASE,
  KIPAS_POS,
  MBAH_KARTO_BASE,
} from "./breakdown";
import rawWords from "./voice/words.json";

export const TOTAL = 1890; // 63.0 s @ 30 fps (ceil(62.977 s x 30))
export const TOTAL_FRAMES = TOTAL;
export const WORDS = rawWords as WordTiming[];

/** Shot id -> StoryBeat id (breakdown.ts, 13 beats, 23 shots). */
export const SHOT_BEATS: Record<number, number> = {
  1: 1, 2: 1, 3: 1, 4: 2, 5: 3, 6: 4, 7: 4, 8: 5, 9: 5, 10: 6, 11: 7, 12: 8,
  13: 8, 14: 9, 15: 9, 16: 10, 17: 10, 18: 11, 19: 11, 20: 11, 21: 12, 22: 12, 23: 13,
};

export const CUTAWAY_Z = CUTAWAY_CORE[2];
export const SUN_AZ = -24; // low cool dawn sun
export const SUN_EL = 9;

const S = { sunAz: SUN_AZ, sunEl: SUN_EL };

export const SHOTS: ShotSpec[] = [
  { id: 1, a: 0, b: 48, light: "moody", scene: "jalan_kolam", subject: "kolam_bambang", ...S },
  { id: 2, a: 48, b: 103, light: "moody", scene: "jalan_kolam", subject: "pak_bambang", ...S, transition: "dissolve", dissolveFrames: 8 },
  { id: 3, a: 103, b: 156, light: "moody", scene: "jalan_kolam", subject: "kerumunan_warga", ...S, transition: "dissolve", dissolveFrames: 8 },
  { id: 4, a: 156, b: 293, light: "moody", scene: "jalan_kolam", subject: "bu_narti", ...S, transition: "dissolve", dissolveFrames: 8 },
  { id: 5, a: 293, b: 386, light: "moody", scene: "jalan_kolam", subject: "pak_bambang", ...S, transition: "dissolve", dissolveFrames: 8 },
  { id: 6, a: 386, b: 494, light: "moody", scene: "jalan_kolam", subject: "dukun", ...S, transition: "dissolve", dissolveFrames: 8 },
  { id: 7, a: 494, b: 530, light: "moody", scene: "jalan_kolam", subject: "kolam_bambang", ...S, transition: "dissolve", dissolveFrames: 8 },
  { id: 8, a: 530, b: 622, light: "night", scene: "jalan_kolam", subject: "hujan_malam", ...S, transition: "dissolve", dissolveFrames: 8, timeJump: true },
  { id: 9, a: 622, b: 688, light: "night", scene: "jalan_kolam", subject: "pak_bambang_tidur", ...S, transition: "dissolve", dissolveFrames: 8 },
  { id: 10, a: 688, b: 761, light: "moody", scene: "jalan_kolam", subject: "gosip_warga", ...S, transition: "dissolve", dissolveFrames: 8, timeJump: true },
  { id: 11, a: 761, b: 852, light: "moody", scene: "halaman_karto", subject: "mbah_karto", ...S, transition: "dissolve", dissolveFrames: 12 },
  { id: 12, a: 852, b: 915, light: "moody", scene: "halaman_karto", subject: "bu_narti_yard", ...S, transition: "dissolve", dissolveFrames: 8 },
  { id: 13, a: 915, b: 1028, light: "moody", scene: "halaman_karto", subject: "mbah_karto_bicara", ...S, transition: "dissolve", dissolveFrames: 8 },
  { id: 14, a: 1028, b: 1119, light: "night", scene: "cutaway_kolam", subject: "irisan_dingin", ...S, transition: "dissolve", dissolveFrames: 12 },
  { id: 15, a: 1119, b: 1195, light: "night", scene: "cutaway_kolam", subject: "irisan_dingin", ...S, transition: "cut" },
  { id: 16, a: 1195, b: 1268, light: "night", scene: "cutaway_kolam", subject: "irisan_dingin", ...S, transition: "cut" },
  { id: 17, a: 1268, b: 1345, light: "night", scene: "cutaway_kolam", subject: "irisan_dingin", ...S, transition: "cut" },
  { id: 18, a: 1345, b: 1464, light: "moody", scene: "jalan_kolam", subject: "mas_jali", ...S, transition: "dissolve", dissolveFrames: 12 },
  { id: 19, a: 1464, b: 1569, light: "moody", scene: "jalan_kolam", subject: "mas_jali", ...S, transition: "cut" },
  { id: 20, a: 1569, b: 1645, light: "moody", scene: "jalan_kolam", subject: "pak_bambang_sadar", ...S, transition: "dissolve", dissolveFrames: 8 },
  { id: 21, a: 1645, b: 1739, light: "moody", scene: "halaman_karto", subject: "kipas_jimat", ...S, transition: "dissolve", dissolveFrames: 12 },
  { id: 22, a: 1739, b: 1847, light: "moody", scene: "halaman_karto", subject: "kipas_jimat", ...S, transition: "cut" },
  { id: 23, a: 1847, b: TOTAL, light: "moody", scene: "halaman_karto", subject: "bu_narti_mbah", ...S, transition: "dissolve", dissolveFrames: 8 },
];

export const KICKS: Kick[] = [
  { t: 4.67, amp: 0.04, dur: 6 }, // "ini SANTET!" (santet! @ 4.67 s)
  { t: 22.57, amp: 0.03, dur: 6 }, // "Kolamnya TIDAK." punch (tidak. @ 22.57 s)
  { t: 62.77, amp: 0.04, dur: 6 }, // closing "di MANA?" (mana? @ 62.77 s)
];

const BAMBANG_HEAD: [number, number, number] = [BAMBANG_BASE[0], 1.45, BAMBANG_BASE[2]];
const POND_FOCUS: [number, number, number] = [5.2, 0.4, -3.8];

export const DOF_STOPS: DofStop[] = [
  { f: 0, cInf: 11.0, focus: () => [5.7, 0.4, -4.6] },
  { f: 48, cInf: 14.5, focus: () => BAMBANG_HEAD },
  { f: 103, cInf: 10.5, focus: () => [-0.3, 1.4, -4.6] },
  { f: 156, cInf: 14.5, focus: () => [BU_NARTI_BASE[0], 1.45, BU_NARTI_BASE[2]] },
  { f: 293, cInf: 14.5, focus: () => BAMBANG_HEAD },
  { f: 386, cInf: 13.0, focus: () => [DUKUN_BASE[0], 1.2, DUKUN_BASE[2]] },
  { f: 494, cInf: 12.0, focus: () => [5.0, 0.4, -3.2] },
  { f: 530, cInf: 10.5, focus: () => [5.4, 0.45, -4.0] },
  { f: 622, cInf: 12.5, focus: () => [BAMBANG_BASE[0], 0.9, BAMBANG_BASE[2]] },
  rackFocusDof({ fromTarget: [BAMBANG_BASE[0], 0.9, BAMBANG_BASE[2]], toTarget: POND_FOCUS, startF: 648, endF: 668, cInf: 10.5 }),
  { f: 688, cInf: 12.0, focus: () => [0.1, 1.3, -9.7] },
  { f: 761, cInf: 13.0, focus: () => [MBAH_KARTO_BASE[0], 1.35, MBAH_KARTO_BASE[2]] },
  { f: 852, cInf: 14.5, focus: () => [BU_NARTI_YARD_BASE[0], 1.45, BU_NARTI_YARD_BASE[2]] },
  { f: 915, cInf: 14.0, focus: () => [MBAH_KARTO_BASE[0], 1.45, MBAH_KARTO_BASE[2]] },
  { f: 1028, cInf: 12.0, focus: () => [0, 2.3, CUTAWAY_Z] },
  { f: 1119, cInf: 11.0, focus: () => [0, 1.6, CUTAWAY_Z] },
  { f: 1195, cInf: 11.0, focus: () => [0, 0.9, CUTAWAY_Z] },
  { f: 1268, cInf: 10.5, focus: () => [0.9, 2.4, CUTAWAY_Z + 0.5] },
  { f: 1345, cInf: 14.5, focus: () => [JALI_BASE[0], 1.45, JALI_BASE[2]] },
  { f: 1464, cInf: 12.0, focus: () => [3.0, 1.3, -3.0] },
  { f: 1569, cInf: 14.5, focus: () => BAMBANG_HEAD },
  { f: 1645, cInf: 12.0, focus: () => [KIPAS_POS[0], 1.0, KIPAS_POS[2]] },
  { f: 1739, cInf: 8.0, focus: () => [KIPAS_POS[0], 0.95, KIPAS_POS[2] + 0.25] },
  { f: 1847, cInf: 12.5, focus: () => [-1.7, 1.4, 70.1] },
];

export function cameraFor(shotId: number, f: number): Cam {
  const s = SHOTS.find((x) => x.id === shotId) ?? SHOTS[0];
  const u = clamp01((f - s.a) / Math.max(1, s.b - s.a));
  const t = f / FPS;

  switch (shotId) {
    case 1:
      // Water-level reveal across the misty pond: 700 lele belly-up.
      return driftCam(fullCam({ pos: [3.0, 0.62, -0.6], look: [5.7, 0.4, -4.6], fov: 58 }), u, { push: 0.12, fovDelta: -1.0 });
    case 2:
      return speakerCloseShot({ speakerBase: BAMBANG_BASE, sideOffset: -0.5, dist: 2.6, fov: 38, progress: u, push: 0.15, t });
    case 3:
      // Crash zoom on the pointing crowd ("ini santet!").
      return crashZoomShot({ target: [-0.3, 1.4, -4.6], fromPos: [2.2, 1.5, 0.4], fromFov: 54, toFov: 38, pullFraction: 0.2, progress: u, snapEndU: 0.3, rollDeg: 3.0, t });
    case 4:
      // Bu Narti accuses — camera from the SW, opposite the crowd shot.
      return speakerCloseShot({ speakerBase: BU_NARTI_BASE, sideOffset: -1.6, dist: 2.4, fov: 36, progress: u, push: 0.2, t });
    case 5:
      return crashZoomShot({ target: BAMBANG_HEAD, fromPos: [1.3, 1.55, -0.6], fromFov: 50, toFov: 32, pullFraction: 0.2, progress: u, snapEndU: 0.25, rollDeg: -3.2, t });
    case 6:
      // Orbit around the dukun swinging his dupa at the pond edge.
      return orbitArcShot({ center: [DUKUN_BASE[0], 1.2, DUKUN_BASE[2]], radius: 2.9, height: 0.35, startDeg: -40, endDeg: 15, progress: u, fov: 42, lookYOffset: 0.0, t });
    case 7:
      // Macro on the nearest floating lele while kemenyan smoke drifts past.
      return driftCam(fullCam(macroInsertShot({ target: [5.0, 0.42, -3.2], offset: [-0.55, 0.3, 0.75], fov: 34 })), u, { push: 0.04, fovDelta: -0.5 });
    case 8:
      // Night rain crane down from the roofs to the pond.
      return craneSweepShot({ focusPoint: [5.4, 0.5, -4.0], startPos: [-1.0, 6.2, 3.0], endPos: [1.4, 2.2, 0.6], progress: u, fovStart: 58, fovEnd: 56, t });
    case 9:
      // Pak Bambang asleep on the bale; the rack focus lands on the pond.
      return driftCam(fullCam({ pos: [0.8, 1.2, -3.7], look: [3.0, 0.9, -3.7], fov: 44 }), u, { push: 0.1, fovDelta: -0.6 });
    case 10:
      // Follow the whispering chain of warga down the lane.
      return followTrackShot({ actorPos: [GOSIP_A_BASE[0] + (GOSIP_C_BASE[0] - GOSIP_A_BASE[0]) * u, 0, GOSIP_A_BASE[2] + (GOSIP_C_BASE[2] - GOSIP_A_BASE[2]) * u], offset: [0.4, 1.45, 3.4], lookOffset: [0, 1.2, 0], fov: 46, t });
    case 11:
      // Parallax: Mbah Karto at ease, the drift ends on his clear pond.
      return parallaxRevealShot({ subject: [MBAH_KARTO_BASE[0], 1.3, MBAH_KARTO_BASE[2]], startPos: [-2.2, 1.35, 72.2], endPos: [0.8, 1.0, 72.4], progress: u, fov: 44, lookDrift: [3.2, -0.7, -1.6], t });
    case 12:
      return speakerCloseShot({ speakerBase: BU_NARTI_YARD_BASE, sideOffset: 0.9, dist: 2.5, fov: 36, progress: u, push: 0.2, t });
    case 13:
      // Mbah Karto from the west, slow dolly out as he points at his kolam.
      return driftCam(fullCam({ pos: [-3.4, 1.2, 70.6], look: [MBAH_KARTO_BASE[0], 1.45, MBAH_KARTO_BASE[2]], fov: 38 }), u, { push: -0.25, fovDelta: 1.2 });
    case 14:
      // Front view of the whole tank slice: cold film forms under the rain.
      return cutawayBrollShot({ center: [0, 1.8, CUTAWAY_Z], radius: 5.4, height: 0.2, arcStartRad: -0.08, arcEndRad: 0.1, fov: 54, progress: u });
    case 15:
      // Orbit from the right: the cold blob sinks through the tank.
      return orbitArcShot({ center: [0, 1.7, CUTAWAY_Z], radius: 4.2, height: 0.4, startDeg: 38, endDeg: 18, progress: u, fov: 50, lookYOffset: 0.0, t });
    case 16:
      // Low push-in from the left: the dark bottom layer swells upward.
      return driftCam(fullCam({ pos: [-2.6, 0.55, CUTAWAY_Z + 2.6], look: [0, 1.1, CUTAWAY_Z], fov: 52 }), u, { push: 0.7, fovDelta: -2.0 });
    case 17:
      // Medium front: lele gasp at the surface, the gauge needle falls.
      return driftCam(fullCam({ pos: [0.3, 2.0, CUTAWAY_Z + 3.2], look: [0.2, 2.1, CUTAWAY_Z], fov: 46 }), u, { push: 0.5, fovDelta: -2.0 });
    case 18:
      return speakerCloseShot({ speakerBase: JALI_BASE, sideOffset: -0.6, dist: 2.4, fov: 36, progress: u, push: 0.15, t });
    case 19:
      // Wide two-shot from the lane: Jali explains, Pak Bambang nods.
      return driftCam(fullCam({ pos: [-1.7, 1.5, -3.0], look: [3.0, 1.3, -3.0], fov: 50 }), u, { push: 0.5, fovDelta: -1.5 });
    case 20:
      return speakerCloseShot({ speakerBase: BAMBANG_BASE, sideOffset: 0.5, dist: 2.1, fov: 32, progress: u, push: 0.25, t });
    case 21:
      // Reveal of the "jimat": a kipas on a bamboo tripod, blades spinning.
      return parallaxRevealShot({ subject: [KIPAS_POS[0], 1.0, KIPAS_POS[2]], startPos: [4.6, 1.0, 71.5], endPos: [1.0, 1.3, 71.4], progress: u, fov: 46, t });
    case 22:
      // Macro on the Rp85.000 price tag with the blades whirring beside it.
      return driftCam(fullCam(macroInsertShot({ target: [KIPAS_POS[0], 0.95, KIPAS_POS[2] + 0.25], offset: [-0.55, 0.2, 1.15], fov: 32 })), u, { push: 0.1, fovDelta: -1.0 });
    default:
      // Shot 23: two-shot, Bu Narti asks where to buy it, Mbah deadpans.
      return twoShotDialogue({ leftChar: BU_NARTI_YARD_BASE, rightChar: MBAH_KARTO_BASE, fov: 46, t });
  }
}

/** Frame-based camera evaluation: resolves the shot, then `cameraFor`. */
export function evalCam(f: number): Cam {
  return cameraFor(shotAt(SHOTS, f).id, f);
}
