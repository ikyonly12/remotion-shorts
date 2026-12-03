// Story timeline, 19 dynamic Camera Grammar v3.3 shots, rack-focus DoF stops, & comic impact kicks
// for "Wrapped Akun Patungan RT 05" (`wrapped-akun-patungan-rt05`, 71.0s @ 30fps = 2130f).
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
  crashZoomShot,
  cutawayBrollShot,
  driftCam,
  dutchActionShot,
  dutchReactionShot,
  followTrackShot,
  fullCam,
  lowRevealShot,
  macroInsertShot,
  orbitArcShot,
  overShoulderShot,
  parallaxRevealShot,
  rackFocusDof,
  speakerCloseShot,
} from "../../core/camera";

import { WordTiming } from "../../core/Subtitles";
import rawWords from "./voice/words.json";

export const TOTAL = 2130; // 71.00s @ 30fps
export const TOTAL_FRAMES = TOTAL;
export const WORDS = rawWords as WordTiming[];

export const WARUNG_POS: V3 = [5.45, 0, -4.2];
export const PHONE_DOCK_POS: V3 = [2.95, 0.77, -5.05];
export const BOOMBOX_POS: V3 = [3.55, 0.78, -2.55];
export const CUTAWAY_Z = 80;

export const DIMAS_HOME_POS: V3 = [1.55, 0, -4.35];
export const MAS_AGUNG_POS: V3 = [3.35, 0, -4.15];
export const MBAK_RINA_POS: V3 = [-0.55, 0, -4.95];
export const BU_LILIS_POS: V3 = [-1.95, 0, -6.55];
export const PAK_RT_POS: V3 = [-2.05, 0, -3.15];
export const PAK_RT_ANGRY_POS: V3 = [0.25, 0, -4.25];

/** Computes Dimas's real XZ position across all 19 shots (walking out clear of Pak RT in Shot 1, sprinting down clear center lane in Shot 19!). */
export function dimasPosAt(f: number): V3 {
  if (f < 133) {
    const u = clamp01(f / 122);
    return [-0.35 + (1.55 - -0.35) * u, 0, -1.45 + (-4.35 - -1.45) * u];
  }
  if (f >= 2013) {
    const u = clamp01((f - 2013) / (TOTAL - 2013));
    return [1.25 + (0.05 - 1.25) * u, 0, -4.65 + (-14.5 - -4.65) * u];
  }
  return DIMAS_HOME_POS;
}

export const SHOTS: ShotSpec[] = [
  { id: 1, a: 0, b: 133, light: "golden", scene: "perumahan", sunAz: 16, sunEl: 15, xfade: 0 },
  { id: 2, a: 133, b: 218, light: "golden", scene: "perumahan", sunAz: 16, sunEl: 15, xfade: 0 },
  { id: 3, a: 218, b: 325, light: "golden", scene: "perumahan", sunAz: 16, sunEl: 15, xfade: 0 },
  { id: 4, a: 325, b: 401, light: "golden", scene: "perumahan", sunAz: 16, sunEl: 15, xfade: 0 },
  { id: 5, a: 401, b: 476, light: "golden", scene: "perumahan", sunAz: 16, sunEl: 15, xfade: 0 },
  { id: 6, a: 476, b: 553, light: "golden", scene: "perumahan", sunAz: 16, sunEl: 15, xfade: 0 },
  { id: 7, a: 553, b: 650, light: "golden", scene: "perumahan", sunAz: 16, sunEl: 15, xfade: 0 },
  { id: 8, a: 650, b: 762, light: "golden", scene: "perumahan", sunAz: 16, sunEl: 15, xfade: 0 },
  { id: 9, a: 762, b: 880, light: "golden", scene: "perumahan", sunAz: 16, sunEl: 15, xfade: 0 },
  { id: 10, a: 880, b: 998, light: "golden", scene: "perumahan", sunAz: 16, sunEl: 15, xfade: 0 },
  { id: 11, a: 998, b: 1144, light: "golden", scene: "perumahan", sunAz: 16, sunEl: 15, xfade: 0 },
  { id: 12, a: 1144, b: 1299, light: "golden", scene: "perumahan", sunAz: 16, sunEl: 15, xfade: 0 },
  { id: 13, a: 1299, b: 1431, light: "night", scene: "cutaway", sunAz: 25, sunEl: 45, xfade: 0 },
  { id: 14, a: 1431, b: 1554, light: "night", scene: "cutaway", sunAz: 25, sunEl: 45, xfade: 0 },
  { id: 15, a: 1554, b: 1672, light: "golden", scene: "perumahan", sunAz: 16, sunEl: 15, xfade: 0 },
  { id: 16, a: 1672, b: 1763, light: "golden", scene: "perumahan", sunAz: 16, sunEl: 15, xfade: 0 },
  { id: 17, a: 1763, b: 1917, light: "golden", scene: "perumahan", sunAz: 16, sunEl: 15, xfade: 0 },
  { id: 18, a: 1917, b: 2013, light: "golden", scene: "perumahan", sunAz: 16, sunEl: 15, xfade: 0 },
  { id: 19, a: 2013, b: TOTAL, light: "golden", scene: "perumahan", sunAz: 16, sunEl: 15, xfade: 0 },
];

