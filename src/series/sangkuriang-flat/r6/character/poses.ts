/**
 * AKTING (D4): preset pose aksi naskah, ekspresi + micro-expression,
 * bentuk mulut lip-sync, idle hidup, dan siklus jalan.
 * Semua pose adalah data sudut sendi — scene mencampur (lerp) antar-pose
 * dan menambah idle di atasnya; niat akting per shot dinyatakan scene
 * lewat pilihan pose + ekspresi + eyeline.
 */
import {
  isHumanoid, pelvisHeight,
  type HumanoidKind, type Kind, type Pose,
} from './skeleton';

/** Pose preset untuk hewan = pose netral (aksi hewan lewat action). */
const humanoidOf = (kind: Kind): HumanoidKind =>
  isHumanoid(kind) ? kind : 'sangkuriang';

const arm = (pitch: number, abd: number, elbow: number, wrist = 0) =>
  ({pitch, abd, elbow, wrist});
const leg = (pitch: number, abd: number, knee: number, ankle = 0) =>
  ({pitch, abd, knee, ankle});

/** Berdiri contrapposto ringan: berat di kaki kanan tokoh, bahu lawan miring. */
export const poseBerdiri = (kind: Kind): Pose => ({
  pelvis: {x: 0.008, y: pelvisHeight(humanoidOf(kind)) - 0.004},
  pelvisTilt: 3, tilt: -2.5, twist: 4,
  armL: arm(4, 9, 14), armR: arm(-3, 7, 10),
  legL: leg(3, 4, 6), legR: leg(-2, 3, 2),
});

export type PoseName =
  | 'berdiri' | 'menenun' | 'melamar' | 'menunjuk' | 'merantau'
  | 'busur' | 'memimpin' | 'kibas' | 'menendang' | 'panik'
  | 'sedih' | 'marah' | 'jalan' | 'duduk' | 'berlutut'
  // Kerja jin ronde 6 (t = fase siklus 0..1)
  | 'mengangkat' | 'memalu' | 'mendorong-batu' | 'memikul';

/**
 * Preset pose aksi naskah Sangkuriang. `t` 0..1 untuk pose berfase
 * (kibas, menendang, jalan, menenun) — scene menggerakkan t per frame.
 */
