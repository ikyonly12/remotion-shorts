// Timeline, camera choreography, callouts, and DOF stops for "POV Dompet Kulit Pas Tanggal Gajian".
// All cues are locked directly to Edge-TTS WordBoundary timestamps in voice/words.json (63.90 s + 15 f tail = 1932 frames).
import { Cam, CamKey, DofStop, Kick, ShotSpec, V3, clamp01, evalCamKeys, evalKicks, pushK } from "../../core/camera";
import { CalloutItem } from "../../core/Subtitles";

export const FPS = 30;
export const TOTAL = 1932; // 64.40s
export const FLASH_AT = 102; // 3.40s ("Tapi anehnya..." flash transition fat -> thin)

// Key landmarks in the 3D scene
export const CAFE_TABLE: V3 = [0, 0, 0];
export const WALLET_ON_TABLE: V3 = [-0.14, 0.82, 0.16];
export const ATM_POS: V3 = [-4.2, 0, -4.4];
export const BUDI_ATM_POS: V3 = [-2.55, 0, -3.75];

export const SHOTS: ShotSpec[] = [
  { id: 1, a: 0, b: 102, light: "golden", sunAz: 132, sunEl: 44 },        // 0.00-3.40s: Macro fat wallet front-lit golden
  { id: 2, a: 102, b: 210, light: "moody" },                                // 3.40-7.00s: Flash -> thin wallet + receipt + coffee
  { id: 3, a: 210, b: 345, light: "golden", sunAz: 135, sunEl: 42, xfade: 7 }, // 7.00-11.50s: ATM corner establishing
  { id: 4, a: 345, b: 552, light: "golden", sunAz: 135, sunEl: 42 },           // 11.50-18.40s: Budi promises to be frugal
  { id: 5, a: 552, b: 660, light: "night", xfade: 7 },                      // 18.40-22.00s: Night cafe walk under neon & string lights
  { id: 6, a: 660, b: 838, light: "night" },                                // 22.00-27.93s: Budi & Cashier ("Rp 180.000")
  { id: 7, a: 838, b: 1005, light: "night", xfade: 6 },                     // 27.93-33.50s: Hangout & midnight checkout escalation
  { id: 8, a: 1005, b: 1128, light: "night" },                              // 33.50-37.60s: Macro wallet bills flying out one by one
  { id: 9, a: 1128, b: 1550, light: "moody", xfade: 8 },                    // 37.60-51.67s: Mental Accounting explanation
  { id: 10, a: 1550, b: TOTAL, light: "day", xfade: 8 },                    // 51.67-64.40s: Morning reality + Budi shock + punchline
];

export const KICKS: Kick[] = [
  { t: 3.42, amp: 0.06, dur: 7 },   // flash fat -> thin
  { t: 25.35, amp: 0.04, dur: 7 },  // "Totalnya seratus delapan puluh ribu"
  { t: 29.40, amp: 0.045, dur: 7 }, // "Gas!"
  { t: 33.00, amp: 0.045, dur: 7 }, // "Langsung cekout!"
  { t: 56.70, amp: 0.055, dur: 7 }, // "Lah, Dompet..."
];

export const CALLOUTS: CalloutItem[] = [
  {
    id: "payday",
    startSec: 0.4,
    endSec: 3.1,
    title: "TANGGAL 25",
    subtitle: "DOMPET FULL SENYUM",
    xPct: 50,
    yPct: 18,
    accent: "#16a34a",
  },
  {
    id: "hemat",
    startSec: 14.85,
    endSec: 18.1,
    title: "TEKAT BUDI:",
    subtitle: "BULAN INI WAJIB HEMAT",
    xPct: 50,
    yPct: 19,
    accent: "#2563eb",
  },
  {
    id: "bill180",
    startSec: 25.1,
    endSec: 27.8,
    title: "KOPI + SNACK",
    subtitle: "- Rp 180.000",
    xPct: 50,
    yPct: 19,
    accent: "#dc2626",
  },
  {
    id: "mental_acc",
    startSec: 41.1,
    endSec: 44.3,
    title: "MENTAL ACCOUNTING",
    subtitle: "Efek 'Uang Panas' Gajian",
    xPct: 50,
    yPct: 18,
    accent: "#d97706",
  },
  {
    id: "bills_due",
    startSec: 47.7,
    endSec: 51.4,
    title: "YANG LUPA DIHITUNG:",
    subtitle: "CICILAN • LISTRIK • KOS",
    xPct: 50,
    yPct: 19,
    accent: "#dc2626",
  },
];

