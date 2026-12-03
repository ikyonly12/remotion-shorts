// TEMPORARY verification episode for Rule B (user 2026-12-03 22:44 WIB;
// lesson L037) — NOT a shipped episode. DELETE after cloud-stills
// verification (folder + Root.tsx registration).
//
// 3 shots, 120f @30fps, proving both halves of Rule B in one composition:
//   shot 1 (f0-39):  loc_gang_siang, golden wide down the gang.
//   shot 2 (f40-79): loc_gang_malam, night from the far end —
//     `transition: "dissolve"` (12f window f34-45, mid-blend f40).
//   shot 3 (f80-119): SAME scene + SAME subject as shot 2, tighter framing
//     with a slow push-in — `transition: "cut"` (instant switch at f80,
//     camera movement lives in the shot, not in a dissolve).
import { ShotSpec } from "../../core/camera";

export const TOTAL_FRAMES = 120;

export const SHOTS: ShotSpec[] = [
  { id: 1, a: 0, b: 40, light: "golden", scene: "loc_gang_siang", subject: "gang", sunAz: -18, sunEl: 16 },
  { id: 2, a: 40, b: 80, light: "night", scene: "loc_gang_malam", subject: "gang", sunAz: -18, sunEl: 16, transition: "dissolve", dissolveFrames: 12 },
  { id: 3, a: 80, b: 120, light: "night", scene: "loc_gang_malam", subject: "gang", sunAz: -18, sunEl: 16, transition: "cut" },
];
