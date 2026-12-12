// relations.ts — Ep1 kardus-pertama-di-teras, season RUMAH EMAK DIJUAL
// KAKAKKU. Denah core rumahEmakWorld (groundY tunggal 0, teras rata,
// dinding z=1,4 pintu x=-0,9 w0,90 jendela x=1,3, tiang x=+-3,1 z=3,0).
// Emak sit_chair skala 1,0: pantat rig 0,45 = seatTop kursi 0,45 persis,
// kaki menapak lantai (bukan dingklik — sit_chair core 6924718 lebih
// bersih; usulan dingklik skeleton diganti, dicatat sync). Mukena
// HeldProp custom2d pangkuan, nampan Laras two_hand_hold grip wrist,
// lakban Hendra HeldProp wrist, kardus support lantai depan Emak
// 0,85 m dari sumbu Emak, luar corridor wajah. Gate:
// qa_relasi_karakter_objek BLOCKING, deklarasi hilang = FAIL.
import type { RelasiScene } from "../../core/relasiKarakterObjek";

export type V3 = [number, number, number];

export const POS = {
  emak: [0.55, 0, 1.95] as V3,
  laras_pintu: [-0.9, 0, 1.85] as V3,
  laras_samping: [-0.35, 0, 2.0] as V3,
  hendra_hook: [-0.1, 0, 2.9] as V3,
  hendra_tepi: [1.7, 0, 2.75] as V3,
  kardus: [0.55, 0.225, 2.8] as V3,
  meja: [-1.3, 0, 2.75] as V3,
  tongkat: [1.05, 0, 1.64] as V3,
};

export const RELASI_KARAKTER_OBJEK: RelasiScene[] = [
  {
    slug: "kardus-pertama-di-teras",
    groundY: 0,
    actingDisc: { x: 0, z: 2.2, r: 1.0 },
    discExemptIds: ["kursi_emak", "kardus_pertama", "meja_teras_kecil"],
    colliders: [
      { id: "lantai_teras", kind: "lantai", min: [-3.4, -0.12, 1.4], max: [3.4, 0, 3.2], topY: 0 },
      { id: "halaman", kind: "lantai", min: [-6, -0.12, 3.2], max: [6, 0, 9], topY: 0 },
      // Dinding depan slab-cells lubang riil pintu+jendela (z 1,325..1,475)
      { id: "dinding_depan_kiri_pintu", kind: "dinding", min: [-3.4, 0, 1.325], max: [-1.35, 3, 1.475] },
      { id: "dinding_depan_atas_pintu", kind: "dinding", min: [-1.35, 2.1, 1.325], max: [-0.45, 3, 1.475] },
      { id: "dinding_depan_tengah", kind: "dinding", min: [-0.45, 0, 1.325], max: [0.7, 3, 1.475] },
      { id: "dinding_depan_bawah_jendela", kind: "dinding", min: [0.7, 0, 1.325], max: [1.9, 0.9, 1.475] },
      { id: "dinding_depan_atas_jendela", kind: "dinding", min: [0.7, 2.1, 1.325], max: [1.9, 3, 1.475] },
      { id: "dinding_depan_kanan", kind: "dinding", min: [1.9, 0, 1.325], max: [3.4, 3, 1.475] },
      // Kursi Emak createKursiTeras(0.55,1.95): seat 0,45 backDist 0,34 armrest 0,36
      { id: "kursi_emak", kind: "kursi", topY: 0.45, backDistM: 0.34, armrestLateralM: 0.36, min: [0.19, 0, 1.56], max: [0.91, 0.95, 2.11] },
      { id: "kardus_pertama", kind: "kardus", topY: 0.45, min: [0.275, 0, 2.525], max: [0.825, 0.45, 3.075] },
      { id: "meja_teras_kecil", kind: "meja", topY: 0.58, min: [-1.6, 0, 2.525], max: [-1.0, 0.58, 2.975] },
      { id: "tiang_teras_kiri", kind: "tiang", min: [-3.17, 0, 2.93], max: [-3.03, 2.6, 3.07] },
      { id: "tiang_teras_kanan", kind: "tiang", min: [3.03, 0, 2.93], max: [3.17, 2.6, 3.07] },
      // Tongkat bersandar dinding sisi kanan kursi, dasar lantai atas di dinding
      { id: "tongkat_emak", kind: "prop", min: [1.02, 0, 1.5], max: [1.08, 0.95, 1.78] },
    ],
    openings: [
      { id: "pintu_depan", kind: "pintu", min: [-1.35, 0, 1.325], max: [-0.45, 2.1, 1.475] },
      { id: "jendela_depan", kind: "jendela", min: [0.7, 0.9, 1.325], max: [1.9, 2.1, 1.475] },
    ],
    actors: [
      // Fase hook L1-L3: Emak duduk, Laras ambang pintu, Hendra depan kardus
      { id: "emak", shot: "hook", mode: "sit_chair", x: 0.55, z: 1.95, actorY: 0, groundY: 0, scale: 1, supportId: "kursi_emak", held: { kind: "mukena", grip: "custom2d" }, camera: { x: 0, z: 6.4 } },
      { id: "laras", shot: "hook", mode: "stand", x: -0.9, z: 1.85, actorY: 0, groundY: 0, scale: 0.92, held: { kind: "nampan_obat", grip: "custom2d" }, camera: { x: -0.9, z: 5.2 } },
      { id: "hendra", shot: "hook", mode: "stand", x: -0.1, z: 2.9, actorY: 0, groundY: 0, scale: 1, held: { kind: "lakban", grip: "custom2d" }, camera: { x: 0, z: 6.4 } },
      // Fase tengah L4-L10: Laras samping kursi 0,90 m dari Emak
      { id: "emak", shot: "tengah", mode: "sit_chair", x: 0.55, z: 1.95, actorY: 0, groundY: 0, scale: 1, supportId: "kursi_emak", held: { kind: "mukena", grip: "custom2d" }, camera: { x: 0.55, z: 5.4 } },
      { id: "laras", shot: "tengah", mode: "stand", x: -0.35, z: 2.0, actorY: 0, groundY: 0, scale: 0.92, held: { kind: "nampan_obat", grip: "custom2d" }, camera: { x: -0.35, z: 5.2 } },
      { id: "hendra", shot: "tengah", mode: "stand", x: -0.1, z: 2.9, actorY: 0, groundY: 0, scale: 1, held: { kind: "lakban", grip: "custom2d" }, camera: { x: -0.1, z: 6.2 } },
      // Fase akhir L11-L18: Hendra tepi teras, nampan di meja topY 0,58
      { id: "emak", shot: "akhir", mode: "sit_chair", x: 0.55, z: 1.95, actorY: 0, groundY: 0, scale: 1, supportId: "kursi_emak", held: { kind: "mukena", grip: "custom2d" }, camera: { x: 0.55, z: 5.4 } },
      { id: "laras", shot: "akhir", mode: "stand", x: -0.35, z: 2.0, actorY: 0, groundY: 0, scale: 0.92, camera: { x: -0.35, z: 5.2 } },
      { id: "hendra", shot: "akhir", mode: "stand", x: 1.7, z: 2.75, actorY: 0, groundY: 0, scale: 1, camera: { x: 1.7, z: 6.0 } },
    ],
    supportedProps: [
      { id: "nampan_obat_meja", kind: "nampan", x: -1.3, z: 2.75, bottomY: 0.58, supportId: "meja_teras_kecil", halfW: 0.16, halfD: 0.11 },
    ],
  },
];
