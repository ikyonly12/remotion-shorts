// Story timeline, 20 dynamic Camera Grammar v3.3 shots, rack-focus DoF stops,
// & bass-impact kicks for "Kenapa Bass Dangdut Hajatan Kedengeran Sampai
// Tiga Kampung" (`dangdut-tiga-kampung`, 68.43s @ 30fps = 2053f).
//
// Shot boundaries are locked to `voice/words.json` (203 words, verified
// 203/203 aligned against `voice/lines.json`, incl. the two standalone "—"
// tokens): every shot starts on the first word of its phrase and ends on the
// next shot's first word, so inter-beat pauses ride on the outgoing shot's
// tail. Two-shot beats split at a clause boundary (see SHOT_BEATS):
//   beat 1 -> shots 1-2 (split at "—" / "padahal"), beat 2 -> 3-4 ("sound"),
//   beat 3 -> 5-6 ("Bass-nya"), beat 4 -> 7-8 ("Ayo"),
//   beat 5 -> 9-10 ("ikut" — goat nod stays in shot 9, laugh in shot 10),
//   beat 8 -> 13-14 ("Gelombang"), beat 9 -> 15-16 ("Bass"),
//   beat 11 -> 18-19 ("Yang").
// Single-shot beats: 6 -> 11, 7 -> 12, 10 -> 17, 12 -> 20.
//
// v3.3 compliance: hard cuts everywhere (`xfade: 0` — including the
// cutaway in/out at shots 12/13 and 16/17), golden dusk sun az -18 / el 16
// (L020), 2D-welded handheld props only (megaphone/plastic bag live in
// `world.ts` via `HeldProp`, never a 3D socket), zero green-white signboards.
// Shots 13-16 drive the `createInversionCutawayRig` diorama (cold air below
// / warm air above, treble dies, mid reaches Kampung 2, bass bends home to
// Kampung 3) via `cutawayBrollShot` / `lowRevealShot` / `craneSweepShot`.
//
// NOTE (wiring, out of scope for this file): `world.ts` still drives its
// camera + lighting from the static breakdown cameras until it imports
// `cameraFor`/`evalCam` from here — see the header comment in `world.ts`.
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
  rackFocusDof,
  shotAt,
  speakerCloseShot,
  twoShotDialogue,
} from "../../core/camera";
import { WordTiming } from "../../core/Subtitles";
import {
  CUTAWAY_CORE,
  GOAT_POS,
  PAK_RT_BASE,
  SPEAKER_POS,
  TENT_POS,
  WARGA2_TENT_BASE,
  WARGA_LEAD_BASE,
} from "./breakdown";
import rawWords from "./voice/words.json";

export const TOTAL = 2053; // 68.43s @ 30fps (voice.wav is 68.417s)
export const TOTAL_FRAMES = TOTAL;
export const WORDS = rawWords as WordTiming[];

/** Shot id -> script beat id (12 beats, 20 shots). */
export const SHOT_BEATS: Record<number, number> = {
  1: 1, 2: 1, 3: 2, 4: 2, 5: 3, 6: 3, 7: 4, 8: 4, 9: 5, 10: 5,
  11: 6, 12: 7, 13: 8, 14: 8, 15: 9, 16: 9, 17: 10, 18: 11, 19: 11, 20: 12,
};

/** Cutaway chamber centre (breakdown CUTAWAY_CORE = [0, 1.35, 140]). */
export const CUTAWAY_Z = 140;

const SUN_AZ = -18; // L020: golden dusk sun, az -18 deg, el 16 deg
const SUN_EL = 16;

