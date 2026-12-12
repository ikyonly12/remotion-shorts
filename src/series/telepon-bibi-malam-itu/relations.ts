// relations.ts — Ep4 telepon-bibi-malam-itu, season RUMAH EMAK
// DIJUAL KAKAKKU. Kamar Emak malam, denah core rumahEmakWorld:
// kamar x[0,2..3,4] z[-4,4..-1,6], groundY tunggal 0, muka selatan
// TERBUKA (kamera di selatan, nol dinding menghalangi wajah), pintu
// lubang riil dinding barat, jendela lubang riil dinding utara.
//
// ANGKA KASUR (fokus user, rekonsiliasi tercatat): fondasi
// createKasurEmak topY=0,35 bantal topY=0,47 MENANG atas nominal
// naskah 0,55/0,68 (README naskah §Rekonsiliasi: registry core =
// sumber kebenaran angka final). Emak sleep_lying actorY=0,35 persis
// di permukaan kasur, bawah badan rig actorY+0,017, kepala pusat
// lateral -0,27*0,92=-0,248 dari sumbu aktor (1,45) = x1,20 di atas
// bantal x[0,88..1,42], tinggi kepala 0,35+0,352*0,92=0,674, dasar
// kepala ~0,45 kontak bantal top 0,47. Selimut 3D x>=1,74 (timur
// badan kartu x<=1,735) top 0,42 — nol tembus badan/wajah/tangan.
// Kamera semua di selatan: azimuth ke Emak -73..-107deg, tegak lurus
// sumbu kasur (axisDeg 0) +-25deg, kartu billboard berbaring terbaca.
//
// Laras sit_chair skala 0,92 (kontinu Ep1): pantat rig 0,45*0,92 =
// 0,414 = seatTop kursi samping kasur persis, kaki menapak lantai
// groundY 0, backDist 0,34, armrest lateral 0,36. Sumbu Laras
// (2,05,-2,175) jarak ke tepi kasur selatan (z-2,925) = 0,75 persis
// naskah; jarak aktor Emak-Laras 1,36 m (>=0,80 berbaring).
// HP: grip 2D wrist telinga L1-L10, support meja samping topY 0,60
// L11-L17 (speaker/voice note). Mukena: support meja 0,60 L1-L4,
// grip custom2d pangkuan dua tangan L5-L17. Tangan Emak mencari
// tangan Laras: beat visual macro tangan di atas selimut (S19/S21),
// kontak di permukaan selimut, nol tumpuk badan (jarak aktor 1,36).
// Kardus keempat: 2 stack x2 tepi set (SE + NW), luar acting disc,
// tidak di belakang kursi Laras, luar corridor kamera-wajah.
// Gate qa_relasi_karakter_objek BLOCKING, deklarasi hilang = FAIL.
import type { RelasiScene } from "../../core/relasiKarakterObjek";

export type V3 = [number, number, number];

export const POS = {
  emak_kasur: [1.45, 0.35, -3.4] as V3,
  emak_kepala: [1.2, 0.67, -3.4] as V3,
  laras_kursi: [2.05, 0, -2.175] as V3,
  kasur: [1.8, 0.35, -3.4] as V3,
  meja_samping: [0.55, 0.6, -2.55] as V3,
  hp_meja: [0.38, 0.6, -2.62] as V3,
  mukena_meja: [0.63, 0.6, -2.48] as V3,
  kardus_se: [3.08, 0, -2.0] as V3,
  kardus_nw: [0.52, 0, -4.02] as V3,
  tangan: [1.92, 0.5, -3.05] as V3,
  lampu: [1.8, 2.55, -2.9] as V3,
};

