// world.ts — Tawaran yang Menghina (EPISODE 3 season C "Anak yang Difitnah",
// Fase 1 build, 2026-12-11). SATU set: WARUNG sore (SET BARU) + jalan
// depan warung + lot hero.
//
// LAYOUT (dunia BARU total — aturan user 2026-12-05; SitePlan di-roll
// Fase 1 via plan_site.mjs: typology kampung_pasar_tradisional +
// kampung_betawi_pinggir_kota, seed 173977, street variable_width 46 m,
// alley 5 m, edges houses|kali, hero lot LEFT z -3,5, staging north,
// vista house [8, 0, -28], light pair "lampu petromak los pasar" /
// "langit senja ungu", signatures gerobak_dorong_parkir /
// lapak_terpal_biru / spanduk_acara_warga):
//   Warung (bespoke) x -7,4..-2,6, z -16,0..-12,2, pusat [-4,8, 0, -14,0]
//   (= WARUNG_POS story.ts). Etalase di dalam depan selatan, bangku
//   ibu-ibu di teras selatan (z -11,0), jalan depan warung z -11,0..-3,0
//   (Adi + keranjang + kerupuk jatuh), sudut warung (telepon) di dalam
//   teras selatan-barat. Semua posisi aktor/prop dibaca dari story.ts
//   (single source of truth) KECUALI koreksi terukur di bawah.
//
// KOREKSI vs story.ts (diukur dari replay headless out/replay_tawaran.mjs
// terhadap street hasil roll — BUKAN estimasi):
//   1. WARUNG MENGGANTIKAN RUMAH b2: story WARUNG_POS [-4,8, -14,0]
//      jatuh DI DALAM rumah generated b2 (x -9,07..-3,76, z -15,60..-9,33
//      — replay: "gh_street_tawaran_yang_menghina_b2"). Solusi (kelas
//      yang sama dengan geseran shell penutup, tapi di sini plot-nya
//      yang dipakai): b2 DISEMBUNYIKAN (visible=false — ia ADALAH plot
//      warung; warung bespoke dibangun di slot itu, bukan menabrak
//      rumah tetangga), dan warung mengisi plot b2: kios utama
//      x -7,4..-2,6, z -16,0..-12,2 + ruang belakang barat
//      x -9,0..-7,4, z -15,5..-12,5 + halaman samping selatan
//      (tumpukan kayu, jemuran, lapak terpal). Rumah tetangga b1
//      (z -22,24..-15,70) dan b3 (z -0,02..6,64) tetap berdiri; lot
//      hero (z -6,6..-0,4) tetap kosong sebagai halaman samping —
//      gerobak dorong parkir di sana.
//   2. MUKA SELATAN TERBUKA (tiang sudut + pagar bambu rendah y 0..0,45
//      saja, bukan dinding): SEMUA kamera speakerCloseShot duduk di
//      SELATAN subjek (z + dist) — dinding selatan akan menutup Bu
//      Ratna telp [-4,6, -13,0] di S16–S18 (ray kamera S17
//      [-5,6, 1,37, -11,15] -> kepala [-4,6, 1,29, -13,0] melintasi
//      z -12,2 di y ~1,33). Teras selatan beratap (overhang sampai
//      z -11,1) + 2 tiang sudut.
//   3. MUKA TIMUR TERBUKA (counter + etalase, tanpa tiang tegak):
//      tiang tegak di x -2,0 akan berdiri TEPAT di belakang kepala Adi
//      di S1 (kamera [0,5, 1,6, -7,5] -> Adi [-2,0, 1,25, -11,0] —
//      tiang x -2,0, z -12,6 segaris di belakangnya = "tiang tumbuh
//      dari kepala"). Overhang timur disangga braket miring dari balok
//      atas, BUKAN tiang.
//   4. KERANJANG_POS y 0,3 (story) -> dipakai x/z-nya; y dikoreksi 0,13
//      (alas keranjang di tanah, bukan melayang 0,17 m).
//   5. SANDAL ADI di tanah di depan kakinya [-2,15/-1,85, 0, -10,55]
//      (dilepas saat berhenti jualan di depan warung — anak kampung
//      jualan; Mint GLB biru, pola Ep1).
//
// ZERO SHAKE (user 2026-12-10 23:07 WIB): KICKS=[] di story.ts; di sini
// kx=ky=0 — kamera locked. (handheldSway ±0,006 m di dalam
// speakerCloseShot/driftCam adalah drift organik grammar kamera, bukan
// kick; tidak ada Kick yang dievaluasi di file ini.)
// LIGHT (user 2026-12-09 22:46 WIB + root fix 2026-12-11 08:03 WIB):
// SORE golden hour — matahari BARAT rendah (sunAz 270, sunEl 28, dari
// ATAS, TIDAK PERNAH dari tanah). Sinar eksplisit HANYA cone
// createLightBeam dari celah NYATA (bukan plane — plane dibaca kotak +
// tembus atap, [LIGHT_RAY_PLANE]): 2 dari sela atap barat (celah
// y 2,6..3,1 antara puncak dinding barat dan atap seng, miring 28°
// ke bawah-timur ke lantai, sejajar arah matahari) + 1 dari sisi
// barat terbuka di bawah overhang selatan ke lantai teras. Opacity
// 0,10 (batas 0,06–0,14), debu HANYA di dalam beam (helper). Beam
// TIDAK motong atap/dinding: interior utara/selatan lewat di utara /
// selatan counter (counter membayangi lantai tengah — di sana memang
// TIDAK ada beam), beam teras mendarat di tepi patch cahaya di kaki
// Adi. Built-in sunRays core DIMATIKAN (disableGodRays) — cone 6 m
// core yang di-anchor dekat target akan menembus atap kios di shot
// interior. Petromak (light pair warm) menyala di depan warung;
// langit senja ungu (light pair cool) di sky rig. Malam
// sodium_vapor_night TIDAK dipakai episode ini.
// TEKSTUR: semua objek terlihat bertekstur (props.ts); tidak ada
// low-poly flat. Baju Adi BIRU (#1c5fa8) — kontinuitas Ep1. Ibu kedua
// (penyimpan kerupuk) dibedakan dari ibu gosip lewat pakaian (hijau
// sage + hijab biru + keranjang belanja, vs ungu + hijab coklat).
//   6. ETALASE MENGHALANGI S16–S18 (FIX 2026-12-11 [MUS-S17] —
//      ditemukan koordinator di proof-stills cloud s_1357/s_1451 +
//      pre-viz lokal f1282): etalase [-4,2, -12,5] (tiang y 0..1,3,
//      palang atas y 1,30..1,36) berdiri 0,5 m DI DEPAN Bu Ratna telp
//      [-4,6, -13,0] — SEMUA kamera selatan (speakerCloseShot, z +
//      dist) melihat palang/tiang TEPAT di wajah (S16: palang di mata,
//      S17: tiang barat di sisi kanan wajah + HP terkubur, S18: palang
//      di hidung/mulut) karena palang setinggi mulut dan 0,5 m di depan
//      kepala: dari selatan sudut pisahnya < radius wajah untuk SEMUA
//      jarak/tinggi. Perbaikan: kamera S16–S18 dipindah ke BARAT /
//      BARAT-LAUT di dalam kios (story.ts case 16–18, driftCam
//      eksplisit) — etalase jatuh di belakang Bu Ratna, sudut pisah
//      sudut NW-nya 6,4–8,8° vs radius wajah 4,7–6,5°. S16 ikut
//      diperbaiki (cacat yang sama, tidak masuk proof set 9 frame).
//      Aktor TIDAK pindah (S16–S18 tetap di BU_RATNA_TELP_POS); yang
//      pindah hanya kamera. Aktor 2D billboard menghadap kamera, jadi
//      wajah tetap front-facing dari barat.
// KARAKTER tidak pernah terhalang: tidak ada tiang/papan di antara
// kamera story.ts dan subjek (lihat koreksi 2–3, 6; pagar bambu selatan
// rendah 0,45 m; spanduk y >= 2,6 di atas semua kepala).
// TRANSISI: 1 set — semua dissolve (Rule B, di story.ts SHOTS).
//
// SitePlan: DI-ROLL (site.ts, seed 173977) dan DIPAKAI di sini
// (createVillageStreet site: SITE_PLAN + vista + light pair + 3
// signature). Jangan copy dunia ini ke episode lain.
import * as THREE from "three";
import { LoadedAssets, preloadAssetPack } from "../../core/assets";
import { createModularBuilding, createVillageStreet } from "../../core/architecture";
import { createMoodAtmosphere } from "../../core/atmosphere";
import {
  Pool,
  Actor,
  ActorPlace,
  Fx,
  createVillageCrowd,
  stageScene,
  lipSyncAt as speechLipAt,
  cardLightAngle,
} from "../../core/cast";
import { createMakeHero } from "../../core/hero";
import { Pen, rrect } from "../../core/toon";
import { createHorizonEnvironment } from "../../core/horizon";
import { LightKey } from "../../core/lights";
import { synthesizeMoodRecipe } from "../../core/sceneBlueprint";
import { SITE_PLAN } from "./site";
import { applyPBRShotLighting, createLightBeam, createSkyRig, updateLightBeam } from "../../core/worldHelpers";
import { StoryWorld } from "../../core/ShortComposition";
import { Cam, FPS, V3 } from "../../core/camera";
import { placeCC0Model } from "../../core/glbRegistry";
import { defineHeroProp } from "../../core/heroProps";
import { ctex } from "../../core/paint";
import { canvasToPBRMaps, makePBRMat } from "../../core/pbr";
import {
  SHOTS,
  WORDS,
  cameraFor,
  WARUNG_POS,
  ETALASE_POS,
  BU_RATNA_POS,
  BU_RATNA_TELP_POS,
  ADI_POS,
  KERANJANG_POS,
  KERUPUK_JATUH_POS,
  IBU_POS,
  IBU_SIMPAN_POS,
  PAK_RT_POS,
  AMPLOP_POS,
  HP_POS,
  JALAN_POS,
} from "./story";
import {
  createAmplopDamai,
  createHpDiTelinga,
  createKerupukScatter,
  createKerupukSimpan,
  createKeranjangKerupuk,
  createKeranjangBelanja,
  createEtalaseWarung,
  createBangkuWarung,
  createRakDagangan,
  createToplesKerupuk,
  createBungkusDagangan,
  createSpandukAcara,
  createPapanWarung,
  createGerobakDorong,
  createLapakTerpalBiru,
  createPetromak,
  createTumpukanKayu,
  createJemuran,
  woodMat,
} from "./props";

