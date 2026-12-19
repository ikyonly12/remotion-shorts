/**
 * POSISI SENDI DUNIA PER FRAME (kontrak gate grounding/kontak).
 *
 * Karakter kartu menerima posisi dunia [x,y,z] (y = permukaan kontak)
 * + yaw hadap. Fungsi murni ini mengekspor telapak/pinggul/pergelangan
 * dll. dalam meter dunia dari pose yang sama persis dengan yang
 * digambar kartu — gate FLOAT/PENETRATION worker grounding membaca ini,
 * bukan menebak dari piksel.
 *
 * Konvensi: yawDeg 0 = menghadap +z; arah hadap = (sin yaw, 0, cos yaw);
 * kiri tokoh = (cos yaw, 0, -sin yaw). Skeleton lokal: +x kiri tokoh,
 * +y atas, +z hadap, satuan H → diskala heightM.
 */
import {computeJoints, type Kind, type Pose, type Vec3} from './skeleton';
import {projectHeadPoint, SCAR_LOCAL, type HeadFrame} from './scar';

export type WorldJoints = {
  /** Telapak: titik terendah heel/toe per kaki (untuk FLOAT/PENETRATION). */
  soleL: [number, number, number];
  soleR: [number, number, number];
  heelL: [number, number, number];
  heelR: [number, number, number];
  toeL: [number, number, number];
  toeR: [number, number, number];
  ankleL: [number, number, number];
  ankleR: [number, number, number];
  kneeL: [number, number, number];
  kneeR: [number, number, number];
  hipL: [number, number, number];
  hipR: [number, number, number];
  pelvis: [number, number, number];
  wristL: [number, number, number];
  wristR: [number, number, number];
  fingertipL: [number, number, number];
  fingertipR: [number, number, number];
  headCenter: [number, number, number];
  /** Luka dahi dunia (Sangkuriang) — untuk rack focus / eyeline Dayang. */
  scar: [number, number, number];
};

export const DEFAULT_HEIGHT_M: Record<Kind, number> = {
  dayang: 1.58,
  sangkuriang: 1.72,
  anak: 1.18,
};

const D = Math.PI / 180;

export const characterWorldJoints = (
  kind: Kind,
  pose: Pose,
  position: [number, number, number],
  yawDeg: number,
  heightM: number = DEFAULT_HEIGHT_M[kind],
): WorldJoints => {
  const j = computeJoints(kind, pose);
  const yaw = yawDeg * D;
  const cos = Math.cos(yaw);
  const sin = Math.sin(yaw);
  const W = (p: Vec3): [number, number, number] => [
    position[0] + (p.x * cos + p.z * sin) * heightM,
    position[1] + p.y * heightM,
    position[2] + (-p.x * sin + p.z * cos) * heightM,
  ];
  const sole = (heel: Vec3, toe: Vec3): [number, number, number] => {
    const h = W(heel);
    const t = W(toe);
    const p = h[1] <= t[1] ? h : t;
    // Titik kontak = bawah telapak, bukan sumbu pergelangan
    // (bantalan telapak ≈0,012H di bawah sumbu heel/toe).
    return [p[0], p[1] - 0.012 * heightM, p[2]];
  };
  // Luka: titik ellipsoid dahi di kerangka kepala skeleton.
  const headHalf = (kind === 'anak' ? 0.205 : 0.15) / 2;
  const rx0 = headHalf * 0.85 * (kind === 'dayang' ? 0.97 : 1.02);
  const rz = headHalf * 0.74;
  const a = SCAR_LOCAL.a;
  const b = SCAR_LOCAL.b;
  const c = Math.sqrt(Math.max(0, 1 - a * a - b * b));
  const scarLocal: Vec3 = {
    x: j.headCenter.x + (j.headLat.x * a * rx0 + j.headUp.x * b * headHalf + j.headFwd.x * c * rz),
    y: j.headCenter.y + (j.headLat.y * a * rx0 + j.headUp.y * b * headHalf + j.headFwd.y * c * rz),
    z: j.headCenter.z + (j.headLat.z * a * rx0 + j.headUp.z * b * headHalf + j.headFwd.z * c * rz),
  };
  return {
    soleL: sole(j.heel.L, j.toe.L),
    soleR: sole(j.heel.R, j.toe.R),
    heelL: W(j.heel.L), heelR: W(j.heel.R),
    toeL: W(j.toe.L), toeR: W(j.toe.R),
    ankleL: W(j.ankle.L), ankleR: W(j.ankle.R),
    kneeL: W(j.knee.L), kneeR: W(j.knee.R),
    hipL: W(j.hip.L), hipR: W(j.hip.R),
    pelvis: W(j.pelvis),
    wristL: W(j.wrist.L), wristR: W(j.wrist.R),
    fingertipL: W(j.fingertip.L), fingertipR: W(j.fingertip.R),
    headCenter: W(j.headCenter),
    scar: W(scarLocal),
  };
};

/** Re-ekspor untuk gate: proyeksi luka dari kerangka kepala layar. */
export {projectHeadPoint};
export type {HeadFrame};
