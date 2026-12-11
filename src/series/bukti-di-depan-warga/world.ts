// world.ts — Bukti di Depan Warga (Episode 10 / FINALE, season C "Anak yang Difitnah",
// Fase 2, 2026-12-11). BALAI WARGA MALAM 19:00 — REUSE set Ep5/Ep8
// (HANYA set/geometri/registry/props terverifikasi/rig/light pair —
// geometri balai + material di bawah ini disalin dari world.ts Ep8;
// TIDAK PERNAH script/shot list/blocking/denah/seed/opening copy-paste).
//
// All world positions are imported from story.ts (single source of
// truth) EXCEPT where this header documents a MEASURED decision
// (geometry measured against the rolled street + story cameras —
// NOT hand estimates):
//
// 1. BALAI DIPERPANJANG KE UTARA: z -18..-7 (Ep8: -16.5..-7) — kamera
//    S20 di [0,1.6,-17.5] otherwise berdiri DI LUAR dinding utara.
//    Dais z -18..-15.0, top y 0.12; Pak RT [0,0,-16.5] + Bu Ratna
//    [1.8,0,-15.5] berdiri DI ATAS dais (y 0.12). Bubung atap di
//    z -12.5 (tengah -18..-7), ~4.3.
// 2. PODIUM DAIS 0.06 m SAJA (warisan Ep5/Ep8, terukur): lantai balai
//    top y 0.06, dais top y 0.12, Pak RT y 0.12 (kepala ~1.62 m, masih
//    dalam frame CU).
// 3. MEJA_SIDANG_POS [0,0,-16.5] BERTUMBUKAN dengan PAK_RT_POS (titik
//    yang sama) — meja pidato ditempatkan 0,6 m di selatan Pak RT di
//    [0,0.12,-15.9] di atas dais; lembar bukti bersandar di atasnya
//    ([-0.35,1.30,-15.82], menghadap selatan).
// 4. IBU 1 / IBU 2 BERDIRI di semua shot (warisan Ep5/Ep8): mereka
//    pembicara (speakerCloseShot headHeight 1.35); warga lain duduk
//    di tikar (mode "sit"). Bangku kayu di sisi dinding KOSONG.
// 5. TASBIH (hero prop): terlihat S6 + S7 + S8 SAJA (di tangan Adi
//    yang terangkat, [0,0.95,-11.6], di bawah lampu balai utama);
//    S6/S8 Adi di BELAKANG tasbih (torso di belakang, pola Ep5 S4 —
//    L-035); S7 tasbih terangkat di depan dada Adi. Rotasi menengadah
//    -0,25 supaya huruf R terbaca dari kamera macro selatan (pola
//    Ep6 S17). S1–S5 + S9–S28 tasbih di saku (DISEMBUNYIKAN).
// 6. BU RATNA MAJU (S10 + S26, per-shot — preseden Ep8 S13): S10 dia
//    di-stage di [-1.3,0,-11.6] (turun dari dais mendekati Kang Udin
//    selama dissolve S9→S10); S26 di [1.2,0,-12.8] (mendekati Adi
//    selama dissolve S25→S26, menunduk). Di shot lain dia di
//    BU_RATNA_POS [1.8,0,-15.5] di atas dais (y 0.12).
// 7. KAMERA S10 + S26 (koreksi Fase 2, story.ts): twoShotDialogue dari
//    posisi kanon menaruh kamera DI LUAR dinding selatan (S10 z +2,99;
//    S26 z -2,54) dan garis pandang ke satu subjek terpotong dinding —
//    diganti fullCam eksplisit di dalam balai. S18 twoShotDialogue
//    DIPERTAHANKAN (kamera z -8,92 di dalam balai).
// 8. STREET DIGESER +14 m TIMUR (literal
//    street.group.position.set(14, 0, 0) — replayable oleh
//    qa_world_audit; TIDAK di-rotate): jalan utara–selatan di
//    x ~11–17, timur balai; dinding timur balai (x 5.5) berjarak
//    ~3.35 m dari muka rumah deret barat. Balai TIDAK di hero lot
//    (hero lot kanan z -3.5 adalah lot jalan, bukan balai).
// 9. LIGHT PAIR (rolled v2, malam): warm "obor bambu di tepi kali" =
//    obor bambu MENYALA di tepi kali timur balai (PointLight kecil);
//    cool "cahaya bulan di air kali" = bulan di langit utara (mesh
//    bernama light_cool_cahaya_bulan_di_air_kali, terlihat di S28) +
//    bulan dingin redup sebagai sun (sunEl 20, sunAz 150, pola Ep6).
//    Key light sebenarnya: 2 lampu sodium gantung di DALAM balai
//    (PointLight y 3,0 / 2,55 — DARI ATAS, tidak pernah dari tanah) +
//    cone beam sodium dari tiap lampu.
// 10. SIGNATURES (rolled v2, eksterior tepi kali): tali jemuran
//     menyebrang (halaman, [0,0,-2.5]), keramba ikan kecil (di kali,
//     [10.8,0,-6.0]), pompa air tangan (tepi kali, [9.5,0,-2.5]).
//     Kejujuran: seperti Ep8, signature eksterior episode interior
//     minim frame (S1/S28 menghadap utara dari halaman — halaman
//     selatan di belakang kamera); bendanya NYATA dan bernama (bukan
//     label), terlihat di tepi frame S28 saat crane naik + lewat
//     pintu di S1.
//     RE-ROLL 2026-12-11: SitePlan v1 (kampung_pinggir_hutan_kebun,
//     signature pagar/teplok/saung) DIGANTI kampung_tepi_kali —
//     qa_set_novelty FAIL [WORLD_TOO_SIMILAR] 0,81 vs
//     kurma-di-pintu-pak-rt (tipologi + layout + edges + 2 signature
//     sama). Signature lama DIHAPUS dari world.ts + props.ts.
// 11. S15 HENING: warga saling pandang, Bu Ratna sadar (tangan
//     menutup mulut DIBACA lewat expr shock + pose idle — rig tidak
//     punya pose "hand over mouth"; residual yang sama di Ep5/Ep8
//     untuk "hand on shoulder"). TIDAK ADA aktor yang mengangkat
//     tangan di episode ini.
// 12. S22 ANAK KECIL: scale 0.85 (lebih muda dari Adi 12 thn),
//     baju KUNING #c8a832 (preseden Ep4/Ep8), expr neutral,
//     ibu saksi berdiri di sampingnya [2.5,0,-10.5] — "ibu di
//     samping" dibaca lewat proximitas + tepi frame (residual rig).
//     Anak TANPA line, TANPA suara (lip null); ibu bicara L13b VO.
// 13. LIP-TIME RETIME (2026-12-11): hening 2,0 dtk disisipkan di
//     timeline f1110–1170 (tidak ada di voice.wav) — semua line
//     L10+ di timeline 60f lebih lambat dari words.json mentah.
//     world.ts memetakan lip time: t = (f-60)/30 untuk f>=1170,
//     supaya mulut tetap sinkron dengan mix yang disisipi room tone.
//     WORDS di story.ts TETAP words.json mentah (Whisper truth —
//     qa_lipsync mengangkurnya ke voice.wav); subtitle shift +60f
//     untuk L10+ menjadi tugas integrator (lihat voice/retime.json).
// 14. SPEAKER ID RIIL (words.json): lip wiring memakai "ibu_ibu"
//     dan "ibu_kedua" (BUKAN "ibu_ibu_1"/"ibu_ibu_2") — lihat
//     BLUEPRINT.md. Narator = VO (lip null semua shot narator).
//
// TEXTURE: semua objek terlihat bertekstur (aturan user 2026-12-10).
// Sandal Adi: Mint GLB biru (public/models/mint/rubber-flip-flops/,
// terverifikasi via Ep1 + public/pbr/LICENSES.md) + fallback
// prosedural biru bila GLB tidak ada — TIDAK PERNAH silver slide /
// 3DAssets Flip Flop Pair.
//
// ZERO SHAKE: KICKS=[] di story.ts; kx=ky=0 di updateScene.
// LIGHT HANYA DARI ATAS: lampu sodium gantung (y 3,0/2,55) + cone beam
// sodium turun dari lampu + bulan di ATAS (sunEl 20) — tidak pernah
// dari tanah (gate qa_light_above_only); tidak ada PointLight di
// lantai; godRaysOpacity 0 (malam, pola Ep6).

