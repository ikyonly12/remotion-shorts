/**
 * Anatomi + rig (§2.1, §2.6): proporsi satuan kepala H=100, hierarki
 * panggul→spine→dada→leher→kepala, bahu→lengan→tangan, pinggul→paha→
 * betis→kaki. Pivot di pusat sendi, batas sudut realistis (siku/lutut
 * tidak menekuk ke belakang), IK dua tulang untuk kaki menapak.
 *
 * Ruang tubuh: lat (+ = kiri tokoh), fwd (+ = arah hadap), y (bawah +,
 * tanah y=0). Proyeksi ke layar menurut yaw sudut pandang, sehingga satu
 * pose yang sama benar di depan / ¾ / samping / belakang.
 */
import {clamp, lerp, rad, pt, type Pt} from './util';
import type {Angle, HandPose} from './types';

export interface BodySpec {
  /** tinggi total dalam unit (H=100) */
  totalH: number;
  headW: number;
  neckW: number;
  neckVisible: number; // dagu → lekuk leher, wajib 30–40 (0,3–0,4H)
  halfShoulder: number;
  halfHip: number;
  waistHalf: number;
  chestHalf: number;
  hipHeight: number; // tinggi sendi pinggul dari tanah saat berdiri
  spineLen: number; // panggul → pinggang
  chestLen: number; // pinggang → garis bahu
  upperArm: number;
  forearm: number;
  handLen: number;
  thigh: number;
  shin: number;
  ankleH: number;
  footLen: number;
  /** ketegasan rahang 0 halus (Dayang) .. 1 tegas (Sangkuriang) */
  jaw: number;
  female: boolean;
}

export const ADULT_FEMALE: BodySpec = {
  totalH: 670, headW: 67, neckW: 29, neckVisible: 30,
  halfShoulder: 92, halfHip: 54, waistHalf: 44, chestHalf: 68,
  hipHeight: 338, spineLen: 88, chestLen: 104,
  upperArm: 118, forearm: 84, handLen: 72,
  thigh: 158, shin: 156, ankleH: 24, footLen: 84,
  jaw: 0.15, female: true,
};

export const ADULT_MALE: BodySpec = {
  totalH: 685, headW: 72, neckW: 37, neckVisible: 30,
  halfShoulder: 108, halfHip: 50, waistHalf: 52, chestHalf: 84,
  hipHeight: 350, spineLen: 92, chestLen: 106,
  upperArm: 122, forearm: 88, handLen: 75,
  thigh: 164, shin: 162, ankleH: 24, footLen: 88,
  jaw: 0.85, female: false,
};

/** Anak ±4,6H: kepala relatif besar, tungkai pendek. */
export const CHILD: BodySpec = {
  totalH: 462, headW: 78, neckW: 32, neckVisible: 26,
  halfShoulder: 74, halfHip: 44, waistHalf: 42, chestHalf: 60,
  hipHeight: 212, spineLen: 52, chestLen: 65,
  upperArm: 80, forearm: 58, handLen: 56,
  thigh: 98, shin: 94, ankleH: 20, footLen: 64,
  jaw: 0.3, female: false,
};

export interface ArmPose {
  /** ayun ke depan dari menggantung, derajat (90 = horizontal depan, 180 = ke atas) */
  raise: number;
  /** angkat menyamping keluar, derajat */
  abduct: number;
  /** tekuk siku ke depan 0..150 */
  elbow: number;
  wrist?: number;
  hand: HandPose;
}

export interface LegPose {
  swing: number; // ayun ke depan derajat
  spread: number; // buka menyamping derajat
  knee: number; // tekuk lutut 0..150 (betis ke belakang)
  ankle?: number; // jinjit + / tumit -
  /** target pergelangan kaki (IK) dalam ruang tubuh; mengalahkan FK */
  footTarget?: {fwd: number; lat: number; y: number};
}

export interface PoseDef {
  pelvisDrop: number; // turun dari tinggi berdiri (jongkok/berlutut/duduk)
  pelvisFwd: number;
  lean: number; // condong spine ke depan derajat
  chestLean: number; // tambahan condong dada
  headPitch: number; // + menunduk
  headTilt: number; // miring samping derajat
  headTurn: number; // putar kepala relatif badan derajat (+ ke kiri tokoh)
  shrug: number; // bahu naik + / turun -
  armL: ArmPose;
  armR: ArmPose;
  legL: LegPose;
  legR: LegPose;
  seated?: boolean;
  prop?: 'busur' | 'bunga' | 'buntalan' | 'toropong' | 'kain-merah' | 'balok';
}

export const YAW: Record<Angle, number> = {
  depan: 0,
  'tiga-perempat': 42,
  samping: 87,
  belakang: 180,
};

export interface Joint extends Pt {
  depth: number; // + ke arah kamera
}