export const KICKS: Kick[] = [
  { t: 13.38, amp: 0.055, dur: 7 }, // Crash-zoom shock on "Loh, Koplo 400 jam?!"
  { t: 21.66, amp: 0.04, dur: 6 },  // Dimas angry "Nggak mungkin!"
  { t: 58.75, amp: 0.035, dur: 6 }, // Final phone slide chime
  { t: 63.89, amp: 0.06, dur: 8 },  // Pak RT furious "Woy Dimas!"
];

export const DOF_STOPS: DofStop[] = [
  { f: 0, cInf: 11.5, focus: (f) => { const d = dimasPosAt(f); return [d[0], 1.35, d[2]]; } },
  { f: 133, cInf: 14.5, focus: () => [DIMAS_HOME_POS[0], 1.45, DIMAS_HOME_POS[2]] },
  { f: 218, cInf: 11.0, focus: () => [1.35, 1.25, -4.65] },
  { f: 325, cInf: 15.5, focus: () => [PHONE_DOCK_POS[0], PHONE_DOCK_POS[1] + 0.25, PHONE_DOCK_POS[2]] },
  { f: 401, cInf: 15.0, focus: () => [DIMAS_HOME_POS[0], 1.48, DIMAS_HOME_POS[2]] },
  { f: 476, cInf: 16.0, focus: () => [PHONE_DOCK_POS[0], PHONE_DOCK_POS[1] + 0.25, PHONE_DOCK_POS[2]] },
  { f: 553, cInf: 14.0, focus: () => [MBAK_RINA_POS[0], 1.42, MBAK_RINA_POS[2]] },
  { f: 650, cInf: 15.0, focus: () => [DIMAS_HOME_POS[0], 1.48, DIMAS_HOME_POS[2]] },
  { f: 762, cInf: 14.5, focus: () => [MAS_AGUNG_POS[0], 1.44, MAS_AGUNG_POS[2]] },
  // v3.3 Rack Focus DoF: starts sharp on Phone Slide #2, pulls focus smoothly toward Bu Lilis behind!
  rackFocusDof({
    fromTarget: [PHONE_DOCK_POS[0], PHONE_DOCK_POS[1] + 0.25, PHONE_DOCK_POS[2]],
    toTarget: [BU_LILIS_POS[0], 1.42, BU_LILIS_POS[2]],
    startF: 880,
    endF: 985,
    cInf: 15.5,
  }),
  { f: 998, cInf: 14.5, focus: () => [BU_LILIS_POS[0], 1.42, BU_LILIS_POS[2]] },
  { f: 1144, cInf: 9.5, focus: () => [0.6, 1.3, -5.2] },
  { f: 1299, cInf: 10.5, focus: () => [0, 1.4, CUTAWAY_Z] },
  { f: 1431, cInf: 12.0, focus: () => [0, 1.35, CUTAWAY_Z - 2.6] },
  { f: 1554, cInf: 14.5, focus: () => [DIMAS_HOME_POS[0], 1.48, DIMAS_HOME_POS[2]] },
  { f: 1672, cInf: 13.5, focus: () => [DIMAS_HOME_POS[0], 1.42, DIMAS_HOME_POS[2]] },
  { f: 1763, cInf: 16.0, focus: () => [PHONE_DOCK_POS[0], PHONE_DOCK_POS[1] + 0.25, PHONE_DOCK_POS[2]] },
  { f: 1917, cInf: 15.0, focus: () => [PAK_RT_ANGRY_POS[0], 1.46, PAK_RT_ANGRY_POS[2]] },
  { f: 2013, cInf: 11.5, focus: (f) => { const d = dimasPosAt(f); return [d[0], 1.25, d[2]]; } },
];

