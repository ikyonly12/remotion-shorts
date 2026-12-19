/**
 * Pustaka pose aksi naskah (§2.3): line of action C/S, contrapposto,
 * asimetri (no twinning), kepala miring, emosi terbaca dari tubuh.
 * Sudut derajat; raise 0 menggantung, 90 depan horizontal, 180 ke atas.
 */
import type {PoseDef} from './anatomy';
import type {Expression, PoseName} from './types';
import {TAU, clamp} from './util';

const base: PoseDef = {
  pelvisDrop: 0, pelvisFwd: 0, lean: 2, chestLean: 0,
  headPitch: 0, headTilt: 3, headTurn: 0, shrug: 0,
  armL: {raise: -6, abduct: 9, elbow: 14, hand: 'santai'},
  armR: {raise: 4, abduct: 13, elbow: 26, hand: 'santai'},
  legL: {swing: 3, spread: 4, knee: 3},
  legR: {swing: -7, spread: 6, knee: 9, ankle: 6},
};

export const POSES: Record<PoseName, PoseDef> = {
  // Contrapposto: berat di kaki kiri, panggul miring, bahu lawan, lengan beda.
  berdiri: {...base},
  jalan: {...base}, // diganti walkPose() per frame
  menenun: {
    ...base, seated: true, prop: 'toropong',
    pelvisDrop: 238, pelvisFwd: 6, lean: 10, chestLean: 4,
    headPitch: 17, headTilt: 5, shrug: -2,
    armL: {raise: 38, abduct: 2, elbow: 50, hand: 'pegang-kain'},
    armR: {raise: 32, abduct: -4, elbow: 62, hand: 'pegang-benda'},
    legL: {swing: 78, spread: 26, knee: 118},
    legR: {swing: 70, spread: 34, knee: 128},
  },
  berburu: {
    ...base, prop: 'busur', lean: 6, chestLean: 3, headPitch: -2, headTilt: -4,
    pelvisDrop: 14,
    armL: {raise: 88, abduct: 4, elbow: 4, hand: 'genggam'},
    armR: {raise: 66, abduct: 30, elbow: 118, hand: 'pegang-benda'},
    legL: {swing: 20, spread: 7, knee: 12},
    legR: {swing: -24, spread: 10, knee: 16, ankle: 14},
  },
  merantau: {...base, prop: 'buntalan'}, // walkPose + buntalan
  melamar: {
    ...base, prop: 'bunga', lean: 4, chestLean: -3,
    headPitch: -13, headTilt: 6, shrug: 2,
    pelvisDrop: 148, pelvisFwd: -8,
    armL: {raise: 50, abduct: -8, elbow: 38, hand: 'pegang-benda'},
    armR: {raise: 54, abduct: 6, elbow: 24, hand: 'pegang-benda'},
    legL: {swing: 0, spread: 6, knee: 0, footTarget: {fwd: 108, lat: 44, y: -22}},
    legR: {swing: 0, spread: 8, knee: 0, footTarget: {fwd: -118, lat: -40, y: -16}},
  },
  berlutut: {
    ...base, lean: 8, headPitch: 14, headTilt: 4, pelvisDrop: 152, pelvisFwd: -10,
    armL: {raise: 30, abduct: 14, elbow: 44, hand: 'terbuka'},
    armR: {raise: 22, abduct: 20, elbow: 58, hand: 'terbuka'},
    legL: {swing: 0, spread: 6, knee: 0, footTarget: {fwd: 104, lat: 42, y: -22}},
    legR: {swing: 0, spread: 8, knee: 0, footTarget: {fwd: -120, lat: -42, y: -16}},
  },
  duduk: {
    ...base, seated: true, pelvisDrop: 232, lean: 6, headPitch: 8, headTilt: 5,
    armL: {raise: 34, abduct: 18, elbow: 30, hand: 'santai'},
    armR: {raise: 26, abduct: 24, elbow: 44, hand: 'santai'},
    legL: {swing: 74, spread: 24, knee: 112},
    legR: {swing: 66, spread: 32, knee: 122},
  },
  menunjuk: {
    ...base, lean: 9, chestLean: 4, headPitch: -4, headTilt: -3, headTurn: 16, pelvisDrop: 8,
    armL: {raise: -26, abduct: 18, elbow: 20, hand: 'genggam'},
    armR: {raise: 74, abduct: 6, elbow: 3, hand: 'tunjuk'},
    legL: {swing: 22, spread: 4, knee: 10},
    legR: {swing: -18, spread: 7, knee: 14, ankle: 12},
  },
  memimpin: {
    ...base, lean: -2, chestLean: -5, headPitch: -9, headTilt: -4, shrug: 3,
    armL: {raise: -14, abduct: 30, elbow: 84, hand: 'genggam'},
    armR: {raise: 158, abduct: 22, elbow: 12, hand: 'terbuka'},
    legL: {swing: 12, spread: 13, knee: 7},
    legR: {swing: -14, spread: 16, knee: 11, ankle: 8},
  },
  'kibas-kain': {
    ...base, prop: 'kain-merah', lean: -4, chestLean: -4,
    headPitch: -16, headTilt: 5, shrug: 6, pelvisDrop: 10,
    armL: {raise: 148, abduct: 38, elbow: 24, hand: 'pegang-kain'},
    armR: {raise: 166, abduct: 30, elbow: 10, hand: 'pegang-kain'},
    legL: {swing: 12, spread: 5, knee: 12},
    legR: {swing: -16, spread: 7, knee: 18, ankle: 16},
  },
  menendang: {
    ...base, lean: -16, chestLean: -7, headPitch: 6, headTilt: -7,
    pelvisDrop: 16, pelvisFwd: -26, shrug: 4,
    armL: {raise: -48, abduct: 52, elbow: 30, hand: 'genggam'},
    armR: {raise: 72, abduct: 60, elbow: 46, hand: 'genggam'},
    legL: {swing: -4, spread: 6, knee: 8},
    legR: {swing: 0, spread: 8, knee: 0, footTarget: {fwd: 282, lat: -30, y: -298}},
  },
  panik: {
    ...base, lean: -6, chestLean: -3, headPitch: -12, headTilt: 8, shrug: 10,
    pelvisDrop: 22,
    armL: {raise: 128, abduct: 52, elbow: 58, hand: 'terbuka'},
    armR: {raise: 104, abduct: 64, elbow: 86, hand: 'terbuka'},
    legL: {swing: 16, spread: 7, knee: 20},
    legR: {swing: -22, spread: 9, knee: 26, ankle: 18},
  },
  sedih: {
    ...base, lean: 13, chestLean: 9, headPitch: 26, headTilt: 7, shrug: -7,
    pelvisDrop: 12,
    armL: {raise: 8, abduct: 6, elbow: 10, hand: 'santai'},
    armR: {raise: 14, abduct: 10, elbow: 22, hand: 'pegang-kain'},
    legL: {swing: 4, spread: 5, knee: 6},
    legR: {swing: -6, spread: 8, knee: 10, ankle: 6},
  },
  marah: {
    ...base, lean: 11, chestLean: 6, headPitch: 10, headTilt: -5, shrug: 5,
    pelvisDrop: 30, pelvisFwd: 14,
    armL: {raise: -30, abduct: 26, elbow: 96, hand: 'genggam'},
    armR: {raise: 38, abduct: 34, elbow: 104, hand: 'genggam'},
    legL: {swing: 24, spread: 14, knee: 24},
    legR: {swing: -28, spread: 17, knee: 28, ankle: 16},
  },
};

