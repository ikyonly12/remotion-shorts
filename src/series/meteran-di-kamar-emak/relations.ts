// Kontrak relasi karakter-objek Ep2 "meteran-di-kamar-emak" — naskah
// final ep02.md (159 kata, 18 line) dipakai persis. Denah + rig dari
// core bersama: src/core/rumahEmakWorld.ts (dapur x[-4.2,-1.8]
// z[-4.4,-1.6], kamar Emak di timur partisi x=-1.8, groundY tunggal 0)
// + src/core/relasiKarakterObjek.ts (sit_chair pantat 0.45, kaki
// menapak lantai; held prop HANYA 2D welded wrist, grip3d FAIL).
// seatY naskah 0.45 = nominal; angka final di sini ikut rig riil:
// kursi seatTop 0.45, actorY = groundY 0, backDist 0.34.
// Deklarasi RELASI_KARAKTER_OBJEK divalidasi gate
// scripts/qa_relasi_karakter_objek.mjs SEBELUM voice/render.
import type {
  ColliderBox, OpeningDecl, RelasiScene, SupportedProp,
} from "../../core/relasiKarakterObjek";

export type V3 = [number, number, number];

export const POS = {
  // Scene dapur pagi (L1-L9)
  laras_kompor: [-3.3, 0, -3.32] as V3,
  emak_kursi_dapur: [-2.5, 0, -2.7] as V3,
  makelar_ukur: [-3.25, 0, -2.15] as V3,
  hendra_ambang: [-2.2, 0, -1.25] as V3,
  bu_wati_pintu: [-3.6, 0, -1.25] as V3,
  // Scene ambang kamar Emak (L10-L17): Laras halangi lubang pintu
  // riil partisi x=-1.8 (z[-3.4,-2.5]), makelar berhenti 0.95 m,
  // Emak duduk di dalam kamar terlihat lewat lubang (dissolve masuk).
  laras_pintu: [-2.2, 0, -2.95] as V3,
  makelar_pintu: [-3.15, 0, -2.95] as V3,
  hendra_pintu: [-3.3, 0, -1.7] as V3,
  emak_kursi_kamar: [-1.05, 0, -2.95] as V3,
} as const;

// Grip/support terkunci naskah (held = custom2d welded wrist):
export const GRIP = {
  laras_sendok_y: 0.98, // sendok bubur tangan kanan, panci di kompor
  emak_sendok_y: 0.8, // sendok mangkuk bubur di meja kecil topY 0.72
  makelar_meteran_y: 1.0, // case meteran tanah dua tangan
  meteran_ujung_lantai: [-2.85, 0.02, -2.45] as V3, // support lantai, tidak lintasi kaki/wajah
  makelar_meteran_turun_y: 0.85, // di ambang kamar
  emak_meteran_jahit_y: 0.75, // ukur balik: gag visual, tangan-pinggang makelar >=0.35, nol kontak tembus
} as const;

export const COLLIDERS: ColliderBox[] = [
  { id: "lantai_dapur", kind: "lantai", topY: 0, min: [-4.2, -0.05, -4.4], max: [0.2, 0, 1.4] },
  // Dinding belakang dapur z=-4.4, jendela riil cx-3.7 w1.0 sill1.1 h1.0
  { id: "dinding_belakang_timur", kind: "dinding", min: [-3.2, 0, -4.475], max: [-1.8, 3.0, -4.325] },
  { id: "dinding_belakang_bawah_jendela", kind: "dinding", min: [-4.2, 0, -4.475], max: [-3.2, 1.1, -4.325] },
  { id: "dinding_belakang_atas_jendela", kind: "dinding", min: [-4.2, 2.1, -4.475], max: [-3.2, 3.0, -4.325] },
  { id: "dinding_barat_dapur", kind: "dinding", min: [-4.275, 0, -4.325], max: [-4.125, 3.0, -1.6] },
  // Partisi kamar Emak x=-1.8, lubang pintu riil z[-3.4,-2.5] h2.05
  { id: "partisi_kamar_utara", kind: "dinding", min: [-1.875, 0, -4.325], max: [-1.725, 3.0, -3.4] },
  { id: "partisi_kamar_selatan", kind: "dinding", min: [-1.875, 0, -2.5], max: [-1.725, 3.0, -1.6] },
  { id: "lintel_pintu_kamar", kind: "dinding", min: [-1.875, 2.05, -3.4], max: [-1.725, 3.0, -2.5] },
  // Furnitur (topY = support riil naskah: counter 0.85, meja kecil 0.72)
  { id: "counter_dapur", kind: "meja", topY: 0.85, min: [-4.05, 0, -4.32], max: [-2.55, 0.85, -3.72] },
  { id: "kompor", kind: "prop", topY: 0.91, min: [-3.57, 0.85, -4.29], max: [-3.03, 0.91, -3.75] },
  { id: "meja_kecil_emak", kind: "meja", topY: 0.72, min: [-2.925, 0, -2.275], max: [-2.075, 0.72, -1.725] },
  { id: "meja_permak", kind: "meja", topY: 0.72, min: [-4.125, 0, -3.1], max: [-3.575, 0.72, -2.1] },
  {
    id: "kursi_dapur_emak", kind: "kursi", topY: 0.45, backDistM: 0.34, armrestLateralM: 0.36,
    min: [-2.86, 0, -3.09], max: [-2.14, 0.95, -2.54],
  },
  {
    id: "kursi_kamar_emak", kind: "kursi", topY: 0.45, backDistM: 0.34, armrestLateralM: 0.36,
    min: [-1.39, 0, -3.31], max: [-0.84, 0.95, -2.59],
  },
  // Kardus kedua tepi set timur (di luar acting disc + koridor pintu)
  { id: "kardus_kedua", kind: "kardus", topY: 0.45, min: [-1.725, 0, -2.125], max: [-1.175, 0.45, -1.575] },
];

