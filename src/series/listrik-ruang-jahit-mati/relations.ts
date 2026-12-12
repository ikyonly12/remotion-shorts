// relations.ts — Ep6 listrik-ruang-jahit-mati, season RUMAH EMAK
// DIJUAL KAKAKKU. Ruang jahit malam hujan, muka terbuka sisi kamera
// (selatan), dinding belakang slab-cells lubang RIIL jendela barat +
// pintu gudang timur, groundY tunggal 0.
// Kontrak naskah ep06.md + task builder:
// - Laras sit_chair kursi jahit seatTop 0,45 scale 1,0 kaki lantai,
//   meja jahit topY 0,78, mejaEdgeDist 0,425 (sumbu ke tepi selatan
//   meja), mesin jahit SUPPORT meja bottomY 0,78 footprint di dalam
//   meja, kain daster SUPPORT meja + grip tangan, jarum di z=0,15
//   kain di z=0,42 (jarak aman 0,27 dari area jarum, tangan ke kain).
// - Emak sit_chair kursi seatTop 0,45 scale 1,0 kaki lantai ngaji,
//   mukena grip pangkuan, tongkat bersandar dinding timur terdaftar.
// - Ember bocor SUPPORT lantai bottomY 0, tetesan atap jatuh ke mulut
//   ember (bukan badan): awal x=0,05, geser kiri x=-0,30 (jarak ke
//   Laras 0,71, ke sudut kaki meja 0,33 >= 0,25 naskah).
// - HP SUPPORT meja topY 0,78 (awal/tengah), lalu GRIP Laras lampu.
// - Gembok gudang support daun pintu gudang tertutup (collider
//   daun_pintu_gudang), token listrik support dinding belakang,
//   Hendra stand ambang gudang grip kunci custom2d.
// - Kardus keenam: 6 kardus tepi barat (3 lantai + 3 stack), di luar
//   disc akting + corridor wajah. Jarak aktor Laras-Emak 1,90,
//   Emak-Hendra 2,20. Nol tiang interior (corridor wajah bersih).
// Gate qa_relasi_karakter_objek BLOCKING, deklarasi hilang = FAIL.
import type { RelasiScene } from "../../core/relasiKarakterObjek";

export type V3 = [number, number, number];

export const POS = {
  laras: [-1.0, 0, 0.95] as V3,
  emak: [0.9, 0, 0.9] as V3,
  hendra: [2.2, 0, -0.95] as V3,
  meja: [-1.0, 0, 0.2] as V3,
  mesin: [-1.0, 0.78, 0.15] as V3,
  kain: [-1.0, 0.78, 0.42] as V3,
  hpMeja: [-0.5, 0.78, 0.38] as V3,
  emberAwal: [0.05, 0, 0.85] as V3,
  emberGeser: [-0.3, 0, 0.85] as V3,
  gembok: [2.2, 1.05, -1.62] as V3,
  token: [1.35, 1.55, -1.68] as V3,
  kardus: [-2.85, 0, -0.55] as V3,
};