// ---------------------------------------------------------------- assets ---

let loadPromise: Promise<{ assets: LoadedAssets }> | null = null;
let loadedPack: { assets: LoadedAssets } | null = null;

export function waitTawaranYangMenghinaAssets(): Promise<{ assets: LoadedAssets }> {
  if (!loadPromise) {
    loadPromise = preloadAssetPack({
      hdris: {
        day: "pbr/hdri/bambanani_sunset_1k.hdr",
      },
      pbr: [
        "concrete_moss", "clay_plaster", "brown_planks_05", "corrugated_iron",
        "brick_moss_001", "bamboo_wall", "asphalt_02",
      ],
      glbs: {
        // Mint rubber flip-flops — direct path (NOT CC0_MODELS: registry
        // auto-generated untuk Poly Haven + AmbientCG saja; CC0
        // terverifikasi, lihat public/pbr/LICENSES.md). Keputusan FINAL
        // user 2026-12-10 13:56 WIB: jepit karet BIRU Mint; JANGAN silver
        // slide / 3DAssets Flip Flop Pair.
        flipflops: "models/mint/rubber-flip-flops/rubber-flip-flops.glb",
      },
    }).then((assets) => {
      loadedPack = { assets };
      return loadedPack;
    });
  }
  return loadPromise;
}

// ------------------------------------------------------------------ moods ---

// SATU mood sore golden hour (ditandai cahaya, bukan timeJump).
const SORE = { timeOfDay: "golden" as const, weather: "clear" as const, tone: "warm" as const, hasWarmSource: true };

// --------------------------------------------------------------- outfits ---
// Gender declared on every speaking hero (qa_cast_gender).
// Adi BIRU (#1c5fa8) — kontinuitas Ep1, fakta visual lawan saksi palsu.
// Ibu gosip (ungu + hijab coklat) vs ibu kedua/penyimpan (hijau sage +
// hijab biru + keranjang belanja) — DIBEDAKAN visual, jangan tertukar.

const OUTFIT_BU_RATNA = {
  jacket: "#6e2f3e", collar: "#ede3ce", dress: "#7a4a5a", pants: "#2b2b2b", boots: "#382b24",
  skin: "#e8b98d", hair: "#241d1a", hairStyle: "bob" as const,
  hat: "hijab" as const, hatCol: "#4a2e3e",
  build: "adult" as const, gender: "female" as const,
};
const OUTFIT_ADI = {
  jacket: "#1c5fa8", collar: "#ffffff", pants: "#3a3a3a", boots: "#2a2018",
  skin: "#e8b98d", hair: "#1c191d", hairStyle: "short" as const,
  build: "kid" as const, gender: "male" as const,
};
const OUTFIT_PAK_RT = {
  jacket: "#7a2e35", collar: "#ede3ce", pants: "#26221e", boots: "#1f1813",
  skin: "#e8b98d", hair: "#1c191d", hairStyle: "sidepart" as const,
  hat: "peci" as const, hatCol: "#26221e", moustache: "#1e1a18",
  stubble: true, build: "stout" as const, gender: "male" as const,
};
const OUTFIT_IBU_GOSIP = {
  jacket: "#5a3a6a", collar: "#ede3ce", dress: "#6a4a7a", pants: "#2b2b2b", boots: "#382b24",
  skin: "#e8b98d", hair: "#241d1a", hairStyle: "bob" as const,
  hat: "hijab" as const, hatCol: "#8a6a42",
  build: "adult" as const, gender: "female" as const,
};
const OUTFIT_IBU_SIMPAN = {
  jacket: "#3b6549", collar: "#ede3ce", dress: "#4a7a5a", pants: "#2b2b2b", boots: "#382b24",
  skin: "#d8a87e", hair: "#3a3a3a", hairStyle: "bob" as const,
  hat: "hijab" as const, hatCol: "#295369",
  build: "adult" as const, gender: "female" as const,
};

// ------------------------------------------------------------ held props ---
// 2D-welded ONLY (V3.3_HANDHELD_2D_ONLY). Keranjang di tangan Adi,
// amplop damai di tangan Bu Ratna (S1/S2/S6 — macro S3 pakai model 3D),
// HP di telinga Bu Ratna (stock kind "phone" + pose head_scratch,
// preseden harbolnas) — semuanya gambar 2D menempel di pergelangan,
// bukan 3D.

const KERANJANG_HP_PROP = {
  kind: "custom" as const,
  draw(p: Pen, hx: number, hy: number, u: number) {
    // Keranjang anyaman miring + 3 kerupuk di atasnya.
    p.poly(
      [[hx - 13 * u, hy - 8 * u], [hx + 13 * u, hy - 8 * u], [hx + 9 * u, hy + 12 * u], [hx - 9 * u, hy + 12 * u]],
      "#c8a86a", 2 * u,
    );
    p.stroke([[hx - 13 * u, hy - 2 * u], [hx + 13 * u, hy - 2 * u]], 1.5 * u, "#a8824a");
    p.stroke([[hx - 11 * u, hy + 5 * u], [hx + 11 * u, hy + 5 * u]], 1.5 * u, "#a8824a");
    p.ell(hx - 6 * u, hy - 11 * u, 5 * u, 2.5 * u, "#f2e3c0", 1 * u);
    p.ell(hx + 2 * u, hy - 12 * u, 5 * u, 2.5 * u, "#f2e3c0", 1 * u);
    p.ell(hx + 8 * u, hy - 10 * u, 4 * u, 2 * u, "#e8cf9a", 1 * u);
    p.poly(rrect(hx - 14 * u, hy - 10 * u, hx + 14 * u, hy - 6 * u, 2 * u), "#8a6a42", 0);
  },
};

const AMPLOP_HP_PROP = {
  kind: "custom" as const,
  draw(p: Pen, hx: number, hy: number, u: number) {
    // Amplop damai di tangan: kertas krem + lipatan + ujung uang hijau
    // mengintip dari atas. Jari Adi TIDAK menyentuhnya (hanya tangan
    // Bu Ratna yang memegang — penolakan terbaca dari gambar).
    p.poly(rrect(hx - 13 * u, hy - 10 * u, hx + 13 * u, hy + 8 * u, 2 * u), "#f2e8d0", 2 * u);
    p.stroke([[hx - 13 * u, hy - 1 * u], [hx + 13 * u, hy - 1 * u]], 1.2 * u, "#a89878");
    p.stroke([[hx, hy - 10 * u], [hx, hy + 8 * u]], 1.2 * u, "#a89878");
    p.poly([[hx - 13 * u, hy - 10 * u], [hx + 13 * u, hy - 10 * u], [hx, hy + 2 * u]], "#e8dcbc", 1 * u);
    p.poly(rrect(hx - 10 * u, hy - 16 * u, hx + 10 * u, hy - 10 * u, 1 * u), "#2e6b4a", 0);
    p.dot(hx, hy - 13 * u, 2 * u);
  },
};

const HP_HP_PROP = { kind: "phone" as const };

// ------------------------------------------- textured material helpers ---

function plasterMat(key: string, col: string): THREE.MeshStandardMaterial {
  const tex = ctex(`taw_plaster_${key}`, 128, 128, (g, r) => {
    g.fillStyle = col;
    g.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 180; i++) {
      g.globalAlpha = 0.12 + r() * 0.3;
      g.fillStyle = r() < 0.5 ? "#8a7a5a" : "#ffffff";
      g.beginPath();
      g.arc(r() * 128, r() * 128, 0.8 + r() * 2.4, 0, 7);
      g.fill();
    }
    g.globalAlpha = 1;
  });
  const triplet = canvasToPBRMaps(`taw_plaster_${key}`, tex);
  return makePBRMat({ key: `taw_plasterm_${key}`, color: col, triplet, roughness: 0.9 });
}

