// Episode #4 — "Kentongan Salah Kode Ronda" (`desa_lereng_gunung` × `dusk_twilight` + Location B Helmholtz Cutaway).
// 19 dynamic shots across 11 Camera Grammar v3 families synced tightly to ElevenLabs `words.json` (74.20s / 2226f @ 30fps).
// Strict v3.2 compliance: `xfade: 0` across location cuts (`S11`, `S17`), generous DoF `cInf`, zero edge-cropped actors.
import {
  Cam,
  DofStop,
  FPS,
  Kick,
  ShotSpec,
  V3,
  clamp01,
  corridorPerspectiveShot,
  craneSweepShot,
  cutawayBrollShot,
  driftCam,
  dutchActionShot,
  dutchReactionShot,
  evalKicks,
  foregroundFrameShot,
  fullCam,
  glide,
  handheldSway,
  lerp,
  lowRevealShot,
  macroInsertShot,
  overShoulderShot,
  speakerCloseShot,
  twoShotDialogue,
  whipPanMix,
} from "../../core/camera";
import { SpokenWord } from "../../core/cast";
import rawWords from "./voice/words.json";

export const TOTAL = 2226;
export const TOTAL_FRAMES = TOTAL;

export const WORDS: SpokenWord[] = rawWords as SpokenWord[];

// ---- Key World Coordinates (100% Real-World Roadside Zoning — ZERO Mid-Road Buildings!) ----
// Street `createVillageStreet({ alleyWidthM: 4.0, withDrainGutter: true, reserveHeroLot: { side: "right", z: -4.2, width: 6.2 } })`:
// - Active carriageway (`roadCorridor`): x = -2.0 .. +2.0
// - Mossy drain gutter: x = 2.0 .. 2.68
// - Reserved Hero Lot (RIGHT roadside): Pos Ronda sits at [4.75, 0, -4.2] (rotY = -Math.PI/2 -> front faces -X at x = 3.78)
// - Mounted Bamboo Kentongan hangs cleanly under Pos Ronda front-south beam at world [3.83, 1.76, -3.38]
export const POS = {
  posRonda: [4.75, 0, -4.2] as V3,
  kentongan: [3.83, 1.76, -3.38] as V3,
  posSign: [3.78, 2.34, -4.2] as V3,
  doniIdle: [2.85, 0, -3.55] as V3,
  doniStrike: [3.26, 0, -3.38] as V3,
  doniConfront: [2.95, 0, -3.48] as V3,
  mbahConfront: [1.68, 0, -2.95] as V3,
  buLasmiDoor: [-1.72, 0, -1.65] as V3,
  buLasmiArrive: [0.72, 0, -2.35] as V3,
  buLasmiFinale: [0.32, 0, -2.05] as V3,
  gerobakFar: [-1.22, 0, -14.2] as V3,
  gerobakNear: [-1.22, 0, -7.2] as V3,
  masJokoFar: [-1.22, 0, -14.85] as V3,
  masJokoNear: [-1.22, 0, -7.85] as V3,
  fgStool: [1.85, 0.45, -1.35] as V3,
  // Location B — Indoor Helmholtz Resonator Cutaway Workshop (`zOffset = 78`, enclosed `x=-3.1..2.8, z=78.3..86.5`)
  cutawayCenter: [0.0, 1.15, 81.4] as V3,
  cutawayMaling: [-0.92, 2.08, 81.27] as V3,
  cutawayDara: [0.0, 2.08, 81.27] as V3,
  cutawayTitir: [0.92, 2.08, 81.27] as V3,
  mbahCutaway: [-0.95, 0, 82.22] as V3,
};

// Deterministic locomotion helpers (tied to real ground translation -> zero walk-in-place!)
export const buLasmiSprintPos = (f: number): [number, number] => {
  const u = glide(clamp01((f - 773) / 118));
  return [lerp(-0.85, 0.72, u), lerp(2.2, -2.35, u)];
};

export const mbahSprintPos = (f: number): [number, number] => {
  const u = glide(clamp01((f - 778) / 114));
  return [lerp(0.95, 1.68, u), lerp(1.9, -2.95, u)];
};

