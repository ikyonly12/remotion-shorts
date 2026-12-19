/**
 * TANGAN RONDE 6 (Bagian 8 PROMPT-RONDE5) — perbaikan kritik ronde 4
 * "jari tumpukan belah ketupat / tangan raksasa lembek".
 *
 * Anatomi yang dimodelkan eksplisit:
 * - telapak berbentuk: punggung tangan (kapsul lebar meruncing ke
 *   pangkal jari), gundukan pangkal ibu jari (thenar), sisi kelingking
 *   (hypothenar), baris buku jari melengkung;
 * - 4 jari × 3 ruas (proksimal 45% / tengah 32% / ujung 23% panjang
 *   jari) menekuk DI SENDI — FK 2D dengan foreshortening cos(sudut
 *   kumulatif): jari menekuk ke arah kamera memendek, menekuk penuh
 *   ujungnya kembali menimpa telapak (genggaman terbaca);
 * - ibu jari 2 ruas + pangkal metakarpal keluar dari SISI telapak
 *   (thenar), bukan dari baris jari;
 * - ukuran: panjang tangan 0,108H (Drillis & Contini) ≈ sepanjang
 *   wajah dagu→garis rambut 0,11H — dicek gate, bukan diklaim.
 *
 * Pustaka 8 pose: santai, menggenggam, menunjuk, membuka,
 * mencubit-kain, memegang-busur, menyentuh-wajah, mendorong.
 * Pose = data sudut sendi → bisa di-blend (aktng: tangan berhenti).
 */
import type {Side, Vec2} from './skeleton';
import {capsule, ellipse, type Prim} from './sdf';

export type HandPoseName =
  | 'santai' | 'menggenggam' | 'menunjuk' | 'membuka'
  | 'mencubit-kain' | 'memegang-busur' | 'menyentuh-wajah' | 'mendorong';

/** Nama lama ronde 4 tetap diterima scene lama. */
export type HandShape = HandPoseName | 'open' | 'grip' | 'point' | 'fist';

export type FingerCurl = [number, number, number]; // MCP, PIP, DIP (derajat)

export type HandPoseDef = {
  /** Tekukan per jari [telunjuk, tengah, manis, kelingking]. */
  fingers: [FingerCurl, FingerCurl, FingerCurl, FingerCurl];
  /** Ibu jari: [pangkal, ruas1, ruas2] + oposisi (0 di sisi, 1 menyeberang telapak). */
  thumb: FingerCurl;
  thumbOpposition: number;
  /** Rentang kipas jari 0 rapat .. 1 lebar. */
  spread: number;
  /** Cekungan telapak 0 datar (mendorong) .. 1 menggenggam. */
  cup: number;
};

export const HAND_POSES: Record<HandPoseName, HandPoseDef> = {
  santai: {
    fingers: [[16, 22, 12], [18, 24, 14], [20, 26, 14], [24, 30, 16]],
    thumb: [10, 14, 10], thumbOpposition: 0.15, spread: 0.25, cup: 0.25,
  },
  menggenggam: {
    fingers: [[76, 94, 52], [80, 98, 56], [82, 100, 56], [84, 100, 54]],
    thumb: [38, 30, 18], thumbOpposition: 0.85, spread: 0.05, cup: 1,
  },
  menunjuk: {
    fingers: [[3, 4, 2], [80, 96, 54], [82, 98, 54], [84, 98, 52]],
    thumb: [44, 34, 16], thumbOpposition: 0.7, spread: 0.1, cup: 0.8,
  },
  membuka: {
    fingers: [[2, 3, 2], [1, 2, 1], [2, 3, 2], [4, 5, 3]],
    thumb: [4, 6, 4], thumbOpposition: 0, spread: 1, cup: 0.05,
  },
  'mencubit-kain': {
    // Telunjuk + ibu jari bertemu mencubit; tiga jari lain melipat longgar.
    fingers: [[42, 38, 14], [52, 58, 30], [56, 62, 32], [60, 64, 34]],
    thumb: [30, 26, 12], thumbOpposition: 0.92, spread: 0.15, cup: 0.55,
  },
  'memegang-busur': {
    // Jari melilit gagang, ibu jari menahan sisi berlawanan (brace).
    fingers: [[64, 78, 44], [70, 84, 48], [72, 86, 48], [74, 86, 46]],
    thumb: [16, 12, 8], thumbOpposition: 0.3, spread: 0.05, cup: 0.9,
  },
  'menyentuh-wajah': {
    fingers: [[28, 36, 18], [30, 38, 20], [32, 40, 20], [36, 44, 22]],
    thumb: [22, 18, 10], thumbOpposition: 0.35, spread: 0.12, cup: 0.45,
  },
  mendorong: {
    fingers: [[5, 7, 4], [4, 6, 3], [5, 7, 4], [7, 9, 5]],
    thumb: [8, 10, 6], thumbOpposition: 0.1, spread: 0.55, cup: 0,
  },
};

