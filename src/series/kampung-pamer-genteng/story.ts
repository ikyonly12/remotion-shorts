// Timeline, dynamic camera choreography, falling tile physics cues, and DOF for
// "Di Kampung Ini, Setiap Warga yang Pamer Harta Akan Kehilangan Satu Genteng Rumahnya".
// Locked directly to voice/words.json (196 words, 61.09 s -> 1845 frames at 30 fps).
import { Cam, CamKey, DofStop, Kick, ShotSpec, V3, clamp01, evalCamKeys, evalKicks, pushK } from "../../core/camera";
import { CalloutItem } from "../../core/Subtitles";

export const FPS = 30;
export const TOTAL = 1845; // 61.50s
export const FLASH_AT = 83; // 2.77s hook impact ("satu genteng rumahmu...")

export const SOMAD_HOUSE_X = 5.4;
export const SOMAD_HOUSE_Z = -4.2;
export const MOTOR_POS: V3 = [1.85, 0.08, -4.6];
export const SOMAD_POS: V3 = [1.05, 0.08, -4.1];
export const WARUNG_POS: V3 = [-2.55, 0.08, -9.2];
export const BU_SITI_POS: V3 = [-2.05, 0.08, -8.35];
export const POS_RONDA_POS: V3 = [-2.45, 0.08, 1.2];
export const PAK_RT_POS: V3 = [-1.75, 0.08, 1.35];

export const SHOTS: ShotSpec[] = [
  { id: 1, a: 0, b: 83, light: "golden", sunAz: 126, sunEl: 36 },             // 0.00-2.77s: Alley hook
  { id: 2, a: 83, b: 133, light: "golden", sunAz: 126, sunEl: 36 },            // 2.77-4.43s: First tile snaps off roof (flash)
  { id: 3, a: 133, b: 233, light: "golden", sunAz: 132, sunEl: 38, xfade: 6 }, // 4.43-7.77s: Alley establishing + Somad + Motor
  { id: 4, a: 233, b: 329, light: "golden", sunAz: 132, sunEl: 38 },           // 7.77-10.97s: Low-angle motor rev + Pos Ronda
  { id: 5, a: 329, b: 417, light: "golden", sunAz: 132, sunEl: 38 },           // 10.97-13.90s: Close-up Somad boasting (dutch tilt)
  { id: 6, a: 417, b: 517, light: "golden", sunAz: 126, sunEl: 36 },           // 13.90-17.23s: Tilt up -> tile 1 drops & shatters
  { id: 7, a: 517, b: 649, light: "golden", sunAz: 140, sunEl: 38, xfade: 6 }, // 17.23-21.63s: Bu Siti gossiping by Warung
  { id: 8, a: 649, b: 735, light: "golden", sunAz: 135, sunEl: 38, xfade: 6 }, // 21.63-24.50s: Pak RT stern warning by Pos Ronda
  { id: 9, a: 735, b: 831, light: "golden", sunAz: 130, sunEl: 38 },           // 24.50-27.70s: Somad dismisses warning
  { id: 10, a: 831, b: 937, light: "golden", sunAz: 120, sunEl: 28, xfade: 7 },// 27.70-31.23s: Next day Somad bragging gold + giant TV
  { id: 11, a: 937, b: 1034, light: "golden", sunAz: 120, sunEl: 28 },         // 31.23-34.47s: Cascade of roof tiles falling!
  { id: 12, a: 1034, b: 1255, light: "moody", xfade: 8 },                      // 34.47-41.83s: Storm hits: dry neighbors vs flooded Somad
  { id: 13, a: 1255, b: 1539, light: "moody", xfade: 7 },                      // 41.83-51.30s: High contrast analogy (Positional Goods)
  { id: 14, a: 1539, b: TOTAL, light: "night", xfade: 7 },                     // 51.30-61.50s: Somad umbrella indoors -> dry Bu Siti & Pak RT
];

export const KICKS: Kick[] = [
  { t: 2.82, amp: 0.06, dur: 7 },
  { t: 14.80, amp: 0.075, dur: 8 }, // prak! tile 1 shatter
  { t: 31.60, amp: 0.045, dur: 7 }, // rapid tile drops
  { t: 32.50, amp: 0.05, dur: 7 },
  { t: 33.40, amp: 0.055, dur: 7 },
  { t: 40.00, amp: 0.05, dur: 7 },  // living room puddle splash
  { t: 54.67, amp: 0.05, dur: 7 },  // "Waduh..."
];