interface V3 {lat: number; fwd: number; y: number}
const v3 = (lat: number, fwd: number, y: number): V3 => ({lat, fwd, y});
const add3 = (a: V3, b: V3): V3 => v3(a.lat + b.lat, a.fwd + b.fwd, a.y + b.y);
const scale3 = (a: V3, s: number): V3 => v3(a.lat * s, a.fwd * s, a.y * s);
const norm3 = (a: V3): V3 => {
  const l = Math.hypot(a.lat, a.fwd, a.y) || 1;
  return scale3(a, 1 / l);
};

/** Arah segmen dari sudut ayun depan + buka samping (0,0 = lurus ke bawah). */
const limbDir = (swingDeg: number, spreadDeg: number, side: 1 | -1): V3 =>
  norm3(v3(
    side * Math.sin(rad(spreadDeg)),
    Math.sin(rad(swingDeg)),
    Math.cos(rad(swingDeg)) * Math.cos(rad(spreadDeg)),
  ));

/** Vektor ke atas yang condong ke depan sebesar lean derajat. */
const upDir = (leanDeg: number): V3 => v3(0, Math.sin(rad(leanDeg)), -Math.cos(rad(leanDeg)));

export interface Skeleton {
  pelvis: Joint; waist: Joint; chest: Joint; neckBase: Joint;
  headCenter: Joint; chin: Joint;
  shoulderL: Joint; shoulderR: Joint;
  elbowL: Joint; elbowR: Joint;
  wristL: Joint; wristR: Joint;
  hipL: Joint; hipR: Joint;
  kneeL: Joint; kneeR: Joint;
  ankleL: Joint; ankleR: Joint;
  yawDeg: number;
  /** lebar torso terproyeksi (faktor 0..1 terhadap lebar frontal) */
  widthFactor: number;
  /** kedalaman torso terproyeksi */
  depthFactor: number;
  pose: PoseDef;
  spec: BodySpec;
}

export interface IdleState {
  breath: number; // -1..1
  weightShift: number; // unit lat
  headMicro: number; // derajat
  bobY: number;
}

export const solveSkeleton = (
  spec: BodySpec,
  pose: PoseDef,
  angle: Angle,
  idle: IdleState,
): Skeleton => {
  const yaw = rad(YAW[angle]);
  const cosY = Math.cos(yaw);
  const sinY = Math.sin(yaw);
  const proj = (p: V3): Joint => ({
    x: p.lat * cosY + p.fwd * sinY,
    y: p.y,
    depth: p.fwd * cosY - p.lat * sinY,
  });

  const pelvis = v3(idle.weightShift, pose.pelvisFwd, -spec.hipHeight + pose.pelvisDrop + idle.bobY);
  const waist = add3(pelvis, scale3(upDir(pose.lean), spec.spineLen));
  const chestLean = pose.lean + pose.chestLean;
  const chest = add3(waist, scale3(upDir(chestLean), spec.chestLen));
  const neckBase = add3(chest, scale3(upDir(chestLean), 4));
  const headLean = chestLean + pose.headPitch * 0.55;
  const chin = add3(neckBase, scale3(upDir(headLean), spec.neckVisible + 6));
  const headCenter = add3(chin, scale3(upDir(headLean), 47));

  const breathLift = idle.breath * 2.2; // dada naik 1–2%
  const shoulderCenter = add3(chest, v3(0, 0, 4 - pose.shrug - breathLift));
  const contra = clamp(idle.weightShift * 0.35, -7, 7); // bahu miring lawan panggul
  const shoulderL3 = add3(shoulderCenter, v3(spec.halfShoulder, 0, contra));
  const shoulderR3 = add3(shoulderCenter, v3(-spec.halfShoulder, 0, -contra));
  const hipL3 = add3(pelvis, v3(spec.halfHip, 0, 10 - contra * 0.6));
  const hipR3 = add3(pelvis, v3(-spec.halfHip, 0, 10 + contra * 0.6));

  const solveArm = (shoulder: V3, a: ArmPose, side: 1 | -1) => {
    const elbowBend = clamp(a.elbow, 0, 152);
    const upper = limbDir(a.raise, a.abduct, side);
    const elbow = add3(shoulder, scale3(upper, spec.upperArm));
    const fore = limbDir(a.raise + elbowBend, a.abduct * Math.cos(rad(elbowBend * 0.55)), side);
    const wrist = add3(elbow, scale3(fore, spec.forearm));
    return {elbow, wrist};
  };

  const solveLeg = (hip: V3, l: LegPose, side: 1 | -1) => {
    if (l.footTarget) {
      // IK dua tulang: kaki menapak di target, lutut terdorong ke depan.
      const target = v3(l.footTarget.lat, l.footTarget.fwd, l.footTarget.y);
      const to = v3(target.lat - hip.lat, target.fwd - hip.fwd, target.y - hip.y);
      const dist = clamp(Math.hypot(to.lat, to.fwd, to.y), 40, spec.thigh + spec.shin - 2);
      const dir = norm3(to);
      const a = (spec.thigh ** 2 - spec.shin ** 2 + dist ** 2) / (2 * dist);
      const h = Math.sqrt(Math.max(0, spec.thigh ** 2 - a ** 2));
      // arah tekuk = komponen sumbu fwd yang tegak lurus dir
      const dot = dir.fwd;
      let bend = v3(-dir.lat * dot, 1 - dir.fwd * dot, -dir.y * dot);
      if (Math.hypot(bend.lat, bend.fwd, bend.y) < 0.05) bend = v3(side * 0.4, 0.2, -0.4);
      bend = norm3(bend);
      const knee = add3(add3(hip, scale3(dir, a)), scale3(bend, h));
      const ankle = add3(hip, scale3(dir, dist));
      return {knee, ankle};
    }
    const kneeBend = clamp(l.knee, 0, 152);
    const thighDir = limbDir(l.swing, l.spread, side);
    const knee = add3(hip, scale3(thighDir, spec.thigh));
    const shinDir = limbDir(l.swing - kneeBend, l.spread * 0.8, side);
    const ankle = add3(knee, scale3(shinDir, spec.shin));
    return {knee, ankle};
  };

  const armL = solveArm(shoulderL3, pose.armL, 1);
  const armR = solveArm(shoulderR3, pose.armR, -1);
  const legL = solveLeg(hipL3, pose.legL, 1);
  const legR = solveLeg(hipR3, pose.legR, -1);

  return {
    pelvis: proj(pelvis), waist: proj(waist), chest: proj(chest),
    neckBase: proj(neckBase), headCenter: proj(headCenter), chin: proj(chin),
    shoulderL: proj(shoulderL3), shoulderR: proj(shoulderR3),
    elbowL: proj(armL.elbow), elbowR: proj(armR.elbow),
    wristL: proj(armL.wrist), wristR: proj(armR.wrist),
    hipL: proj(hipL3), hipR: proj(hipR3),
    kneeL: proj(legL.knee), kneeR: proj(legR.knee),
    ankleL: proj(legL.ankle), ankleR: proj(legR.ankle),
    yawDeg: YAW[angle],
    widthFactor: Math.abs(cosY),
    depthFactor: Math.abs(sinY),
    pose, spec,
  };
};