export const presetPose = (name: PoseName, kind: Kind, t = 0): Pose => {
  const H = pelvisHeight(humanoidOf(kind));
  const s = Math.sin(t * Math.PI * 2);
  switch (name) {
    case 'berdiri': return poseBerdiri(kind);
    case 'menenun':
      // Duduk di tepas menghadap gedogan: kaki bersila rendah, torso
      // condong, tangan bergantian menarik toropong.
      return {
        pelvis: {y: 0.21}, lean: 14, tilt: 2, headPitch: 16, headYaw: 6,
        armL: arm(52 + s * 7, 14, 38 - s * 16),
        armR: arm(52 - s * 7, 14, 38 + s * 16),
        legL: leg(78, 38, 128), legR: leg(74, 34, 122),
      };
    case 'duduk':
      return {
        pelvis: {y: 0.3}, lean: 6, headPitch: 8,
        armL: arm(30, 12, 30), armR: arm(26, 10, 36),
        legL: leg(84, 10, 88), legR: leg(80, 14, 92),
      };
    case 'melamar':
      // Berlutut satu lutut, kedua tangan menyodorkan bunga ke depan-atas.
      return {
        pelvis: {y: H * 0.62}, lean: 8, tilt: -2, headPitch: -14, headYaw: -4,
        armL: arm(62, 6, 30, -10), armR: arm(56, 8, 58, -10),
        legL: leg(88, 6, 92), legR: leg(-14, 4, 138, 42),
      };
    case 'berlutut':
      return {
        pelvis: {y: H * 0.52}, lean: 10, headPitch: 18,
        armL: arm(28, 12, 40), armR: arm(24, 10, 46),
        legL: leg(-10, 8, 140, 44), legR: leg(-12, 8, 142, 44),
      };
    case 'menunjuk':
      // Dayang menunjuk lembah: lengan lurus tegas, torso berputar, dagu naik.
      return {
        pelvis: {y: H - 0.006}, twist: -16, tilt: -3, lean: 3,
        headYaw: -20, headPitch: -6,
        armL: arm(-8, 12, 18), armR: arm(84, 38, 4, -6),
        legL: leg(6, 5, 8), legR: leg(-6, 6, 4),
      };
    case 'merantau':
      // Jalan memanggul buntalan di bahu: satu tangan menahan tongkat.
      return {
        ...walkPose(t, 0.9, kind),
        pelvis: {y: H - 0.012 + Math.abs(Math.cos(t * Math.PI * 2)) * 0.012},
        lean: 7, twist: 6, headPitch: 4,
        armR: arm(38, 34, 118),
      };
    case 'busur':
      // Anak membidik: lengan depan lurus memegang busur, tangan lain
      // menarik tali ke pipi, kuda-kuda menyamping.
      return {
        pelvis: {y: H - 0.03}, pelvisYaw: 38, twist: -30, tilt: 2,
        headYaw: 18, headPitch: 2,
        armL: arm(88, 6, 3), armR: arm(66, 42, 128),
        legL: leg(14, 16, 18), legR: leg(-16, 18, 12),
      };
    case 'memimpin':
      // Memimpin jin: satu lengan terangkat memerintah, dada terbuka.
      return {
        pelvis: {y: H - 0.008}, lean: -4, twist: 10, tilt: -4,
        headPitch: -10, headYaw: 12,
        armL: arm(-14, 22, 24), armR: arm(158, 24, 14),
        legL: leg(10, 9, 10), legR: leg(-10, 10, 6),
      };
    case 'kibas':
      // Mengibas kain merah ke timur: kedua lengan ke atas bergantian.
      return {
        pelvis: {y: H - 0.01 + Math.abs(s) * 0.014}, lean: -6 + s * 5,
        tilt: s * 7, twist: s * 10, headPitch: -18, headYaw: s * 10,
        armL: arm(150 + s * 22, 30, 26 - s * 14),
        armR: arm(150 - s * 22, 30, 26 + s * 14),
        legL: leg(8, 8, 12), legR: leg(-8, 9, 8),
      };
    case 'menendang': {
      // t: 0 ancang → 0,45 kontak → 1 tindak lanjut. Kaki tumpu lurus
      // menapak, torso melawan putaran, lengan mengayun penyeimbang.
      const k = t < 0.45 ? t / 0.45 : 1 - (t - 0.45) / 0.55 * 0.35;
      const ease = k * k * (3 - 2 * k);
      return {
        pelvis: {y: H - 0.02 + ease * 0.03, x: -ease * 0.02},
        lean: -6 - ease * 16, tilt: ease * 10, twist: -ease * 22,
        headYaw: ease * 14, headPitch: -4,
        armL: arm(-30 - ease * 40, 46 + ease * 30, 30),
        armR: arm(40 + ease * 50, 30, 44),
        legL: leg(4, 4, 5),
        legR: leg(-24 + ease * 118, 10, 96 - ease * 88, ease * 30),
      };
    }
    case 'panik':
      return {
        pelvis: {y: H - 0.016}, lean: 10, tilt: 4, twist: -8,
        headYaw: -16, headPitch: -8,
        armL: arm(96, 58, 42), armR: arm(118, 44, 58),
        legL: leg(12, 8, 16), legR: leg(-14, 10, 10),
      };
    case 'sedih':
      return {
        pelvis: {y: H - 0.02}, lean: 13, tilt: 3, headPitch: 26, headYaw: 8,
        armL: arm(6, 6, 12), armR: arm(2, 5, 18),
        legL: leg(2, 4, 7), legR: leg(-3, 4, 5),
      };
    case 'marah':
      return {
        pelvis: {y: H - 0.014}, lean: 12, twist: 14, tilt: -3,
        headPitch: 6, headYaw: -10,
        armL: arm(-22, 18, 36), armR: arm(58, 20, 74),
        legL: leg(16, 10, 20), legR: leg(-18, 11, 8),
      };
    case 'jalan': return walkPose(t, 1, kind);
    case 'mengangkat':
      // Jin mengangkat batu/balok: jongkok condong, dua lengan ke bawah
      // lalu naik; t 0 meraih, 0,5 terangkat di dada, 1 menahan.
      return {
        pelvis: {y: H - 0.1 + Math.sin(t * Math.PI) * 0.06},
        lean: 34 - Math.sin(t * Math.PI) * 18, headPitch: 12,
        armL: arm(38 + Math.sin(t * Math.PI) * 34, 16, 24 + Math.sin(t * Math.PI) * 40),
        armR: arm(38 + Math.sin(t * Math.PI) * 34, 16, 24 + Math.sin(t * Math.PI) * 40),
        legL: leg(26, 10, 38), legR: leg(-8, 10, 18),
      };
    case 'memalu':
      // Ayunan palu: t 0 palu terangkat, 0,55 kontak, 1 angkat lagi.
      return {
        pelvis: {y: H - 0.02}, lean: 8 + Math.sin(t * Math.PI * 2) * 7,
        twist: Math.sin(t * Math.PI * 2) * 10, headPitch: 10,
        armR: arm(120 - Math.sin(t * Math.PI * 2) * 52, 22, 30 + Math.cos(t * Math.PI * 2) * 22),
        armL: arm(30, 26, 40),
        legL: leg(14, 9, 16), legR: leg(-14, 10, 10),
      };
    case 'mendorong-batu':
      return {
        pelvis: {y: H - 0.06}, lean: 30, headPitch: 8,
        armL: arm(72, 14, 12), armR: arm(72, 14, 12),
        legL: leg(24, 8, 30), legR: leg(-26, 9, 8, 30),
      };
    case 'memikul':
      // Memikul papan/balok di bahu sambil jalan: satu tangan menahan.
      return {
        ...walkPose(t, 0.85, kind),
        pelvis: {y: H - 0.016 + Math.abs(Math.cos(t * Math.PI * 2)) * 0.01},
        lean: 6, tilt: -5, headPitch: 3,
        armR: arm(96, 34, 96), armL: arm(-s * 18, 10, 26),
      };
  }
};