/** Ekspresi bawaan tiap pose (bisa ditimpa prop expression). */
export const POSE_EXPRESSION: Partial<Record<PoseName, Expression>> = {
  menenun: 'senang', berburu: 'tegas', merantau: 'sedih', melamar: 'cinta',
  menunjuk: 'tegas', memimpin: 'tegas', 'kibas-kain': 'takut',
  menendang: 'marah', panik: 'takut', sedih: 'sedih', marah: 'marah',
  berlutut: 'ragu',
};

/**
 * Siklus jalan lengkap contact→down→passing→up (§2.6).
 * Kaki stance bergerak lurus ke belakang relatif panggul (IK menapak,
 * tidak sliding), kaki swing melengkung arcs dengan lutut tertekuk,
 * lengan berayun berlawanan kaki, panggul naik-turun 2x per siklus.
 */
export const walkPose = (
  frame: number,
  fps: number,
  stepsPerSec: number,
  stride: number,
  hipHeight: number,
  ankleH: number,
  carryBundle: boolean,
): PoseDef => {
  const cycle = (frame / fps) * (stepsPerSec / 2); // siklus penuh 2 langkah
  const phase = (cycle % 1) * TAU;
  const foot = (ph: number) => {
    // ph 0..1: 0..0.5 stance (contact→down→passing→up), 0.5..1 swing
    const p = ((ph % 1) + 1) % 1;
    if (p < 0.5) {
      const t = p / 0.5;
      return {fwd: stride * (1 - 2 * t), lift: 0};
    }
    const t = (p - 0.5) / 0.5;
    const ease = t * t * (3 - 2 * t);
    return {fwd: stride * (-1 + 2 * ease), lift: Math.sin(t * Math.PI) * stride * 0.34};
  };
  const cyc = cycle % 1;
  const fL = foot(cyc);
  const fR = foot(cyc + 0.5);
  const bob = Math.abs(Math.sin(phase)) * -7 + 4; // down saat contact
  const sway = Math.sin(phase) * 5;
  const armSwing = Math.sin(phase) * 26;
  void hipHeight;
  return {
    ...base,
    prop: carryBundle ? 'buntalan' : undefined,
    pelvisDrop: 12 + bob,
    lean: 7, chestLean: 2, headPitch: 3, headTilt: 2 + sway * 0.3,
    armL: carryBundle
      ? {raise: 104, abduct: 24, elbow: 62, hand: 'genggam'} // pegang tongkat buntalan
      : {raise: -armSwing, abduct: 10, elbow: 24 + Math.max(0, -armSwing) * 0.5, hand: 'santai'},
    armR: {raise: armSwing, abduct: 12, elbow: 26 + Math.max(0, armSwing) * 0.5, hand: 'santai'},
    legL: {swing: 0, spread: 5, knee: 0, footTarget: {fwd: fL.fwd, lat: 34, y: -ankleH - fL.lift}},
    legR: {swing: 0, spread: 5, knee: 0, footTarget: {fwd: fR.fwd, lat: -34, y: -ankleH - fR.lift}},
  };
};

export const clampPose = (p: PoseDef): PoseDef => ({
  ...p,
  armL: {...p.armL, elbow: clamp(p.armL.elbow, 0, 152)},
  armR: {...p.armR, elbow: clamp(p.armR.elbow, 0, 152)},
});