export const CALLOUTS: CalloutItem[] = [
  {
    id: "rule1",
    startSec: 0.35,
    endSec: 3.9,
    title: "ATURAN GANG MELATI",
    subtitle: "PAMER 1x = 1 GENTENG JATUH",
    xPct: 50,
    yPct: 17,
    accent: "#dc2626",
  },
  {
    id: "hole",
    startSec: 32.2,
    endSec: 34.4,
    title: "ATAP SOMAD:",
    subtitle: "-10 GENTENG • BOLONG BESAR",
    xPct: 50,
    yPct: 18,
    accent: "#dc2626",
  },
  {
    id: "status_effect",
    startSec: 42.3,
    endSec: 46.2,
    title: "EFEK STATUS SOSIAL",
    subtitle: "Positional Goods (Pamer Harta)",
    xPct: 50,
    yPct: 17,
    accent: "#f59e0b",
  },
  {
    id: "thin_shield",
    startSec: 48.0,
    endSec: 51.1,
    title: "ATAP PELINDUNG MENIPIS",
    subtitle: "Saat Badai Hidup Datang",
    xPct: 50,
    yPct: 18,
    accent: "#38bdf8",
  },
];

// Deterministic detach timestamp (seconds) for the 12 hero tiles on Somad's front roof slope
export const TILE_DROP_TIMES = [
  14.45, // Tile 0: first iconic "prak!"
  31.25, 31.62, 32.00, 32.38, 32.76, 33.14, 33.52, 33.90, 34.18, // Tiles 1..9: rapid cascade
  999, 999, // Tiles 10..11 remain on outer edges so frame of roof stays clear
];

const CAM_KEYS: Record<number, CamKey[]> = {
  1: [
    {
      f: 0,
      cut: true,
      s: (f) => {
        const u = clamp01(f / 83);
        return {
          pos: [-0.85 + u * 0.4, 1.35 + u * 0.35, 3.2 - u * 4.8],
          look: [0.35, 1.95, -8.5],
          fov: 44,
        };
      },
    },
  ],
  2: [
    {
      f: 83,
      cut: true,
      s: (f) => {
        const u = clamp01((f - 83) / 50);
        return {
          pos: [0.45, 2.3 - u * 0.45, -1.5 - u * 0.6],
          look: [3.6, 4.3 - u * 3.1, -4.1],
          fov: 35,
          roll: 0.04,
        };
      },
    },
  ],
  3: [
    {
      f: 133,
      cut: true,
      s: (f) => ({
        pos: [-1.15 + pushK(f, 133, 0.004) * 0.8, 1.75, -1.2 - pushK(f, 133, 0.005) * 1.4],
        look: [1.4, 1.25, -4.5],
        fov: 40,
      }),
    },
  ],
  4: [
    {
      f: 233,
      cut: true,
      s: (f) => {
        const u = clamp01((f - 233) / 96);
        return {
          pos: [0.25 - u * 0.35, 0.95 + u * 0.2, -2.55 - u * 0.7],
          look: [1.55, 1.05, -4.4],
          fov: 38,
        };
      },
    },
  ],
  5: [
    {
      f: 329,
      cut: true,
      s: (f) => ({
        pos: [-0.45 + pushK(f, 329, 0.003) * 0.35, 1.55, -2.15 - pushK(f, 329, 0.004) * 0.55],
        look: [1.05, 1.38, -4.1],
        fov: 32,
        roll: -0.055,
      }),
    },
  ],
  6: [
    {
      f: 417,
      cut: true,
      s: (f) => {
        const u = clamp01((f - 417) / 100);
        return {
          pos: [0.15, 2.1 - u * 0.55, -1.35],
          look: [3.2, 4.45 - u * 3.8, -4.2],
          fov: 36,
        };
      },
    },
  ],
  7: [
    {
      f: 517,
      cut: true,
      s: (f) => ({
        pos: [-0.35 - pushK(f, 517, 0.003) * 0.35, 1.62, -6.2 - pushK(f, 517, 0.0035) * 0.55],
        look: [-2.05, 1.32, -8.45],
        fov: 35,
      }),
    },
  ],
  8: [
    {
      f: 649,
      cut: true,
      s: (f) => ({
        pos: [0.25 - pushK(f, 649, 0.003) * 0.35, 1.38, 3.1 - pushK(f, 649, 0.004) * 0.6],
        look: [-1.85, 1.38, 1.25],
        fov: 34,
      }),
    },
  ],
  9: [
    {
      f: 735,
      cut: true,
      s: (f) => ({
        pos: [-0.55 + pushK(f, 735, 0.0035) * 0.45, 1.62, -2.0 - pushK(f, 735, 0.004) * 0.5],
        look: [1.15, 1.35, -4.1],
        fov: 35,
        roll: 0.03,
      }),
    },
  ],
  10: [
    {
      f: 831,
      cut: true,
      s: (f) => ({
        pos: [0.45 + pushK(f, 831, 0.003) * 0.5, 1.55, -1.75 - pushK(f, 831, 0.004) * 0.7],
        look: [2.6, 1.32, -4.15],
        fov: 38,
      }),
    },
  ],
  11: [
    {
      f: 937,
      cut: true,
      s: (f) => {
        const u = clamp01((f - 937) / 97);
        return {
          pos: [-0.85, 2.35 + u * 0.65, -0.95 - u * 0.8],
          look: [3.2, 3.9 - u * 0.4, -4.2],
          fov: 40,
        };
      },
    },
  ],
  12: [
    {
      f: 1034,
      cut: true,
      s: (f) => ({
        pos: [0.25, 2.15, 1.8 - pushK(f, 1034, 0.005) * 2.2],
        look: [-1.2, 1.65, -8.5],
        fov: 42,
      }),
    },
    {
      f: 1138,
      dur: 28,
      s: (f) => ({
        pos: [0.35 + pushK(f, 1138, 0.003) * 0.5, 1.48, -1.6 - pushK(f, 1138, 0.004) * 0.6],
        look: [2.95, 1.15, -4.15],
        fov: 36,
      }),
    },
  ],
  13: [
    {
      f: 1255,
      cut: true,
      s: () => ({ pos: [0.1, 4.9, 3.4], look: [0.2, 2.5, -5.8], fov: 44 }),
    },
    {
      f: 1410,
      dur: 42,
      s: (f) => ({
        pos: [0.05, 4.4 - pushK(f, 1410, 0.002) * 0.6, 2.2 - pushK(f, 1410, 0.003) * 1.1],
        look: [0.6, 2.2, -5.2],
        fov: 40,
      }),
    },
  ],
  14: [
    {
      f: 1539,
      cut: true,
      s: (f) => ({
        pos: [0.55 + pushK(f, 1539, 0.002) * 0.3, 1.32, -2.05 - pushK(f, 1539, 0.003) * 0.45],
        look: [2.85, 1.05, -4.15],
        fov: 34,
      }),
    },
    {
      f: 1720,
      dur: 28,
      s: (f) => ({
        pos: [-0.25 - pushK(f, 1720, 0.002) * 0.3, 1.58, -5.6 - pushK(f, 1720, 0.003) * 0.5],
        look: [-2.15, 1.35, -8.35],
        fov: 36,
      }),
    },
  ],
};

