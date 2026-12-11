// world.ts — Taruhan yang Naik (Episode 5, season C "Anak yang Difitnah",
// Fase 2, 2026-12-11). BALAI WARGA siang — SET BARU, pemakaian pertama
// balai (dipakai ulang Ep8 + Ep10; reuse hanya set/geometri/registry/
// props/rig/light pair — TIDAK PERNAH script/shot list/blocking/denah/
// seed/opening copy-paste).
//
// All world positions are imported from story.ts (single source of
// truth) EXCEPT where this header documents a MEASURED decision
// (geometry measured against the rolled street + story cameras —
// NOT hand estimates):
//
// 1. PODIUM DAIS 0.06 m SAJA (bukan panggung 0.25 m): lantai balai top
//    y 0.06, dais top y 0.12, Pak RT y 0.12. Alasan: story.ts
//    speakerCloseShot mengasumsikan kepala di 1.48 m (aim 1.32 m).
//    Panggung 0.25 m mengangkat kepala Pak RT ke ~1.75 m — 0.43 m di
//    atas aim, kepala nyaris terpotong di S16 CU (half-height 0.64 m).
//    Dais 0.06 m: kepala ~1.62 m, 0.30 m di atas aim, masih dalam
//    frame dengan margin. Pembacaan "podium" datang dari meja pidato
//    1.05 m + posisi depan, bukan dari tinggi panggung.
// 2. IBU 1 / IBU 2 BERDIRI di semua shot (bukan duduk di tikar):
//    mereka pembicara (S8–S11, speakerCloseShot headHeight 1.48);
//    berdiri di ujung depan deretnya = "bangkit untuk bicara", wajar
//    di musyawarah yang memanas. Warga lain duduk di tikar (mode
//    "sit" — pinggul ~0.11 m, cocok dengan tikar, BUKAN bangku 0.45 m
//    yang akan menembus torso duduk). Bangku kayu di sisi dinding
//    KOSONG (cadangan + tempat barang).
// 3. SURAT KONTRAKAN (3D hero prop) hanya di S1 + S4: S4 macro
//    membingkai kertas saja (pemilik di belakang kertas, BUKAN di
//    antara kamera dan subjek — L-035); di S5/S6 pemilik bicara
//    sambil gestikulasi, surat sudah diturunkan (wajar, tidak
//    mengambang di tangan yang bergerak). TIDAK ada custom HeldProp
//    2D di toon.ts (tidak menyentuh src/core bersama).
// 4. STREET DIGESER +14 m TIMUR (literal
//    street.group.position.set(14, 0, 0) — replayable oleh
//    qa_world_audit; TIDAK di-rotate): jalan utara–selatan di
//    x ~11–17, timur balai; dinding timur balai (x 5.5) berjarak
//    ~3.35 m dari muka rumah deret barat. Balai TIDAK di hero lot
//    (hero lot kiri z 2 adalah lot jalan, bukan balai).
// 5. LIGHT PAIR (rolled, bernuansa malam — episode ini SIANG):
//    warm "lampu minyak di teras" = lampu minyak FISIK di dinding
//    teras dekat pintu (SIANG: tidak menyala, tidak ada PointLight);
//    cool "cahaya bulan di kali kecil" = permukaan air selokan yang
//    memantulkan langit siang yang dingin (mesh bernama
//    light_cool_cahaya_bulan_di_kali_kecil di props.ts). Key light
//    sebenarnya: matahari tinggi dari atas (sunEl 55, sunAz ~100,
//    godRaysOpacity 0.7, seperti Ep1). Dokumentasi jujur, bukan klaim
//    lampu menyala di siang hari.
// 6. S21 (wide sunyi, kamera timur menghadap barat): Pak RT + Bu
//    Ratna + Ibu 2 DI LUAR frame (33° / di luar half-FOV 16°) —
//    tetap di-stage (kamera yang memutuskan), tapi "sunyi" dibaca
//    dari Adi + ayah + pemilik + Ibu 1 + deret kiri yang terlihat.
// 7. S4 macro: pemilik di-stage di belakang surat (0.2 m di
//    belakang kertas) — torsonya terlihat di sekeliling kertas,
//    kepalanya di atas kertas, dalam frame (aim 1.1, head ~1.5,
//    half-height 0.55 m di jarak 1.5 m). Ayah TIDAK di-stage di S4
//    (suaranya VO atas macro — L3 paruh kedua).
//
// TEXTURE: semua objek terlihat bertekstur (aturan user 2026-12-10).
// Sandal Adi: Mint GLB biru (public/models/mint/rubber-flip-flops/,
// terverifikasi via Ep1 + public/pbr/LICENSES.md) + fallback
// prosedural biru bila GLB tidak ada — TIDAK PERNAH silver slide /
// 3DAssets Flip Flop Pair. verified_props.json hanya untuk builder
// core bersama (L-MUS-012) — sandal Mint sudah terverifikasi, tidak
// ada registrasi baru yang diperlukan di sana.
//
// ZERO SHAKE: KICKS=[] di story.ts; kx=ky=0 di updateScene.
// LIGHT HANYA DARI ATAS: god-ray CONE (createLightBeam) miring TURUN
// dari jendela tinggi (utara + timur), from celah nyata -> to lantai
// y=0, opacity 0.06–0.14 (gate qa_light_above_only); TIDAK ADA plane
// shaft (root fix 2026-12-11 — plane lama DIGANTI, lihat seksi
// "light beams (cone)" di bawah); tidak ada PointLight siang;
// matahari sunEl 55.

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
import { applyPBRShotLighting, createLightBeam, createSkyRig } from "../../core/worldHelpers";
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
  PEMILIK_POS,
  AYAH_POS,
  ADI_POS,
  PAK_RT_POS,
  BU_RATNA_POS,
  IBU1_POS,
  IBU2_POS,
  SURAT_POS,
} from "./story";
import {
  createSuratKontrakan,
  createMejaPodium,
  createTekoAir,
  createTikar,
  createBangkuBalai,
  createKeranjangKerupukBalai,
  createPapanPengumumanBalai,
  createSpandukAcara,
  createTendaHajatan,
  createSelokan,
  createLampuMinyak,
  woodMat,
} from "./props";

