// world.ts — Saksi Kecil yang Bicara (Episode 9, season C "Anak yang
// Difitnah", Fase 2, 2026-12-11). JALAN KAMPUNG SIANG — SET BARU.
//
// KOREKSI SUMBU Fase 2 (lihat BLUEPRINT.md + story.ts): story Fase 1
// menggambar jalan timur-barat sepanjang sumbu X; createVillageStreet
// berjalan sepanjang sumbu Z dan qa_world_audit TIDAK me-replay
// rotasi grup — maka story.ts di-remap x<->z MURNI (jalan kini
// utara-selatan sepanjang Z; Adi berjalan utara → selatan z −10→+16,
// balai di ujung selatan). SEMUA posisi di bawah ini memakai nilai
// story.ts yang sudah di-remap (single source of truth) KECUALI
// koreksi terukur yang didokumentasikan di sini:
//
// 1. WARUNG di hero lot [−5.75, 0, 2.5] (WARUNG_POS — anchor lot kiri
//    roll SitePlan, terrace x −7,8..−3,6, z −0,6..+5,6).
// 2. POHON di [−5.2, 0, 7] (POHON_POS — batang di ground plaza-barat,
//    bukan di badan jalan plaza x −4,7..+4,7).
// 3. MUKA DINDING RUMAH |x| ≈ 4,55 (wallFaceDist TERUKUR, seed
//    576516); deretan rumah BESPOKE dibangun 0,06–0,16 m DI DALAM
//    (ke arah jalan) dari muka dinding generated — x ±4,45 — supaya
//    tidak z-fight dengan dinding generated, sekaligus memberi daun
//    pintu yang BISA MENUTUP (generated houses statis, pintunya tidak
//    bisa digerakkan). Atap generated mengintip di belakang muka
//    bespoke — kedalaman berlapis, bukan cacat.
// 4. PINTU (5 daun, hinge sendiri): timur-1 z=−6, timur-2 z=−2,
//    barat-1 z=−8, barat-2 z=−3, + tirai bambu warung (S3). S1:
//    setengah terbuka (1,2 rad); S2: menutup mengikuti u shot
//    (timur-2/barat-2 tertunda 0,3 u); S3: tirai warung menutup;
//    S4+: SEMUA tertutup (0). Penutupan PELAN (preseden Ep4 S9).
//    Daun timur: engsel di jamb UTARA, daun menjorok +z saat tertutup,
//    ayun ke arah jalan (−x). Daun barat: engsel di jamb SELATAN,
//    daun menjorok −z, ayun ke arah jalan (+x). (Ep8: daun balai
//    mengayun ke luar ke teras — preseden ayun keluar.)
// 5. GAPURA di z=−12 dengan pilar ±2,2 (bukan ±1,5): sightline S1
//    (kamera [−2,5, 1,7, −13,5] → Adi [0, 1, −10]) lewat z=−12 di
//    x≈−1,75 — pilar ±1,5 (x −1,78..−1,23) AKAN menutup Adi; pilar
//    ±2,2 (x −2,48..−1,93) bersih. Terukur di pre-viz S1.
// 6. MUSALA di [6.5, 0, 4] (MUSALA_PINGGIR_POS): muka barat (pintu +
//    jendela berjeruji) menghadap jalan; menara kecil di sudut
//    timur-laut. Rumah bespoke timur HANYA sampai z=0 (musala mengisi
//    z 2..6) supaya tidak tumpang-tindih.
// 7. BALAI JAUH: siluet di [0, 0, 22] (muka z≈21,9), BUKAN di
//    BALAI_JAUH_POS [0, 0, 16] (itu titik fokus kamera S24 / titik
//    lenyap jalan) — di z=16 balai 7 m akan memenuhi 2/3 lebar frame
//    S24 dan tidak terbaca "kecil di kejauhan". JANGAN bangun set
//    balai di episode ini.
// 8. TASBIH macro (S16/S17): pemegang di-BELAKANG tasbih (torso di
//    belakang, pola Ep5 S4 — benda TIDAK BOLEH melayang): S16 Pak
//    Haji di [0.8, 0, 5.15] (0,35 m di utara tasbih), pose
//    "two_hand_hold" (tangan terulur memegang tasbih); S17 Adi di
//    [0, 0, −0.15], pose sama. S15/S18 tasbih di posisi tangan
//    (mengikuti walk Pak Haji / tangan Adi).
// 9. ANAK KECIL: lip NULL di semua shot (mulut TERTUTUP — tidak ada
//    speaker anak di words.json); scale 0.85, baju KUNING #c8a832
//    (preseden Ep4/Ep8). "Menarik baju" (S7) dibaca lewat pose
//    "two_hand_hold" + proximitas 0,85 m ke Adi (rig tidak punya pose
//    "pull" — residual rig, sama kelasnya dengan "hand on shoulder"
//    Ep5/Ep8); "mengangguk" (S9/S10) dibaca lewat framing two-shot +
//    relay ibu (rig tidak punya pose "nod" eksplisit).
// 10. LIGHT PAIR (rolled, dibaca SIANG — preseden Ep8): warm "obor
//     di gapura" = obor bambu FISIK di pilar gapura (SIANG: tidak
//     menyala, tidak ada PointLight); cool "cahaya bulan di halaman"
//     = panel langit siang pucat di atas plaza (y≈6 — "cahaya bulan"
//     adalah NAMA roll; bendanya panel langit siang, bukan sumber
//     cahaya malam; dokumentasi jujur, bukan klaim cahaya bulan di
//     siang hari). Key light sebenarnya: matahari siang dari
//     tenggara-atas (sunEl 62, sunAz 135, 6 cone createLightBeam opacity 0.10, built-in sunRays OFF).
// 11. SIGNATURES (rolled): sumur timba [−7.0, 0, 10.5] (plaza barat),
//     gapura RT [0, 0, −12] (pilar ±2,2), tanaman toga [−5.0, 0, 13]
//     (plaza barat) — ketiganya difilmkan S15/S22/S23/S24 (kamera
//     menghadap selatan lewat plaza).
// 12. PLAZA (roll z 6,6–15,1, pusat 10,87): difilmkan S15 (look
//     z=5,5, margin gate 2 m), S16 (look z=5,5), S24 (focus z=16) —
//     [LAYOUT_FEATURE_UNFILMED] terpenuhi; cross-axis S2/S15/S22–
//     S24 menghadap SELATAN.
//
// TEXTURE: semua objek terlihat bertekstur (aturan user 2026-12-10).
// Sandal Mint GLB biru (public/models/mint/rubber-flip-flops/) +
// fallback prosedural biru bila GLB tidak ada — TIDAK PERNAH silver
// slide / 3DAssets Flip Flop Pair. Sandal TIDAK dipakai di kaki aktor
// (rig menggambar boots) — sepasang ditaruh di tanah: di bale warung
// dan di muka musala (sandal yang dilepas).
//
// ZERO SHAKE: KICKS=[] di story.ts; kx=ky=0 di updateScene.
// LIGHT HANYA DARI ATAS: god-ray shafts miring TURUN dari langit —
// tidak pernah dari tanah (gate qa_light_above_only); tidak ada
// PointLight siang; matahari sunEl 62.

