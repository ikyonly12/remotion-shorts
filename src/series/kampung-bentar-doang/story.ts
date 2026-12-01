// Timeline, camera choreography, clock time-jump physics & DOF stops for
// "Di Kampung Ini, Tiap Kamu Bilang 'Bentar Doang', Matahari Langsung Loncat Tiga Jam!".
// Locked 1:1 to STORY_BEATS (breakdown.ts) and voice/words.json (200 words, 58.77s -> 1785 frames @ 30fps).
import { Cam, CamKey, DofStop, Kick, ShotSpec, clamp01, evalCamKeys, evalKicks, handheldSway, pushK } from "../../core/camera";
import { CalloutItem } from "../../core/Subtitles";
import { STORY_AUDIT, STORY_BEATS } from "./breakdown";

export const FPS = 30;
export const TOTAL = 1785; // 59.50s
export const FLASH_AT = 70; // 2.33s hook spin impact

type ShotTiming = { a: number; b: number; sunAz: number; sunEl: number; xfade?: number };

const TIMINGS: Record<number, ShotTiming> = {
  1: { a: 0, b: 70, sunAz: 118, sunEl: 20 },
  2: { a: 70, b: 115, sunAz: 85, sunEl: 28 },
  3: { a: 115, b: 208, sunAz: 122, sunEl: 18, xfade: 6 },
  4: { a: 208, b: 323, sunAz: 116, sunEl: 21 },
  5: { a: 323, b: 435, sunAz: 110, sunEl: 23 },
  6: { a: 435, b: 560, sunAz: 42, sunEl: 58 },
  7: { a: 560, b: 691, sunAz: 36, sunEl: 62 },
  8: { a: 691, b: 785, sunAz: 44, sunEl: 56, xfade: 6 },
  9: { a: 785, b: 846, sunAz: 40, sunEl: 58 },
  10: { a: 846, b: 933, sunAz: -102, sunEl: 16 },
  11: { a: 933, b: 999, sunAz: -116, sunEl: 11 },
  12: { a: 999, b: 1089, sunAz: -124, sunEl: 7, xfade: 6 },
  13: { a: 1089, b: 1234, sunAz: -128, sunEl: 6 },
  14: { a: 1234, b: 1310, sunAz: -145, sunEl: 28 },
  15: { a: 1310, b: 1408, sunAz: -140, sunEl: 26 },
  16: { a: 1408, b: 1510, sunAz: -138, sunEl: 26 },
  17: { a: 1510, b: 1617, sunAz: -142, sunEl: 25 },
  18: { a: 1617, b: TOTAL, sunAz: -142, sunEl: 25 },
};

export const SHOTS: ShotSpec[] = STORY_BEATS.map((beat) => {
  const tm = TIMINGS[beat.id];
  return {
    id: beat.id,
    a: tm.a,
    b: tm.b,
    light: STORY_AUDIT.synthesizedMoods[beat.id].lightKey,
    sunAz: tm.sunAz,
    sunEl: tm.sunEl,
    ...(tm.xfade ? { xfade: tm.xfade } : {}),
  };
});

export const KICKS: Kick[] = [
  { t: 2.35, amp: 0.055, dur: 7 },  // Hook clock spin
  { t: 14.55, amp: 0.075, dur: 8 }, // Time jump 1: 07:00 -> 10:00
  { t: 31.12, amp: 0.07, dur: 8 },  // Time jump 2: 13:00 -> 17:00
  { t: 41.18, amp: 0.08, dur: 8 },  // Time jump 3: 17:00 -> 22:00 (Blap!)
];

export const CALLOUTS: CalloutItem[] = [
  {
    id: "rule",
    startSec: 0.35,
    endSec: 3.7,
    title: "KUTUKAN KAMPUNG",
    subtitle: "BILANG 'BENTAR DOANG' = +3 JAM",
    xPct: 50,
    yPct: 17,
    accent: "#d97706",
  },
  {
    id: "jump1",
    startSec: 15.1,
    endSec: 18.4,
    title: "07:00 → 10:00 WIB",
    subtitle: "PASAR LANGSUNG TUTUP",
    xPct: 50,
    yPct: 17,
    accent: "#dc2626",
  },
  {
    id: "jump2",
    startSec: 31.2,
    endSec: 33.4,
    title: "13:00 → 17:00 WIB",
    subtitle: "LANGIT ANJLOK SENJA",
    xPct: 50,
    yPct: 17,
    accent: "#ea580c",
  },
  {
    id: "fallacy",
    startSec: 43.8,
    endSec: 49.8,
    title: "PLANNING FALLACY",
    subtitle: "Otak Meremehkan Gangguan di Jalan",
    xPct: 50,
    yPct: 17,
    accent: "#38bdf8",
  },
];

const ss = (u: number) => {
  const c = clamp01(u);
  return c * c * (3 - 2 * c);
};