// ---------------------------------------------------------------- assets ---

let loadPromise: Promise<{ assets: LoadedAssets }> | null = null;
let loadedPack: { assets: LoadedAssets } | null = null;

export function waitTaruhanYangNaikAssets(): Promise<{ assets: LoadedAssets }> {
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

// SIANG terik tapi teduh di dalam balai: satu mood untuk 26 shot.
const SIANG = { timeOfDay: "morning" as const, weather: "clear" as const, tone: "warm" as const, hasWarmSource: true };

// --------------------------------------------------------------- outfits ---
// Gender declared on every speaking hero (qa_cast_gender). Adi BIRU
// #1c5fa8 (kontinuitas Ep1). Bu Ratna + ibu-ibu berhijab; Pak RT peci.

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
const OUTFIT_PEMILIK = {
  jacket: "#844d34", collar: "#f2ede0", pants: "#26221e", boots: "#1f1813",
  skin: "#c89878", hair: "#1c191d", hairStyle: "sidepart" as const,
  moustache: "#1e1a18", build: "stout" as const, gender: "male" as const,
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

// ------------------------------------------------------------ local mats ---
// Balai: plester krem SitePlan (#e0d4ba) + lantai terakota + genteng
// tanah liat. Semua bertekstur (canvas + PBR maps), bukan flat.

function box(w: number, h: number, d: number, mat: THREE.Material): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.castShadow = true;
  return m;
}

function plasterMat(key: string, col: string): THREE.MeshStandardMaterial {
  const tex = ctex(`balai_plaster_${key}`, 256, 256, (g, r) => {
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
  const triplet = canvasToPBRMaps(`balai_plaster_${key}`, tex);
  return makePBRMat({ key: `balai_plasterm_${key}`, color: col, triplet, roughness: 0.95, normalScale: 0.6 });
}

function tileMat(key: string): THREE.MeshStandardMaterial {
  const tex = ctex(`balai_tile_${key}`, 256, 256, (g, r) => {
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
  const triplet = canvasToPBRMaps(`balai_tile_${key}`, tex);
  return makePBRMat({ key: `balai_tilem_${key}`, color: "#a85c40", triplet, roughness: 0.9, normalScale: 0.7 });
}

function roofTileMat(key: string): THREE.MeshStandardMaterial {
  const tex = ctex(`balai_roof_${key}`, 256, 256, (g, r) => {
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
  const triplet = canvasToPBRMaps(`balai_roof_${key}`, tex);
  return makePBRMat({ key: `balai_roofm_${key}`, color: "#a65239", triplet, roughness: 0.9, normalScale: 0.8, side: THREE.DoubleSide });
}

function earthMat(key: string): THREE.MeshStandardMaterial {
  const tex = ctex(`balai_earth_${key}`, 256, 256, (g, r) => {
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
  const triplet = canvasToPBRMaps(`balai_earth_${key}`, tex);
  return makePBRMat({ key: `balai_earthm_${key}`, color: "#8a7a5a", triplet, roughness: 1.0, normalScale: 0.7 });
}

// ------------------------------------------------------------------ world ---

export function createTaruhanYangNaikWorld(): StoryWorld {
  const log = (...args: unknown[]) => console.log("[world taruhan]", ...args);
  const root = new THREE.Group();
  root.name = "taruhan_yang_naik";

  const pool = new Pool();
  const actorsPool: Actor[] = [];
  const fxsPool: Fx[] = [];
  const assets: LoadedAssets = loadedPack?.assets ?? { hdris: {}, pbr: {}, glbs: {} };

  // ------------------------------------------------------------ hero props ---
  defineHeroProp("balai_warga", { kind: "building", shape: "hall", colorHex: "#e0d4ba", heightM: 4.3, widthM: 10.5 });
  defineHeroProp("pintu_balai", { kind: "door", shape: "door", colorHex: "#7a5a3a", heightM: 2.1, widthM: 2.4 });
  defineHeroProp("podium_balai", { kind: "platform", shape: "dais", colorHex: "#a85c40", heightM: 0.12, widthM: 4.4 });
  defineHeroProp("meja_podium", { kind: "prop", shape: "lectern", colorHex: "#7a5a3a", heightM: 1.05, widthM: 1.16 });
  defineHeroProp("surat_kontrakan", { kind: "prop", shape: "letter", colorHex: "#f2ead8", heightM: 0.3, widthM: 0.21 });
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
  defineHeroProp("lampu_minyak_teras", { kind: "prop", shape: "lamp", colorHex: "#8a6d2a", heightM: 0.4, widthM: 0.12 });
  defineHeroProp("teras_balai", { kind: "ground", shape: "terrace", colorHex: "#a85c40", heightM: 0.06, widthM: 10.5 });
  defineHeroProp("vista_house", { kind: "building", shape: "house", colorHex: "#e0d4ba", heightM: 4.5, widthM: 6.0 });

  const sky = createSkyRig(root, { shadowRange: 28, withClouds: true });

  const wStreet = new THREE.Group();
  wStreet.name = "jalan_balai";
  root.add(wStreet);

  // Far field: never bare fog (L122) — kampung silhouettes with the
  // rolled landmarks baliho / kelapa / tower_bts.
  wStreet.add(createHorizonEnvironment({
    key: "taruhan_hor",
    biome: "forest_valley",
    assets,
    center: [0, 0, -12],
    baseY: -0.18,
    outerRadius: 200,
    setting: "kampung betawi pinggir kota",
    farField: { theme: "kampung", landmarks: ["baliho", "kelapa", "tower_bts"] },
  }));

  // ---------------------------------------------------------- street (v2) ---
  // SITE_PLAN literals, verbatim (scripts/plan_site.mjs, seed 560426,
  // typology kampung_betawi_pinggir_kota).
  const street = createVillageStreet({
    key: "street_taruhan_yang_naik",
    assets,
    archetype: "ks_kampung_betawi_pinggir_kota_60426",
    seed: 560426,
    lengthM: 50,
    alleyWidthM: 4.1,
    layout: "variable_width",
    edgeLeft: "houses",
    edgeRight: "lapangan",
    reserveHeroLot: { side: "left", z: 2, width: 6.2 },
    site: SITE_PLAN,
    sideDetail: "both",
  });
  // Jalan digeser +14 m TIMUR (header correction 4): jalan utara–
  // selatan di x ~11–17, timur balai; TIDAK di-rotate (audit replay).
  street.group.position.set(14, 0, 0);
  wStreet.add(street.group);
  log("street built:", street.group.name, "site:", SITE_PLAN.typology, SITE_PLAN.street.layout);

  // Vista house (rolled): x 6, z -30, off-centre by design.
  const vistaHouse = createModularBuilding({
    key: "taruhan_vista",
    kind: "house_grammar",
    assets,
    seed: 560426,
    wallCol: "#e0d4ba",
    accentCol: "#7c5e2d",
    roofCol: "#a65239",
  });
  vistaHouse.position.set(6, 0, -30);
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
    const hinge = new THREE.Group();
    hinge.position.set(s * 1.2, 1.03, -7);
    hinge.rotation.y = s * 1.75;
    leaf.position.set(-s * 0.29, 0, 0);
    hinge.add(leaf);
    hinge.name = `pintu_balai_daun_${s < 0 ? "kiri" : "kanan"}`;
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
  const meja = createMejaPodium("taruhan");
  meja.position.set(0, 0.12, -14.5);
  meja.name = "meja_podium";
  wStreet.add(meja);
  const teko = createTekoAir("taruhan");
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
    const tikar = createTikar(`taruhan_${tx}_${tz}`);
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
  const papan = createPapanPengumumanBalai("taruhan");
  papan.position.set(3.6, 0.06, -16.38);
  papan.name = "papan_pengumuman";
  wStreet.add(papan);

  // --- Surat kontrakan (hero prop): visible S1 + S4 only (gated in
  // updateScene). Held up at SURAT_POS [2.0,1.1,-10.8], tilted toward
  // the camera, in front of the owner's chest.
  const surat = createSuratKontrakan("taruhan");
  surat.position.set(SURAT_POS[0], SURAT_POS[1], SURAT_POS[2]);
  surat.rotation.set(-0.15, 0.15, 0.08);
  surat.name = "surat_kontrakan";
  wStreet.add(surat);

  // --- Keranjang kerupuk Adi (tegak, di samping kakinya).
  const keranjang = createKeranjangKerupukBalai("taruhan");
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
      const soleMat = makePBRMat({ key: `taruhan_sandal_fb_${i}`, color: "#1c5fa8", roughness: 0.8 });
      const sole = box(0.06, 0.012, 0.15, soleMat);
      sole.position.y = 0.006;
      fb.add(sole);
      const strapMat = makePBRMat({ key: `taruhan_sandal_fb_strap_${i}`, color: "#12294a", roughness: 0.8 });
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
  // sig_selokan_terbuka_papan: selokan + papan di tepi selatan halaman
  // (z -1.5), terlihat lewat pintu di S2/S7/S18. Airnya bernama
  // light_cool_cahaya_bulan_di_kali_kecil (rolled cool pair — pantul
  // langit siang yang dingin di air; lihat header correction 5).
  const selokan = createSelokan("taruhan", 8);
  selokan.position.set(0.25, 0.0, -1.5);
  selokan.name = "sig_selokan_terbuka_papan";
  const coolWater = selokan.getObjectByName("light_cool_cahaya_bulan_di_kali_kecil");
  void coolWater; // exists: the rolled cool-light anchor (water surface).
  wStreet.add(selokan);

  // sig_tenda_hajatan_terpasang: tenda di halaman tenggara pintu.
  const tenda = createTendaHajatan("taruhan");
  tenda.position.set(3.5, 0.0, -3.2);
  tenda.rotation.y = 0.12;
  tenda.name = "sig_tenda_hajatan_terpasang";
  wStreet.add(tenda);

  // sig_spanduk_acara_warga: spanduk di atas pintu, fasad selatan.
  const spanduk = createSpandukAcara("taruhan");
  spanduk.position.set(0, 2.62, -6.88);
  spanduk.name = "sig_spanduk_acara_warga";
  wStreet.add(spanduk);

  // light_warm_lampu_minyak_di_teras: lampu minyak di dinding teras
  // dekat pintu (SIANG: tidak menyala — tidak ada PointLight siang).
  const lampuMinyak = createLampuMinyak("taruhan");
  lampuMinyak.position.set(1.6, 1.9, -6.9);
  lampuMinyak.name = "light_warm_lampu_minyak_di_teras";
  // Grup induk "lampu_minyak_teras" (gate PROP_FEATURE butuh GROUP
  // bernama prop id-nya; nama light-pair di dalam TIDAK diubah).
  const lampuMinyakGroup = new THREE.Group();
  lampuMinyakGroup.name = "lampu_minyak_teras";
  lampuMinyakGroup.add(lampuMinyak);
  wStreet.add(lampuMinyakGroup);

  // ------------------------------------------- light beams (cone) ----
  // FIX v6 / root fix 2026-12-11 (user 08:03 WIB): god-ray PLANE lama
  // (PlaneGeometry 0.55x2.6, opacity 0.5, tanpa vertical/view-angle
  // fade — terbaca kotak + tembus atap/dinding) DIGANTI createLightBeam
  // (open cone, 2 fade, dust HANYA di dalam beam, opacity 0.06–0.14).
  // Setiap beam mulai dari CELAH NYATA dan berhenti di lantai y=0
  // (gate: to.y di [-0,02, 0,05]; lantai top y 0,06 / dais top y 0,12 —
  // ujung cone yang fade ke 0 tersembunyi di bawah permukaan itu).
  // Set A — jendela tinggi utara [x,2.4,-16.5] -> lantai z -14.7
  // (di atas podium/Adi, terbaca di close-up). Set B — jendela tinggi
  // timur x 5.5 (z -13/-15) -> lantai barat x 3.75. Kemiringan ~55°
  // mengikuti sunEl 55 (horizontal ~1,7 m per 2,4 m turun). Beam
  // TIDAK PERNAH motong atap/dinding: segmennya seluruhnya di dalam
  // balai (dari bukaan dinding ke lantai dalam); beam utara mendarat
  // di atas dais (z -14,7 dalam rentang dais z -16,5..-14,0).
  const lightBeams = new THREE.Group();
  lightBeams.name = "light_beams";
  // Set A — jendela tinggi utara (band y 2.0–2.8, x -3.5..3.5).
  lightBeams.add(createLightBeam({ from: [-1.2, 2.4, -16.4], to: [-1.2, 0, -14.7], opacity: 0.1, name: "beam_utara_kiri" }));
  lightBeams.add(createLightBeam({ from: [0.0, 2.4, -16.4], to: [0.0, 0, -14.7], opacity: 0.12, name: "beam_utara_tengah" }));
  lightBeams.add(createLightBeam({ from: [1.2, 2.4, -16.4], to: [1.2, 0, -14.7], opacity: 0.1, name: "beam_utara_kanan" }));
  // Set B — jendela tinggi timur (x 5.5, y 2.1–2.8, z -13/-15).
  lightBeams.add(createLightBeam({ from: [5.45, 2.45, -13.0], to: [3.75, 0, -13.2], opacity: 0.1, name: "beam_timur_depan" }));
  lightBeams.add(createLightBeam({ from: [5.45, 2.45, -15.0], to: [3.75, 0, -15.2], opacity: 0.1, name: "beam_timur_belakang" }));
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

    // --- lighting: ONE siang profile (matahari tinggi dari atas).
    const mood = synthesizeMoodRecipe(SIANG);
    const profileOverride = {
      ...mood.profile,
      envIntensity: 0.7,
      fog: { ...mood.profile.fog, density: 0.004, color: "#c8c8b8" },
      sun: { ...mood.profile.sun, color: "#ffe8b8", intensity: 1.5 },
      hemi: { ...mood.profile.hemi, skyColor: "#9ab0d0", groundColor: "#8a7a5a", intensity: 0.65 },
      scatter: { ...mood.profile.scatter, stars: 0, sunGlowCol: "#ffe8b8" },
    };
    const sunDir = applyPBRShotLighting(sky, shotId, light, camSpec, cam, scene, {
      gl,
      hdriKey: "day",
      hdriTex: assets.hdris.day,
      profileOverride,
      sunMode: "world",
      godRaysAnchor: "world",
      sunAz: 100, // ESE tinggi — cahaya masuk lewat jendela ATAS
      sunEl: 55, // curam dari atas, TIDAK PERNAH dari tanah
      // God rays 0.7 on ALL day shots, incl. close-ups (user rule).
      godRaysOpacity: 0.7,
      godRaysShimmer: 0.18,
      godRaysTime: t,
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
    lampuMinyak.visible = true;
    lightBeams.visible = true;
    // Bangku sisi dinding KOSONG tapi SELALU ada (shots "always" di
    // breakdown.ts — gate PROP_GATED menuntut assignment runtime ini;
    // koreksi integrasi 2026-12-11, sebelumnya 2 FAIL).
    bangkuWest.visible = true;
    bangkuEast.visible = true;
    // Pintu + jendela tinggi juga "always" (grup bernama di world.ts —
    // gate menuntut assignment runtime yang sama).
    pintuBalai.visible = true;
    jendelaTinggiBalai.visible = true;
    // Podium (grup podium_balai) + lampu minyak (grup
    // lampu_minyak_teras) juga "always" — gate PROP_GATED menuntut
    // assignment pada VARIABEL GRUP bernama, bukan mesh dalamnya
    // (dais/lampuMinyak di atas sudah true tapi tidak terhitung).
    podiumBalai.visible = true;
    lampuMinyakGroup.visible = true;
    // Surat HANYA S1 + S4 (header correction 3): di S5/S6 pemilik
    // bicara sambil gestikulasi — surat sudah diturunkan, tidak
    // mengambang di tangan yang bergerak.
    surat.visible = shotId === 1 || shotId === 4;
    // Lampu minyak SIANG: mati (tidak ada PointLight siang).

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
    // Speaker ids VERBATIM dari words.json — narrator,
    // pemilik_kontrakan, ayah, ibu_ibu_1, ibu_ibu_2, bu_ratna,
    // pak_rt, adi. Narator = VO (lip null semua shot narator).
    const actors: ActorPlace[] = [];

    const lipPemilik = speechLipAt(t, WORDS, "pemilik_kontrakan");
    const lipAyah = speechLipAt(t, WORDS, "ayah");
    const lipIbu1 = speechLipAt(t, WORDS, "ibu_ibu_1");
    const lipIbu2 = speechLipAt(t, WORDS, "ibu_ibu_2");
    const lipBuRatna = speechLipAt(t, WORDS, "bu_ratna");
    const lipPakRt = speechLipAt(t, WORDS, "pak_rt");
    const lipAdi = speechLipAt(t, WORDS, "adi");

    // Warga duduk di tikar (mode "sit"): 12 orang, 3 per tikar.
    // facing: "front" = menghadap kamera (utara, ke podium);
    // "back" = punggung ke kamera (kamera dari pintu melihat ke utara).
    // mode "sit" di-cast `as never`: runtime bodyFront/bodyBack punya
    // cabang sit (toon.ts), tapi CrowdVillagerSpec.mode hanya mengetik
    // "stand"|"walk"|"run" — cast ini jujur (bukan bypass gate).
    // CATATAN: bodySide TIDAK punya cabang sit — jadi TIDAK ADA warga
    // duduk yang di-facing "side" (S18 terbelah dibaca lewat expr,
    // bukan profil: kiri "shock" ragu, kanan "neutral" mengangguk).
    // expr: hanya yang dikenal rig (neutral/shock/stern/nervous/
    // pained/smug) — keraguan dibaca dari EKSPRESI + arah hadap.
    const crowdRows = (
      facingLeft: "front" | "back",
      facingRight: "front" | "back",
      exprLeft: "neutral" | "shock",
      exprRight: "neutral" | "shock",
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
    ], t, lightAngle, FPS, { avoidOutfits: [OUTFIT_ADI, OUTFIT_AYAH, OUTFIT_PEMILIK, OUTFIT_PAK_RT, OUTFIT_BU_RATNA, OUTFIT_IBU1, OUTFIT_IBU2] });

    // Hero staging helpers (posisi dari story.ts, single source of truth).
    const stagePemilik = (lip: typeof lipPemilik | null, pose: "point" | "idle", expr: "stern") =>
      actors.push(mk("pemilik_kontrakan", PEMILIK_POS[0], PEMILIK_POS[2], OUTFIT_PEMILIK, {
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
    const stageBuRatna = (lip: typeof lipBuRatna | null, pose: "akimbo" | "arms_crossed" | "idle", expr: "smug" | "stern") =>
      actors.push(mk("bu_ratna", BU_RATNA_POS[0], BU_RATNA_POS[2], OUTFIT_BU_RATNA, {
        steps: [{ afterSec: 0, pose, expr }], prop: null, lip, facing: "front",
      }));
    const stageIbu1 = (lip: typeof lipIbu1 | null, pose: "idle" | "shrug" | "gossip_whisper" = "idle") =>
      actors.push(mk("ibu_ibu_1", IBU1_POS[0], IBU1_POS[2], OUTFIT_IBU1, {
        steps: [{ afterSec: 0, pose, expr: "neutral" }], prop: null, lip, facing: "front",
      }));
    const stageIbu2 = (lip: typeof lipIbu2 | null, expr: "stern" | "neutral") =>
      actors.push(mk("ibu_ibu_2", IBU2_POS[0], IBU2_POS[2], OUTFIT_IBU2, {
        steps: [{ afterSec: 0, pose: "idle", expr }], prop: null, lip, facing: "front",
      }));

    if (shotId === 1) {
      // HOOK: pemilik mengacungkan surat, ayah menunduk, Adi membeku.
      // NOL tulisan f0–90. Wide dari pintu — warga punggung ke kamera.
      stagePemilik(lipPemilik, "point", "stern");
      stageAyah(null, "nervous");
      stageAdi(null, "shock");
      actors.push(...crowdRows("back", "back", "neutral", "neutral"));
    } else if (shotId === 2) {
      // Wide kerumunan dari podium menghadap pintu (SELATAN — cross
      // axis): warga menghadap kamera; spanduk + pintu + selokan +
      // tenda di latar. L2 narator VO — lip null semua.
      stagePemilik(null, "idle", "stern");
      stageAyah(null, "nervous");
      stageAdi(null, "shock");
      stageIbu1(null);
      stageIbu2(null, "neutral");
      stageBuRatna(null, "idle", "stern");
      actors.push(...crowdRows("front", "front", "neutral", "neutral"));
    } else if (shotId === 3) {
      // Ayah MCU (L3 kata 0–5).
      stageAyah(lipAyah, "nervous");
    } else if (shotId === 4) {
      // MACRO surat (L3 kata 6–10, suara ayah VO): pemilik di
      // BELAKANG kertas (bukan di antara kamera dan subjek — L-035),
      // kertas mengisi frame, kepala pemilik di atas kertas.
      stagePemilik(null, "idle", "stern");
    } else if (shotId === 5) {
      // Pemilik MCU (L4 kata 0–2).
      stagePemilik(lipPemilik, "point", "stern");
    } else if (shotId === 6) {
      // Pemilik CU (L4 kata 3–10).
      stagePemilik(lipPemilik, "idle", "stern");
    } else if (shotId === 7) {
      // Wide balai dari pintu (L5 narator VO): seperti S1, sunyi.
      stagePemilik(null, "idle", "stern");
      stageAyah(null, "nervous");
      stageAdi(null, "shock");
      stageIbu1(null);
      stageIbu2(null, "neutral");
      stageBuRatna(null, "idle", "stern");
      actors.push(...crowdRows("back", "back", "neutral", "neutral"));
    } else if (shotId === 8) {
      // Ibu 1 MCU (L6 kata 0–6) — ragu, menoleh ke Bu Ratna, angkat
      // bahu bingung (pose shrug — FIX-5 ACTING_VARIETY; lengan
      // terangkat simetris, terbaca di frame).
      stageIbu1(lipIbu1, "shrug");
    } else if (shotId === 9) {
      // Ibu 1 + Ibu 2 two-shot (L6 kata 7–9) — Ibu 1 berbisik ke
      // Ibu 2 (pose gossip_whisper — FIX-5 ACTING_VARIETY; tangan
      // kanan terangkat ke arah mulut, dibaca sebagai bisik gosip).
      stageIbu1(lipIbu1, "gossip_whisper");
      stageIbu2(null, "neutral");
    } else if (shotId === 10) {
      // Ibu 2 MCU (L7 kata 0–6) — membela, tegas.
      stageIbu2(lipIbu2, "stern");
    } else if (shotId === 11) {
      // Ibu 2 CU (L7 kata 7–9).
      stageIbu2(lipIbu2, "stern");
    } else if (shotId === 12) {
      // Bu Ratna MCU (L8 kata 0–11) — berdiri, tangan di dada
      // (akimbo = pose terdekat rig), sinis.
      stageBuRatna(lipBuRatna, "akimbo", "smug");
    } else if (shotId === 13) {
      // Bu Ratna CU (L8 kata 12–15) — lengan terlipat (pose
      // arms_crossed — FIX-5 ACTING_VARIETY; S12 akimbo, S13
      // arms_crossed: sinis "Saya yang paling tahu" dibaca lewat
      // lengan terlipat + tatapan).
      stageBuRatna(lipBuRatna, "arms_crossed", "smug");
    } else if (shotId === 14) {
      // Pak RT MCU (L9 kata 0–4) — di podium, tegas.
      stagePakRt(lipPakRt, "stern");
    } else if (shotId === 15) {
      // Pak RT wider (L9 kata 5–10).
      stagePakRt(lipPakRt, "stern");
    } else if (shotId === 16) {
      // Pak RT CU (L10 kata 0–4).
      stagePakRt(lipPakRt, "stern");
    } else if (shotId === 17) {
      // Pak RT wider (L10 kata 5–8).
      stagePakRt(lipPakRt, "stern");
    } else if (shotId === 18) {
      // Wide TERBELAH (L11 narator VO): deret kiri wajah terkejut/
      // ragu ("shock") ke arah Bu Ratna, deret kanan tenang
      // ("neutral", mengangguk ke arah Bu Ratna). Kamera dari podium
      // menghadap SELATAN. (Profil duduk tidak didukung rig — lihat
      // catatan crowdRows: split dibaca lewat ekspresi, bukan profil.)
      stagePemilik(null, "idle", "stern");
      stageAyah(null, "nervous");
      stageAdi(null, "pained");
      stageIbu1(null);
      stageIbu2(null, "neutral");
      stageBuRatna(null, "akimbo", "smug");
      stagePakRt(null, "neutral");
      actors.push(...crowdRows("front", "front", "shock", "neutral"));
    } else if (shotId === 19) {
      // Adi MCU (L12) — janji, keranjang di kakinya. Kedua tangan
      // terkatup di depan dada (pose two_hand_hold — FIX-5
      // ACTING_VARIETY; janji bersungguh-sungguh, bukan idle).
      stageAdi(lipAdi, "pained", "two_hand_hold");
    } else if (shotId === 20) {
      // Adi + ayah two-shot (L13) — ayah mendengarkan, gugup.
      stageAdi(lipAdi, "pained");
      stageAyah(null, "nervous");
    } else if (shotId === 21) {
      // WIDE SUNYI 2,0 dtk (beat 14, TANPA KATA): seluruh balai
      // menahan napas. Kamera timur menghadap BARAT (cross axis).
      // Deret kiri menghadap timur (ke Adi + kamera), deret kanan
      // menghadap barat (ke Adi, punggung ke kamera).
      stageAdi(null, "pained");
      stageAyah(null, "nervous");
      stagePemilik(null, "idle", "stern");
      stageIbu1(null);
      stageIbu2(null, "neutral");
      stageBuRatna(null, "idle", "stern");
      stagePakRt(null, "neutral");
      actors.push(...crowdRows("front", "back", "neutral", "neutral"));
    } else if (shotId === 22) {
      // MACRO TANGAN ADI (FIX v6 2026-12-11): tangan Adi terkatup di
      // depan dada — KOSONG, belum ada bukti; pasangan visual L14 baru
      // ("Bukti apa yang bisa dia bawa besok?"). Pose two_hand_hold
      // dibawa dari S19 (tangan setinggi dada, target y 0,95 di
      // story.ts). BUKAN lagi CU baju biru — bukti baju biru hanya 1x
      // di Ep4, jangan diulang. Adi subjeknya, tidak ada aktor lain
      // di antara kamera dan Adi.
      stageAdi(null, "neutral", "two_hand_hold");
    } else if (shotId === 23) {
      // Adi MCU (L14 kata 8–11, narator VO).
      stageAdi(null, "pained");
    } else if (shotId === 24) {
      // Pak RT MCU (L15) — putusan sidang tetap Hari 3 jam 19.00.
      // Jari teracung ke arah Adi (perintah, bukan tuduhan) — pose
      // "point" (koreksi integrasi: ACTION_NOT_STAGED S24).
      stagePakRt(lipPakRt, "stern", "point");
    } else if (shotId === 25) {
      // Adi MCU (L16 kata 0–6) — CTA, pertanyaan ke penonton.
      // Tangan teracung ke kamera (fourth wall): "kalian percaya
      // siapa?" — pose "point" (koreksi integrasi: ACTION_NOT_STAGED
      // S25–S26; menunjuk pihak yang sudah ada, tanpa fakta baru).
      stageAdi(lipAdi, "pained", "point");
    } else if (shotId === 26) {
      // Adi CU push-in (L16 kata 7–10) + freeze tail 52f: janji
      // menggantung, kamera mendekat pelan, tanpa kata di ekor.
      // Tangan tetap teracung (lanjut dari S25) — pose "point".
      stageAdi(lipAdi, "pained", "point");
    }

    stageScene(root, pool, actorsPool, fxsPool, cam, light, actors, []);
    return camSpec.look;
  };

  return { root, update: updateScene };
}
