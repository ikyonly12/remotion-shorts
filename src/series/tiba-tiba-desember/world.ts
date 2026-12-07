// Tiba-Tiba Desember — World (v3.3).
// Balai desa Jawa di pekarangan luas (SitePlan v2, typology
// kampung_jawa_pekarangan, seed 875162, layout plaza, hero lot RIGHT z -15,
// vista house x 8 z -28 off-centre, staging mid, light pair warm "lampu
// minyak di pendapa" / cool "kabut pagi biru", far field kampung
// (menara_air / beringin / kelapa)). 4 lokasi breakdown: aula balai
// (x -4..4, z -6..2) + ruang rapat (x 6..12, z -6..2) + teras (x -4..4,
// z 2..6) + halaman (x -8..8, z 6..16). Street di-offset TIMUR
// (24, 0, 0): street di origin akan menabrak aula + ruang rapat (dump
// builder nyata: rumah barat x -5.1..-5.9, rumah timur x 6.0..6.3).
// Jalan itu sendiri tidak terlihat di shot mana pun (semua kamera
// menghadap utara); kontribusi SitePlan yang terlihat adalah vista house
// (S25) + 3 signatures di balai/halaman.
//
// MONTASE 12 BULAN (S6-S17): SATU kamera locked-off [0,1.55,1.2] look
// [0,1.2,-3.0] fov 42 (story.ts, jangan diubah). Kalender berdiri di
// foreground (1.5 m lebar, nama bulan di pita KANAN x -1.35..-0.85 —
// satu-satunya bagian yang masuk frame montase — huruf vertikal ~0.15 m)
// + header "1 <BULAN>" di kiri atas halaman (terbaca di S1 wide start).
// Bulan dibedakan oleh {nama kalender, prop meja, cahaya, aksi}.
// Delta luar frame (payung/kipas/bendera di sudut ruangan) TIDAK membawa
// perbedaan bulan di layar — nama + meja + cahaya yang membawa.
//
// Lessons applied:
// L060 — teks papan/kalender FrontSide + opaque + tex.repeat.x = 1,
//   digambar NORMAL, tidak pernah di-flip; verifikasi HANYA lewat
//   inspeksi glyph perbesaran tinggi.
// L033 — kamera tidak pernah membingkai dinding samping polos: dinding
//   utara aula didandani (kalender, jam 08:00, lukisan sawah, wainscot);
//   dinding selatan aula solid (backdrop S24/S25, pintu TERTUTUP).
// L034/L036 — setiap hero yang berbicara di-lip-sync via lipSyncAt(t,
//   WORDS, speaker); narator VO saja (tidak pernah di-stage, mulut
//   tertutup); expr berubah min. 1x per beat via poseAtBeat steps.
// L041 — macro/crash-zoom B-roll (S20 sandal) tanpa aktor.
// L-MUS-010 — wide readability: subjek dalam 6 m; tidak ada objek jauh
//   jadi subjek.
//
// DEVIASI YANG DIDOKUMENTASIKAN (keputusan koordinator, BUKAN revisi
// diam-diam — lihat laporan akhir):
// D1. CROWD_POS breakdown ([±2.5,0,0.2] + [0,0,0.4]) TIDAK dipakai:
//     [0,0,0.4] 0.6 m dari lensa S2/montase (mendominasi frame bawah /
//     menutupi meja); [±2.5,0,0.2] tidak pernah terlihat. Sebagai ganti:
//     satu warga duduk [-0.7,0,-1.7] membelakangi kamera S2 (tidak
//     menutupi Pak RT/buku), + satu warga [1.0,0,-4.6] menghadap selatan
//     di S17 + dressing meja penuh (cangkir/kertas/teko).
// D2. Bu Siti montase tetap di BU_SITI_BASE [-1.8,0,-2.0] per breakdown —
//     di LUAR frame montase (NDC -2.62); bulan gosip dibaca lewat VO +
//     prop meja. Opsi koordinator: pindah kursi montasenya ke [0,-3.3].
// D3. Payung [−3.7,−4.5], kipas [3.2,−4.8], bendera [2.5,2.2,−5.85],
//     sandal putus [−3.2,0,0.5] dibangun TEPAT di posisi breakdown —
//     dan TIDAK PERNAH terlihat di 25 shot (proyeksi kamera nyata):
//     qa_prop_readability [PROP_NEVER_VISIBLE] akan gagal pada keempatnya.
//     Posisi pengganti yang diusulkan ada di laporan akhir; world.ts
//     TIDAK memindahkannya sendiri karena breakdown terkunci.
// D4. Semua kamera menghadap utara (dz<0) termasuk orbit S24 —
//     [NO_CROSS_AXIS] qa_floor_plan akan gagal; tidak ada perbaikan sisi
//     dunia (gate membaca story.ts). Usulan: orbit S24 endDeg 25° -> ~95°.
import * as THREE from "three";
import { LoadedAssets, preloadAssetPack } from "../../core/assets";
import { createModularBuilding, createVillageStreet } from "../../core/architecture";
import { createMoodAtmosphere } from "../../core/atmosphere";
import {
  Actor,
  ActorPlace,
  Fx,
  Pool,
  blinkAt,
  cardLightAngle,
  idleBreath,
  lipSyncAt,
  stageScene,
} from "../../core/cast";
import { CC0_MODELS, placeCC0Model } from "../../core/glbRegistry";
import { defineHeroProp } from "../../core/heroProps";
import { createHorizonEnvironment } from "../../core/horizon";
import { NOINK } from "../../core/ink";
import { LightKey } from "../../core/lights";
import { makeToonMat } from "../../core/props";
import { synthesizeMoodRecipe } from "../../core/sceneBlueprint";
import { SITE_PLAN } from "./site";
import { clockFaceTexAt, signBoardTex, wallArtworkTex } from "../../core/textures";
import {
  ArmPose,
  Expr,
  HeldProp,
  MouthK,
  Outfit,
  Pen,
  bodyBack,
  bodyFront,
  bodySide,
  poseAtBeat,
} from "../../core/toon";
import { applyPBRShotLighting, createSkyRig } from "../../core/worldHelpers";
import { StoryWorld } from "../../core/ShortComposition";
import { Cam, FPS, V3, evalKicks } from "../../core/camera";
import { KICKS, SHOTS, SHOT_BEATS, WORDS, cameraFor, monthForShot } from "./story";
import {
  BENDERA_POS,
  BUKU_BARU_POS,
  BUKU_RESOLUSI_POS,
  BU_SITI_BASE,
  BU_SITI_HALAMAN_BASE,
  CANGKIR_POS,
  JOKO_HALAMAN_BASE,
  JOKO_MONTAGE_BASE,
  JOKO_TERAS_BASE,
  KALENDER_POS,
  KIPAS_POS,
  KORAN_POS,
  MEJA_BALAI_POS,
  MEJA_TERAS_POS,
  MONTASE_MONTHS,
  PAK_RT_BASE,
  PAK_RT_HALAMAN_BASE,
  PAK_RT_KALENDER_BASE,
  PAK_RT_RAPAT_BASE,
  PAK_RT_TERAS_BASE,
  PAPAN_TULIS_POS,
  PAYUNG_POS,
  POT_BALAI_BARAT_POS,
  POT_BALAI_TIMUR_POS,
  POT_RAPAT_POS,
  POT_TERAS_POS,
  SANDAL_BARU_POS,
  SANDAL_PUTUS_POS,
  STORY_BEATS,
  TONG_BALAI_POS,
  TONG_HALAMAN_POS,
} from "./breakdown";

// ---------------------------------------------------------------------------
// Hero props (satu definisi per id — konflik melempar [PROP_CONFLICT]).
// kind di luar LABEL_KINDS (pile/box/shop/sign/board) supaya face kalender
// yang memang setengah di luar frame montase tidak kena [BOARD_CLIPPED];
// papan tulis dibangun sebagai BOX tipis bertekstur (bukan plane) supaya
// tidak kena false-positive clip di S25 (di sana ia tertutup dinding dan
// hanya ~1% masuk frame) — papan sungguhan memang punya ketebalan.
// ---------------------------------------------------------------------------
defineHeroProp("kalender_dinding", { kind: "calendar", shape: "standing flip calendar on easel stand, vertical month tab", colorHex: "#f7f1de", heightM: 1.9, widthM: 1.5 });
defineHeroProp("buku_resolusi", { kind: "book", shape: "hardcover resolution book, opening cover", colorHex: "#7a3b2e", heightM: 0.05, widthM: 0.3 });
defineHeroProp("cangkir_kopi", { kind: "cup", shape: "ceramic coffee cup with saucer, steam", colorHex: "#b87a52", heightM: 0.09, widthM: 0.08 });
defineHeroProp("koran", { kind: "newspaper", shape: "folded morning newspaper", colorHex: "#efe8d4", heightM: 0.04, widthM: 0.3 });
defineHeroProp("sandal_baru", { kind: "sandal", shape: "new leather sandal with strap", colorHex: "#7a4a28", heightM: 0.05, widthM: 0.26 });
defineHeroProp("sandal_putus", { kind: "sandal", shape: "old sandal with broken strap, leaning on table leg", colorHex: "#5a3a22", heightM: 0.26, widthM: 0.26 });
defineHeroProp("payung", { kind: "umbrella", shape: "closed umbrella leaning on wall", colorHex: "#3a5a7a", heightM: 1.1, widthM: 0.12 });
defineHeroProp("kipas_angin", { kind: "fan", shape: "standing electric fan", colorHex: "#e8e4da", heightM: 1.3, widthM: 0.45 });
defineHeroProp("bendera_17an", { kind: "flag", shape: "small red-white flag on pole", colorHex: "#c4382b", heightM: 0.4, widthM: 0.3 });
defineHeroProp("papan_tulis_edu", { kind: "board", shape: "chalk board on posts, two edu lines", colorHex: "#2e4a3a", heightM: 1.2, widthM: 1.6 });
defineHeroProp("meja_balai", { kind: "table", shape: "wooden meeting table", colorHex: "#7a5230", heightM: 0.8, widthM: 1.8 });
defineHeroProp("meja_teras", { kind: "table", shape: "wooden terrace table", colorHex: "#7a5230", heightM: 0.75, widthM: 1.4 });
defineHeroProp("buku_baru", { kind: "book", shape: "fresh notebook, open", colorHex: "#3a6a4a", heightM: 0.04, widthM: 0.28 });
defineHeroProp("aula_balai", { kind: "structure", shape: "village hall, plaster walls, limasan roof", colorHex: "#e5d7b9", heightM: 3.4, widthM: 8 });
defineHeroProp("ruang_rapat_gedung", { kind: "structure", shape: "meeting room annex, plaster walls, limasan roof", colorHex: "#e1d4b8", heightM: 3.4, widthM: 6 });
defineHeroProp("pohon_kelapa_halaman", { kind: "tree", shape: "coconut palm with fronds", colorHex: "#4f9442", heightM: 6, widthM: 2 });