function brickMat(key: string): THREE.MeshStandardMaterial {
  const tex = ctex(`taw_brick_${key}`, 256, 128, (g, r) => {
    g.fillStyle = "#8a6a5a";
    g.fillRect(0, 0, 256, 128);
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 4; col++) {
        const x = col * 64 + (row % 2 === 0 ? 0 : 32);
        g.fillStyle = ["#a85c40", "#96603c", "#b06a48"][((row * 4 + col) % 3)];
        g.fillRect(x + 2, row * 32 + 2, 60, 28);
      }
    }
    for (let i = 0; i < 300; i++) {
      g.globalAlpha = 0.08 + r() * 0.18;
      g.fillStyle = r() < 0.5 ? "#5d3a22" : "#d8a078";
      g.fillRect(r() * 256, r() * 128, 1 + r() * 2, 1 + r() * 2);
    }
    g.globalAlpha = 1;
  });
  const triplet = canvasToPBRMaps(`taw_brick_${key}`, tex);
  return makePBRMat({ key: `taw_brickm_${key}`, color: "#a85c40", triplet, roughness: 0.9 });
}

function sengMat(key: string, col: string): THREE.MeshStandardMaterial {
  const tex = ctex(`taw_seng_${key}`, 256, 128, (g, r) => {
    g.fillStyle = col;
    g.fillRect(0, 0, 256, 128);
    // Corrugated ridges (vertical stripes).
    for (let x = 0; x < 256; x += 16) {
      g.globalAlpha = 0.35;
      g.fillStyle = "#ffffff";
      g.fillRect(x, 0, 4, 128);
      g.globalAlpha = 0.35;
      g.fillStyle = "#3a3a3a";
      g.fillRect(x + 8, 0, 4, 128);
    }
    // Rust freckles (old warung roof — not new zinc).
    for (let i = 0; i < 260; i++) {
      g.globalAlpha = 0.1 + r() * 0.3;
      g.fillStyle = r() < 0.6 ? "#7a4a28" : "#c8a078";
      g.beginPath();
      g.arc(r() * 256, r() * 128, 0.8 + r() * 2.6, 0, 7);
      g.fill();
    }
    g.globalAlpha = 1;
  });
  const triplet = canvasToPBRMaps(`taw_seng_${key}`, tex);
  return makePBRMat({ key: `taw_sengm_${key}`, color: col, triplet, roughness: 0.7, metalness: 0.35 });
}

function earthMat(key: string): THREE.MeshStandardMaterial {
  const tex = ctex(`taw_earth_${key}`, 256, 256, (g, r) => {
    g.fillStyle = "#8a6a48";
    g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 1400; i++) {
      g.globalAlpha = 0.1 + r() * 0.35;
      g.fillStyle = ["#6a4a28", "#a8825a", "#5d4126", "#b89a6a"][i % 4];
      g.beginPath();
      g.arc(r() * 256, r() * 256, 0.8 + r() * 3, 0, 7);
      g.fill();
    }
    for (let i = 0; i < 26; i++) {
      g.globalAlpha = 0.3 + r() * 0.3;
      g.fillStyle = "#7a7a5a";
      g.beginPath();
      g.ellipse(r() * 256, r() * 256, 4 + r() * 10, 2 + r() * 5, r() * 3, 0, 7);
      g.fill();
    }
    g.globalAlpha = 1;
  });
  const triplet = canvasToPBRMaps(`taw_earth_${key}`, tex);
  return makePBRMat({ key: `taw_earthm_${key}`, color: "#8a6a48", triplet, roughness: 0.95 });
}

function box(w: number, h: number, d: number, mat: THREE.Material): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.castShadow = true;
  return m;
}

// =============================================================== world ===

