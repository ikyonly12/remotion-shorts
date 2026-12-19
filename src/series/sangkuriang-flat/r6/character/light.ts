/**
 * RIG CAHAYA SHOT → SHADING KARTU (ronde 6, komponen Klaus).
 *
 * Kontrak antar-worker: rig per shot =
 * {key:{azimuthDeg,elevationDeg,color,intensity}, fill, rim, practicals}.
 * Konvensi azimuth: derajat kompas dunia, 0 = dari utara (-z),
 * 90 = dari timur (+x), searah jarum jam dilihat dari atas.
 * Karakter menghadap yawDeg (0 = +z; arah hadap = (sin yaw, 0, cos yaw)).
 *
 * Shading kartu dipecah jadi komponen yang bisa digate satu-satu
 * (bahasa cahaya Klaus): KEY (sisi terang + arah), SHADOW (sisi gelap
 * berwarna, bukan hitam), AMBIENT/FILL (lantai terang sisi gelap —
 * TIDAK PERNAH mengalahkan key: fill efektif dijepit ≤ 0,6×key),
 * RIM (hanya kontur luar sisi key, kuat saat backlight), BOUNCE
 * (pantulan tanah dari bawah, lemah). Wajah dilindungi: faceShade
 * dijepit ≤ 0,38 dan painter menerapkan gradient ke wajah dengan
 * skala lebih kecil, jadi backlight tidak menenggelamkan wajah.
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
  /** Kekuatan rim di kontur luar sisi key 0..1 (kuat saat backlight). */
  rimStrength: number;
  rimColor: string;
  keyColor: string;
  fillColor: string;
  /** Penggelapan wajah keseluruhan saat backlight 0..0,38 (dilindungi). */
  faceShade: number;
  /* --- komponen Klaus ronde 6 --- */
  /** Intensitas key ternormalisasi 0..1. */
  keyIntensity: number;
  /** Fill efektif sesudah jepit: selalu < key (gate). */
  fillIntensity: number;
  /** Lantai ambient sisi gelap 0..0,5: shadow tidak pernah hitam pekat. */
  ambient: number;
  ambientColor: string;
  /** Warna sisi shadow (dingin/komplementer key, dari fill rig). */
  shadowColor: string;
  /** Kekuatan bounce tanah dari bawah 0..0,35. */
  bounce: number;
  bounceColor: string;
};

const D = Math.PI / 180;
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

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

/** Batas keras komponen: fill < key, wajah tidak tenggelam. */
export const LIGHT_LIMITS = {
  fillMaxRatio: 0.6,
  faceShadeMax: 0.38,
  ambientMax: 0.5,
  bounceMax: 0.35,
} as const;

export const lightCardParams = (rig: LightRig, yawDeg: number): LightCardParams => {
  const [kx, ky, kz] = keyDirection(rig);
  // Kerangka tokoh: fwd = (sin yaw, 0, cos yaw), kiri tokoh = (cos yaw, 0, -sin yaw).
  const yaw = yawDeg * D;
  const fwdDot = kx * Math.sin(yaw) + kz * Math.cos(yaw); // + key di depan wajah
  const leftDot = kx * Math.cos(yaw) - kz * Math.sin(yaw); // + key di kiri tokoh
  // Di kartu (tokoh menghadap kamera), kiri tokoh = kanan layar.
  const fromX = Math.max(-1, Math.min(1, leftDot * 1.6));
  const fromY = -Math.max(0.15, Math.min(1, ky * 1.4));
  const facing = clamp01(0.5 + fwdDot * 0.5);
  const side = Math.abs(leftDot);
  const keyIntensity = clamp01(rig.key.intensity);
  // Fill tidak pernah mengalahkan key, seberapa pun rig scene memintanya.
  const fillIntensity = Math.min(
    clamp01(rig.fill.intensity),
    keyIntensity * LIGHT_LIMITS.fillMaxRatio,
  );
  const ambient = Math.min(
    LIGHT_LIMITS.ambientMax,
    0.12 + fillIntensity * 0.55,
  );
  return {
    fromX,
    fromY,
    facing,
    contrast: Math.min(1, 0.35 + side * 0.65) * Math.max(0.25, keyIntensity),
    rimStrength: Math.min(1, rig.rim.intensity * (1.15 - facing * 0.75)),
    rimColor: rig.rim.color,
    keyColor: rig.key.color,
    fillColor: rig.fill.color,
    // Wajah dilindungi: backlight penuh pun hanya 0,38, bukan 0,55.
    faceShade: Math.min(
      LIGHT_LIMITS.faceShadeMax,
      (1 - facing) * 0.42 * Math.max(0.3, keyIntensity),
    ),
    keyIntensity,
    fillIntensity,
    ambient,
    ambientColor: rig.fill.color,
    shadowColor: rig.fill.color,
    // Bounce tanah: sebanding key, datang dari bawah, selalu lemah.
    bounce: Math.min(LIGHT_LIMITS.bounceMax, 0.08 + keyIntensity * 0.2),
    bounceColor: '#C8A165',
  };
};
