/**
 * Scene bukti grounding ronde 4 — data murni (tanpa React) supaya dipakai
 * bersama oleh proof-ground.tsx (render) dan gate r4-gate-ground.mjs (cek).
 *
 * Staging: two-shot diagonal depan–belakang melintasi sungai.
 *  - Dayang dekat  z=3,8 m (besar, kaki rendah di frame)
 *  - Sangkuriang jauh z=7,5 m di seberang sungai (kecil, kaki dekat horizon)
 *  - Perahu lesung mengapung z=6,2 m di antara keduanya
 *  - Rumput sebidang/di belakang Dayang TIDAK menutupi badan;
 *    rumput yang benar di depan hanya menutupi kaki.
 * Kamera: h_c=1,35 m, y_h=760 px, f=2300 px, tanah datar datum.
 */
import {makeShot, SceneObject, ShotCamera} from '../ground';

export const PROOF_SHOT: ShotCamera = makeShot({
  hc: 1.35,
  yh: 760,
  f: 2300,
  focusZ: 3.8,
  keyLight: {azimuthDeg: -55, elevationDeg: 38},
});

export interface ProofObject extends SceneObject {
  /** Warna unik untuk peta ID/z-buffer gate. */
  idColor: string;
}

export const PROOF_OBJECTS: ProofObject[] = [
  {id: 'backdrop', kind: 'backdrop', z: 60, x: 0, heightM: 14, widthM: 60, idColor: '#20242e'},
  {id: 'treeFar', kind: 'vegetation', z: 11, x: -2.0, heightM: 5.2, widthM: 2.6, idColor: '#1d5c38'},
  {id: 'treeRight', kind: 'vegetation', z: 9.5, x: 2.3, heightM: 4.6, widthM: 2.4, idColor: '#2e7d4f'},
  {id: 'shrubFar', kind: 'vegetation', z: 8.6, x: -1.5, heightM: 0.9, widthM: 1.3, idColor: '#57a773'},
  {id: 'rockFar', kind: 'rock', z: 8.2, x: -1.1, heightM: 0.7, widthM: 1.1, idColor: '#8d99ae'},
  {id: 'farFigure', kind: 'figure', z: 7.5, x: 1.15, heightM: 1.7, widthM: 0.46, idColor: '#e63946'},
  {id: 'grassFarBank', kind: 'vegetation', z: 7.15, x: 0.72, heightM: 0.42, widthM: 0.5, idColor: '#80ed99'},
  {id: 'grassFarLeft', kind: 'vegetation', z: 6.9, x: -1.3, heightM: 0.4, widthM: 0.6, idColor: '#38b000'},
  {id: 'boat', kind: 'prop', z: 6.2, x: -0.22, heightM: 0.62, widthM: 1.9, idColor: '#ffb703'},
  {id: 'water', kind: 'water', z: 6.2, x: 0, heightM: 0.01, widthM: 16, idColor: '#219ebc'},
  {id: 'grassMid', kind: 'vegetation', z: 5.0, x: 0.55, heightM: 0.45, widthM: 0.5, idColor: '#70e000'},
  {id: 'grassNearLeft', kind: 'vegetation', z: 4.9, x: -0.95, heightM: 0.38, widthM: 0.55, idColor: '#9ef01a'},
  {id: 'rockNear', kind: 'rock', z: 4.4, x: 1.08, heightM: 0.34, widthM: 0.65, idColor: '#6c757d'},
  {id: 'grassBehindNear', kind: 'vegetation', z: 4.15, x: -0.5, heightM: 0.5, widthM: 0.55, idColor: '#ccff33'},
  {id: 'nearFigure', kind: 'figure', z: 3.8, x: -0.58, heightM: 1.58, widthM: 0.44, idColor: '#4361ee'},
  {id: 'grassFrontFeet', kind: 'vegetation', z: 3.42, x: -0.44, heightM: 0.34, widthM: 0.5, idColor: '#f72585'},
  {id: 'grassBottom', kind: 'vegetation', z: 3.1, x: 0.15, heightM: 0.3, widthM: 0.6, idColor: '#7209b7'},
  {id: 'fgLeft', kind: 'foreground', z: 1.9, x: -0.42, heightM: 0.55, widthM: 0.7, idColor: '#3a0ca3'},
  {id: 'fgRight', kind: 'foreground', z: 1.55, x: 0.28, heightM: 0.75, widthM: 0.7, idColor: '#560bad'},
];

/**
 * Titik probe peta ID: piksel ini HARUS berwarna objek `expect`
 * (objek terdekat di titik itu menurut z). Ini bukti piksel bahwa tidak
 * ada objek z lebih besar tergambar di atas objek z lebih kecil.
 */
export interface IdProbe {
  x: number;
  y: number;
  expect: string;
  why: string;
}

export const ID_PROBES: IdProbe[] = [
  {x: 263, y: 1400, expect: 'nearFigure', why: 'rumput di belakang Dayang (z=4,15) tertutup badannya, bukan menempel di badan'},
  {x: 244, y: 1610, expect: 'grassFrontFeet', why: 'rumput benar di depan kaki (z=3,42<3,8) menutupi kaki saja'},
  {x: 250, y: 1210, expect: 'nearFigure', why: 'perahu (z=6,2) tertutup Dayang (z=3,8) di tumpang-tindih'},
  {x: 520, y: 1200, expect: 'boat', why: 'lambung perahu terlihat di tengah sungai'},
  {x: 620, y: 1310, expect: 'water', why: 'di bawah garis air = air, lambung terpotong garis air'},
  {x: 893, y: 950, expect: 'farFigure', why: 'torso Sangkuriang jauh terlihat utuh'},
  {x: 920, y: 1160, expect: 'farFigure', why: 'kaki Sangkuriang tidak tertutup batu/perahu di depannya'},
  {x: 189, y: 680, expect: 'nearFigure', why: 'kepala Dayang dekat'},
  {x: 1054, y: 1900, expect: 'fgRight', why: 'foreground nyata dekat (z=1,55) menutup sudut frame'},
];
