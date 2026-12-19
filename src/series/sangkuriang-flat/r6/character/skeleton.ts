/**
 * SKELETON KARAKTER RONDE 6 — basis ronde 4 (Drillis & Contini, gate D5 PASS),
diperbaiki Bagian 8 PROMPT-RONDE5: leher ±setengah lebar kepala (bukan tabung).
 *
 * Prinsip: kerangka dulu, kulit kemudian. File ini murni matematika
 * (tanpa React) supaya gate anatomi (gate-anatomy.mjs) bisa mengimpornya
 * langsung dengan node type-stripping.
 *
 * Satuan: H = 1 (tinggi berdiri penuh). Dunia: +x = kiri tokoh
 * (kanan layar saat menghadap kamera), +y = atas, +z = arah hadap tokoh.
 * Proyeksi layar dari viewYaw: 0=depan, 45=¾, 90=samping (menghadap kanan
 * layar), 180=belakang. Satu pose yang sama menghasilkan 4 sudut —
 * tidak ada gambar per-sudut yang bisa tidak sinkron (akar bug ghost r3).
 *
 * Proporsi dewasa dari tabel Drillis & Contini (1966) D1, kepala
 * distilisasi 0,15H (rentang izin 0,14–0,16) dan SELURUH segmen lain
 * persis tabel — bukan diubah satu-satu. Dayang vs Sangkuriang beda
 * lebar bahu/pinggul/massa; anak: kepala 0,205H, kaki lebih pendek.
 */

export type Vec3 = {x: number; y: number; z: number};
export type Vec2 = {x: number; y: number};
/** Manusia + jin humanoid berbagi skeleton/socket yang sama (ronde 6). */
export type HumanKind = 'dayang' | 'sangkuriang' | 'anak';
export type JinKind = 'jin-guriang' | 'jin-buta' | 'jin-ipri';
export type AnimalKind = 'ayam' | 'tumang' | 'burung';
export type HumanoidKind = HumanKind | JinKind;
export type Kind = HumanoidKind | AnimalKind;
export const HUMANOID_KINDS: readonly HumanoidKind[] = [
  'dayang', 'sangkuriang', 'anak', 'jin-guriang', 'jin-buta', 'jin-ipri',
];
export const CREATURE_KINDS: readonly (JinKind | AnimalKind)[] = [
  'jin-guriang', 'jin-buta', 'jin-ipri', 'ayam', 'tumang', 'burung',
];
export const isHumanoid = (kind: Kind): kind is HumanoidKind =>
  (HUMANOID_KINDS as readonly string[]).includes(kind);
export const isJin = (kind: Kind): kind is JinKind =>
  kind === 'jin-guriang' || kind === 'jin-buta' || kind === 'jin-ipri';
export type Side = 'L' | 'R';

const D = Math.PI / 180;
export const v3 = (x = 0, y = 0, z = 0): Vec3 => ({x, y, z});
export const add = (a: Vec3, b: Vec3): Vec3 => v3(a.x + b.x, a.y + b.y, a.z + b.z);
export const sub = (a: Vec3, b: Vec3): Vec3 => v3(a.x - b.x, a.y - b.y, a.z - b.z);
export const mul = (a: Vec3, s: number): Vec3 => v3(a.x * s, a.y * s, a.z * s);
export const dot = (a: Vec3, b: Vec3): number => a.x * b.x + a.y * b.y + a.z * b.z;
export const cross = (a: Vec3, b: Vec3): Vec3 =>
  v3(a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x);
export const len = (a: Vec3): number => Math.hypot(a.x, a.y, a.z);
export const norm = (a: Vec3): Vec3 => {
  const l = len(a) || 1;
  return mul(a, 1 / l);
};
/** Rotasi Rodrigues: putar v mengelilingi sumbu satuan axis sebesar deg. */
export const rotAxis = (v: Vec3, axis: Vec3, deg: number): Vec3 => {
  const t = deg * D;
  const c = Math.cos(t);
  const s = Math.sin(t);
  return add(add(mul(v, c), mul(cross(axis, v), s)), mul(axis, dot(axis, v) * (1 - c)));
};
const rotX = (v: Vec3, deg: number): Vec3 => rotAxis(v, v3(1, 0, 0), deg);
const rotY = (v: Vec3, deg: number): Vec3 => rotAxis(v, v3(0, 1, 0), deg);
const rotZ = (v: Vec3, deg: number): Vec3 => rotAxis(v, v3(0, 0, 1), deg);