export const gerobakZAt = (f: number): number => {
  if (f < 895) return -14.2;
  if (f < 1156) return lerp(-14.2, -12.4, glide(clamp01((f - 895) / 240)));
  if (f < 1804) return -12.4;
  return -7.2;
};

// 19 Dynamic Shots (`xfade: 0` on ALL location changes S11 & S17 to prevent 2D actor ghosting!)
export const SHOTS: ShotSpec[] = [
  { id: 1, a: 0, b: 156, light: "golden", scene: "loc_pos_ronda_lereng", sunAz: 248, sunEl: 13, xfade: 0 },
  { id: 2, a: 156, b: 290, light: "golden", scene: "loc_pos_ronda_lereng", sunAz: 250, sunEl: 12, xfade: 6 },
  { id: 3, a: 290, b: 432, light: "golden", scene: "loc_pos_ronda_lereng", sunAz: 252, sunEl: 11, xfade: 6 },
  { id: 4, a: 432, b: 544, light: "golden", scene: "loc_pos_ronda_lereng", sunAz: 253, sunEl: 11, xfade: 0 },
  { id: 5, a: 544, b: 663, light: "golden", scene: "loc_pos_ronda_lereng", sunAz: 254, sunEl: 10, xfade: 0 },
  { id: 6, a: 663, b: 773, light: "golden", scene: "loc_pos_ronda_lereng", sunAz: 255, sunEl: 10, xfade: 0 },
  { id: 7, a: 773, b: 895, light: "golden", scene: "loc_pos_ronda_lereng", sunAz: 256, sunEl: 9, xfade: 0 },
  { id: 8, a: 895, b: 980, light: "golden", scene: "loc_pos_ronda_lereng", sunAz: 257, sunEl: 9, xfade: 0 },
  { id: 9, a: 980, b: 1056, light: "golden", scene: "loc_pos_ronda_lereng", sunAz: 258, sunEl: 9, xfade: 0 },
  { id: 10, a: 1056, b: 1156, light: "golden", scene: "loc_pos_ronda_lereng", sunAz: 258, sunEl: 8, xfade: 6 },
  // Hard cut (`xfade: 0`) into Location B Creative 3D Helmholtz Acoustic Cutaway!
  { id: 11, a: 1156, b: 1310, light: "moody", scene: "loc_cutaway_akustik", sunAz: 210, sunEl: 34, xfade: 0 },
  { id: 12, a: 1310, b: 1402, light: "moody", scene: "loc_cutaway_akustik", sunAz: 210, sunEl: 34, xfade: 6 },
  { id: 13, a: 1402, b: 1492, light: "moody", scene: "loc_cutaway_akustik", sunAz: 210, sunEl: 34, xfade: 6 },
  { id: 14, a: 1492, b: 1635, light: "moody", scene: "loc_cutaway_akustik", sunAz: 210, sunEl: 34, xfade: 6 },
  { id: 15, a: 1635, b: 1712, light: "moody", scene: "loc_cutaway_akustik", sunAz: 210, sunEl: 34, xfade: 4 },
  { id: 16, a: 1712, b: 1804, light: "moody", scene: "loc_cutaway_akustik", sunAz: 210, sunEl: 34, xfade: 0 },
  // Hard cut (`xfade: 0`) back to Location A — Next Dusk Comic Payoff!
  { id: 17, a: 1804, b: 1956, light: "golden", scene: "loc_pos_ronda_lereng", sunAz: 250, sunEl: 12, xfade: 0 },
  { id: 18, a: 1956, b: 2080, light: "golden", scene: "loc_pos_ronda_lereng", sunAz: 252, sunEl: 11, xfade: 0 },
  { id: 19, a: 2080, b: TOTAL, light: "golden", scene: "loc_pos_ronda_lereng", sunAz: 254, sunEl: 10, xfade: 6 },
];