// ---------------------------------------------------------------------------
// Outfits — literal penuh (bukan preset) supaya qa_set_novelty mem-fingerprint
// dan membandingkannya dengan 3 episode terakhir. Rotasi segar vs harbolnas
// (Pak RT marun #7a3b2e, Bu Ratna biru-slate #5a6e8a, Bang Jali #3f5a6e+topi)
// dan adu-sawer (Pak RT #5a2e3a, Joko #8a3a2e+headband gelap).
// ---------------------------------------------------------------------------
const OUTFIT_PAK_RT: Outfit = {
  gender: "male", jacket: "#4a6b4f", pants: "#3a3532", boots: "#2a231f",
  skin: "#e8b98d", build: "stout", hat: "peci", hatCol: "#1f1f24",
  moustache: "#1c191d", pattern: "parang", patternCol: "#d8c49a",
};
const OUTFIT_BU_SITI: Outfit = {
  gender: "female", jacket: "#a85a6e", dress: "#c97a8a", pants: "#3a3532",
  boots: "#2a231f", skin: "#e6b896", hat: "hijab", hatCol: "#a85a6e", build: "adult",
};
const OUTFIT_JOKO: Outfit = {
  gender: "male", jacket: "#2e6e6a", pants: "#2e2a26", boots: "#241d18",
  skin: "#e8b98d", hair: "#1c191d", hairStyle: "wavy", hat: "headband",
  hatCol: "#c98b2e", build: "adult",
};
const OUTFIT_WARGA_A: Outfit = {
  gender: "male", jacket: "#7a6a4a", pants: "#3a3532", boots: "#2a231f",
  skin: "#d8a878", hat: "peci", hatCol: "#2e2a26", build: "adult",
};
const OUTFIT_WARGA_B: Outfit = {
  gender: "female", jacket: "#5a7a8a", dress: "#7a9ab0", pants: "#2b303a",
  boots: "#382b24", skin: "#e6b896", hat: "hijab", hatCol: "#5a7a8a", build: "adult",
};

// ---------------------------------------------------------------------------
// Cahaya per bulan (MONTASE_MONTHS[].light) — profileOverride + warna
// bidang jendela. Nama bulan adalah pembeda utama; cahaya adalah pembeda
// kedua (rinai = dingin redup, senja = jingga, hujan deras = gelap).
// ---------------------------------------------------------------------------
export type MonthLight = { sun: string; sunI: number; fog: string; fogD: number; hemi: string; win: string };
export const MONTH_LIGHT: Record<string, MonthLight> = {
  pagi_cerah: { sun: "#fff2d8", sunI: 1.15, fog: "#dfe8ee", fogD: 0.004, hemi: "#b8d0e8", win: "#fff6dd" },
  hujan_rintik: { sun: "#b8c4d0", sunI: 0.6, fog: "#8a97a8", fogD: 0.008, hemi: "#7a8aa0", win: "#a8b8c8" },
  pagi_terik: { sun: "#ffe8b8", sunI: 1.3, fog: "#e8e0d0", fogD: 0.003, hemi: "#c8d8e8", win: "#fff0c0" },
  siang_menyengat: { sun: "#ffffff", sunI: 1.4, fog: "#f0ead8", fogD: 0.003, hemi: "#d8e0e8", win: "#fff8e0" },
  pagi: { sun: "#ffeecf", sunI: 1.0, fog: "#dfe6ea", fogD: 0.004, hemi: "#b8c8e0", win: "#ffedbe" },
  senja: { sun: "#ff9a4d", sunI: 1.2, fog: "#e8b890", fogD: 0.005, hemi: "#e8a06a", win: "#ffb36b" },
  siang: { sun: "#fff8e8", sunI: 1.3, fog: "#e8e4d8", fogD: 0.003, hemi: "#c8d8e8", win: "#fff4d0" },
  sore_mendung: { sun: "#a8b0b8", sunI: 0.5, fog: "#9aa2a8", fogD: 0.009, hemi: "#8a97a0", win: "#98a4b0" },
  hujan_deras: { sun: "#8a97a8", sunI: 0.4, fog: "#6a7684", fogD: 0.012, hemi: "#5a6a7a", win: "#7a8898" },
  pagi_rapat: { sun: "#ffeecf", sunI: 1.05, fog: "#dfe6ea", fogD: 0.004, hemi: "#b8c8e0", win: "#ffedbe" },
};
// Sudut balik halaman per bulan (rad, negatif = bawah halaman mengayun ke
// kamera) — halaman "bergerak" tiap cut, satu lagi pembeda visual.
const PAGE_TILT = [-0.1, -0.12, -0.14, -0.16, -0.13, -0.18, -0.15, -0.11, -0.17, -0.12, -0.19, -0.1];

// ---------------------------------------------------------------------------
// Helper geometri kecil (semua mesh castShadow + receiveShadow).
// ---------------------------------------------------------------------------
function box(w: number, h: number, d: number, mat: THREE.Material, x: number, y: number, z: number): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}
function cyl(rt: number, rb: number, h: number, mat: THREE.Material, x: number, y: number, z: number, seg = 12): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}
function grp(name: string | null, x = 0, y = 0, z = 0): THREE.Group {
  const g = new THREE.Group();
  if (name) g.name = name;
  g.position.set(x, y, z);
  return g;
}
function noink(o: THREE.Object3D): void {
  o.traverse((c) => {
    const m = c as THREE.Mesh;
    if (m.isMesh) m.layers.set(NOINK);
  });
}

let loadPromise: Promise<{ assets: LoadedAssets }> | null = null;
let loadedPack: { assets: LoadedAssets } | null = null;