export const resolveHandPose = (shape: HandShape): HandPoseDef => {
  switch (shape) {
    case 'open': return HAND_POSES.membuka;
    case 'grip': case 'fist': return HAND_POSES.menggenggam;
    case 'point': return HAND_POSES.menunjuk;
    default: return HAND_POSES[shape];
  }
};

/** Blend dua pose tangan (transisi akting, mis. tangan berhenti di udara). */
export const blendHandPose = (a: HandPoseDef, b: HandPoseDef, t: number): HandPoseDef => {
  const L = (x: number, y: number) => x + (y - x) * t;
  const fc = (x: FingerCurl, y: FingerCurl): FingerCurl =>
    [L(x[0], y[0]), L(x[1], y[1]), L(x[2], y[2])];
  return {
    fingers: [fc(a.fingers[0], b.fingers[0]), fc(a.fingers[1], b.fingers[1]),
      fc(a.fingers[2], b.fingers[2]), fc(a.fingers[3], b.fingers[3])],
    thumb: fc(a.thumb, b.thumb),
    thumbOpposition: L(a.thumbOpposition, b.thumbOpposition),
    spread: L(a.spread, b.spread),
    cup: L(a.cup, b.cup),
  };
};

/** Proporsi tangan (fraksi panjang tangan wrist→ujung jari tengah). */
export const HAND_PROP = {
  palmLen: 0.52,          // pergelangan → baris buku jari
  palmHalfW: 0.215,       // setengah lebar telapak (lebar ≈ 0,43 × panjang)
  fingerLen: [0.42, 0.48, 0.44, 0.34], // telunjuk..kelingking
  segRatio: [0.45, 0.32, 0.23],        // 3 ruas per jari
  thumbLen: 0.4,
  thumbSegRatio: [0.42, 0.34, 0.24],
} as const;

export type HandBuild = {
  prims: Prim[];
  /** Telapak saja — lapisan BAWAH sandwich properti pegang (ronde 6). */
  palmPrims: Prim[];
  /** Jari + ibu jari — lapisan ATAS sandwich: jari menimpa properti. */
  fingerPrims: Prim[];
  /** Sendi per jari: [pangkal, sendi1, sendi2, ujung] × 4 + ibu jari. */
  fingerJoints: Vec2[][];
  thumbJoints: Vec2[];
  palmEnd: Vec2;
  tip: Vec2;
};

const norm2 = (a: Vec2): Vec2 => {
  const l = Math.hypot(a.x, a.y) || 1;
  return {x: a.x / l, y: a.y / l};
};
const off = (a: Vec2, d: Vec2, s: number): Vec2 => ({x: a.x + d.x * s, y: a.y + d.y * s});
const D = Math.PI / 180;

/**
 * Bangun primitif tangan di ruang layar H (y bawah).
 * wrist = titik pergelangan, dirRaw = arah jari, handLen satuan H.
 * side menentukan sisi ibu jari (konvensi ronde 4 dipertahankan).
 */