export const RELASI_KARAKTER_OBJEK: RelasiScene[] = [
  {
    slug: "telepon-bibi-malam-itu",
    groundY: 0,
    actingDisc: { x: 1.75, z: -2.7, r: 1.0 },
    discExemptIds: ["kasur_emak", "kursi_laras", "meja_samping", "selimut_emak"],
    colliders: [
      { id: "lantai_kamar", kind: "lantai", topY: 0, min: [0.2, -0.12, -4.4], max: [3.4, 0, -1.6] },
      // Dinding utara slab-cells jendela riil cx2,6 w0,9 sill1,05 h0,95 (z -4,475..-4,325)
      { id: "dinding_utara_kiri", kind: "dinding", min: [0.2, 0, -4.475], max: [2.15, 3, -4.325] },
      { id: "dinding_utara_bawah_jendela", kind: "dinding", min: [2.15, 0, -4.475], max: [3.05, 1.05, -4.325] },
      { id: "dinding_utara_atas_jendela", kind: "dinding", min: [2.15, 2.0, -4.475], max: [3.05, 3, -4.325] },
      { id: "dinding_utara_kanan", kind: "dinding", min: [3.05, 0, -4.475], max: [3.4, 3, -4.325] },
      // Dinding barat slab-cells pintu riil z[-2,5..-1,6] h2,05 (x 0,05..0,2)
      { id: "dinding_barat_utara", kind: "dinding", min: [0.05, 0, -4.4], max: [0.2, 3, -2.5] },
      { id: "dinding_barat_atas_pintu", kind: "dinding", min: [0.05, 2.05, -2.5], max: [0.2, 3, -1.6] },
      // Dinding timur padat (tanpa lubang, tidak dilewati siapa pun)
      { id: "dinding_timur", kind: "dinding", min: [3.4, 0, -4.4], max: [3.55, 3, -1.6] },
      // Kasur fondasi createKasurEmak(1,8,-3,4): top 0,35 bantal 0,47 sumbu x
      {
        id: "kasur_emak", kind: "kasur", topY: 0.35, pillowTopY: 0.47, axisDeg: 0,
        min: [0.8, 0, -3.875], max: [2.8, 0.35, -2.925],
      },
      // Selimut 3D timur badan kartu, top 0,42 di atas matras
      { id: "selimut_emak", kind: "prop", topY: 0.42, min: [1.74, 0.35, -3.8], max: [2.74, 0.42, -3.0] },
      // Kursi Laras sit_chair seat 0,414=0,45*0,92, backDist 0,34, armrest 0,36
      {
        id: "kursi_laras", kind: "kursi", topY: 0.414, backDistM: 0.34, armrestLateralM: 0.36,
        min: [1.69, 0, -2.565], max: [2.41, 0.9, -2.015],
      },
      // Meja samping kasur topY 0,60 naskah
      { id: "meja_samping", kind: "meja", topY: 0.6, min: [0.3, 0, -2.75], max: [0.8, 0.6, -2.35] },
      // Lemari timur laut, luar disc + corridor
      { id: "lemari_emak", kind: "lemari", topY: 1.8, min: [2.925, 0, -3.95], max: [3.375, 1.8, -3.25] },
      // Kardus keempat: stack SE 2 + stack NW 2, tepi set
      { id: "kardus_se_1", kind: "kardus", topY: 0.45, min: [2.805, 0, -2.275], max: [3.355, 0.45, -1.725] },
      { id: "kardus_se_2", kind: "kardus", topY: 0.9, min: [2.805, 0.45, -2.275], max: [3.355, 0.9, -1.725] },
      { id: "kardus_nw_1", kind: "kardus", topY: 0.45, min: [0.245, 0, -4.295], max: [0.795, 0.45, -3.745] },
      { id: "kardus_nw_2", kind: "kardus", topY: 0.9, min: [0.245, 0.45, -4.295], max: [0.795, 0.9, -3.745] },
      // Tongkat Emak bersandar dinding utara dekat kepala kasur
      { id: "tongkat_emak", kind: "prop", min: [0.82, 0, -4.32], max: [0.88, 0.95, -4.05] },
    ],
    openings: [
      { id: "pintu_kamar", kind: "pintu", min: [0.05, 0, -2.5], max: [0.2, 2.05, -1.6] },
      { id: "jendela_kamar", kind: "jendela", min: [2.15, 1.05, -4.475], max: [3.05, 2.0, -4.325] },
    ],
    actors: [
      // Fase telepon L1-L10: HP grip telinga Laras, mukena meja->pangkuan
      { id: "emak", shot: "telepon", mode: "sleep_lying", x: 1.45, z: -3.4, actorY: 0.35, groundY: 0, scale: 0.92, supportId: "kasur_emak", camera: { x: 1.75, z: -0.4 } },
      { id: "laras", shot: "telepon", mode: "sit_chair", x: 2.05, z: -2.175, actorY: 0, groundY: 0, scale: 0.92, supportId: "kursi_laras", held: { kind: "phone", grip: "wrist2d" }, camera: { x: 2.05, z: 0.1 } },
      // Fase mukena L5-L13: mukena grip pangkuan dua tangan, HP meja
      { id: "emak", shot: "mukena", mode: "sleep_lying", x: 1.45, z: -3.4, actorY: 0.35, groundY: 0, scale: 0.92, supportId: "kasur_emak", camera: { x: 1.2, z: -1.2 } },
      { id: "laras", shot: "mukena", mode: "sit_chair", x: 2.05, z: -2.175, actorY: 0, groundY: 0, scale: 0.92, supportId: "kursi_laras", held: { kind: "mukena", grip: "custom2d" }, camera: { x: 1.35, z: -0.2 } },
      // Fase tangan L14-L17: tangan Emak genggam pergelangan Laras di
      // atas selimut, HP support meja layar gelap, jarak aktor tetap
      { id: "emak", shot: "tangan", mode: "sleep_lying", x: 1.45, z: -3.4, actorY: 0.35, groundY: 0, scale: 0.92, supportId: "kasur_emak", camera: { x: 1.9, z: -1.1 } },
      { id: "laras", shot: "tangan", mode: "sit_chair", x: 2.05, z: -2.175, actorY: 0, groundY: 0, scale: 0.92, supportId: "kursi_laras", held: { kind: "mukena", grip: "custom2d" }, camera: { x: 2.6, z: -0.3 } },
    ],
    supportedProps: [
      { id: "hp_meja", kind: "phone", x: 0.38, z: -2.62, bottomY: 0.6, supportId: "meja_samping", halfW: 0.04, halfD: 0.08 },
      { id: "mukena_meja", kind: "mukena", x: 0.63, z: -2.48, bottomY: 0.6, supportId: "meja_samping", halfW: 0.15, halfD: 0.11 },
      { id: "gelas_obat", kind: "gelas", x: 0.68, z: -2.66, bottomY: 0.6, supportId: "meja_samping", halfW: 0.04, halfD: 0.04 },
    ],
  },
];
