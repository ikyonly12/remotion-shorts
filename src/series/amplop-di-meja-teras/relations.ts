// relations.ts — Ep3 amplop-di-meja-teras, season RUMAH EMAK DIJUAL
// KAKAKKU. Denah core rumahEmakWorld (groundY tunggal 0, teras rata
// nol undakan, dinding depan z=1,4 pintu x=-0,9 w0,90 jendela x=1,3,
// tiang x=+-3,1 z=3,0, zona kardus timur x2,35..2,95). Kontrak naskah
// ep03.md: meja teras topY 0,72 (createMejaBaku topY 0,72; core
// mejaTeras 0,68 tidak dipakai di ep ini), amplop grip Hendra L1-L5
// lalu SUPPORT permukaan meja bottomY=0,72 persis (tidak melayang,
// tidak coplanar: amplop tebal 0,015 di atas topY), HP Nadia grip
// Hendra L6-L11, Laras berdiri groundY daster grip L1-L5, Emak
// sit_chair kursi dalam dekat lubang pintu riil seat 0,45 pantat rig
// 0,45 kaki menapak lantai + tongkat custom2d tipToSole, kardus 3
// tepi timur luar disc/corridor, jarak aktor >=0,45 (dialog 1,0).
// Gate qa_relasi_karakter_objek BLOCKING, deklarasi hilang = FAIL.
import type { RelasiScene } from "../../core/relasiKarakterObjek";

export type V3 = [number, number, number];

export const POS = {
  hendra: [0.95, 0, 3.25] as V3,
  laras: [-0.05, 0, 3.25] as V3,
  laras_ambang: [0.1, 0, 1.85] as V3,
  emak: [-0.9, 0, 0.7] as V3,
  meja: [0.35, 0, 2.5] as V3,
  amplop: [0.35, 0.72, 2.5] as V3,
  kardus: [2.65, 0, 2.0] as V3,
};

const COLLIDERS: RelasiScene["colliders"] = [
  { id: "lantai_teras", kind: "lantai", min: [-3.4, -0.12, 1.4], max: [3.4, 0, 3.2], topY: 0 },
  { id: "halaman", kind: "lantai", min: [-6, -0.12, 3.2], max: [6, 0, 9], topY: 0 },
  { id: "lantai_dalam", kind: "lantai", min: [-3.4, -0.12, -1.6], max: [3.4, 0, 1.4], topY: 0 },
  // Dinding depan slab-cells lubang RIIL pintu+jendela (z 1,325..1,475)
  { id: "dinding_depan_kiri_pintu", kind: "dinding", min: [-3.4, 0, 1.325], max: [-1.35, 3, 1.475] },
  { id: "dinding_depan_atas_pintu", kind: "dinding", min: [-1.35, 2.1, 1.325], max: [-0.45, 3, 1.475] },
  { id: "dinding_depan_tengah", kind: "dinding", min: [-0.45, 0, 1.325], max: [0.7, 3, 1.475] },
  { id: "dinding_depan_bawah_jendela", kind: "dinding", min: [0.7, 0, 1.325], max: [1.9, 0.9, 1.475] },
  { id: "dinding_depan_atas_jendela", kind: "dinding", min: [0.7, 2.1, 1.325], max: [1.9, 3, 1.475] },
  { id: "dinding_depan_kanan", kind: "dinding", min: [1.9, 0, 1.325], max: [3.4, 3, 1.475] },
  // Meja teras createMejaBaku(0.35,2.5,w1.1,d0.6,topY0.72)
  { id: "meja_teras_amplop", kind: "meja", topY: 0.72, min: [-0.2, 0, 2.2], max: [0.9, 0.72, 2.8] },
  // Kursi Emak createKursiTeras(-0.9,0.7) di dalam dekat pintu:
  // seat 0,45 backDist 0,34 armrest 0,36
  { id: "kursi_emak", kind: "kursi", topY: 0.45, backDistM: 0.34, armrestLateralM: 0.36, min: [-1.26, 0, 0.31], max: [-0.54, 0.95, 0.86] },
  // Kardus ketiga: 2 lantai + 1 stack tepi timur (zona kardus core)
  { id: "kardus_1", kind: "kardus", topY: 0.45, min: [2.375, 0, 1.725], max: [2.925, 0.45, 2.275] },
  { id: "kardus_2", kind: "kardus", topY: 0.45, min: [2.375, 0, 2.375], max: [2.925, 0.45, 2.925] },
  { id: "kardus_3", kind: "kardus", topY: 0.9, min: [2.375, 0.45, 1.725], max: [2.925, 0.9, 2.275] },
  { id: "tiang_teras_kiri", kind: "tiang", min: [-3.17, 0, 2.93], max: [-3.03, 2.6, 3.07] },
  { id: "tiang_teras_kanan", kind: "tiang", min: [3.03, 0, 2.93], max: [3.17, 2.6, 3.07] },
];