/**
 * Kecepatan tanah yang cocok dengan siklus jalan (px/detik) supaya kaki
 * stance tidak sliding saat scene menggerakkan tokoh.
 */
export const walkGroundSpeed = (heightPx: number, stepsPerSec: number, child = false): number => {
  const spec = child ? CHILD : ADULT_MALE;
  const stride = spec.thigh * 0.92; // panjang langkah satu kaki (unit)
  return (stride * stepsPerSec * heightPx) / spec.totalH;
};

export const lerpPose = (a: PoseDef, b: PoseDef, t: number): PoseDef => {
  const arm = (x: ArmPose, y: ArmPose): ArmPose => ({
    raise: lerp(x.raise, y.raise, t), abduct: lerp(x.abduct, y.abduct, t),
    elbow: lerp(x.elbow, y.elbow, t), wrist: lerp(x.wrist ?? 0, y.wrist ?? 0, t),
    hand: t < 0.5 ? x.hand : y.hand,
  });
  const leg = (x: LegPose, y: LegPose): LegPose => ({
    swing: lerp(x.swing, y.swing, t), spread: lerp(x.spread, y.spread, t),
    knee: lerp(x.knee, y.knee, t), ankle: lerp(x.ankle ?? 0, y.ankle ?? 0, t),
    footTarget: x.footTarget && y.footTarget
      ? {fwd: lerp(x.footTarget.fwd, y.footTarget.fwd, t),
         lat: lerp(x.footTarget.lat, y.footTarget.lat, t),
         y: lerp(x.footTarget.y, y.footTarget.y, t)}
      : t < 0.5 ? x.footTarget : y.footTarget,
  });
  return {
    pelvisDrop: lerp(a.pelvisDrop, b.pelvisDrop, t),
    pelvisFwd: lerp(a.pelvisFwd, b.pelvisFwd, t),
    lean: lerp(a.lean, b.lean, t), chestLean: lerp(a.chestLean, b.chestLean, t),
    headPitch: lerp(a.headPitch, b.headPitch, t),
    headTilt: lerp(a.headTilt, b.headTilt, t),
    headTurn: lerp(a.headTurn, b.headTurn, t),
    shrug: lerp(a.shrug, b.shrug, t),
    armL: arm(a.armL, b.armL), armR: arm(a.armR, b.armR),
    legL: leg(a.legL, b.legL), legR: leg(a.legR, b.legR),
    seated: t < 0.5 ? a.seated : b.seated,
    prop: t < 0.5 ? a.prop : b.prop,
  };
};

export {pt};