/** Siklus jalan: fase 0..1, kaki bergantian, lengan lawan ayun, bob pelvis. */
export const walkPose = (phase: number, amp = 1, kind: Kind = 'sangkuriang'): Pose => {
  const w = phase * Math.PI * 2;
  const s = Math.sin(w);
  const c = Math.cos(w);
  const legSwing = (ph: number) => {
    const sw = Math.sin(ph);
    // Lutut menekuk saat kaki melayang ke depan, lurus saat menapak.
    const knee = Math.max(4, 34 * Math.max(0, -Math.cos(ph)) + 8 * Math.max(0, sw));
    return leg(sw * 30 * amp, 4, knee * amp, -sw * 16 * amp);
  };
  return {
    pelvis: {y: pelvisHeight(humanoidOf(kind)) - 0.019 + Math.abs(c) * 0.016, x: s * 0.008},
    pelvisYaw: s * 7 * amp, pelvisTilt: c * 3,
    lean: 5, twist: -s * 8 * amp, tilt: c * 2,
    headYaw: s * 3, headPitch: 2,
    armL: arm(-s * 26 * amp, 8, 22 + Math.max(0, -s) * 18),
    armR: arm(s * 26 * amp, 8, 22 + Math.max(0, s) * 18),
    legL: legSwing(w),
    legR: legSwing(w + Math.PI),
  };
};

/** Campur dua pose (transisi akting antar-beat). */
export const lerpPose = (a: Pose, b: Pose, t: number): Pose => {
  const L = (x = 0, y = 0) => x + (y - x) * t;
  const armL = (x: Pose['armL'], y: Pose['armL']) => ({
    pitch: L(x.pitch, y.pitch), abd: L(x.abd, y.abd),
    elbow: L(x.elbow, y.elbow), wrist: L(x.wrist, y.wrist),
  });
  const legL = (x: Pose['legL'], y: Pose['legL']) => ({
    pitch: L(x.pitch, y.pitch), abd: L(x.abd, y.abd),
    knee: L(x.knee, y.knee), ankle: L(x.ankle, y.ankle),
  });
  return {
    pelvis: {
      x: L(a.pelvis?.x, b.pelvis?.x),
      y: a.pelvis?.y !== undefined || b.pelvis?.y !== undefined
        ? L(a.pelvis?.y ?? 0.531, b.pelvis?.y ?? 0.531) : undefined,
      z: L(a.pelvis?.z, b.pelvis?.z),
    },
    pelvisYaw: L(a.pelvisYaw, b.pelvisYaw), pelvisTilt: L(a.pelvisTilt, b.pelvisTilt),
    lean: L(a.lean, b.lean), tilt: L(a.tilt, b.tilt), twist: L(a.twist, b.twist),
    headYaw: L(a.headYaw, b.headYaw), headPitch: L(a.headPitch, b.headPitch),
    headTilt: L(a.headTilt, b.headTilt),
    armL: armL(a.armL, b.armL), armR: armL(a.armR, b.armR),
    legL: legL(a.legL, b.legL), legR: legL(a.legR, b.legR),
    breath: L(a.breath, b.breath),
  };
};

/**
 * Idle hidup di atas pose apa pun: napas, geser berat, kepala mikro.
 * t dalam detik; seed membedakan tokoh supaya tidak sinkron.
 */