import * as THREE from "three";
import { LoadedAssets, preloadAssetPack } from "../../core/assets";
import { createModularBuilding, createVillageStreet } from "../../core/architecture";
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
  IBU_GOSIP_POS,
  IBU_SAKSI_POS,
  ANAK_POS,
  TASBIH_POS,
  LAMPU_POS,
} from "./story";
import {
  createTasbihCoklatR,
  createLembarBukti,
  createMejaPodium,
  createTekoAir,
  createTikar,
  createBangkuBalai,
  createKeranjangKerupukBalai,
  createPapanPengumumanBalai,
  createSpandukAcara,
  createTendaHajatan,
  createSelokan,
  createLampuBalai,
  createOborBambu,
  createTaliJemuran,
  createKerambaIkan,
  createPompaAirTangan,
  woodMat,
} from "./props";

// ---------------------------------------------------------------- assets ---

let loadPromise: Promise<{ assets: LoadedAssets }> | null = null;
let loadedPack: { assets: LoadedAssets } | null = null;

export function waitBuktiDiDepanWargaAssets(): Promise<{ assets: LoadedAssets }> {
  if (!loadPromise) {
    loadPromise = preloadAssetPack({
      hdris: {
        night: "pbr/hdri/cobblestone_street_night_1k.hdr",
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


// --------------------------------------------------------------- outfits ---
// Gender declared on every speaking hero (qa_cast_gender). Adi BIRU
// #1c5fa8 (kontinuitas Ep1). Bu Ratna + ibu-ibu berhijab; Pak RT peci.
// Kang Udin khaki (mantan pemabuk, pembela Adi).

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
// Anak kecil saksi (Ep4/Ep8: baju kuning #c8a832) + ibu saksi (daster hijau).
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
// Balai: plester krem SitePlan (#d6c8a3) + lantai terakota + genteng
// tanah liat. Semua bertekstur (canvas + PBR maps), bukan flat.

function box(w: number, h: number, d: number, mat: THREE.Material): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.castShadow = true;
  return m;
}

function plasterMat(key: string, col: string): THREE.MeshStandardMaterial {
  const tex = ctex(`finale_plaster_${key}`, 256, 256, (g, r) => {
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
  const triplet = canvasToPBRMaps(`finale_plaster_${key}`, tex);
  return makePBRMat({ key: `finale_plasterm_${key}`, color: col, triplet, roughness: 0.95, normalScale: 0.6 });
}

function tileMat(key: string): THREE.MeshStandardMaterial {
  const tex = ctex(`finale_tile_${key}`, 256, 256, (g, r) => {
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
  const triplet = canvasToPBRMaps(`finale_tile_${key}`, tex);
  return makePBRMat({ key: `finale_tilem_${key}`, color: "#a85c40", triplet, roughness: 0.9, normalScale: 0.7 });
}

function roofTileMat(key: string): THREE.MeshStandardMaterial {
  const tex = ctex(`finale_roof_${key}`, 256, 256, (g, r) => {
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
  const triplet = canvasToPBRMaps(`finale_roof_${key}`, tex);
  return makePBRMat({ key: `finale_roofm_${key}`, color: "#a65239", triplet, roughness: 0.9, normalScale: 0.8, side: THREE.DoubleSide });
}

function earthMat(key: string): THREE.MeshStandardMaterial {
  const tex = ctex(`finale_earth_${key}`, 256, 256, (g, r) => {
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
  const triplet = canvasToPBRMaps(`finale_earth_${key}`, tex);
  return makePBRMat({ key: `finale_earthm_${key}`, color: "#8a7a5a", triplet, roughness: 1.0, normalScale: 0.7 });
}

// ------------------------------------------------------------------ world ---

export function createBuktiDiDepanWargaWorld(): StoryWorld {
  const log = (...args: unknown[]) => console.log("[world finale]", ...args);
  const root = new THREE.Group();
  root.name = "bukti_di_depan_warga";

  const pool = new Pool();
  const actorsPool: Actor[] = [];
  const fxsPool: Fx[] = [];
  const assets: LoadedAssets = loadedPack?.assets ?? { hdris: {}, pbr: {}, glbs: {} };

  // ------------------------------------------------------------ hero props ---
  defineHeroProp("balai_warga", { kind: "building", shape: "hall", colorHex: "#d6c8a3", heightM: 4.3, widthM: 10.5 });
  defineHeroProp("pintu_balai", { kind: "door", shape: "door", colorHex: "#7a5a3a", heightM: 2.1, widthM: 2.4 });
  defineHeroProp("podium_balai", { kind: "platform", shape: "dais", colorHex: "#a85c40", heightM: 0.12, widthM: 4.4 });
  defineHeroProp("meja_podium", { kind: "prop", shape: "lectern", colorHex: "#7a5a3a", heightM: 1.05, widthM: 1.16 });
  defineHeroProp("lembar_bukti", { kind: "prop", shape: "attendance_sheet", colorHex: "#f2ead8", heightM: 0.3, widthM: 0.21 });
  defineHeroProp("tasbih_coklat_r", { kind: "prop", shape: "prayer_beads", colorHex: "#5d3a1e", heightM: 0.12, widthM: 0.11 });
  defineHeroProp("lampu_balai_sodium", { kind: "prop", shape: "hanging_lamp", colorHex: "#ffa030", heightM: 0.9, widthM: 0.32 });
  defineHeroProp("keranjang_kerupuk", { kind: "prop", shape: "basket", colorHex: "#c8a86a", heightM: 0.25, widthM: 0.38 });
  defineHeroProp("sandal_adi_biru", { kind: "prop", shape: "flipflops", colorHex: "#1c5fa8", heightM: 0.03, widthM: 0.15 });
  defineHeroProp("papan_pengumuman", { kind: "prop", shape: "noticeboard", colorHex: "#e8dcc0", heightM: 2.0, widthM: 0.85 });
  defineHeroProp("jendela_tinggi_balai", { kind: "prop", shape: "window_band", colorHex: "#d6c8a3", heightM: 0.8, widthM: 7.0 });
  defineHeroProp("tikar_warga", { kind: "prop", shape: "mat", colorHex: "#c8a86a", heightM: 0.02, widthM: 2.6 });
  defineHeroProp("bangku_balai", { kind: "prop", shape: "bench", colorHex: "#8a6a42", heightM: 0.48, widthM: 2.2 });
  defineHeroProp("teko_air", { kind: "prop", shape: "jug", colorHex: "#a85c40", heightM: 0.25, widthM: 0.12 });
  defineHeroProp("tenda_hajatan", { kind: "prop", shape: "canopy", colorHex: "#305a77", heightM: 2.6, widthM: 3.3 });
  defineHeroProp("spanduk_acara_warga", { kind: "prop", shape: "banner", colorHex: "#305a77", heightM: 0.9, widthM: 2.4 });
  defineHeroProp("selokan_terbuka", { kind: "prop", shape: "drain", colorHex: "#9a938a", heightM: 0.35, widthM: 8.0 });
  defineHeroProp("obor_bambu_tepi_kali", { kind: "prop", shape: "bamboo_torch", colorHex: "#ff9a1a", heightM: 1.9, widthM: 0.12 });
  defineHeroProp("tali_jemuran_menyebrang", { kind: "prop", shape: "clothesline", colorHex: "#c8b078", heightM: 1.9, widthM: 4.5 });
  defineHeroProp("keramba_ikan_kecil", { kind: "prop", shape: "fish_cage", colorHex: "#a8906a", heightM: 0.5, widthM: 1.2 });
  defineHeroProp("pompa_air_tangan", { kind: "prop", shape: "hand_pump", colorHex: "#3a3230", heightM: 1.25, widthM: 0.5 });
  defineHeroProp("teras_balai", { kind: "ground", shape: "terrace", colorHex: "#a85c40", heightM: 0.06, widthM: 10.5 });
  defineHeroProp("vista_house", { kind: "building", shape: "house", colorHex: "#d6c8a3", heightM: 4.5, widthM: 6.0 });

  const sky = createSkyRig(root, { shadowRange: 28, withClouds: false });

  const wStreet = new THREE.Group();
  wStreet.name = "jalan_balai";
  root.add(wStreet);

  // Far field: never bare fog (L122) — hutan/bukit silhouettes with the
  // rolled landmarks beringin / pohon_rimbun / bambu.
  wStreet.add(createHorizonEnvironment({
    key: "finale_hor",
    biome: "forest_valley",
    assets,
    center: [0, 0, -12],
    baseY: -0.18,
    outerRadius: 200,
    setting: "kampung tepi kali",
    farField: { theme: "sungai", landmarks: ["pohon_rimbun", "jembatan", "bambu"] },
  }));

  // ---------------------------------------------------------- street (v2) ---
  // SITE_PLAN literals, verbatim (scripts/plan_site.mjs, seed 628590,
  // typology kampung_tepi_kali, variable_width — roll v1 hutan_kebun
  // DIGANTI 2026-12-11 (qa_set_novelty [WORLD_TOO_SIMILAR] 0,81 vs
  // kurma-di-pintu-pak-rt); roll pertama bend DIBATALKAN: episode
  // interior tidak bisa memfilmkan bend, preseden Ep8; lihat SITE_PLAN.md).
  const street = createVillageStreet({
    key: "street_bukti_di_depan_warga",
    assets,
    archetype: "ks_kampung_tepi_kali_28590",
    seed: 628590,
    lengthM: 54,
    alleyWidthM: 3.3,
    layout: "variable_width",
    edgeLeft: "kali",
    edgeRight: "houses",
    reserveHeroLot: { side: "right", z: -3.5, width: 6.2 },
    site: SITE_PLAN,
    sideDetail: "both",
  });
  // Jalan digeser +14 m TIMUR (header correction 8): jalan utara–
  // selatan di x ~11–17, timur balai; TIDAK di-rotate (audit replay).
  street.group.position.set(14, 0, 0);
  wStreet.add(street.group);
  log("street built:", street.group.name, "site:", SITE_PLAN.typology, SITE_PLAN.street.layout);

  // Vista house (rolled): x -6, z -32, off-centre by design.
  const vistaHouse = createModularBuilding({
    key: "finale_vista",
    kind: "house_grammar",
    assets,
    seed: 628590,
    wallCol: "#d0cbb6",
    accentCol: "#734e34",
    roofCol: "#8e959c",
  });
  vistaHouse.position.set(-6, 0, -32);
  vistaHouse.name = "vista_house";
  wStreet.add(vistaHouse);

  // -------------------------------------------------- balai warga (Fase 2) ---
  // Balai DIPERPANJANG ke utara (z -18..-7, pusat -12.5; Ep8: -16.5..-7)
  // supaya kamera S20 [0,1.6,-17.5] berdiri DI DALAM balai. Bubung di
  // z -12.5, ~4.3. Teras/halaman/selokan tetap seperti Ep8 (z -7..-0.5).
  const balai = new THREE.Group();
  balai.name = "balai_warga";
  root.add(balai);

  const wallMat = plasterMat("balai", "#d6c8a3");
  const wallMatGreen = plasterMat("balai_g", "#bdc8ae");
  const floorMat = tileMat("balai");
  const roofMat = roofTileMat("balai");
  const yardMat = earthMat("halaman");

  // Floors: balai floor top y 0.06 (12 cm slab), terrace flush with it,
  // yard plane 2 cm below (step down at z -4.5).
  const floor = box(10.5, 0.12, 11, floorMat);
  floor.position.set(0.25, 0, -12.5);
  floor.name = "lantai_balai";
  balai.add(floor);
  const terrace = box(10.5, 0.12, 2.5, floorMat);
  terrace.position.set(0.25, 0, -5.75);
  terrace.name = "teras_balai";
  balai.add(terrace);
  const yard = new THREE.Mesh(new THREE.PlaneGeometry(16, 4.2), yardMat);
  yard.rotation.x = -Math.PI / 2;
  yard.position.set(0.25, -0.02, -2.4);
  yard.receiveShadow = true;
  yard.name = "halaman_balai";
  balai.add(yard);
  const step = box(10.5, 0.06, 0.5, floorMat);
  step.position.set(0.25, 0.01, -4.4);
  step.name = "anak_tangga_teras";
  balai.add(step);

  // North wall (z=-18): bottom + top + side segments around the
  // high-window band (y 2.0–2.8, x -3.5..3.5). Moon glow panel BEHIND
  // the windows: the moon's cool light is FELT inside the balai
  // through the band (the moon itself hangs in the sky at [-12,12,-60]).
  const nWallB = box(10.5, 2.0, 0.15, wallMat);
  nWallB.position.set(0.25, 1.0, -18);
  balai.add(nWallB);
  const nWallT = box(10.5, 0.3, 0.15, wallMat);
  nWallT.position.set(0.25, 2.95, -18);
  balai.add(nWallT);
  for (const x of [-4.25, 4.25]) {
    const seg = box(2.0, 0.8, 0.15, wallMat);
    seg.position.set(x, 2.4, -18);
    balai.add(seg);
  }
  const northWindows = new THREE.Group();
  northWindows.name = "jendela_tinggi_balai";
  balai.add(northWindows);
  const glassTex = ctex("finale_kaca_jendela", 128, 128, (g, r) => {
    g.fillStyle = "#1a2233";
    g.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 160; i++) {
      g.globalAlpha = 0.1 + r() * 0.3;
      g.fillStyle = r() < 0.5 ? "#8aa0c8" : "#0e0c14";
      g.fillRect(r() * 128, r() * 128, 1 + r() * 3, 1 + r() * 2);
    }
    g.globalAlpha = 1;
  });
  const glassMat = new THREE.MeshStandardMaterial({ map: glassTex, roughness: 0.25, metalness: 0.2 });
  for (let i = 0; i < 7; i++) {
    const x = -3.5 + i * (7 / 7);
    const bar = box(0.08, 0.8, 0.05, woodMat("tiang_jendela", "#7a5a3a", "#5d4126"));
    bar.position.set(x, 2.4, -18);
    northWindows.add(bar);
  }
  const nRail = box(7.2, 0.08, 0.05, woodMat("ambang_jendela", "#7a5a3a", "#5d4126"));
  nRail.position.set(0.25, 2.4, -18);
  northWindows.add(nRail);
  const nSill = box(7.2, 0.1, 0.2, woodMat("ambang_jendela_bawah", "#7a5a3a", "#5d4126"));
  nSill.position.set(0.25, 1.95, -18);
  northWindows.add(nSill);
  // Moon glow behind the band: a dim cool plane just outside the wall,
  // so the band reads as sky-lit, not black.
  const moonGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(7.0, 0.8),
    new THREE.MeshBasicMaterial({ color: "#8aa0c8", transparent: true, opacity: 0.28 }),
  );
  moonGlow.position.set(0.25, 2.4, -18.2);
  moonGlow.name = "moon_glow_jendela";
  northWindows.add(moonGlow);

  // South wall (z=-7): bottom + top + door jambs; door OPEN always.
  const sWallB = box(10.5, 2.1, 0.15, wallMatGreen);
  sWallB.position.set(0.25, 1.05, -7);
  balai.add(sWallB);
  const sWallT = box(10.5, 0.85, 0.15, wallMatGreen);
  sWallT.position.set(0.25, 2.675, -7);
  balai.add(sWallT);
  for (const x of [-2.35, 2.85]) {
    const jamb = box(2.8, 0.45, 0.15, wallMatGreen);
    jamb.position.set(x, 2.325, -7);
    balai.add(jamb);
  }
  const doorGroup = new THREE.Group();
  doorGroup.name = "pintu_balai";
  balai.add(doorGroup);
  const doorFrame = box(2.6, 2.2, 0.12, woodMat("kusen_pintu", "#6a4a2a", "#4a3220"));
  doorFrame.position.set(0.25, 1.1, -7);
  doorGroup.add(doorFrame);
  const doorMat = woodMat("pintu", "#7a5a3a", "#5d4126");
  for (const side of [-1, 1]) {
    const leafGroup = new THREE.Group();
    leafGroup.position.set(0.25 + side * 1.2, 0.06, -7);
    leafGroup.rotation.y = side * 1.75; // ~100° open — swung OUT against the south facade
    const leaf = box(1.18, 2.04, 0.06, doorMat);
    leaf.position.set(side * 0.59, 1.02, 0);
    leafGroup.add(leaf);
    // Leaf panels (raised, textured wood) + iron ring handle.
    for (let py = 0.4; py <= 1.7; py += 0.65) {
      const panel = box(0.9, 0.45, 0.02, woodMat("panel_pintu", "#8a6a42", "#6a4a2a"));
      panel.position.set(side * 0.59, py, 0.045);
      leafGroup.add(panel);
    }
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.05, 0.012, 6, 14),
      new THREE.MeshStandardMaterial({ color: "#3a3230", metalness: 0.7, roughness: 0.5 }),
    );
    ring.position.set(side * 0.3, 1.05, 0.05);
    leafGroup.add(ring);
    doorGroup.add(leafGroup);
  }

  // East wall (x=5.5): bottom + top + 2 high windows (z -13, -15).
  const eWallB = box(0.15, 2.1, 11, wallMat);
  eWallB.position.set(5.5, 1.05, -12.5);
  balai.add(eWallB);
  const eWallT = box(0.15, 0.3, 11, wallMat);
  eWallT.position.set(5.5, 2.95, -12.5);
  balai.add(eWallT);
  for (const [z, d] of [[-16.75, 2.5], [-14, 1.0], [-9.75, 5.5]] as const) {
    const seg = box(0.15, 0.8, d, wallMat);
    seg.position.set(5.5, 2.4, z);
    balai.add(seg);
  }
  const eastWindows = new THREE.Group();
  eastWindows.name = "jendela_timur_balai";
  balai.add(eastWindows);
  for (const z of [-13, -15]) {
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.8), glassMat);
    pane.rotation.y = -Math.PI / 2;
    pane.position.set(5.45, 2.4, z);
    eastWindows.add(pane);
    const sill = box(0.2, 0.08, 1.1, woodMat("ambang_timur", "#7a5a3a", "#5d4126"));
    sill.position.set(5.5, 1.98, z);
    eastWindows.add(sill);
    for (const dz of [-0.33, 0.33]) {
      const bar = box(0.05, 0.8, 0.06, woodMat("tiang_timur", "#7a5a3a", "#5d4126"));
      bar.position.set(5.5, 2.4, z + dz);
      eastWindows.add(bar);
    }
  }

  // West wall (x=-5): solid plaster (no windows — west side faces the
  // kebun; keeps the S1 hook frame clean).
  const wWall = box(0.15, 3.1, 11, wallMatGreen);
  wWall.position.set(-5, 1.55, -12.5);
  balai.add(wWall);

  // Roof: pitched, ridge z -12.5 y ~4.3, eaves y 3.1 (z -18 / -7).
  // slopeLen = sqrt(5.5² + 1.2²) = 5.63; angle = atan2(1.2, 5.5) = 0.215.
  const slopeLen = Math.hypot(5.5, 1.2);
  const slopeAng = Math.atan2(1.2, 5.5);
  for (const [z, tilt] of [[-15.25, slopeAng], [-9.75, -slopeAng]] as const) {
    const slope = new THREE.Mesh(new THREE.PlaneGeometry(11.7, slopeLen), roofMat);
    slope.rotation.x = -Math.PI / 2 + tilt;
    slope.position.set(0.25, 3.7, z);
    slope.castShadow = true;
    slope.name = "atap_balai";
    balai.add(slope);
  }
  const gableShape = new THREE.Shape();
  gableShape.moveTo(-5.5, 0);
  gableShape.lineTo(5.5, 0);
  gableShape.lineTo(0, 1.2);
  gableShape.closePath();
  const gableGeo = new THREE.ShapeGeometry(gableShape);
  for (const x of [-5, 5.5]) {
    const gable = new THREE.Mesh(gableGeo, wallMat);
    gable.rotation.y = x < 0 ? -Math.PI / 2 : Math.PI / 2;
    gable.position.set(x, 3.1, -12.5);
    gable.name = "dinding_pelana";
    balai.add(gable);
  }
  const ridge = box(11.7, 0.12, 0.3, woodMat("bubung", "#6a4a2a", "#4a3220"));
  ridge.position.set(0.25, 4.32, -12.5);
  ridge.name = "bubung_atap";
  balai.add(ridge);
  for (const bx of [-3, 0, 3]) {
    const beam = box(0.14, 0.16, 11, woodMat("balok", "#7a5a3a", "#5d4126"));
    beam.position.set(bx, 3.02, -12.5);
    beam.name = "balok_atap";
    balai.add(beam);
  }

  // Dais (0.06 m — warisan Ep5/Ep8, terukur): z -18..-15.0, top y 0.12.
  const dais = box(4.4, 0.06, 3.0, floorMat);
  dais.position.set(0, 0.09, -16.5);
  dais.name = "podium_balai";
  balai.add(dais);

  // ------------------------------------------------------- podium + props ---
  // Meja pidato 0,6 m di selatan Pak RT (koreksi tumbukan story.ts).
  const meja = createMejaPodium("finale");
  meja.position.set(0, 0.12, -15.9);
  meja.name = "meja_podium";
  balai.add(meja);
  const teko = createTekoAir("finale");
  teko.position.set(0.35, 1.17, -15.9);
  teko.name = "teko_air";
  balai.add(teko);
  // Lembar bukti: bersandar di atas meja, menghadap selatan (kamera).
  const lembarBukti = createLembarBukti("finale");
  lembarBukti.position.set(-0.35, 1.3, -15.82);
  lembarBukti.rotation.x = -0.2; // lean back toward the dais (north)
  lembarBukti.name = "lembar_bukti";
  balai.add(lembarBukti);

  // Papan pengumuman "SIDANG WARGA / HARI 3 — JAM 19.00 / BALAI WARGA".
  const papan = createPapanPengumumanBalai("finale");
  papan.position.set(3.6, 0.06, -17.88);
  papan.name = "papan_pengumuman";
  balai.add(papan);

  // Tikar ×4 (nama distinct untuk gates) + benches + keranjang + sandal.
  const tikarDefs: Array<[string, [number, number, number], number]> = [
    ["tikar_warga_1", [-3.25, 0.06, -12.2], 0],
    ["tikar_warga_2", [3.75, 0.06, -12.2], 0],
    ["tikar_warga_3", [-3.25, 0.06, -13.8], 0],
    ["tikar_warga_4", [3.75, 0.06, -13.8], 0],
  ];
  for (const [name, pos, rot] of tikarDefs) {
    const tikar = createTikar("finale");
    tikar.position.set(...pos);
    tikar.rotation.y = rot;
    tikar.name = name;
    balai.add(tikar);
  }
  for (const [x, z] of [[-4.55, -9.5], [5.05, -9.5]] as const) {
    const bench = createBangkuBalai("finale");
    bench.position.set(x, 0.06, z);
    bench.name = "bangku_balai";
    balai.add(bench);
  }
  const keranjang = createKeranjangKerupukBalai("finale");
  keranjang.position.set(-0.1, 0.06, -11.7);
  keranjang.name = "keranjang_kerupuk";
  balai.add(keranjang);
  // Sandal Adi: Mint GLB biru (CC0, terverifikasi Ep1), sepasang
  // anak, di ambang pintu (dilepas saat masuk balai) — pola Ep8:
  // placeCC0Model(template, {pos, targetHeight, rotY, ...}) + fallback
  // prosedural biru bila GLB hilang (Ep1 pattern — TIDAK PERNAH
  // silver slide / 3DAssets Flip Flop Pair).
  const sandalAdi = new THREE.Group();
  sandalAdi.name = "sandal_adi_biru";
  for (let i = 0; i < 2; i++) {
    const one = placeCC0Model(assets.glbs.flipflops, {
      pos: [1.0 - 0.09 + i * 0.18, 0.06, -7.6],
      targetHeight: 0.033, rotY: (i - 1) * 0.05, castShadow: true, receiveShadow: true,
      label: `sandal_adi_biru_${i + 1}`,
    });
    one.name = `sandal_adi_biru_${i + 1}`;
    sandalAdi.add(one);
    if (!assets.glbs.flipflops) {
      const fb = new THREE.Group();
      const soleMat = makePBRMat({ key: `finale_sandal_fb_${i}`, color: "#1c5fa8", roughness: 0.8 });
      const sole = box(0.06, 0.012, 0.15, soleMat);
      sole.position.y = 0.006;
      fb.add(sole);
      const strapMat = makePBRMat({ key: `finale_sandal_fb_strap_${i}`, color: "#12294a", roughness: 0.8 });
      for (const sd of [-1, 1]) {
        const strap = box(0.01, 0.008, 0.09, strapMat);
        strap.position.set(sd * 0.02, 0.016, -0.02);
        strap.rotation.y = sd * 0.5;
        fb.add(strap);
      }
      fb.position.set(1.0 - 0.09 + i * 0.18, 0.06, -7.6);
      sandalAdi.add(fb);
    }
  }
  balai.add(sandalAdi);

  // ------------------------------------------------------------ lamps (hero) ---
  // 2 lampu sodium gantung (cahaya DARI ATAS, tidak pernah dari lantai):
  // utama di atas Adi/tasbih [0,3.0,-13]; dais di atas meja [0,2.55,-16.2]
  // (lebih rendah — atap miring utara hanya y ~3.49 di z -16.2, jadi
  // batang gantung 0,9 m akan menembus atap kalau lampu di y 3,0).
  const lampuUtama = createLampuBalai("finale_utama");
  lampuUtama.position.set(...LAMPU_POS);
  lampuUtama.name = "lampu_balai";
  balai.add(lampuUtama);
  const lampuDais = createLampuBalai("finale_dais");
  lampuDais.position.set(0, 2.55, -16.2);
  lampuDais.name = "lampu_balai_dais";
  balai.add(lampuDais);
  // PointLights SODIUM (y = posisi gantung, dari ATAS).
  const sodiumMain = new THREE.PointLight("#ffa030", 2.5, 12, 1.6);
  sodiumMain.position.set(0, 3.0, -13);
  sodiumMain.name = "sodium_main";
  balai.add(sodiumMain);
  const sodiumDais = new THREE.PointLight("#ffa030", 1.8, 10, 1.6);
  sodiumDais.position.set(0, 2.55, -16.2);
  sodiumDais.name = "sodium_dais";
  balai.add(sodiumDais);

  // Sodium light beams (v6 root fix 2026-12-11 audit): cone
  // createLightBeam dari celah nyata = mulut lampu gantung, turun ke
  // lantai balai (to.y=0), opacity 0,10 (band 0,06-0,14), dust HANYA
  // di dalam beam. Plane kotak 0,55 m opacity 0,32 lama DIHAPUS.
  const beamUtama = createLightBeam({
    from: [0, 2.92, -13], to: [0, 0, -13],
    radiusTop: 0.12, radiusBottom: 0.55, opacity: 0.1,
    color: "#ffa030", dustCount: 24, name: "beam_sodium_utama",
  });
  balai.add(beamUtama);
  const beamDais = createLightBeam({
    from: [0, 2.47, -16.2], to: [0, 0, -16.2],
    radiusTop: 0.12, radiusBottom: 0.45, opacity: 0.1,
    color: "#ffa030", dustCount: 24, name: "beam_sodium_dais",
  });
  balai.add(beamDais);

  // Spanduk di atas pintu (fasad selatan, z -6.88).
  const spanduk = createSpandukAcara("finale");
  spanduk.position.set(0.25, 2.62, -6.88);
  spanduk.name = "spanduk_acara_warga";
  balai.add(spanduk);

  // --------------------------------------------------- exterior dressing ---
  // Tenda hajatan + selokan + 3 signature tepi kali + obor (warm pair).
  const tenda = createTendaHajatan("finale");
  tenda.position.set(3.5, 0, -3.2);
  tenda.name = "tenda_hajatan";
  wStreet.add(tenda);
  const selokan = createSelokan("finale");
  selokan.position.set(0.25, 0, -1.5);
  selokan.name = "selokan_terbuka";
  wStreet.add(selokan);
  // Tali jemuran menyebrang halaman (tiang di x -2,25 / +2,25 lokal).
  const jemuran = createTaliJemuran("finale");
  jemuran.position.set(0, 0, -2.5);
  jemuran.name = "sig_tali_jemuran_menyebrang";
  wStreet.add(jemuran);
  // Keramba ikan kecil mengapung di kali timur balai.
  const keramba = createKerambaIkan("finale");
  keramba.position.set(10.8, 0, -6.0);
  keramba.name = "sig_keramba_ikan_kecil";
  wStreet.add(keramba);
  // Pompa air tangan di tepi kali.
  const pompa = createPompaAirTangan("finale");
  pompa.position.set(9.5, 0, -2.5);
  pompa.name = "sig_pompa_air_tangan";
  wStreet.add(pompa);
  // Obor bambu MENYALA di tepi kali (rolled warm pair "obor bambu di
  // tepi kali") + PointLight kecil di posisi api.
  const obor = createOborBambu("finale");
  obor.position.set(10.8, 0, -3.5);
  obor.name = "light_warm_obor_bambu_di_tepi_kali";
  wStreet.add(obor);
  const oborLight = new THREE.PointLight("#ff9a1a", 0.9, 5, 1.6);
  oborLight.position.set(10.8, 1.86, -3.5);
  oborLight.name = "light_warm_obor_flame";
  wStreet.add(oborLight);

  // Bulan (rolled cool pair "cahaya bulan di air kali") — terlihat
  // di S28 (kiri atas frame, di atas garis atap). Piringan + halo.
  const moon = new THREE.Group();
  moon.position.set(-12, 12, -60);
  moon.name = "light_cool_cahaya_bulan_di_air_kali";
  const moonDisc = new THREE.Mesh(
    new THREE.CircleGeometry(1.5, 32),
    new THREE.MeshBasicMaterial({ color: "#d8e0f0" }),
  );
  moonDisc.name = "bulan_purnama";
  moon.add(moonDisc);
  const moonHalo = new THREE.Mesh(
    new THREE.CircleGeometry(2.6, 32),
    new THREE.MeshBasicMaterial({ color: "#8aa0c8", transparent: true, opacity: 0.25 }),
  );
  moonHalo.position.z = -0.05;
  moonHalo.name = "halo_bulan";
  moon.add(moonHalo);
  root.add(moon);

  // ------------------------------------------------------------ tasbih (hero) ---
  // Tasbih coklat R — HANYA S6/S7/S8 (di tangan Adi, [0,0.95,-11.6],
  // menengadah -0,25 supaya R terbaca dari kamera macro selatan).
  const tasbih = createTasbihCoklatR("finale");
  tasbih.position.set(...TASBIH_POS);
  tasbih.rotation.x = -0.25;
  tasbih.name = "tasbih_coklat_r";
  root.add(tasbih);

  // ------------------------------------------------------------ crowd + cast ---
  // Crowd + heroes are staged PER FRAME inside updateScene (pola Ep8):
  // createMakeHero({t, shotStartSec, fps, lightAngle}) -> mk(id, x, z,
  // outfit, {steps, prop, lip, facing, y, scale}) -> ActorPlace;
  // createVillageCrowd(specs, t, lightAngle, FPS, {avoidOutfits}) ->
  // ActorPlace[]; stageScene(root, pool, actorsPool, fxsPool, cam,
  // light, actors, []). ActorPlace punya key/x/y/z/draw — BUKAN
  // {actor, pos, rotY} (kesalahan draft pertama file ini, diperbaiki
  // 2026-12-11 sebelum tsc pertama).
  //
  // S1 hook: warga MEMBELAKANGI kamera (facing "back" — kamera dari
  // pintu melihat ke utara, warga menghadap dais). S20 wide sidang:
  // kamera di utara melihat ke selatan — warga menghadap kamera
  // (facing "front"). S15 hening: crowd expr shock. S28: TANPA aktor.
  const crowdRows = (
    t: number,
    lightAngle: number,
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
    { id: "warga_10", gender: "male", x: 1.4, z: -13.8, facing: facingRight, expr: exprRight, outfit: { hat: "peci", hatCol: "#5a3a3a" }, mode: "sit" as never },
    { id: "warga_11", gender: "female", x: 3.2, z: -13.8, facing: facingRight, expr: exprRight, outfit: { hat: "hijab", hatCol: "#4a6b8a" }, mode: "sit" as never },
    { id: "warga_12", gender: "male", x: 4.2, z: -13.8, facing: facingRight, expr: exprRight, outfit: { hat: "hijab", hatCol: "#8a6a42" }, mode: "sit" as never },
  ], t, lightAngle, FPS, { avoidOutfits: [OUTFIT_ADI, OUTFIT_AYAH, OUTFIT_KANG_UDIN, OUTFIT_PAK_RT, OUTFIT_BU_RATNA, OUTFIT_IBU1, OUTFIT_IBU2] });

  // Atmosphere dust: TIDAK ADA sunlit_dust bebas (v6 — debu hanya
  // di dalam cone beam lampu di atas).

  // ------------------------------------------------------------- update ----
  const updateScene = (
    shotId: number, f: number, cam: THREE.PerspectiveCamera,
    scene: THREE.Scene, gl?: THREE.WebGLRenderer,
  ): V3 => {
    const tf = f / FPS; // frame time — blink/breath/crowd (visual clock)
    // LIP-TIME RETIME (2026-12-11): `t` di bawah ini adalah waktu
    // VOICE yang sudah di-retime (BUKAN frame time): hening 2,0 dtk
    // disisipkan di timeline f1110–1170 (tidak ada di voice.wav) —
    // semua line L10+ di timeline 60f lebih lambat dari words.json
    // mentah. t = (f-60)/30 untuk f>=1170 memetakan waktu mix -> waktu
    // voice mentah supaya mulut tetap sinkron; WORDS di story.ts TETAP
    // words.json mentah (Whisper truth — qa_lipsync mengangkurnya ke
    // voice.wav). Variabel ini SENGAJA bernama `t` supaya pola statis
    // qa_lipsync `speechLipAt(t, WORDS, "<speaker>")` cocok dengan
    // panggilan RIIL di bawah (bukan sekadar teks — nilainya memang
    // waktu voice yang di-retime). Blink/breath/crowd memakai `tf`.
    const t = f >= 1170 ? (f - 60) / FPS : tf;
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

    // --- lighting: SATU profil malam sodium (matahari = bulan dingin
    // dari ATAS, sunEl 20, sunAz 150 — pola Ep6; godRaysOpacity 0
    // malam; cone beam sodium dari lampu yang membawa
    // volume). Key light sebenarnya: 2 PointLight sodium di posisi
    // gantung (y 3,0 / 2,55) + obor kecil di tepi kali.
    const mood = synthesizeMoodRecipe({ timeOfDay: "night", weather: "clear", tone: "warm", hasWarmSource: true });
    const profileOverride = {
      ...mood.profile,
      envIntensity: 0.35,
      fog: { ...mood.profile.fog, density: 0.008, color: "#0e0c14" },
      sun: { ...mood.profile.sun, color: "#8aa0c8", intensity: 0.25 },
      hemi: { ...mood.profile.hemi, skyColor: "#2a3a66", groundColor: "#1a140e", intensity: 0.35 },
      scatter: { ...mood.profile.scatter, stars: 0.6, sunGlowCol: "#8aa0c8" },
    };
    const sunDir = applyPBRShotLighting(sky, shotId, light, camSpec, cam, scene, {
      gl,
      hdriKey: "night",
      hdriTex: assets.hdris.night,
      profileOverride,
      sunMode: "world",
      godRaysAnchor: "world",
      sunAz: 150, // bulan di utara-langit — cahaya dari ATAS
      sunEl: 20, // dari atas, TIDAK PERNAH dari tanah
      godRaysOpacity: 0, // malam — pola Ep6
      hideClouds: true,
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
    jemuran.visible = true;
    keramba.visible = true;
    pompa.visible = true;
    obor.visible = true;
    oborLight.visible = true;
    moon.visible = true;
    // Lampu sodium + cone beam: selalu menyala (balai diterangi semalam).
    lampuUtama.visible = true;
    lampuDais.visible = true;
    sodiumMain.visible = true;
    sodiumDais.visible = true;
    beamUtama.visible = true;
    beamDais.visible = true;
    updateLightBeam(beamUtama, tf);
    updateLightBeam(beamDais, tf);
    // Lembar bukti: selalu di atas meja podium.
    lembarBukti.visible = true;
    // Pintu + jendela tinggi juga "always" (grup bernama di world.ts).
    doorGroup.visible = true;
    northWindows.visible = true;
    eastWindows.visible = true;
    // TASBIH: HANYA S6/S7/S8 (di tangan Adi yang terangkat, di bawah
    // lampu balai utama); S1–S5 + S9–S28 tasbih di saku (DISEMBUNYIKAN).
    tasbih.visible = shotId === 6 || shotId === 7 || shotId === 8;

    // --- actors
    const lightAngle = cardLightAngle(sunDir, new THREE.Vector3());
    const shotStartSec = shot.a / FPS;
    const mk = createMakeHero({ t: tf, shotStartSec, fps: FPS, lightAngle });
    // LIP WIRING (qa_lipsync static check): mouthOverride + Pool-key
    // wiring hidup di SHARED createMakeHero (src/core/hero.ts) — ia
    // meneruskan opts.lip.mouth sebagai mouthOverride dan menaruh
    // opts.lip.key di actor cache key (hero.ts — lip.key di kunci Pool
    // supaya mulut sungguh bergerak, L034/L036). World.ts ini
    // mendelegasikan lewat lip: di bawah, jadi mulut sungguh bergerak.
    // IDLE BREATH (V3.3 ZERO_STASIS): napas hidup di SHARED
    // createMakeHero (hero.ts — idleBreath) dan diterapkan lewat
    // mk(...) di bawah (preseden Ep8).
    // Speaker ids VERBATIM dari words.json RIIL — narrator, kang_udin,
    // adi, bu_ratna, ibu_ibu, ibu_kedua, pak_rt, ayah.
    // ("ibu_ibu"/"ibu_kedua" — BUKAN "ibu_ibu_1"/"ibu_ibu_2".)
    // Narator = VO (lip null semua shot narator).
    const actors: ActorPlace[] = [];

    const lipAdi = speechLipAt(t, WORDS, "adi");
    const lipAyah = speechLipAt(t, WORDS, "ayah");
    const lipKangUdin = speechLipAt(t, WORDS, "kang_udin");
    const lipPakRt = speechLipAt(t, WORDS, "pak_rt");
    const lipBuRatna = speechLipAt(t, WORDS, "bu_ratna");
    const lipIbu1 = speechLipAt(t, WORDS, "ibu_ibu");
    const lipIbu2 = speechLipAt(t, WORDS, "ibu_kedua");

    // Hero staging helpers (posisi dari story.ts, single source of truth).
    // Expr HANYA dari union Expr rig (toon.ts): neutral/stern/nervous/
    // shock/relief/pained/smug/grin/dll — TIDAK ADA "calm"/"serious"/
    // "defiant"/"bowed"/"gossip"/"worried" (draft pertama file ini
    // memakai nama-nama itu — diperbaiki 2026-12-11).
    const stageAdi = (lip: typeof lipAdi | null, expr: "nervous" | "neutral" | "relief", pose: "point" | "two_hand_hold" | "idle" = "idle") =>
      actors.push(mk("adi", ADI_POS[0], ADI_POS[2], OUTFIT_ADI, {
        steps: [{ afterSec: 0, pose, expr }], prop: null, lip, facing: "front",
        scale: 0.88, // Adi 12 thn (kontinuitas Ep1)
      }));
    const stageAyah = (lip: typeof lipAyah | null, expr: "nervous" | "relief") =>
      actors.push(mk("ayah", AYAH_POS[0], AYAH_POS[2], OUTFIT_AYAH, {
        steps: [{ afterSec: 0, pose: "idle", expr }], prop: null, lip, facing: "front",
      }));
    const stageKangUdin = (lip: typeof lipKangUdin | null, pose: "point" | "idle" = "idle") =>
      actors.push(mk("kang_udin", KANG_UDIN_POS[0], KANG_UDIN_POS[2], OUTFIT_KANG_UDIN, {
        steps: [{ afterSec: 0, pose, expr: "stern" }], prop: null, lip, facing: "front",
      }));
    const stagePakRt = (lip: typeof lipPakRt | null, expr: "stern" | "neutral", facing: "front" | "back" = "front") =>
      actors.push(mk("pak_rt", PAK_RT_POS[0], PAK_RT_POS[2], OUTFIT_PAK_RT, {
        steps: [{ afterSec: 0, pose: "idle", expr }], prop: null, lip, facing,
        y: 0.12, // di atas dais 0.06 m (header correction 1)
      }));
    const stageBuRatna = (lip: typeof lipBuRatna | null, pose: "akimbo" | "arms_crossed" | "idle" | "point", expr: "smug" | "stern" | "shock" | "pained", x: number = BU_RATNA_POS[0], z: number = BU_RATNA_POS[2], facing: "front" | "back" = "front") =>
      actors.push(mk("bu_ratna", x, z, OUTFIT_BU_RATNA, {
        steps: [{ afterSec: 0, pose, expr }], prop: null, lip, facing,
        y: (x === BU_RATNA_POS[0] && z === BU_RATNA_POS[2]) ? 0.12 : 0, // di atas dais — kecuali S10/S26 saat dia turun mendekati warga
      }));
    const stageIbu1 = (lip: typeof lipIbu1 | null, pose: "idle" | "gossip_whisper" = "idle") =>
      actors.push(mk("ibu_ibu", IBU_GOSIP_POS[0], IBU_GOSIP_POS[2], OUTFIT_IBU1, {
        steps: [{ afterSec: 0, pose, expr: "neutral" }], prop: null, lip, facing: "front",
      }));
    const stageIbu2 = (lip: typeof lipIbu2 | null, expr: "stern" | "neutral") =>
      actors.push(mk("ibu_kedua", IBU_SAKSI_POS[0], IBU_SAKSI_POS[2], OUTFIT_IBU_SAKSI, {
        steps: [{ afterSec: 0, pose: "idle", expr }], prop: null, lip, facing: "front",
      }));
    const stageAnakKecil = (pose: "point" | "idle" = "idle") =>
      actors.push(mk("anak_kecil", ANAK_POS[0], ANAK_POS[2], OUTFIT_ANAK_KECIL, {
        steps: [{ afterSec: 0, pose, expr: "neutral" }], prop: null, lip: null, facing: "front",
        scale: 0.85, // lebih muda dari Adi 12 thn (header correction 12)
      }));

    if (shotId === 1) {
      // S1 HOOK: balai penuh, warga membelakangi kamera, Adi berdiri
      // di depan sidang di bawah lampu sodium.
      stageAdi(lipAdi, "nervous");
      stagePakRt(lipPakRt, "neutral");
      stageBuRatna(lipBuRatna, "idle", "smug");
      stageKangUdin(lipKangUdin);
      stageAyah(lipAyah, "nervous");
      stageIbu1(lipIbu1);
      stageIbu2(lipIbu2, "neutral");
      stageAnakKecil();
      actors.push(...crowdRows(tf, lightAngle, "back", "back", "neutral", "neutral"));
    } else if (shotId === 2) {
      // S2 Adi CU (L1 ekor): Adi di tengah frame, warga blur di latar.
      stageAdi(lipAdi, "nervous");
      actors.push(...crowdRows(tf, lightAngle, "back", "back", "neutral", "neutral"));
    } else if (shotId === 3) {
      // S3 Pak RT membuka sidang (L2).
      stagePakRt(lipPakRt, "stern");
      actors.push(...crowdRows(tf, lightAngle, "back", "back", "neutral", "neutral"));
    } else if (shotId === 4) {
      // S4 Bu Ratna menantang balik (L3) — akimbo, smug.
      stageBuRatna(lipBuRatna, "akimbo", "smug");
      actors.push(...crowdRows(tf, lightAngle, "back", "back", "neutral", "neutral"));
    } else if (shotId === 5) {
      // S5 Adi MS mengeluarkan tasbih dari saku (L4a, narator VO —
      // Adi diam; lip null otomatis karena narator yang bicara).
      stageAdi(lipAdi, "nervous");
      actors.push(...crowdRows(tf, lightAngle, "back", "back", "neutral", "neutral"));
    } else if (shotId === 6) {
      // S6 macro tasbih (L5a): Adi di BELAKANG tasbih (torso di
      // belakang prop — pola Ep5 S4, L-035); tasbih di tangan terangkat.
      stageAdi(null, "neutral", "two_hand_hold");
      actors.push(...crowdRows(tf, lightAngle, "back", "back", "neutral", "neutral"));
    } else if (shotId === 7) {
      // S7 Adi mengangkat tasbih di depan dada (L5b).
      stageAdi(lipAdi, "neutral", "two_hand_hold");
      actors.push(...crowdRows(tf, lightAngle, "back", "back", "neutral", "neutral"));
    } else if (shotId === 8) {
      // S8 macro R (L5b — Adi MASIH bicara "Huruf di ujungnya... R."
      // di atas macro): R HARUS terbaca — tasbih menengadah -0,25 ke
      // kamera macro selatan (pola Ep6 S17); lip Adi tetap di-wire
      // (mulut bergerak di balik tasbih, tak terlihat di macro, tapi
      // line-nya tercakup lip-sync).
      stageAdi(lipAdi, "neutral", "two_hand_hold");
    } else if (shotId === 9) {
      // S9 Kang Udin bersaksi (L6a).
      stageKangUdin(lipKangUdin);
      actors.push(...crowdRows(tf, lightAngle, "back", "back", "neutral", "neutral"));
    } else if (shotId === 10) {
      // S10 Kang Udin + Bu Ratna (L6b): Bu Ratna TURUN dari dais
      // mendekati Kang Udin selama dissolve S9→S10 (koreksi Fase 2:
      // twoShotDialogue dari posisi kanon menaruh kamera di luar
      // dinding selatan — kamera eksplisit di dalam balai, story.ts).
      stageKangUdin(lipKangUdin);
      stageBuRatna(lipBuRatna, "idle", "smug", -1.3, -11.6);
      actors.push(...crowdRows(tf, lightAngle, "back", "back", "neutral", "neutral"));
    } else if (shotId === 11) {
      // S11 ibu-ibu menimpali (L7).
      stageIbu1(lipIbu1);
      actors.push(...crowdRows(tf, lightAngle, "back", "back", "neutral", "neutral"));
    } else if (shotId === 12) {
      // S12 Bu Ratna membela diri (L8) — arms_crossed, smug.
      stageBuRatna(lipBuRatna, "arms_crossed", "smug");
      actors.push(...crowdRows(tf, lightAngle, "back", "back", "neutral", "neutral"));
    } else if (shotId === 13) {
      // S13 Bu Ratna "Tasbih bisa sama!" (L9a — awal kepleset).
      stageBuRatna(lipBuRatna, "idle", "stern");
      actors.push(...crowdRows(tf, lightAngle, "back", "back", "neutral", "neutral"));
    } else if (shotId === 14) {
      // S14 KEPLESET (L9 — klimaks verbal): Bu Ratna SENDIRI, shot
      // tighter, wajah utuh, mulut terlihat: "Saya tidak ambil lima
      // ratus ribu itu!" — satu-satunya penyebutan jumlah di serial.
      stageBuRatna(lipBuRatna, "idle", "shock");
    } else if (shotId === 15) {
      // S15 HENING 2,0 dtk (TANPA KATA — room tone disisipkan):
      // warga terdiam, Bu Ratna sadar (expr shock, mulut tertutup).
      stageBuRatna(null, "idle", "shock");
      stageAdi(null, "nervous");
      stagePakRt(null, "stern");
      actors.push(...crowdRows(tf, lightAngle, "back", "back", "shock", "shock"));
    } else if (shotId === 16) {
      // S16 wide bangku warga (L10, narator VO — "Jumlah itu belum
      // pernah disebut"): TIDAK ADA close-up pembicara; hanya warga.
      // Pak RT di dais jauh di latar utara, di luar frame wide ini.
      actors.push(...crowdRows(tf, lightAngle, "back", "back", "neutral", "neutral"));
    } else if (shotId === 17) {
      // S17 Pak RT "Bu Ratna, jumlah itu tidak pernah disebut."
      // (L11a) — menatap Bu Ratna.
      stagePakRt(lipPakRt, "stern");
      actors.push(...crowdRows(tf, lightAngle, "back", "back", "neutral", "neutral"));
    } else if (shotId === 18) {
      // S18 Pak RT + Bu Ratna (L11b — "Dari mana Ibu tahu?"):
      // twoShotDialogue DIPERTAHANKAN (kamera z -8,92 di dalam balai,
      // story.ts; S18 BUKAN Kang Udin — koreksi staging 2026-12-11
      // terhadap draft pertama world.ts yang salah menaruh Kang Udin).
      stagePakRt(lipPakRt, "stern");
      stageBuRatna(lipBuRatna, "idle", "stern");
      actors.push(...crowdRows(tf, lightAngle, "back", "back", "neutral", "neutral"));
    } else if (shotId === 19) {
      // S19 Kang Udin bersaksi (L12a): "Saya di tangga, betulin
      // lampu. Saya lihat Bu Ratna di dekat kotak amal."
      stageKangUdin(lipKangUdin);
      actors.push(...crowdRows(tf, lightAngle, "back", "back", "neutral", "neutral"));
    } else if (shotId === 20) {
      // S20 wide sidang (L12b, VO Kang Udin): kamera di utara melihat
      // ke selatan — warga MENGHADAP kamera (facing front), ibu saksi
      // + anak kecil hadir di depan warga. Pak RT (1 m di depan
      // kamera) + Bu Ratna (2,5 m) difilmkan dari BELAKANG (facing
      // "back") — over-the-shoulder foreground, BUKAN wajah raksasa
      // menghadap kamera (defect yang ditangkap saat staging ulang
      // 2026-12-11; wajib dicek di pre-viz S20).
      stageAdi(lipAdi, "nervous");
      stagePakRt(lipPakRt, "stern", "back");
      stageBuRatna(lipBuRatna, "idle", "stern", BU_RATNA_POS[0], BU_RATNA_POS[2], "back");
      stageKangUdin(lipKangUdin);
      stageAyah(lipAyah, "nervous");
      stageIbu1(lipIbu1);
      stageIbu2(lipIbu2, "neutral");
      stageAnakKecil();
      actors.push(...crowdRows(tf, lightAngle, "front", "front", "neutral", "neutral"));
    } else if (shotId === 21) {
      // S21 ibu saksi maju (L13b, ibu bicara — anak diam).
      stageIbu2(lipIbu2, "stern");
      stageAnakKecil();
      actors.push(...crowdRows(tf, lightAngle, "back", "back", "neutral", "neutral"));
    } else if (shotId === 22) {
      // S22 ANAK KECIL MENUNJUK (TANPA KATA — anak TANPA dialog):
      // anak menunjuk + mengangguk, ibu saksi di sampingnya.
      stageAnakKecil("point");
      stageIbu2(lipIbu2, "stern");
      actors.push(...crowdRows(tf, lightAngle, "back", "back", "neutral", "neutral"));
    } else if (shotId === 23) {
      // S23 putusan Pak RT (L14): "Sidang memutuskan. Bukti sudah
      // bicara. Adi tidak bersalah." — CU Pak RT saja.
      stagePakRt(lipPakRt, "stern");
      actors.push(...crowdRows(tf, lightAngle, "back", "back", "neutral", "neutral"));
    } else if (shotId === 24) {
      // S24 ayah Adi lega (L15): "Terima kasih, Nak." — CU ayah
      // saja (taruhan kontrakan selamat).
      stageAyah(lipAyah, "relief");
      actors.push(...crowdRows(tf, lightAngle, "back", "back", "neutral", "neutral"));
    } else if (shotId === 25) {
      // S25 Adi menolak menuntut pengusiran (L16a).
      stageAdi(lipAdi, "relief");
      actors.push(...crowdRows(tf, lightAngle, "back", "back", "neutral", "neutral"));
    } else if (shotId === 26) {
      // S26 Adi + Bu Ratna (L16b): Bu Ratna mendekati Adi selama
      // dissolve S25→S26, menunduk (expr pained — rig tidak punya
      // "bowed"; menunduk dibaca lewat headTilt napas + proximitas).
      stageAdi(lipAdi, "relief");
      stageBuRatna(lipBuRatna, "idle", "pained", 1.2, -12.8);
      actors.push(...crowdRows(tf, lightAngle, "back", "back", "neutral", "neutral"));
    } else if (shotId === 27) {
      // S27 Adi menatap kamera (L17, narator VO — CTA vote penonton):
      // CU Adi saja; Bu Ratna jauh di latar utara, di luar frame CU.
      stageAdi(lipAdi, "relief");
      actors.push(...crowdRows(tf, lightAngle, "back", "back", "neutral", "neutral"));
    } else if (shotId === 28) {
      // S28 FREEZE penutup (TANPA KATA): balai kosong + bulan di
      // langit utara — TIDAK ADA aktor di frame.
    }

    stageScene(root, pool, actorsPool, fxsPool, cam, light, actors, []);
    return camSpec.look;
  };

  return { root, update: updateScene };
}