export function createTawaranYangMenghinaWorld(): StoryWorld {
  const log = (...args: unknown[]) => console.log("[world tawaran]", ...args);
  const root = new THREE.Group();
  root.name = "tawaran_yang_menghina";

  const pool = new Pool();
  const actorsPool: Actor[] = [];
  const fxsPool: Fx[] = [];
  const assets: LoadedAssets = loadedPack?.assets ?? { hdris: {}, pbr: {}, glbs: {} };

  // ------------------------------------------------------------ hero props ---
  defineHeroProp("warung", { kind: "building", shape: "warung kampung, open front", colorHex: "#e4d6c7", heightM: 3.1, widthM: 4.8 });
  defineHeroProp("etalase_warung", { kind: "prop", shape: "wooden glass display cabinet with goods", colorHex: "#7a5a3a", heightM: 1.36, widthM: 1.16 });
  defineHeroProp("amplop_damai", { kind: "prop", shape: "textured paper envelope, money peeking", colorHex: "#f2e8d0", heightM: 0.11, widthM: 0.16 });
  defineHeroProp("kerupuk_jatuh", { kind: "prop", shape: "scattered textured crackers + torn pack", colorHex: "#f2e3c0", heightM: 0.03, widthM: 0.9 });
  defineHeroProp("kerupuk_disimpan", { kind: "prop", shape: "cracker pack tucked in shopping basket", colorHex: "#a83226", heightM: 0.03, widthM: 0.16 });
  defineHeroProp("keranjang_kerupuk", { kind: "prop", shape: "woven rattan basket full of crackers", colorHex: "#c8a86a", heightM: 0.26, widthM: 0.38 });
  defineHeroProp("bangku_warung", { kind: "prop", shape: "long worn wooden bench", colorHex: "#8a6a42", heightM: 0.49, widthM: 2.4 });
  // hp_bu_ratna (2D HeldProp via HP_HP_PROP) tetap terpasang di S16–S18
  // tapi TERSEMBUNYI oleh draw order bodyFront (tangan + HP digambar
  // sebelum kepala, posisinya di dalam elips kepala + hijab — FIX
  // 2026-12-11 [MUS-S17], bukti cloud s_1357 + pre-viz f1282). Karena
  // itu S16/S17 memakai slab 3D readability hp_di_telinga (props.ts
  // createHpDiTelinga — pola amplop 3D yang hanya tampil di macro S3;
  // BUKAN attachPropToActorSocket) di posisi telinga; dideklarasikan di
  // sini supaya gate [PROP_UNREGISTERED] tidak FAIL.
  defineHeroProp("hp_di_telinga", { kind: "phone", shape: "slab_phone, dark body + lit blue screen, at ear", colorHex: "#2a2d36", heightM: 0.16, widthM: 0.08 });
  defineHeroProp("petromak", { kind: "prop", shape: "hanging pressure lamp, warm lit", colorHex: "#8a6d2a", heightM: 0.35, widthM: 0.2 });
  defineHeroProp("spanduk_acara", { kind: "prop", shape: "red cloth banner 'ARISAN RT 05'", colorHex: "#a83226", heightM: 0.65, widthM: 6.0 });
  defineHeroProp("gerobak_dorong", { kind: "prop", shape: "wooden pushcart, parked", colorHex: "#8a6a42", heightM: 0.9, widthM: 1.3 });
  defineHeroProp("lapak_terpal_biru", { kind: "prop", shape: "blue tarp stall with vegetables", colorHex: "#295369", heightM: 2.2, widthM: 2.6 });
  defineHeroProp("sandal_adi_biru", { kind: "sandal", shape: "blue Mint rubber flip-flops, child 0.15 m", colorHex: "#1c5fa8", heightM: 0.03, widthM: 0.15 });
  defineHeroProp("rak_dagangan", { kind: "prop", shape: "wall shelves with jars and packs", colorHex: "#8a6a42", heightM: 1.8, widthM: 1.6 });
  defineHeroProp("keranjang_belanja", { kind: "prop", shape: "shopping basket with batik cloth", colorHex: "#c8a86a", heightM: 0.24, widthM: 0.34 });
  defineHeroProp("papan_warung", { kind: "prop", shape: "wooden sign 'WARUNG'", colorHex: "#e8dcc0", heightM: 0.32, widthM: 1.2 });
  // warung_sore = set warung itu sendiri (scene group). Dideklarasikan
  // sebagai shop sesuai saran gate [PROP_UNREGISTERED] — etalase +
  // papan WARUNG + spanduk ARISAN RT 05 ada di dalam grup ini.
  defineHeroProp("warung_sore", { kind: "shop", shape: "warung kampung sore, etalase + papan WARUNG + spanduk ARISAN RT 05", colorHex: "#e8dcc0", heightM: 3.2, widthM: 6.0 });

  const sky = createSkyRig(root, { shadowRange: 28, withClouds: true });
  sky.sky.name = "light_cool_langit_senja"; // light pair (cool): langit senja ungu

  const wStreet = new THREE.Group();
  wStreet.name = "warung_sore";
  root.add(wStreet);

  // Far field: never bare fog (L122) — pasar-kota silhouettes, rolled.
  wStreet.add(createHorizonEnvironment({
    key: "taw_hor",
    biome: "forest_valley",
    assets,
    center: [0, 0, -12],
    baseY: -0.18,
    outerRadius: 200,
    setting: "kampung pasar tradisional",
    farField: { theme: "pasar_kota", landmarks: ["ruko", "minaret", "kelapa"] },
  }));

  // ---------------------------------------------------------- street (v2) ---
  // SITE_PLAN literals, verbatim (scripts/plan_site.mjs, seed 173977).
  const street = createVillageStreet({
    key: "street_tawaran_yang_menghina",
    assets,
    archetype: "ks_kampung_pasar_tradisional_73977",
    seed: 173977,
    lengthM: 46,
    alleyWidthM: 5,
    layout: "variable_width",
    edgeLeft: "houses",
    edgeRight: "kali",
    reserveHeroLot: { side: "left", z: -3.5, width: 6.2 },
    site: SITE_PLAN,
    sideDetail: "both",
  });
  wStreet.add(street.group);
  log("street built:", street.group.name, "site:", SITE_PLAN.typology, SITE_PLAN.street.layout);

  // KOREKSI 1 (diukur, replay out/replay_tawaran.mjs): rumah generated
  // b2 (x -9,07..-3,76, z -15,60..-9,33) menempati plot warung persis.
  // b2 disembunyikan — plot itu ADALAH warung; warung bespoke dibangun
  // di slot itu. Lot hero (z -6,6..-0,4) tetap kosong (halaman samping).
  let b2Hidden = false;
  street.group.traverse((o) => {
    if (o.name === "gh_street_tawaran_yang_menghina_b2") {
      o.visible = false;
      b2Hidden = true;
    }
  });
  log("hero-lot house b2 hidden (warung plot):", b2Hidden);

  // --------------------------------------------------------- vista house ---
  // Rolled vista [8, 0, -28] (verbatim SITE_PLAN.md).
  const vista = createModularBuilding({
    key: "taw_vista",
    kind: "house_1f_classic",
    assets,
    seed: 173978,
    wallCol: "#cfd4c2",
    accentCol: "#295369",
    roofCol: "#835c4f",
  });
  vista.position.set(8, 0, -28);
  vista.name = "vista_house";
  wStreet.add(vista);

  // --------------------------------------------------------------- warung ---
  // Bespoke warung di slot b2 (koreksi 1). Kios utama x -7,4..-2,6,
  // z -16,0..-12,2; muka timur TERBUKA (counter), muka selatan TERBUKA
  // (tiang sudut + pagar bambu rendah — koreksi 2); dinding utara +
  // barat solid; atap seng miring tunggal + overhang (disangga braket,
  // BUKAN tiang timur — koreksi 3).
  const warung = new THREE.Group();
  warung.name = "warung_sore"; // id prop breakdown.ts — qa_prop_gated memetakan var->id via .name (dulu "warung": gate tidak bisa mengaitkan warung.visible = true di update() ke id warung_sore)
  const wallMat = plasterMat("dinding", "#e4d6c7");
  const wallMat2 = plasterMat("dinding_biru", "#bfcbd3");
  const bataMat = brickMat("wainscot");
  const kayuMat = woodMat("warung", "#7a5a3a", "#4a3018", 0.8);

  // --- north wall (z -16,0): plaster + bata ekspos wainscot (y 0..0,9)
  const wallN = box(4.8, 2.6, 0.15, wallMat);
  wallN.position.set(-5.0, 1.3, -16.0);
  warung.add(wallN);
  const wainsN = box(4.8, 0.9, 0.04, bataMat);
  wainsN.position.set(-5.0, 0.45, -15.91);
  warung.add(wainsN);
  // --- west wall (x -7,4)
  const wallW = box(0.15, 2.6, 3.8, wallMat2);
  wallW.position.set(-7.4, 1.3, -14.1);
  warung.add(wallW);
  // --- south face (z -12,2): OPEN — 2 corner posts + low bamboo rail
  for (const x of [-7.2, -2.8]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 2.6, 8), kayuMat);
    post.position.set(x, 1.3, -12.2);
    post.castShadow = true;
    warung.add(post);
  }
  const beamS = box(4.6, 0.12, 0.1, kayuMat);
  beamS.position.set(-5.0, 2.6, -12.2);
  warung.add(beamS);
  // Low bamboo railing (y 0..0,45) — sightline terendah ke subjek ~y 0,9.
  const bambooMat = woodMat("bambu", "#c8a86a", "#8a6a42", 0.85);
  for (const x of [-6.6, -5.6, -4.6, -3.6]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.035, 0.45, 6), bambooMat);
    post.position.set(x, 0.225, -12.2);
    post.castShadow = true;
    warung.add(post);
  }
  for (const y of [0.18, 0.4]) {
    const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 4.4, 6), bambooMat);
    rail.rotation.z = Math.PI / 2;
    rail.position.set(-5.0, y, -12.2);
    warung.add(rail);
  }
  // --- east face (x -2,6): OPEN — counter + top beam + brackets (no posts)
  const counter = box(0.12, 1.0, 2.4, kayuMat);
  counter.position.set(-2.7, 0.5, -14.1);
  warung.add(counter);
  const counterTop = box(0.34, 0.05, 2.6, woodMat("counter_top", "#a8825a", "#6a4a28", 0.75));
  counterTop.position.set(-2.62, 1.03, -14.1);
  warung.add(counterTop);
  const beamE = box(0.1, 0.12, 3.8, kayuMat);
  beamE.position.set(-2.6, 2.6, -14.1);
  warung.add(beamE);
  // Diagonal brackets under the east overhang (roof support, no posts).
  for (const z of [-13.2, -15.0]) {
    const bracket = box(0.06, 0.06, 0.85, kayuMat);
    bracket.position.set(-2.35, 2.45, z);
    bracket.rotation.x = 0.6;
    warung.add(bracket);
  }
  // Counter goods: 2 toples + 1 bungkus (dagangan depan).
  const ct1 = createToplesKerupuk("counter_1");
  ct1.position.set(-2.62, 1.06, -13.5);
  warung.add(ct1);
  const ct2 = createToplesKerupuk("counter_2");
  ct2.position.set(-2.62, 1.06, -14.4);
  warung.add(ct2);
  const cb1 = createBungkusDagangan("counter_1", "#a43f2b", "KOPI");
  cb1.position.set(-2.62, 1.14, -14.95);
  warung.add(cb1);
  // --- floor: terracotta tile terrace (warung + teras selatan)
  const floorMat = (() => {
    const tex = ctex("taw_lantai", 256, 256, (g, r) => {
      for (let y = 0; y < 4; y++) {
        for (let x = 0; x < 4; x++) {
          g.fillStyle = (x + y) % 2 === 0 ? "#b0704a" : "#e8dcc0";
          g.fillRect(x * 64, y * 64, 64, 64);
        }
      }
      g.strokeStyle = "rgba(60,50,40,0.6)";
      g.lineWidth = 3;
      for (let i = 0; i <= 4; i++) {
        g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, 256); g.stroke();
        g.beginPath(); g.moveTo(0, i * 64); g.lineTo(256, i * 64); g.stroke();
      }
      for (let i = 0; i < 400; i++) {
        g.globalAlpha = 0.06 + r() * 0.14;
        g.fillStyle = r() < 0.5 ? "#3a2f22" : "#ffffff";
        g.fillRect(r() * 256, r() * 256, 1 + r() * 2, 1 + r() * 2);
      }
      g.globalAlpha = 1;
    });
    const triplet = canvasToPBRMaps("taw_lantai", tex);
    return makePBRMat({ key: "taw_lantaim", color: "#b0704a", triplet, roughness: 0.85 });
  })();
  const floor = box(5.0, 0.1, 4.9, floorMat);
  floor.position.set(-5.0, 0.05, -13.65);
  floor.receiveShadow = true;
  warung.add(floor);
  // --- roof: single-slope seng, high west (y 3,15) -> low east (y 2,7),
  // overhang south to z -11,1 + east to x -1,75.
  const roofMat = sengMat("atap", "#72777e");
  const roof = box(5.9, 0.06, 5.3, roofMat);
  roof.position.set(-4.65, 2.93, -13.7);
  roof.rotation.z = -0.075; // ~4,3 deg: west high, east low
  warung.add(roof);
  // Roof ridge cap (west edge, terracotta trim).
  const ridge = box(0.12, 0.08, 5.3, woodMat("ridge", "#a54c39", "#6a2e1e", 0.8));
  ridge.position.set(-7.55, 3.14, -13.7);
  warung.add(ridge);
  // --- back room west (dapur/storage): x -9,0..-7,4, z -15,5..-12,5
  const backRoom = new THREE.Group();
  backRoom.name = "warung_ruang_belakang";
  const brWall = box(1.6, 2.2, 3.0, plasterMat("belakang", "#e6d0ac"));
  brWall.position.set(-8.2, 1.1, -14.0);
  backRoom.add(brWall);
  const brRoof = box(1.9, 0.06, 3.3, sengMat("atap_belakang", "#a54c39"));
  brRoof.position.set(-8.2, 2.25, -14.0);
  backRoom.add(brRoof);
  const brDoor = box(0.06, 1.8, 0.8, woodMat("pintu_belakang", "#5d4126", "#33200e", 0.8));
  brDoor.position.set(-7.38, 0.9, -13.2);
  backRoom.add(brDoor);
  warung.add(backRoom);
  // --- WARUNG sign on the east beam (faces the road, +X).
  const papan = createPapanWarung("depan");
  papan.position.set(-2.52, 2.35, -14.1);
  papan.rotation.y = Math.PI / 2;
  papan.name = "papan_warung";
  warung.add(papan);
  // --- etalase inside the south opening (ETALASE_POS, faces south).
  const etalase = createEtalaseWarung("warung");
  etalase.position.set(ETALASE_POS[0], ETALASE_POS[1], ETALASE_POS[2]);
  etalase.name = "etalase_warung";
  warung.add(etalase);
  // --- HP 3D di telinga Bu Ratna (readability S17 — FIX MUS-S17,
  // lihat createHpDiTelinga di props.ts): slab di telinga kanan
  // [-4,67, 1,40, -12,83] — 0,03 m di depan kartu 2D Bu Ratna (di sisi
  // kamera barat S17), layar #8cd3ff menghadap barat. Tepi selatannya
  // (z -12,79) berhenti 0,01 m di utara palang atas etalase (z -12,78)
  // supaya tidak berpotongan. Visibility digate di bawah (S17 saja —
  // posisi slab dioptimasi untuk kamera S17; kartu 2D me-billboard ke
  // tiap kamera sehingga satu posisi tidak pas untuk S16 juga).
  const hpTelinga = createHpDiTelinga("bu_ratna");
  hpTelinga.position.set(-4.67, 1.4, -12.83);
  hpTelinga.name = "hp_di_telinga";
  warung.add(hpTelinga);
  // --- rak dagangan on the north wall interior.
  const rak = createRakDagangan("utara");
  rak.position.set(-5.0, 0, -15.88);
  rak.name = "rak_dagangan";
  warung.add(rak);
  // --- petromak (light pair warm) hanging from the south overhang.
  const petromak = createPetromak("depan");
  petromak.position.set(-2.9, 2.2, -11.6);
  petromak.name = "light_warm_petromak_los";
  warung.add(petromak);
  const petromakLight = new THREE.PointLight("#ffb84a", 8, 6, 2);
  petromakLight.position.set(-2.9, 2.2, -11.6);
  petromakLight.name = "light_warm_petromak_los_point";
  warung.add(petromakLight);
  wStreet.add(warung);
  log("warung built at", WARUNG_POS, "(b2 plot)");

  // ------------------------------------------------- jalan depan warung ---
  // Road + verge come from the street; add the packed-earth yard strip
  // in front of the warung (Z3/Z5) + stone step at the terrace edge.
  const halaman = new THREE.Group();
  halaman.name = "halaman_warung";
  const yard = new THREE.Mesh(new THREE.PlaneGeometry(7.0, 3.4), earthMat("depan_warung"));
  yard.rotation.x = -Math.PI / 2;
  yard.position.set(-1.5, 0.012, -10.4); // above the street road plane (y 0,006), below the terrace floor top (y 0,1)
  yard.receiveShadow = true;
  halaman.add(yard);
  // Stone step down from the terrace to the yard.
  const step = box(4.6, 0.08, 0.4, (() => {
    const tex = ctex("taw_anak_tangga", 128, 64, (g, r) => {
      g.fillStyle = "#9a938a";
      g.fillRect(0, 0, 128, 64);
      for (let i = 0; i < 200; i++) {
        g.globalAlpha = 0.1 + r() * 0.25;
        g.fillStyle = r() < 0.5 ? "#5a5248" : "#c8c0b4";
        g.fillRect(r() * 128, r() * 64, 1 + r() * 2, 1 + r() * 2);
      }
      g.globalAlpha = 1;
    });
    const triplet = canvasToPBRMaps("taw_anak_tangga", tex);
    return makePBRMat({ key: "taw_anak_tanggam", color: "#9a938a", triplet, roughness: 0.9 });
  })());
  step.position.set(-5.0, 0.05, -11.15);
  step.receiveShadow = true;
  halaman.add(step);
  wStreet.add(halaman);
  void JALAN_POS;
  void HP_POS; // DOF focus + nominal anchor in story.ts; HP itself is the 2D HeldProp (stock kind "phone")

  // --------------------------------------------------------- bangku (Z2) ---
  const bangku = createBangkuWarung("ibu");
  bangku.position.set(-4.2, 0, -11.0);
  bangku.name = "bangku_warung";
  wStreet.add(bangku);

  // ------------------------------------------- keranjang + kerupuk (Z3/Z5) ---
  // Adi's stock basket on the ground at his feet (KOREKSI 4: y 0,13).
  const keranjang = createKeranjangKerupuk("adi");
  keranjang.position.set(KERANJANG_POS[0], 0.13, KERANJANG_POS[2]);
  keranjang.rotation.y = 0.4;
  keranjang.name = "keranjang_kerupuk";
  wStreet.add(keranjang);
  // Scattered kerupuk + torn pack (gated: visible from S11 — it falls then).
  const kerupuk = createKerupukScatter("jatuh");
  kerupuk.position.set(KERUPUK_JATUH_POS[0], KERUPUK_JATUH_POS[1], KERUPUK_JATUH_POS[2]);
  kerupuk.name = "kerupuk_jatuh";
  wStreet.add(kerupuk);

  // --------------------------------------------- amplop 3D (macro S3 only) ---
  const amplop = createAmplopDamai("damai");
  amplop.position.set(AMPLOP_POS[0], AMPLOP_POS[1], AMPLOP_POS[2]);
  amplop.rotation.set(-0.15, 0.35, 0.12); // tilted as if held out by Bu Ratna
  amplop.name = "amplop_damai";
  wStreet.add(amplop);

  // --------------------------------------- keranjang belanja ibu kedua (Z2) ---
  // Basket always there (she carries it); the stored pack appears S14+.
  const belanja = createKeranjangBelanja("simpan", false);
  belanja.position.set(IBU_SIMPAN_POS[0], 0.55, IBU_SIMPAN_POS[2]);
  belanja.rotation.y = -0.4;
  belanja.name = "keranjang_belanja";
  wStreet.add(belanja);
  const kerupukSimpan = createKerupukSimpan("simpan");
  kerupukSimpan.position.set(IBU_SIMPAN_POS[0] + 0.06, 0.71, IBU_SIMPAN_POS[2] + 0.05); // y 0,71: di atas rim keranjang (0,66) + kain (~0,70) — bungkus merah mengintip, bukan tenggelam (dulu 0,62: FAIL [PROP_NEVER_VISIBLE], occluded di semua still).
  kerupukSimpan.rotation.y = -0.5;
  kerupukSimpan.name = "kerupuk_disimpan";
  wStreet.add(kerupukSimpan);

  // ------------------------------------------- sandal Adi (Mint GLB, Z3) ---
  const sandalAdi = new THREE.Group();
  sandalAdi.name = "sandal_adi_biru";
  for (let i = 0; i < 2; i++) {
    const one = placeCC0Model(assets.glbs.flipflops, {
      pos: [-2.15 + i * 0.3, 0, -10.55], // z -10,55 (dulu -10,75): 20 cm ke arah macro S23, tepat di samping kerupuk jatuh — 38 px -> >= 40 px [PROP_NEVER_VISIBLE].
      targetHeight: 0.033, rotY: (i - 1) * 0.05, castShadow: true, receiveShadow: true,
      label: `sandal_adi_biru_${i + 1}`,
    });
    one.name = `sandal_adi_biru_${i + 1}`;
    if (!assets.glbs.flipflops) {
      // Fallback (GLB missing / asset-less replay): textured blue
      // flip-flop so the pair is never empty (same pattern as Ep1 —
      // procedural, never the banned silver slide).
      const fb = new THREE.Group();
      const soleMat = makePBRMat({ key: `taw_sandal_fb_${i}`, color: "#1c5fa8", roughness: 0.8 });
      const sole = box(0.06, 0.012, 0.15, soleMat);
      sole.position.y = 0.006;
      fb.add(sole);
      const strapMat = makePBRMat({ key: `taw_sandal_fb_strap_${i}`, color: "#12294a", roughness: 0.8 });
      for (const s of [-1, 1]) {
        const strap = box(0.01, 0.008, 0.09, strapMat);
        strap.position.set(s * 0.02, 0.016, -0.02);
        strap.rotation.y = s * 0.5;
        fb.add(strap);
      }
      fb.position.set(-2.15 + i * 0.3, 0, -10.55); // sinkron dengan pos GLB di atas (fallback headless gate mengukur posisi ini).
      sandalAdi.add(fb);
    } else {
      sandalAdi.add(one);
    }
  }
  wStreet.add(sandalAdi);

  // ------------------------------------------------------ signatures (L124) ---
  // sig_gerobak_dorong_parkir — PARKIR di tepi jalan [-2,2, -13,2]
  // (dulu hero lot [-5,7, -3,5]: di BELAKANG semua kamera yang menghadap
  // utara -> 0 px di semua still, FAIL [PROP_NEVER_VISIBLE]. Posisi baru
  // di koridor pandang wides S1/S7/S22/S27, di belakang garis aktor
  // (tidak menghalangi wajah), tepi jalan barat — parkir, bukan di tengah jalan.
  const gerobak = createGerobakDorong("lot");
  gerobak.position.set(-2.2, 0, -13.2);
  gerobak.rotation.y = 0.5;
  gerobak.name = "sig_gerobak_dorong_parkir";
  wStreet.add(gerobak);
  // sig_lapak_terpal_biru — neighbour stall in the warung side yard.
  const lapak = createLapakTerpalBiru("samping");
  lapak.position.set(-6.3, 0, -10.0);
  lapak.rotation.y = 0.3;
  lapak.name = "sig_lapak_terpal_biru";
  wStreet.add(lapak);
  // sig_spanduk_acara_warga — strung from the warung roof corner to a
  // pole on the kali bank (east side). y >= 2,6 — above every head, no
  // sightline crosses it below y 2,4 (checked against S1/S9/S10/S22
  // rays). West end tied to the roof, NOT to a pole next to the bench
  // (a pole at [-4,2, -11] would stand directly behind the gossip
  // ibu's head in S10).
  const spanduk = createSpandukAcara("jalan");
  spanduk.position.set(0.75, 2.9, -11.0);
  spanduk.rotation.y = -0.18; // long axis along the road diagonal warung -> kali bank (local +X -> (0,98, 0, 0,18)); front face south to the cameras, text reads correctly
  spanduk.name = "sig_spanduk_acara_warga";
  wStreet.add(spanduk);
  const spandukPole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 3.3, 8), woodMat("tiang_spanduk", "#7a5a3a", "#4a3018", 0.8));
  spandukPole.position.set(3.5, 1.65, -10.5);
  spandukPole.castShadow = true;
  spandukPole.name = "tiang_spanduk_timur";
  wStreet.add(spandukPole);

  // ------------------------------------------- side-yard dressing (ex-b2) ---
  // Fill b2's remaining yard strips so the hidden house leaves no void.
  const tumpukan = createTumpukanKayu("samping");
  tumpukan.position.set(-8.3, 0, -10.5);
  tumpukan.rotation.y = 0.2;
  tumpukan.name = "tumpukan_kayu";
  wStreet.add(tumpukan);
  const jemuran = createJemuran("samping");
  jemuran.position.set(-6.5, 0, -9.8);
  jemuran.rotation.y = -0.2;
  jemuran.name = "jemuran";
  wStreet.add(jemuran);

  // ------------------------------------------- explicit light beams ----
  // ROOT FIX 2026-12-11 (user 08:03 WIB): 4 shaft plane lama (0,55x5,4,
  // opacity 0,5) DIHAPUS — diganti 3 cone createLightBeam
  // (src/core/worldHelpers.ts), opacity 0,10, dust 24 HANYA di dalam
  // beam. Semua beam sejajar arah matahari (az 270, el 28°: turun
  // ~28° ke timur), from = celah nyata, to = lantai y=0.
  //   1. gap_utara — sela atap barat (x -7,35, y 2,95: di dalam celah
  //      y 2,6..3,1 antara puncak dinding barat dan atap seng) z -15,6
  //      -> lantai timur x -1,9. Sumbu 0,3 m di UTARA counter
  //      (counter z -15,3..-12,9 membayangi lantai tengah, jadi di
  //      sana memang tidak ada beam); tepi cone menyenggol sudut
  //      barat-laut counter 0,06 m di ujung lantai (tak terlihat di
  //      opacity 0,10); grazing tipis tepi atas rak utara = cahaya
  //      jatuh di rak, bukan tembus.
  //   2. gap_selatan — sela atap barat yang sama, z -12,4 -> lantai
  //      timur x -1,9. Lewat 0,5 m di SELATAN counter; clears Bu
  //      Ratna [-3,6, -12,0] sejauh 0,09 m (radius 0,31 di x -3,6 vs
  //      jarak 0,40); melintasi kaca etalase bagian atas (kaca
  //      mentransmisikan cahaya; bagian atas beam lewat di atas
  //      kabinet y 1,36).
  //   3. teras — sisi barat TERBUKA di bawah overhang selatan
  //      (x -7,6 = tepi atap barat, y 2,9 di bawah underside atap
  //      ~3,1) z -11,5 -> lantai teras x -2,3. Mendarat di tepi patch
  //      cahaya di kaki Adi (ADI_POS [-2,0, -11,0] di tepi patch);
  //      clears kepala ibu gosip 0,12 m dan Bu Ratna 0,17 m; TIDAK
  //      masuk frame S16–S18 (kamera barat di dalam kios menghadap
  //      timur/tenggara, beam di luar fov).
  // Beam TIDAK PERNAH motong atap/dinding: ketiganya bermula di celah
  // / sisi terbuka dan berakhir di lantai; tidak ada yang menembus
  // bidang atap (y 2,7..3,15) atau dinding.
  const lightBeams = new THREE.Group();
  lightBeams.name = "light_beams_warung";
  const beamGapUtara = createLightBeam({
    from: [-7.35, 2.95, -15.6], to: [-1.9, 0, -15.6],
    radiusTop: 0.12, radiusBottom: 0.4, opacity: 0.10, dustCount: 24,
    name: "light_beam_gap_utara",
  });
  const beamGapSelatan = createLightBeam({
    from: [-7.35, 2.95, -12.4], to: [-1.9, 0, -12.4],
    radiusTop: 0.12, radiusBottom: 0.4, opacity: 0.10, dustCount: 24,
    name: "light_beam_gap_selatan",
  });
  const beamTeras = createLightBeam({
    from: [-7.6, 2.9, -11.5], to: [-2.3, 0, -11.5],
    radiusTop: 0.12, radiusBottom: 0.4, opacity: 0.10, dustCount: 24,
    name: "light_beam_teras",
  });
  lightBeams.add(beamGapUtara, beamGapSelatan, beamTeras);
  root.add(lightBeams); // BUKAN wStreet: cahaya, bukan bagian shop (labelGroup) — grup cahaya di dalam shop FAIL [PROP_BLANK_CANVAS].

  // ---------------------------------------------------------- atmosphere ----
  const atmo = createMoodAtmosphere(
    wStreet,
    { x: [-8, 12], y: [0, 4], z: [-22, -2] },
    [
      { kind: "sunlit_dust", count: 48, color: "#ffd9a8", opacity: 0.4, size: 0.05, speed: 0.18, minY: 0.5, maxY: 3.0 },
      { kind: "ground_mist", count: 8, color: "#c8b8d8", opacity: 0.08, size: 2.4, speed: 0.1, minY: 0.08, maxY: 0.6 },
    ],
    { minCamDist: 1.8 },
  );
  void atmo;

  // ------------------------------------------------------------- update ----
  const updateScene = (
    shotId: number, f: number, cam: THREE.PerspectiveCamera,
    scene: THREE.Scene, gl?: THREE.WebGLRenderer,
  ): V3 => {
    const t = f / FPS;
    // ZERO SHAKE — KICKS=[] di story.ts; kx=ky=0 di sini. Kamera locked.
    const kx = 0;
    const ky = 0;
    const shot = SHOTS.find((s) => s.id === shotId) ?? SHOTS[0];
    const light: LightKey = shot.light as LightKey;
    const baseCam = cameraFor(shotId, f);
    const camSpec: Cam = {
      pos: [baseCam.pos[0] + kx, baseCam.pos[1] + ky, baseCam.pos[2]],
      look: baseCam.look,
      fov: baseCam.fov,
      roll: baseCam.roll,
    };

    // --- lighting: ONE sore golden profile (matahari barat rendah, dari atas).
    const mood = synthesizeMoodRecipe(SORE);
    const profileOverride = {
      ...mood.profile,
      envIntensity: 0.6,
      fog: { ...mood.profile.fog, density: 0.004, color: "#b8a8c8" },
      sun: { ...mood.profile.sun, color: "#ffb84a", intensity: 1.6 },
      hemi: { ...mood.profile.hemi, skyColor: "#8a7ab8", groundColor: "#8a7a5a", intensity: 0.55 },
      scatter: { ...mood.profile.scatter, stars: 0, sunGlowCol: "#ffb84a" },
    };
    const sunDir = applyPBRShotLighting(sky, shotId, light, camSpec, cam, scene, {
      gl,
      hdriKey: "day",
      hdriTex: assets.hdris.day,
      profileOverride,
      sunMode: "world",
      sunAz: 270, // BARAT rendah — cahaya sore masuk lewat sela atap barat
      sunEl: 28, // golden hour dari atas, TIDAK PERNAH dari tanah
      // Built-in sunRays DIMATIKAN (disableGodRays) — cone 6 m core
      // yang di-anchor dekat target akan menembus atap kios di shot
      // interior; sinar sore episode ini HANYA 3 cone createLightBeam
      // eksplisit di atas (dari celah nyata, ke lantai). Nilai lama
      // godRaysOpacity 0,7 DIHAPUS (di-clamp core ke 0,14 pun tetap
      // deklarasi yang salah + sunRays core tidak dipakai di sini).
      disableGodRays: true,
      sunFlareOpacity: 0.25,
      hideClouds: false,
    });

    // --- visibility groups (L090 anti-collapse) + per-shot prop gating
    warung.visible = true;
    halaman.visible = true;
    bangku.visible = true;
    keranjang.visible = true;
    etalase.visible = true;
    rak.visible = true;
    petromak.visible = true;
    petromakLight.visible = true;
    sandalAdi.visible = true;
    gerobak.visible = true;
    lapak.visible = true;
    spanduk.visible = true;
    spandukPole.visible = true;
    tumpukan.visible = true;
    jemuran.visible = true;
    // Sinar eksplisit: 3 cone createLightBeam (root fix 2026-12-11) —
    // drift debu pelan + shimmer via updateLightBeam; built-in sunRays
    // core dimatikan (disableGodRays di atas).
    lightBeams.visible = true;
    updateLightBeam(beamGapUtara, t);
    updateLightBeam(beamGapSelatan, t);
    updateLightBeam(beamTeras, t);
    belanja.visible = true;
    // Amplop 3D HANYA di macro S3 (S2/S6 pakai 2D HeldProp di tangan Bu
    // Ratna — dua amplop sekaligus = double prop).
    amplop.visible = shotId === 3;
    // HP 3D di telinga HANYA di S17 (subjek shot = HP; S16 tidak butuh
    // HP terlihat — subjeknya bu_ratna — dan posisi slab ini
    // dioptimasi untuk kamera S17: kartu 2D Bu Ratna me-billboard ke
    // tiap kamera, jadi satu posisi slab tidak bisa pas di telinga
    // untuk S16 DAN S17 sekaligus. S18 HP diturunkan ke dada — 2D
    // HeldProp idle+prop yang tampil di sana, bukan slab ini).
    hpTelinga.visible = shotId === 17;
    // Kerupuk jatuh HANYA dari S11 (ia jatuh di S11; sebelumnya masih di
    // keranjang Adi). S23 replay macro tetap menampilkannya.
    kerupuk.visible = shotId >= 11;
    // Kerupuk disimpan HANYA dari S14 (ibu kedua menyimpannya di S14;
    // sebelumnya belum ada di keranjang belanjanya).
    kerupukSimpan.visible = shotId >= 14;

    // --- actors
    const lightAngle = cardLightAngle(sunDir, new THREE.Vector3());
    const shotStartSec = shot.a / FPS;
    const mk = createMakeHero({ t, shotStartSec, fps: FPS, lightAngle });
    // LIP WIRING (qa_lipsync static check): mouthOverride + Pool-key
    // wiring lives in the SHARED createMakeHero (src/core/hero.ts) —
    // it passes opts.lip.mouth as mouthOverride and puts opts.lip.key
    // in the actor cache key (L034/L036). This world.ts delegates to
    // it via lip: below, so the mouth genuinely moves.
    // IDLE BREATH (V3.3 ZERO_STASIS static check): breathing lives in
    // the SHARED createMakeHero (src/core/hero.ts — idleBreath(t, seed)
    // for every actor), so every listener genuinely breathes.
    const actors: ActorPlace[] = [];


    if (shotId === 1) {
      // HOOK: Bu Ratna sodorkan amplop ke Adi, Adi membeku; ibu-ibu
      // di bangku menoleh. L1 bisikan Bu Ratna.
      actors.push(mk("bu_ratna", BU_RATNA_POS[0], BU_RATNA_POS[2], OUTFIT_BU_RATNA, {
        steps: [{ afterSec: 0, pose: "point", expr: "stern" }],
        prop: AMPLOP_HP_PROP as never, propHand: "right", lip: speechLipAt(t, WORDS, "bu_ratna"), facing: "front",
      }));
      actors.push(mk("adi", ADI_POS[0], ADI_POS[2], OUTFIT_ADI, {
        steps: [{ afterSec: 0, pose: "idle", expr: "shock" }],
        prop: KERANJANG_HP_PROP as never, propHand: "right", lip: null, facing: "front",
      }));
      actors.push(mk("ibu_ibu", IBU_POS[0], IBU_POS[2], OUTFIT_IBU_GOSIP, {
        steps: [{ afterSec: 0, pose: "idle", expr: "shock" }],
        prop: null, lip: null, mode: "sit", facing: "front",
      }));
      actors.push(mk("ibu_simpan", IBU_SIMPAN_POS[0], IBU_SIMPAN_POS[2], OUTFIT_IBU_SIMPAN, {
        steps: [{ afterSec: 0, pose: "idle", expr: "neutral" }],
        prop: null, lip: null, mode: "sit", facing: "front",
      }));
      // Warga latar di tepi jalan timur (di luar semua sightline).
      actors.push(...createVillageCrowd([
        { id: "warga_1", gender: "female", x: 1.8, z: -5.5, facing: "front", expr: "neutral", outfit: { hat: "hijab", hatCol: "#3a5a4a" } },
        { id: "warga_2", gender: "male", x: 2.2, z: -15.5, facing: "side", expr: "neutral", outfit: { hat: "peci", hatCol: "#26221e" } },
      ], t, lightAngle, FPS, { avoidOutfits: [OUTFIT_BU_RATNA, OUTFIT_ADI, OUTFIT_PAK_RT] }));
    } else if (shotId === 2) {
      // Bu Ratna MCU (L2 narator VO — lip tetap jalan karena L1 ekor?
      // tidak: L2 narator, Bu Ratna diam — lip null, senyum tenang).
      actors.push(mk("bu_ratna", BU_RATNA_POS[0], BU_RATNA_POS[2], OUTFIT_BU_RATNA, {
        steps: [{ afterSec: 0, pose: "point", expr: "smile_closed" }],
        prop: AMPLOP_HP_PROP as never, propHand: "right", lip: null, facing: "front",
      }));
    } else if (shotId === 3) {
      // MACRO amplop: NO actors between camera and subject (L-035).
    } else if (shotId === 4) {
      // Adi MCU menolak (L4a).
      actors.push(mk("adi", ADI_POS[0], ADI_POS[2], OUTFIT_ADI, {
        steps: [{ afterSec: 0, pose: "idle", expr: "nervous" }],
        prop: KERANJANG_HP_PROP as never, propHand: "right", lip: speechLipAt(t, WORDS, "adi"), facing: "front",
      }));
    } else if (shotId === 5) {
      // Adi tighter + keranjang (L4b).
      actors.push(mk("adi", ADI_POS[0], ADI_POS[2], OUTFIT_ADI, {
        steps: [{ afterSec: 0, pose: "idle", expr: "nervous" }],
        prop: KERANJANG_HP_PROP as never, propHand: "right", lip: speechLipAt(t, WORDS, "adi"), facing: "front",
      }));
    } else if (shotId === 6) {
      // Bu Ratna MCU (L5) — senyum tipis menekan, amplop di tangan.
      actors.push(mk("bu_ratna", BU_RATNA_POS[0], BU_RATNA_POS[2], OUTFIT_BU_RATNA, {
        steps: [{ afterSec: 0, pose: "point", expr: "smug" }],
        prop: AMPLOP_HP_PROP as never, propHand: "right", lip: speechLipAt(t, WORDS, "bu_ratna"), facing: "front",
      }));
    } else if (shotId === 7) {
      // Wide warung (L6a narator VO — semua diam, napas saja).
      actors.push(mk("bu_ratna", BU_RATNA_POS[0], BU_RATNA_POS[2], OUTFIT_BU_RATNA, {
        steps: [{ afterSec: 0, pose: "point", expr: "smug" }],
        prop: AMPLOP_HP_PROP as never, propHand: "right", lip: null, facing: "front",
      }));
      actors.push(mk("adi", ADI_POS[0], ADI_POS[2], OUTFIT_ADI, {
        steps: [{ afterSec: 0, pose: "idle", expr: "pained" }],
        prop: KERANJANG_HP_PROP as never, propHand: "right", lip: null, facing: "front",
      }));
      actors.push(mk("ibu_ibu", IBU_POS[0], IBU_POS[2], OUTFIT_IBU_GOSIP, {
        steps: [{ afterSec: 0, pose: "idle", expr: "neutral" }],
        prop: null, lip: null, mode: "sit", facing: "front",
      }));
      actors.push(mk("ibu_simpan", IBU_SIMPAN_POS[0], IBU_SIMPAN_POS[2], OUTFIT_IBU_SIMPAN, {
        steps: [{ afterSec: 0, pose: "idle", expr: "neutral" }],
        prop: null, lip: null, mode: "sit", facing: "front",
      }));
      actors.push(...createVillageCrowd([
        { id: "warga_1", gender: "female", x: 1.8, z: -5.5, facing: "front", expr: "neutral", outfit: { hat: "hijab", hatCol: "#3a5a4a" } },
        { id: "warga_2", gender: "male", x: 2.2, z: -15.5, facing: "side", expr: "neutral", outfit: { hat: "peci", hatCol: "#26221e" } },
      ], t, lightAngle, FPS, { avoidOutfits: [OUTFIT_BU_RATNA, OUTFIT_ADI, OUTFIT_PAK_RT] }));
    } else if (shotId === 8) {
      // Adi MS — BAJU BIRU (L6b narator VO, Adi diam).
      actors.push(mk("adi", ADI_POS[0], ADI_POS[2], OUTFIT_ADI, {
        steps: [{ afterSec: 0, pose: "idle", expr: "pained" }],
        prop: KERANJANG_HP_PROP as never, propHand: "right", lip: null, facing: "front",
      }));
    } else if (shotId === 9) {
      // Bu Ratna bisik two-shot (L7) — gossip_whisper ke ibu-ibu.
      actors.push(mk("bu_ratna", BU_RATNA_POS[0], BU_RATNA_POS[2], OUTFIT_BU_RATNA, {
        steps: [{ afterSec: 0, pose: "gossip_whisper", expr: "stern" }],
        prop: null, lip: speechLipAt(t, WORDS, "bu_ratna"), facing: "front",
      }));
      actors.push(mk("ibu_ibu", IBU_POS[0], IBU_POS[2], OUTFIT_IBU_GOSIP, {
        steps: [{ afterSec: 0, pose: "idle", expr: "neutral" }],
        prop: null, lip: null, mode: "sit", facing: "front",
      }));
    } else if (shotId === 10) {
      // Ibu-ibu gosip MCU (L8, CELAH 3) — sinis.
      actors.push(mk("ibu_ibu", IBU_POS[0], IBU_POS[2], OUTFIT_IBU_GOSIP, {
        steps: [{ afterSec: 0, pose: "akimbo", expr: "smug" }],
        prop: null, lip: speechLipAt(t, WORDS, "ibu_ibu"), mode: "sit", facing: "front",
      }));
      // Ibu kedua duduk di samping (latar kanan frame, netral, diam).
      actors.push(mk("ibu_simpan", IBU_SIMPAN_POS[0], IBU_SIMPAN_POS[2], OUTFIT_IBU_SIMPAN, {
        steps: [{ afterSec: 0, pose: "idle", expr: "neutral" }],
        prop: null, lip: null, mode: "sit", facing: "front",
      }));
    } else if (shotId === 11) {
      // MACRO kerupuk jatuh: NO actors between camera and subject (L-035).
    } else if (shotId === 12) {
      // Adi react CU (L9b narator VO — Adi menunduk, diam).
      actors.push(mk("adi", ADI_POS[0], ADI_POS[2], OUTFIT_ADI, {
        steps: [{ afterSec: 0, pose: "idle", expr: "pained" }],
        prop: KERANJANG_HP_PROP as never, propHand: "right", lip: null, facing: "front",
      }));
    } else if (shotId === 13) {
      // Adi CU (L10) — lelah, bukan marah.
      actors.push(mk("adi", ADI_POS[0], ADI_POS[2], OUTFIT_ADI, {
        steps: [{ afterSec: 0, pose: "idle", expr: "pained" }],
        prop: KERANJANG_HP_PROP as never, propHand: "right", lip: speechLipAt(t, WORDS, "adi"), facing: "front",
      }));
    } else if (shotId === 14) {
      // MACRO tangan ibu menyimpan kerupuk: NO actors (tangan 2D tidak
      // ada di macro; yang difilm keranjang belanja + bungkusnya).
    } else if (shotId === 15) {
      // Ibu kedua wider (L11 ekor narator VO — diam, netral).
      // peek_lean: baru saja menyembunyikan kerupuk (S14) — dia
      // mencondongkan badan mengintip memastikan tak ada yang lihat.
      // Pose ekspresif ke-3 [V3_CRAFT_HARD_GATE:ACTING_VARIETY]
      // (gossip_whisper, head_scratch + peek_lean).
      actors.push(mk("ibu_simpan", IBU_SIMPAN_POS[0], IBU_SIMPAN_POS[2], OUTFIT_IBU_SIMPAN, {
        steps: [{ afterSec: 0, pose: "peek_lean", expr: "neutral" }],
        prop: null, lip: null, mode: "sit", facing: "front",
      }));
      actors.push(mk("ibu_ibu", IBU_POS[0], IBU_POS[2], OUTFIT_IBU_GOSIP, {
        steps: [{ afterSec: 0, pose: "idle", expr: "neutral" }],
        prop: null, lip: null, mode: "sit", facing: "front",
      }));
    } else if (shotId === 16) {
      // Bu Ratna angkat telepon (L12a) — HP di telinga, mata membesar.
      actors.push(mk("bu_ratna", BU_RATNA_TELP_POS[0], BU_RATNA_TELP_POS[2], OUTFIT_BU_RATNA, {
        steps: [{ afterSec: 0, pose: "head_scratch", expr: "shock" }],
        prop: HP_HP_PROP as never, propHand: "right", lip: speechLipAt(t, WORDS, "bu_ratna"), facing: "front",
      }));
    } else if (shotId === 17) {
      // HP macro / wajah tegang tighter (L12b) — alis berkerut.
      actors.push(mk("bu_ratna", BU_RATNA_TELP_POS[0], BU_RATNA_TELP_POS[2], OUTFIT_BU_RATNA, {
        steps: [{ afterSec: 0, pose: "head_scratch", expr: "shock" }],
        prop: HP_HP_PROP as never, propHand: "right", lip: speechLipAt(t, WORDS, "bu_ratna"), facing: "front",
      }));
    } else if (shotId === 18) {
      // Bu Ratna MCU wajah tegang (L13 narator VO — HP diturunkan, diam).
      actors.push(mk("bu_ratna", BU_RATNA_TELP_POS[0], BU_RATNA_TELP_POS[2], OUTFIT_BU_RATNA, {
        steps: [{ afterSec: 0, pose: "idle", expr: "nervous" }],
        prop: HP_HP_PROP as never, propHand: "right", lip: null, facing: "front",
      }));
    } else if (shotId === 19) {
      // Bu Ratna bisik Pak RT two-shot (L14a) — gossip_whisper.
      actors.push(mk("bu_ratna", BU_RATNA_POS[0], BU_RATNA_POS[2], OUTFIT_BU_RATNA, {
        steps: [{ afterSec: 0, pose: "gossip_whisper", expr: "stern" }],
        prop: null, lip: speechLipAt(t, WORDS, "bu_ratna"), facing: "front",
      }));
      actors.push(mk("pak_rt", PAK_RT_POS[0], PAK_RT_POS[2], OUTFIT_PAK_RT, {
        steps: [{ afterSec: 0, pose: "idle", expr: "neutral" }],
        prop: null, lip: null, facing: "front",
      }));
    } else if (shotId === 20) {
      // Pak RT listen CU (L14b — Bu Ratna bicara, Pak RT mendengar diam).
      actors.push(mk("pak_rt", PAK_RT_POS[0], PAK_RT_POS[2], OUTFIT_PAK_RT, {
        steps: [{ afterSec: 0, pose: "idle", expr: "neutral" }],
        prop: null, lip: null, facing: "front",
      }));
    } else if (shotId === 21) {
      // Pak RT MCU tegas (L15a).
      actors.push(mk("pak_rt", PAK_RT_POS[0], PAK_RT_POS[2], OUTFIT_PAK_RT, {
        steps: [{ afterSec: 0, pose: "idle", expr: "stern" }],
        prop: null, lip: speechLipAt(t, WORDS, "pak_rt"), facing: "front",
      }));
    } else if (shotId === 22) {
      // Pak RT wider + Bu Ratna (L15b) — Bu Ratna menunduk.
      actors.push(mk("pak_rt", PAK_RT_POS[0], PAK_RT_POS[2], OUTFIT_PAK_RT, {
        steps: [{ afterSec: 0, pose: "idle", expr: "stern" }],
        prop: null, lip: speechLipAt(t, WORDS, "pak_rt"), facing: "front",
      }));
      actors.push(mk("bu_ratna", BU_RATNA_POS[0], BU_RATNA_POS[2], OUTFIT_BU_RATNA, {
        steps: [{ afterSec: 0, pose: "idle", expr: "pained" }],
        prop: null, lip: null, facing: "front",
      }));
      actors.push(...createVillageCrowd([
        { id: "warga_1", gender: "female", x: 1.8, z: -5.5, facing: "front", expr: "neutral", outfit: { hat: "hijab", hatCol: "#3a5a4a" } },
      ], t, lightAngle, FPS, { avoidOutfits: [OUTFIT_BU_RATNA, OUTFIT_ADI, OUTFIT_PAK_RT] }));
    } else if (shotId === 23) {
      // MACRO kerupuk di tanah (replay): NO actors (L-035).
    } else if (shotId === 24) {
      // Ibu kedua genggam kerupuk (L16b narator VO — diam).
      actors.push(mk("ibu_simpan", IBU_SIMPAN_POS[0], IBU_SIMPAN_POS[2], OUTFIT_IBU_SIMPAN, {
        steps: [{ afterSec: 0, pose: "idle", expr: "neutral" }],
        prop: null, lip: null, mode: "sit", facing: "front",
      }));
    } else if (shotId === 25) {
      // Adi menatap kamera (L17a, CELAH 1) — fourth wall.
      actors.push(mk("adi", ADI_POS[0], ADI_POS[2], OUTFIT_ADI, {
        steps: [{ afterSec: 0, pose: "idle", expr: "neutral" }],
        prop: KERANJANG_HP_PROP as never, propHand: "right", lip: speechLipAt(t, WORDS, "adi"), facing: "front",
      }));
    } else if (shotId === 26) {
      // Adi tighter (L17b) — mata berkaca, menahan.
      actors.push(mk("adi", ADI_POS[0], ADI_POS[2], OUTFIT_ADI, {
        steps: [{ afterSec: 0, pose: "idle", expr: "pained" }],
        prop: KERANJANG_HP_PROP as never, propHand: "right", lip: speechLipAt(t, WORDS, "adi"), facing: "front",
      }));
    } else if (shotId === 27) {
      // FREEZE Adi + warung (sunyi) — kerupuk di tanah + ibu penyimpan
      // di latar; pertanyaan L17 menggantung.
      actors.push(mk("adi", ADI_POS[0], ADI_POS[2], OUTFIT_ADI, {
        steps: [{ afterSec: 0, pose: "idle", expr: "pained" }],
        prop: null, lip: null, facing: "front",
      }));
      actors.push(mk("ibu_simpan", IBU_SIMPAN_POS[0], IBU_SIMPAN_POS[2], OUTFIT_IBU_SIMPAN, {
        steps: [{ afterSec: 0, pose: "idle", expr: "neutral" }],
        prop: null, lip: null, mode: "sit", facing: "front",
      }));
      actors.push(mk("ibu_ibu", IBU_POS[0], IBU_POS[2], OUTFIT_IBU_GOSIP, {
        steps: [{ afterSec: 0, pose: "idle", expr: "neutral" }],
        prop: null, lip: null, mode: "sit", facing: "front",
      }));
    }

    stageScene(root, pool, actorsPool, fxsPool, cam, light, actors, []);
    return camSpec.look;
  };

  return { root, update: updateScene };
}