/* ------------------------------------------------------------------ */
/* Proporsi per tokoh (rasio terhadap H)                               */
/* ------------------------------------------------------------------ */

export type Proportions = {
  head: number; // dagu → puncak
  shoulderW: number;
  hipW: number;
  upperArm: number;
  forearm: number;
  hand: number;
  thigh: number;
  shin: number;
  foot: number;
  ankleH: number;
  /** Jari-jari profil lebar per tulang (setengah lebar siluet). */
  r: {
    pelvis: number; waist: number; chest: number; neck: number;
    deltoid: number; upperArm: number; elbow: number; forearm: number; wrist: number;
    thigh: number; knee: number; calf: number; ankle: number;
  };
};

/** Tabel D1 dewasa: kepala 0,130→stilisasi 0,150; sisanya persis tabel. */
const ADULT = {
  head: 0.15, upperArm: 0.186, forearm: 0.146, hand: 0.108,
  thigh: 0.245, shin: 0.246, foot: 0.152, ankleH: 0.04,
};

export const PROPORTIONS: Record<HumanoidKind, Proportions> = {
  dayang: {
    ...ADULT, shoulderW: 0.23, hipW: 0.196,
    r: {
      pelvis: 0.09, waist: 0.062, chest: 0.082, neck: 0.031, // Ø0,062 ≈ ½ lebar kepala 0,124
      deltoid: 0.04, upperArm: 0.033, elbow: 0.021, forearm: 0.027, wrist: 0.015,
      thigh: 0.058, knee: 0.034, calf: 0.034, ankle: 0.019,
    },
  },
  sangkuriang: {
    ...ADULT, shoulderW: 0.276, hipW: 0.176,
    r: {
      pelvis: 0.082, waist: 0.07, chest: 0.095, neck: 0.037, // Ø0,074 ≈ ½ lebar kepala 0,130
      deltoid: 0.048, upperArm: 0.04, elbow: 0.025, forearm: 0.033, wrist: 0.018,
      thigh: 0.063, knee: 0.037, calf: 0.036, ankle: 0.021,
    },
  },
  anak: {
    // ±8 tahun: kepala relatif besar, kaki pendek (D1 anak).
    head: 0.205, shoulderW: 0.21, hipW: 0.17,
    upperArm: 0.15, forearm: 0.12, hand: 0.09,
    thigh: 0.2, shin: 0.2, foot: 0.14, ankleH: 0.035,
    r: {
      pelvis: 0.082, waist: 0.062, chest: 0.08, neck: 0.04, // Ø0,080 ≈ ½ lebar kepala anak 0,174
      deltoid: 0.035, upperArm: 0.029, elbow: 0.023, forearm: 0.025, wrist: 0.017,
      thigh: 0.052, knee: 0.037, calf: 0.031, ankle: 0.021,
    },
  },
  // Jin ronde 6 (riset bentuk §6): proporsi TIDAK manusiawi per arketipe.
  'jin-guriang': {
    // Pekerja kurus: kepala kecil 0,10H, lengan sangat panjang
    // (upper+fore+hand = 0,64H, jangkauan sampai lutut), bahu sempit.
    head: 0.1, shoulderW: 0.19, hipW: 0.14,
    upperArm: 0.26, forearm: 0.24, hand: 0.14,
    thigh: 0.24, shin: 0.24, foot: 0.13, ankleH: 0.04,
    r: {
      pelvis: 0.06, waist: 0.045, chest: 0.062, neck: 0.024,
      deltoid: 0.032, upperArm: 0.024, elbow: 0.016, forearm: 0.02, wrist: 0.012,
      thigh: 0.04, knee: 0.026, calf: 0.026, ankle: 0.015,
    },
  },
  'jin-buta': {
    // Buta Hejo: raksasa masif, kepala kecil 0,09H tenggelam di bahu
    // selebar 0,42H, lengan gorila tebal, kaki pendek kekar.
    head: 0.09, shoulderW: 0.42, hipW: 0.3,
    upperArm: 0.24, forearm: 0.22, hand: 0.13,
    thigh: 0.2, shin: 0.19, foot: 0.16, ankleH: 0.045,
    r: {
      pelvis: 0.13, waist: 0.115, chest: 0.145, neck: 0.045,
      deltoid: 0.075, upperArm: 0.062, elbow: 0.042, forearm: 0.052, wrist: 0.028,
      thigh: 0.085, knee: 0.052, calf: 0.055, ankle: 0.03,
    },
  },
  'jin-ipri': {
    // Ipri: torso manusiawi ramping, ekor ular menggantikan kaki
    // (thigh/shin hanya acuan tinggi pelvis untuk pose).
    head: 0.11, shoulderW: 0.22, hipW: 0.16,
    upperArm: 0.22, forearm: 0.2, hand: 0.12,
    thigh: 0.22, shin: 0.22, foot: 0.12, ankleH: 0.04,
    r: {
      pelvis: 0.07, waist: 0.052, chest: 0.072, neck: 0.026,
      deltoid: 0.036, upperArm: 0.028, elbow: 0.019, forearm: 0.023, wrist: 0.014,
      thigh: 0.05, knee: 0.03, calf: 0.03, ankle: 0.016,
    },
  },
};