export const SHOTS: ShotSpec[] = [
  { id: 1, a: 0, b: 130, light: "golden", scene: "hajatan_gang", sunAz: SUN_AZ, sunEl: SUN_EL, xfade: 0 },
  { id: 2, a: 130, b: 184, light: "golden", scene: "kampung_sebelah", sunAz: SUN_AZ, sunEl: SUN_EL, xfade: 0 },
  { id: 3, a: 184, b: 298, light: "golden", scene: "hajatan_gang", sunAz: SUN_AZ, sunEl: SUN_EL, xfade: 0 },
  { id: 4, a: 298, b: 361, light: "golden", scene: "hajatan_gang", sunAz: SUN_AZ, sunEl: SUN_EL, xfade: 0 },
  { id: 5, a: 361, b: 442, light: "golden", scene: "hajatan_gang", sunAz: SUN_AZ, sunEl: SUN_EL, xfade: 0 },
  { id: 6, a: 442, b: 510, light: "golden", scene: "hajatan_gang", sunAz: SUN_AZ, sunEl: SUN_EL, xfade: 0 },
  { id: 7, a: 510, b: 560, light: "night", scene: "kampung_sebelah", sunAz: SUN_AZ, sunEl: SUN_EL, xfade: 0 },
  { id: 8, a: 560, b: 631, light: "night", scene: "kampung_sebelah", sunAz: SUN_AZ, sunEl: SUN_EL, xfade: 0 },
  { id: 9, a: 631, b: 727, light: "night", scene: "kampung_sebelah", sunAz: SUN_AZ, sunEl: SUN_EL, xfade: 0 },
  { id: 10, a: 727, b: 831, light: "night", scene: "kampung_sebelah", sunAz: SUN_AZ, sunEl: SUN_EL, xfade: 0 },
  { id: 11, a: 831, b: 942, light: "golden", scene: "hajatan_gang", sunAz: SUN_AZ, sunEl: SUN_EL, xfade: 0 },
  { id: 12, a: 942, b: 1053, light: "night", scene: "kampung_sebelah", sunAz: SUN_AZ, sunEl: SUN_EL, xfade: 0 },
  { id: 13, a: 1053, b: 1190, light: "night", scene: "cutaway_inversi", sunAz: SUN_AZ, sunEl: SUN_EL, xfade: 0 },
  { id: 14, a: 1190, b: 1287, light: "night", scene: "cutaway_inversi", sunAz: SUN_AZ, sunEl: SUN_EL, xfade: 0 },
  { id: 15, a: 1287, b: 1419, light: "night", scene: "cutaway_inversi", sunAz: SUN_AZ, sunEl: SUN_EL, xfade: 0 },
  { id: 16, a: 1419, b: 1487, light: "night", scene: "cutaway_inversi", sunAz: SUN_AZ, sunEl: SUN_EL, xfade: 0 },
  { id: 17, a: 1487, b: 1702, light: "night", scene: "hajatan_gang", sunAz: SUN_AZ, sunEl: SUN_EL, xfade: 0 },
  { id: 18, a: 1702, b: 1815, light: "night", scene: "hajatan_gang", sunAz: SUN_AZ, sunEl: SUN_EL, xfade: 0 },
  { id: 19, a: 1815, b: 1882, light: "night", scene: "hajatan_gang", sunAz: SUN_AZ, sunEl: SUN_EL, xfade: 0 },
  { id: 20, a: 1882, b: TOTAL, light: "night", scene: "hajatan_gang", sunAz: SUN_AZ, sunEl: SUN_EL, xfade: 0 },
];

export const KICKS: Kick[] = [
  { t: 14.73, amp: 0.05, dur: 7 }, // Crash zoom: "Bass-nya dijamin nendang!"
  { t: 27.70, amp: 0.04, dur: 6 }, // Pak RT shock: "Eh, itu suara dari mana?"
  { t: 49.57, amp: 0.045, dur: 7 }, // Punchline: "Ya sudah, kalau begitu..."
];