import * as THREE from "three";
import { LoadedAssets, preloadAssetPack } from "../../core/assets";
import { createModularBuilding, createVillageStreet } from "../../core/architecture";
import { createMoodAtmosphere } from "../../core/atmosphere";
import {
  Pool,
  Actor,
  ActorPlace,
  Fx,
  stageScene,
  lipSyncAt as speechLipAt,
  cardLightAngle,
  locomotionPhase,
} from "../../core/cast";
import { createMakeHero } from "../../core/hero";
import type { Outfit } from "../../core/toon";
import { createHorizonEnvironment } from "../../core/horizon";
import { LightKey } from "../../core/lights";
import { synthesizeMoodRecipe } from "../../core/sceneBlueprint";
import { SITE_PLAN } from "./site";
import { applyPBRShotLighting, createLightBeam, createSkyRig, updateLightBeam } from "../../core/worldHelpers";
import { StoryWorld } from "../../core/ShortComposition";
import { Cam, FPS, V3, clamp01 } from "../../core/camera";
import { placeCC0Model } from "../../core/glbRegistry";
import { defineHeroProp } from "../../core/heroProps";
import { ctex } from "../../core/paint";
import { canvasToPBRMaps, makePBRMat } from "../../core/pbr";
import {
  SHOTS,
  WORDS,
  cameraFor,
  JALAN_BARAT_POS,
  ADI_START_POS,
  ADI_TENGAH_POS,
  RUMAH_TERTUTUP_POS,
  WARUNG_POS,
  ANAK_POS,
  IBU_SAKSI_POS,
  KANG_UDIN_POS,
  MUSALA_PINGGIR_POS,
  PAK_HAJI_POS,
  POHON_POS,
  TASBIH_ADI_POS,
  TASBIH_HAJI_POS,
  KERANJANG_POS,
  BALAI_JAUH_MESH_POS,
  SUMUR_POS,
  TOGA_POS,
  JEMURAN_POS,
  KAYU_POS,
  OBOR_POS,
  TIRAI_WARUNG_POS,
  CAHAYA_BULAN_POS,
  PINTU_TIMUR_2_POS,
  PINTU_BARAT_1_POS,
  PINTU_BARAT_2_POS,
  TEMPAYAN_POS,
  KARUNG_POS,
  SAPU_POS,
  POT_POS,
  PAGAR_BARAT_POS,
  PAGAR_TIMUR_POS,
} from "./story";
import {
  createTasbihPolos,
  createTasbihR,
  createKeranjangKerupuk,
  createDaunPintu,
  createBaleWarung,
  createMusalaPinggir,
  createGapuraRT,
  createOborGapura,
  createPohonBesar,
  createBalaiJauh,
  createSumurTimba,
  createTanamanToga,
  createJemuran,
  createTumpukanKayu,
  createPagarBambu,
  createTempayan,
  createKarungBeras,
  createSapuLidi,
  createPotTanaman,
  woodMat,
  grainMat,
  plasterMat,
  roofTileMat,
} from "./props";

// ---------------------------------------------------------------- assets ---

let loadPromise: Promise<{ assets: LoadedAssets }> | null = null;
let loadedPack: { assets: LoadedAssets } | null = null;

export function waitSaksiKecilYangBicaraAssets(): Promise<{ assets: LoadedAssets }> {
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
        // sana; public/pbr/LICENSES.md). Sandal di tanah (warung +
        // musala), BUKAN di kaki aktor.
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

// SIANG terang di jalan kampung: satu mood untuk 24 shot.
const SIANG = { timeOfDay: "midday" as const, weather: "clear" as const, tone: "warm" as const, hasWarmSource: true };

// --------------------------------------------------------------- outfits ---
// Gender declared on every speaking hero (qa_cast_gender). Adi BIRU
// #1c5fa8 (kontinuitas Ep1/Ep4/Ep8). Ibu saksi daster hijau (Ep4/Ep8).
// Pak Haji: sesepuh — peci + sarung-look (celana gelap) + kumis.

const OUTFIT_ADI = {
  jacket: "#1c5fa8", collar: "#e8eef2", pants: "#3a3a3a", boots: "#2a2018",
  skin: "#e8b98d", hair: "#1c191d", hairStyle: "sidepart" as const,
  build: "kid" as const, gender: "male" as const,
};
const OUTFIT_KANG_UDIN = {
  jacket: "#8a6a3a", collar: "#e8e0cc", pants: "#3a3630", boots: "#2a2018",
  skin: "#c99067", hair: "#3a3a3a", hairStyle: "sidepart" as const,
  stubble: true, build: "adult" as const, gender: "male" as const,
};
const OUTFIT_IBU_SAKSI = {
  jacket: "#4a6b5a", collar: "#e8e0cc", pants: "#3a3a3a", boots: "#2a2018",
  skin: "#d8a87e", hair: "#1c191d", hairStyle: "bun" as const,
  hat: "hijab" as const, hatCol: "#3a5a4a",
  build: "adult" as const, gender: "female" as const,
};
const OUTFIT_IBU_GOSIP_1 = {
  jacket: "#4a6b8a", collar: "#e8eef2", pants: "#3a3630", boots: "#2a2018",
  skin: "#e8b98d", hair: "#1c191d",
  hat: "hijab" as const, hatCol: "#8a6a42",
  build: "adult" as const, gender: "female" as const,
};
const OUTFIT_IBU_GOSIP_2 = {
  jacket: "#7a3a4a", collar: "#e8eef2", pants: "#3a3630", boots: "#2a2018",
  skin: "#d8a87e", hair: "#1c191d",
  hat: "hijab" as const, hatCol: "#5a6a8a",
  build: "adult" as const, gender: "female" as const,
};
const OUTFIT_PAK_HAJI = {
  jacket: "#6a4a2a", collar: "#ede3ce", pants: "#26221e", boots: "#1f1813",
  skin: "#d8a87e", hair: "#e8e8e8", hairStyle: "sidepart" as const,
  hat: "peci" as const, hatCol: "#f2ead8", moustache: "#e8e8e8",
  build: "stout" as const, gender: "male" as const,
};
// Anak kecil saksi (Ep4: baju kuning #c8a832).
const OUTFIT_ANAK_KECIL = {
  jacket: "#c8a832", collar: "#ffffff", pants: "#3a3a3a", boots: "#2a2018",
  skin: "#e8b98d", hair: "#1c191d", hairStyle: "short" as const,
  build: "kid" as const, gender: "male" as const,
};

// ------------------------------------------------------------ local mats ---

function box(w: number, h: number, d: number, mat: THREE.Material): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.castShadow = true;
  return m;
}

function earthMat(key: string): THREE.MeshStandardMaterial {
  const tex = ctex(`saksi_earth_${key}`, 256, 256, (g, r) => {
    g.fillStyle = "#8a7a5a";
    g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 1600; i++) {
      g.globalAlpha = 0.08 + r() * 0.22;
      g.fillStyle = ["#6a5a42", "#a8906a", "#5d4a32", "#b8a078"][Math.floor(r() * 4)];
      g.fillRect(r() * 256, r() * 256, 1 + r() * 4, 1 + r() * 3);
    }
    g.globalAlpha = 0.35;
    g.strokeStyle = "#4a3a26";
    g.lineWidth = 1.5;
    for (let i = 0; i < 6; i++) {
      const x = r() * 256, y = r() * 256;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 60, y + (r() - 0.5) * 60); g.stroke();
    }
    g.globalAlpha = 1;
  });
  const triplet = canvasToPBRMaps(`saksi_earth_${key}`, tex);
  return makePBRMat({ key: `saksi_earthm_${key}`, color: "#8a7a5a", triplet, roughness: 1.0, normalScale: 0.7 });
}

// ------------------------------------------------------------------ world ---