export const OPENINGS: OpeningDecl[] = [
  { id: "pintu_kamar_emak", kind: "pintu", min: [-1.875, 0, -3.4], max: [-1.725, 2.05, -2.5] },
  { id: "jendela_dapur", kind: "jendela", min: [-4.2, 1.1, -4.475], max: [-3.2, 2.1, -4.325] },
];

export const SUPPORTED_PROPS: SupportedProp[] = [
  { id: "kompor_di_counter", kind: "kompor", x: -3.3, z: -4.02, bottomY: 0.85, supportId: "counter_dapur", halfW: 0.27, halfD: 0.27 },
  { id: "panci_bubur", kind: "panci", x: -3.3, z: -4.02, bottomY: 0.91, supportId: "kompor", halfW: 0.16, halfD: 0.16 },
  { id: "mangkuk_bubur", kind: "mangkuk", x: -2.5, z: -2.205, bottomY: 0.72, supportId: "meja_kecil_emak", halfW: 0.07, halfD: 0.07 },
  { id: "daster_permak", kind: "daster", x: -3.85, z: -2.45, bottomY: 0.72, supportId: "meja_permak", halfW: 0.18, halfD: 0.25 },
  { id: "mesin_jahit", kind: "mesin_jahit", x: -3.85, z: -2.95, bottomY: 0.72, supportId: "meja_permak", halfW: 0.21, halfD: 0.1 },
  { id: "tongkat_emak", kind: "tongkat", x: -2.02, z: -2.35, bottomY: 0, supportId: "lantai_dapur", halfW: 0.03, halfD: 0.03 },
];

const DISC_EXEMPT = ["counter_dapur", "kompor", "meja_kecil_emak", "meja_permak", "kursi_dapur_emak", "kursi_kamar_emak"];

export const RELASI_KARAKTER_OBJEK: RelasiScene[] = [
  {
    slug: "meteran-di-kamar-emak",
    groundY: 0,
    actingDisc: { x: -3.0, z: -2.85, r: 1.0 },
    colliders: COLLIDERS,
    openings: OPENINGS,
    supportedProps: SUPPORTED_PROPS,
    discExemptIds: DISC_EXEMPT,
    actors: [
      {
        id: "laras", shot: "dapur_L1-L9", mode: "stand",
        x: POS.laras_kompor[0], z: POS.laras_kompor[2], actorY: 0, groundY: 0,
        mejaId: "counter_dapur", mejaEdgeDistM: 0.4,
        held: { kind: "sendok_bubur", grip: "custom2d" },
        camera: { x: -2.6, z: 0.6 },
      },
      {
        id: "emak", shot: "dapur_L1-L9", mode: "sit_chair",
        x: POS.emak_kursi_dapur[0], z: POS.emak_kursi_dapur[2], actorY: 0, groundY: 0,
        supportId: "kursi_dapur_emak", mejaId: "meja_kecil_emak", mejaEdgeDistM: 0.425,
        held: { kind: "sendok", grip: "custom2d" },
        camera: { x: -2.6, z: 0.6 },
      },
      {
        id: "makelar", shot: "dapur_L1-L9", mode: "stand",
        x: POS.makelar_ukur[0], z: POS.makelar_ukur[2], actorY: 0, groundY: 0,
        held: { kind: "meteran_tanah", grip: "custom2d" },
        camera: { x: -2.6, z: 0.6 },
      },
      {
        id: "hendra", shot: "dapur_L1-L9", mode: "stand",
        x: POS.hendra_ambang[0], z: POS.hendra_ambang[2], actorY: 0, groundY: 0,
        camera: { x: -2.6, z: 0.6 },
      },
      {
        id: "bu_wati", shot: "dapur_L1-L9", mode: "stand",
        x: POS.bu_wati_pintu[0], z: POS.bu_wati_pintu[2], actorY: 0, groundY: 0,
        camera: { x: -2.6, z: 0.6 },
      },
    ],
  },
  {
    slug: "meteran-di-kamar-emak",
    groundY: 0,
    actingDisc: { x: -2.45, z: -2.95, r: 1.0 },
    colliders: COLLIDERS,
    openings: OPENINGS,
    supportedProps: SUPPORTED_PROPS,
    discExemptIds: DISC_EXEMPT,
    actors: [
      {
        id: "laras", shot: "pintu_L10-L17", mode: "stand",
        x: POS.laras_pintu[0], z: POS.laras_pintu[2], actorY: 0, groundY: 0,
        camera: { x: -3.4, z: -0.9 },
      },
      {
        id: "makelar", shot: "pintu_L10-L17", mode: "stand",
        x: POS.makelar_pintu[0], z: POS.makelar_pintu[2], actorY: 0, groundY: 0,
        held: { kind: "meteran_tanah", grip: "custom2d" },
        camera: { x: -3.4, z: -0.9 },
      },
      {
        id: "hendra", shot: "pintu_L10-L17", mode: "stand",
        x: POS.hendra_pintu[0], z: POS.hendra_pintu[2], actorY: 0, groundY: 0,
        camera: { x: -3.4, z: -0.9 },
      },
      {
        id: "emak", shot: "pintu_L10-L17", mode: "sit_chair",
        x: POS.emak_kursi_kamar[0], z: POS.emak_kursi_kamar[2], actorY: 0, groundY: 0,
        supportId: "kursi_kamar_emak",
        held: { kind: "meteran_jahit", grip: "custom2d" },
        camera: { x: -3.4, z: -0.9 },
      },
    ],
  },
];