export const buildHand = (
  wrist: Vec2, dirRaw: Vec2, shape: HandShape | HandPoseDef,
  handLen: number, side: Side,
): HandBuild => {
  const def = typeof shape === 'string' ? resolveHandPose(shape) : shape;
  const dir = norm2(dirRaw);
  const sideV = {x: -dir.y, y: dir.x}; // tegak lurus arah jari
  const thumbSign = side === 'L' ? -1 : 1; // ibu jari ke sisi dalam tubuh
  const palmLen = handLen * HAND_PROP.palmLen;
  const halfW = handLen * HAND_PROP.palmHalfW;
  const palmEnd = off(wrist, dir, palmLen);
  const wristIn = off(wrist, dir, -handLen * 0.14); // tumpang lengan bawah

  const palmPrims: Prim[] = [
    // Punggung telapak: lebar di pangkal jari, meruncing ke pergelangan.
    capsule(wristIn, off(wrist, dir, palmLen * 0.55), halfW * 0.72, halfW * 0.98),
    capsule(off(wrist, dir, palmLen * 0.45), palmEnd, halfW * 0.98, halfW * (0.92 - def.cup * 0.1)),
    // Thenar: gundukan pangkal ibu jari di sisi telapak.
    ellipse(off(off(wrist, dir, palmLen * 0.52), sideV, thumbSign * halfW * 0.62),
      halfW * 0.58, palmLen * 0.34),
    // Hypothenar: sisi kelingking lebih ramping.
    ellipse(off(off(wrist, dir, palmLen * 0.6), sideV, -thumbSign * halfW * 0.66),
      halfW * 0.42, palmLen * 0.3),
  ];

  const fingerPrims: Prim[] = [];
  // Baris buku jari melengkung: tengah paling maju.
  const knuckleArc = [0.94, 1, 0.97, 0.86];
  const fingerJoints: Vec2[][] = [];
  for (let i = 0; i < 4; i++) {
    // Telunjuk (i=0) di sisi ibu jari, kelingking (i=3) di sisi seberang.
    const lat = thumbSign * (1.5 - i) * halfW * 0.52 * (0.82 + def.spread * 0.35);
    const base = off(off(wrist, dir, palmLen * knuckleArc[i]), sideV, lat);
    const fan = (1.5 - i) * (0.02 + def.spread * 0.16); // kipas ke luar
    const joints: Vec2[] = [base];
    let cum = 0;
    let cur = base;
    const fl = handLen * HAND_PROP.fingerLen[i];
    const rBase = handLen * (i === 3 ? 0.072 : 0.086);
    for (let sIdx = 0; sIdx < 3; sIdx++) {
      cum += def.fingers[i][sIdx];
      const segLen = fl * HAND_PROP.segRatio[sIdx];
      // Foreshortening: ruas menekuk keluar bidang layar memendek cos;
      // melewati 90° ujung kembali menimpa telapak.
      const along = Math.cos(cum * D) * segLen;
      const drift = thumbSign * Math.sin(fan) * segLen * Math.max(0.15, Math.cos(cum * D))
        - lat * 0.06 * Math.sin(Math.min(cum, 160) * D);
      const next = off(off(cur, dir, along), sideV, drift);
      // Buku jari sedikit menonjol, ujung meruncing — bukan belah ketupat.
      const r0 = rBase * (1 - sIdx * 0.16) * (sIdx === 0 ? 1 : 1.06);
      const r1 = rBase * (1 - (sIdx + 1) * 0.16);
      fingerPrims.push(capsule(cur, next, r0, Math.max(r1, handLen * 0.046)));
      joints.push(next);
      cur = next;
    }
    fingerJoints.push(joints);
  }

  // Ibu jari: pangkal di thenar (sisi telapak, 40% panjang telapak),
  // arah awal menyudut keluar, oposisi membawanya menyeberang telapak.
  const thumbBase = off(off(wrist, dir, palmLen * 0.4), sideV, thumbSign * halfW * 0.78);
  const thumbJoints: Vec2[] = [thumbBase];
  {
    let cur = thumbBase;
    let cum = 0;
    const tl = handLen * HAND_PROP.thumbLen;
    // Sudut arah ibu jari terhadap dir: keluar 42° → menyeberang -18°.
    const aim = (42 - def.thumbOpposition * 60) * D;
    for (let sIdx = 0; sIdx < 3; sIdx++) {
      cum += def.thumb[sIdx] * (0.35 + def.thumbOpposition * 0.65);
      const segLen = tl * HAND_PROP.thumbSegRatio[sIdx];
      const ang = aim - cum * D * 0.55;
      const along = Math.cos(ang) * segLen * (sIdx === 0 ? 1 : Math.max(0.35, Math.cos(cum * D * 0.6)));
      const across = Math.sin(ang) * segLen;
      const next = off(off(cur, dir, along), sideV, thumbSign * across);
      const r0 = handLen * 0.082 * (1 - sIdx * 0.15);
      fingerPrims.push(capsule(cur, next, r0, handLen * 0.082 * (1 - (sIdx + 1) * 0.15)));
      thumbJoints.push(next);
      cur = next;
    }
  }

  return {
    prims: [...palmPrims, ...fingerPrims], palmPrims, fingerPrims,
    fingerJoints, thumbJoints, palmEnd, tip: fingerJoints[1][3],
  };
};