const COLLIDERS: RelasiScene["colliders"] = [
  { id: "lantai_ruang_jahit", kind: "lantai", min: [-3.4, -0.12, -1.8], max: [3.4, 0, 2.2], topY: 0 },
  // Dinding belakang slab-cells lubang RIIL jendela x=-2,2 + pintu
  // gudang x=2,2 (z -1,875..-1,725)
  { id: "dinding_belakang_kiri_jendela", kind: "dinding", min: [-3.4, 0, -1.875], max: [-2.8, 3, -1.725] },
  { id: "dinding_belakang_bawah_jendela", kind: "dinding", min: [-2.8, 0, -1.875], max: [-1.6, 0.9, -1.725] },
  { id: "dinding_belakang_atas_jendela", kind: "dinding", min: [-2.8, 2.1, -1.875], max: [-1.6, 3, -1.725] },
  { id: "dinding_belakang_tengah", kind: "dinding", min: [-1.6, 0, -1.875], max: [1.75, 3, -1.725] },
  { id: "dinding_belakang_atas_pintu", kind: "dinding", min: [1.75, 2.1, -1.875], max: [2.65, 3, -1.725] },
  { id: "dinding_belakang_kanan", kind: "dinding", min: [2.65, 0, -1.875], max: [3.4, 3, -1.725] },
  { id: "dinding_barat", kind: "dinding", min: [-3.475, 0, -1.725], max: [-3.325, 3, 2.2] },
  { id: "dinding_timur", kind: "dinding", min: [3.325, 0, -1.725], max: [3.475, 3, 2.2] },
  // Daun pintu gudang tertutup di dalam lubang (gembok support daun ini)
  { id: "daun_pintu_gudang", kind: "prop", min: [1.78, 0, -1.82], max: [2.62, 2.05, -1.74] },
  // Meja jahit topY 0,78 + kursi sit_chair seat 0,45 backDist 0,34
  { id: "meja_jahit", kind: "meja", topY: 0.78, min: [-1.65, 0, -0.125], max: [-0.35, 0.78, 0.525] },
  { id: "kursi_jahit_laras", kind: "kursi", topY: 0.45, backDistM: 0.34, armrestLateralM: 0.36, min: [-1.36, 0, 0.56], max: [-0.64, 0.95, 1.11] },
  { id: "kursi_emak", kind: "kursi", topY: 0.45, backDistM: 0.34, armrestLateralM: 0.36, min: [0.54, 0, 0.51], max: [1.26, 0.95, 1.06] },
  // Mesin jahit di atas meja (bottom 0,78) + ember lantai top 0,32
  { id: "mesin_jahit", kind: "mesin_jahit", topY: 1.08, min: [-1.28, 0.78, -0.03], max: [-0.72, 1.08, 0.33] },
  { id: "ember_bocor", kind: "ember", topY: 0.32, min: [-0.11, 0, 0.69], max: [0.21, 0.32, 1.01] },
  { id: "ember_bocor_geser", kind: "ember", topY: 0.32, min: [-0.46, 0, 0.69], max: [-0.14, 0.32, 1.01] },
  // Gembok support daun pintu + token support dinding (prop dinding)
  { id: "gembok_gudang", kind: "prop", min: [2.13, 0.98, -1.68], max: [2.27, 1.14, -1.58] },
  { id: "token_listrik", kind: "prop", min: [1.24, 1.42, -1.74], max: [1.46, 1.68, -1.64] },
  // Rak kain timur + tongkat bersandar dinding timur
  { id: "rak_kain", kind: "lemari", min: [2.85, 0, -0.4], max: [3.25, 1.7, 0.8] },
  { id: "tongkat_emak_sandar", kind: "prop", min: [1.5, 0, -0.28], max: [1.58, 0.95, -0.2] },
  // Kardus keenam tepi barat: 3 lantai + 3 stack
  { id: "kardus_1", kind: "kardus", topY: 0.45, min: [-3.125, 0, -1.475], max: [-2.575, 0.45, -0.925] },
  { id: "kardus_2", kind: "kardus", topY: 0.45, min: [-3.125, 0, -0.825], max: [-2.575, 0.45, -0.275] },
  { id: "kardus_3", kind: "kardus", topY: 0.45, min: [-3.125, 0, -0.175], max: [-2.575, 0.45, 0.375] },
  { id: "kardus_4", kind: "kardus", topY: 0.9, min: [-3.125, 0.45, -1.475], max: [-2.575, 0.9, -0.925] },
  { id: "kardus_5", kind: "kardus", topY: 0.9, min: [-3.125, 0.45, -0.825], max: [-2.575, 0.9, -0.275] },
  { id: "kardus_6", kind: "kardus", topY: 0.9, min: [-3.125, 0.45, -0.175], max: [-2.575, 0.9, 0.375] },
];

const OPENINGS: RelasiScene["openings"] = [
  { id: "jendela_belakang", kind: "jendela", min: [-2.8, 0.9, -1.875], max: [-1.6, 2.1, -1.725] },
  { id: "pintu_gudang", kind: "pintu", min: [1.75, 0, -1.875], max: [2.65, 2.1, -1.725] },
];