export const DOF_STOPS: DofStop[] = [
  { f: 0, cInf: 11.0, focus: () => [TENT_POS[0], 1.5, TENT_POS[2]] },
  { f: 130, cInf: 12.0, focus: () => [WARGA_LEAD_BASE[0], 1.35, WARGA_LEAD_BASE[2]] },
  { f: 184, cInf: 10.5, focus: () => [TENT_POS[0], 1.4, TENT_POS[2]] },
  { f: 298, cInf: 15.5, focus: () => [SPEAKER_POS[0], 1.0, SPEAKER_POS[2]] },
  { f: 361, cInf: 14.5, focus: () => [PAK_RT_BASE[0], 1.45, PAK_RT_BASE[2]] },
  { f: 442, cInf: 15.0, focus: () => [PAK_RT_BASE[0], 1.45, PAK_RT_BASE[2]] },
  { f: 510, cInf: 14.0, focus: () => [WARGA_LEAD_BASE[0], 1.35, WARGA_LEAD_BASE[2]] },
  // v3.3 Rack Focus DoF: over-the-shoulder pull from Warga's head to the gapura / hajatan glow.
  rackFocusDof({
    fromTarget: [WARGA_LEAD_BASE[0], 1.35, WARGA_LEAD_BASE[2]],
    toTarget: [0, 1.5, -7.5],
    startF: 560,
    endF: 619,
    cInf: 14.0,
  }),
  { f: 631, cInf: 15.5, focus: () => [GOAT_POS[0], 0.8, GOAT_POS[2]] },
  { f: 727, cInf: 14.0, focus: () => [WARGA_LEAD_BASE[0], 1.4, WARGA_LEAD_BASE[2]] },
  { f: 831, cInf: 14.5, focus: () => [PAK_RT_BASE[0], 1.45, PAK_RT_BASE[2]] },
  { f: 942, cInf: 12.5, focus: () => [WARGA_LEAD_BASE[0], 1.35, WARGA_LEAD_BASE[2]] },
  { f: 1053, cInf: 10.5, focus: () => [CUTAWAY_CORE[0], 1.35, CUTAWAY_CORE[2]] },
  { f: 1190, cInf: 12.0, focus: () => [CUTAWAY_CORE[0], 1.5, CUTAWAY_CORE[2]] },
  { f: 1287, cInf: 11.0, focus: () => [0.95, 0.75, CUTAWAY_Z] },
  { f: 1419, cInf: 10.0, focus: () => [CUTAWAY_CORE[0], 1.1, CUTAWAY_CORE[2]] },
  { f: 1487, cInf: 11.0, focus: () => [TENT_POS[0], 1.4, TENT_POS[2]] },
  { f: 1702, cInf: 14.5, focus: () => [PAK_RT_BASE[0], 1.45, PAK_RT_BASE[2]] },
  { f: 1815, cInf: 13.5, focus: () => [1.7, 1.35, -5.2] },
  { f: 1882, cInf: 10.5, focus: () => [0, 1.1, -12.0] },
];

