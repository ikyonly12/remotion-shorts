/**
 * AKTING RONDE 5 (Bagian 1.2 + 7 PROMPT-RONDE5).
 *
 * Kata emosi diganti urutan tindakan tubuh berwaktu. Momen Dayang
 * Sumbi melihat luka = 5 langkah yang bisa dibaca, TIDAK bersamaan
 * (skill menandai 3 event <180ms sebagai BUSY_BEAT — gate memeriksa
 * jarak onset antar-event ≥0,35 dtk):
 *   1. senyum masih ada            t=0,00
 *   2. mata berhenti di dahi       t=0,55  (eyeline pindah, kedip berhenti)
 *   3. napas tertahan              t=1,05  (breath membeku, bahu naik diam)
 *   4. tangan berhenti di udara    t=1,55  (gerak tangan → nol, pose tahan)
 *   5. wajah berubah               t=2,15  (senyum runtuh → takut/ragu)
 * Tahan (hold) sesudahnya ≥0,8 dtk sebelum shot berikutnya (NO_HOLD).
 */
import type {Pose} from './skeleton';
import {
  blinkAt, lerpExpression, withIdle,
  type Expression, type ExpressionName,
} from './poses';
import {blendHandPose, HAND_POSES, type HandPoseDef} from './hand';

export {blinkAt, withIdle};

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const smooth = (v: number) => {
  const t = clamp01(v);
  return t * t * (3 - 2 * t);
};

/** Onset tiap langkah pengenalan (detik dari awal beat). */
export const RECOGNITION_EVENTS = [
  {step: 1, name: 'senyum-masih-ada', at: 0.0},
  {step: 2, name: 'mata-berhenti-di-dahi', at: 0.55},
  {step: 3, name: 'napas-tertahan', at: 1.05},
  {step: 4, name: 'tangan-berhenti-di-udara', at: 1.55},
  {step: 5, name: 'wajah-berubah', at: 2.15},
] as const;

/** Durasi beat penuh termasuk hold sesudah wajah berubah. */
export const RECOGNITION_DURATION = 3.1;

export type RecognitionState = {
  expression: Expression;
  eyeline: {x: number; y: number};
  blink: number;
  /** 0 napas normal .. 1 tertahan penuh (idle dibekukan sebesar ini). */
  breathHold: number;
  /** Pose tangan kanan hasil blend (mengulur → berhenti di udara). */
  handR: HandPoseDef;
  /** Kemajuan tangan mengulur 0..1; berhenti (turunan 0) sesudah langkah 4. */
  handReach: number;
  /** Geser iket Sangkuriang agar luka terlihat (0..0,35 satuan headHalf). */
  iketShift: number;
  step: number;
};

/**
 * Keadaan akting Dayang pada t detik beat pengenalan.
 * eyelineToScar = arah pandang menuju dahi Sangkuriang dari framing shot.
 */
export const recognitionAt = (
  t: number,
  eyelineToScar: {x: number; y: number} = {x: 0.45, y: -0.35},
): RecognitionState => {
  const e = RECOGNITION_EVENTS;
  // Langkah 2: mata pindah & berhenti (0,3 dtk gerak, lalu diam total).
  const eyeMove = smooth((t - e[1].at) / 0.3);
  const eyeline = {
    x: -0.15 + (eyelineToScar.x + 0.15) * eyeMove,
    y: 0.1 + (eyelineToScar.y - 0.1) * eyeMove,
  };
  // Langkah 3: napas tertahan.
  const breathHold = smooth((t - e[2].at) / 0.25);
  // Langkah 4: tangan mengulur sejak langkah 2, berhenti mendadak-diam
  // di udara pada langkah 4 (ease-out keras, lalu turunan nol).
  const reachRaw = clamp01((t - e[1].at) / (e[3].at - e[1].at));
  const handReach = 1 - Math.pow(1 - reachRaw, 3);
  const handR = blendHandPose(
    HAND_POSES.santai, HAND_POSES['menyentuh-wajah'], smooth(handReach),
  );
  // Langkah 5: wajah berubah paling akhir.
  const faceChange = smooth((t - e[4].at) / 0.45);
  const expression = lerpExpression(
    lerpExpression('senang', 'ragu', smooth((t - e[1].at) / 1.2) * 0.35),
    'takut', faceChange,
  );
  // Kedip normal sebelum langkah 2, berhenti total sesudahnya.
  const blink = t < e[1].at ? blinkAt(t, 3) : 0;
  const step = e.reduce((acc, ev) => (t >= ev.at ? ev.step : acc), 1);
  return {
    expression, eyeline, blink, breathHold, handR, handReach,
    iketShift: 0.3 * smooth((t - e[1].at) / 0.8),
    step,
  };
};

/**
 * Terapkan beat pengenalan ke pose Dayang: tangan kanan terangkat
 * mengulur ke dahi lalu berhenti; napas/idle dibekukan saat tertahan.
 */
export const recognitionPose = (base: Pose, t: number, seed = 3): Pose => {
  const st = recognitionAt(t);
  const idle = withIdle(base, t * (1 - st.breathHold * 0.92), seed);
  const r = st.handReach;
  return {
    ...idle,
    breath: (idle.breath ?? 0.5) * (1 - st.breathHold) + 0.72 * st.breathHold,
    headYaw: (idle.headYaw ?? 0) + 6 * smooth((t - 0.55) / 0.4),
    headPitch: (idle.headPitch ?? 0) - 5 * smooth((t - 0.55) / 0.4),
    armR: {
      pitch: idle.armR.pitch + (88 - idle.armR.pitch) * r,
      abd: idle.armR.abd + (14 - idle.armR.abd) * r,
      elbow: idle.armR.elbow + (34 - idle.armR.elbow) * r,
      wrist: -8 * r,
    },
  };
};

/**
 * Gerak sekunder kain/iket: ayunan tertinggal (lag) dari gerak tubuh +
 * angin global shot. Deterministik dari t (detik) & kecepatan yaw tubuh.
 */
export const clothSwayAt = (
  t: number, windRad = 0.06, bodyYawVelDeg = 0, seed = 0,
): number =>
  Math.sin(t * 2.3 + seed * 1.9) * windRad
  + Math.sin(t * 3.7 + seed) * windRad * 0.4
  - bodyYawVelDeg * 0.004;

/** Ekspresi bernama → objek (re-ekspor ringkas untuk scene). */
export const exprOf = (name: ExpressionName): Expression =>
  lerpExpression(name, name, 0);
