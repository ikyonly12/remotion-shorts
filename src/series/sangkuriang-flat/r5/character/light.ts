/**
 * RIG CAHAYA SHOT → SHADING KARTU (Bagian 2 PROMPT-RONDE5).
 *
 * Kontrak antar-worker (R5-BRIEF): rig per shot =
 * {key:{azimuthDeg,elevationDeg,color,intensity}, fill, rim, practicals}.
 * Konvensi azimuth: derajat kompas dunia, 0 = dari utara (-z),
 * 90 = dari timur (+x), searah jarum jam dilihat dari atas.
 * Karakter menghadap yawDeg (0 = +z ke kamera selatan... lihat joints.ts:
 * arah hadap = (sin yaw, 0, cos yaw)).
 *
 * Shading kartu diturunkan dari rig + yaw tokoh, BUKAN cahaya layar
 * tetap: key dari belakang → wajah gelap + rim tegas; key dari kiri
 * tokoh → sisi kiri terang. Painter memakai lightCardParams; material
 * Lambert kartu juga menerima cahaya scene yang sama (world worker
 * memasang DirectionalLight dari rig yang sama) untuk bayangan.
 */

export type LightRig = {
  key: {azimuthDeg: number; elevationDeg: number; color: string; intensity: number};
  fill: {color: string; intensity: number};
  rim: {color: string; intensity: number};
  practicals?: {pos: [number, number, number]; color: string; intensity: number; radius: number}[];
};

export type LightCardParams = {
  /** Arah menuju key di ruang kartu: x -1 kiri layar .. 1 kanan, y -1 atas. */
  fromX: number;
  fromY: number;
  /** 0 key tepat di belakang tokoh .. 1 key tepat di depan wajah. */
  facing: number;
  /** Kekuatan sisi terang/gelap (gradient) 0..1. */
  contrast: number;
  /** Kekuatan rim di kontur sisi key 0..1 (kuat saat backlight). */
  rimStrength: number;
  rimColor: string;
  keyColor: string;
  fillColor: string;
  /** Penggelapan wajah keseluruhan saat backlight 0..0.55. */
  faceShade: number;
};

const D = Math.PI / 180;

/** Vektor satuan menuju key light di dunia. */
export const keyDirection = (rig: LightRig): [number, number, number] => {
  const az = rig.key.azimuthDeg * D;
  const el = rig.key.elevationDeg * D;
  return [
    Math.sin(az) * Math.cos(el),
    Math.sin(el),
    -Math.cos(az) * Math.cos(el),
  ];
};

export const lightCardParams = (rig: LightRig, yawDeg: number): LightCardParams => {
  const [kx, ky, kz] = keyDirection(rig);
  // Kerangka tokoh: fwd = (sin yaw, 0, cos yaw), kiri tokoh = (cos yaw, 0, -sin yaw).
  const yaw = yawDeg * D;
  const fwdDot = kx * Math.sin(yaw) + kz * Math.cos(yaw); // + key di depan wajah
  const leftDot = kx * Math.cos(yaw) - kz * Math.sin(yaw); // + key di kiri tokoh
  // Di kartu (tokoh menghadap kamera), kiri tokoh = kanan layar.
  const fromX = Math.max(-1, Math.min(1, leftDot * 1.6));
  const fromY = -Math.max(0.15, Math.min(1, ky * 1.4));
  const facing = Math.max(0, Math.min(1, 0.5 + fwdDot * 0.5));
  const side = Math.abs(leftDot);
  return {
    fromX,
    fromY,
    facing,
    contrast: Math.min(1, 0.35 + side * 0.65) * Math.min(1, rig.key.intensity),
    rimStrength: Math.min(1, rig.rim.intensity * (1.15 - facing * 0.75)),
    rimColor: rig.rim.color,
    keyColor: rig.key.color,
    fillColor: rig.fill.color,
    faceShade: (1 - facing) * 0.5 * Math.min(1, rig.key.intensity),
  };
};