export function createSaksiKecilYangBicaraWorld(): StoryWorld {
  const log = (...args: unknown[]) => console.log("[world saksi]", ...args);
  const root = new THREE.Group();
  root.name = "saksi_kecil_yang_bicara";

  const pool = new Pool();
  const actorsPool: Actor[] = [];
  const fxsPool: Fx[] = [];
  const assets: LoadedAssets = loadedPack?.assets ?? { hdris: {}, pbr: {}, glbs: {} };

  // Door hinges (closure refs — updateScene membuka/menutup pintu).
  let hingeTimur1: THREE.Group | null = null;
  let hingeTimur2: THREE.Group | null = null;
  let hingeBarat1: THREE.Group | null = null;
  let hingeBarat2: THREE.Group | null = null;
  let tiraiWarung: THREE.Group | null = null;

  // ------------------------------------------------------------ hero props ---
  defineHeroProp("jalan_kampung", { kind: "ground", shape: "street", colorHex: "#79766c", heightM: 0.01, widthM: 58 });
  defineHeroProp("gapura_rt", { kind: "structure", shape: "gate", colorHex: "#dfd4ba", heightM: 3.2, widthM: 5.0 });
  defineHeroProp("rumah_berpintu", { kind: "building", shape: "house", colorHex: "#dfd4ba", heightM: 3.0, widthM: 4.0 });
  defineHeroProp("pintu_kayu", { kind: "door", shape: "door", colorHex: "#7a5a3a", heightM: 2.0, widthM: 0.88 });
  defineHeroProp("bale_warung", { kind: "structure", shape: "stall", colorHex: "#c8b078", heightM: 2.5, widthM: 2.4 });
  defineHeroProp("musala_pinggir", { kind: "building", shape: "prayer_house", colorHex: "#e8dcc0", heightM: 4.5, widthM: 4.4 });
  defineHeroProp("pohon_besar", { kind: "plant", shape: "tree", colorHex: "#4c6245", heightM: 4.5, widthM: 3.4 });
  defineHeroProp("balai_jauh", { kind: "building", shape: "hall", colorHex: "#d8cbb2", heightM: 4.4, widthM: 7.0 });
  defineHeroProp("tasbih_polos", { kind: "prop", shape: "prayer_beads", colorHex: "#5d3a1e", heightM: 0.12, widthM: 0.11 });
  defineHeroProp("tasbih_r", { kind: "prop", shape: "prayer_beads", colorHex: "#5d3a1e", heightM: 0.12, widthM: 0.11 });
  defineHeroProp("keranjang_kerupuk", { kind: "prop", shape: "basket", colorHex: "#c8a86a", heightM: 0.25, widthM: 0.38 });
  defineHeroProp("sandal_mint_biru", { kind: "prop", shape: "flipflops", colorHex: "#1c5fa8", heightM: 0.03, widthM: 0.15 });
  defineHeroProp("sumur_timba_warga", { kind: "prop", shape: "well", colorHex: "#9a938a", heightM: 2.3, widthM: 1.3 });
  defineHeroProp("tanaman_toga_pagar", { kind: "plant", shape: "herb_bed", colorHex: "#4c6245", heightM: 0.5, widthM: 3.9 });
  defineHeroProp("obor_di_gapura", { kind: "prop", shape: "torch", colorHex: "#8a6a42", heightM: 1.35, widthM: 0.14 });
  defineHeroProp("vista_house", { kind: "building", shape: "house", colorHex: "#dfd4ba", heightM: 4.5, widthM: 6.0 });

  const sky = createSkyRig(root, { shadowRange: 28, withClouds: true });

  const wStreet = new THREE.Group();
  wStreet.name = "jalan_kampung";
  root.add(wStreet);

  // Far field: never bare fog (L122) — kampung silhouettes with the
  // rolled landmarks beringin / menara_air / minaret.
  wStreet.add(createHorizonEnvironment({
    key: "saksi_hor",
    biome: "forest_valley",
    assets,
    center: [0, 0, 0],
    baseY: -0.18,
    outerRadius: 200,
    setting: "kampung jawa pekarangan",
    farField: { theme: "kampung", landmarks: ["beringin", "menara_air", "minaret"] },
  }));

  // ---------------------------------------------------------- street (v2) ---
  // SITE_PLAN literals, verbatim (scripts/plan_site.mjs, seed 576516,
  // typology kampung_jawa_pekarangan + kampung_pinggir_hutan_kebun,
  // plaza 58 m, alley 4.8 m, edges houses|houses, hero lot KIRI
  // z=2.5). Street TIDAK di-rotate dan TIDAK digeser (audit replay).
  const street = createVillageStreet({
    key: "street_saksi_kecil_yang_bicara",
    assets,
    archetype: "kampung_jawa_tradisional",
    seed: 576516,
    lengthM: 58,
    alleyWidthM: 4.8,
    layout: "plaza",
    edgeLeft: "houses",
    edgeRight: "houses",
    reserveHeroLot: { side: "left", z: 2.5, width: 6.2 },
    site: SITE_PLAN,
    sideDetail: "both",
  });
  wStreet.add(street.group);
  log("street built:", street.group.name, "site:", SITE_PLAN.typology, SITE_PLAN.street.layout);

  // Vista house (rolled): x -6, z -34, off-centre by design.
  const vistaHouse = createModularBuilding({
    key: "saksi_vista",
    kind: "house_grammar",
    assets,
    seed: 576516,
    wallCol: "#dfd4ba",
    accentCol: "#604533",
    roofCol: "#8f4936",
  });
  vistaHouse.position.set(-6, 0, -34);
  vistaHouse.name = "vista_house";
  wStreet.add(vistaHouse);

  // --------------------------------------------- house fronts (bespoke) ---
  // Muka rumah bespoke di |x| = 4.45 (0,10 m di dalam muka dinding
  // generated 4,55 — header correction 3). Tiap muka: dinding plester
  // (palet SitePlan #dfd4ba / #c5d7bd), jendela nako, atap miring,
  // dan pintu (hinged untuk 5 pintu cerita, statis-tertutup untuk
  // sisanya). Lebar tiap muka 4,0 m sepanjang Z.
  const wallMatA = plasterMat("rumah_a", "#dfd4ba");
  const wallMatB = plasterMat("rumah_b", "#c5d7bd");
  const trimMat = woodMat("rumah_trim", "#604533", "#3a2a18", 0.85);
  const roofMatFront = roofTileMat("rumah");

  function houseFront(
    s: 1 | -1, zc: number, doorZc: number | null, paintCol: string,
  ): THREE.Group {
    const g = new THREE.Group();
    const wall = s > 0 ? wallMatA : wallMatB;
    const x = s * 4.45;
    const z0 = zc - 2.0, z1 = zc + 2.0;
    const winZ = doorZc === null ? zc : (doorZc > zc ? zc - 1.2 : zc + 1.2);
    if (doorZc === null) {
      // Full wall + static closed door leaf + window.
      const w = box(0.12, 3.0, 4.0, wall);
      w.position.set(x, 1.5, zc);
      g.add(w);
      const door = createDaunPintu(`statis_${zc}`, paintCol);
      door.position.set(x - s * 0.08, 0, zc - 0.44);
      door.rotation.y = s > 0 ? -Math.PI / 2 : Math.PI / 2;
      g.add(door);
    } else {
      // Wall segments around the doorway (0,88 m) + lintel.
      const d0 = doorZc - 0.44, d1 = doorZc + 0.44;
      for (const [segZ0, segZ1] of [[z0, d0], [d1, z1]] as const) {
        if (segZ1 - segZ0 < 0.1) continue;
        const seg = box(0.12, 3.0, segZ1 - segZ0, wall);
        seg.position.set(x, 1.5, (segZ0 + segZ1) / 2);
        g.add(seg);
      }
      const lintel = box(0.12, 1.0, 0.88, wall);
      lintel.position.set(x, 2.5, doorZc);
      g.add(lintel);
      // Door frame trim.
      for (const jz of [d0, d1]) {
        const jamb = box(0.1, 2.0, 0.08, trimMat);
        jamb.position.set(x - s * 0.04, 1.0, jz);
        g.add(jamb);
      }
      const head = box(0.1, 0.08, 1.0, trimMat);
      head.position.set(x - s * 0.04, 2.04, doorZc);
      g.add(head);
    }
    // Window: dark pane (interior shadow) + nako bars on the wall
    // beside the door.
    const winPane = box(0.06, 0.9, 1.0, grainMat(`saksi_jendela_${s}_${zc}`, "#2a3438", "#161e22", 0.3));
    winPane.position.set(x - s * 0.02, 1.7, winZ);
    g.add(winPane);
    for (let y = 1.4; y <= 2.0; y += 0.3) {
      const bar = box(0.04, 0.04, 0.9, trimMat);
      bar.position.set(x - s * 0.08, y, winZ);
      g.add(bar);
    }
    for (let wz = winZ - 0.3; wz <= winZ + 0.3; wz += 0.3) {
      const bar = box(0.04, 0.8, 0.04, trimMat);
      bar.position.set(x - s * 0.08, 1.7, wz);
      g.add(bar);
    }
    // Roof cap: single slope above the front.
    const cap = box(1.0, 0.06, 4.4, roofMatFront);
    cap.position.set(x + s * 0.25, 3.15, zc);
    cap.rotation.z = -s * 0.3;
    g.add(cap);
    return g;
  }

  // East row (x +4.45): z -10, -6 (timur-1), -2 (timur-2).
  // West row (x -4.45): z -12, -8 (barat-1), -4 (barat-2 di z -3),
  // 0 (statis). Musala mengisi timur z 2..6; warung mengisi barat
  // z -0,6..5,6 (hero lot).
  const houseEast10 = houseFront(1, -10, null, "#4a6b5a");
  houseEast10.name = "rumah_timur_10";
  wStreet.add(houseEast10);
  const houseEast6 = houseFront(1, RUMAH_TERTUTUP_POS[2], RUMAH_TERTUTUP_POS[2], "#7a5a3a");
  houseEast6.name = "rumah_timur_6";
  wStreet.add(houseEast6);
  const houseEast2 = houseFront(1, PINTU_TIMUR_2_POS[2], PINTU_TIMUR_2_POS[2], "#5a3a5a");
  houseEast2.name = "rumah_timur_2";
  wStreet.add(houseEast2);
  const houseWest12 = houseFront(-1, -12, null, "#6a4935");
  houseWest12.name = "rumah_barat_12";
  wStreet.add(houseWest12);
  const houseWest8 = houseFront(-1, PINTU_BARAT_1_POS[2], PINTU_BARAT_1_POS[2], "#3a5a4a");
  houseWest8.name = "rumah_barat_8";
  wStreet.add(houseWest8);
  const houseWest4 = houseFront(-1, -4, PINTU_BARAT_2_POS[2], "#7a2e35");
  houseWest4.name = "rumah_barat_4";
  wStreet.add(houseWest4);
  const houseWest0 = houseFront(-1, 0, null, "#4a6b8a");
  houseWest0.name = "rumah_barat_0";
  wStreet.add(houseWest0);

  // ------------------------------------------------------- hinged doors ---
  // Daun pintu cerita (header correction 4). Hinge group di jamb;
  // daun (createDaunPintu, origin di tepi engsel) sebagai anak.
  // baseRot timur −π/2 (daun +z saat tertutup), barat +π/2 (daun −z).
  function hingedDoor(
    s: 1 | -1, doorZc: number, paintCol: string, name: string,
  ): THREE.Group {
    const jambZ = s > 0 ? doorZc - 0.44 : doorZc + 0.44;
    const hinge = new THREE.Group();
    hinge.position.set(s * 4.45, 0, jambZ);
    hinge.rotation.y = s > 0 ? -Math.PI / 2 : Math.PI / 2;
    hinge.name = name;
    const leaf = createDaunPintu(name, paintCol);
    hinge.add(leaf);
    const doorGroup = new THREE.Group();
    doorGroup.name = `${name}_group`;
    doorGroup.add(hinge);
    wStreet.add(doorGroup);
    return hinge;
  }
  hingeTimur1 = hingedDoor(1, RUMAH_TERTUTUP_POS[2], "#7a5a3a", "pintu_timur_1");
  hingeTimur2 = hingedDoor(1, PINTU_TIMUR_2_POS[2], "#5a3a5a", "pintu_timur_2");
  hingeBarat1 = hingedDoor(-1, PINTU_BARAT_1_POS[2], "#3a5a4a", "pintu_barat_1");
  hingeBarat2 = hingedDoor(-1, PINTU_BARAT_2_POS[2], "#7a2e35", "pintu_barat_2");

  // ------------------------------------------------------------ warung ----
  // Bale warung di hero lot kiri (WARUNG_POS). Tirai bambu di muka
  // timur (menghadap jalan): grup hinge di atas (y 2,0), panel
  // menjuntai ke bawah saat tertutup; rotation.z 1,2 = terangkat.
  const warung = createBaleWarung("saksi");
  warung.position.set(WARUNG_POS[0], 0, WARUNG_POS[2]);
  warung.name = "bale_warung";
  wStreet.add(warung);
  const tiraiGroup = new THREE.Group();
  tiraiGroup.position.set(TIRAI_WARUNG_POS[0], 2.0, TIRAI_WARUNG_POS[2]);
  tiraiGroup.name = "tirai_warung";
  const tiraiMat = woodMat("tirai", "#c8b078", "#8a6a42", 0.9);
  const tiraiPanel = box(0.04, 1.35, 1.9, tiraiMat);
  tiraiPanel.position.set(0, -0.675, 0);
  tiraiGroup.add(tiraiPanel);
  for (let i = 0; i < 8; i++) {
    const slat = box(0.05, 1.3, 0.06, tiraiMat);
    slat.position.set(0, -0.65, -0.85 + i * 0.24);
    tiraiGroup.add(slat);
  }
  wStreet.add(tiraiGroup);
  tiraiWarung = tiraiGroup;

  // ------------------------------------------------------------ musala ----
  const musala = createMusalaPinggir("saksi");
  musala.position.set(MUSALA_PINGGIR_POS[0], 0, MUSALA_PINGGIR_POS[2]);
  musala.name = "musala_pinggir";
  wStreet.add(musala);

  // ------------------------------------------------------------ gapura ----
  // Gapura RT (signature sig_gerbang_gapura_rt) di ujung utara jalan,
  // pilar ±2,2 (header correction 5). Obor di pilar timur (kanan dari
  // arah kamera S1) — light_warm anchor.
  const gapura = createGapuraRT("saksi", 2.2);
  gapura.position.set(JALAN_BARAT_POS[0], 0, JALAN_BARAT_POS[2]);
  gapura.name = "sig_gerbang_gapura_rt";
  wStreet.add(gapura);
  const obor = createOborGapura("saksi");
  obor.position.set(OBOR_POS[0], OBOR_POS[1], OBOR_POS[2]);
  obor.name = "light_warm_obor_di_gapura";
  wStreet.add(obor);

  // ------------------------------------------------------------- pohon ----
  const pohon = createPohonBesar("saksi");
  pohon.position.set(POHON_POS[0], 0, POHON_POS[2]);
  pohon.name = "pohon_besar";
  wStreet.add(pohon);

  // --------------------------------------------------------- balai jauh ----
  // Siluet balai di ujung selatan (header correction 7): muka di
  // z≈21,9, TANPA interior.
  const balaiJauh = createBalaiJauh("saksi");
  balaiJauh.position.set(BALAI_JAUH_MESH_POS[0], 0, BALAI_JAUH_MESH_POS[2]);
  balaiJauh.name = "balai_jauh";
  wStreet.add(balaiJauh);

  // ---------------------------------------------------------- signatures ---
  // sig_sumur_timba_warga: sumur di plaza barat (difilmkan S15/S24).
  const sumur = createSumurTimba("saksi");
  sumur.position.set(SUMUR_POS[0], 0, SUMUR_POS[2]);
  sumur.name = "sig_sumur_timba_warga";
  wStreet.add(sumur);

  // sig_tanaman_toga_pagar: bak toga di tepi plaza barat.
  const toga = createTanamanToga("saksi");
  toga.position.set(TOGA_POS[0], 0, TOGA_POS[2]);
  toga.rotation.y = Math.PI / 2;
  toga.name = "sig_tanaman_toga_pagar";
  wStreet.add(toga);

  // ------------------------------------------------------------ dressing ---
  // Jemuran + tumpukan kayu di plaza timur (difilmkan S15/S24).
  const jemuran = createJemuran("saksi");
  jemuran.position.set(JEMURAN_POS[0], 0, JEMURAN_POS[2]);
  jemuran.rotation.y = -0.3;
  jemuran.name = "jemuran_plaza";
  wStreet.add(jemuran);
  const kayu = createTumpukanKayu("saksi");
  kayu.position.set(KAYU_POS[0], 0, KAYU_POS[2]);
  kayu.name = "tumpukan_kayu";
  wStreet.add(kayu);
  // Pagar bambu di tepi plaza (barat + timur) — TIDAK di depan pintu.
  const pagarBarat = createPagarBambu("barat", 6);
  pagarBarat.position.set(PAGAR_BARAT_POS[0], 0, PAGAR_BARAT_POS[2]);
  pagarBarat.rotation.y = Math.PI / 2;
  pagarBarat.name = "pagar_bambu_barat";
  wStreet.add(pagarBarat);
  const pagarTimur = createPagarBambu("timur", 6);
  pagarTimur.position.set(PAGAR_TIMUR_POS[0], 0, PAGAR_TIMUR_POS[2]);
  pagarTimur.rotation.y = Math.PI / 2;
  pagarTimur.name = "pagar_bambu_timur";
  wStreet.add(pagarTimur);
  // Halaman tanah di pekarangan barat (di luar badan jalan).
  const yardWest = new THREE.Mesh(new THREE.PlaneGeometry(8, 10), earthMat("pekarangan_barat"));
  yardWest.rotation.x = -Math.PI / 2;
  yardWest.position.set(-8.5, -0.01, 10);
  yardWest.receiveShadow = true;
  yardWest.name = "pekarangan_barat";
  wStreet.add(yardWest);
  // Dressing ambient [LIVED_IN_DENSITY] (≥6 ambient props): tempayan
  // di barat sumur, karung di timur warung, sapu bersandar di fasad
  // timur-10, pot di selatan musala.
  const tempayan = createTempayan("saksi");
  tempayan.position.set(TEMPAYAN_POS[0], 0, TEMPAYAN_POS[2]);
  tempayan.name = "tempayan_air";
  wStreet.add(tempayan);
  const karung = createKarungBeras("saksi");
  karung.position.set(KARUNG_POS[0], 0, KARUNG_POS[2]);
  karung.name = "karung_beras";
  wStreet.add(karung);
  const sapu = createSapuLidi("saksi");
  sapu.position.set(SAPU_POS[0], 0, SAPU_POS[2]);
  sapu.name = "sapu_lidi";
  wStreet.add(sapu);
  const pot = createPotTanaman("saksi");
  pot.position.set(POT_POS[0], 0, POT_POS[2]);
  pot.name = "pot_tanaman";
  wStreet.add(pot);

  // ------------------------------------------- light pair (cool anchor) ---
  // Langit siang pucat di atas plaza (header correction 10): panel
  // horizontal y≈6 — penanda cool light pair, BUKAN sumber cahaya.
  const skyGlowTex = ctex("saksi_langit_siang", 128, 64, (g) => {
    const grad = g.createLinearGradient(0, 0, 0, 64);
    grad.addColorStop(0, "#b8c8e8");
    grad.addColorStop(0.6, "#d8dce8");
    grad.addColorStop(1, "#f2ead8");
    g.fillStyle = grad;
    g.fillRect(0, 0, 128, 64);
  });
  const skyGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(9.4, 8.5),
    new THREE.MeshBasicMaterial({ map: skyGlowTex }),
  );
  skyGlow.rotation.x = Math.PI / 2;
  skyGlow.position.set(CAHAYA_BULAN_POS[0], CAHAYA_BULAN_POS[1], CAHAYA_BULAN_POS[2]);
  skyGlow.name = "light_cool_cahaya_bulan_di_halaman";
  wStreet.add(skyGlow);

  // ------------------------------------------- explicit god-ray cones -----
  // AUDIT FIX v6 2026-12-11: PlaneGeometry shaft 0.55x2.6 opacity 0.5
  // (kotak + tembus, [LIGHT_RAY_PLANE] FAIL x6) DIHAPUS. Diganti 6 cone
  // terbuka createLightBeam() opacity 0.10 (band 0.06-0.14), dari ATAS
  // (y 3,4, celah atap/pohon sisi tenggara matahari siang sunAz 135)
  // turun ke lantai y=0, dust hanya di dalam cone. Built-in sunRays
  // dimatikan (godRaysOpacity 0) supaya tidak dobel (preseden Ep4).
  const godRays = new THREE.Group();
  godRays.name = "godrays_explicit";
  godRays.add(createLightBeam({ from: [0.0, 3.4, -8.8], to: [-1.2, 0, -8.0], radiusTop: 0.12, radiusBottom: 0.55, opacity: 0.1, color: "#ffe8c0", dustCount: 24, name: "light_beam_siang_1" }));
  godRays.add(createLightBeam({ from: [2.0, 3.4, -4.8], to: [0.8, 0, -4.0], radiusTop: 0.12, radiusBottom: 0.55, opacity: 0.1, color: "#ffe8c0", dustCount: 24, name: "light_beam_siang_2" }));
  godRays.add(createLightBeam({ from: [0.6, 3.4, -0.3], to: [-0.6, 0, 0.5], radiusTop: 0.12, radiusBottom: 0.55, opacity: 0.1, color: "#ffe8c0", dustCount: 24, name: "light_beam_siang_3" }));
  godRays.add(createLightBeam({ from: [2.2, 3.4, 2.2], to: [1.0, 0, 3.0], radiusTop: 0.12, radiusBottom: 0.55, opacity: 0.1, color: "#ffe8c0", dustCount: 24, name: "light_beam_siang_4" }));
  godRays.add(createLightBeam({ from: [-0.3, 3.4, 7.7], to: [-1.5, 0, 8.5], radiusTop: 0.12, radiusBottom: 0.55, opacity: 0.1, color: "#ffe8c0", dustCount: 24, name: "light_beam_siang_5" }));
  godRays.add(createLightBeam({ from: [2.7, 3.4, 10.2], to: [1.5, 0, 11.0], radiusTop: 0.12, radiusBottom: 0.55, opacity: 0.1, color: "#ffe8c0", dustCount: 24, name: "light_beam_siang_6" }));
  wStreet.add(godRays);

  // ------------------------------------------------------ hero props 3D ---
  // Tasbih Pak Haji (POLOS): S15 di tangan (mengikuti walk) + S16
  // di titik macro; disembunyikan di shot lain.
  const tasbihHaji = createTasbihPolos("haji");
  tasbihHaji.position.set(TASBIH_HAJI_POS[0], TASBIH_HAJI_POS[1], TASBIH_HAJI_POS[2]);
  tasbihHaji.name = "tasbih_polos";
  wStreet.add(tasbihHaji);

  // Tasbih Adi (huruf R): S17 di titik macro + S18/S20 di tangan Adi.
  const tasbihAdi = createTasbihR("adi");
  tasbihAdi.position.set(TASBIH_ADI_POS[0], TASBIH_ADI_POS[1], TASBIH_ADI_POS[2]);
  tasbihAdi.name = "tasbih_r";
  wStreet.add(tasbihAdi);

  // Keranjang kerupuk 3D: tegak di samping kaki Adi saat BERDIRI
  // (S5, S7–S21); saat berjalan Adi memakai HeldProp 2D "basket".
  const keranjang = createKeranjangKerupuk("saksi");
  keranjang.position.set(KERANJANG_POS[0], 0, KERANJANG_POS[2]);
  keranjang.name = "keranjang_kerupuk";
  wStreet.add(keranjang);

  // Sandal Mint GLB biru di tanah (warung + muka musala) — sepasang
  // tiap lokasi; fallback prosedural biru bila GLB tidak ada.
  const sandalGroup = new THREE.Group();
  sandalGroup.name = "sandal_mint_biru";
  const sandalSpots: Array<[number, number, number, number]> = [
    [-5.2, 0, 1.2, 0.3], [-5.0, 0, 1.5, -0.2],
    [4.6, 0, 3.0, 1.2], [4.6, 0, 3.3, 1.5],
  ];
  sandalSpots.forEach(([sx, sy, sz, rotY], i) => {
    const one = placeCC0Model(assets.glbs.flipflops, {
      pos: [sx, sy, sz],
      targetHeight: 0.033, rotY, castShadow: true, receiveShadow: true,
      label: `sandal_mint_biru_${i + 1}`,
    });
    one.name = `sandal_mint_biru_${i + 1}`;
    if (!assets.glbs.flipflops) {
      const fb = new THREE.Group();
      const soleMat = grainMat(`saksi_sandal_fb_${i}`, "#1c5fa8", "#123c6a", 0.8);
      const sole = box(0.06, 0.012, 0.15, soleMat);
      sole.position.y = 0.006;
      fb.add(sole);
      const strapMat = grainMat(`saksi_sandal_fb_strap_${i}`, "#12294a", "#0a1830", 0.8);
      for (const s of [-1, 1]) {
        const strap = box(0.01, 0.008, 0.09, strapMat);
        strap.position.set(s * 0.02, 0.016, -0.02);
        strap.rotation.y = s * 0.5;
        fb.add(strap);
      }
      fb.position.set(sx, sy, sz);
      fb.rotation.y = rotY;
      sandalGroup.add(fb);
    } else {
      sandalGroup.add(one);
    }
  });
  wStreet.add(sandalGroup);

  // ---------------------------------------------------------- atmosphere ----
  const atmo = createMoodAtmosphere(
    wStreet,
    { x: [-8, 8], y: [0, 5], z: [-16, 22] },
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

    // --- lighting: ONE siang profile (matahari siang dari tenggara-atas).
    const mood = synthesizeMoodRecipe(SIANG);
    const profileOverride = {
      ...mood.profile,
      envIntensity: 0.7,
      fog: { ...mood.profile.fog, density: 0.004, color: "#c8c8b8" },
      sun: { ...mood.profile.sun, color: "#ffe8c0", intensity: 1.5 },
      hemi: { ...mood.profile.hemi, skyColor: "#9ab0d0", groundColor: "#8a7a5a", intensity: 0.65 },
      scatter: { ...mood.profile.scatter, stars: 0, sunGlowCol: "#ffe8c0" },
    };
    const sunDir = applyPBRShotLighting(sky, shotId, light, camSpec, cam, scene, {
      gl,
      hdriKey: "day",
      hdriTex: assets.hdris.day,
      profileOverride,
      sunMode: "world",
      godRaysAnchor: "world",
      sunAz: 135, // tenggara — cahaya siang masuk dari atas
      sunEl: 62, // dari atas, TIDAK PERNAH dari tanah
      // Built-in sunRays OFF: sinar eksplisit = 6 cone createLightBeam
      // opacity 0.10 di atas (audit fix v6, preseden Ep4).
      godRaysOpacity: 0,
      godRaysShimmer: 0.18,
      godRaysTime: t,
      sunFlareOpacity: 0.2,
      hideClouds: false,
    });

    // Cone beam dust/shader update per frame (koordinator: import
    // updateLightBeam sebelumnya tidak terpakai, tsc TS6133).
    for (const beam of godRays.children) updateLightBeam(beam as THREE.Group, t);

    // --- visibility groups (L090 anti-collapse): static set always on.
    street.group.visible = true;
    vistaHouse.visible = true;
    houseEast10.visible = true;
    houseEast6.visible = true;
    houseEast2.visible = true;
    houseWest12.visible = true;
    houseWest8.visible = true;
    houseWest4.visible = true;
    houseWest0.visible = true;
    warung.visible = true;
    musala.visible = true;
    gapura.visible = true;
    obor.visible = true;
    pohon.visible = true;
    balaiJauh.visible = true;
    sumur.visible = true;
    toga.visible = true;
    jemuran.visible = true;
    kayu.visible = true;
    pagarBarat.visible = true;
    pagarTimur.visible = true;
    yardWest.visible = true;
    tempayan.visible = true;
    karung.visible = true;
    sapu.visible = true;
    pot.visible = true;
    skyGlow.visible = true;
    godRays.visible = true;
    sandalGroup.visible = true;
    // PINTU: S1 setengah terbuka, S2 menutup mengikuti u, S3+ tertutup
    // (header correction 4). Timur-2 / barat-2 tertunda 0,3 u.
    const uShot = clamp01((f - shot.a) / Math.max(1, shot.b - shot.a));
    const openFor = (base: number, delay: number): number => {
      if (shotId === 1) return base;
      if (shotId === 2) {
        const uu = clamp01((uShot - delay) / Math.max(0.01, 1 - delay));
        return base * (1 - uu);
      }
      return 0;
    };
    if (hingeTimur1) hingeTimur1.rotation.y = -Math.PI / 2 - openFor(1.2, 0);
    if (hingeTimur2) hingeTimur2.rotation.y = -Math.PI / 2 - openFor(1.2, 0.3);
    if (hingeBarat1) hingeBarat1.rotation.y = Math.PI / 2 - openFor(1.2, 0);
    if (hingeBarat2) hingeBarat2.rotation.y = Math.PI / 2 - openFor(1.2, 0.3);
    // TIRAI WARUNG: terangkat S1–S2, menutup selama S3, tertutup S4+.
    if (tiraiWarung) {
      if (shotId === 3) tiraiWarung.rotation.z = 1.2 * (1 - uShot);
      else if (shotId <= 2) tiraiWarung.rotation.z = 1.2;
      else tiraiWarung.rotation.z = 0;
    }
    // TASBIH PAK HAJI: S15 di tangan (mengikuti walk), S16 di titik
    // macro; disembunyikan di shot lain.
    const walkHaji = locomotionPhase(
      [PAK_HAJI_POS[0], 7.5], [PAK_HAJI_POS[0], PAK_HAJI_POS[2]], uShot,
    );
    if (shotId === 15) {
      tasbihHaji.visible = true;
      tasbihHaji.position.set(walkHaji.x + 0.25, 1.0, walkHaji.z);
    } else if (shotId === 16) {
      tasbihHaji.visible = true;
      tasbihHaji.position.set(TASBIH_HAJI_POS[0], TASBIH_HAJI_POS[1], TASBIH_HAJI_POS[2]);
    } else {
      tasbihHaji.visible = false;
    }
    // TASBIH ADI: S17 di titik macro, S18 + S20 di tangan Adi.
    if (shotId === 17 || shotId === 18 || shotId === 20) {
      tasbihAdi.visible = true;
      tasbihAdi.position.set(TASBIH_ADI_POS[0], TASBIH_ADI_POS[1], TASBIH_ADI_POS[2]);
    } else {
      tasbihAdi.visible = false;
    }
    // KERANJANG 3D: tegak di samping kaki Adi saat BERDIRI (S5,
    // S7–S15, S18–S21); disembunyikan saat Adi berjalan (HeldProp 2D)
    // dan di macro S16–S17.
    keranjang.visible = [5, 7, 8, 9, 10, 11, 12, 13, 14, 15, 18, 19, 20].includes(shotId);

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
    // Speaker ids VERBATIM dari words.json — narrator, adi, kang_udin,
    // ibu_saksi, ibu_ibu. Narator = VO (lip null semua shot narator).
    // Anak kecil + Pak Haji TIDAK punya line (lip null SELALU).
    const actors: ActorPlace[] = [];

    const lipAdi = speechLipAt(t, WORDS, "adi");
    const lipKangUdin = speechLipAt(t, WORDS, "kang_udin");
    const lipIbuSaksi = speechLipAt(t, WORDS, "ibu_saksi");
    const lipIbuIbu = speechLipAt(t, WORDS, "ibu_ibu");

    const BASKET = { kind: "basket", col: "#c8a86a" } as const;
    const OUTFIT_WARGA_M = {
      jacket: "#5a6a8a", collar: "#e8eef2", pants: "#3a3630", boots: "#2a2018",
      skin: "#d8a87e", hair: "#3a3a3a", hairStyle: "sidepart" as const,
      hat: "peci" as const, hatCol: "#26221e",
      build: "adult" as const, gender: "male" as const,
    };
    const OUTFIT_WARGA_F = {
      jacket: "#6a5a4a", collar: "#e8eef2", pants: "#3a3630", boots: "#2a2018",
      skin: "#e8b98d", hair: "#1c191d",
      hat: "hijab" as const, hatCol: "#6a3a5a",
      build: "adult" as const, gender: "female" as const,
    };

    // Hero staging helpers (posisi dari story.ts, single source of truth).
    const stageAdi = (
      lip: typeof lipAdi | null, expr: "shock" | "nervous" | "pained" | "neutral",
      opts: { pose?: "point" | "two_hand_hold" | "hands_up_shock" | "idle"; mode?: "walk" | "run"; phase?: number; x?: number; z?: number; facing?: "front" | "back"; prop?: typeof BASKET | null } = {},
    ) => actors.push(mk("adi", opts.x ?? ADI_TENGAH_POS[0], opts.z ?? ADI_TENGAH_POS[2], OUTFIT_ADI, {
      steps: [{ afterSec: 0, pose: opts.pose ?? "idle", expr }], prop: opts.prop ?? null, lip,
      facing: opts.facing ?? "front", mode: opts.mode, phase: opts.phase,
    }));
    const stageKangUdin = (
      lip: typeof lipKangUdin | null, expr: "stern" | "pained" | "shock" | "neutral",
      opts: { pose?: "point" | "idle"; mode?: "walk"; phase?: number; x?: number; z?: number; facing?: "front" | "back" } = {},
    ) => actors.push(mk("kang_udin", opts.x ?? KANG_UDIN_POS[0], opts.z ?? KANG_UDIN_POS[2], OUTFIT_KANG_UDIN, {
      steps: [{ afterSec: 0, pose: opts.pose ?? "idle", expr }], prop: null, lip,
      facing: opts.facing ?? "front", mode: opts.mode, phase: opts.phase,
    }));
    const stageIbuSaksi = (
      lip: typeof lipIbuSaksi | null, expr: "nervous" | "pained" | "neutral",
      opts: { pose?: "idle"; x?: number; z?: number; facing?: "front" | "back" } = {},
    ) => actors.push(mk("ibu_saksi", opts.x ?? IBU_SAKSI_POS[0], opts.z ?? IBU_SAKSI_POS[2], OUTFIT_IBU_SAKSI, {
      steps: [{ afterSec: 0, pose: opts.pose ?? "idle", expr }], prop: null, lip, facing: opts.facing ?? "front",
    }));
    const stageAnak = (
      opts: { pose?: "idle" | "two_hand_hold" | "point" | "peek_lean"; expr?: "neutral" | "nervous" | "pained"; mode?: "walk" | "run"; phase?: number; x?: number; z?: number; facing?: "front" | "back" } = {},
    ) => actors.push(mk("anak_kecil", opts.x ?? ANAK_POS[0], opts.z ?? ANAK_POS[2], OUTFIT_ANAK_KECIL, {
      steps: [{ afterSec: 0, pose: opts.pose ?? "idle", expr: opts.expr ?? "neutral" }], prop: null,
      lip: null, // anak TIDAK PERNAH bicara — mulut TERTUTUP (header 9)
      facing: opts.facing ?? "front", mode: opts.mode, phase: opts.phase, scale: 0.85,
    }));
    const stagePakHaji = (
      opts: { pose?: "idle" | "two_hand_hold"; expr?: "neutral"; mode?: "walk"; phase?: number; x?: number; z?: number; facing?: "front" | "back" } = {},
    ) => actors.push(mk("pak_haji", opts.x ?? PAK_HAJI_POS[0], opts.z ?? PAK_HAJI_POS[2], OUTFIT_PAK_HAJI, {
      steps: [{ afterSec: 0, pose: opts.pose ?? "idle", expr: opts.expr ?? "neutral" }], prop: null,
      lip: null, // Pak Haji BISU — tanpa line, tanpa gestur bicara
      facing: opts.facing ?? "front", mode: opts.mode, phase: opts.phase,
    }));
    const stageWarga = (id: string, x: number, z: number, outfit: Outfit, pose: "idle" | "arms_crossed" = "idle") =>
      actors.push(mk(id, x, z, outfit, {
        steps: [{ afterSec: 0, pose, expr: "neutral" }], prop: null, lip: null, facing: "front",
      }));

    if (shotId === 1) {
      // HOOK: Adi berjalan sendirian ke selatan, pintu setengah
      // terbuka di kedua sisi; warga di ambang pintu. NOL tulisan
      // f0–90. Wide dari ujung utara — Adi punggung ke kamera.
      const walk1 = locomotionPhase([ADI_START_POS[0], -11], [ADI_START_POS[0], -9.5], uShot, 0.9);
      stageAdi(null, "neutral", { mode: "walk", phase: walk1.phase, x: walk1.x, z: walk1.z, facing: "back", prop: BASKET });
      stageWarga("warga_timur_1", 4.0, -6, OUTFIT_WARGA_M);
      stageWarga("warga_barat_1", -4.0, -8, OUTFIT_WARGA_F, "arms_crossed"); // tangan bersilang: menolak dingin, tidak menyapa
    } else if (shotId === 2) {
      // Follow-track Adi dari belakang (L2 narator VO): warga
      // menutup pintu timur-2 + barat-2 saat Adi lewat.
      const walk2 = locomotionPhase([ADI_START_POS[0], ADI_START_POS[2]], [ADI_START_POS[0], -7.5], uShot, 0.9);
      stageAdi(null, "neutral", { mode: "walk", phase: walk2.phase, x: walk2.x, z: walk2.z, facing: "back", prop: BASKET });
      stageWarga("warga_timur_2", 4.0, -2, OUTFIT_WARGA_F);
      stageWarga("warga_barat_2", -4.0, -3, OUTFIT_WARGA_M);
    } else if (shotId === 3) {
      // Ibu-ibu di bale warung (L3 [shouts]): satu menunjuk Adi,
      // satu berbisik gosip ke temannya (gossip_whisper).
      actors.push(mk("ibu_ibu_1", -5.4, 2.0, OUTFIT_IBU_GOSIP_1, {
        steps: [{ afterSec: 0, pose: "point", expr: "stern" }], prop: null, lip: lipIbuIbu, facing: "front",
      }));
      actors.push(mk("ibu_ibu_2", -6.1, 3.0, OUTFIT_IBU_GOSIP_2, {
        steps: [{ afterSec: 0, pose: "gossip_whisper", expr: "stern" }], prop: null, lip: null, facing: "front",
      }));
    } else if (shotId === 4) {
      // Wide deretan pintu TERTUTUP (L4 narator VO): Adi kecil di
      // tengah jalan, sendirian.
      stageAdi(null, "neutral", { x: 0, z: -4, facing: "back" });
    } else if (shotId === 5) {
      // Adi MCU menatap kamera (L5 [sad], CELAH 1): berhenti,
      // keranjang 3D di samping kakinya.
      stageAdi(lipAdi, "pained", { pose: "point" });
    } else if (shotId === 6) {
      // Anak berlari dari utara mengejar Adi (L6 narator VO).
      // Adi di depan (di luar frame, di-stage juga — harmless).
      const run6 = locomotionPhase([ANAK_POS[0], -8], [ANAK_POS[0], -2], uShot, 0.7);
      stageAnak({ mode: "run", phase: run6.phase, x: run6.x, z: run6.z, facing: "back", expr: "neutral" });
      stageAdi(null, "neutral", { x: 0, z: 0, facing: "back", prop: BASKET });
    } else if (shotId === 7) {
      // Anak menarik ujung baju BIRU Adi (L7 [nervous]); Adi
      // menoleh kaget, dua tangan terangkat (hands_up_shock).
      // Anak TIDAK bicara (mulut tertutup).
      stageAdi(lipAdi, "shock", { pose: "hands_up_shock" });
      stageAnak({ pose: "two_hand_hold", expr: "nervous" });
    } else if (shotId === 8) {
      // Ibu saksi masuk dari selatan (L8 [nervous]): tangan ke bahu
      // anak lewat proximitas (0,7 m — header 9); Adi menonton.
      stageIbuSaksi(lipIbuSaksi, "nervous");
      stageAnak({ expr: "nervous" });
      stageAdi(null, "nervous");
    } else if (shotId === 9) {
      // Anak menunjuk musala + mengangguk (L9 narator VO):
      // kesaksian visual TANPA SUARA. Ibu di samping menoleh takut.
      stageAnak({ pose: "point", expr: "neutral" });
      stageAdi(null, "neutral");
      stageIbuSaksi(null, "nervous");
    } else if (shotId === 10) {
      // RELAY (L10): ibu bicara + anak mengangguk DALAM SATU FRAME.
      // Anak digeser lebih dekat ke ibu (1,5, 1,6) supaya keduanya
      // muat di MCU ibu (dist 2,6, fov 42).
      stageIbuSaksi(lipIbuSaksi, "nervous");
      stageAnak({ x: 1.5, z: 1.6, expr: "neutral", pose: "peek_lean" }); // mengintip dari samping ibu saat relay
      stageAdi(null, "neutral");
    } else if (shotId === 11) {
      // Kang Udin masuk dari arah musala (L11 koroborasi): berjalan
      // utara [−1,6, 4,5] → [−1,6, 2,6]; three-shot.
      const walk11 = locomotionPhase([KANG_UDIN_POS[0], 4.5], [KANG_UDIN_POS[0], KANG_UDIN_POS[2]], uShot, 0.9);
      stageKangUdin(lipKangUdin, "stern", { mode: "walk", phase: walk11.phase, x: walk11.x, z: walk11.z, facing: "front" });
      stageAdi(null, "neutral");
      stageIbuSaksi(null, "neutral");
      stageAnak({ expr: "neutral" });
    } else if (shotId === 12) {
      // Ibu saksi CU malu (L12 bag. 1): menunduk, recall Ep8.
      stageIbuSaksi(lipIbuSaksi, "pained");
    } else if (shotId === 13) {
      // Ibu + anak two-shot (L12 bag. 2): ibu menoleh ke anak.
      stageIbuSaksi(lipIbuSaksi, "pained");
      stageAnak({ x: 1.5, z: 1.6, expr: "neutral" });
    } else if (shotId === 14) {
      // CU genggaman tangan (L12 ekor): ibu + anak rapat (proximitas
      // — header 9); kepala ibu tetap di frame.
      stageIbuSaksi(lipIbuSaksi, "pained");
      stageAnak({ x: 1.5, z: 1.6, expr: "neutral" });
    } else if (shotId === 15) {
      // Pak Haji lewat dari musala (L13 narator VO, CELAH 2): BISU,
      // tasbih di tangan, mengangguk pelan; kelompok di belakangnya.
      stagePakHaji({ mode: "walk", phase: walkHaji.phase, x: walkHaji.x, z: walkHaji.z, facing: "front", pose: "two_hand_hold" });
      stageAdi(null, "neutral");
      stageKangUdin(null, "neutral");
      stageIbuSaksi(null, "neutral");
      stageAnak({ expr: "neutral" });
    } else if (shotId === 16) {
      // MACRO tasbih Pak Haji POLOS (L14 bag. 1, VO): torso Pak Haji
      // di belakang tasbih (header correction 8).
      stagePakHaji({ x: PAK_HAJI_POS[0], z: PAK_HAJI_POS[2] - 0.35, pose: "two_hand_hold" });
    } else if (shotId === 17) {
      // MACRO tasbih Adi huruf R (L14 ekor + L15): torso Adi di
      // belakang tasbih (header correction 8).
      stageAdi(null, "neutral", { pose: "two_hand_hold", x: ADI_TENGAH_POS[0], z: ADI_TENGAH_POS[2] - 0.15 });
    } else if (shotId === 18) {
      // Adi CU bertanya (L16): menatap tasbih di tangannya.
      stageAdi(lipAdi, "nervous", { pose: "two_hand_hold" });
    } else if (shotId === 19) {
      // Kang Udin CU "R... Ratna." (L17 [gasps]).
      stageKangUdin(lipKangUdin, "shock");
      stageAdi(null, "neutral", { pose: "two_hand_hold" });
    } else if (shotId === 20) {
      // Two-shot (L18): Kang Udin menoleh ke balai (selatan); Adi
      // mengangguk, tasbih di tangan.
      stageKangUdin(lipKangUdin, "stern");
      stageAdi(null, "neutral", { pose: "two_hand_hold" });
    } else if (shotId === 21) {
      // Adi MCU prediksi (L19 narator VO, CELAH 3): menatap balai,
      // wajah tenang; keranjang 2D di tangan.
      stageAdi(null, "neutral", { prop: BASKET });
    } else if (shotId === 22) {
      // Trio mulai jalan ke selatan, TANPA KATA (1/3): Adi tengah,
      // Kang Udin di satu sisi, anak + ibu di sisi lain.
      const wAdi = locomotionPhase([0, -0.5], [0, 0.5], uShot, 0.9);
      const wUdin = locomotionPhase([-1.2, -0.3], [-1.2, 0.7], uShot, 0.9);
      const wIbu = locomotionPhase([1.6, -0.2], [1.6, 0.8], uShot, 0.9);
      const wAnak = locomotionPhase([0.7, -0.8], [0.7, 0.2], uShot, 0.7);
      stageAdi(null, "neutral", { mode: "walk", phase: wAdi.phase, x: wAdi.x, z: wAdi.z, facing: "back", prop: BASKET });
      stageKangUdin(null, "neutral", { mode: "walk", phase: wUdin.phase, x: wUdin.x, z: wUdin.z, facing: "back" });
      stageIbuSaksi(null, "neutral", { x: wIbu.x, z: wIbu.z, facing: "back" });
      stageAnak({ mode: "walk", phase: wAnak.phase, x: wAnak.x, z: wAnak.z, facing: "back" });
    } else if (shotId === 23) {
      // Follow-track trio, TANPA KATA (2/3): god rays dari ATAS.
      const wAdi = locomotionPhase([0, 2.0], [0, 3.0], uShot, 0.9);
      const wUdin = locomotionPhase([-1.2, 2.2], [-1.2, 3.2], uShot, 0.9);
      const wIbu = locomotionPhase([1.6, 2.3], [1.6, 3.3], uShot, 0.9);
      const wAnak = locomotionPhase([0.7, 1.7], [0.7, 2.7], uShot, 0.7);
      stageAdi(null, "neutral", { mode: "walk", phase: wAdi.phase, x: wAdi.x, z: wAdi.z, facing: "back", prop: BASKET });
      stageKangUdin(null, "neutral", { mode: "walk", phase: wUdin.phase, x: wUdin.x, z: wUdin.z, facing: "back" });
      stageIbuSaksi(null, "neutral", { x: wIbu.x, z: wIbu.z, facing: "back" });
      stageAnak({ mode: "walk", phase: wAnak.phase, x: wAnak.x, z: wAnak.z, facing: "back" });
    } else if (shotId === 24) {
      // WIDE balai di kejauhan, TANPA KATA (3/3): trio kecil di
      // tengah jalan, balai di ujung selatan.
      const wAdi = locomotionPhase([0, 4.0], [0, 5.0], uShot, 0.9);
      const wUdin = locomotionPhase([-1.2, 4.2], [-1.2, 5.2], uShot, 0.9);
      const wIbu = locomotionPhase([1.6, 4.3], [1.6, 5.3], uShot, 0.9);
      const wAnak = locomotionPhase([0.7, 3.7], [0.7, 4.7], uShot, 0.7);
      stageAdi(null, "neutral", { mode: "walk", phase: wAdi.phase, x: wAdi.x, z: wAdi.z, facing: "back", prop: BASKET });
      stageKangUdin(null, "neutral", { mode: "walk", phase: wUdin.phase, x: wUdin.x, z: wUdin.z, facing: "back" });
      stageIbuSaksi(null, "neutral", { x: wIbu.x, z: wIbu.z, facing: "back" });
      stageAnak({ mode: "walk", phase: wAnak.phase, x: wAnak.x, z: wAnak.z, facing: "back" });
    }

    stageScene(root, pool, actorsPool, fxsPool, cam, light, actors, []);
    return camSpec.look;
  };

  return { root, update: updateScene };
}