// Mesin/kain/HP bottomY = topY meja 0,78 persis, footprint dalam meja.
const SUPPORTED_MEJA: RelasiScene["supportedProps"] = [
  { id: "mesin_jahit", kind: "mesin_jahit", x: -1.0, z: 0.15, bottomY: 0.78, supportId: "meja_jahit", halfW: 0.28, halfD: 0.18 },
  { id: "kain_daster", kind: "kain", x: -1.0, z: 0.42, bottomY: 0.78, supportId: "meja_jahit", halfW: 0.24, halfD: 0.08 },
  { id: "hp_laras", kind: "phone", x: -0.5, z: 0.38, bottomY: 0.78, supportId: "meja_jahit", halfW: 0.05, halfD: 0.09 },
];
const SUPPORTED_GRIP_HP: RelasiScene["supportedProps"] = [
  { id: "mesin_jahit", kind: "mesin_jahit", x: -1.0, z: 0.15, bottomY: 0.78, supportId: "meja_jahit", halfW: 0.28, halfD: 0.18 },
  { id: "kain_daster", kind: "kain", x: -1.0, z: 0.42, bottomY: 0.78, supportId: "meja_jahit", halfW: 0.24, halfD: 0.08 },
];

const CAM_WIDE = { x: 0, z: 5.6 };
const CAM_LARAS = { x: -1.0, z: 3.4 };
const CAM_EMAK = { x: 0.9, z: 3.4 };

const base = {
  slug: "listrik-ruang-jahit-mati",
  groundY: 0,
  actingDisc: { x: -0.05, z: 0.9, r: 1.0 },
  discExemptIds: ["meja_jahit", "kursi_jahit_laras", "kursi_emak", "mesin_jahit", "ember_bocor", "ember_bocor_geser"],
  colliders: COLLIDERS,
  openings: OPENINGS,
};

export const RELASI_KARAKTER_OBJEK: RelasiScene[] = [
  {
    ...base,
    supportedProps: SUPPORTED_MEJA,
    actors: [
      // Hook L1-L4: Hendra ambang gudang grip kunci, Laras sit_chair
      // kain grip, Emak sit_chair mukena grip. Ember awal x=0,05.
      { id: "hendra", shot: "hook_L1-L4", mode: "stand", x: 2.2, z: -0.95, actorY: 0, groundY: 0, scale: 1, held: { kind: "kunci_gembok", grip: "custom2d" }, camera: CAM_WIDE },
      { id: "laras", shot: "hook_L1-L4", mode: "sit_chair", x: -1.0, z: 0.95, actorY: 0, groundY: 0, scale: 1, supportId: "kursi_jahit_laras", mejaId: "meja_jahit", mejaEdgeDistM: 0.425, held: { kind: "kain_daster", grip: "custom2d" }, camera: CAM_WIDE },
      { id: "emak", shot: "hook_L1-L4", mode: "sit_chair", x: 0.9, z: 0.9, actorY: 0, groundY: 0, scale: 1, supportId: "kursi_emak", held: { kind: "mukena", grip: "custom2d" }, camera: CAM_WIDE },
    ],
  },
  {
    ...base,
    supportedProps: SUPPORTED_MEJA,
    actors: [
      // Tengah L5-L11: ember digeser kiri x=-0,30, HP support meja
      // (voice note Nadia), Emak ngaji sit_chair, Laras kain grip.
      { id: "laras", shot: "tengah_L5-L11", mode: "sit_chair", x: -1.0, z: 0.95, actorY: 0, groundY: 0, scale: 1, supportId: "kursi_jahit_laras", mejaId: "meja_jahit", mejaEdgeDistM: 0.425, held: { kind: "kain_daster", grip: "custom2d" }, camera: CAM_LARAS },
      { id: "emak", shot: "tengah_L5-L11", mode: "sit_chair", x: 0.9, z: 0.9, actorY: 0, groundY: 0, scale: 1, supportId: "kursi_emak", held: { kind: "mukena", grip: "custom2d" }, camera: CAM_EMAK },
    ],
  },
  {
    ...base,
    supportedProps: SUPPORTED_GRIP_HP,
    actors: [
      // Akhir L12-L18: HP GRIP Laras jadi lampu titik, kain support
      // meja, Emak sit_chair ngaji menemani, Hendra suara HP saja.
      { id: "laras", shot: "akhir_L12-L18", mode: "sit_chair", x: -1.0, z: 0.95, actorY: 0, groundY: 0, scale: 1, supportId: "kursi_jahit_laras", mejaId: "meja_jahit", mejaEdgeDistM: 0.425, held: { kind: "phone_lampu", grip: "custom2d" }, camera: CAM_LARAS },
      { id: "emak", shot: "akhir_L12-L18", mode: "sit_chair", x: 0.9, z: 0.9, actorY: 0, groundY: 0, scale: 1, supportId: "kursi_emak", held: { kind: "mukena", grip: "custom2d" }, camera: CAM_EMAK },
    ],
  },
];