/** Tinggi pelvis saat berdiri tegak = ankle + betis + paha. */
export const pelvisHeight = (kind: HumanoidKind): number => {
  const p = PROPORTIONS[kind];
  return p.ankleH + p.shin + p.thigh;
};

/* ------------------------------------------------------------------ */
/* Pose + batas sudut sendi (D2.2)                                     */
/* ------------------------------------------------------------------ */

export type ArmPose = {pitch: number; abd: number; elbow: number; wrist?: number};
export type LegPose = {pitch: number; abd: number; knee: number; ankle?: number};

export type Pose = {
  /** Posisi pelvis (H). Default (0, pelvisHeight, 0). */
  pelvis?: Partial<Vec3>;
  pelvisYaw?: number;
  pelvisTilt?: number;
  /** Condong torso ke depan (+), miring samping (+ ke kanan layar), puntir. */
  lean?: number;
  tilt?: number;
  twist?: number;
  headYaw?: number;
  headPitch?: number; // + menunduk
  headTilt?: number;
  armL: ArmPose;
  armR: ArmPose;
  legL: LegPose;
  legR: LegPose;
  /** Napas 0..1 (dada mengembang halus) — diisi idlePose. */
  breath?: number;
};

export const JOINT_LIMITS = {
  lean: [-25, 60], tilt: [-30, 30], twist: [-45, 45],
  pelvisYaw: [-60, 60], pelvisTilt: [-25, 25],
  headYaw: [-45, 45], headPitch: [-40, 40], headTilt: [-30, 30],
  shoulderPitch: [-60, 180], shoulderAbd: [-30, 170],
  elbow: [0, 150], wrist: [-60, 60],
  hipPitch: [-35, 130], hipAbd: [-20, 60],
  knee: [0, 150], ankle: [-35, 55],
} as const;

const clamp = (v: number, [lo, hi]: readonly [number, number]): number =>
  Math.min(hi, Math.max(lo, v));

/** Jepit pose ke batas anatomis — FK tidak pernah menerima sudut mustahil. */
export const clampPose = (pose: Pose): Pose => {
  const arm = (a: ArmPose): ArmPose => ({
    pitch: clamp(a.pitch, JOINT_LIMITS.shoulderPitch),
    abd: clamp(a.abd, JOINT_LIMITS.shoulderAbd),
    elbow: clamp(a.elbow, JOINT_LIMITS.elbow),
    wrist: clamp(a.wrist ?? 0, JOINT_LIMITS.wrist),
  });
  const leg = (l: LegPose): LegPose => ({
    pitch: clamp(l.pitch, JOINT_LIMITS.hipPitch),
    abd: clamp(l.abd, JOINT_LIMITS.hipAbd),
    knee: clamp(l.knee, JOINT_LIMITS.knee),
    ankle: clamp(l.ankle ?? 0, JOINT_LIMITS.ankle),
  });
  return {
    ...pose,
    pelvisYaw: clamp(pose.pelvisYaw ?? 0, JOINT_LIMITS.pelvisYaw),
    pelvisTilt: clamp(pose.pelvisTilt ?? 0, JOINT_LIMITS.pelvisTilt),
    lean: clamp(pose.lean ?? 0, JOINT_LIMITS.lean),
    tilt: clamp(pose.tilt ?? 0, JOINT_LIMITS.tilt),
    twist: clamp(pose.twist ?? 0, JOINT_LIMITS.twist),
    headYaw: clamp(pose.headYaw ?? 0, JOINT_LIMITS.headYaw),
    headPitch: clamp(pose.headPitch ?? 0, JOINT_LIMITS.headPitch),
    headTilt: clamp(pose.headTilt ?? 0, JOINT_LIMITS.headTilt),
    armL: arm(pose.armL), armR: arm(pose.armR),
    legL: leg(pose.legL), legR: leg(pose.legR),
  };
};