// Camera kicks aligned strictly to dramatic kentongan strikes & villager stop thud!
export const KICKS: Kick[] = [
  { t: 0.62, amp: 0.018, dur: 6 },
  { t: 6.45, amp: 0.028, dur: 7 },
  { t: 18.22, amp: 0.036, dur: 8 },
  { t: 19.15, amp: 0.032, dur: 7 },
  { t: 20.10, amp: 0.034, dur: 7 },
  { t: 21.05, amp: 0.030, dur: 7 },
  { t: 29.78, amp: 0.025, dur: 6 },
  { t: 56.55, amp: 0.026, dur: 7 },
];

export const cameraForShot = (shotId: number, f: number): Cam => {
  const s = SHOTS.find((x) => x.id === shotId) ?? SHOTS[0];
  const u = clamp01((f - s.a) / Math.max(1, s.b - s.a));
  const t = f / FPS;

  let cam: Cam;
  switch (shotId) {
    case 1:
      // S1: Sweeping crane reveal down mountain-slope village lane toward glowing Pos Ronda RT 04
      cam = craneSweepShot({
        focusPoint: [3.1, 1.55, -3.9],
        startPos: [-1.45, 4.6, 5.2],
        endPos: [0.35, 1.72, 1.35],
        fovStart: 56,
        fovEnd: 46,
        progress: u,
        t,
      });
      break;
    case 2:
      // S2: Extreme macro insert on hanging bamboo kentongan vertical slit + striker mallet
      cam = driftCam(
        fullCam(
          macroInsertShot({
            target: POS.kentongan,
            offset: [-1.55, 0.08, 0.62],
            fov: 35,
            roll: -0.02,
          }),
        ),
        u,
        { push: 0.24, fovDelta: -2.0 },
      );
      break;
    case 3:
      // S3: Foreground-framed village alley showing hungry Doni + Pos Ronda RT 04 + glowing Mas Joko cart down lane
      cam = foregroundFrameShot({
        foregroundProp: [1.55, 0.45, -0.65],
        subject: [3.65, 0.25, -4.05],
        sideShift: -1.15,
        height: 1.52,
        distPastFg: 2.85,
        fov: 54,
        progress: u,
        t,
      });
      break;
    case 4:
      // S4: Doni dialogue MCU — spotting Mas Joko far down the lane & eyeing the kentongan
      cam = speakerCloseShot({
        speakerBase: POS.doniIdle,
        headHeight: 1.42,
        sideOffset: -1.65,
        dist: 2.35,
        fov: 40,
        progress: u,
        push: 0.24,
        t,
      });
      break;
    case 5:
      // S5: Energetic low-across Dutch Action shot as Doni (`bodyBack()`) hammers TITIR nonstop on the kentongan!
      cam = dutchActionShot({
        subject: [3.85, 0.45, -3.55],
        offset: [-3.25, 0.58, 0.85],
        rollDeg: 7.4,
        fov: 50,
        progress: u,
        push: 0.48,
        t,
      });
      break;
    case 6:
      // S6: Snappy Dutch Reaction MCU on Bu Lasmi bursting out with 3D wooden bucket in hand!
      cam = dutchReactionShot({
        subjectHead: [POS.buLasmiDoor[0], 1.4, POS.buLasmiDoor[2]],
        sideOffset: 1.15,
        dist: 2.35,
        heightOffset: 0.04,
        fov: 40,
        rollDeg: -5.2,
        t,
      });
      break;
    case 7:
      // S7: Dynamic center-street corridor tracking shot keeping BOTH sprinting villagers (`bodyBack()`) cleanly inside 9:16 frame!
      {
        const [bx] = buLasmiSprintPos(f);
        cam = driftCam(
          fullCam(
            corridorPerspectiveShot({
              target: [0.45, 1.15, -2.8],
              posOffset: [-0.35, 0.42, 8.25 - u * 1.35],
              lookOffset: [0.0, 0.0, 0.0],
              fov: 54,
            }),
          ),
          u,
          { push: 0.45, side: bx * 0.08, fovDelta: -2.0 },
        );
      }
      break;
    case 8:
      // S8: Crisp MCU on Mbah RT sternly confronting Doni ("Lho Le, mana apinya?!")
      cam = speakerCloseShot({
        speakerBase: POS.mbahConfront,
        headHeight: 1.42,
        sideOffset: -0.75,
        dist: 2.55,
        fov: 39,
        progress: u,
        push: 0.26,
        t,
      });
      break;
    case 9:
      // S9: Clean angled reveal behind/beside Doni pointing straight down the village street toward Mas Joko's glowing fried-rice cart!
      cam = driftCam(
        fullCam(
          overShoulderShot({
            anchor: [3.25, 0, -2.15],
            subject: [-0.35, 0.25, -10.8],
            shoulderSide: 1,
            distBack: 1.35,
            height: 1.54,
            fov: 52,
          }),
        ),
        u,
        { push: 0.42, fovDelta: -2.5 },
      );
      break;
    case 10:
      // S10: Mathematically framed 9:16 two-shot dialogue of Mbah RT & sheepish Doni
      cam = twoShotDialogue({
        leftChar: POS.mbahConfront,
        rightChar: POS.doniConfront,
        fov: 46,
        minDist: 3.45,
        heightOffset: 1.25,
        t,
      });
      break;
    case 11:
      // S11: Location B Creative 3D Helmholtz Cutaway orbital reveal (`loc_cutaway_akustik`, HARD CUT!)
      cam = cutawayBrollShot({
        center: [0.0, 0.92, 81.4],
        radius: 3.25,
        height: 0.65,
        arcStartRad: -0.32,
        arcEndRad: 0.28,
        fov: 42,
        progress: u,
      });
      break;
    case 12:
      // S12: Extreme macro insert inside the glowing bamboo Helmholtz resonance chamber!
      cam = driftCam(
        fullCam(
          macroInsertShot({
            target: POS.cutawayCenter,
            offset: [-0.38, 0.14, 1.95],
            fov: 36,
          }),
        ),
        u,
        { push: 0.26, side: 0.18, fovDelta: -2.2 },
      );
      break;
    case 13:
      // S13: Low dramatic upward reveal watching acoustic standing waves project outward from cutaway slit!
      cam = lowRevealShot({
        subject: [0.0, 0.52, 81.4],
        camOffset: [0.95, 0, 2.75],
        height: 0.62,
        fov: 46,
        rollDeg: -2.6,
        progress: u,
      });
      break;
    case 14:
      // S14: Mbah RT standing inside studio explaining Code 1 (`2 KETUK = MALING`) beside glowing Helmholtz resonator
      cam = foregroundFrameShot({
        foregroundProp: [-0.35, 0.55, 83.45],
        subject: [-0.46, 0.22, 81.55],
        sideShift: 0.18,
        height: 1.46,
        distPastFg: 1.95,
        fov: 48,
        progress: u,
        t,
      });
      break;
    case 15:
      // S15: Macro focus gliding cleanly across `DARA MULUK` chalkboard plaque + Helmholtz chamber!
      cam = driftCam(
        fullCam(
          macroInsertShot({
            target: [0.0, 1.62, 81.35],
            offset: [-0.18, 0.08, 2.48],
            fov: 44,
          }),
        ),
        u,
        { push: 0.22, side: 0.22, fovDelta: -1.8 },
      );
      break;
    case 16:
      // S16: Urgent Dutch Action close-up centering the ENTIRE `TITIR CEPAT • KEBAKARAN!` tin plaque + pulsing orange resonator!
      cam = dutchActionShot({
        subject: [0.56, 0.86, 81.32],
        offset: [0.10, 0.78, 3.25],
        rollDeg: -3.4,
        fov: 50,
        progress: u,
        push: 0.24,
        t,
      });
      break;
    case 17:
      // S17: Hard cut back to Location A — Next dusk, Doni tiptoe-tapping kentongan once while whispering!
      cam = driftCam(
        fullCam(
          overShoulderShot({
            anchor: [1.55, 0, -1.65],
            subject: [3.25, 0.25, -3.45],
            shoulderSide: -1,
            distBack: 1.15,
            height: 1.48,
            fov: 40,
          }),
        ),
        u,
        { push: 0.38, fovDelta: -2.0 },
      );
      break;
    case 18:
      // S18: Mas Joko centered cleanly between cart posts (localX=+0.11, clear of compact right-corner glass cabinet!) under full spanduk banner!
      cam = speakerCloseShot({
        speakerBase: [POS.masJokoNear[0] + 0.14, 0, POS.masJokoNear[2] + 0.71],
        headHeight: 1.44,
        sideOffset: 0.92,
        dist: 2.75,
        fov: 42,
        progress: u,
        push: 0.28,
        t,
      });
      break;
    case 19:
    default:
      // S19: Whip-pan transition into wide comic finale — entire village lined up holding buckets whenever Doni nears Pos Ronda!
      {
        const startC: Cam = speakerCloseShot({
          speakerBase: POS.doniIdle,
          headHeight: 1.38,
          sideOffset: -1.15,
          dist: 2.6,
          fov: 42,
          t,
        });
        const sw = handheldSway(t, 0.005);
        const endC: Cam = {
          pos: [-0.65 + sw.dp[0], 1.92 + sw.dp[1], 3.35 + sw.dp[2]],
          look: [2.35 + sw.dl[0], 1.32 + sw.dl[1], -3.85],
          fov: 56 - 2.0 * u,
          roll: 0,
        };
        cam = u < 0.28 ? whipPanMix(startC, endC, u / 0.28) : driftCam(endC, (u - 0.28) / 0.72, { push: 0.38, fovDelta: -1.5 });
      }
      break;
  }

  // Apply decaying impact kicks
  const [kx, ky] = evalKicks(KICKS, f, FPS);
  return {
    ...cam,
    pos: [cam.pos[0] + kx, cam.pos[1] + ky, cam.pos[2]],
    look: [cam.look[0] + kx * 0.4, cam.look[1] + ky * 0.4, cam.look[2]],
  };
};