export const DOF_STOPS: DofStop[] = [
  { f: 0, cInf: 0.45, focus: () => [0.5, 1.8, -5.5] },
  { f: 83, cInf: 0.65, focus: () => [3.2, 3.2, -4.1] },
  { f: 133, cInf: 0.45, focus: () => SOMAD_POS },
  { f: 329, cInf: 0.72, focus: () => [1.05, 1.4, -4.1] },
  { f: 417, cInf: 0.65, focus: () => [3.0, 2.6, -4.2] },
  { f: 517, cInf: 0.68, focus: () => BU_SITI_POS },
  { f: 649, cInf: 0.68, focus: () => PAK_RT_POS },
  { f: 735, cInf: 0.65, focus: () => SOMAD_POS },
  { f: 831, cInf: 0.55, focus: () => [2.6, 1.3, -4.15] },
  { f: 937, cInf: 0.55, focus: () => [3.2, 3.6, -4.2] },
  { f: 1034, cInf: 0.42, focus: () => [-0.8, 1.5, -7.5] },
  { f: 1138, cInf: 0.55, focus: () => [2.95, 1.15, -4.15] },
  { f: 1255, cInf: 0.35, focus: () => [0.4, 2.4, -5.5] },
  { f: 1539, cInf: 0.62, focus: () => [2.85, 1.1, -4.15] },
  { f: 1720, cInf: 0.65, focus: () => BU_SITI_POS },
];

export function camAt(shotId: number, f: number): Cam {
  const keys = CAM_KEYS[shotId] ?? CAM_KEYS[1];
  const base = evalCamKeys(keys, f);
  const [dx, dy] = evalKicks(KICKS, f, FPS);
  if (dx === 0 && dy === 0) return base;
  return {
    ...base,
    pos: [base.pos[0] + dx, base.pos[1] + dy, base.pos[2]],
    look: [base.look[0] + dx * 0.5, base.look[1] + dy * 0.5, base.look[2]],
  };
}