/* ------------------------------------------------------------------ */
/* Forward kinematics                                                  */
/* ------------------------------------------------------------------ */

export type Joints = {
  pelvis: Vec3; waist: Vec3; chest: Vec3; shoulderC: Vec3;
  neckBase: Vec3; headPivot: Vec3; headCenter: Vec3; chin: Vec3; crown: Vec3;
  /** Kerangka torso: atas / lateral (ke kiri tokoh) / depan. */
  up: Vec3; lat: Vec3; fwd: Vec3;
  headUp: Vec3; headLat: Vec3; headFwd: Vec3;
  shoulder: Record<Side, Vec3>; elbow: Record<Side, Vec3>;
  wrist: Record<Side, Vec3>; fingertip: Record<Side, Vec3>;
  handDir: Record<Side, Vec3>; foreDir: Record<Side, Vec3>;
  hip: Record<Side, Vec3>; knee: Record<Side, Vec3>;
  ankle: Record<Side, Vec3>; heel: Record<Side, Vec3>; toe: Record<Side, Vec3>;
  footDir: Record<Side, Vec3>;
};

/** Kerangka dari yaw→condong→miring (urutan sama tiap frame, D2.4). */
const frame = (yaw: number, lean: number, tilt: number) => {
  const apply = (v: Vec3): Vec3 => rotZ(rotX(rotY(v, yaw), lean), -tilt);
  return {up: apply(v3(0, 1, 0)), lat: apply(v3(1, 0, 0)), fwd: apply(v3(0, 0, 1)), apply};
};

