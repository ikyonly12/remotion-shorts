// Uji ekspresi — TEMPORARY calibration episode for L034 (DELETE after cloud-stills
// verification; never ship). One hero, one fixed MCU camera; the ONLY thing varying
// across shots is the resolved face Expr:
//   shot 1 (f0-59):   neutral (baseline)
//   shot 2 (f60-119): nervous -> shock, mid-shot swap via exprAtBeat
//   shot 3 (f120-179): grin -> laugh, mid-shot swap via exprAtBeat
//   shot 4 (f180-239): speaking grin -> idle neutral via speakingExpr + speechLipAt mouth
// Stills: f30 neutral, f75 nervous, f105 shock, f135 grin, f165 laugh,
//         f195 speaking-grin, f230 idle-neutral-after-speech.
import { Cam, DofStop, FPS, ShotSpec, clamp01, shotAt, speakerCloseShot } from "../../core/camera";
import { SpokenWord } from "../../core/toon";

export const TOTAL = 240;
export const TOTAL_FRAMES = TOTAL;
export const HERO_BASE: [number, number, number] = [0, 0, 0];

/** Shot-4 dialogue: speaker "uji" talks 6.33-7.10s (f190-f213). */
export const WORDS: SpokenWord[] = [
  { word: "Hah?", s: 6.33, e: 6.7, speaker: "uji" },
  { word: "beneran", s: 6.75, e: 7.1, speaker: "uji" },
];

export const SHOTS: ShotSpec[] = [
  { id: 1, a: 0, b: 60, light: "day", scene: "uji_ekspresi", sunAz: -18, sunEl: 16, xfade: 0 },
  { id: 2, a: 60, b: 120, light: "day", scene: "uji_ekspresi", sunAz: -18, sunEl: 16, xfade: 0 },
  { id: 3, a: 120, b: 180, light: "day", scene: "uji_ekspresi", sunAz: -18, sunEl: 16, xfade: 0 },
  { id: 4, a: 180, b: 240, light: "day", scene: "uji_ekspresi", sunAz: -18, sunEl: 16, xfade: 0 },
];

export const DOF_STOPS: DofStop[] = [{ f: 0, cInf: 12.0, focus: () => [0, 1.45, 0] }];

/** Fixed speaker MCU on the hero for all 4 shots — only the face changes. */
export function cameraFor(shotId: number, f: number): Cam {
  const s = SHOTS.find((x) => x.id === shotId) ?? SHOTS[0];
  const u = clamp01((f - s.a) / Math.max(1, s.b - s.a));
  return speakerCloseShot({
    speakerBase: HERO_BASE,
    sideOffset: 0.28,
    dist: 2.65,
    fov: 40,
    progress: u,
    push: 0.15,
    t: f / FPS,
  });
}

export function evalCam(f: number): Cam {
  return cameraFor(shotAt(SHOTS, f).id, f);
}