const OPENINGS: RelasiScene["openings"] = [
  { id: "pintu_depan", kind: "pintu", min: [-1.35, 0, 1.325], max: [-0.45, 2.1, 1.475] },
  { id: "jendela_depan", kind: "jendela", min: [0.7, 0.9, 1.325], max: [1.9, 2.1, 1.475] },
];

// Amplop di permukaan meja: bottomY = topY meja 0,72 persis,
// footprint di dalam meja x[-0.2,0.9] z[2.2,2.8].
const SUPPORTED: RelasiScene["supportedProps"] = [
  { id: "amplop_uang_pindah", kind: "amplop", x: 0.35, z: 2.5, bottomY: 0.72, supportId: "meja_teras_amplop", halfW: 0.12, halfD: 0.06 },
];

const CAM_HALAMAN = { x: 0.45, z: 6.2 };
const CAM_AKHIR = { x: -0.2, z: 6.0 };

export const RELASI_KARAKTER_OBJEK: RelasiScene[] = [
  {
    slug: "amplop-di-meja-teras",
    groundY: 0,
    actingDisc: { x: 0.45, z: 2.9, r: 1.0 },
    discExemptIds: ["meja_teras_amplop"],
    colliders: COLLIDERS,
    openings: OPENINGS,
    supportedProps: [],
    actors: [
      // Hook L1-L5: Hendra amplop grip y1,00, Laras daster grip,
      // jarak aktor 1,00, meja di antara mereka dan rumah.
      { id: "hendra", shot: "hook_L1-L5", mode: "stand", x: 0.95, z: 3.25, actorY: 0, groundY: 0, scale: 1, mejaId: "meja_teras_amplop", mejaEdgeDistM: 0.45, held: { kind: "amplop", grip: "custom2d" }, camera: CAM_HALAMAN },
      { id: "laras", shot: "hook_L1-L5", mode: "stand", x: -0.05, z: 3.25, actorY: 0, groundY: 0, scale: 0.92, mejaId: "meja_teras_amplop", mejaEdgeDistM: 0.45, held: { kind: "daster_permak", grip: "custom2d" }, camera: CAM_HALAMAN },
    ],
  },
  {
    slug: "amplop-di-meja-teras",
    groundY: 0,
    actingDisc: { x: 0.45, z: 2.9, r: 1.0 },
    discExemptIds: ["meja_teras_amplop"],
    colliders: COLLIDERS,
    openings: OPENINGS,
    supportedProps: SUPPORTED,
    actors: [
      // Tengah L6-L11: amplop SUPPORT meja, HP Nadia grip Hendra
      // y1,15, Laras tangan kosong menatap amplop.
      { id: "hendra", shot: "tengah_L6-L11", mode: "stand", x: 0.95, z: 3.25, actorY: 0, groundY: 0, scale: 1, mejaId: "meja_teras_amplop", mejaEdgeDistM: 0.45, held: { kind: "phone", grip: "custom2d" }, camera: CAM_HALAMAN },
      { id: "laras", shot: "tengah_L6-L11", mode: "stand", x: -0.05, z: 3.25, actorY: 0, groundY: 0, scale: 0.92, mejaId: "meja_teras_amplop", mejaEdgeDistM: 0.45, camera: CAM_HALAMAN },
    ],
  },
  {
    slug: "amplop-di-meja-teras",
    groundY: 0,
    actingDisc: { x: 0.45, z: 2.9, r: 1.0 },
    discExemptIds: ["meja_teras_amplop", "kursi_emak"],
    colliders: COLLIDERS,
    openings: OPENINGS,
    supportedProps: SUPPORTED,
    actors: [
      // Akhir L12-L17: Emak sit_chair di dalam terlihat lewat lubang
      // pintu riil, tongkat tipToSole; Laras ambang pintu (dissolve,
      // tidak menembus daun pintu); Hendra halaman; amplop di meja.
      { id: "emak", shot: "akhir_L12-L17", mode: "sit_chair", x: -0.9, z: 0.7, actorY: 0, groundY: 0, scale: 1, supportId: "kursi_emak", held: { kind: "tongkat", grip: "custom2d", tipToSole: true }, camera: CAM_AKHIR },
      { id: "laras", shot: "akhir_L12-L17", mode: "stand", x: 0.1, z: 1.85, actorY: 0, groundY: 0, scale: 0.92, camera: CAM_AKHIR },
      { id: "hendra", shot: "akhir_L12-L17", mode: "stand", x: 0.95, z: 3.25, actorY: 0, groundY: 0, scale: 1, mejaId: "meja_teras_amplop", mejaEdgeDistM: 0.45, camera: CAM_AKHIR },
    ],
  },
];
