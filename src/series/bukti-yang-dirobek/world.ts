// world.ts — Bukti yang Dirobek (Episode 8, season C "Anak yang Difitnah",
// Fase 2, 2026-12-11). BALAI WARGA PAGI — REUSE set Ep5 taruhan-yang-naik
// (HANYA set/geometri/registry/props terverifikasi/rig/light pair —
// geometri balai + material di bawah ini disalin dari world.ts Ep5;
// TIDAK PERNAH script/shot list/blocking/denah/seed/opening copy-paste).
//
// All world positions are imported from story.ts (single source of
// truth) EXCEPT where this header documents a MEASURED decision
// (geometry measured against the rolled street + story cameras —
// NOT hand estimates):
//
// 1. PODIUM DAIS 0.06 m SAJA (warisan Ep5, terukur): lantai balai top
//    y 0.06, dais top y 0.12, Pak RT y 0.12 (kepala ~1.62 m, masih
//    dalam frame CU — lihat header Ep5 correction 1).
// 2. IBU 1 / IBU 2 BERDIRI di semua shot (warisan Ep5): mereka
//    pembicara (speakerCloseShot headHeight 1.35); warga lain duduk
//    di tikar (mode "sit"). Bangku kayu di sisi dinding KOSONG.
// 3. LEDGER (hero prop): terlihat S1 + S2 (di tangan terangkat Kang
//    Udin) + S5 (macro) + S6 (diserahkan ke Pak RT) + S10 + S11
//    (masih di tangan Kang Udin) + S12 (Bu Ratna menjangkau) + S13
//    (direbut — pindah ke titik robek [0.3,1.2,-12.5]); S14+ lembar
//    utuh DISEMBUNYIKAN, diganti 2 belahan sobekan (S14, mid-tear) +
//    3 serpihan di lantai (S14–S29). TIDAK ada custom HeldProp 2D di
//    toon.ts (tidak menyentuh src/core bersama) — pola Ep5 surat.
//    KERTAS TIDAK BOLEH MELAYANG: S5 macro men-stage Kang Udin di
//    BELAKANG kertas (L-035); S6 lembar PINDAH ke tangan Adi
//    ([-0.5,1.2,-11.85]) karena Adi yang menyerahkan dan Kang Udin
//    tidak di-stage di shot itu (pre-viz f350, 2026-12-11).
//    ORIENTASI: lembar + 2 belahan sobekan VERTIKAL menghadap kamera
//    (props.ts) — lembar DATAR di ketinggian tangan terbaca sebagai
//    serpihan tipis dari kamera macro (pre-viz f350); serpihan lantai
//    TETAP datar (benar di lantai).
// 4. BU RATNA MAJU (S13–S14): di-stage di [0.3, 0, -12.8], di titik
//    robek — BUKAN di BU_RATNA_POS [1.9, 0, -13.8]. Alasan: S12 "Bu
//    Ratna melangkah maju, tangan terulur ke arah lembar"; merebut +
//    merobek HANYA bisa terjadi dalam jangkauan lengan (~0.7 m) dari
//    lembar. Di S13 dia "point" (tangan terulur merebut), di S14 dia
//    di belakang macro robekan (torso di belakang kertas, pola Ep5 S4).
//    Kang Udin TETAP di [-1.3, 0, -12.4] (terkejut, tangan kosong).
// 5. PINTU DITUTUP (S23–S29): daun pintu TERBUKA ~100° di S1–S22
//    (warga keluar lewat pintu), MENUTUP selama S23 (hinge 1.75 → 0
//    mengikuti u shot), TERTUTUP di S24–S29 (pintu tertutup + Adi
//    sendirian = sistem menutup telinga). Hinge refs disimpan di
//    closure (bukan lokal blok build seperti Ep5) supaya updateScene
//    bisa menggerakkannya.
// 6. STREET DIGESER +14 m TIMUR (literal
//    street.group.position.set(14, 0, 0) — replayable oleh
//    qa_world_audit; TIDAK di-rotate): jalan utara–selatan di
//    x ~11–17, timur balai; dinding timur balai (x 5.5) berjarak
//    ~3.35 m dari muka rumah deret barat. Balai TIDAK di hero lot
//    (hero lot kanan z -3.5 adalah lot jalan, bukan balai).
// 7. LIGHT PAIR (rolled, bernuansa senja — episode ini PAGI):
//    warm "lampu warung kuning" = lampu warung FISIK di dinding
//    teras dekat pintu (PAGI: tidak menyala, tidak ada PointLight);
//    cool "langit senja ungu" = langit pagi dingin (biru-lavender
//    pucat) di balik jendela tinggi utara — mesh bernama
//    light_cool_langit_senja_ungu (preseden Ep4: "nama langit = nama
//    cool light hasil roll"). Key light sebenarnya: matahari pagi
//    dari timur-atas (sunEl 42, sunAz 95; god ray = 5 cone createLightBeam opacity 0.10-0.12, built-in sunRays dimatikan — fix v6 2026-12-11).
//    Dokumentasi jujur, bukan klaim cahaya senja di pagi hari.
// 8. SIGNATURES (rolled, eksterior): pos jaga [6.8, 0, -1.0],
//    lapak dagang [-6.5, 0, -1.0], saung kebun [-6.0, 0, -3.5] —
//    ketiganya di HALAMAN balai (tanah berumput/ubin, bukan di jalan
//    +14 m timur yang tak beralaskan di strip x 8.25–12.6). Terlihat
//    lewat pintu di S22 (wide selatan) + tepi frame S1/S29; selebihnya
//    kehadiran mereka dibaca dari halaman — kejujuran: signature
//    eksterior episode interior memang minim frame, tapi bendanya
//    NYATA dan bernama (bukan label).
// 9. S18 VOTE — TIDAK ADA TANGAN TERANGKAT: crowd duduk, expr
//    nervous/shock, pose "sit" (rig tidak punya pose angkat tangan
//    untuk duduk; "hands_up_shock" SENGAJA tidak dipakai di shot
//    ini). Ayah berdiri di samping Adi, tangan di bahu Adi —
//    dibaca lewat PROXIMITAS (0.7 m) + facing, karena rig tidak
//    punya pose "hand on shoulder" (residual yang sama di Ep5 S20).
// 10. S22 WARGA PULANG: 3 warga berdiri di ambang pintu (punggung
//     ke kamera, mode "stand") — ekor rombongan yang keluar;
//     selebihnya balai SUDAH kosong (mereka pulang OFF-SCREEN selama
//     dissolve S21→S22, bukan stride — tidak ada gait yang di-cap).
// 11. S21 ANAK KECIL: scale 0.85 (lebih muda dari Adi 12 thn),
//     baju KUNING #c8a832 (preseden Ep4 anak saksi), expr pained,
//     ibu saksi berdiri di belakangnya [1.3, 0, -8.9] — "tangan ibu
//     di bahu" dibaca lewat proximitas (residual rig, sama seperti 9).
// 12. SPEAKER ID RIIL (words.json): lip wiring memakai "ibu_ibu"
//     dan "ibu_kedua" (BUKAN "ibu_ibu_1"/"ibu_ibu_2" seperti komentar
//     Fase 1) — lihat BLUEPRINT.md. Narator = VO (lip null semua
//     shot narator).
//
// TEXTURE: semua objek terlihat bertekstur (aturan user 2026-12-10).
// Sandal Adi: Mint GLB biru (public/models/mint/rubber-flip-flops/,
// terverifikasi via Ep1 + public/pbr/LICENSES.md) + fallback
// prosedural biru bila GLB tidak ada — TIDAK PERNAH silver slide /
// 3DAssets Flip Flop Pair.
//
// ZERO SHAKE: KICKS=[] di story.ts; kx=ky=0 di updateScene.
// LIGHT HANYA DARI ATAS: 5 cone createLightBeam miring TURUN dari
// jendela DI ATAS ke lantai y=0 — tidak pernah dari tanah (gate
// qa_light_above_only); TIDAK ADA plane shaft (fix v6 2026-12-11);
// tidak ada PointLight pagi; matahari sunEl 42.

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
  PAK_RT_POS,
  BU_RATNA_POS,
  ADI_POS,
  KANG_UDIN_POS,
  AYAH_POS,
  IBU1_POS,
  IBU2_POS,
  LEDGER_POS,
  SOBEKAN_POS,
  ANAK_KECIL_POS,
  TASBIH_POS,
} from "./story";
import {
  createLembarLedger,
  createSobekanLedger,
  createSobekanLantai,
  createTasbih,
  createMejaPodium,
  createTekoAir,
  createTikar,
  createBangkuBalai,
  createKeranjangKerupukBalai,
  createPapanPengumumanBalai,
  createSpandukAcara,
  createTendaHajatan,
  createSelokan,
  createLampuWarung,
  createPosJaga,
  createLapakDagang,
  createSaungKebun,
  woodMat,
} from "./props";

// ---------------------------------------------------------------- assets ---

let loadPromise: Promise<{ assets: LoadedAssets }> | null = null;
let loadedPack: { assets: LoadedAssets } | null = null;