export const withIdle = (pose: Pose, t: number, seed = 0): Pose => {
  const br = Math.sin(t * 1.9 + seed * 2.1);
  const sway = Math.sin(t * 0.53 + seed * 1.7);
  return {
    ...pose,
    pelvis: {
      ...pose.pelvis,
      x: (pose.pelvis?.x ?? 0) + sway * 0.004,
      y: pose.pelvis?.y !== undefined ? pose.pelvis.y + br * 0.0016 : undefined,
    },
    tilt: (pose.tilt ?? 0) + sway * 0.7,
    headYaw: (pose.headYaw ?? 0) + Math.sin(t * 0.71 + seed) * 1.6,
    headPitch: (pose.headPitch ?? 0) + br * 0.8,
    armL: {...pose.armL, pitch: pose.armL.pitch + br * 1.1},
    armR: {...pose.armR, pitch: pose.armR.pitch + br * 1.1},
    breath: 0.5 + br * 0.5,
  };
};

/** Kedip: 0 terbuka penuh, 1 tertutup. Periode ~3,4 dtk, durasi 0,12 dtk. */
export const blinkAt = (t: number, seed = 0): number => {
  const ph = (t + seed * 1.37) % 3.4;
  if (ph > 0.12) return 0;
  return Math.sin((ph / 0.12) * Math.PI);
};

/* ------------------------------------------------------------------ */
/* Ekspresi + viseme                                                   */
/* ------------------------------------------------------------------ */

export type ExpressionName =
  'netral' | 'senang' | 'sedih' | 'terkejut' | 'takut' | 'marah' | 'ragu' | 'cinta';

export type Expression = {
  browRaise: number; // -1..1
  browAngle: number; // + = alis miring marah (dalam turun)
  eyeOpen: number; // 0..1.2
  mouthCurve: number; // -1 cemberut .. 1 senyum
  mouthOpen: number; // 0..1
  cheek: number; // 0..1 pipi naik
};

export const EXPRESSIONS: Record<ExpressionName, Expression> = {
  netral: {browRaise: 0, browAngle: 0, eyeOpen: 1, mouthCurve: 0.08, mouthOpen: 0, cheek: 0},
  senang: {browRaise: 0.25, browAngle: -0.1, eyeOpen: 0.82, mouthCurve: 0.85, mouthOpen: 0.12, cheek: 0.8},
  sedih: {browRaise: 0.45, browAngle: -0.55, eyeOpen: 0.72, mouthCurve: -0.7, mouthOpen: 0.05, cheek: 0},
  terkejut: {browRaise: 1, browAngle: -0.15, eyeOpen: 1.2, mouthCurve: 0, mouthOpen: 0.85, cheek: 0},
  takut: {browRaise: 0.8, browAngle: -0.4, eyeOpen: 1.15, mouthCurve: -0.35, mouthOpen: 0.45, cheek: 0.1},
  marah: {browRaise: -0.55, browAngle: 1, eyeOpen: 0.78, mouthCurve: -0.55, mouthOpen: 0.18, cheek: 0.15},
  ragu: {browRaise: 0.35, browAngle: -0.3, eyeOpen: 0.9, mouthCurve: -0.15, mouthOpen: 0.08, cheek: 0},
  cinta: {browRaise: 0.15, browAngle: -0.2, eyeOpen: 0.85, mouthCurve: 0.55, mouthOpen: 0.05, cheek: 0.55},
};

/** Micro-expression: campur dua ekspresi (perubahan selama shot CU). */
export const lerpExpression = (
  a: ExpressionName | Expression, b: ExpressionName | Expression, t: number,
): Expression => {
  const ea = typeof a === 'string' ? EXPRESSIONS[a] : a;
  const eb = typeof b === 'string' ? EXPRESSIONS[b] : b;
  const L = (x: number, y: number) => x + (y - x) * t;
  return {
    browRaise: L(ea.browRaise, eb.browRaise),
    browAngle: L(ea.browAngle, eb.browAngle),
    eyeOpen: L(ea.eyeOpen, eb.eyeOpen),
    mouthCurve: L(ea.mouthCurve, eb.mouthCurve),
    mouthOpen: L(ea.mouthOpen, eb.mouthOpen),
    cheek: L(ea.cheek, eb.cheek),
  };
};

/** Bentuk mulut lip-sync (D4: A,E,I,O,U,M/B/P,tertutup). */
export type Viseme = 'A' | 'E' | 'I' | 'O' | 'U' | 'MBP' | 'tutup';
export const VISEMES: Record<Viseme, {w: number; h: number; round: number}> = {
  A: {w: 0.62, h: 0.85, round: 0.25},
  E: {w: 0.95, h: 0.42, round: 0},
  I: {w: 1.05, h: 0.2, round: 0},
  O: {w: 0.5, h: 0.8, round: 0.9},
  U: {w: 0.34, h: 0.5, round: 1},
  MBP: {w: 0.8, h: 0.02, round: 0},
  tutup: {w: 0.72, h: 0.05, round: 0},
};