export function cameraFor(shotId: number, f: number): Cam {
  const s = SHOTS.find((x) => x.id === shotId) ?? SHOTS[0];
  const u = clamp01((f - s.a) / Math.max(1, s.b - s.a));
  const t = f / FPS;

  switch (shotId) {
    case 1: {
      // Establishing golden-afternoon sunlit street + silhouette/long-shadow reveal as Dimas struts out!
      const d = dimasPosAt(f);
      return driftCam(
        fullCam(
          corridorPerspectiveShot({
            target: [d[0] * 0.4, 1.35, d[2] - 2.2],
            posOffset: [0.35, 0.35, 6.4],
            lookOffset: [0.1, 0.12, -4.5],
            fov: 60,
          }),
        ),
        u,
        { push: 1.4, fovDelta: -4 },
      );
    }
    case 2:
      return speakerCloseShot({ speakerBase: DIMAS_HOME_POS, sideOffset: -0.25, dist: 2.55, fov: 40, progress: u, push: 0.3, t });
    case 3:
      // v3.3 Curved 3D orbital arc framing FULL "KOPI TERAS MAS AGUNG" banner + Dimas + crowd!
      return orbitArcShot({
        center: [3.25, 0.0, -4.35],
        radius: 6.1,
        height: 1.78,
        startDeg: -74,
        endDeg: -38,
        progress: u,
        fov: 56,
        lookYOffset: 1.42,
        t,
      });
    case 4:
      // Macro insert onto 3D beveled OLED phone display (upper-65% framing — ZERO edge clip & ZERO subtitle overlap!)
      return driftCam(
        fullCam(
          macroInsertShot({
            target: [PHONE_DOCK_POS[0], PHONE_DOCK_POS[1] + 0.16, PHONE_DOCK_POS[2]],
            offset: [-0.46, 0.06, 0.98],
            fov: 35,
          }),
        ),
        u,
        { push: 0.10, fovDelta: -1.6 },
      );
    case 5:
      // v3.3 Explosive comedic Crash-Zoom snap onto Dimas's jaw_drop shock (keeps whole head + 2D phone framed!)
      return crashZoomShot({
        target: [DIMAS_HOME_POS[0], 1.42, DIMAS_HOME_POS[2]],
        fromPos: [DIMAS_HOME_POS[0] - 0.55, 1.52, DIMAS_HOME_POS[2] + 3.25],
        fromFov: 54,
        toFov: 34,
        pullFraction: 0.28,
        progress: u,
        snapEndU: 0.22,
        rollDeg: 3.8,
        t,
      });
    case 6:
      // Macro insert Slide #1: "KOPLO ORGEN TUNGGAL HAJATAN — 412 JAM!" cleanly framed above lower-third subtitles!
      return driftCam(
        fullCam(
          macroInsertShot({
            target: [PHONE_DOCK_POS[0], PHONE_DOCK_POS[1] + 0.16, PHONE_DOCK_POS[2]],
            offset: [-0.44, 0.05, 0.94],
            fov: 34,
            roll: -0.04,
          }),
        ),
        u,
        { push: 0.07, fovDelta: -1.2 },
      );
    case 7:
      // v3.3 Lateral Parallax Reveal cleanly clear of Pak RT (`x = -2.05`), framing laughing Mbak Rina!
      return parallaxRevealShot({
        subject: [MBAK_RINA_POS[0], 1.38, MBAK_RINA_POS[2]],
        startPos: [MBAK_RINA_POS[0] + 0.25, 1.42, MBAK_RINA_POS[2] + 2.55],
        endPos: [MBAK_RINA_POS[0] + 1.15, 1.44, MBAK_RINA_POS[2] + 2.35],
        progress: u,
        fov: 42,
        t,
      });
    case 8:
      return dutchReactionShot({
        subjectHead: [DIMAS_HOME_POS[0], 1.48, DIMAS_HOME_POS[2]],
        sideOffset: -0.58,
        dist: 2.35,
        fov: 40,
        rollDeg: -5.5,
        t,
      });
    case 9:
      // Mas Agung casual confession beside warung & CC0 boombox speaker!
      return speakerCloseShot({
        speakerBase: MAS_AGUNG_POS,
        sideOffset: -1.55,
        dist: 2.45,
        fov: 42,
        progress: u,
        push: 0.25,
        t,
      });
    case 10:
      // Macro insert Slide #2: "SUARA HUJAN TIDUR BAYI — 186 JAM" cleanly above subtitles!
      return driftCam(
        fullCam(
          macroInsertShot({
            target: [PHONE_DOCK_POS[0], PHONE_DOCK_POS[1] + 0.16, PHONE_DOCK_POS[2]],
            offset: [-0.45, 0.05, 0.96],
            fov: 34,
          }),
        ),
        u,
        { push: 0.08, side: -0.06, fovDelta: -1.2 },
      );
    case 11:
      return speakerCloseShot({
        speakerBase: BU_LILIS_POS,
        sideOffset: 0.55,
        dist: 2.55,
        fov: 40,
        progress: u,
        push: 0.25,
        t,
      });
    case 12:
      // High-to-mid golden afternoon crane sweep showcasing perumahan_lama_80an + god-rays + lively crowd!
      return craneSweepShot({
        focusPoint: [0.65, 1.3, -5.8],
        startPos: [-1.4, 3.85, 1.4],
        endPos: [0.35, 1.68, -0.4],
        progress: u,
        fovStart: 58,
        fovEnd: 52,
        t,
      });
    case 13:
      // Immersive 3D Micro-World Cutaway Shot A: wide portrait framing showing FULL header + 6 neighbor nodes + router!
      return cutawayBrollShot({
        center: [0, 1.35, CUTAWAY_Z - 0.75],
        radius: 6.4,
        height: 1.95,
        arcStartRad: 0.16,
        arcEndRad: 0.34,
        fov: 56,
        progress: u,
      });
    case 14:
      // Immersive 3D Micro-World Cutaway Shot B: wide portrait orbit framing ALL 3D comparison bars + header!
      return orbitArcShot({
        center: [0.0, 0.0, CUTAWAY_Z - 1.45],
        radius: 6.2,
        height: 2.05,
        startDeg: -18,
        endDeg: 18,
        progress: u,
        fov: 56,
        lookYOffset: 1.42,
        t,
      });
    case 15:
      return speakerCloseShot({
        speakerBase: DIMAS_HOME_POS,
        sideOffset: -0.35,
        dist: 2.45,
        fov: 39,
        progress: u,
        push: 0.22,
        t,
      });
    case 16:
      return driftCam(
        fullCam(
          overShoulderShot({
            anchor: PAK_RT_POS,
            subject: DIMAS_HOME_POS,
            shoulderSide: -1,
            distBack: 1.35,
            height: 1.48,
            fov: 44,
          }),
        ),
        u,
        { push: 0.35, fovDelta: -2.0 },
      );
    case 17:
      // Macro insert Slide #3: "REKOR JAM 02.00 PAGI: MUROTTAL & SUARA JANGKRIK — 98 HARI STREAK!" cleanly above subtitles!
      return driftCam(
        fullCam(
          macroInsertShot({
            target: [PHONE_DOCK_POS[0], PHONE_DOCK_POS[1] + 0.16, PHONE_DOCK_POS[2]],
            offset: [-0.44, 0.05, 0.94],
            fov: 34,
            roll: 0.02,
          }),
        ),
        u,
        { push: 0.08, fovDelta: -1.4 },
      );
    case 18:
      return dutchActionShot({
        subject: [PAK_RT_ANGRY_POS[0], 0.15, PAK_RT_ANGRY_POS[2]],
        offset: [-0.85, 1.35, 2.35],
        fov: 42,
        rollDeg: 6.2,
        progress: u,
        t,
      });
    default: {
      // Shot 19: Live tracking dolly chasing Dimas down clear open center road into golden sunset!
      const d = dimasPosAt(f);
      return followTrackShot({
        actorPos: d,
        offset: [0.35, 1.42, 3.25],
        lookOffset: [0, 1.18, -2.0],
        fov: 52,
        swayAmp: 0.012,
        t,
      });
    }
  }
}

export function lowHeroPreviewCam(): Cam {
  return lowRevealShot({ subject: DIMAS_HOME_POS, camOffset: [-1.1, 0, 2.8], height: 0.55, fov: 62 });
}