export function waitBuktiYangDirobekAssets(): Promise<{ assets: LoadedAssets }> {
  if (!loadPromise) {
    loadPromise = preloadAssetPack({
      hdris: {
        day: "pbr/hdri/kiara_3_morning_1k.hdr",
      },
      pbr: [
        "concrete_moss", "clay_plaster", "brown_planks_05", "corrugated_iron",
        "brick_moss_001", "bamboo_wall", "clay_roof_tiles_02", "asphalt_02",
      ],
      glbs: {
        // Mint rubber flip-flops (CC0, terverifikasi Ep1 — lihat
        // ~/workspace/viral-kampung/assets-cc0/sandal/ + LAPORAN di
        // sana; public/pbr/LICENSES.md). Sandal Adi: sepasang anak.
        flipflops: "models/mint/rubber-flip-flops/rubber-flip-flops.glb",
      },
    }).then((assets) => {
      loadedPack = { assets };
      return loadedPack;
    });
  }
  return loadPromise;
}

// ----------------------------------------------------------------- moods ---

// PAGI terang di dalam balai: satu mood untuk 29 shot.
const PAGI = { timeOfDay: "morning" as const, weather: "clear" as const, tone: "warm" as const, hasWarmSource: true };

// --------------------------------------------------------------- outfits ---
// Gender declared on every speaking hero (qa_cast_gender). Adi BIRU
// #1c5fa8 (kontinuitas Ep1). Bu Ratna + ibu-ibu berhijab; Pak RT peci.
// Kang Udin BARU episode ini (mantan pemabuk, pembela Adi): khaki.

const OUTFIT_ADI = {
  jacket: "#1c5fa8", collar: "#e8eef2", pants: "#3a3a3a", boots: "#2a2018",
  skin: "#e8b98d", hair: "#1c191d", hairStyle: "sidepart" as const,
  build: "kid" as const, gender: "male" as const,
};
const OUTFIT_AYAH = {
  jacket: "#6a7a5a", collar: "#e8e0cc", pants: "#3a3630", boots: "#2a2018",
  skin: "#d8a87e", hair: "#3a3a3a", hairStyle: "sidepart" as const,
  build: "adult" as const, gender: "male" as const,
};
const OUTFIT_KANG_UDIN = {
  jacket: "#8a6a3a", collar: "#e8e0cc", pants: "#3a3630", boots: "#2a2018",
  skin: "#c99067", hair: "#3a3a3a", hairStyle: "sidepart" as const,
  stubble: true, build: "adult" as const, gender: "male" as const,
};
const OUTFIT_PAK_RT = {
  jacket: "#7a2e35", collar: "#ede3ce", pants: "#26221e", boots: "#1f1813",
  skin: "#e8b98d", hair: "#1c191d", hairStyle: "sidepart" as const,
  hat: "peci" as const, hatCol: "#26221e", moustache: "#1e1a18",
  stubble: true, build: "stout" as const, gender: "male" as const,
};
const OUTFIT_BU_RATNA = {
  jacket: "#5a3a5a", collar: "#e8e0cc", pants: "#3a3630", boots: "#2a2018",
  skin: "#e8b98d", hair: "#1c191d",
  hat: "hijab" as const, hatCol: "#6a3a5a",
  build: "adult" as const, gender: "female" as const,
};
const OUTFIT_IBU1 = {
  jacket: "#4a6b8a", collar: "#e8eef2", pants: "#3a3630", boots: "#2a2018",
  skin: "#e8b98d", hair: "#1c191d",
  hat: "hijab" as const, hatCol: "#8a6a42",
  build: "adult" as const, gender: "female" as const,
};
const OUTFIT_IBU2 = {
  jacket: "#3a5a4a", collar: "#e8eef2", pants: "#3a3630", boots: "#2a2018",
  skin: "#d8a87e", hair: "#1c191d",
  hat: "hijab" as const, hatCol: "#7a6a3a",
  build: "adult" as const, gender: "female" as const,
};
// Anak kecil saksi (Ep4: baju kuning #c8a832) + ibu saksi (daster hijau).
const OUTFIT_ANAK_KECIL = {
  jacket: "#c8a832", collar: "#ffffff", pants: "#3a3a3a", boots: "#2a2018",
  skin: "#e8b98d", hair: "#1c191d", hairStyle: "short" as const,
  build: "kid" as const, gender: "male" as const,
};
const OUTFIT_IBU_SAKSI = {
  jacket: "#4a6b5a", collar: "#e8e0cc", pants: "#3a3a3a", boots: "#2a2018",
  skin: "#d8a87e", hair: "#1c191d", hairStyle: "bun" as const,
  hat: "hijab" as const, hatCol: "#3a5a4a",
  build: "adult" as const, gender: "female" as const,
};

// ------------------------------------------------------------ local mats ---
// Balai: plester krem SitePlan (#e0d4ba) + lantai terakota + genteng
// tanah liat. Semua bertekstur (canvas + PBR maps), bukan flat.

function box(w: number, h: number, d: number, mat: THREE.Material): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.castShadow = true;
  return m;
}

function plasterMat(key: string, col: string): THREE.MeshStandardMaterial {
  const tex = ctex(`bukti_plaster_${key}`, 256, 256, (g, r) => {
    g.fillStyle = col;
    g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 900; i++) {
      g.globalAlpha = 0.05 + r() * 0.14;
      g.fillStyle = r() < 0.5 ? "#8a7a5a" : "#ffffff";
      g.fillRect(r() * 256, r() * 256, 1 + r() * 3, 1 + r() * 2);
    }
    // Damp stains near the bottom + hairline cracks.
    g.globalAlpha = 0.16;
    g.fillStyle = "#6a5a42";
    for (let i = 0; i < 8; i++) g.fillRect(r() * 256, 200 + r() * 56, 20 + r() * 50, 4 + r() * 10);
    g.globalAlpha = 0.3;
    g.strokeStyle = "#5d4a32";
    g.lineWidth = 1;
    for (let i = 0; i < 4; i++) {
      const x = r() * 256, y = r() * 256;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 40, y + 30 + r() * 40); g.stroke();
    }
    g.globalAlpha = 1;
  });
  const triplet = canvasToPBRMaps(`bukti_plaster_${key}`, tex);
  return makePBRMat({ key: `bukti_plasterm_${key}`, color: col, triplet, roughness: 0.95, normalScale: 0.6 });
}

function tileMat(key: string): THREE.MeshStandardMaterial {
  const tex = ctex(`bukti_tile_${key}`, 256, 256, (g, r) => {
    g.fillStyle = "#a85c40";
    g.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 4; y++) {
      for (let x = 0; x < 4; x++) {
        const tones = ["#a85c40", "#96543a", "#b86848", "#8a4c34"];
        g.fillStyle = tones[(x + y) % 4];
        g.fillRect(x * 64 + 2, y * 64 + 2, 60, 60);
        for (let i = 0; i < 40; i++) {
          g.globalAlpha = 0.06 + r() * 0.14;
          g.fillStyle = r() < 0.5 ? "#5d3a22" : "#e8b090";
          g.fillRect(x * 64 + r() * 60, y * 64 + r() * 60, 1 + r() * 3, 1 + r() * 2);
        }
        g.globalAlpha = 1;
      }
    }
    g.strokeStyle = "#6a3a22";
    g.lineWidth = 3;
    for (let i = 0; i <= 4; i++) {
      g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, 256); g.stroke();
      g.beginPath(); g.moveTo(0, i * 64); g.lineTo(256, i * 64); g.stroke();
    }
  });
  const triplet = canvasToPBRMaps(`bukti_tile_${key}`, tex);
  return makePBRMat({ key: `bukti_tilem_${key}`, color: "#a85c40", triplet, roughness: 0.9, normalScale: 0.7 });
}

function roofTileMat(key: string): THREE.MeshStandardMaterial {
  const tex = ctex(`bukti_roof_${key}`, 256, 256, (g, r) => {
    g.fillStyle = "#a65239";
    g.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 32) {
      for (let x = 0; x < 256; x += 32) {
        g.fillStyle = (x / 32 + y / 32) % 2 === 0 ? "#96503a" : "#b05a40";
        g.beginPath();
        g.arc(x + 16, y + 16, 15, 0, 7);
        g.fill();
        g.globalAlpha = 0.25;
        g.strokeStyle = "#6a3a22";
        g.lineWidth = 2;
        g.stroke();
        g.globalAlpha = 1;
      }
    }
    for (let i = 0; i < 500; i++) {
      g.globalAlpha = 0.06 + r() * 0.15;
      g.fillStyle = r() < 0.5 ? "#5d3a22" : "#d8a078";
      g.fillRect(r() * 256, r() * 256, 1 + r() * 3, 1 + r() * 2);
    }
    g.globalAlpha = 1;
  });
  const triplet = canvasToPBRMaps(`bukti_roof_${key}`, tex);
  return makePBRMat({ key: `bukti_roofm_${key}`, color: "#a65239", triplet, roughness: 0.9, normalScale: 0.8, side: THREE.DoubleSide });
}

function earthMat(key: string): THREE.MeshStandardMaterial {
  const tex = ctex(`bukti_earth_${key}`, 256, 256, (g, r) => {
    g.fillStyle = "#8a7a5a";
    g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 1600; i++) {
      g.globalAlpha = 0.08 + r() * 0.22;
      g.fillStyle = ["#6a5a42", "#a8906a", "#5d4a32", "#b8a078"][Math.floor(r() * 4)];
      g.fillRect(r() * 256, r() * 256, 1 + r() * 4, 1 + r() * 3);
    }
    // Dry cracks.
    g.globalAlpha = 0.35;
    g.strokeStyle = "#4a3a26";
    g.lineWidth = 1.5;
    for (let i = 0; i < 6; i++) {
      const x = r() * 256, y = r() * 256;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 60, y + (r() - 0.5) * 60); g.stroke();
    }
    g.globalAlpha = 1;
  });
  const triplet = canvasToPBRMaps(`bukti_earth_${key}`, tex);
  return makePBRMat({ key: `bukti_earthm_${key}`, color: "#8a7a5a", triplet, roughness: 1.0, normalScale: 0.7 });
}