export function cameraFor(shotId: number, f: number): Cam {
  const s = SHOTS.find((x) => x.id === shotId) ?? SHOTS[0];
  const u = clamp01((f - s.a) / Math.max(1, s.b - s.a));
  const t = f / FPS;

  switch (shotId) {
    case 1:
      // Parallax reveal: lateral slide past the gang foreground onto the hajatan tent.
      return parallaxRevealShot({
        subject: [3.6, 1.5, -5.2],
        startPos: [-0.9, 1.9, 2.2],
        endPos: [0.4, 1.85, 1.4],
        progress: u,
        fov: 50,
        t,
      });
    case 2:
      // Low silhouette reveal: warga already dancing at the far end of the gang.
      return lowRevealShot({
        subject: WARGA_LEAD_BASE,
        camOffset: [0.4, 0, 10.1],
        height: 0.9,
        fov: 46,
        rollDeg: 0,
        progress: u,
      });
    case 3:
      // Crane sweep high above the Pak RT tent as dusk settles.
      // QA R1: focus pulled left so Pak RT stays inside the 9:16 frame
      // (was at the left edge, half out of frame at f241).
      return craneSweepShot({
        focusPoint: [3.9, 1.2, -4.3],
        startPos: [0.2, 4.2, 0.5],
        endPos: [1.4, 2.2, -0.6],
        progress: u,
        fovStart: 52,
        fovEnd: 46,
        t,
      });
    case 4:
      // Macro insert: woofer stack pulsing with the 120 BPM bass.
      // QA R1: pulled back (was 2.2 m / fov 34 — cabinets filled the whole
      // frame as unreadable black slabs at f329).
      return driftCam(
        fullCam(
          macroInsertShot({
            target: [SPEAKER_POS[0], 1.0, SPEAKER_POS[2]],
            offset: [-1.9, 0.35, 2.9],
            fov: 40,
          }),
        ),
        u,
        { push: 0.08, fovDelta: -1.2 },
      );
    case 5:
      // Speaker close-up: Pak RT shows off (2D-welded megaphone in world.ts).
      return speakerCloseShot({
        speakerBase: PAK_RT_BASE,
        sideOffset: -1.2,
        dist: 2.1,
        fov: 36,
        progress: u,
        push: 0.3,
        t,
      });
    case 6:
      // Crash zoom on "Bass-nya dijamin nendang sampai ke ujung gang!"
      // QA R1: eased end zoom (was toFov 30 / pull 0.28 — face cropped at
      // both edges at f476).
      return crashZoomShot({
        target: [PAK_RT_BASE[0], 1.45, PAK_RT_BASE[2]],
        fromPos: [2.0, 1.5, -0.9],
        fromFov: 54,
        toFov: 36,
        pullFraction: 0.2,
        progress: u,
        snapEndU: 0.22,
        rollDeg: 3.8,
        t,
      });
    case 7:
      // Two-shot dialogue: warga lead + warga2, shocked then dancing.
      // QA R3: explicit front-left camera (twoShotDialogue centred the pair
      // on the street axis, where a far-end house wall on the right half-hid
      // warga2 at f535 in R1/R2). Framing from the front-left keeps both
      // dancers clear of that wall.
      return driftCam(
        fullCam({
          pos: [-1.3, 1.5, -14.8],
          look: [0.25, 1.35, -19.0],
          fov: 46,
        }),
        u,
        { push: 0.15, fovDelta: -1.0 },
      );
    case 8:
      // Over the shoulder of Warga: the dangdut comes from behind the gapura.
      // QA R1: distBack 1.6 -> 3.2 (foreground heads filled the frame edges
      // as giant blurred blobs at f595; gapura/alley unreadable).
      // QA R3: distBack 3.2 -> 4.8, height 1.6 -> 2.5 (R2 f595 still showed
      // one giant blurred foreground face + a foreground wall; shooting
      // higher and further back drops the dancers to the lower third and
      // opens the alley + gapura).
      return driftCam(
        fullCam(
          overShoulderShot({
            anchor: WARGA_LEAD_BASE,
            subject: [0, 0, -7.5],
            shoulderSide: -1,
            distBack: 4.8,
            height: 2.5,
            fov: 42,
          }),
        ),
        u,
        { push: 0.3, fovDelta: -2.0 },
      );
    case 9:
      // Macro insert: the neighbour's goat nodding along to the bass (120 BPM).
      // QA R1: pulled back + aimed higher (was 2.1 m on the body centre —
      // torso filled the frame as a beige blob, head/neck out of frame f679).
      return driftCam(
        fullCam(
          macroInsertShot({
            target: [GOAT_POS[0], 0.8, GOAT_POS[2]],
            offset: [-1.9, 0.25, 2.6],
            fov: 40,
          }),
        ),
        u,
        { push: 0.07, fovDelta: -1.2 },
      );
    case 10:
      // Dutch reaction: warga laughing at the dancing goat.
      // QA R1: flipped to the other side (sideOffset +2.05 put crowd dancer
      // f2 dead-centre 1.25 m from the lens — her face filled f779, subject
      // invisible). f2 also moved in world.ts so this angle stays clean.
      return dutchReactionShot({
        subjectHead: [WARGA_LEAD_BASE[0], 1.4, WARGA_LEAD_BASE[2]],
        sideOffset: -2.05,
        dist: 1.0,
        fov: 38,
        rollDeg: 3.4,
        t,
      });
    case 11:
      // Speaker close-up from the other side: Pak RT confused, guests multiplying.
      // QA R1: sideOffset 1.05 -> 1.9, dist 2.1 -> 2.3 (a tent bamboo pole at
      // (3.0, -2.05) sat exactly on the sightline and sliced Pak RT's face
      // in half at f886).
      return speakerCloseShot({
        speakerBase: PAK_RT_BASE,
        sideOffset: 1.9,
        dist: 2.3,
        fov: 36,
        progress: u,
        push: 0.25,
        t,
      });
    case 12: {
      // Follow track: warga dancing, asking for another hajatan tomorrow.
      // QA R3: lookOffset x 0.65 -> 0 (R2 f997 framed warga2 dead-centre
      // while the speaking lead sat out of frame left — the +0.65 offset
      // pushed the look point onto her).
      // FINAL VIDEO QA R1: the old ax/az drift (+0.6 x / -0.4 z over the
      // shot) tracked a PHANTOM — the lead never moves from
      // WARGA_LEAD_BASE (world.ts places him fixed), so the look point
      // ended 0.6 m right of him and he slid out of frame left for
      // ~f975-1053 (punchline "Kami siap joget..." spoken off-screen).
      // Track his TRUE stationary base; the shot keeps its life from
      // handheld sway + bass squash + pose cycling, not from a fake dolly.
      const ax = WARGA_LEAD_BASE[0];
      const az = WARGA_LEAD_BASE[2];
      return followTrackShot({
        actorPos: [ax, 0, az],
        offset: [0.45, 1.5, 2.2],
        lookOffset: [0, 1.3, -0.2],
        fov: 44,
        swayAmp: 0.012,
        t,
      });
    }
    case 13:
      // Cutaway B-roll orbit: cold air below, warm air above, waves bending.
      // QA R1: radius 4.6 -> 5.4, fov 46 -> 50 (side labels UDARA DINGIN /
      // UDARA HANGAT were clipped at both frame edges at f1121; rig also
      // scaled 0.85 in world.ts).
      return cutawayBrollShot({
        center: CUTAWAY_CORE,
        radius: 5.4,
        height: 0.55,
        arcStartRad: -0.35,
        arcEndRad: 0.15,
        fov: 50,
        progress: u,
      });
    case 14:
      // Low reveal inside the chamber: waves rise, bend, and return to earth.
      // QA R1: pulled back (camOffset z 3.8 -> 5.2, fov 44 -> 48 — Kampung
      // plaques were cut off at the bottom edge at f1238).
      return lowRevealShot({
        subject: CUTAWAY_CORE,
        camOffset: [2.5, 0, 5.2],
        height: 0.85,
        fov: 48,
        rollDeg: -2.3,
        progress: u,
      });
    case 15:
      // Cutaway B-roll orbit: bass travels farthest — pulse reaches Kampung 3.
      // QA R1: radius 4.4 -> 5.2, fov 42 -> 48 (title + side labels clipped
      // at f1353).
      return cutawayBrollShot({
        center: [0.2, 1.0, CUTAWAY_Z],
        radius: 5.2,
        height: 0.6,
        arcStartRad: 0.3,
        arcEndRad: 0.62,
        fov: 48,
        progress: u,
      });
    case 16:
      // Crane sweep above the three kampungs: bass heard for kilometres.
      // QA R1: pulled back (was z 144.8 -> 142.6 — title missing, Kampung 3
      // plaque clipped at the right edge at f1453).
      return craneSweepShot({
        focusPoint: [0, 1.1, CUTAWAY_Z],
        startPos: [-1.6, 3.2, 146.2],
        endPos: [1.0, 2.2, 144.6],
        progress: u,
        fovStart: 50,
        fovEnd: 46,
        t,
      });
    case 17:
      // Orbit arc back to the gang: not mystical — temperature inversion.
      // QA R1: orbit centre [4.4, -4.4] -> [3.6, -4.0] (Pak RT was half out
      // of the left edge at f1594).
      return orbitArcShot({
        center: [3.6, 0, -4.0],
        radius: 6.28,
        height: 2.4,
        startDeg: -52.7,
        endDeg: -20,
        progress: u,
        fov: 48,
        lookYOffset: 1.3,
        t,
      });
    case 18:
      // Speaker close-up: punchline — the hajatan officially has three kampungs.
      // QA R1: dist 2.2 -> 2.5, push 0.25 -> 0.2 (face cropped at both edges
      // at f1758).
      return speakerCloseShot({
        speakerBase: PAK_RT_BASE,
        sideOffset: -1.05,
        dist: 2.5,
        fov: 35,
        progress: u,
        push: 0.2,
        t,
      });
    case 19:
      // Two-shot: warga2 has walked up to the tent; Pak RT laughs, resigned.
      return twoShotDialogue({
        leftChar: PAK_RT_BASE,
        rightChar: WARGA2_TENT_BASE,
        fov: 42,
        t,
      });
    default: {
      // Shot 20: night crane above the gang — sound knows no kampung borders.
      return craneSweepShot({
        focusPoint: [0, 1.1, -12.0],
        startPos: [0.6, 4.6, 1.8],
        endPos: [0.2, 2.0, -0.8],
        progress: u,
        fovStart: 52,
        fovEnd: 46,
        t,
      });
    }
  }
}

/** Frame-based camera evaluation (twin-episode naming): resolves the shot, then `cameraFor`. */
export function evalCam(f: number): Cam {
  return cameraFor(shotAt(SHOTS, f).id, f);
}

export function lowHeroPreviewCam(): Cam {
  return lowRevealShot({ subject: PAK_RT_BASE, camOffset: [-1.1, 0, 2.8], height: 0.55, fov: 62 });
}