export const cameraAt = (shotId: number, f: number): Cam => cameraForShot(shotId, f);

export const shotLook = (c: Cam): V3 => c.look;

// Cinematic Portrait Depth-of-Field stops tuned for rich bokeh separation (target median <= 0.72)
export const DOF_STOPS: DofStop[] = [
  { f: 0, cInf: 16.5, focus: () => POS.kentongan },
  { f: 156, cInf: 22.0, focus: () => POS.kentongan },
  { f: 290, cInf: 18.0, focus: () => [POS.doniIdle[0], 1.32, POS.doniIdle[2]] },
  { f: 432, cInf: 21.0, focus: () => [POS.doniIdle[0], 1.38, POS.doniIdle[2]] },
  { f: 544, cInf: 19.5, focus: () => POS.kentongan },
  { f: 663, cInf: 21.5, focus: () => [POS.buLasmiDoor[0], 1.38, POS.buLasmiDoor[2]] },
  { f: 773, cInf: 17.5, focus: (f) => { const [bx, bz] = buLasmiSprintPos(f); return [bx, 1.2, bz]; } },
  { f: 895, cInf: 21.5, focus: () => [POS.mbahConfront[0], 1.38, POS.mbahConfront[2]] },
  { f: 980, cInf: 19.0, focus: () => [POS.doniConfront[0], 1.35, POS.doniConfront[2]] },
  { f: 1056, cInf: 18.5, focus: () => [2.35, 1.32, -3.22] },
  { f: 1156, cInf: 19.0, focus: () => POS.cutawayCenter },
  { f: 1310, cInf: 22.5, focus: () => POS.cutawayCenter },
  { f: 1402, cInf: 18.5, focus: () => POS.cutawayCenter },
  { f: 1492, cInf: 20.0, focus: () => [POS.mbahCutaway[0], 1.38, POS.mbahCutaway[2]] },
  { f: 1635, cInf: 22.0, focus: () => POS.cutawayDara },
  { f: 1712, cInf: 21.5, focus: () => POS.cutawayTitir },
  { f: 1804, cInf: 19.5, focus: () => POS.kentongan },
  { f: 1956, cInf: 21.0, focus: () => [POS.masJokoNear[0] + 0.18, 1.4, POS.masJokoNear[2] + 0.72] },
  { f: 2080, cInf: 17.5, focus: () => [1.55, 1.28, -3.4] },
];