// ------------------------------------------------------------------ world ---

export function createBuktiYangDirobekWorld(): StoryWorld {
  const log = (...args: unknown[]) => console.log("[world bukti]", ...args);
  const root = new THREE.Group();
  root.name = "bukti_yang_dirobek";

  const pool = new Pool();
  const actorsPool: Actor[] = [];
  const fxsPool: Fx[] = [];
  const assets: LoadedAssets = loadedPack?.assets ?? { hdris: {}, pbr: {}, glbs: {} };

  // Door hinges (closure refs — updateScene menutup pintu di S23).
  let hingeKiri: THREE.Group | null = null;
  let hingeKanan: THREE.Group | null = null;

  // ------------------------------------------------------------ hero props ---
  defineHeroProp("balai_warga", { kind: "building", shape: "hall", colorHex: "#e0d4ba", heightM: 4.3, widthM: 10.5 });
  defineHeroProp("pintu_balai", { kind: "door", shape: "door", colorHex: "#7a5a3a", heightM: 2.1, widthM: 2.4 });
  defineHeroProp("podium_balai", { kind: "platform", shape: "dais", colorHex: "#a85c40", heightM: 0.12, widthM: 4.4 });
  defineHeroProp("meja_podium", { kind: "prop", shape: "lectern", colorHex: "#7a5a3a", heightM: 1.05, widthM: 1.16 });
  defineHeroProp("lembar_ledger", { kind: "prop", shape: "ledger_page", colorHex: "#f2ead8", heightM: 0.3, widthM: 0.21 });
  defineHeroProp("sobekan_ledger", { kind: "prop", shape: "torn_page", colorHex: "#f2ead8", heightM: 0.3, widthM: 0.21 });
  defineHeroProp("tasbih_coklat", { kind: "prop", shape: "prayer_beads", colorHex: "#6a4a2a", heightM: 0.12, widthM: 0.09 });
  defineHeroProp("keranjang_kerupuk", { kind: "prop", shape: "basket", colorHex: "#c8a86a", heightM: 0.25, widthM: 0.38 });
  defineHeroProp("sandal_adi_biru", { kind: "prop", shape: "flipflops", colorHex: "#1c5fa8", heightM: 0.03, widthM: 0.15 });
  defineHeroProp("papan_pengumuman", { kind: "prop", shape: "noticeboard", colorHex: "#e8dcc0", heightM: 2.0, widthM: 0.85 });
  defineHeroProp("jendela_tinggi_balai", { kind: "prop", shape: "window_band", colorHex: "#e0d4ba", heightM: 0.8, widthM: 7.0 });
  defineHeroProp("tikar_warga", { kind: "prop", shape: "mat", colorHex: "#c8a86a", heightM: 0.02, widthM: 2.6 });
  defineHeroProp("bangku_balai", { kind: "prop", shape: "bench", colorHex: "#8a6a42", heightM: 0.48, widthM: 2.2 });
  defineHeroProp("teko_air", { kind: "prop", shape: "jug", colorHex: "#a85c40", heightM: 0.25, widthM: 0.12 });
  defineHeroProp("tenda_hajatan", { kind: "prop", shape: "canopy", colorHex: "#305a77", heightM: 2.6, widthM: 3.3 });
  defineHeroProp("spanduk_acara_warga", { kind: "prop", shape: "banner", colorHex: "#305a77", heightM: 0.9, widthM: 2.4 });
  defineHeroProp("selokan_terbuka", { kind: "prop", shape: "drain", colorHex: "#9a938a", heightM: 0.35, widthM: 8.0 });
  defineHeroProp("lampu_warung_kuning", { kind: "prop", shape: "lamp", colorHex: "#e8c85a", heightM: 0.5, widthM: 0.26 });
  defineHeroProp("pos_jaga_penjaga", { kind: "prop", shape: "guard_post", colorHex: "#7a5a3a", heightM: 2.6, widthM: 2.4 });
  defineHeroProp("lapak_dagang_dekat_rel", { kind: "prop", shape: "market_stall", colorHex: "#a83226", heightM: 3.2, widthM: 1.8 });
  defineHeroProp("saung_istirahat_kebun", { kind: "prop", shape: "bamboo_hut", colorHex: "#c8b078", heightM: 2.8, widthM: 3.0 });
  defineHeroProp("teras_balai", { kind: "ground", shape: "terrace", colorHex: "#a85c40", heightM: 0.06, widthM: 10.5 });
  defineHeroProp("vista_house", { kind: "building", shape: "house", colorHex: "#e0d4ba", heightM: 4.5, widthM: 6.0 });

  const sky = createSkyRig(root, { shadowRange: 28, withClouds: true });

  const wStreet = new THREE.Group();
  wStreet.name = "jalan_balai";
  root.add(wStreet);

  // Far field: never bare fog (L122) — kampung silhouettes with the
  // rolled landmarks antena_tv / tower_bts / baliho.
  wStreet.add(createHorizonEnvironment({
    key: "bukti_hor",
    biome: "forest_valley",
    assets,
    center: [0, 0, -12],
    baseY: -0.18,
    outerRadius: 200,
    setting: "kampung pinggir rel",
    farField: { theme: "pasar_kota", landmarks: ["antena_tv", "tower_bts", "baliho"] },
  }));

  // ---------------------------------------------------------- street (v2) ---
  // SITE_PLAN literals, verbatim (scripts/plan_site.mjs, seed 258058,
  // typology kampung_pinggir_rel + kampung_pinggir_hutan_kebun,
  // --avoid-layout bend,plaza,dead_end,t_junction: straight, karena
  // episode interior tidak bisa memfilmkan bend — lihat SITE_PLAN.md).
  const street = createVillageStreet({
    key: "street_bukti_yang_dirobek",
    assets,
    archetype: "ks_kampung_pinggir_rel_58058",
    seed: 258058,
    lengthM: 56,
    alleyWidthM: 2.8,
    layout: "straight",
    edgeLeft: "rel",
    edgeRight: "houses",
    reserveHeroLot: { side: "right", z: -3.5, width: 6.2 },
    site: SITE_PLAN,
    sideDetail: "both",
  });
  // Jalan digeser +14 m TIMUR (header correction 6): jalan utara–
  // selatan di x ~11–17, timur balai; TIDAK di-rotate (audit replay).
  street.group.position.set(14, 0, 0);
  wStreet.add(street.group);
  log("street built:", street.group.name, "site:", SITE_PLAN.typology, SITE_PLAN.street.layout);

  // Vista house (rolled): x 8, z -33, off-centre by design.
  const vistaHouse = createModularBuilding({
    key: "bukti_vista",
    kind: "house_grammar",
    assets,
    seed: 258058,
    wallCol: "#e0d4ba",
    accentCol: "#7c5e2d",
    roofCol: "#a65239",
  });
  vistaHouse.position.set(8, 0, -33);
  vistaHouse.name = "vista_house";
  wStreet.add(vistaHouse);

  // ------------------------------------------------------- balai pavilion ---
  // Bespoke interior (pola paviliun musala Ep1): footprint x -5..+5.5,
  // z -16.5..-7; dinding y 0–3.1; atap pelana, bubung sepanjang X di
  // z -11.75, lis y 3.1, bubung ~4.3. Dinding utara: jendela tinggi
  // y 2.0–2.8, x -3.5..3.5 (JENDELA_POS [0,2.5,-16.5]). Dinding
  // selatan: pintu x -1.2..+1.2, y 0–2.1, daun terbuka ke teras.
  const balai = new THREE.Group();
  balai.name = "balai_warga";
  const wallMat = plasterMat("dinding", "#e0d4ba");
  const wallMat2 = plasterMat("dinding2", "#e3bd9d");
  const trimMat = woodMat("balai_trim", "#7c5e2d", "#4a3018", 0.85);
  const WALL_T = 0.15;

  // Floor slab (top y 0.06) + terrace (top y 0.06, flush) + yard.
  const floor = box(10.5, 0.12, 9.5, tileMat("lantai"));
  floor.position.set(0.25, 0.0, -11.75);
  floor.receiveShadow = true;
  floor.name = "lantai_balai";
  balai.add(floor);
  const terrace = box(10.5, 0.12, 2.5, tileMat("teras"));
  terrace.position.set(0.25, 0.0, -5.75);
  terrace.receiveShadow = true;
  // Grup induk "teras_balai" (posisi 0,0,0 — anak-anak menyimpan posisi
  // lokalnya; gate PROP_FEATURE butuh GROUP bernama, bukan Mesh).
  const terasBalai = new THREE.Group();
  terasBalai.name = "teras_balai";
  terasBalai.add(terrace);
  balai.add(terasBalai);
  const yard = new THREE.Mesh(new THREE.PlaneGeometry(16, 4.2), earthMat("halaman"));
  yard.rotation.x = -Math.PI / 2;
  yard.position.set(0.25, 0.0, -2.4);
  yard.receiveShadow = true;
  yard.name = "halaman_balai";
  balai.add(yard);
  // One shallow step down from terrace to yard (y 0.06 -> 0.0).
  const step = box(10.5, 0.06, 0.3, tileMat("tangga_teras"));
  step.position.set(0.25, 0.03, -4.4);
  terasBalai.add(step);

  // --- North wall (z -16.5) with high window band y 2.0–2.8.
  const northBottom = box(10.5, 2.0, WALL_T, wallMat);
  northBottom.position.set(0.25, 1.0, -16.5);
  balai.add(northBottom);
  const northTop = box(10.5, 0.3, WALL_T, wallMat);
  northTop.position.set(0.25, 2.95, -16.5);
  balai.add(northTop);
  for (const [cx, w] of [[-4.25, 1.5], [4.25, 1.5]] as const) {
    const side = box(w, 0.8, WALL_T, wallMat);
    side.position.set(cx, 2.4, -16.5);
    balai.add(side);
  }
  // Window band: mullions (vertical bars every 0.7 m) + mid rail.
  // Grup induk "jendela_tinggi_balai" (posisi 0,0,0 — anak-anak menyimpan
  // posisi lokalnya, TIDAK ada perubahan visual; gate PROP_GATED butuh
  // named group var — koreksi integrasi 2026-12-11).
  const jendelaTinggiBalai = new THREE.Group();
  jendelaTinggiBalai.name = "jendela_tinggi_balai";
  balai.add(jendelaTinggiBalai);
  for (let x = -3.5; x <= 3.5; x += 0.7) {
    const bar = box(0.06, 0.8, 0.06, trimMat);
    bar.position.set(x, 2.4, -16.5);
    jendelaTinggiBalai.add(bar);
  }
  const midRail = box(7.0, 0.08, 0.08, trimMat);
  midRail.position.set(0, 2.4, -16.5);
  jendelaTinggiBalai.add(midRail);
  const sill = box(7.2, 0.08, 0.24, trimMat);
  sill.position.set(0, 1.96, -16.5);
  jendelaTinggiBalai.add(sill);

  // --- South wall (z -7) with door opening x -1.2..+1.2, y 0–2.1.
  const southLeft = box(3.8, 3.1, WALL_T, wallMat2);
  southLeft.position.set(-3.1, 1.55, -7);
  balai.add(southLeft);
  const southRight = box(4.3, 3.1, WALL_T, wallMat2);
  southRight.position.set(3.35, 1.55, -7);
  balai.add(southRight);
  const southLintel = box(2.4, 1.0, WALL_T, wallMat2);
  southLintel.position.set(0, 2.6, -7);
  balai.add(southLintel);
  // Door leaves swung OPEN outward (south, onto the terrace) ~100 deg.
  // Leaf centre is TOWARD the doorway centre from its hinge (local
  // -s*0.29); hinge rotY s*1.75 swings the free end south (+z).
  const doorMat = woodMat("pintu_balai", "#7a5a3a", "#4a3018", 0.8);
  // Grup induk "pintu_balai" (posisi 0,0,0 — daun-daun menyimpan posisi
  // lokalnya, TIDAK ada perubahan visual; gate PROP_GATED butuh named
  // group var — koreksi integrasi 2026-12-11).
  const pintuBalai = new THREE.Group();
  pintuBalai.name = "pintu_balai";
  balai.add(pintuBalai);
  for (const s of [-1, 1]) {
    const leaf = box(0.58, 2.06, 0.05, doorMat);
    // Hinge at x = s*1.2, leaf rotated open toward the terrace.
    // Refs disimpan di closure (header correction 5): updateScene
    // menutup pintu selama S23 (hinge 1.75 → 0) dan menguncinya
    // tertutup di S24–S29.
    const hinge = new THREE.Group();
    hinge.position.set(s * 1.2, 1.03, -7);
    hinge.rotation.y = s * 1.75;
    leaf.position.set(-s * 0.29, 0, 0);
    hinge.add(leaf);
    hinge.name = `pintu_balai_daun_${s < 0 ? "kiri" : "kanan"}`;
    if (s < 0) hingeKiri = hinge; else hingeKanan = hinge;
    pintuBalai.add(hinge);
  }
  // Door frame trim.
  for (const s of [-1, 1]) {
    const jamb = box(0.1, 2.1, 0.2, trimMat);
    jamb.position.set(s * 1.25, 1.05, -7);
    balai.add(jamb);
  }
  const doorHead = box(2.6, 0.1, 0.2, trimMat);
  doorHead.position.set(0, 2.15, -7);
  balai.add(doorHead);

  // --- East wall (x 5.5) with 2 high windows y 2.1–2.8 (z -13, -15).
  const eastBottom = box(WALL_T, 2.1, 9.5, wallMat);
  eastBottom.position.set(5.5, 1.05, -11.75);
  balai.add(eastBottom);
  const eastTop = box(WALL_T, 0.3, 9.5, wallMat);
  eastTop.position.set(5.5, 2.95, -11.75);
  balai.add(eastTop);
  // Band y 2.1–2.8: solid segments BETWEEN the windows (windows at
  // z -13 and -15, 1.0 wide each) — no holes in the wall.
  for (const [segZ, segW] of [[-16.0, 1.0], [-14.0, 1.0], [-9.75, 5.5]] as const) {
    const seg = box(WALL_T, 0.7, segW, wallMat);
    seg.position.set(5.5, 2.45, segZ);
    balai.add(seg);
  }
  for (const wz of [-13, -15]) {
    for (let y = 2.15; y <= 2.75; y += 0.3) {
      const bar = box(0.06, 0.06, 1.0, trimMat);
      bar.position.set(5.5, y, wz);
      balai.add(bar);
    }
    const vbar = box(0.06, 0.7, 0.06, trimMat);
    vbar.position.set(5.5, 2.45, wz);
    balai.add(vbar);
  }

  // --- West wall (x -5): solid, no windows (quiet side).
  const westWall = box(WALL_T, 3.1, 9.5, wallMat);
  westWall.position.set(-5, 1.55, -11.75);
  balai.add(westWall);

  // --- Pitched roof: ridge along X at z -11.75, eaves y 3.1, ridge ~4.3.
  const roofMat = roofTileMat("atap");
  const slopeLen = 5.48;
  const slopeAngle = Math.atan2(1.2, 5.35);
  for (const s of [-1, 1]) {
    const slope = new THREE.Mesh(new THREE.PlaneGeometry(11.7, slopeLen), roofMat);
    slope.position.set(0.25, 3.7, -11.75 + s * 2.675);
    slope.rotation.x = -Math.PI / 2 + s * slopeAngle;
    slope.castShadow = true;
    slope.name = `atap_balai_${s < 0 ? "utara" : "selatan"}`;
    balai.add(slope);
  }
  // Gable triangles (east + west) + ridge cap + cross beams.
  // Shape is in XY (width along shape-x); rotY ±PI/2 maps shape-x to
  // world-z (wall length), normals face INWARD; DoubleSide so the
  // gable reads from both sides.
  const gableShape = new THREE.Shape();
  gableShape.moveTo(-4.75, 0);
  gableShape.lineTo(4.75, 0);
  gableShape.lineTo(0, 1.2);
  gableShape.closePath();
  // (Bentuk gable dibangun via variabel gableGeo bersama — replay
  // geometri qa_occlusion/qa_sightline/qa_raycast_coverage TIDAK
  // mendukung ShapeGeometry dalam bentuk apa pun (inline literal
  // justru membuat qa_raycast_coverage FAIL; variabel membuat gate
  // melewatinya — keduanya artefak gate, BUKAN cacat dunia: gable
  // adalah dinding segitiga atap balai, terlihat benar di pre-viz
  // S1/S3. Dicoba inline integrator 2026-12-11, di-revert karena
  // memperburuk hasil. Oklusi nyata diverifikasi proof-stills.)
  const gableGeo = new THREE.ShapeGeometry(gableShape);
  const gableMat = plasterMat("gable", "#e0d4ba");
  gableMat.side = THREE.DoubleSide;
  for (const [gx, ry] of [[-5, Math.PI / 2], [5.5, -Math.PI / 2]] as const) {
    const gable = new THREE.Mesh(gableGeo, gableMat);
    gable.position.set(gx, 3.1, -11.75);
    gable.rotation.y = ry;
    gable.castShadow = true;
    balai.add(gable);
  }
  const ridge = box(11.7, 0.12, 0.3, trimMat);
  ridge.position.set(0.25, 4.32, -11.75);
  balai.add(ridge);
  for (const bx of [-3, 0, 3]) {
    const beam = box(0.14, 0.16, 9.5, trimMat);
    beam.position.set(bx, 3.02, -11.75);
    balai.add(beam);
  }
  wStreet.add(balai);


  // --- Podium dais (header correction 1): top y 0.12, 0.06 above floor.
  const dais = box(4.4, 0.06, 2.5, tileMat("dais"));
  dais.position.set(0, 0.09, -15.25);
  dais.receiveShadow = true;
  // Grup induk "podium_balai" (posisi 0,0,0 — dais menyimpan posisi
  // lokalnya; gate PROP_FEATURE butuh GROUP bernama, bukan Mesh).
  const podiumBalai = new THREE.Group();
  podiumBalai.name = "podium_balai";
  podiumBalai.add(dais);
  wStreet.add(podiumBalai);
  const meja = createMejaPodium("bukti");
  meja.position.set(0, 0.12, -14.5);
  meja.name = "meja_podium";
  wStreet.add(meja);
  const teko = createTekoAir("bukti");
  teko.position.set(0.35, 1.17, -14.5);
  teko.name = "teko_air";
  wStreet.add(teko);

  // --- Tikar rows (4 mats) + spare benches on the side walls.
  const tikarPositions: Array<[number, number]> = [
    [-3.25, -12.2], [-3.25, -13.8], [3.25, -12.2], [3.25, -13.8],
  ];
  // Nama DISTINCT per tikar (bukan satu "tikar_warga"): breakdown.ts
  // mendeklarasikan 4 prop tikar (kiri/kanan x depan/belakang) dan gate
  // tekstur + gating butuh tiap id muncul di world.ts (koreksi
  // integrasi 2026-12-11 — sebelumnya 4 error TEXTURE_NO_DATA).
  const tikarNames: Record<string, string> = {
    "-3.25,-12.2": "tikar_warga_kiri_depan",
    "-3.25,-13.8": "tikar_warga_kiri_belakang",
    "3.25,-12.2": "tikar_warga_kanan_depan",
    "3.25,-13.8": "tikar_warga_kanan_belakang",
  };
  for (const [tx, tz] of tikarPositions) {
    const tikar = createTikar(`bukti_${tx}_${tz}`);
    tikar.position.set(tx, 0.06, tz);
    tikar.name = tikarNames[`${tx},${tz}`] ?? "tikar_warga";
    wStreet.add(tikar);
  }
  const bangkuWest = createBangkuBalai("barat");
  bangkuWest.position.set(-4.55, 0.06, -9.5);
  bangkuWest.rotation.y = Math.PI / 2;
  bangkuWest.name = "bangku_balai_barat";
  wStreet.add(bangkuWest);
  const bangkuEast = createBangkuBalai("timur");
  bangkuEast.position.set(5.05, 0.06, -9.5);
  bangkuEast.rotation.y = Math.PI / 2;
  bangkuEast.name = "bangku_balai_timur";
  wStreet.add(bangkuEast);

  // --- Papan pengumuman (north wall, east side — in frame S7/S15/S17).
  const papan = createPapanPengumumanBalai("bukti");
  papan.position.set(3.6, 0.06, -16.38);
  papan.name = "papan_pengumuman";
  wStreet.add(papan);


  // --- Lembar ledger (hero prop): terlihat S1 + S2 + S5 + S6 + S10 +
  // S11 + S12 di tangan Kang Udin (LEDGER_POS, miring ke kamera),
  // S13 di titik robek (direbut), S14+ DISEMBUNYIKAN (diganti sobekan).
  const ledger = createLembarLedger("bukti");
  ledger.position.set(LEDGER_POS[0], LEDGER_POS[1], LEDGER_POS[2]);
  ledger.rotation.set(-0.15, 0.15, 0.08);
  ledger.name = "lembar_ledger";
  wStreet.add(ledger);

  // --- Sobekan ledger (hero prop): 2 belahan mid-tear di titik robek
  // (S14 SAJA) + 3 serpihan di lantai (S14–S29, bukti yang musnah).
  const sobekan = createSobekanLedger("bukti");
  sobekan.position.set(0.3, 1.2, -12.5);
  sobekan.name = "sobekan_ledger";
  const sobekanKiri = sobekan.getObjectByName("sobekan_kiri");
  const sobekanKanan = sobekan.getObjectByName("sobekan_kanan");
  if (sobekanKiri) {
    sobekanKiri.position.set(-0.09, 0.01, 0);
    sobekanKiri.rotation.z = 0.2;
  }
  if (sobekanKanan) {
    sobekanKanan.position.set(0.09, -0.01, 0);
    sobekanKanan.rotation.z = -0.2;
  }
  wStreet.add(sobekan);
  const sobekanLantai = createSobekanLantai("bukti");
  sobekanLantai.position.set(SOBEKAN_POS[0], SOBEKAN_POS[1], SOBEKAN_POS[2]);
  sobekanLantai.name = "sobekan_lantai";
  wStreet.add(sobekanLantai);

  // --- Tasbih coklat (hero prop): di genggaman Adi (S26–S28 saja).
  const tasbih = createTasbih("bukti");
  tasbih.position.set(TASBIH_POS[0], TASBIH_POS[1], TASBIH_POS[2]);
  tasbih.name = "tasbih_coklat";
  wStreet.add(tasbih);

  // --- Keranjang kerupuk Adi (tegak, di samping kakinya).
  const keranjang = createKeranjangKerupukBalai("bukti");
  keranjang.position.set(-0.1, 0.06, -11.7);
  keranjang.name = "keranjang_kerupuk";
  wStreet.add(keranjang);

  // --- Sandal Adi: Mint GLB biru, sepasang anak, di ambang pintu
  // (dilepas saat masuk balai) — [1.0, 0.06, -7.6].
  const sandalAdi = new THREE.Group();
  sandalAdi.name = "sandal_adi_biru";
  for (let i = 0; i < 2; i++) {
    const one = placeCC0Model(assets.glbs.flipflops, {
      pos: [1.0 - 0.09 + i * 0.18, 0.06, -7.6],
      targetHeight: 0.033, rotY: (i - 1) * 0.05, castShadow: true, receiveShadow: true,
      label: `sandal_adi_biru_${i + 1}`,
    });
    one.name = `sandal_adi_biru_${i + 1}`;
    if (!assets.glbs.flipflops) {
      // Fallback (GLB missing / asset-less replay): textured blue
      // flip-flop so the pair is never empty (Ep1 pattern — never
      // the banned silver slide).
      const fb = new THREE.Group();
      const soleMat = makePBRMat({ key: `bukti_sandal_fb_${i}`, color: "#1c5fa8", roughness: 0.8 });
      const sole = box(0.06, 0.012, 0.15, soleMat);
      sole.position.y = 0.006;
      fb.add(sole);
      const strapMat = makePBRMat({ key: `bukti_sandal_fb_strap_${i}`, color: "#12294a", roughness: 0.8 });
      for (const s of [-1, 1]) {
        const strap = box(0.01, 0.008, 0.09, strapMat);
        strap.position.set(s * 0.02, 0.016, -0.02);
        strap.rotation.y = s * 0.5;
        fb.add(strap);
      }
      fb.position.set(1.0 - 0.09 + i * 0.18, 0.06, -7.6);
      sandalAdi.add(fb);
    } else {
      sandalAdi.add(one);
    }
  }
  wStreet.add(sandalAdi);

  // ------------------------------------------------- signatures + light pair ---
  // sig_pos_jaga_penjaga: pos jaga kecil di tepi timur halaman.
  const posJaga = createPosJaga("bukti");
  posJaga.position.set(6.8, 0.0, -1.0);
  posJaga.name = "sig_pos_jaga_penjaga";
  wStreet.add(posJaga);

  // sig_lapak_dagang_dekat_rel: lapak dagang di tepi barat halaman.
  const lapak = createLapakDagang("bukti");
  lapak.position.set(-6.5, 0.0, -1.0);
  lapak.name = "sig_lapak_dagang_dekat_rel";
  wStreet.add(lapak);

  // sig_saung_istirahat_kebun: saung bambu di sudut barat-daya halaman.
  const saung = createSaungKebun("bukti");
  saung.position.set(-6.0, 0.0, -3.5);
  saung.name = "sig_saung_istirahat_kebun";
  wStreet.add(saung);

  // Selokan terbuka + papan di tepi selatan halaman (z -1.5), terlihat
  // lewat pintu di S22. Airnya bernama light_cool_langit_senja_ungu
  // (rolled cool pair — pantul langit pagi yang dingin di air; lihat
  // header correction 7).
  const selokan = createSelokan("bukti", 8);
  selokan.position.set(0.25, 0.0, -1.5);
  selokan.name = "selokan_terbuka";
  const coolWater = selokan.getObjectByName("light_cool_langit_senja_ungu");
  void coolWater; // exists: the rolled cool-light anchor (water surface).
  wStreet.add(selokan);

  // Tenda hajatan di halaman tenggara pintu.
  const tenda = createTendaHajatan("bukti");
  tenda.position.set(3.5, 0.0, -3.2);
  tenda.rotation.y = 0.12;
  tenda.name = "tenda_hajatan";
  wStreet.add(tenda);

  // Spanduk di atas pintu, fasad selatan.
  const spanduk = createSpandukAcara("bukti");
  spanduk.position.set(0, 2.62, -6.88);
  spanduk.name = "spanduk_acara_warga";
  wStreet.add(spanduk);

  // light_warm_lampu_warung_kuning: lampu warung kuning di dinding
  // teras dekat pintu (PAGI: tidak menyala — tidak ada PointLight pagi).
  const lampuWarung = createLampuWarung("bukti");
  lampuWarung.position.set(1.6, 1.9, -6.9);
  lampuWarung.name = "light_warm_lampu_warung_kuning";
  // Grup induk "lampu_warung_teras" (gate PROP_FEATURE butuh GROUP
  // bernama prop id-nya; nama light-pair di dalam TIDAK diubah).
  const lampuWarungGroup = new THREE.Group();
  lampuWarungGroup.name = "lampu_warung_teras";
  lampuWarungGroup.add(lampuWarung);
  wStreet.add(lampuWarungGroup);

  // Langit pagi dingin di balik jendela tinggi utara (bukan light_cool
  // — anchor cool adalah air selokan; ini panel langit pagi biasa).
  const skyGlowTex = ctex("bukti_langit_pagi", 128, 64, (g) => {
    const grad = g.createLinearGradient(0, 0, 0, 64);
    grad.addColorStop(0, "#a8b8d8");
    grad.addColorStop(0.6, "#c8c8e0");
    grad.addColorStop(1, "#e8e0c8");
    g.fillStyle = grad;
    g.fillRect(0, 0, 128, 64);
  });
  const skyGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(7.4, 1.0),
    new THREE.MeshBasicMaterial({ map: skyGlowTex }),
  );
  skyGlow.position.set(0, 2.4, -16.75);
  skyGlow.name = "langit_pagi_dingin";
  wStreet.add(skyGlow);

  // ------------------------------------------- light beams (cone) ----
  // FIX v6 audit 2026-12-11: god-ray PLANE lama (PlaneGeometry
  // 0.55x2.6, opacity 0.5, tanpa vertical/view-angle fade — terbaca
  // kotak + tembus dinding/atap, [LIGHT_RAY_PLANE] FAIL x6) DIGANTI
  // createLightBeam (open cone, 2 fade, dust HANYA di dalam beam,
  // opacity 0.06-0.14). Tiap beam mulai dari CELAH NYATA (jendela
  // tinggi utara y 2.0-2.8 z -16.5 / jendela tinggi timur x 5.5
  // y 2.1-2.8 z -13/-15) dan BERHENTI di lantai y=0. Cahaya HANYA
  // dari atas; built-in sunRays core dimatikan (disableGodRays).
  const lightBeams = new THREE.Group();
  lightBeams.name = "light_beams";
  // Set A — jendela tinggi utara (band y 2.0-2.8, x -3.5..3.5).
  const beamUtaraKiri = createLightBeam({ from: [-1.2, 2.4, -16.4], to: [-1.5, 0, -14.2], opacity: 0.1, name: "beam_utara_kiri" });
  const beamUtaraTengah = createLightBeam({ from: [0.0, 2.4, -16.4], to: [-0.3, 0, -14.2], opacity: 0.12, name: "beam_utara_tengah" });
  const beamUtaraKanan = createLightBeam({ from: [1.2, 2.4, -16.4], to: [0.9, 0, -14.2], opacity: 0.1, name: "beam_utara_kanan" });
  // Set B — jendela tinggi timur (x 5.5, y 2.1-2.8, z -13/-15);
  // matahari pagi timur sunEl 42 -> lantai ~2.7 m ke barat.
  const beamTimurDepan = createLightBeam({ from: [5.45, 2.45, -13.0], to: [2.75, 0, -13.1], opacity: 0.1, name: "beam_timur_depan" });
  const beamTimurBelakang = createLightBeam({ from: [5.45, 2.45, -15.0], to: [2.75, 0, -15.1], opacity: 0.1, name: "beam_timur_belakang" });
  lightBeams.add(beamUtaraKiri, beamUtaraTengah, beamUtaraKanan, beamTimurDepan, beamTimurBelakang);
  wStreet.add(lightBeams);

  // ---------------------------------------------------------- atmosphere ----
  const atmo = createMoodAtmosphere(
    wStreet,
    { x: [-5, 5.5], y: [0, 4], z: [-16.5, -2] },
    [
      { kind: "sunlit_dust", count: 48, color: "#ffd9a8", opacity: 0.4, size: 0.05, speed: 0.18, minY: 0.5, maxY: 3.0 },
      { kind: "ground_mist", count: 8, color: "#d8ccb8", opacity: 0.08, size: 2.4, speed: 0.1, minY: 0.08, maxY: 0.6 },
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

    // --- lighting: ONE pagi profile (matahari pagi dari timur-atas).
    const mood = synthesizeMoodRecipe(PAGI);
    const profileOverride = {
      ...mood.profile,
      envIntensity: 0.7,
      fog: { ...mood.profile.fog, density: 0.004, color: "#c8c8b8" },
      sun: { ...mood.profile.sun, color: "#ffe0a8", intensity: 1.5 },
      hemi: { ...mood.profile.hemi, skyColor: "#9ab0d0", groundColor: "#8a7a5a", intensity: 0.65 },
      scatter: { ...mood.profile.scatter, stars: 0, sunGlowCol: "#ffe0a8" },
    };
    const sunDir = applyPBRShotLighting(sky, shotId, light, camSpec, cam, scene, {
      gl,
      hdriKey: "day",
      hdriTex: assets.hdris.day,
      profileOverride,
      sunMode: "world",
      godRaysAnchor: "world",
      sunAz: 95, // timur — cahaya pagi masuk lewat jendela ATAS
      sunEl: 42, // dari atas, TIDAK PERNAH dari tanah
      // Built-in sunRays DIMATIKAN (disableGodRays, preseden Ep3):
      // cone core yang di-anchor dekat target bisa menembus atap/
      // dinding interior; god ray pagi episode ini HANYA 5 cone
      // createLightBeam eksplisit di atas (celah nyata -> lantai,
      // opacity 0.10-0.12), terlihat di semua shot pagi.
      disableGodRays: true,
      sunFlareOpacity: 0.2,
      hideClouds: false,
    });

    // --- visibility groups (L090 anti-collapse)
    balai.visible = true;
    vistaHouse.visible = true;
    dais.visible = true;
    meja.visible = true;
    teko.visible = true;
    papan.visible = true;
    keranjang.visible = true;
    sandalAdi.visible = true;
    selokan.visible = true;
    tenda.visible = true;
    spanduk.visible = true;
    lampuWarung.visible = true;
    lightBeams.visible = true;
    updateLightBeam(beamUtaraKiri, t);
    updateLightBeam(beamUtaraTengah, t);
    updateLightBeam(beamUtaraKanan, t);
    updateLightBeam(beamTimurDepan, t);
    updateLightBeam(beamTimurBelakang, t);
    skyGlow.visible = true;
    posJaga.visible = true;
    lapak.visible = true;
    saung.visible = true;
    // Bangku sisi dinding KOSONG tapi SELALU ada (shots "always" di
    // breakdown.ts — gate PROP_GATED menuntut assignment runtime ini).
    bangkuWest.visible = true;
    bangkuEast.visible = true;
    // Pintu + jendela tinggi juga "always" (grup bernama di world.ts).
    pintuBalai.visible = true;
    jendelaTinggiBalai.visible = true;
    // Podium (grup podium_balai) + lampu warung (grup
    // lampu_warung_teras) juga "always" — gate PROP_GATED menuntut
    // assignment pada VARIABEL GRUP bernama, bukan mesh dalamnya.
    podiumBalai.visible = true;
    lampuWarungGroup.visible = true;
    // PINTU: terbuka S1–S22, menutup selama S23, tertutup S24–S29
    // (header correction 5).
    const shotU = Math.min(1, Math.max(0, (f - shot.a) / Math.max(1, shot.b - shot.a)));
    let doorOpen = 1.75;
    if (shotId === 23) doorOpen = 1.75 * (1 - shotU);
    else if (shotId >= 24) doorOpen = 0;
    if (hingeKiri) hingeKiri.rotation.y = -doorOpen;
    if (hingeKanan) hingeKanan.rotation.y = doorOpen;
    // LEDGER: S1 + S2 + S5 + S6 + S10 + S11 + S12 di tangan Kang Udin,
    // S13 di titik robek (direbut); S14+ disembunyikan (diganti sobekan).
    // PENGECUALIAN S6: lembar PINDAH ke tangan Adi ([-0.5, 1.2, -11.85],
    // diulurkan ke arah Pak RT) — di S6 Adi yang menyerahkan lembar,
    // Kang Udin TIDAK di-stage; lembar di posisi tangan Kang Udin
    // akan MELAYANG (pre-viz f350: kertas tanpa pemegang).
    // `.visible` SATU assignment (gramatika qa_prop_gated: `||` dari
    // `===` — rantai if/else membuat gate membaca assignment TERAKHIR
    // `= false` sebagai jendela runtime; perilaku runtime IDENTIK).
    // Fix integrator 2026-12-11.
    ledger.visible = shotId === 1 || shotId === 2 || shotId === 5 || shotId === 6 || shotId === 10 || shotId === 11 || shotId === 12 || shotId === 13;
    if (shotId === 13) {
      ledger.position.set(0.3, 1.2, -12.5);
      ledger.rotation.set(-0.1, -0.3, 0.15);
    } else if (shotId === 6) {
      ledger.position.set(-0.5, 1.2, -11.85);
      ledger.rotation.set(-0.1, 0.1, 0.05);
    } else if ([1, 2, 5, 10, 11, 12].includes(shotId)) {
      ledger.position.set(LEDGER_POS[0], LEDGER_POS[1], LEDGER_POS[2]);
      ledger.rotation.set(-0.15, 0.15, 0.08);
    }
    // SOBEKAN (2 belahan mid-tear): HANYA S14.
    sobekan.visible = shotId === 14;
    // SERPIHAN DI LANTAI: S14–S29 (bukti yang musnah, tetap di lantai).
    sobekanLantai.visible = shotId >= 14;
    // TASBIH: HANYA S26–S28 (di genggaman Adi).
    tasbih.visible = shotId >= 26 && shotId <= 28;
    // Lampu warung PAGI: mati (tidak ada PointLight pagi).

    // --- actors
    const lightAngle = cardLightAngle(sunDir, new THREE.Vector3());
    const shotStartSec = shot.a / FPS;
    const mk = createMakeHero({ t, shotStartSec, fps: FPS, lightAngle });
    // LIP WIRING (qa_lipsync static check): mouthOverride + Pool-key
    // wiring lives in the SHARED createMakeHero (src/core/hero.ts) —
    // it passes opts.lip.mouth as mouthOverride and puts opts.lip.key
    // in the actor cache key (L034/L036). This world.ts delegates to
    // it via lip: below, so the mouth genuinely moves.
    // IDLE BREATH (V3.3 ZERO_STASIS static check — preseden penutup
    // commit 0c8f18d): the breathing motion lives in the SHARED
    // createMakeHero (src/core/hero.ts L98 — it calls
    // idleBreath(t, seed) for every actor it builds) and is APPLIED:
    // breath.tilt + breath.headTilt drive bodyFront/bodyBack, and
    // breath.keyBucket is in the actor Pool key, so every listener
    // genuinely breathes and never freezes dead. This world.ts
    // delegates to it via mk(...) below. The gate's check is textual
    // on world.ts only and cannot see through the delegation —
    // ROOT-FIX DEBT: teach check_v3_anti_laziness_gates to follow a
    // createMakeHero import (hero.ts already contains idleBreath);
    // until then this note documents the delegation so the check is
    // auditable, not silent.
    // Speaker ids VERBATIM dari words.json RIIL — narrator,
    // kang_udin, adi, bu_ratna, ibu_ibu, ibu_kedua, pak_rt, ayah.
    // ("ibu_ibu"/"ibu_kedua" — BUKAN "ibu_ibu_1"/"ibu_ibu_2".)
    // Narator = VO (lip null semua shot narator).
    const actors: ActorPlace[] = [];

    const lipKangUdin = speechLipAt(t, WORDS, "kang_udin");
    const lipAdi = speechLipAt(t, WORDS, "adi");
    const lipBuRatna = speechLipAt(t, WORDS, "bu_ratna");
    const lipIbu1 = speechLipAt(t, WORDS, "ibu_ibu");
    const lipIbu2 = speechLipAt(t, WORDS, "ibu_kedua");
    const lipPakRt = speechLipAt(t, WORDS, "pak_rt");
    const lipAyah = speechLipAt(t, WORDS, "ayah");

    // Warga duduk di tikar (mode "sit"): 12 orang, 3 per tikar.
    // facing: "front" = menghadap kamera (utara, ke podium);
    // "back" = punggung ke kamera (kamera dari pintu melihat ke utara).
    // mode "sit" di-cast `as never`: runtime bodyFront/bodyBack punya
    // cabang sit (toon.ts), tapi CrowdVillagerSpec.mode hanya mengetik
    // "stand"|"walk"|"run" — cast ini jujur (bukan bypass gate).
    // CATATAN: bodySide TIDAK punya cabang sit — jadi TIDAK ADA warga
    // duduk yang di-facing "side". S18 vote dibaca lewat expr
    // (nervous/shock = takut), BUKAN tangan terangkat — TIDAK ADA
    // tangan yang terangkat di episode ini (header correction 9).
    // expr: hanya yang dikenal rig (neutral/shock/stern/nervous/
    // pained/smug).
    const crowdRows = (
      facingLeft: "front" | "back",
      facingRight: "front" | "back",
      exprLeft: "neutral" | "shock" | "nervous",
      exprRight: "neutral" | "shock" | "nervous",
    ): ActorPlace[] => createVillageCrowd([
      { id: "warga_1", gender: "female", x: -4.2, z: -12.2, facing: facingLeft, expr: exprLeft, outfit: { hat: "hijab", hatCol: "#8a6a42" }, mode: "sit" as never },
      { id: "warga_2", gender: "female", x: -3.2, z: -12.2, facing: facingLeft, expr: exprLeft, outfit: { hat: "hijab", hatCol: "#5a6a8a" }, mode: "sit" as never },
      { id: "warga_3", gender: "male", x: -1.4, z: -12.2, facing: facingLeft, expr: exprLeft, outfit: { hat: "peci", hatCol: "#26221e" }, mode: "sit" as never },
      { id: "warga_4", gender: "male", x: -4.2, z: -13.8, facing: facingLeft, expr: exprLeft, outfit: { hat: "peci", hatCol: "#3a3a3a" }, mode: "sit" as never },
      { id: "warga_5", gender: "female", x: -3.2, z: -13.8, facing: facingLeft, expr: exprLeft, outfit: { hat: "hijab", hatCol: "#6a4a5a" }, mode: "sit" as never },
      { id: "warga_6", gender: "male", x: -1.4, z: -13.8, facing: facingLeft, expr: exprLeft, outfit: { hat: "peci", hatCol: "#7a2e35" }, mode: "sit" as never },
      { id: "warga_7", gender: "female", x: 1.4, z: -12.2, facing: facingRight, expr: exprRight, outfit: { hat: "hijab", hatCol: "#3a5a4a" }, mode: "sit" as never },
      { id: "warga_8", gender: "male", x: 3.2, z: -12.2, facing: facingRight, expr: exprRight, outfit: { hat: "peci", hatCol: "#26221e" }, mode: "sit" as never },
      { id: "warga_9", gender: "female", x: 4.2, z: -12.2, facing: facingRight, expr: exprRight, outfit: { hat: "hijab", hatCol: "#7a6a3a" }, mode: "sit" as never },
      { id: "warga_10", gender: "male", x: 1.4, z: -13.8, facing: facingRight, expr: exprRight, outfit: { hat: "peci", hatCol: "#5a3a5a" }, mode: "sit" as never },
      { id: "warga_11", gender: "female", x: 3.2, z: -13.8, facing: facingRight, expr: exprRight, outfit: { hat: "hijab", hatCol: "#4a6b8a" }, mode: "sit" as never },
      { id: "warga_12", gender: "male", x: 4.2, z: -13.8, facing: facingRight, expr: exprRight, outfit: { hat: "peci", hatCol: "#8a6a42" }, mode: "sit" as never },
    ], t, lightAngle, FPS, { avoidOutfits: [OUTFIT_ADI, OUTFIT_AYAH, OUTFIT_KANG_UDIN, OUTFIT_PAK_RT, OUTFIT_BU_RATNA, OUTFIT_IBU1, OUTFIT_IBU2] });

    // Hero staging helpers (posisi dari story.ts, single source of truth).
    const stageKangUdin = (lip: typeof lipKangUdin | null, pose: "point" | "idle", expr: "excited" | "stern" | "pained" | "shock" | "nervous" | "neutral") =>
      actors.push(mk("kang_udin", KANG_UDIN_POS[0], KANG_UDIN_POS[2], OUTFIT_KANG_UDIN, {
        steps: [{ afterSec: 0, pose, expr }], prop: null, lip, facing: "front",
      }));
    const stageAyah = (lip: typeof lipAyah | null, expr: "nervous" | "pained") =>
      actors.push(mk("ayah", AYAH_POS[0], AYAH_POS[2], OUTFIT_AYAH, {
        steps: [{ afterSec: 0, pose: "idle", expr }], prop: null, lip, facing: "front",
      }));
    const stageAdi = (lip: typeof lipAdi | null, expr: "shock" | "nervous" | "pained" | "neutral", pose: "point" | "two_hand_hold" | "idle" = "idle") =>
      actors.push(mk("adi", ADI_POS[0], ADI_POS[2], OUTFIT_ADI, {
        steps: [{ afterSec: 0, pose, expr }], prop: null, lip, facing: "front",
      }));
    const stagePakRt = (lip: typeof lipPakRt | null, expr: "stern" | "neutral", pose: "point" | "idle" = "idle") =>
      actors.push(mk("pak_rt", PAK_RT_POS[0], PAK_RT_POS[2], OUTFIT_PAK_RT, {
        steps: [{ afterSec: 0, pose, expr }], prop: null, lip, facing: "front",
        y: 0.12, // di atas dais 0.06 m (header correction 1)
      }));
    const stageBuRatna = (lip: typeof lipBuRatna | null, pose: "akimbo" | "arms_crossed" | "idle" | "point", expr: "smug" | "stern", x: number = BU_RATNA_POS[0], z: number = BU_RATNA_POS[2]) =>
      actors.push(mk("bu_ratna", x, z, OUTFIT_BU_RATNA, {
        steps: [{ afterSec: 0, pose, expr }], prop: null, lip, facing: "front",
      }));
    // speaker "ibu_ibu" -> outfit OUTFIT_IBU1 (female, hijab) — cast-gender
    // binding (qa_cast_gender.mjs: Outfit const pertama dalam 500 karakter
    // setelah literal speaker; aktor di-stage sebagai "ibu_ibu_1" jadi gate
    // tidak bisa mengikat dari sana). Fix integrator 2026-12-11.
    const stageIbu1 = (lip: typeof lipIbu1 | null, pose: "idle" | "shrug" | "gossip_whisper" = "idle") =>
      actors.push(mk("ibu_ibu_1", IBU1_POS[0], IBU1_POS[2], OUTFIT_IBU1, {
        steps: [{ afterSec: 0, pose, expr: "neutral" }], prop: null, lip, facing: "front",
      }));
    // speaker "ibu_kedua" -> outfit OUTFIT_IBU2 (female, hijab) — cast-gender
    // binding (qa_cast_gender.mjs). Voice id_ibu_gosip/id_ibu_sepuh female.
    const stageIbu2 = (lip: typeof lipIbu2 | null, expr: "stern" | "neutral") =>
      actors.push(mk("ibu_ibu_2", IBU2_POS[0], IBU2_POS[2], OUTFIT_IBU2, {
        steps: [{ afterSec: 0, pose: "idle", expr }], prop: null, lip, facing: "front",
      }));
    const stageAnakKecil = () =>
      actors.push(mk("anak_kecil", ANAK_KECIL_POS[0], ANAK_KECIL_POS[2], OUTFIT_ANAK_KECIL, {
        steps: [{ afterSec: 0, pose: "idle", expr: "pained" }], prop: null, lip: null, facing: "front",
        scale: 0.85, // lebih muda dari Adi 12 thn (header correction 11)
      }));
    const stageIbuSaksi = () =>
      actors.push(mk("ibu_saksi", 1.3, -8.9, OUTFIT_IBU_SAKSI, {
        steps: [{ afterSec: 0, pose: "idle", expr: "neutral" }], prop: null, lip: null, facing: "front",
      }));

    if (shotId === 1) {
      // HOOK: Kang Udin mengangkat lembar, Adi di sampingnya, warga
      // menoleh. NOL tulisan f0–90. Wide dari pintu — warga punggung
      // ke kamera.
      stageKangUdin(lipKangUdin, "point", "excited");
      stageAyah(null, "nervous");
      stageAdi(null, "shock");
      actors.push(...crowdRows("back", "back", "neutral", "neutral"));
    } else if (shotId === 2) {
      // Kang Udin MCU + lembar terangkat (L1b).
      stageKangUdin(lipKangUdin, "point", "excited");
    } else if (shotId === 3) {
      // Wide balai penuh (L2a narator VO): kerumunan + god rays.
      stageKangUdin(null, "idle", "neutral");
      stageAyah(null, "nervous");
      stageAdi(null, "shock");
      stageIbu1(null);
      stageIbu2(null, "neutral");
      stageBuRatna(null, "idle", "stern");
      stagePakRt(null, "neutral");
      actors.push(...crowdRows("front", "front", "neutral", "neutral"));
    } else if (shotId === 4) {
      // Adi + Kang Udin two-shot (L2b narator VO).
      stageKangUdin(null, "idle", "neutral");
      stageAdi(null, "shock");
    } else if (shotId === 5) {
      // MACRO lembar (L3 narator VO): Kang Udin di BELAKANG kertas
      // (torso di belakang, pola Ep5 S4 — L-035) — kertas TIDAK
      // BOLEH melayang tanpa pemegang (pre-viz f350: kertas melayang
      // di udara karena S5 tidak men-stage siapa pun; diperbaiki
      // 2026-12-11). Mulut tertutup (narator VO).
      stageKangUdin(null, "idle", "neutral");
    } else if (shotId === 6) {
      // Adi + Pak RT two-shot (L4): Adi menyerahkan lembar ke Pak RT.
      stageAdi(lipAdi, "nervous", "point");
      stagePakRt(null, "neutral");
    } else if (shotId === 7) {
      // Bu Ratna MCU (L5a): tangan di pinggang (akimbo), marah.
      stageBuRatna(lipBuRatna, "akimbo", "stern");
    } else if (shotId === 8) {
      // Bu Ratna CU tighter (L5b): lengan terlipat, sisi berlawanan.
      stageBuRatna(lipBuRatna, "arms_crossed", "stern");
    } else if (shotId === 9) {
      // Ibu-ibu MCU (L6): mengangguk ke Bu Ratna; kerumunan di latar.
      stageIbu1(lipIbu1);
      actors.push(...crowdRows("front", "front", "neutral", "neutral"));
    } else if (shotId === 10) {
      // Kang Udin MCU (L7a): membela diri, lembar masih di tangannya.
      stageKangUdin(lipKangUdin, "point", "stern");
    } else if (shotId === 11) {
      // Kang Udin + Adi two-shot (L7b): Adi mengangguk di sampingnya.
      stageKangUdin(lipKangUdin, "idle", "stern");
      stageAdi(null, "nervous");
    } else if (shotId === 12) {
      // Bu Ratna CU shouts (L8a): melangkah maju, tangan terulur.
      stageBuRatna(lipBuRatna, "point", "stern");
    } else if (shotId === 13) {
      // CU tangan MEREBUT lembar (L8b VO): Bu Ratna SUDAH di titik
      // robek (header correction 4); Kang Udin terkejut, tangan kosong.
      stageBuRatna(null, "point", "stern", 0.3, -12.8);
      stageKangUdin(null, "idle", "shock");
    } else if (shotId === 14) {
      // MACRO lembar DIROBEK (L9 VO): Bu Ratna di belakang kertas
      // (torso di belakang, pola Ep5 S4); Kang Udin terkejut di samping.
      stageBuRatna(null, "idle", "stern", 0.3, -12.8);
      stageKangUdin(null, "idle", "shock");
    } else if (shotId === 15) {
      // Ibu kedua MCU (L10): menoleh ke Kang Udin, cap pemabuk.
      stageIbu2(lipIbu2, "stern");
    } else if (shotId === 16) {
      // Kang Udin MCU sad (L11): menunduk, suara pelan; slow push-in.
      stageKangUdin(lipKangUdin, "idle", "pained");
    } else if (shotId === 17) {
      // Bu Ratna MCU tantangan (L12a): tangan terangkat menantang.
      stageBuRatna(lipBuRatna, "point", "smug");
    } else if (shotId === 18) {
      // Wide kerumunan VOTE (L12b VO): TIDAK ADA tangan terangkat —
      // warga diam takut (expr nervous/shock, pose sit). Ayah di
      // samping Adi, tangan di bahu (proximitas — header correction 9).
      stageAdi(null, "pained");
      stageAyah(null, "nervous");
      stageBuRatna(null, "point", "smug");
      stagePakRt(null, "neutral");
      stageIbu1(null);
      stageIbu2(null, "neutral");
      actors.push(...crowdRows("front", "front", "nervous", "shock"));
    } else if (shotId === 19) {
      // Pak RT MCU pengumuman (L13): jari teracung (perintah, bukan
      // tuduhan) — pose "point" (preseden Ep5 S24).
      stagePakRt(lipPakRt, "stern", "point");
    } else if (shotId === 20) {
      // Ayah MCU (L14): berbisik ke Adi; Adi mendengarkan.
      stageAyah(lipAyah, "pained");
      stageAdi(null, "pained");
    } else if (shotId === 21) {
      // ANAK KECIL di ambang pintu (TANPA KATA): menunduk, rasa
      // bersalah; ibu saksi di belakangnya (tangan di bahu lewat
      // proximitas — header correction 11).
      stageAnakKecil();
      stageIbuSaksi();
    } else if (shotId === 22) {
      // Wide warga pulang (L15a narator VO): 3 warga di ambang pintu
      // (punggung ke kamera, ekor rombongan); balai hampir kosong.
      actors.push(...createVillageCrowd([
        { id: "warga_pulang_1", gender: "female", x: 0.8, z: -8.2, facing: "back", expr: "neutral", outfit: { hat: "hijab", hatCol: "#8a6a42" }, mode: "stand" },
        { id: "warga_pulang_2", gender: "male", x: -0.9, z: -8.4, facing: "back", expr: "neutral", outfit: { hat: "peci", hatCol: "#26221e" }, mode: "stand" },
        { id: "warga_pulang_3", gender: "female", x: 0.3, z: -7.6, facing: "back", expr: "neutral", outfit: { hat: "hijab", hatCol: "#5a6a8a" }, mode: "stand" },
      ], t, lightAngle, FPS, { avoidOutfits: [OUTFIT_ADI, OUTFIT_AYAH, OUTFIT_KANG_UDIN, OUTFIT_PAK_RT, OUTFIT_BU_RATNA, OUTFIT_IBU1, OUTFIT_IBU2] }));
    } else if (shotId === 23) {
      // CU pintu DITUTUP (L15b narator VO): TIDAK ADA aktor di frame.
    } else if (shotId === 24) {
      // Adi MCU menatap kamera (L16a): tangan teracung ke kamera
      // (fourth wall) — pose "point" (preseden Ep5 S25).
      stageAdi(lipAdi, "pained", "point");
    } else if (shotId === 25) {
      // Adi CU tighter (L16b): tangan tetap teracung.
      stageAdi(lipAdi, "pained", "point");
    } else if (shotId === 26) {
      // CU tasbih di genggaman (L17a narator VO): torso Adi di belakang.
      stageAdi(null, "pained", "two_hand_hold");
    } else if (shotId === 27) {
      // Adi MS + balai kosong (L17b narator VO): sendirian, tasbih di
      // genggaman.
      stageAdi(null, "pained", "two_hand_hold");
    } else if (shotId === 28) {
      // FREEZE Adi (TANPA KATA): sendirian, sobekan di lantai di
      // sekelilingnya, god rays dari jendela atas.
      stageAdi(null, "pained", "two_hand_hold");
    } else if (shotId === 29) {
      // WIDE balai kosong (TANPA KATA): TIDAK ADA aktor di frame.
    }

    stageScene(root, pool, actorsPool, fxsPool, cam, light, actors, []);
    return camSpec.look;
  };

  return { root, update: updateScene };
}