export const computeJoints = (kind: HumanoidKind, rawPose: Pose): Joints => {
  const pose = clampPose(rawPose);
  const p = PROPORTIONS[kind];
  const pelvis = v3(
    pose.pelvis?.x ?? 0,
    pose.pelvis?.y ?? pelvisHeight(kind),
    pose.pelvis?.z ?? 0,
  );
  const pf = frame(pose.pelvisYaw ?? 0, 0, pose.pelvisTilt ?? 0);
  const tf = frame((pose.pelvisYaw ?? 0) + (pose.twist ?? 0), pose.lean ?? 0, pose.tilt ?? 0);

  // Tulang belakang: pelvis → pinggang → dada → pangkal leher.
  const spineLen = 1 - p.head - pelvisHeight(kind); // pelvis → dagu
  const waist = add(pelvis, mul(tf.up, spineLen * 0.34));
  const chest = add(pelvis, mul(tf.up, spineLen * 0.72));
  const shoulderC = add(pelvis, mul(tf.up, spineLen * 0.9));
  const neckBase = add(pelvis, mul(tf.up, spineLen * 0.97));

  // Kepala: pivot di pangkal tengkorak, leher masuk ke bawah rahang.
  const headHalf = p.head / 2;
  const headPivot = add(neckBase, mul(tf.up, headHalf * 0.55));
  const hf = (() => {
    // yaw mengelilingi up torso, pitch mengelilingi lateral, tilt miring.
    const yawed = {
      up: rotAxis(tf.up, tf.up, 0),
      lat: rotAxis(tf.lat, tf.up, pose.headYaw ?? 0),
      fwd: rotAxis(tf.fwd, tf.up, pose.headYaw ?? 0),
    };
    const pitched = {
      up: rotAxis(yawed.up, yawed.lat, pose.headPitch ?? 0),
      lat: yawed.lat,
      fwd: rotAxis(yawed.fwd, yawed.lat, pose.headPitch ?? 0),
    };
    return {
      up: rotAxis(pitched.up, pitched.fwd, -(pose.headTilt ?? 0)),
      lat: rotAxis(pitched.lat, pitched.fwd, -(pose.headTilt ?? 0)),
      fwd: pitched.fwd,
    };
  })();
  const headCenter = add(headPivot, mul(hf.up, headHalf * 0.82));
  const chin = sub(headCenter, mul(hf.up, headHalf * 0.98));
  const crown = add(headCenter, mul(hf.up, headHalf));

  const sideSign = (s: Side): number => (s === 'L' ? 1 : -1);

  const arm = (s: Side, a: ArmPose) => {
    const shoulder = add(
      add(shoulderC, mul(tf.lat, sideSign(s) * (p.shoulderW / 2))),
      mul(tf.up, -0.012),
    );
    // Arah lengan atas lokal torso: abd keluar, pitch ke depan/atas.
    const local = rotX(rotZ(v3(0, -1, 0), sideSign(s) * a.abd), -a.pitch);
    const upperDir = norm(tf.apply(local));
    const elbow = add(shoulder, mul(upperDir, p.upperArm));
    // Engsel siku: sumbu tegak lurus lengan atas & arah depan torso.
    let hinge = cross(upperDir, tf.fwd);
    if (len(hinge) < 0.25) hinge = mul(tf.lat, -1);
    hinge = norm(hinge);
    const foreDir = norm(rotAxis(upperDir, hinge, a.elbow));
    const wrist = add(elbow, mul(foreDir, p.forearm));
    const handDir = norm(rotAxis(foreDir, hinge, a.wrist ?? 0));
    const fingertip = add(wrist, mul(handDir, p.hand));
    return {shoulder, elbow, wrist, fingertip, handDir, foreDir};
  };

  const leg = (s: Side, l: LegPose) => {
    const hip = add(
      add(pelvis, mul(pf.lat, sideSign(s) * (p.hipW / 2))),
      mul(pf.up, -0.015),
    );
    const local = rotX(rotZ(v3(0, -1, 0), sideSign(s) * l.abd), -l.pitch);
    const thighDir = norm(pf.apply(local));
    const knee = add(hip, mul(thighDir, p.thigh));
    // Lutut hanya menekuk ke belakang (D2.2).
    let hinge = cross(thighDir, pf.fwd);
    if (len(hinge) < 0.25) hinge = mul(pf.lat, -1);
    hinge = norm(hinge);
    const shinDir = norm(rotAxis(thighDir, hinge, -l.knee));
    const ankle = add(knee, mul(shinDir, p.shin));
    // Telapak: netral tegak lurus betis menghadap depan, lalu ankle pitch.
    let neutral = sub(pf.fwd, mul(shinDir, dot(pf.fwd, shinDir)));
    if (len(neutral) < 0.2) neutral = pf.fwd;
    neutral = norm(neutral);
    let fHinge = cross(shinDir, neutral);
    if (len(fHinge) < 0.2) fHinge = mul(pf.lat, -1);
    const footDir = norm(rotAxis(neutral, norm(fHinge), -(l.ankle ?? 0)));
    const toe = add(ankle, mul(footDir, p.foot * 0.76));
    const heel = sub(ankle, mul(footDir, p.foot * 0.24));
    return {hip, knee, ankle, heel, toe, footDir};
  };

  const aL = arm('L', pose.armL);
  const aR = arm('R', pose.armR);
  const lL = leg('L', pose.legL);
  const lR = leg('R', pose.legR);

  return {
    pelvis, waist, chest, shoulderC, neckBase, headPivot, headCenter, chin, crown,
    up: tf.up, lat: tf.lat, fwd: tf.fwd,
    headUp: hf.up, headLat: hf.lat, headFwd: hf.fwd,
    shoulder: {L: aL.shoulder, R: aR.shoulder},
    elbow: {L: aL.elbow, R: aR.elbow},
    wrist: {L: aL.wrist, R: aR.wrist},
    fingertip: {L: aL.fingertip, R: aR.fingertip},
    handDir: {L: aL.handDir, R: aR.handDir},
    foreDir: {L: aL.foreDir, R: aR.foreDir},
    hip: {L: lL.hip, R: lR.hip},
    knee: {L: lL.knee, R: lR.knee},
    ankle: {L: lL.ankle, R: lR.ankle},
    heel: {L: lL.heel, R: lR.heel},
    toe: {L: lL.toe, R: lR.toe},
    footDir: {L: lL.footDir, R: lR.footDir},
  };
};

/* ------------------------------------------------------------------ */
/* Proyeksi layar                                                      */
/* ------------------------------------------------------------------ */

/** Titik dunia → layar (x kanan, y BAWAH, tanah y=0). depth + = dekat kamera. */
export const project = (pt: Vec3, viewYaw: number): Vec2 & {depth: number} => {
  const t = viewYaw * D;
  return {
    x: pt.x * Math.cos(t) + pt.z * Math.sin(t),
    y: -pt.y,
    depth: -pt.x * Math.sin(t) + pt.z * Math.cos(t),
  };
};

/** Lebar proyeksi elips torso: lebar depan ↔ kedalaman samping. */
export const torsoRadius = (widthR: number, viewYaw: number): number => {
  const t = viewYaw * D;
  const depthR = widthR * 0.64;
  return Math.hypot(widthR * Math.cos(t), depthR * Math.sin(t));
};