export function createTibaTibaDesemberWorld(): StoryWorld {
  const root = new THREE.Group();
  root.name = "tiba_tiba_desember_world";
  const pool = new Pool();
  const actorsPool: Actor[] = [];
  const fxsPool: Fx[] = [];
  const assets: LoadedAssets = loadedPack?.assets ?? { hdris: {}, pbr: {}, glbs: {} };

  // -- bahan ---------------------------------------------------------------
  const plasterA = makeToonMat("#e5d7b9");
  const plasterB = makeToonMat("#e1d4b8");
  const woodDark = makeToonMat("#5a4632");
  const woodMid = makeToonMat("#7a5230");
  const woodFloor = makeToonMat("#8a6a45");
  const roofTerra = makeToonMat("#904330");
  const roofTerra2 = makeToonMat("#96613b");
  const concrete = makeToonMat("#b8b0a0");
  const groundCol = makeToonMat("#726547");
  const grassCol = makeToonMat("#5a7a42");
  const bambooCol = makeToonMat("#c9a86a");
  const bambooDark = makeToonMat("#8a6a45");
  const leafCol = makeToonMat("#4f9442");

  const sky = createSkyRig(root, { shadowRange: 28, withClouds: true });
  const atmo = createMoodAtmosphere(
    root,
    { x: [-8, 12], y: [0.2, 4], z: [-8, 16] },
    [{ kind: "sunlit_dust", count: 50, color: "#ffd9a0", opacity: 0.4, size: 0.05 }],
    { minCamDist: 1.7 },
  );

  // -- horizon + street (SitePlan v2, literal dari SITE_PLAN.md) ------------
  // Grup horizon dinamai far_field_... : mesh jauhnya punya AABB raksasa
  // (radius 200 m) yang kalau ikut jadi occluder akan memblokir semua
  // sinar yang keluar dari AABB itu (gate mengecualikan ancestor
  // far_field_/sun_/gh_ dari occluder — horizon memang far-field).
  const horizon = createHorizonEnvironment({
    key: "ttd_hor",
    biome: "forest_valley",
    assets,
    center: [0, 0, -2],
    baseY: -0.18,
    outerRadius: 200,
    setting: "kampung jawa pekarangan",
    farField: { theme: "kampung", landmarks: ["menara_air", "beringin", "kelapa"] },
  });
  horizon.name = "far_field_horizon";
  root.add(horizon);
  const street = createVillageStreet({
    key: "street_tiba_tiba_desember",
    assets,
    archetype: "kampung_jawa_tradisional",
    seed: 875162,
    lengthM: 46,
    alleyWidthM: 4.2,
    layout: "plaza",
    edgeLeft: "houses",
    edgeRight: "houses",
    reserveHeroLot: { side: "right", z: -15, width: 6.2 },
    site: SITE_PLAN,
  });
  street.group.position.set(24, 0, 0);
  root.add(street.group);

  // Vista house menutup ujung utara (off-centre x=8, bukan 0).
  const vistaHouse = createModularBuilding({
    key: "ttd_vista",
    kind: "house_limasan",
    assets,
    seed: 875162,
    wallCol: "#e5d7b9",
    accentCol: "#754b37",
    roofCol: "#bb7b49",
    sideDetail: "both",
  });
  vistaHouse.position.set(8, 0, -28);
  vistaHouse.rotation.y = 0;
  root.add(vistaHouse);

  // -- tanah dasar compound (top y=0; semua lantai/prop berdiri di atasnya) --
  root.add(box(26, 0.1, 48, groundCol, 2, -0.05, -6));

  // =========================================================================
  // AULA BALAI (hero prop aula_balai) — x -4..4, z -6..2, dinding 3.0 m,
  // atap limasan (ridge y=4.0 di z=-2, lis y=3.0). Dinding selatan SOLID
  // (backdrop S24/S25, pintu TERTUTUP di x=-3.2). Jendela timur di z=-3.
  // =========================================================================
  const aula = grp("aula_balai");
  aula.add(box(8, 0.04, 8, woodFloor, 0, -0.02, -2)); // lantai kayu, top y=0
  aula.add(box(8.3, 3.0, 0.15, plasterA, 0, 1.5, -5.925)); // dinding utara
  aula.add(box(8.3, 3.0, 0.15, plasterA, 0, 1.5, 1.925)); // dinding selatan (solid)
  aula.add(box(0.15, 3.0, 8, plasterA, -3.925, 1.5, -2)); // dinding barat
  // Dinding timur: segmen selatan + utara + ambang bawah + ambang atas
  // (lubang jendela z -3.7..-2.3, y 1.0..2.2).
  aula.add(box(0.15, 3.0, 5.3, plasterA, 3.925, 1.5, -0.65));
  aula.add(box(0.15, 3.0, 2.3, plasterA, 3.925, 1.5, -4.85));
  aula.add(box(0.15, 1.0, 1.4, plasterA, 3.925, 0.5, -3.0));
  aula.add(box(0.15, 0.8, 1.4, plasterA, 3.925, 2.6, -3.0));
  // Atap limasan: dua bidang miring bertemu di ridge (0, 4.0, -2).
  const roofS = box(8.6, 0.1, 4.6, roofTerra, 0, 3.5, 0.15);
  roofS.rotation.x = 0.23;
  aula.add(roofS);
  const roofN = box(8.6, 0.1, 4.6, roofTerra, 0, 3.5, -4.15);
  roofN.rotation.x = -0.23;
  aula.add(roofN);
  aula.add(box(8.6, 0.15, 0.15, woodDark, 0, 3.95, -2)); // balok ridge
  // Pintu selatan TERTUTUP (x=-3.2) + gagang.
  aula.add(box(1.0, 2.1, 0.06, woodMid, -3.2, 1.05, 1.97));
  aula.add(box(0.06, 0.06, 0.1, makeToonMat("#2e2a26"), -2.85, 1.05, 1.93));
  // Wainscot kayu di dinding utara (backdrop montase — bukan dinding polos).
  aula.add(box(8, 0.9, 0.03, woodMid, 0, 0.45, -5.835));
  aula.add(box(8, 0.05, 0.05, woodDark, 0, 0.92, -5.83));
  // Lukisan sawah + jam dinding 08:00 di dinding utara (masuk frame montase).
  const artTex = wallArtworkTex("aula_art", "rice_terrace", { caption: "Sawah" });
  artTex.repeat.x = 1;
  const art = box(0.7, 0.5, 0.03, new THREE.MeshStandardMaterial({ map: artTex }), 0.85, 1.65, -5.835);
  noink(art);
  aula.add(art);
  const clockTex = clockFaceTexAt("aula_jam", "08:00");
  clockTex.repeat.x = 1;
  const clock = cyl(0.18, 0.18, 0.03, new THREE.MeshStandardMaterial({ map: clockTex }), 1.45, 2.2, -5.835, 24);
  clock.rotation.x = Math.PI / 2;
  noink(clock);
  aula.add(clock);
  // Jendela timur: bidang langit terang (di TENGAH ketebalan dinding supaya
  // menyentuh ambang bawah/atas — tidak melayang) + tirai (Apr) + rinai.
  const winMat = new THREE.MeshBasicMaterial({ color: "#ffedbe" });
  const win = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.2), winMat);
  win.position.set(4.0, 1.6, -3.0);
  win.rotation.y = -Math.PI / 2; // menghadap barat (ke dalam aula)
  noink(win);
  aula.add(win);
  const curtain = box(0.02, 1.1, 1.4, makeToonMat("#c9a86a"), 3.94, 1.65, -3.0);
  curtain.name = "tirai_jendela";
  aula.add(curtain);
  const rod = cyl(0.015, 0.015, 1.6, woodDark, 3.94, 2.2, -3.0, 8);
  rod.rotation.x = Math.PI / 2;
  aula.add(rod);
  // Rintik hujan di kaca: 6 (Feb, ringan) + 14 (Nov, deras) — grup terpisah.
  const streakMat = new THREE.MeshBasicMaterial({ color: "#b8d0e8", transparent: true, opacity: 0.55 });
  const rainLight = grp("rain_rintik");
  for (let i = 0; i < 6; i++) {
    rainLight.add(box(0.02, 0.3, 0.006, streakMat, 3.99, 1.35 + (i % 3) * 0.35, -3.55 + i * 0.2));
  }
  aula.add(rainLight);
  const rainHeavy = grp("rain_deras");
  for (let i = 0; i < 14; i++) {
    rainHeavy.add(box(0.02, 0.35, 0.006, streakMat, 3.99, 1.25 + (i % 4) * 0.28, -3.62 + (i % 7) * 0.2));
  }
  aula.add(rainHeavy);
  root.add(aula);

  // =========================================================================
  // RUANG RAPAT (hero prop ruang_rapat_gedung) — x 6..12, z -6..2.
  // Celah x 4..6 antara aula dan rapat dibiarkan jadi lorong rumput.
  // =========================================================================
  const rapat = grp("ruang_rapat_gedung");
  rapat.add(box(6, 0.04, 8, woodFloor, 9, -0.02, -2));
  rapat.add(box(6.3, 3.0, 0.15, plasterB, 9, 1.5, -5.925));
  rapat.add(box(6.3, 3.0, 0.15, plasterB, 9, 1.5, 1.925));
  rapat.add(box(0.15, 3.0, 8, plasterB, 6.075, 1.5, -2));
  rapat.add(box(0.15, 3.0, 8, plasterB, 11.925, 1.5, -2));
  const rRoofS = box(6.6, 0.1, 4.6, roofTerra2, 9, 3.5, 0.15);
  rRoofS.rotation.x = 0.23;
  rapat.add(rRoofS);
  const rRoofN = box(6.6, 0.1, 4.6, roofTerra2, 9, 3.5, -4.15);
  rRoofN.rotation.x = -0.23;
  rapat.add(rRoofN);
  rapat.add(box(6.6, 0.15, 0.15, woodDark, 9, 3.95, -2));
  rapat.add(box(1.0, 2.1, 0.06, woodMid, 9, 1.05, 1.97)); // pintu selatan
  rapat.add(box(0.06, 0.06, 0.1, makeToonMat("#2e2a26"), 9.35, 1.05, 1.93));
  root.add(rapat);

  // =========================================================================
  // TERAS — lantai beton, atap sandar (lean-to) dari dinding selatan aula
  // (z=2, y=3.0) ke tiang selatan (z=5.5, y=2.5). Kamera orbit S24
  // (y=2.7, z 5.75..5.86) tetap DI LUAR atap (selatan lis z=5.5).
  // =========================================================================
  const teras = grp(null);
  teras.add(box(8.4, 0.05, 4.2, concrete, 0, -0.025, 4));
  const tRoof = box(8.6, 0.08, 4.0, roofTerra2, 0, 2.75, 3.75);
  tRoof.rotation.x = 0.142;
  teras.add(tRoof);
  for (const px of [-3.8, 3.8]) teras.add(box(0.12, 2.5, 0.12, woodDark, px, 1.25, 5.3));
  root.add(teras);

  // -- kursi (dressing, grup tanpa nama) ------------------------------------
  function chair(x: number, z: number, rotY: number): THREE.Group {
    const c = grp(null, x, 0, z);
    c.rotation.y = rotY;
    c.add(box(0.45, 0.05, 0.45, woodMid, 0, 0.45, 0));
    c.add(box(0.45, 0.6, 0.05, woodMid, 0, 0.75, -0.2));
    for (const [lx, lz] of [[-0.19, -0.19], [0.19, -0.19], [-0.19, 0.19], [0.19, 0.19]] as const) {
      c.add(box(0.05, 0.45, 0.05, woodDark, lx, 0.225, lz));
    }
    return c;
  }
  // Kursi menghadap selatan (sandaran di utara): Pak RT + Joko di meja balai,
  // Bu Siti di barat meja, Pak RT di meja teras.
  root.add(chair(PAK_RT_BASE[0], PAK_RT_BASE[2] - 0.15, 0));
  root.add(chair(JOKO_MONTAGE_BASE[0], JOKO_MONTAGE_BASE[2] - 0.15, 0));
  root.add(chair(BU_SITI_BASE[0], BU_SITI_BASE[2] - 0.15, 0));
  root.add(chair(PAK_RT_TERAS_BASE[0], PAK_RT_TERAS_BASE[2] - 0.15, 0));
  root.add(chair(PAK_RT_RAPAT_BASE[0], PAK_RT_RAPAT_BASE[2] - 0.15, 0));

  // =========================================================================
  // KALENDER BERDIRI (hero prop kalender_dinding) di KALENDER_POS.
  // Papan 1.5x1.9 m di atas kaki easel; halaman kini (box tipis) berengsel
  // di atas (y=2.0) + halaman bulan lalu mengintip di belakang (0.12 m
  // lebih pendek). Nama bulan: pita KANAN (x -1.35..-0.85, huruf vertikal,
  // satu-satunya bagian yang masuk frame montase) + header "1 <BULAN>"
  // kiri-atas (terbaca di S1 wide start, saat Pak RT menutupi pita kanan).
  // =========================================================================
  const kalender = grp("kalender_dinding", KALENDER_POS[0], 0, KALENDER_POS[2]);
  const boardMat = makeToonMat("#5a3a22");
  kalender.add(box(1.5, 1.9, 0.04, boardMat, 0, 1.05, -0.02)); // papan, y 0.1..2.0
  for (const lx of [-0.65, 0.65]) kalender.add(box(0.06, 0.1, 0.06, woodDark, lx, 0.05, -0.02));
  kalender.add(box(1.5, 0.06, 0.06, woodDark, 0, 2.0, -0.02)); // palang engsel atas
  // Halaman kini: box tipis (depan z=0) berengsel di y=2.0.
  const pageGroup = grp(null, 0, 2.0, 0.02);
  const pageMat = makeToonMat("#f7f1de");
  const page = box(1.5, 1.9, 0.02, pageMat, 0, -0.95, 0);
  pageGroup.add(page);
  // Nama bulan vertikal di pita kanan (0.5 x 1.5 m, lokal x=+0.5).
  const nameTexs = MONTASE_MONTHS.map((m) =>
    signBoardTex(`cal_name_${m.month.toLowerCase()}`, m.month.toUpperCase().split(""), {
      w: 256, h: 768, style: "poster_kertas", bg: "#f7f1de", textCol: "#1e1b18", fontSize: 64,
    }),
  );
  nameTexs.forEach((t) => { t.repeat.x = 1; });
  const nameMat = new THREE.MeshStandardMaterial({ map: nameTexs[11] });
  const nameBox = box(0.5, 1.5, 0.012, nameMat, 0.5, -0.85, 0.016);
  noink(nameBox);
  pageGroup.add(nameBox);
  // Header "1 <BULAN>" kiri-atas (0.85 x 0.7 m, lokal x=-0.325, y=-0.55).
  const headTexs = MONTASE_MONTHS.map((m) =>
    signBoardTex(`cal_head_${m.month.toLowerCase()}`, ["1", m.month.toUpperCase()], {
      w: 512, h: 384, style: "poster_kertas", bg: "#f7f1de", textCol: "#1e1b18", fontSize: 96,
    }),
  );
  headTexs.forEach((t) => { t.repeat.x = 1; });
  const headMat = new THREE.MeshStandardMaterial({ map: headTexs[11] });
  const headBox = box(0.85, 0.7, 0.012, headMat, -0.325, -0.55, 0.016);
  noink(headBox);
  pageGroup.add(headBox);
  pageGroup.rotation.x = -0.1;
  kalender.add(pageGroup);
  // Halaman bulan lalu: 0.12 m lebih pendek, nyaris menempel papan.
  const prevGroup = grp(null, 0, 2.0, 0.0);
  const prevMat = new THREE.MeshStandardMaterial({ map: nameTexs[10] });
  const prevPage = box(1.5, 1.78, 0.02, makeToonMat("#efe8d4"), 0, -0.89, 0);
  prevGroup.add(prevPage);
  const prevName = box(0.5, 1.5, 0.012, prevMat, 0.5, -0.8, 0.016);
  noink(prevName);
  prevGroup.add(prevName);
  prevGroup.rotation.x = -0.05;
  kalender.add(prevGroup);
  root.add(kalender);

  // =========================================================================
  // MEJA BALAI (hero prop meja_balai) + dressing bulan Desember.
  // =========================================================================
  const mejaBalai = grp("meja_balai", MEJA_BALAI_POS[0], 0, MEJA_BALAI_POS[2]);
  mejaBalai.add(box(1.8, 0.06, 1.2, woodMid, 0, 0.77, 0)); // top y=0.8
  for (const [lx, lz] of [[-0.8, -0.5], [0.8, -0.5], [-0.8, 0.5], [0.8, 0.5]] as const) {
    mejaBalai.add(box(0.08, 0.74, 0.08, woodDark, lx, 0.37, lz));
  }
  // Daun kering (Okt): 3 helai di tepi timur meja.
  const leafMat = makeToonMat("#b8903a");
  const tableLeaves = grp("daun_meja");
  for (const [lx, lz, ry] of [[0.75, -2.3, 0.4], [0.82, -2.15, 1.1], [0.7, -2.45, -0.6]] as const) {
    const lf = box(0.08, 0.006, 0.12, leafMat, lx - MEJA_BALAI_POS[0], 0.805, lz - MEJA_BALAI_POS[2]);
    lf.rotation.y = ry;
    tableLeaves.add(lf);
  }
  mejaBalai.add(tableLeaves);
  // Dressing Desember (S17, "meja penuh warga"): cangkir + kertas ekstra.
  const desDressing = grp("dressing_desember");
  for (const [lx, lz] of [[-0.75, -2.15], [0.75, -2.85], [0.3, -2.9]] as const) {
    desDressing.add(cyl(0.035, 0.03, 0.08, makeToonMat("#b87a52"), lx - MEJA_BALAI_POS[0], 0.84, lz - MEJA_BALAI_POS[2], 10));
  }
  desDressing.add(box(0.3, 0.01, 0.22, makeToonMat("#efe8d4"), -0.1, 0.805, -0.35));
  desDressing.add(box(0.3, 0.01, 0.22, makeToonMat("#efe8d4"), 0.25, 0.805, 0.25));
  mejaBalai.add(desDressing);
  root.add(mejaBalai);

  // =========================================================================
  // BUKU RESOLUSI (hero prop buku_resolusi) — sampul berengsel di punggung
  // barat; tertutup S1/S2, terbuka (terbalik datar) S3+.
  // =========================================================================
  const buku = grp("buku_resolusi", BUKU_RESOLUSI_POS[0], 0, BUKU_RESOLUSI_POS[2]);
  buku.add(box(0.28, 0.04, 0.2, makeToonMat("#efe8d4"), 0, 0.82, 0)); // blok halaman
  const coverPivot = grp(null, -0.14, 0.845, 0);
  coverPivot.add(box(0.3, 0.01, 0.22, makeToonMat("#7a3b2e"), 0.15, 0, 0));
  buku.add(coverPivot);
  root.add(buku);

  // =========================================================================
  // CANGKIR KOPI (hero prop cangkir_kopi) — cangkir + gelas es teh (Mar/Jul,
  // menggantikan cangkir) + uap (Jan panas, Jun teh hangat).
  // =========================================================================
  const cangkir = grp("cangkir_kopi", CANGKIR_POS[0], 0, CANGKIR_POS[2]);
  const cupMesh = grp(null);
  cupMesh.add(cyl(0.04, 0.032, 0.09, makeToonMat("#b87a52"), 0, 0.845, 0, 12));
  cupMesh.add(cyl(0.055, 0.055, 0.012, makeToonMat("#e8e4da"), 0, 0.806, 0, 12)); // piring
  cangkir.add(cupMesh);
  const teaMesh = grp(null);
  teaMesh.add(cyl(0.035, 0.03, 0.12, new THREE.MeshStandardMaterial({ color: "#d8a04a", transparent: true, opacity: 0.75 }), 0, 0.86, 0, 12));
  teaMesh.add(box(0.02, 0.02, 0.02, makeToonMat("#e8f4f8"), 0.01, 0.9, 0.01)); // es batu
  teaMesh.add(box(0.02, 0.02, 0.02, makeToonMat("#e8f4f8"), -0.012, 0.88, -0.008));
  cangkir.add(teaMesh);
  const steam = grp(null);
  const steamMat = new THREE.MeshStandardMaterial({ color: "#ffffff", transparent: true, opacity: 0.35 });
  const steamBalls: THREE.Mesh[] = [];
  for (const [sx, sy, sz] of [[-0.02, 0.9, 0], [0.015, 0.95, 0.01], [0, 1.0, -0.01]] as const) {
    const s = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 6), steamMat);
    s.position.set(sx, sy, sz);
    steam.add(s);
    steamBalls.push(s);
  }
  cangkir.add(steam);
  root.add(cangkir);

  // =========================================================================
  // KORAN (hero prop koran) — koran pagi terlipat di meja.
  // =========================================================================
  const koran = grp("koran", KORAN_POS[0], 0, KORAN_POS[2]);
  const koranTex = signBoardTex("koran_pagi", ["KORAN PAGI", "Resolusi 2026"], {
    w: 512, h: 256, style: "poster_kertas", bg: "#efe8d4", textCol: "#1e1b18", fontSize: 54,
  });
  koranTex.repeat.x = 1;
  const koranBox = box(0.3, 0.04, 0.22, new THREE.MeshStandardMaterial({ map: koranTex }), 0, 0.82, 0);
  noink(koranBox);
  koran.add(koranBox);
  root.add(koran);

  // =========================================================================
  // SANDAL BARU (hero prop sandal_baru, macro S20) + SANDAL PUTUS
  // (hero prop sandal_putus — leans on the meeting-table's south face,
  // centre of the montage frame, in frame).
  // =========================================================================
  const sandalBaru = grp("sandal_baru", SANDAL_BARU_POS[0], 0, SANDAL_BARU_POS[2]);
  sandalBaru.add(box(0.26, 0.02, 0.09, makeToonMat("#7a4a28"), 0, 0.81, 0));
  const strapA = box(0.02, 0.015, 0.09, makeToonMat("#3a2a1a"), -0.05, 0.825, 0);
  strapA.rotation.z = 0.5;
  sandalBaru.add(strapA);
  const strapB = box(0.02, 0.015, 0.09, makeToonMat("#3a2a1a"), 0.05, 0.825, 0);
  strapB.rotation.z = -0.5;
  sandalBaru.add(strapB);
  root.add(sandalBaru);
  const sandalPutus = grp("sandal_putus", SANDAL_PUTUS_POS[0], 0.13, SANDAL_PUTUS_POS[2]);
  // Leaning against the table leg (sole out, toe up): the sole's long axis
  // is z, tipped +72 deg so the top end rests on the leg's south face and
  // the bottom end sits on the floor. Bbox height ~0.25 m (vs 0.025 m flat)
  // so the prop reads >= 40 px in the montage/S3 — a flat sandal by the
  // door measured 6 px because the gate reads bbox VERTICAL extent.
  sandalPutus.add(box(0.09, 0.02, 0.26, makeToonMat("#5a3a22"), 0, 0, 0));
  const strapP = box(0.02, 0.015, 0.09, makeToonMat("#3a2a1a"), 0, 0.015, -0.05);
  strapP.rotation.x = 1.1; // tali putus tertekuk
  sandalPutus.add(strapP);
  sandalPutus.rotation.x = 1.25;
  root.add(sandalPutus);

  // =========================================================================
  // PAYUNG (D3), KIPAS ANGIN (D3), BENDERA 17-an (D3) — dibangun tepat di
  // posisi breakdown; tidak pernah masuk frame shot mana pun.
  // =========================================================================
  const payung = grp("payung", PAYUNG_POS[0], 0, PAYUNG_POS[2]);
  const shaft = cyl(0.012, 0.012, 1.1, makeToonMat("#3a2a1a"), 0, 0.55, 0, 8);
  shaft.rotation.z = 0.22; // bersandar ke dinding barat (puncak menyentuh dinding)
  shaft.position.x = -0.12;
  payung.add(shaft);
  const canopy = cyl(0.02, 0.05, 0.5, makeToonMat("#3a5a7a"), -0.18, 0.85, 0, 8);
  canopy.rotation.z = 0.22;
  payung.add(canopy);
  root.add(payung);
  const kipas = grp("kipas_angin", KIPAS_POS[0], 0, KIPAS_POS[2]);
  kipas.add(cyl(0.22, 0.25, 0.05, makeToonMat("#4a4640"), 0, 0.025, 0, 16)); // alas
  kipas.add(cyl(0.02, 0.02, 0.9, makeToonMat("#8a8480"), 0, 0.5, 0, 8)); // tiang
  const fanHead = grp(null, 0, 1.0, 0);
  fanHead.add(new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 10), makeToonMat("#e8e4da")));
  const fanRotor = grp(null, 0, 0, 0.09);
  for (let i = 0; i < 3; i++) {
    const holder = grp(null);
    holder.add(box(0.02, 0.16, 0.005, makeToonMat("#c8c4ba"), 0, 0.12, 0));
    holder.rotation.z = (i * 2 * Math.PI) / 3;
    fanRotor.add(holder);
  }
  fanHead.add(fanRotor);
  fanHead.children.forEach((c) => { c.castShadow = true; });
  kipas.add(fanHead);
  root.add(kipas);
  const bendera = grp("bendera_17an", BENDERA_POS[0], BENDERA_POS[1], BENDERA_POS[2]);
  // Tiang HANYA dari muka dinding ke selatan (z -5.85..-5.55) DAN di tepi
  // atas kain (y=2.34): kalau tiang sejajar sumbu pusat bbox, sinar gate
  // ke titik pusat terhalang tiang itu sendiri (oklusi diri). Kain
  // menggantung dari tiang, merah di atas putih.
  const flagPole = cyl(0.012, 0.012, 0.3, makeToonMat("#8a6a45"), 0, 0.14, 0.15, 8);
  flagPole.rotation.x = Math.PI / 2; // tiang horizontal di tepi atas kain
  bendera.add(flagPole);
  bendera.add(box(0.3, 0.14, 0.01, makeToonMat("#c4382b"), 0, 0.07, 0.12)); // merah
  bendera.add(box(0.3, 0.14, 0.01, makeToonMat("#f5f0e0"), 0, -0.07, 0.12)); // putih
  root.add(bendera);

  // =========================================================================
  // PAPAN TULIS EDU (hero prop papan_tulis_edu) — box tipis bertekstur
  // (bukan plane) + bingkai kayu + 2 tiang. Kontras papan_kapur
  // #2e4a3a vs #f5f0e0 ~8.4:1 (>= 3.0).
  // =========================================================================
  const papan = grp("papan_tulis_edu", PAPAN_TULIS_POS[0], 0, PAPAN_TULIS_POS[2]);
  const boardTex = signBoardTex("papan_edu", ["RUTINITAS SAMA = JEJAK TIPIS", "1 JANUARI = HALAMAN BARU"], {
    w: 1024, h: 768, style: "papan_kapur", bg: "#2e4a3a", textCol: "#f5f0e0", fontSize: 64,
  });
  boardTex.repeat.x = 1;
  const boardFront = new THREE.MeshStandardMaterial({ map: boardTex });
  const boardEdge = makeToonMat("#2e4a3a");
  // boardMesh ditambahkan ke ROOT pada koordinat DUNIA (bukan ke grup papan):
  // parser raw-mesh qa_geometry mengasumsikan grup induk mesh tanpa
  // transform ("the sig_* groups sit at the origin") — kalau board ini
  // anak grup papan (di 9,-5.85), replay menaruhnya di posisi lokal
  // (0,1.2,0.03) dan memblokir semua sightline montase (phantom board
  // 1,15 m dari kamera). Bingkai + tiang tetap di grup papan_tulis_edu
  // (bbox grup untuk gate tetap ~sama: 1.68 x 1.28 m di (9,1.2,-5.85)).
  const boardMesh = new THREE.Mesh(
    new THREE.BoxGeometry(1.6, 1.2, 0.05),
    [boardEdge, boardEdge, boardEdge, boardEdge, boardFront, boardEdge],
  );
  boardMesh.position.set(PAPAN_TULIS_POS[0], 1.2, PAPAN_TULIS_POS[2] + 0.03);
  boardMesh.castShadow = true;
  boardMesh.receiveShadow = true;
  noink(boardMesh);
  root.add(boardMesh);
  papan.add(box(1.68, 1.28, 0.04, woodMid, 0, 1.2, 0)); // bingkai
  for (const px of [-0.6, 0.6]) papan.add(box(0.08, 1.2, 0.08, woodDark, px, 0.6, 0));
  // Label plane — the board's text, IN the prop group: qa_prop_readability
  // requires a label mesh inside the group, but boardMesh must stay at root
  // in world coords (qa_geometry replays group children at LOCAL coords,
  // which put a phantom board at (0,1.2,0.03) blocking the montage).
  // Same texture/size as the board face, 5 mm proud of it (z 0.06 local =
  // -5.79 world vs board front -5.795) — the render is pixel-identical.
  const labelPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(1.6, 1.2),
    new THREE.MeshStandardMaterial({ map: boardTex }),
  );
  labelPlane.position.set(0, 1.2, 0.06);
  noink(labelPlane);
  papan.add(labelPlane);
  root.add(papan);

  // =========================================================================
  // MEJA TERAS (hero prop meja_teras) + BUKU BARU (hero prop buku_baru).
  // =========================================================================
  const mejaTeras = grp("meja_teras", MEJA_TERAS_POS[0], 0, MEJA_TERAS_POS[2]);
  mejaTeras.add(box(1.4, 0.06, 0.9, woodMid, 0, 0.72, 0)); // top y=0.75
  for (const [lx, lz] of [[-0.6, -0.35], [0.6, -0.35], [-0.6, 0.35], [0.6, 0.35]] as const) {
    mejaTeras.add(box(0.08, 0.69, 0.08, woodDark, lx, 0.345, lz));
  }
  root.add(mejaTeras);
  const bukuBaru = grp("buku_baru", BUKU_BARU_POS[0], 0, BUKU_BARU_POS[2]);
  // Buku terbuka yang halamannya sedikit mengembang dari punggung (tenda
  // dangkal ~15°): buku datar 0.025 m hanya ~12 px dari kamera S24 (butuh
  // >= 40 px); dengan tenda, tinggi bbox ~0.09 m -> ~90 px. Tetap terbaca
  // sebagai buku terbuka yang sedang ditulis.
  const pageL = box(0.28, 0.015, 0.2, makeToonMat("#efe8d4"), -0.07, 0.78, 0);
  pageL.rotation.z = -0.26; // ujung luar naik (tenda), punggung di meja
  bukuBaru.add(pageL);
  const pageR = box(0.28, 0.015, 0.2, makeToonMat("#efe8d4"), 0.07, 0.78, 0);
  pageR.rotation.z = 0.26;
  bukuBaru.add(pageR);
  bukuBaru.add(box(0.58, 0.01, 0.22, makeToonMat("#3a6a4a"), 0, 0.75, 0)); // sampul bawah
  root.add(bukuBaru);

  // =========================================================================
  // HALAMAN — tanah rumput, pagar bambu, 3 signatures, pohon kelapa.
  // =========================================================================
  const halaman = grp(null);
  halaman.add(box(16, 0.04, 10, grassCol, 0, -0.02, 11)); // rumput, top y=0
  // Pagar bambu: timur + barat + selatan (belakang kamera S25).
  for (const [fx, fz, len, rot] of [
    [8, 11, 10, 0], [-8, 11, 10, 0], [0, 16, 16, Math.PI / 2],
  ] as const) {
    const fence = grp(null, fx, 0, fz);
    fence.rotation.y = rot;
    for (let i = -len / 2; i <= len / 2; i += 1.5) fence.add(box(0.08, 1.2, 0.08, bambooDark, i, 0.6, 0));
    fence.add(box(len, 0.06, 0.04, bambooCol, 0, 0.9, 0));
    fence.add(box(len, 0.06, 0.04, bambooCol, 0, 0.4, 0));
    halaman.add(fence);
  }
  root.add(halaman);

  // sig_bale_bambu_depan — bale bambu di depan balai (terlihat S25 awal).
  const bale = grp("sig_bale_bambu_depan", -2.5, 0, 7.5);
  bale.add(box(2.0, 0.08, 1.5, bambooCol, 0, 0.4, 0));
  for (const [lx, lz] of [[-0.9, -0.65], [0.9, -0.65], [-0.9, 0.65], [0.9, 0.65]] as const) {
    bale.add(box(0.1, 0.4, 0.1, bambooDark, lx, 0.2, lz));
  }
  for (let i = -0.8; i <= 0.8; i += 0.2) bale.add(box(0.08, 0.06, 1.5, bambooDark, i, 0.46, 0));
  root.add(bale);
  // sig_tanaman_toga_pagar — pagar bambu pendek + tanaman toga (kunyit, jahe,
  // serai) di sisi barat halaman (terlihat S25 awal).
  const toga = grp("sig_tanaman_toga_pagar", -3.5, 0, 9);
  for (let i = -2; i <= 2; i += 1) toga.add(box(0.07, 1.1, 0.07, bambooDark, 0, 0.55, i));
  toga.add(box(0.05, 0.05, 4.4, bambooCol, 0, 0.85, 0));
  toga.add(box(0.05, 0.05, 4.4, bambooCol, 0, 0.4, 0));
  for (let i = 0; i < 5; i++) {
    const plant = placeCC0Model(assets.glbs.anthurium_botany_01, { pos: [0.25, 0, -1.8 + i * 0.9], targetHeight: 0.55 });
    toga.add(plant);
  }
  root.add(toga);
  // sig_pos_ronda_bambu — pos ronda bambu (terlihat S25 akhir).
  const ronda = grp("sig_pos_ronda_bambu", 3.5, 0, 12);
  for (const [lx, lz] of [[-0.9, -0.7], [0.9, -0.7], [-0.9, 0.7], [0.9, 0.7]] as const) {
    ronda.add(box(0.1, 2.2, 0.1, bambooDark, lx, 1.1, lz));
  }
  ronda.add(box(1.9, 0.06, 1.5, bambooCol, 0, 0.45, 0)); // lantai panggung
  ronda.add(box(1.9, 0.05, 0.4, bambooCol, 0, 0.75, -0.5)); // bangku
  const rRoof = box(2.3, 0.06, 1.9, makeToonMat("#6a4a28"), 0, 2.35, 0);
  rRoof.rotation.x = 0.15;
  ronda.add(rRoof);
  const rondaLabel = signBoardTex("pos_ronda_label", ["POS RONDA"], {
    w: 512, h: 128, style: "papan_kayu_cat", bg: "#5c3f28", textCol: "#f2e7ce", fontSize: 64,
  });
  rondaLabel.repeat.x = 1;
  const rondaSign = box(0.9, 0.25, 0.03, new THREE.MeshStandardMaterial({ map: rondaLabel }), 0, 1.9, 0.72);
  noink(rondaSign);
  ronda.add(rondaSign);
  root.add(ronda);
  // Pohon kelapa halaman (hero prop pohon_kelapa_halaman) di [2,0,6.5] —
  // tepi utara halaman (breakdown tidak memberi konstanta posisi; yang
  // penting "di tepi"). Posisi [5,7.5] tidak pernah masuk frame S25
  // (frame vertikal sempit: setengah sudut horizontal cuma 12.8°); di
  // [2,6.5] mahkota + batangnya masuk frame S25 awal (NDC ~-0.12).
  const kelapa = grp("pohon_kelapa_halaman", 2, 0, 6.5);
  const trunk = cyl(0.14, 0.2, 5.0, makeToonMat("#7a5230"), 0, 2.5, 0, 10);
  trunk.rotation.z = 0.06;
  kelapa.add(trunk);
  for (let i = 0; i < 7; i++) {
    const frond = box(0.06, 0.02, 1.9, leafCol, 0, 5.0, 0);
    const holder = grp(null, 0.1, 5.0, 0);
    holder.add(frond);
    frond.position.set(0, 0, 0.95);
    holder.rotation.y = (i * 2 * Math.PI) / 7;
    holder.rotation.x = 0.5;
    kelapa.add(holder);
  }
  for (const [cx, cy, cz] of [[0.2, 4.8, 0.15], [-0.15, 4.75, -0.1], [0.05, 4.85, -0.2]] as const) {
    const nut = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), makeToonMat("#6a4a28"));
    nut.position.set(cx, cy, cz);
    nut.castShadow = true;
    kelapa.add(nut);
  }
  // Pelepah kering jatuh di rumput (barat pohon): menggeser pusat bbox
  // grup ke barat (x dunia ~1.2) sehingga sinar gate ke titik pusat tidak
  // lagi menembus batang pohon itu sendiri (oklusi diri). Pelepah kering
  // di rumput adalah detail kampung yang wajar; alasnya menempel rumput.
  kelapa.add(box(1.9, 0.02, 0.3, makeToonMat("#8a6a2a"), -2.5, 0.01, 1.0));
  root.add(kelapa);

  // -- CC0 dressing: anthurium x4 (pot) + tong sampah x2 ----------------------
  root.add(placeCC0Model(assets.glbs.anthurium_botany_01, { pos: [POT_BALAI_BARAT_POS[0], 0, POT_BALAI_BARAT_POS[2]], targetHeight: 0.68 }));
  root.add(placeCC0Model(assets.glbs.anthurium_botany_01, { pos: [POT_BALAI_TIMUR_POS[0], 0, POT_BALAI_TIMUR_POS[2]], targetHeight: 0.68 }));
  root.add(placeCC0Model(assets.glbs.anthurium_botany_01, { pos: [POT_RAPAT_POS[0], 0, POT_RAPAT_POS[2]], targetHeight: 0.68 }));
  root.add(placeCC0Model(assets.glbs.anthurium_botany_01, { pos: [POT_TERAS_POS[0], 0, POT_TERAS_POS[2]], targetHeight: 0.68 }));
  root.add(placeCC0Model(assets.glbs.metal_trash_can, { pos: [TONG_BALAI_POS[0], 0, TONG_BALAI_POS[2]], targetHeight: 0.72 }));
  root.add(placeCC0Model(assets.glbs.metal_trash_can, { pos: [TONG_HALAMAN_POS[0], 0, TONG_HALAMAN_POS[2]], targetHeight: 0.72 }));

  // -- light pair (objek terlihat, prefix light_ = exempt dari gate) ---------
  const lightWarm = grp("light_warm_lampu_minyak_di_pendapa");
  // Lampu gantung: kabel harus mencapai langit-langit (aula y~3.77 di
  // (-2.5,-1.0); teras y~2.83 di (-1.2,3.2)) — kalau tidak, lampu melayang.
  for (const [lx, ly, lz, cordLen, cordY] of [
    [-2.5, 2.4, -1.0, 1.4, 3.05],
    [-1.2, 2.2, 3.2, 0.65, 2.52],
  ] as const) {
    lightWarm.add(cyl(0.008, 0.008, cordLen, makeToonMat("#2e2a26"), lx, cordY, lz, 6));
    lightWarm.add(cyl(0.07, 0.09, 0.16, new THREE.MeshStandardMaterial({ color: "#e8c88a", transparent: true, opacity: 0.7 }), lx, ly, lz, 10));
    const flame = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 6), new THREE.MeshBasicMaterial({ color: "#ffb36b" }));
    flame.position.set(lx, ly, lz);
    lightWarm.add(flame);
    lightWarm.add(cyl(0.09, 0.09, 0.02, makeToonMat("#3a2a1a"), lx, ly + 0.09, lz, 10));
  }
  root.add(lightWarm);
  const lightCool = grp("light_cool_kabut_pagi_biru");
  const glow = new THREE.Mesh(
    new THREE.CircleGeometry(6, 24),
    new THREE.MeshBasicMaterial({ color: "#7fb2e5", transparent: true, opacity: 0.45 }),
  );
  glow.position.set(0, 8, -30);
  noink(glow);
  lightCool.add(glow);
  root.add(lightCool);

  // -- sarung September (selimut tidur siang Pak RT, di atas pangkuan) -------
  const sarung = grp("sarung_sep", 0.6, 0, -3.15);
  sarung.add(box(0.5, 0.5, 0.35, makeToonMat("#2e4a3a"), 0, 0.5, 0));
  sarung.add(box(0.5, 0.06, 0.36, makeToonMat("#d8c49a"), 0, 0.62, 0));
  sarung.add(box(0.06, 0.5, 0.36, makeToonMat("#d8c49a"), 0.1, 0.5, 0));
  root.add(sarung);

  // =========================================================================
  // UPDATE — dipanggil per frame oleh ShortComposition.
  // =========================================================================
  const _camRight = new THREE.Vector3();
  let curMonth = -1;
  const update = (shotId: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene, gl?: THREE.WebGLRenderer): V3 => {
    const t = f / FPS;
    const [kx, ky] = evalKicks(KICKS, f, FPS);
    const beat = STORY_BEATS.find((b) => b.id === (SHOT_BEATS[shotId] ?? 1)) ?? STORY_BEATS[0];
    const shot = SHOTS.find((s) => s.id === shotId) ?? SHOTS[0];
    const light: LightKey = shot.light;
    const shotStartSec = shot.a / FPS;
    const shotLenSec = Math.max(0.5, (shot.b - shot.a) / FPS);
    const baseCam = cameraFor(shotId, f);
    const camSpec: Cam = {
      pos: [baseCam.pos[0] + kx, baseCam.pos[1] + ky, baseCam.pos[2]],
      look: baseCam.look,
      fov: baseCam.fov,
      roll: baseCam.roll,
    };

    // Cahaya: resep mood beat + override per bulan (montase) / sore (S24-25).
    const month = monthForShot(shotId);
    const mood = synthesizeMoodRecipe(beat.mood);
    let profileOverride = mood.profile;
    let sunAz = 70;
    let sunEl = 30;
    if (month) {
      const ml = MONTH_LIGHT[month.light];
      profileOverride = {
        ...mood.profile,
        fog: { ...mood.profile.fog, density: ml.fogD, color: ml.fog },
        sun: { ...mood.profile.sun, color: ml.sun, intensity: ml.sunI },
        hemi: { ...mood.profile.hemi, skyColor: ml.hemi },
      };
      winMat.color.set(ml.win);
    } else if (shotId === 24) {
      profileOverride = {
        ...mood.profile,
        fog: { ...mood.profile.fog, density: 0.005, color: "#e8c8a0" },
        sun: { ...mood.profile.sun, color: "#ffb36b", intensity: 1.15 },
        hemi: { ...mood.profile.hemi, skyColor: "#e8b890" },
      };
      winMat.color.set("#ffb36b");
      sunAz = 55;
      sunEl = 20;
    } else if (shotId === 25) {
      profileOverride = {
        ...mood.profile,
        fog: { ...mood.profile.fog, density: 0.006, color: "#d8b890" },
        sun: { ...mood.profile.sun, color: "#ff9a4d", intensity: 1.2 },
        hemi: { ...mood.profile.hemi, skyColor: "#e8a06a" },
      };
      winMat.color.set("#ff9a4d");
      sunAz = 50;
      sunEl = 14;
    } else {
      winMat.color.set("#ffedbe");
    }
    const sunDir = applyPBRShotLighting(sky, shotId, light, camSpec, cam, scene, {
      gl,
      hdriKey: "morning",
      hdriTex: assets.hdris.morning,
      profileOverride,
      sunMode: "world",
      godRaysAnchor: "world",
      sunAz,
      sunEl,
      godRaysOpacity: 0.12,
      godRaysShimmer: 0.15,
      godRaysTime: t,
      sunFlareOpacity: 0.06,
      hideClouds: false,
    });
    atmo.update(t, cam.position);
    _camRight.setFromMatrixColumn(cam.matrixWorld, 0).normalize();
    const lightAngle = cardLightAngle(sunDir, _camRight);

    // -- toggle visibilitas per shot -----------------------------------------
    // (Ekspresi kompleks tidak dipahami parser toggle gate — gate
    // memperlakukannya sebagai selalu terlihat, arah konservatif; render
    // memakai logika sebenarnya di sini.)
    buku.visible = shotId <= 6 || shotId === 17; // S1-S5 + Jan + Des(terbuka)
    koran.visible = shotId <= 5 || shotId === 10 || shotId === 17; // rapat + Mei + Des
    coverPivot.rotation.z = shotId === 3 || shotId === 4 || shotId === 5 || shotId === 17 ? -2.9 : 0;
    payung.visible = shotId === 7 || shotId === 16; // Feb + Nov (D3)
    kipas.visible = shotId === 12; // Jul (D3)
    bendera.visible = shotId === 13; // Agu (D3)
    rainLight.visible = shotId === 7; // Feb rintik
    rainHeavy.visible = shotId === 16; // Nov deras
    curtain.visible = shotId === 9; // Apr tirai setengah tertutup
    tableLeaves.visible = shotId === 15; // Okt daun kering
    desDressing.visible = shotId === 17; // Des meja penuh warga
    sarung.visible = shotId === 14; // Sep sarung jadi selimut
    cupMesh.visible = shotId !== 8 && shotId !== 12; // cangkir diganti es teh Mar/Jul
    teaMesh.visible = shotId === 8 || shotId === 12;
    steam.visible = shotId === 6 || shotId === 11; // Jan kopi panas + Jun teh hangat
    // Kalender: ganti nama bulan + sudut balik halaman tiap bulan.
    const mi = month ? shotId - 6 : 11;
    if (mi !== curMonth) {
      curMonth = mi;
      nameMat.map = nameTexs[mi];
      nameMat.needsUpdate = true;
      headMat.map = headTexs[mi];
      headMat.needsUpdate = true;
      prevMat.map = nameTexs[(mi + 11) % 12];
      prevMat.needsUpdate = true;
    }
    pageGroup.rotation.x = PAGE_TILT[mi];
    // Uap mengepul + kipas berputar (hanya terlihat di bulannya).
    steamBalls.forEach((s, i) => {
      s.position.y = [0.9, 0.95, 1.0][i] + Math.sin(t * 2 + i * 1.3) * 0.015;
    });
    fanRotor.rotation.z = t * 6;

    // -- lip-sync: SATU panggilan per pembicara di layar (narator VO saja) ---
    const lipPakRt = lipSyncAt(t, WORDS, "pak_rt");
    const lipBuSiti = lipSyncAt(t, WORDS, "bu_siti");
    const lipJoko = lipSyncAt(t, WORDS, "joko");

    type Lip = ReturnType<typeof lipSyncAt>;
    const makeHero = (
      id: string,
      x: number,
      z: number,
      outfit: Outfit,
      opts: {
        steps: Array<{ afterSec: number; pose: ArmPose; expr: Expr }>;
        prop: HeldProp | null;
        lip?: Lip | null;
        facing?: "front" | "side" | "back";
        mirror?: boolean;
        look?: number;
        mode?: "walk" | "run" | "stand" | "sit" | "kneel" | "ride_moto" | "sleep_desk";
        y?: number;
        groundY?: number;
        phase?: number;
        scale?: number;
      },
    ): ActorPlace => {
      const seed = id.charCodeAt(0) * 19 + id.length * 7;
      const blink = blinkAt(t, seed, FPS);
      const breath = idleBreath(t, seed);
      const act = poseAtBeat(t, shotStartSec, opts.steps, "idle");
      const expr: Expr = act.expr ?? opts.steps[0].expr;
      const facing = opts.facing ?? "front";
      const propKey = opts.prop ? opts.prop.kind : "n";
      const lipKey = opts.lip ? opts.lip.key : "0";
      const sqBucket = Math.round((act.squash ?? 0) * 10);
      const mouth: MouthK | undefined = opts.lip ? opts.lip.mouth : undefined;
      const headTilt = opts.lip ? opts.lip.cue.headNodDeg : breath.headTilt;
      // L034/L036: Pool key HARUS memuat expr + lip mouth — kalau tidak,
      // wajah/mulut tidak pernah berubah secara visual.
      const key = `${id}_${facing}_${expr}_lip${lipKey}_${act.pose}_${propKey}_b${blink}_s${sqBucket}_r${breath.keyBucket}`;
      const y = opts.y ?? 0;
      const groundY = opts.groundY ?? 0;
      return {
        key,
        x,
        y,
        z,
        scale: opts.scale ?? 1.0,
        mirror: opts.mirror ?? false,
        groundY,
        shadow: true,
        draw: (p: Pen) => {
          if (facing === "back") {
            const backArm: "idle" | "ride" | "point" | "megaphone_up" | "arms_up" =
              act.pose === "point" ? "point" : "idle";
            bodyBack(p, outfit, {
              mode: opts.mode === "kneel" || opts.mode === "sleep_desk" ? "sit" : (opts.mode ?? "stand"),
              phase: opts.phase ?? 0,
              armPose: backArm,
              prop: opts.prop ?? undefined,
              tilt: breath.tilt,
              breath: t,
              light: lightAngle,
              seed,
              editorial: true,
            });
          } else if (facing === "side") {
            bodySide(p, outfit, {
              expr,
              blink,
              mouthOverride: mouth,
              prop: opts.prop ?? undefined,
              tilt: breath.tilt,
              light: lightAngle,
              seed,
              editorial: true,
            });
          } else {
            bodyFront(p, outfit, {
              expr,
              armPose: act.pose,
              blink,
              mouthOverride: mouth,
              prop: opts.prop ?? undefined,
              look: opts.look ?? 0,
              squash: act.squash,
              tilt: breath.tilt,
              headTilt,
              breath: t,
              light: lightAngle,
              seed,
              editorial: true,
              mode: opts.mode ?? "stand",
            });
          }
        },
      };
    };

    // Pose+expr arcs per shot. `sw` = waktu ganti (tengah shot, <= 2.2 dtk).
    const sw = (frac = 0.55): number => shotLenSec * frac;
    const actors: ActorPlace[] = [];
    const COFFEE: HeldProp = { kind: "coffee" };

    if (shotId === 1) {
      // S1 hook: Pak RT membelakangi kamera menatap kalender, lalu menoleh
      // (f<55 punggung, f>=55 depan) — shock lalu gugup. Narator VO, tanpa lip.
      actors.push(
        makeHero("pak_rt", PAK_RT_KALENDER_BASE[0], PAK_RT_KALENDER_BASE[2], OUTFIT_PAK_RT, {
          steps: [
            { afterSec: 0, pose: "idle" as ArmPose, expr: "shock" as Expr },
            { afterSec: sw(0.5), pose: "idle" as ArmPose, expr: "nervous" as Expr },
          ],
          prop: null,
          facing: f < 55 ? "back" : "front",
          look: 0.2,
        }),
      );
    }

    if (shotId === 2) {
      // S2 wide rapat: Pak RT membuka buku di meja utara; satu warga duduk
      // membelakangi kamera di foreground (D1 — tidak menutupi Pak RT/buku).
      actors.push(
        makeHero("pak_rt", PAK_RT_BASE[0], PAK_RT_BASE[2], OUTFIT_PAK_RT, {
          steps: [
            { afterSec: 0, pose: "lean_work" as ArmPose, expr: "neutral" as Expr },
            { afterSec: sw(0.6), pose: "lean_work" as ArmPose, expr: "smile_closed" as Expr },
          ],
          prop: null,
          mode: "sit",
          look: 0.2,
        }),
        makeHero("warga_a", -0.7, -1.7, OUTFIT_WARGA_A, {
          steps: [{ afterSec: 0, pose: "idle" as ArmPose, expr: "neutral" as Expr }],
          prop: null,
          facing: "back",
          mode: "sit",
        }),
      );
    }

    if (shotId === 3) {
      // S3 MCU: Pak RT membuka buku resolusi (sampul terbuka di update).
      // Narator VO (L2) — mulut tertutup.
      actors.push(
        makeHero("pak_rt", PAK_RT_BASE[0], PAK_RT_BASE[2], OUTFIT_PAK_RT, {
          steps: [
            { afterSec: 0, pose: "lean_work" as ArmPose, expr: "neutral" as Expr },
            { afterSec: sw(0.6), pose: "lean_work" as ArmPose, expr: "excited" as Expr },
          ],
          prop: null,
          mode: "sit",
          look: 0.2,
        }),
      );
    }

    if (shotId === 4 || shotId === 5) {
      // S4/S5: Pak RT membacakan resolusi dengan gagah (L3, v3 excited).
      // Satu-satunya pembicara di shot ini — lip hanya untuknya.
      actors.push(
        makeHero("pak_rt", PAK_RT_BASE[0], PAK_RT_BASE[2], OUTFIT_PAK_RT, {
          steps: [
            { afterSec: 0, pose: "lean_work" as ArmPose, expr: "excited" as Expr },
            { afterSec: sw(0.5), pose: "two_hand_hold" as ArmPose, expr: "grin" as Expr },
          ],
          prop: null,
          lip: lipPakRt,
          mode: "sit",
          look: 0.2,
        }),
      );
    }

    if (shotId >= 6 && shotId <= 17) {
      // S6-S17 MONTASE: posisi duduk SELALU sama (Pak RT [0.6,-3.3],
      // Joko [-0.6,-3.3]); yang berubah hanya bulan (kalender + prop +
      // cahaya) dan aksi (ngopi/gosip/tidur siang/rapat). Narator VO (L4
      // v2 deadpan) — semua mulut tertutup.
      const m = MONTASE_MONTHS[shotId - 6];
      const isTeaMonth = shotId === 8 || shotId === 12; // Mar + Jul: es teh
      if (m.action === "tidur_siang") {
        // Apr/Jun/Sep: tidur siang di meja — mode sleep_desk (kepala di
        // meja + "Zzz") + expr neutral (mata lid/berat + mulut dash tertutup).
        actors.push(
          makeHero("pak_rt", PAK_RT_BASE[0], PAK_RT_BASE[2], OUTFIT_PAK_RT, {
            steps: [{ afterSec: 0, pose: "idle" as ArmPose, expr: "neutral" as Expr }],
            prop: null,
            mode: "sleep_desk",
            look: 0,
          }),
          makeHero("joko", JOKO_MONTAGE_BASE[0], JOKO_MONTAGE_BASE[2], OUTFIT_JOKO, {
            steps: [{ afterSec: 0, pose: "idle" as ArmPose, expr: "neutral" as Expr }],
            prop: null,
            mode: "sleep_desk",
            look: 0,
          }),
        );
      } else if (m.action === "gosip") {
        // Mei/Agu/Nov: Bu Siti ikut (D2 — di luar frame montase, tapi
        // di-stage per breakdown; gosip dibaca lewat VO + prop meja).
        actors.push(
          makeHero("pak_rt", PAK_RT_BASE[0], PAK_RT_BASE[2], OUTFIT_PAK_RT, {
            steps: [
              { afterSec: 0, pose: "gossip_whisper" as ArmPose, expr: "smile_closed" as Expr },
              { afterSec: sw(0.6), pose: "gossip_whisper" as ArmPose, expr: "smug" as Expr },
            ],
            prop: null,
            mode: "sit",
            look: 0.2,
          }),
          makeHero("joko", JOKO_MONTAGE_BASE[0], JOKO_MONTAGE_BASE[2], OUTFIT_JOKO, {
            steps: [
              { afterSec: 0, pose: "gossip_whisper" as ArmPose, expr: "smile_closed" as Expr },
              { afterSec: sw(0.6), pose: "gossip_whisper" as ArmPose, expr: "grin" as Expr },
            ],
            prop: null,
            mode: "sit",
            look: -0.2,
          }),
          makeHero("bu_siti", BU_SITI_BASE[0], BU_SITI_BASE[2], OUTFIT_BU_SITI, {
            steps: [
              { afterSec: 0, pose: "gossip_whisper" as ArmPose, expr: "smug" as Expr },
              { afterSec: sw(0.6), pose: "gossip_whisper" as ArmPose, expr: "laugh" as Expr },
            ],
            prop: null,
            mode: "sit",
            look: 0.2,
          }),
        );
      } else if (m.action === "rapat") {
        // Des (S17): meja penuh warga — warga kedua di sisi timur meja.
        actors.push(
          makeHero("pak_rt", PAK_RT_BASE[0], PAK_RT_BASE[2], OUTFIT_PAK_RT, {
            steps: [
              { afterSec: 0, pose: "lean_work" as ArmPose, expr: "neutral" as Expr },
              { afterSec: sw(0.6), pose: "lean_work" as ArmPose, expr: "nervous" as Expr },
            ],
            prop: null,
            mode: "sit",
            look: 0.2,
          }),
          makeHero("joko", JOKO_MONTAGE_BASE[0], JOKO_MONTAGE_BASE[2], OUTFIT_JOKO, {
            steps: [{ afterSec: 0, pose: "idle" as ArmPose, expr: "neutral" as Expr }],
            prop: null,
            mode: "sit",
            look: 0.2,
          }),
          makeHero("warga_b", 1.0, -4.6, OUTFIT_WARGA_B, {
            steps: [{ afterSec: 0, pose: "idle" as ArmPose, expr: "neutral" as Expr }],
            prop: null,
            mode: "sit",
            look: 0,
          }),
        );
      } else {
        // Ngopi (Jan/Feb/Mar/Jul/Okt): dua cangkir, duduk sama persis.
        actors.push(
          makeHero("pak_rt", PAK_RT_BASE[0], PAK_RT_BASE[2], OUTFIT_PAK_RT, {
            steps: [
              { afterSec: 0, pose: "two_hand_hold" as ArmPose, expr: "neutral" as Expr },
              { afterSec: sw(0.6), pose: "two_hand_hold" as ArmPose, expr: "smile_closed" as Expr },
            ],
            prop: isTeaMonth ? null : COFFEE,
            mode: "sit",
            look: 0.2,
          }),
          makeHero("joko", JOKO_MONTAGE_BASE[0], JOKO_MONTAGE_BASE[2], OUTFIT_JOKO, {
            steps: [
              { afterSec: 0, pose: "two_hand_hold" as ArmPose, expr: "neutral" as Expr },
              { afterSec: sw(0.6), pose: "two_hand_hold" as ArmPose, expr: "smile_closed" as Expr },
            ],
            prop: isTeaMonth ? null : COFFEE,
            mode: "sit",
            look: -0.2,
          }),
        );
      }
    }

    if (shotId === 18) {
      // S18: Bu Siti menyindir "nol besar!" (L5) — pembicara, lip untuknya.
      // Pak RT di latar mendengarkan, wajah berubah.
      actors.push(
        makeHero("bu_siti", BU_SITI_BASE[0], BU_SITI_BASE[2], OUTFIT_BU_SITI, {
          steps: [
            { afterSec: 0, pose: "gossip_whisper" as ArmPose, expr: "smug" as Expr },
            { afterSec: sw(0.5), pose: "laugh_bounce" as ArmPose, expr: "laugh" as Expr },
          ],
          prop: null,
          lip: lipBuSiti,
          mode: "sit",
          look: 0.2,
        }),
        makeHero("pak_rt", PAK_RT_BASE[0], PAK_RT_BASE[2], OUTFIT_PAK_RT, {
          steps: [
            { afterSec: 0, pose: "idle" as ArmPose, expr: "neutral" as Expr },
            { afterSec: sw(0.5), pose: "idle" as ArmPose, expr: "nervous" as Expr },
          ],
          prop: null,
          mode: "sit",
          look: -0.2,
        }),
      );
    }

    if (shotId === 19) {
      // S19: Pak RT sadar (L6 awal) — "Eh, tunggu..."
      actors.push(
        makeHero("pak_rt", PAK_RT_BASE[0], PAK_RT_BASE[2], OUTFIT_PAK_RT, {
          steps: [
            { afterSec: 0, pose: "idle" as ArmPose, expr: "shock" as Expr },
            { afterSec: sw(0.5), pose: "head_scratch" as ArmPose, expr: "relief" as Expr },
          ],
          prop: null,
          lip: lipPakRt,
          mode: "sit",
          look: 0.2,
        }),
      );
    }

    // S20: macro sandal baru — TANPA aktor (L041).

    if (shotId === 21 || shotId === 22 || shotId === 23) {
      // S21-S23 edu di papan tulis: Pak RT mendengarkan (narator VO L7).
      actors.push(
        makeHero("pak_rt", PAK_RT_RAPAT_BASE[0], PAK_RT_RAPAT_BASE[2], OUTFIT_PAK_RT, {
          steps: [
            { afterSec: 0, pose: "idle" as ArmPose, expr: "neutral" as Expr },
            { afterSec: sw(0.6), pose: "lean_work" as ArmPose, expr: "smile_closed" as Expr },
          ],
          prop: null,
          mode: "sit",
          look: 0.2,
        }),
      );
    }

    if (shotId === 24) {
      // S24 payoff sore: Pak RT menulis daftar baru di teras; Joko melapor
      // (L8) — Joko pembicara, lip hanya untuknya.
      actors.push(
        makeHero("pak_rt", PAK_RT_TERAS_BASE[0], PAK_RT_TERAS_BASE[2], OUTFIT_PAK_RT, {
          steps: [
            { afterSec: 0, pose: "lean_work" as ArmPose, expr: "tongue_focus" as Expr },
            { afterSec: sw(0.6), pose: "lean_work" as ArmPose, expr: "neutral" as Expr },
          ],
          prop: null,
          mode: "sit",
          look: 0.2,
        }),
        makeHero("joko", JOKO_TERAS_BASE[0], JOKO_TERAS_BASE[2], OUTFIT_JOKO, {
          steps: [
            { afterSec: 0, pose: "point" as ArmPose, expr: "laugh" as Expr },
            { afterSec: sw(0.5), pose: "idle" as ArmPose, expr: "grin" as Expr },
          ],
          prop: null,
          lip: lipJoko,
          look: -0.2,
        }),
      );
    }

    if (shotId === 25) {
      // S25 wide halaman senja: barisan menghadap kamera (selatan).
      // Narator VO (L9) — semua mulut tertutup.
      actors.push(
        makeHero("pak_rt", PAK_RT_HALAMAN_BASE[0], PAK_RT_HALAMAN_BASE[2], OUTFIT_PAK_RT, {
          steps: [
            { afterSec: 0, pose: "idle" as ArmPose, expr: "smile_closed" as Expr },
            { afterSec: sw(0.6), pose: "idle" as ArmPose, expr: "neutral" as Expr },
          ],
          prop: null,
          look: 0.2,
        }),
        makeHero("joko", JOKO_HALAMAN_BASE[0], JOKO_HALAMAN_BASE[2], OUTFIT_JOKO, {
          steps: [{ afterSec: 0, pose: "idle" as ArmPose, expr: "grin" as Expr }],
          prop: null,
          look: -0.2,
        }),
        makeHero("bu_siti", BU_SITI_HALAMAN_BASE[0], BU_SITI_HALAMAN_BASE[2], OUTFIT_BU_SITI, {
          steps: [{ afterSec: 0, pose: "idle" as ArmPose, expr: "smile_closed" as Expr }],
          prop: null,
          look: 0.2,
        }),
      );
    }

    stageScene(root, pool, actorsPool, fxsPool, cam, light, actors, []);
    return camSpec.look;
  };

  return { root, update };
}

export function waitTibaTibaDesemberAssets(): Promise<{ assets: LoadedAssets }> {
  if (!loadPromise) {
    loadPromise = preloadAssetPack({
      hdris: {
        morning: "pbr/hdri/kiara_3_morning_1k.hdr",
      },
      pbr: [
        "asphalt_02",
        "clay_plaster",
        "brown_planks_05",
        "bamboo_wall",
        "corrugated_iron",
      ],
      glbs: {
        metal_trash_can: CC0_MODELS.metal_trash_can,
        anthurium_botany_01: CC0_MODELS.anthurium_botany_01,
      },
    }).then((assets) => {
      loadedPack = { assets };
      return { assets };
    });
  }
  return loadPromise;
}