/** Deterministic village clock hands angle (hours float) synchronized to story beats. */
export function clockHoursAt(t: number): number {
  if (t < 2.33) return 7.0 + t * 0.04;
  if (t < 3.83) return 7.1 + ss((t - 2.33) / 1.4) * 3.15; // Hook spin 7 -> 10:15
  if (t < 14.5) return 7.05 + (t - 3.83) * 0.012; // Steady morning 07:03 -> 07:11
  if (t < 16.9) return 7.18 + ss((t - 14.5) / 2.2) * 3.07; // Time Jump 1 -> 10:15
  return 10.25;
}

/** Deterministic door open fraction (0 = shut, 1 = wide open) in Beats 16-18. */
export function houseDoorOpenAt(t: number): number {
  if (t < 50.1) return 0;
  if (t < 51.4) return ss((t - 50.1) / 1.15);
  return 1;
}

const makeBeatCamKey = (id: number): CamKey[] => {
  const beat = STORY_BEATS.find((b) => b.id === id) ?? STORY_BEATS[0];
  const tm = TIMINGS[id];
  const span = Math.max(1, tm.b - tm.a);
  const c = beat.camera;
  const dx = c.look[0] - c.pos[0];
  const dy = c.look[1] - c.pos[1];
  const dz = c.look[2] - c.pos[2];
  const len = Math.hypot(dx, dy, dz) || 1;
  // Subtle continuous push-in + gentle horizontal parallax + handheld sway
  const push = id === 2 || id === 7 || id === 10 || id === 18 ? 0.38 : 0.62;
  const sideDrift = id % 2 === 0 ? 0.16 : -0.16;

  return [
    {
      f: tm.a,
      cut: true,
      s: (f) => {
        const u = clamp01((f - tm.a) / span);
        const t = f / FPS;
        const sw = handheldSway(t, id >= 12 ? 0.008 : 0.006);
        const k = push * u;
        return {
          pos: [
            c.pos[0] + (dx / len) * k + sideDrift * u + sw.dp[0],
            c.pos[1] + (dy / len) * k + sw.dp[1],
            c.pos[2] + (dz / len) * k + sw.dp[2],
          ],
          look: [c.look[0] + sw.dl[0], c.look[1] + sw.dl[1], c.look[2]],
          fov: pushK(c.fov, id === 6 || id === 14 ? 2.5 : -1.5, u),
          roll: c.roll ?? 0,
        };
      },
    },
  ];
};

const CAM_KEYS: Record<number, CamKey[]> = Object.fromEntries(
  STORY_BEATS.map((b) => [b.id, makeBeatCamKey(b.id)]),
);

export function camAt(shotId: number, frame: number): Cam {
  const base = evalCamKeys(CAM_KEYS[shotId] ?? CAM_KEYS[1], frame);
  const kick = evalKicks(KICKS, frame / FPS);
  if (!kick) return base;
  return {
    ...base,
    pos: [base.pos[0] + kick[0], base.pos[1] + kick[1], base.pos[2]],
  };
}

export const DOF_STOPS: DofStop[] = [
  { f: 0, cInf: 3.4, focus: () => [0.2, 1.5, -6.5] },
  { f: 70, cInf: 4.8, focus: () => [1.45, 3.15, -9.6] },
  { f: 115, cInf: 3.2, focus: () => [-0.2, 1.2, -4.2] },
  { f: 208, cInf: 4.2, focus: () => [-1.35, 1.4, -3.3] },
  { f: 323, cInf: 4.4, focus: () => [-0.35, 1.45, -3.2] },
  { f: 435, cInf: 3.8, focus: () => [1.45, 2.8, -9.6] },
  { f: 560, cInf: 5.4, focus: () => [-0.75, 1.48, -3.1] },
  { f: 691, cInf: 3.4, focus: () => [-2.2, 1.3, 57.2] },
  { f: 785, cInf: 4.4, focus: () => [-2.1, 1.35, 58.2] },
  { f: 846, cInf: 5.2, focus: () => [-2.7, 1.45, 57.6] },
  { f: 933, cInf: 3.6, focus: () => [-1.8, 1.4, 56.8] },
  { f: 999, cInf: 3.4, focus: () => [0.0, 1.4, 118.0] },
  { f: 1089, cInf: 4.5, focus: () => [-0.55, 1.42, 118.4] },
  { f: 1234, cInf: 3.4, focus: () => [0.0, 2.2, 114.5] },
  { f: 1310, cInf: 3.8, focus: () => [0.1, 1.45, 116.5] },
  { f: 1408, cInf: 4.4, focus: () => [-0.3, 1.45, 115.2] },
  { f: 1510, cInf: 5.0, focus: () => [-1.1, 1.48, 114.2] },
  { f: 1617, cInf: 5.8, focus: () => [-0.65, 1.52, 114.4] },
];
