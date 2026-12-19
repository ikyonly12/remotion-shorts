/**
 * LUKA DAHI RUANG LOKAL KEPALA (Bagian 4 PROMPT-RONDE5).
 *
 * Akar cacat ronde 4: luka digambar sebagai stiker ruang layar
 * (offset tetap dari tengah mata, di atas iket, geser ±26px, lompat
 * 20px/frame, alis pop). Perbaikan: luka didefinisikan SATU KALI di
 * koordinat lokal tulang kepala — titik di permukaan ellipsoid dahi
 * (a = lateral/rx, b = atas/ry, c = depan dari persamaan ellipsoid) —
 * lalu diproyeksikan dengan rotasi kepala yang sama persis dengan
 * landmark mata. Kepala berputar ¾/profil → luka ikut memendek di sisi
 * yang menjauh (foreshortening), tidak pernah bergeser sendiri.
 *
 * Urutan oklusi (digambar painter persis urutan ini):
 * kulit → luka → alis/fitur wajah → rambut → iket.
 * Luka bisa sebagian tertutup iket; saat pengenalan, iket bergeser
 * (iketShift) / framing dipilih supaya luka terlihat.
 *
 * Shading luka = shading kulit yang sama (gradient cahaya shot yang
 * sama, diterapkan painter di atasnya), warna merah muda pucat tepi
 * lembut — bukan stiker putih polos.
 */
import type {Vec2} from './skeleton';

/** Definisi luka di ruang lokal kepala (satuan ternormalisasi rx/ry). */
export const SCAR_LOCAL = {
  /** Pusat luka: lateral (negatif = sisi kanan tokoh) & tinggi di dahi. */
  a: -0.34,
  b: 0.46,
  /** Panjang luka (fraksi ry) & arah miring lokal (derajat dari vertikal). */
  length: 0.26,
  tiltDeg: 14,
  /** Lebar goresan (fraksi ry). */
  width: 0.055,
} as const;

/** Urutan oklusi mengikat — painter + gate membaca konstanta ini. */
export const OCCLUSION_ORDER = ['kulit', 'luka', 'alis', 'rambut', 'iket'] as const;

/** Landmark wajah di ruang lokal kepala yang sama (a lateral, b atas). */
export const FACE_LANDMARKS = {
  eyeCenterL: {a: 0.42, b: 0.04},
  eyeCenterR: {a: -0.42, b: 0.04},
  eyeInnerL: {a: 0.14, b: 0.04},
  eyeInnerR: {a: -0.14, b: 0.04},
  eyeOuterL: {a: 0.7, b: 0.04},
  eyeOuterR: {a: -0.7, b: 0.04},
  browL: {a: 0.42, b: 0.34},
  browR: {a: -0.42, b: 0.34},
  noseTip: {a: 0, b: -0.22},
  mouth: {a: 0, b: -0.47},
} as const;

export type HeadFrame = {
  center: Vec2;      // pusat kepala layar (H, y bawah)
  up: Vec2;          // sumbu atas kepala di layar (satuan)
  lat: Vec2;         // sumbu lateral kepala di layar (satuan, ke kiri tokoh)
  rx: number;        // sumbu semi lateral ellipsoid kepala (H)
  rz: number;        // sumbu semi kedalaman ellipsoid kepala (H)
  ry: number;        // setengah tinggi kepala (H)
  sinAz: number;     // komponen layar-x arah hadap (-1..1)
  cosAz: number;     // komponen ke kamera arah hadap (-1..1)
};

/**
 * Proyeksi titik permukaan ellipsoid kepala (a,b) ke layar.
 * c = kedalaman permukaan; offset lateral layar = a·rx·cosAz + c·rz·sinAz
 * — rotasi yaw murni mengelilingi sumbu up kepala. Titik yang sama
 * selalu mendarat di tempat yang sama relatif landmark: inilah yang
 * diukur gate (simpangan ≤1px sesudah koreksi rotasi).
 */
export const projectHeadPoint = (
  h: HeadFrame, a: number, b: number,
): Vec2 & {depth: number; foreshorten: number} => {
  const c = Math.sqrt(Math.max(0, 1 - a * a - b * b));
  const latOff = a * h.rx * h.cosAz + c * h.rz * h.sinAz;
  const upOff = h.ry * b;
  return {
    x: h.center.x + h.lat.x * latOff + h.up.x * upOff,
    y: h.center.y + h.lat.y * latOff + h.up.y * upOff,
    depth: c * h.cosAz - a * h.sinAz,
    // Faktor pemendekan lebar lokal di titik ini (turunan thd a).
    foreshorten: Math.abs(h.cosAz - (a / Math.max(c, 0.05)) * (h.rz / h.rx) * h.sinAz),
  };
};

export type ScarScreen = {
  center: Vec2;
  top: Vec2;
  bottom: Vec2;
  widthH: number;      // lebar goresan layar (H), ikut foreshortening
  visible: number;     // 0..1 (menghadap kamera & tidak di balik kepala)
  depth: number;
};

/** Luka terproyeksi untuk satu frame. iketShift menggeser iket, bukan luka. */
export const scarOnScreen = (h: HeadFrame): ScarScreen => {
  const tilt = (SCAR_LOCAL.tiltDeg * Math.PI) / 180;
  const half = SCAR_LOCAL.length / 2;
  const da = Math.sin(tilt) * half * (h.ry / h.rx);
  const db = Math.cos(tilt) * half;
  const top = projectHeadPoint(h, SCAR_LOCAL.a - da, SCAR_LOCAL.b + db);
  const bottom = projectHeadPoint(h, SCAR_LOCAL.a + da, SCAR_LOCAL.b - db);
  const center = projectHeadPoint(h, SCAR_LOCAL.a, SCAR_LOCAL.b);
  // Terlihat selama dahi menghadap kamera; memudar halus di profil
  // jauh — tidak pop (turunan kontinu terhadap cosAz).
  const visible = Math.max(0, Math.min(1, (center.depth + 0.12) / 0.3));
  return {
    center, top, bottom,
    widthH: SCAR_LOCAL.width * h.ry * (0.45 + 0.55 * center.foreshorten),
    visible,
    depth: center.depth,
  };
};

/**
 * Visibilitas alis/fitur: kontinu terhadap putaran kepala.
 * Ronde 4 alis muncul-hilang (pop) karena ambang keras; di sini alis
 * jauh memendek (foreshorten) dan memudar halus hanya saat benar-benar
 * di balik kepala — gate memeriksa tidak ada lompatan antar-frame.
 */
export const browVisibility = (h: HeadFrame, sideSign: 1 | -1): number => {
  const lm = sideSign > 0 ? FACE_LANDMARKS.browL : FACE_LANDMARKS.browR;
  const p = projectHeadPoint(h, lm.a, lm.b);
  return Math.max(0, Math.min(1, (p.depth + 0.25) / 0.5));
};