const CAM_KEYS: Record<number, CamKey[]> = {
  1: [
    {
      f: 0,
      cut: true,
      s: (f) => ({
        pos: [-0.95 + pushK(f, 0, 0.004) * 0.45, 1.62 - pushK(f, 0, 0.002) * 0.2, 1.85 - pushK(f, 0, 0.005)],
        look: [-0.14, 0.90, 0.16],
        fov: 32,
      }),
    },
  ],
  2: [
    {
      f: 102,
      cut: true,
      s: (f) => ({
        pos: [0.85 - pushK(f, 102, 0.003) * 0.3, 1.56 - pushK(f, 102, 0.002) * 0.15, 1.75 - pushK(f, 102, 0.004)],
        look: [-0.04, 0.88, 0.10],
        fov: 32,
      }),
    },
  ],
  3: [
    {
      f: 210,
      cut: true,
      s: (f) => ({
        pos: [-0.9, 1.95, 1.55 - pushK(f, 210, 0.0025) * 1.1],
        look: [-3.25, 1.32, -4.05],
        fov: 40,
      }),
    },
  ],
  4: [
    {
      f: 345,
      cut: true,
      s: () => ({ pos: [-1.1, 1.68, -0.35], look: [-2.55, 1.38, -3.75], fov: 36 }),
    },
    {
      f: 445,
      dur: 32,
      s: (f) => ({
        pos: [-1.65 + pushK(f, 445, 0.002) * 0.25, 1.60, -1.25 - pushK(f, 445, 0.003) * 0.5],
        look: [-2.55, 1.44, -3.75],
        fov: 32,
      }),
    },
  ],
  5: [
    {
      f: 552,
      cut: true,
      s: (f) => {
        const u = clamp01((f - 552) / 108);
        return {
          pos: [-1.8 + u * 0.85, 2.35, 3.35 - u * 0.6],
          look: [-0.15 + u * 0.75, 1.45, -1.7],
          fov: 42,
        };
      },
    },
  ],
  6: [
    {
      f: 660,
      cut: true,
      s: () => ({ pos: [1.35, 1.62, 1.45], look: [-0.55, 1.34, -1.35], fov: 34 }),
    },
    {
      f: 740,
      dur: 24,
      s: (f) => ({
        pos: [0.35 - pushK(f, 740, 0.002) * 0.2, 1.66, 1.65 - pushK(f, 740, 0.003) * 0.3],
        look: [1.35, 1.36, -1.65],
        fov: 36,
      }),
    },
  ],
  7: [
    {
      f: 838,
      cut: true,
      s: (f) => ({
        pos: [-2.1 + pushK(f, 838, 0.003) * 0.9, 2.45, 4.3 - pushK(f, 838, 0.004) * 1.0],
        look: [0.35, 1.18, -0.75],
        fov: 42,
      }),
    },
  ],
  8: [
    {
      f: 1005,
      cut: true,
      s: (f) => ({
        pos: [0.72 - pushK(f, 1005, 0.003) * 0.25, 1.50 + pushK(f, 1005, 0.002) * 0.2, 1.55 - pushK(f, 1005, 0.003) * 0.35],
        look: [-0.14, 1.05, 0.16],
        fov: 31,
      }),
    },
  ],
  9: [
    {
      f: 1128,
      cut: true,
      s: () => ({ pos: [2.8, 3.3, 4.6], look: [-0.4, 1.15, -0.8], fov: 40 }),
    },
    {
      f: 1320,
      dur: 45,
      s: (f) => ({
        pos: [1.65 - pushK(f, 1320, 0.002) * 0.4, 2.45, 3.3 - pushK(f, 1320, 0.003) * 0.6],
        look: [-0.2, 1.1, -0.3],
        fov: 35,
      }),
    },
  ],
  10: [
    {
      f: 1550,
      cut: true,
      s: () => ({ pos: [-0.78, 1.48, 1.55], look: [-0.04, 0.88, 0.05], fov: 30 }),
    },
    {
      f: 1695,
      dur: 34,
      s: (f) => ({
        pos: [-0.15 + pushK(f, 1695, 0.0015) * 0.2, 1.58, 2.75 - pushK(f, 1695, 0.0025) * 0.35],
        look: [-0.45, 1.18, -0.55],
        fov: 36,
      }),
    },
  ],
};

export const DOF_STOPS: DofStop[] = [
  { f: 0, cInf: 0.85, focus: () => WALLET_ON_TABLE },
  { f: 102, cInf: 0.85, focus: () => WALLET_ON_TABLE },
  { f: 210, cInf: 0.5, focus: () => [-2.7, 1.35, -3.9] },
  { f: 552, cInf: 0.45, focus: () => [0.2, 1.3, -1.5] },
  { f: 660, cInf: 0.65, focus: () => [-0.55, 1.38, -1.35] },
  { f: 740, cInf: 0.65, focus: () => [1.55, 1.38, -1.65] },
  { f: 838, cInf: 0.45, focus: () => [0.1, 1.15, -0.5] },
  { f: 1005, cInf: 0.9, focus: () => WALLET_ON_TABLE },
  { f: 1128, cInf: 0.4, focus: () => [-0.2, 1.1, -0.4] },
  { f: 1550, cInf: 0.85, focus: () => WALLET_ON_TABLE },
  { f: 1695, cInf: 0.55, focus: () => [-0.45, 1.18, -0.55] },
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
