// world.ts — Adi Dituduh Maling (EPISODE 1 season C "Anak yang Difitnah",
// Fase 1 build, 2026-12-11). SATU set: musala siang + serambi + halaman.
//
// LAYOUT (dunia BARU total — aturan user 2026-12-05; seed 121106, bukan
// seed episode mana pun; musala lot KANAN/timur x +5,2, kebalikan
// penutup Rajab yang musalanya KIRI):
//   Paviliun musala x 1,7..8,7, z -20,5..-14,0, pusat [5,2, 0, -17,5]
//   (= MUSALA_POS story.ts). Serambi/teras di depan (z -14,0..-11,0),
//   halaman z -11,0..-3,0. Semua posisi aktor/prop dibaca dari story.ts
//   (single source of truth) KECUALI koreksi terukur di bawah.
//
// KOREKSI vs story.ts (diukur dari sightline kamera story.ts, bukan
// estimasi — Fase 2 WAJIB verifikasi ulang saat SitePlan di-roll):
//   1. DINDING SELATAN (z -14,0) BUKAN dinding penuh: bukaan lebar
//      x 2,9..7,5, y 0..2,0 (pintu serambi) + pita jendela kisi
//      x 4,5..5,9, y 2,0..2,4 (pusat [5,2, 2,2, -14,0] = JENDELA_POS
//      persis) + ambang y 2,4..3,1. Bukti: ray S21 (kamera [6,08, 2,27,
//      -13,6] -> kepala Kang Udin [5,8, 2,35, -16,0]) melintasi z -14
//      di (x 6,03, y 2,28) — LEWAT di samping pita jendela (berakhir
//      x 5,9) dan DI BAWAH ambang (y 2,4). Dinding penuh di sini =
//      Kang Udin tertutup di S21. Ray S3 ke kotak melintasi z -14 di
//      (x 4,22, y 1,09) — di dalam bukaan. Ray S20 melintasi di
//      (x 4,77, y 1,69) — di dalam bukaan.
//   2. SISI BARAT TERBUKA (tiang kayu + pagar bambu rendah y 0..0,45
//      saja, bukan dinding): kamera S1/S4/S11/S19/S29 di x 0,1..1,5
//      menghadap timur-laut; dinding barat akan memotong sightline ke
//      serambi. Tiang di x 1,7, z -14,2/-17,2/-20,3.
//   3. KOTAK AMAL di atas lemari kecil (y alas 0,78, pusat kotak 0,9 =
//      KOTAK_AMAL_POS) menempel dinding dalam dekat pintu, BUKAN
//      melayang: kotak y 0,9 butuh penopang.
//   4. TANGGA = tangga lipat A-frame di [5,8, -16,0] (bukan tangga
//      sandar ke dinding timur — dinding timur di x 8,7, terlalu jauh
//      dari KANG_UDIN_POS x 5,8); lampu gantung tepat di atasnya
//      [5,8, 2,6, -16,0] = LAMPU_POS.
//   5. SANDAL ADI di tepi serambi [1,7, 0, -12,2] (di samping Adi
//      [2,2, -12,5], menghadap halaman — dilepas sebelum masuk).
//
// ZERO SHAKE (user 2026-12-10 23:07 WIB): KICKS=[] di story.ts; di sini
// kx=ky=0 — kamera locked. (Core handheldSway() return 0 sejak root fix
// 2026-12-11 commit 61e8c35 — tidak ada drift/sway di helper kamera.)
// LIGHT (user 2026-12-09 22:46 WIB): SIANG — god rays HANYA dari ATAS
// lewat jendela (pita kisi selatan + jendela tinggi timur), TIDAK PERNAH
// dari tanah. Matahari tinggi (sunEl 55) + 6 createLightBeam cone dari
// celah nyata ke lantai (set A serambi, set B aula, set C atas pintu).
// Built-in sunRays DIMATIKAN (disableGodRays) — cone 6 m core akan
// motong atap aula di target interior. Malam sodium_vapor_night TIDAK dipakai.
// TEKSTUR: semua objek terlihat bertekstur (props.ts); tidak ada
// low-poly flat. Baju Adi BIRU (#1c5fa8) — kontinuitas Ep4.
// KARAKTER tidak pernah terhalang: tidak ada tiang/papan di antara
// kamera story.ts dan subjek (lihat koreksi 1–2; pagar bambu barat
// rendah 0,45 m, sightline terendah ke subjek ~y 0,9 di z -14).
// TRANSISI: 1 set — semua dissolve (Rule B, di story.ts SHOTS).
//
// SitePlan: BELUM di-roll (Fase 2, plan_site.mjs) — dunia ini dibangun
// mandiri tanpa site.ts supaya Fase 1 jalan; Fase 2 me-roll SitePlan
// BARU dan MEMVERIFIKASI ULANG semua posisi (story.ts: angka Fase 1
// BUKAN hasil ukur dunia baru). Jangan copy dunia ini ke episode lain
// (Ep7 reuse geometri musala saja, bukan script/shot/blocking).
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
  MUSALA_POS,
  SERAMBI_POS,
  BU_RATNA_POS,
  ADI_POS,
  KERUPUK_POS,
  KOTAK_AMAL_POS,
  PAK_RT_POS,
  KANG_UDIN_POS,
  LAMPU_POS,
  TASBIH_POS,
  PENGAJIAN_POS,
  JENDELA_POS,
  HALAMAN_POS,
} from "./story";
import { SITE_PLAN } from "./site";
import {
  createTasbihCoklat,
  createKotakAmal,
  createKerupukScatter,
  createKeranjangKerupuk,
  createSajadah,
  createTanggaKayu,
  createLampuGantung,
  createRakSandal,
  createRehal,
  createPapanPengumuman,
  createKetapang,
  woodMat,
} from "./props";

// ---------------------------------------------------------------- assets ---

let loadPromise: Promise<{ assets: LoadedAssets }> | null = null;
let loadedPack: { assets: LoadedAssets } | null = null;

export function waitAdiDituduhMalingAssets(): Promise<{ assets: LoadedAssets }> {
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
        // Mint rubber flip-flops — direct path (NOT CC0_MODELS: registry
        // auto-generated untuk Poly Haven + AmbientCG saja; CC0
        // terverifikasi, lihat public/pbr/LICENSES.md + LAPORAN sandal
        // §5). Keputusan FINAL user 2026-12-10 13:56 WIB: jepit karet
        // BIRU Mint; JANGAN silver slide / 3DAssets Flip Flop Pair.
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

// SATU mood siang terang (pagi -> siang, ditandai cahaya, bukan timeJump).
const SIANG = { timeOfDay: "morning" as const, weather: "clear" as const, tone: "warm" as const, hasWarmSource: true };

// --------------------------------------------------------------- outfits ---
// Gender declared on every speaking hero (qa_cast_gender).
// Adi BIRU (#1c5fa8) — kontinuitas, fakta visual lawan saksi palsu Ep5+.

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
const OUTFIT_KANG_UDIN = {
  jacket: "#5a6b4a", collar: "#ede3ce", pants: "#3a3230", boots: "#2a2018",
  skin: "#d8a87e", hair: "#3a3a3a", hairStyle: "short" as const,
  hat: "peci" as const, hatCol: "#3a2a1a",
  build: "adult" as const, gender: "male" as const,
};

// ------------------------------------------------------------ held props ---
// 2D-welded ONLY (V3.3_HANDHELD_2D_ONLY). Keranjang di tangan Adi,
// obeng di tangan Kang Udin, tasbih di genggaman Adi (S25–S26) —
// semuanya gambar 2D menempel di pergelangan, bukan 3D.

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

const OBENG_HP_PROP = {
  kind: "custom" as const,
  draw(p: Pen, hx: number, hy: number, u: number) {
    // Obeng: gagang merah + batang logam (Kang Udin perbaiki lampu).
    p.poly(rrect(hx - 4 * u, hy - 6 * u, hx + 4 * u, hy + 10 * u, 2 * u), "#a83226", 1.5 * u);
    p.poly(rrect(hx - 1.5 * u, hy - 22 * u, hx + 1.5 * u, hy - 6 * u, 1 * u), "#c8c8c8", 1 * u);
    p.poly([[hx - 1.5 * u, hy - 22 * u], [hx + 1.5 * u, hy - 22 * u], [hx, hy - 26 * u]], "#8a8a8a", 0);
  },
};

const TASBIH_HP_PROP = {
  kind: "custom" as const,
  draw(p: Pen, hx: number, hy: number, u: number) {
    // Genggaman tasbih coklat: loop butiran kayu + rumbai kecil.
    p.ell(hx, hy - 2 * u, 8 * u, 10 * u, "#5d3a1e", 1.5 * u);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      p.dot(hx + Math.cos(a) * 8 * u, hy - 2 * u + Math.sin(a) * 10 * u, 2.2 * u);
    }
    p.stroke([[hx, hy + 8 * u], [hx + 2 * u, hy + 16 * u]], 2 * u, "#8a6d3a");
  },
};

// ------------------------------------------- textured material helpers ---

function plasterMat(key: string, col: string): THREE.MeshStandardMaterial {
  const tex = ctex(`adi_plaster_${key}`, 128, 128, (g, r) => {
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
  const triplet = canvasToPBRMaps(`adi_plaster_${key}`, tex);
  return makePBRMat({ key: `adi_plasterm_${key}`, color: col, triplet, roughness: 0.9 });
}

function tileMat(key: string, c1: string, c2: string): THREE.MeshStandardMaterial {
  const tex = ctex(`adi_tile_${key}`, 256, 256, (g, r) => {
    for (let y = 0; y < 4; y++) {
      for (let x = 0; x < 4; x++) {
        g.fillStyle = (x + y) % 2 === 0 ? c1 : c2;
        g.fillRect(x * 64, y * 64, 64, 64);
      }
    }
    g.strokeStyle = "rgba(60,50,40,0.6)";
    g.lineWidth = 3;
    for (let i = 0; i <= 4; i++) {
      g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, 256); g.stroke();
      g.beginPath(); g.moveTo(0, i * 64); g.lineTo(256, i * 64); g.stroke();
    }
    for (let i = 0; i < 500; i++) {
      g.globalAlpha = 0.06 + r() * 0.16;
      g.fillStyle = r() < 0.5 ? "#3a2f22" : "#ffffff";
      g.fillRect(r() * 256, r() * 256, 1 + r() * 2, 1 + r() * 2);
    }
    g.globalAlpha = 1;
  });
  const triplet = canvasToPBRMaps(`adi_tile_${key}`, tex);
  return makePBRMat({ key: `adi_tilem_${key}`, color: c1, triplet, roughness: 0.85 });
}

function earthMat(key: string): THREE.MeshStandardMaterial {
  const tex = ctex(`adi_earth_${key}`, 256, 256, (g, r) => {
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
  const triplet = canvasToPBRMaps(`adi_earth_${key}`, tex);
  return makePBRMat({ key: `adi_earthm_${key}`, color: "#8a6a48", triplet, roughness: 0.95 });
}

function roofTileMat(key: string): THREE.MeshStandardMaterial {
  const tex = ctex(`adi_roof_${key}`, 256, 256, (g, r) => {
    g.fillStyle = "#a85c40";
    g.fillRect(0, 0, 256, 256);
    for (let row = 0; row < 8; row++) {
      for (let col = -1; col < 5; col++) {
        const x = col * 64 + (row % 2 === 0 ? 0 : 32);
        const y = row * 32;
        g.fillStyle = row % 2 === 0 ? "#b06a48" : "#96603c";
        g.beginPath();
        g.arc(x + 32, y + 32, 30, 0, Math.PI);
        g.fill();
        g.strokeStyle = "rgba(60,30,15,0.5)";
        g.lineWidth = 2;
        g.stroke();
      }
    }
    for (let i = 0; i < 300; i++) {
      g.globalAlpha = 0.08 + r() * 0.18;
      g.fillStyle = r() < 0.5 ? "#5d3a22" : "#d8a078";
      g.fillRect(r() * 256, r() * 256, 1 + r() * 2, 1 + r() * 2);
    }
    g.globalAlpha = 1;
  });
  const triplet = canvasToPBRMaps(`adi_roof_${key}`, tex);
  return makePBRMat({ key: `adi_roofm_${key}`, color: "#a85c40", triplet, roughness: 0.85 });
}

function box(w: number, h: number, d: number, mat: THREE.Material): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.castShadow = true;
  return m;
}

// =============================================================== world ===

export function createAdiDituduhMalingWorld(): StoryWorld {
  const log = (...args: unknown[]) => console.log("[world adi]", ...args);
  const root = new THREE.Group();
  root.name = "adi_dituduh_maling";

  const pool = new Pool();
  const actorsPool: Actor[] = [];
  const fxsPool: Fx[] = [];
  const assets: LoadedAssets = loadedPack?.assets ?? { hdris: {}, pbr: {}, glbs: {} };

  // ------------------------------------------------------------ hero props ---
  defineHeroProp("musala", { kind: "building", shape: "musala", colorHex: "#e7dbcc", heightM: 5.2, widthM: 7.0 });
  defineHeroProp("serambi", { kind: "building", shape: "terrace", colorHex: "#b0704a", heightM: 0.3, widthM: 7.0 });
  defineHeroProp("kotak_amal", { kind: "prop", shape: "open wooden charity box, empty", colorHex: "#7a5a3a", heightM: 0.2, widthM: 0.34 });
  defineHeroProp("tasbih_coklat", { kind: "prop", shape: "brown wooden prayer beads, 33 beads", colorHex: "#5d3a1e", heightM: 0.02, widthM: 0.11 });
  defineHeroProp("kerupuk_berserakan", { kind: "prop", shape: "scattered textured crackers", colorHex: "#f2e3c0", heightM: 0.03, widthM: 0.9 });
  defineHeroProp("keranjang_kerupuk", { kind: "prop", shape: "tipped woven rattan basket", colorHex: "#c8a86a", heightM: 0.26, widthM: 0.38 });
  defineHeroProp("sajadah", { kind: "prop", shape: "prayer mat with mihrab arch", colorHex: "#2e5a4a", heightM: 0.02, widthM: 0.62 });
  defineHeroProp("tangga_kayu", { kind: "prop", shape: "wooden A-frame step ladder", colorHex: "#8a6a42", heightM: 1.8, widthM: 0.5 });
  defineHeroProp("lampu_musala", { kind: "prop", shape: "hanging brass lamp, off in daylight", colorHex: "#8a6d2a", heightM: 0.7, widthM: 0.32 });
  defineHeroProp("rak_sandal", { kind: "prop", shape: "wooden sandal rack, 2 tiers", colorHex: "#7a5a3a", heightM: 0.62, widthM: 0.9 });
  defineHeroProp("sandal_adi_biru", { kind: "sandal", shape: "blue Mint rubber flip-flops, child 0.15 m", colorHex: "#1c5fa8", heightM: 0.03, widthM: 0.15 });
  defineHeroProp("rehal_mushaf", { kind: "prop", shape: "Quran stand with green mushaf", colorHex: "#1e5a3a", heightM: 0.42, widthM: 0.26 });
  defineHeroProp("papan_pengumuman", { kind: "prop", shape: "wooden notice board", colorHex: "#7a5a3a", heightM: 1.75, widthM: 1.0 });
  defineHeroProp("jendela_atas", { kind: "prop", shape: "louvered clerestory window", colorHex: "#8a6a42", heightM: 0.4, widthM: 1.4 });
  defineHeroProp("mihrab", { kind: "prop", shape: "prayer niche", colorHex: "#e7dbcc", heightM: 2.2, widthM: 1.2 });
  defineHeroProp("ketapang", { kind: "plant", shape: "tiered ketapang tree", colorHex: "#3f7d33", heightM: 4.2, widthM: 2.7 });
  defineHeroProp("pagar_bambu", { kind: "prop", shape: "low bamboo fence", colorHex: "#c8a86a", heightM: 0.9, widthM: 14.0 });
  defineHeroProp("menara_musala", { kind: "building", shape: "minaret", colorHex: "#e7dbcc", heightM: 5.6, widthM: 0.8 });

  const sky = createSkyRig(root, { shadowRange: 28, withClouds: true });
  sky.sky.name = "light_cool_cahaya_bulan"; // rolled light pair (cool) — penutup precedent: sky rig carries the cool name; siang sun itself is the high sun above, never from the ground

  const wStreet = new THREE.Group();
  wStreet.name = "musala_siang";
  root.add(wStreet);

  // Far field: never bare fog (L122) — kampung silhouettes.
  wStreet.add(createHorizonEnvironment({
    key: "adi_hor",
    biome: "forest_valley",
    assets,
    center: [0, 0, -12],
    baseY: -0.18,
    outerRadius: 200,
    setting: "kampung musala siang",
    farField: { theme: "kampung", landmarks: ["kelapa", "beringin"] },
  }));

  // ------------------------------------------------------- musala pavilion ---
  // Bespoke open pavilion (bukan house_grammar tertutup — aksi terjadi
  // DI serambi + aula; kamera di halaman barat-daya harus melihat masuk).
  // Footprint x 1,7..8,7, z -20,5..-14,0; pusat [5,2, 0, -17,5].
  const musala = new THREE.Group();
  musala.name = "musala";
  const wallMat = plasterMat("dinding", "#e7dbcc");
  const wallMatGreen = plasterMat("dinding_hijau", "#dfe8d8");
  const trimMat = woodMat("trim", "#4c6345", "#2e4030", 0.8);

  // --- floors: aula (ubin krem-hijau) + serambi (terakota) + 2 anak tangga
  const floorAula = box(7.0, 0.1, 6.5, tileMat("aula", "#e8e0cc", "#4a7a5a"));
  floorAula.position.set(5.2, 0.05, -17.25);
  floorAula.receiveShadow = true;
  musala.add(floorAula);
  const floorSerambi = box(7.0, 0.12, 3.0, tileMat("serambi", "#b0704a", "#e8dcc0"));
  floorSerambi.position.set(4.5, 0.06, -12.5);
  floorSerambi.receiveShadow = true;
  musala.add(floorSerambi);
  // NOTE: SERAMBI_POS [4,0, -13,0] + BU_RATNA [3,6, -13,5] + ADI
  // [2,2, -12,5] semuanya di atas lantai serambi x 1,0..8,0,
  // z -14,0..-11,0. Lantai serambi y atas 0,12 — aktor berdiri di y 0
  // (card digambar dari groundY 0; selisih 0,12 m di bawah kaki adalah
  // toleransi blob shadow, bukan cacat framing).
  for (let i = 0; i < 2; i++) {
    const step = box(7.0, 0.06, 0.5, tileMat(`anak_tangga_${i}`, "#b0704a", "#e8dcc0"));
    step.position.set(4.5, 0.03 + i * 0.06, -10.75 - i * 0.25);
    step.receiveShadow = true;
    musala.add(step);
  }

  // --- north wall (z -20,5) + mihrab niche
  const wallN = box(7.0, 3.1, 0.15, wallMat);
  wallN.position.set(5.2, 1.55, -20.5);
  musala.add(wallN);
  const mihrab = new THREE.Group();
  mihrab.name = "mihrab";
  const mihrabPanel = box(1.2, 2.2, 0.08, wallMatGreen);
  mihrabPanel.position.set(5.2, 1.1, -20.4);
  mihrab.add(mihrabPanel);
  const mihrabArch = new THREE.Mesh(
    new THREE.TorusGeometry(0.42, 0.05, 8, 20, Math.PI),
    trimMat,
  );
  mihrabArch.position.set(5.2, 1.9, -20.35);
  mihrabArch.castShadow = true;
  mihrab.add(mihrabArch);
  const mihrabShelf = box(0.9, 0.05, 0.18, woodMat("mihrab_rak", "#7a5a3a", "#4a3018", 0.8));
  mihrabShelf.position.set(5.2, 0.85, -20.32);
  mihrab.add(mihrabShelf);
  musala.add(mihrab);

  // --- east wall (x 8,7) with 2 high louver windows (y 2,1..2,8)
  const wallE1 = box(0.15, 2.1, 6.5, wallMat);
  wallE1.position.set(8.7, 1.05, -17.25);
  musala.add(wallE1);
  const wallE2 = box(0.15, 0.3, 6.5, wallMat);
  wallE2.position.set(8.7, 2.95, -17.25);
  musala.add(wallE2);
  for (const z of [-16.2, -18.6]) {
    // Window band: frame + 4 louver slats with gaps (light enters).
    const frame = box(0.06, 0.7, 1.3, trimMat);
    frame.position.set(8.7, 2.45, z);
    musala.add(frame);
    for (let i = 0; i < 4; i++) {
      const slat = box(0.04, 0.05, 1.2, woodMat(`kisi_timur_${z}_${i}`, "#8a6a42", "#5d4126", 0.8));
      slat.position.set(8.68, 2.2 + i * 0.17, z);
      slat.rotation.z = 0.5;
      musala.add(slat);
    }
  }

  // --- west side OPEN: 3 wooden posts + low bamboo railing (y 0..0,45)
  for (const z of [-14.2, -17.2, -20.3]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 3.1, 8), woodMat(`tiang_barat_${z}`, "#7a5a3a", "#4a3018", 0.8));
    post.position.set(1.7, 1.55, z);
    post.castShadow = true;
    musala.add(post);
  }
  for (const z of [-15.7, -18.75]) {
    const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 3.0, 6), woodMat(`pagar_barat_${z}`, "#c8a86a", "#8a6a42", 0.85));
    rail.rotation.x = Math.PI / 2;
    rail.position.set(1.7, 0.32, z);
    rail.castShadow = true;
    musala.add(rail);
  }

  // --- south face (z -14,0): solid flanks + wide doorway + clerestory
  // band (koreksi 1 — lihat header). Bukaan x 2,9..7,5, y 0..2,0.
  const flankW = box(1.2, 3.1, 0.15, wallMat);
  flankW.position.set(2.3, 1.55, -14.0);
  musala.add(flankW);
  const flankE = box(1.2, 3.1, 0.15, wallMat);
  flankE.position.set(8.1, 1.55, -14.0);
  musala.add(flankE);
  const lintel = box(4.6, 0.7, 0.15, wallMat);
  lintel.position.set(5.2, 2.75, -14.0);
  musala.add(lintel);
  // Clerestory window band x 4,5..5,9, y 2,0..2,4 (pusat JENDELA_POS).
  const jendela = new THREE.Group();
  jendela.name = "jendela_atas";
  const jFrame = box(1.4, 0.4, 0.08, trimMat);
  jFrame.position.set(JENDELA_POS[0], JENDELA_POS[1], JENDELA_POS[2]);
  jendela.add(jFrame);
  for (let i = 0; i < 3; i++) {
    const slat = box(1.3, 0.05, 0.04, woodMat(`kisi_selatan_${i}`, "#8a6a42", "#5d4126", 0.8));
    slat.position.set(JENDELA_POS[0], 2.08 + i * 0.12, JENDELA_POS[2]);
    slat.rotation.x = 0.5;
    jendela.add(slat);
  }
  musala.add(jendela);
  // Door leaves: swung open against the flanks (pintu terbuka — S30).
  for (const s of [-1, 1]) {
    const leaf = box(0.05, 2.0, 0.95, woodMat(`pintu_${s}`, "#7a5a3a", "#4a3018", 0.75));
    leaf.position.set(s === -1 ? 2.95 : 7.45, 1.0, -13.75);
    leaf.rotation.y = s * 1.1;
    musala.add(leaf);
  }

  // --- roof: gable, ridge along X at z -17,25, eaves y 3,05, ridge 4,4
  const roofMat = roofTileMat("atap");
  for (const s of [-1, 1]) {
    const slope = box(7.6, 0.08, 4.0, roofMat);
    slope.position.set(5.2, 3.72, -17.25 + s * 1.85);
    slope.rotation.x = s * 0.58;
    musala.add(slope);
  }
  // Gable triangles (north + south) via extruded triangle shape.
  const gableShape = new THREE.Shape();
  gableShape.moveTo(-3.5, 0);
  gableShape.lineTo(3.5, 0);
  gableShape.lineTo(0, 1.35);
  gableShape.closePath();
  const gableGeo = new THREE.ExtrudeGeometry(gableShape, { depth: 0.12, bevelEnabled: false });
  for (const z of [-20.5, -14.06]) {
    const gable = new THREE.Mesh(gableGeo, wallMat);
    gable.position.set(5.2, 3.1, z);
    gable.castShadow = true;
    musala.add(gable);
  }
  // Small dome on the ridge + finial.
  const domeMat = makePBRMat({ key: "adi_dome", color: "#2e5a4a", metalness: 0.4, roughness: 0.35 });
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.45, 0.35, 14), plasterMat("dome_drum", "#e7dbcc"));
  drum.position.set(5.2, 4.45, -17.25);
  drum.castShadow = true;
  musala.add(drum);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.48, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), domeMat);
  dome.position.set(5.2, 4.62, -17.25);
  dome.castShadow = true;
  musala.add(dome);
  const finial = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.3, 8), makePBRMat({ key: "adi_finial", color: "#c9a227", metalness: 1.0, roughness: 0.25 }));
  finial.position.set(5.2, 5.2, -17.25);
  musala.add(finial);

  // --- minaret at the NE corner (attached, outside the east wall).
  const menara = new THREE.Group();
  menara.name = "menara_musala";
  const menaraBody = box(0.8, 5.6, 0.8, plasterMat("menara", "#e7dbcc"));
  menaraBody.position.y = 2.8;
  menara.add(menaraBody);
  const menaraBand = box(0.9, 0.18, 0.9, trimMat);
  menaraBand.position.y = 4.4;
  menara.add(menaraBand);
  const menaraTop = new THREE.Mesh(new THREE.ConeGeometry(0.62, 1.0, 4), makePBRMat({ key: "adi_menara_top", color: "#2e5a4a", roughness: 0.8 }));
  menaraTop.position.y = 6.1;
  menaraTop.rotation.y = Math.PI / 4;
  menaraTop.castShadow = true;
  menara.add(menaraTop);
  menara.position.set(9.4, 0, -20.0);
  musala.add(menara);
  wStreet.add(musala);
  log("musala pavilion built, centre:", MUSALA_POS);

  // ------------------------------------------------------------- halaman ---
  // Yard: packed earth x -6..12, z -11..-3 + stone path + grass fringe.
  const halaman = new THREE.Group();
  halaman.name = "halaman_musala";
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(18, 8), earthMat("halaman"));
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(3.0, 0.0, -7.0);
  ground.receiveShadow = true;
  halaman.add(ground);
  // Stone path from the south gate to the serambi steps.
  const pathMat = tileMat("jalan_batu", "#9a938a", "#7a7268");
  for (let i = 0; i < 4; i++) {
    const slab = box(1.6, 0.04, 1.4, pathMat);
    slab.position.set(3.2, 0.02, -4.6 - i * 1.5);
    slab.receiveShadow = true;
    halaman.add(slab);
  }
  // Low bamboo fence along the south edge (gap at the path x 2,4..4,0).
  const pagar = new THREE.Group();
  pagar.name = "pagar_bambu";
  const bambooMat = woodMat("bambu", "#c8a86a", "#8a6a42", 0.85);
  for (let x = -4; x <= 10; x += 1.2) {
    if (x > 2.2 && x < 4.2) continue; // gate gap at the path
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.9, 6), bambooMat);
    post.position.set(x, 0.45, -3.4);
    post.castShadow = true;
    pagar.add(post);
  }
  for (const y of [0.35, 0.7]) {
    const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 14, 6), bambooMat);
    rail.rotation.z = Math.PI / 2;
    rail.position.set(3.0, y, -3.4);
    pagar.add(rail);
  }
  halaman.add(pagar);
  // Ketapang tree (west of the path, behind all cameras — see header).
  const ketapang = createKetapang("halaman");
  ketapang.position.set(-2.5, 0, -5.0);
  ketapang.name = "ketapang";
  halaman.add(ketapang);
  // Notice board near the gate.
  const papan = createPapanPengumuman("halaman");
  papan.position.set(5.6, 0, -4.2);
  papan.rotation.y = -0.35;
  papan.name = "papan_pengumuman";
  halaman.add(papan);
  wStreet.add(halaman);
  void HALAMAN_POS;
  void SERAMBI_POS;

  // -------------------------------------------------- neighbour houses -----
  // Fresh seeds (121107/121108) — background depth for S30 only; they
  // stand clear of every story camera frustum (west house x -6,5 is
  // BEHIND the S1/S30 cameras' left edge; east house x 12 is frame-right
  // depth in S30).
  const rumahBarat = createModularBuilding({
    key: "adi_rumah_barat",
    kind: "house_1f_classic",
    assets,
    seed: 121107,
    wallCol: "#d8cfae",
    accentCol: "#5a4a3a",
    roofCol: "#8a4c34",
  });
  rumahBarat.position.set(-6.5, 0, -19);
  rumahBarat.rotation.y = Math.PI / 2;
  rumahBarat.name = "rumah_tetangga_barat";
  wStreet.add(rumahBarat);
  const rumahTimur = createModularBuilding({
    key: "adi_rumah_timur",
    kind: "house_perumahan_kluster",
    assets,
    seed: 121108,
    wallCol: "#cfd8c8",
    accentCol: "#4a5a6a",
    roofCol: "#7a5a3a",
  });
  rumahTimur.position.set(12, 0, -18);
  rumahTimur.rotation.y = -Math.PI / 2;
  rumahTimur.name = "rumah_tetangga_timur";
  wStreet.add(rumahTimur);

  // ------------------------------------------- site plan integration ---
  // SITE_PLAN literals, verbatim (scripts/plan_site.mjs, seed 130622,
  // kampung_jawa_pekarangan). The musala pavilion above is BESPOKE on
  // its own lot north of the yard (story MUSALA_POS [5,2, 0, -17,5]);
  // this street is the kampung road FRONTING the yard to the south, so
  // the group is offset +26 m in z (local z -23..+23 -> world z
  // +3..+49, behind every north-looking story camera) and +3,2 m in x
  // so the road meets the gate gap / stone path (x 3,2). No overlap
  // with the musala, halaman, or any camera frustum — the street is
  // set dressing beyond the fence, like the neighbour houses.
  const street = createVillageStreet({
    key: "street_adi_dituduh_maling",
    assets,
    archetype: "kampung_jawa_tradisional",
    seed: 130622,
    lengthM: 46,
    alleyWidthM: 4.3,
    layout: "variable_width",
    edgeLeft: "houses",
    edgeRight: "kebun",
    reserveHeroLot: { side: "left", z: -3.5, width: 6.2 },
    site: SITE_PLAN, // palette, house grammar, plot rhythm (setbacks / yards / fences) come from here
  });
  street.group.position.set(3.2, 0, 26);
  wStreet.add(street.group);
  log("street built:", street.group.name, "site:", SITE_PLAN.typology, SITE_PLAN.street.layout);

  // Vista house closing the north end (SITE_PLAN.md verbatim): a
  // 1-storey limasan behind the musala roofline — depth, not a subject.
  const vistaHouse = createModularBuilding({
    key: "adi_vista",
    kind: "house_1f_classic",
    assets,
    seed: 121109,
    wallCol: "#dcc8ae",
    accentCol: "#465c40",
    roofCol: "#8f5034",
  });
  vistaHouse.position.set(6, 0, -28);
  vistaHouse.name = "vista_house";
  wStreet.add(vistaHouse);

  // Signatures — "only here" features (SITE_PLAN.md): real set pieces
  // at the yard's south edge / gate. North-looking story cameras never
  // see the gate itself (it sits behind them), same as the neighbour
  // houses — they are geography of the kampung, not shot subjects.
  const sigGapura = new THREE.Group();
  sigGapura.name = "sig_gerbang_gapura_rt";
  const gapuraWood = woodMat("gapura", "#7a5a3a", "#4a3018", 0.8);
  for (const s of [-1, 1]) {
    const post = box(0.14, 2.4, 0.14, gapuraWood);
    post.position.set(s * 0.85, 1.2, 0);
    sigGapura.add(post);
  }
  const gapuraBeam = box(2.1, 0.16, 0.16, gapuraWood);
  gapuraBeam.position.y = 2.4;
  sigGapura.add(gapuraBeam);
  const gapuraRoof = box(2.3, 0.08, 0.7, roofTileMat("gapura"));
  gapuraRoof.position.y = 2.62;
  sigGapura.add(gapuraRoof);
  // Rolled light pair (warm): unlit bamboo obor on the gapura post —
  // SIANG, so it burns nothing; penutup precedent (obor prop, unlit).
  const obor = new THREE.Group();
  obor.name = "light_warm_obor_gapura";
  const oborPole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.035, 1.1, 6), gapuraWood);
  oborPole.position.y = 0.55;
  oborPole.castShadow = true;
  obor.add(oborPole);
  const oborCup = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.05, 0.12, 8), makePBRMat({ key: "adi_obor_cup", color: "#3a2a1a", roughness: 0.9 }));
  oborCup.position.y = 1.14;
  obor.add(oborCup);
  obor.position.set(0.95, 0.9, 0.1);
  sigGapura.add(obor);
  sigGapura.position.set(3.2, 0, -3.4);
  wStreet.add(sigGapura);

  const sigBale = new THREE.Group();
  sigBale.name = "sig_bale_bambu_depan";
  const baleMat = woodMat("bale", "#c8a86a", "#8a6a42", 0.85);
  const baleTop = box(1.6, 0.06, 0.7, baleMat);
  baleTop.position.y = 0.45;
  sigBale.add(baleTop);
  for (const s of [-1, 1]) {
    for (const z of [-0.25, 0.25]) {
      const leg = box(0.08, 0.45, 0.08, baleMat);
      leg.position.set(s * 0.7, 0.225, z);
      sigBale.add(leg);
    }
  }
  for (let i = 0; i < 5; i++) {
    const slat = box(0.06, 0.02, 0.7, woodMat(`bale_slat_${i}`, "#a8824a", "#6a4a28", 0.85));
    slat.position.set(-0.6 + i * 0.3, 0.49, 0);
    sigBale.add(slat);
  }
  sigBale.position.set(5.2, 0, -5.0);
  sigBale.rotation.y = -0.3;
  wStreet.add(sigBale);

  const sigToga = new THREE.Group();
  sigToga.name = "sig_tanaman_toga_pagar";
  const potMat = makePBRMat({ key: "adi_toga_pot", color: "#9f5b3c", roughness: 0.9 });
  const togaLeaf = makePBRMat({ key: "adi_toga_leaf", color: "#3f7d33", roughness: 0.9 });
  for (let i = 0; i < 4; i++) {
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.1, 0.22, 10), potMat);
    pot.position.set(-4 + i * 0.9, 0.11, 0);
    pot.castShadow = true;
    sigToga.add(pot);
    const bush = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), togaLeaf);
    bush.scale.set(1, 0.75, 1);
    bush.position.set(-4 + i * 0.9, 0.36, 0);
    bush.castShadow = true;
    sigToga.add(bush);
  }
  sigToga.position.set(0, 0, -3.6);
  wStreet.add(sigToga);

  // ------------------------------------------------------- aula dressing ---
  // Sajadah rows (2 rows x 3) facing the mihrab (north).
  const sajadahGroup = new THREE.Group();
  sajadahGroup.name = "sajadah";
  const sajadahCols = ["#2e5a4a", "#5a2e3e", "#2e4a6a"];
  for (let r = 0; r < 2; r++) {
    for (let c = 0; c < 3; c++) {
      const s = createSajadah(`aula_${r}_${c}`, sajadahCols[(r + c) % 3], "#c9a227");
      s.position.set(3.4 + c * 1.8, 0.1, -16.2 - r * 1.5);
      s.rotation.y = Math.PI; // head end toward the mihrab (north)
      sajadahGroup.add(s);
    }
  }
  wStreet.add(sajadahGroup);
  // Rehal + mushaf near the mihrab.
  const rehal = createRehal("aula");
  rehal.position.set(4.0, 0.1, -19.6);
  rehal.rotation.y = 0.3;
  rehal.name = "rehal_mushaf";
  wStreet.add(rehal);

  // --- kotak amal: lemari kecil + kotak TERBUKA KOSONG (koreksi 3)
  const lemari = new THREE.Group();
  lemari.name = "lemari_kotak_amal";
  const lemariWood = woodMat("lemari", "#7a5a3a", "#4a3018", 0.8);
  const lemariBody = box(0.5, 0.78, 0.35, lemariWood);
  lemariBody.position.y = 0.39;
  lemari.add(lemariBody);
  const lemariTop = box(0.54, 0.03, 0.39, woodMat("lemari_top", "#8a6a42", "#5d4126", 0.75));
  lemariTop.position.y = 0.795;
  lemari.add(lemariTop);
  lemari.position.set(KOTAK_AMAL_POS[0], 0, KOTAK_AMAL_POS[2]);
  wStreet.add(lemari);
  const kotak = createKotakAmal("amal");
  kotak.position.set(KOTAK_AMAL_POS[0], KOTAK_AMAL_POS[1], KOTAK_AMAL_POS[2]);
  kotak.rotation.y = -0.35; // angled so the open lid + empty inside read from S3/S14
  kotak.name = "kotak_amal";
  wStreet.add(kotak);

  // --- tangga + lampu gantung (koreksi 4)
  const tangga = createTanggaKayu("udin");
  tangga.position.set(KANG_UDIN_POS[0], 0, KANG_UDIN_POS[2]);
  tangga.rotation.y = 0.15;
  tangga.name = "tangga_kayu";
  wStreet.add(tangga);
  const lampu = createLampuGantung("aula");
  lampu.position.set(LAMPU_POS[0], LAMPU_POS[1] + 0.5, LAMPU_POS[2]);
  lampu.name = "lampu_musala";
  wStreet.add(lampu);

  // --- rak sandal di dekat pintu serambi (sisi barat bukaan)
  const rak = createRakSandal("serambi");
  rak.position.set(2.15, 0.12, -13.7);
  rak.rotation.y = Math.PI / 2;
  rak.name = "rak_sandal";
  wStreet.add(rak);

  // --- keranjang terbalik + kerupuk berserakan (Z2, makna tersirat)
  const keranjang = createKeranjangKerupuk("adi");
  keranjang.position.set(KERUPUK_POS[0] - 0.15, 0.2, KERUPUK_POS[2] - 0.1);
  keranjang.rotation.set(0, 0.5, Math.PI / 2 - 0.2); // tipped on its side
  keranjang.name = "keranjang_kerupuk";
  wStreet.add(keranjang);
  const kerupuk = createKerupukScatter("adi");
  // FIX (MUS 2026-12-11): KERUPUK_POS[1] = SERAMBI_FLOOR_TOP 0.12 —
  // potongan duduk di atas lantai (pusat piece 0.014 di dalam grup,
  // setengah tebal ~0.012–0.017); nilai lama 0.05 menguburnya.
  kerupuk.position.set(KERUPUK_POS[0], KERUPUK_POS[1], KERUPUK_POS[2]);
  kerupuk.name = "kerupuk_berserakan";
  wStreet.add(kerupuk);

  // --- tasbih coklat di lantai, di samping kerupuk (S22–S23)
  // FIX (MUS 2026-12-11): TASBIH_POS[1] = 0.128 SUDAH = origin grup
  // (pusat manik di atas lantai serambi 0.12) — JANGAN tambah +0.01
  // lagi; nilai lama 0.02+0.01=0.03 mengubur tasbih 8 cm di bawah lantai.
  const tasbih = createTasbihCoklat("adi");
  tasbih.position.set(TASBIH_POS[0], TASBIH_POS[1], TASBIH_POS[2]);
  tasbih.rotation.x = -Math.PI / 2 + 0.2;
  tasbih.rotation.z = 0.7;
  tasbih.name = "tasbih_coklat";
  wStreet.add(tasbih);

  // --- sandal Adi: Mint GLB biru, sepasang anak 0,15 m (koreksi 5)
  const sandalAdi = new THREE.Group();
  sandalAdi.name = "sandal_adi_biru";
  for (let i = 0; i < 2; i++) {
    const one = placeCC0Model(assets.glbs.flipflops, {
      pos: [1.7 - 0.09 + i * 0.18, 0.12, -12.2],
      targetHeight: 0.033, rotY: (i - 1) * 0.05, castShadow: true, receiveShadow: true,
      label: `sandal_adi_biru_${i + 1}`,
    });
    one.name = `sandal_adi_biru_${i + 1}`;
    if (!assets.glbs.flipflops) {
      // Fallback (GLB missing / asset-less replay): textured blue
      // flip-flop so the pair is never empty (same pattern as the
      // remake's fallback — procedural, never the banned silver slide).
      const fb = new THREE.Group();
      const soleMat = makePBRMat({ key: `adi_sandal_fb_${i}`, color: "#1c5fa8", roughness: 0.8 });
      const sole = box(0.06, 0.012, 0.15, soleMat);
      sole.position.y = 0.006;
      fb.add(sole);
      const strapMat = makePBRMat({ key: `adi_sandal_fb_strap_${i}`, color: "#12294a", roughness: 0.8 });
      for (const s of [-1, 1]) {
        const strap = box(0.01, 0.008, 0.09, strapMat);
        strap.position.set(s * 0.02, 0.016, -0.02);
        strap.rotation.y = s * 0.5;
        fb.add(strap);
      }
      fb.position.set(1.7 - 0.09 + i * 0.18, 0.12, -12.2);
      sandalAdi.add(fb);
    } else {
      sandalAdi.add(one);
    }
  }
  wStreet.add(sandalAdi);

  // ------------------------------------------- light beams (root fix) ----
  // [LIGHT_ABOVE_ONLY — root fix 2026-12-11, user 08:03 WIB] The old
  // explicit god-ray PLANES (PlaneGeometry 0.55x2.6, opacity 0.5, 6x) are
  // GONE — a rectangle reads as a box and pierced roofs/walls. Replaced
  // 1:1 by open cones via createLightBeam(): each starts at a REAL
  // aperture and ends at the floor (to.y = 0), opacity 0.10 (clamp
  // 0.14), dust motes ONLY inside each beam. Midpoints + landing spots
  // match the old shafts so the look is unchanged.
  //   Set A (3x): south clerestory band JENDELA_POS [5.2, 2.2, -14.0]
  //     -> serambi floor around Adi/kerupuk (S29 freeze). Apices sit
  //     just south of the band (z -13.95) so the cone clears the solid
  //     frame panel; the band is louvered, light passes between slats.
  //   Set B (2x): east high louver windows -> aula floor near
  //     kotak/ladder. Apex just inside the window (x 8.6 — the frame
  //     panel is solid, the cone starts at its inner face) slanting
  //     DOWN-WEST, the physically correct direction for the ESE sun
  //     (the old planes had this backwards: top hanging mid-air at
  //     x 7.1, bottom at the wall).
  //   Set C (1x): open slot above the doorway (y 2.0..2.4 has no mesh
  //     across x 2.9..7.5) -> serambi floor; clears the swung door
  //     leaf (max x 3.38).
  // No beam crosses a roof or a wall: A/C live in the unroofed serambi
  // airspace (roof spans z -19.1..-15.4 only); B stays under the eaves
  // (y <= 2.45 < 3.05) inside the aula. Built-in sunRays are DISABLED
  // in updateScene (disableGodRays) — the core's 6 m sky-anchored cones
  // would pierce the aula roof on interior targets (S3/S14 kotak).
  const lightBeams = new THREE.Group();
  lightBeams.name = "light_beams";
  const beamA1 = createLightBeam({ from: [4.6, 2.2, -13.95], to: [5.2, 0, -12.5], opacity: 0.10, name: "light_beam_a1" });
  const beamA2 = createLightBeam({ from: [5.0, 2.2, -13.95], to: [5.6, 0, -12.5], opacity: 0.10, name: "light_beam_a2" });
  const beamA3 = createLightBeam({ from: [4.7, 2.2, -13.95], to: [4.7, 0, -12.5], opacity: 0.10, name: "light_beam_a3" });
  const beamB1 = createLightBeam({ from: [8.6, 2.45, -16.2], to: [7.0, 0, -16.2], opacity: 0.10, name: "light_beam_b1" });
  const beamB2 = createLightBeam({ from: [8.6, 2.45, -18.6], to: [7.0, 0, -18.6], opacity: 0.10, name: "light_beam_b2" });
  const beamC1 = createLightBeam({ from: [3.8, 2.3, -13.95], to: [3.9, 0, -12.6], opacity: 0.10, name: "light_beam_c1" });
  const lightBeamList = [beamA1, beamA2, beamA3, beamB1, beamB2, beamC1];
  for (const beam of lightBeamList) lightBeams.add(beam);
  wStreet.add(lightBeams);

  // ---------------------------------------------------------- atmosphere ----
  const atmo = createMoodAtmosphere(
    wStreet,
    { x: [-8, 12], y: [0, 4], z: [-22, -2] },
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
      // Built-in sunRays OFF (root fix 2026-12-11): the core's 6 m
      // sky-anchored cones pierce the aula roof on interior targets;
      // god rays come ONLY from the 6 explicit createLightBeam cones
      // (set A/B/C above). Side effect: the sun-flare sprite is also
      // forced off by the core (pbrSunny false) — sun disc/halo stay.
      disableGodRays: true,
      sunFlareOpacity: 0.2,
      hideClouds: false,
    });
    // Per-frame beam shimmer + dust drift (dust lives ONLY in beams).
    for (const beam of lightBeamList) updateLightBeam(beam, t);

    // --- visibility groups (L090 anti-collapse)
    musala.visible = true;
    halaman.visible = true;
    sajadahGroup.visible = true;
    rehal.visible = true;
    lemari.visible = true;
    kotak.visible = true;
    tangga.visible = true;
    lampu.visible = true;
    rak.visible = true;
    keranjang.visible = true;
    kerupuk.visible = true;
    // [PROP_HANDOFF — Stage 6.5 2026-12-11, MUS] Tasbih lantai HANYA
    // sampai S23 (macro). Mulai S24 Adi memungutnya (hand prop
    // TASBIH_HP_PROP) lalu masuk saku S26 — tasbih lantai HARUS hilang,
    // kalau tidak ada DUA tasbih dalam satu frame (S24–S26).
    tasbih.visible = shotId <= 23;
    sandalAdi.visible = true;
    lightBeams.visible = true;
    // Set piece "always" (breakdown shots) — gating runtime eksplisit
    // (qa_prop_gated menuntut .visible di update(), bukan cuma deklarasi).
    mihrab.visible = true;
    jendela.visible = true;
    menara.visible = true;
    pagar.visible = true;
    ketapang.visible = true;
    papan.visible = true;
    // Tasbih + kerupuk hanya "jatuh" setelah S1 (hook: kerupuk mulai
    // jatuh di S1) — keduanya SUDAH di lantai sejak S1. Kerupuk tidak
    // ada gating per-shot (tetap berserakan sampai akhir). Tasbih
    // DIGATING di atas (visible s.d. S23) karena diambil Adi di S24.
    // Lampu gantung SIANG: mati (tidak ada PointLight siang).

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

    // NOTE (qa_cast_gender): lip di-inline per mk() call, BUKAN const
    // bersama — const bersama menaruh literal speaker yang jendelanya
    // 500 karakter menabrak outfit mk shot 1, sehingga gate salah
    // mengikat speaker ke outfit yang salah. Tiap mk() mengikat speaker
    // ke outfitnya sendiri, persis di sebelah literal speaker.

    if (shotId === 1) {
      // HOOK: Bu Ratna menunjuk Adi + Adi membeku, kerupuk mulai jatuh.
      actors.push(mk("bu_ratna", BU_RATNA_POS[0], BU_RATNA_POS[2], OUTFIT_BU_RATNA, {
        steps: [{ afterSec: 0, pose: "point", expr: "stern" }],
        prop: null, lip: speechLipAt(t, WORDS, "bu_ratna"), facing: "front",
      }));
      actors.push(mk("adi", ADI_POS[0], ADI_POS[2], OUTFIT_ADI, {
        steps: [{ afterSec: 0, pose: "idle", expr: "shock" }],
        prop: KERANJANG_HP_PROP as never, propHand: "right", lip: null, facing: "front",
      }));
      // Pengajian menoleh (latar S1).
      actors.push(...createVillageCrowd([
        { id: "pengajian_1", gender: "female", x: 1.6, z: -11.2, facing: "front", expr: "shock", outfit: { hat: "hijab", hatCol: "#8a6a42" } },
        { id: "pengajian_2", gender: "female", x: PENGAJIAN_POS[0], z: PENGAJIAN_POS[2], facing: "front", expr: "shock", outfit: { hat: "hijab", hatCol: "#5a6a8a" } },
        { id: "pengajian_3", gender: "female", x: 4.2, z: -11.6, facing: "front", expr: "shock", outfit: { hat: "hijab", hatCol: "#6a4a5a" } },
      ], t, lightAngle, FPS, { avoidOutfits: [OUTFIT_BU_RATNA, OUTFIT_ADI] }));
    } else if (shotId === 2) {
      // Bu Ratna MCU (L2a).
      actors.push(mk("bu_ratna", BU_RATNA_POS[0], BU_RATNA_POS[2], OUTFIT_BU_RATNA, {
        steps: [{ afterSec: 0, pose: "point", expr: "stern" }],
        prop: null, lip: speechLipAt(t, WORDS, "bu_ratna"), facing: "front",
      }));
    } else if (shotId === 3) {
      // Bu Ratna + kotak amal terbuka di foreground (L2b).
      actors.push(mk("bu_ratna", BU_RATNA_POS[0], BU_RATNA_POS[2], OUTFIT_BU_RATNA, {
        steps: [{ afterSec: 0, pose: "point", expr: "stern" }],
        prop: null, lip: speechLipAt(t, WORDS, "bu_ratna"), facing: "front",
      }));
    } else if (shotId === 4) {
      // Kerumunan pengajian wide (L3a, narator VO — lip null semua).
      actors.push(...createVillageCrowd([
        { id: "pengajian_1", gender: "female", x: 1.6, z: -11.2, facing: "front", expr: "shock", outfit: { hat: "hijab", hatCol: "#8a6a42" } },
        { id: "pengajian_2", gender: "female", x: PENGAJIAN_POS[0], z: PENGAJIAN_POS[2], facing: "front", expr: "neutral", outfit: { hat: "hijab", hatCol: "#5a6a8a" } },
        { id: "pengajian_3", gender: "female", x: 4.2, z: -11.6, facing: "front", expr: "neutral", outfit: { hat: "hijab", hatCol: "#6a4a5a" } },
        { id: "pengajian_4", gender: "female", x: 1.2, z: -12.8, facing: "side", expr: "neutral", outfit: { hat: "hijab", hatCol: "#3a5a4a" } },
        { id: "pengajian_5", gender: "female", x: 4.6, z: -12.6, facing: "front", expr: "neutral", outfit: { hat: "hijab", hatCol: "#7a6a3a" } },
      ], t, lightAngle, FPS, { avoidOutfits: [OUTFIT_BU_RATNA, OUTFIT_ADI] }));
      actors.push(mk("adi", ADI_POS[0], ADI_POS[2], OUTFIT_ADI, {
        steps: [{ afterSec: 0, pose: "idle", expr: "nervous" }],
        prop: KERANJANG_HP_PROP as never, propHand: "right", lip: null, facing: "front",
      }));
    } else if (shotId === 5) {
      // Adi CU membeku (L3b VO).
      actors.push(mk("adi", ADI_POS[0], ADI_POS[2], OUTFIT_ADI, {
        steps: [{ afterSec: 0, pose: "idle", expr: "nervous" }],
        prop: KERANJANG_HP_PROP as never, propHand: "right", lip: null, facing: "front",
      }));
    } else if (shotId === 6) {
      // Adi MCU gemetar (L4).
      actors.push(mk("adi", ADI_POS[0], ADI_POS[2], OUTFIT_ADI, {
        steps: [{ afterSec: 0, pose: "idle", expr: "nervous" }],
        prop: KERANJANG_HP_PROP as never, propHand: "right", lip: speechLipAt(t, WORDS, "adi"), facing: "front",
      }));
    } else if (shotId === 7) {
      // MACRO kerupuk — BAJU BIRU v6 (story.ts S7): Adi BERDIRI di
      // belakang kerupuk (bukan di antara kamera dan subjek — L-035
      // tetap: kerupuk tidak terhalang); ujung kemeja BIRU-nya masuk
      // tepi atas frame macro. Tangan kosong (keranjang sudah jatuh
      // di lantai) supaya tidak ada prop 2D mengambang di macro.
      actors.push(mk("adi", ADI_POS[0], ADI_POS[2], OUTFIT_ADI, {
        steps: [{ afterSec: 0, pose: "idle", expr: "nervous" }],
        prop: null, lip: null, facing: "front",
      }));
    } else if (shotId === 8) {
      // Bu Ratna MCU (L5a).
      actors.push(mk("bu_ratna", BU_RATNA_POS[0], BU_RATNA_POS[2], OUTFIT_BU_RATNA, {
        steps: [{ afterSec: 0, pose: "point", expr: "stern" }],
        prop: null, lip: speechLipAt(t, WORDS, "bu_ratna"), facing: "front",
      }));
    } else if (shotId === 9) {
      // Bu Ratna CU tighter (L5b — teori pertama).
      actors.push(mk("bu_ratna", BU_RATNA_POS[0], BU_RATNA_POS[2], OUTFIT_BU_RATNA, {
        steps: [{ afterSec: 0, pose: "point", expr: "stern" }],
        prop: null, lip: speechLipAt(t, WORDS, "bu_ratna"), facing: "front",
      }));
    } else if (shotId === 10) {
      // Adi CU — BAJU BIRU jelas (L6a VO).
      actors.push(mk("adi", ADI_POS[0], ADI_POS[2], OUTFIT_ADI, {
        steps: [{ afterSec: 0, pose: "idle", expr: "pained" }],
        prop: null, lip: null, facing: "front",
      }));
    } else if (shotId === 11) {
      // Adi MS + keranjang (L6b VO) — baju BIRU masih terbaca.
      actors.push(mk("adi", ADI_POS[0], ADI_POS[2], OUTFIT_ADI, {
        steps: [{ afterSec: 0, pose: "idle", expr: "pained" }],
        prop: KERANJANG_HP_PROP as never, propHand: "right", lip: null, facing: "front",
      }));
    } else if (shotId === 12) {
      // Pak RT masuk MCU (L7).
      actors.push(mk("pak_rt", PAK_RT_POS[0], PAK_RT_POS[2], OUTFIT_PAK_RT, {
        steps: [{ afterSec: 0, pose: "idle", expr: "neutral" }],
        prop: null, lip: speechLipAt(t, WORDS, "pak_rt"), facing: "front",
      }));
    } else if (shotId === 13) {
      // Bu Ratna MCU (L8a).
      actors.push(mk("bu_ratna", BU_RATNA_POS[0], BU_RATNA_POS[2], OUTFIT_BU_RATNA, {
        steps: [{ afterSec: 0, pose: "akimbo", expr: "stern" }],
        prop: null, lip: speechLipAt(t, WORDS, "bu_ratna"), facing: "front",
      }));
    } else if (shotId === 14) {
      // Bu Ratna + kotak (L8b) — menunjuk kotak, bukan Adi.
      actors.push(mk("bu_ratna", BU_RATNA_POS[0], BU_RATNA_POS[2], OUTFIT_BU_RATNA, {
        steps: [{ afterSec: 0, pose: "point", expr: "stern" }],
        prop: null, lip: speechLipAt(t, WORDS, "bu_ratna"), facing: "front",
      }));
    } else if (shotId === 15) {
      // Pak RT MCU sidang (L9a) — tangan bersedekap, tegas mengumumkan sidang.
      actors.push(mk("pak_rt", PAK_RT_POS[0], PAK_RT_POS[2], OUTFIT_PAK_RT, {
        steps: [{ afterSec: 0, pose: "arms_crossed", expr: "stern" }],
        prop: null, lip: speechLipAt(t, WORDS, "pak_rt"), facing: "front",
      }));
    } else if (shotId === 16) {
      // Pak RT + Adi two-shot (L9b).
      actors.push(mk("pak_rt", PAK_RT_POS[0], PAK_RT_POS[2], OUTFIT_PAK_RT, {
        steps: [{ afterSec: 0, pose: "idle", expr: "stern" }],
        prop: null, lip: speechLipAt(t, WORDS, "pak_rt"), facing: "front",
      }));
      actors.push(mk("adi", ADI_POS[0], ADI_POS[2], OUTFIT_ADI, {
        steps: [{ afterSec: 0, pose: "idle", expr: "nervous" }],
        prop: null, lip: null, facing: "front",
      }));
    } else if (shotId === 17) {
      // Bu Ratna scoffs CU (L10) — berkacak pinggang, sinis.
      actors.push(mk("bu_ratna", BU_RATNA_POS[0], BU_RATNA_POS[2], OUTFIT_BU_RATNA, {
        steps: [{ afterSec: 0, pose: "akimbo", expr: "smug" }],
        prop: null, lip: speechLipAt(t, WORDS, "bu_ratna"), facing: "front",
      }));
    } else if (shotId === 18) {
      // Pak RT MCU (L11a).
      actors.push(mk("pak_rt", PAK_RT_POS[0], PAK_RT_POS[2], OUTFIT_PAK_RT, {
        steps: [{ afterSec: 0, pose: "idle", expr: "neutral" }],
        prop: null, lip: speechLipAt(t, WORDS, "pak_rt"), facing: "front",
      }));
    } else if (shotId === 19) {
      // Pak RT wider + pengajian (L11b VO ekor).
      actors.push(mk("pak_rt", PAK_RT_POS[0], PAK_RT_POS[2], OUTFIT_PAK_RT, {
        steps: [{ afterSec: 0, pose: "idle", expr: "neutral" }],
        prop: null, lip: speechLipAt(t, WORDS, "pak_rt"), facing: "front",
      }));
      actors.push(...createVillageCrowd([
        { id: "pengajian_1", gender: "female", x: 1.6, z: -11.2, facing: "front", expr: "neutral", outfit: { hat: "hijab", hatCol: "#8a6a42" } },
        { id: "pengajian_2", gender: "female", x: PENGAJIAN_POS[0], z: PENGAJIAN_POS[2], facing: "front", expr: "neutral", outfit: { hat: "hijab", hatCol: "#5a6a8a" } },
        { id: "pengajian_3", gender: "female", x: 4.2, z: -11.6, facing: "front", expr: "neutral", outfit: { hat: "hijab", hatCol: "#6a4a5a" } },
      ], t, lightAngle, FPS, { avoidOutfits: [OUTFIT_BU_RATNA, OUTFIT_ADI] }));
    } else if (shotId === 20) {
      // Kang Udin di tangga, wide (L12a VO) — obeng di tangan, membungkuk bekerja.
      actors.push(mk("kang_udin", KANG_UDIN_POS[0], KANG_UDIN_POS[2], OUTFIT_KANG_UDIN, {
        steps: [{ afterSec: 0, pose: "lean_work", expr: "neutral" }],
        prop: OBENG_HP_PROP as never, propHand: "right", lip: null, facing: "front",
        y: KANG_UDIN_POS[1],
      }));
    } else if (shotId === 21) {
      // Kang Udin CU di tangga (L12b VO) — menunduk, menghindar.
      actors.push(mk("kang_udin", KANG_UDIN_POS[0], KANG_UDIN_POS[2], OUTFIT_KANG_UDIN, {
        steps: [{ afterSec: 0, pose: "idle", expr: "nervous" }],
        prop: OBENG_HP_PROP as never, propHand: "right", lip: null, facing: "front",
        y: KANG_UDIN_POS[1],
      }));
    } else if (shotId === 22) {
      // Adi jongkok (L13) — headHeight 0,95 di kamera; mode crouch.
      actors.push(mk("adi", ADI_POS[0], ADI_POS[2], OUTFIT_ADI, {
        steps: [{ afterSec: 0, pose: "point", expr: "neutral" }],
        prop: null, lip: speechLipAt(t, WORDS, "adi"), mode: "crouch", facing: "front",
      }));
    } else if (shotId === 23) {
      // MACRO tasbih — BAJU BIRU v6 (story.ts S23): Adi TETAP jongkok
      // menunjuk seperti S22 — TAPI 0,25 m lebih dekat ke tasbih
      // ([2.45, -12.6], bukan ADI_POS): di ADI_POS lengannya jatuh
      // DI LUAR frame macro (di atas + di kiri garis bidik). Di sini
      // lengan menunjuk masuk frame dari kiri atas; tubuhnya di barat
      // sightline, tasbih TIDAK terhalang (lutut timur ~7 cm di barat
      // garis bidik ke tasbih — verifikasi via pre-viz f1617).
      actors.push(mk("adi", 2.45, -12.6, OUTFIT_ADI, {
        steps: [{ afterSec: 0, pose: "point", expr: "neutral" }],
        prop: null, lip: null, mode: "crouch", facing: "front",
      }));
    } else if (shotId === 24) {
      // Tangan memungut tasbih (L14b VO) — Adi jongkok, kepala di frame.
      actors.push(mk("adi", ADI_POS[0], ADI_POS[2], OUTFIT_ADI, {
        steps: [{ afterSec: 0, pose: "idle", expr: "neutral" }],
        prop: TASBIH_HP_PROP as never, propHand: "right", lip: null, mode: "crouch", facing: "front",
      }));
    } else if (shotId === 25) {
      // Adi CU, tasbih di genggaman dua tangan (L15a VO) — menatap bukti itu.
      actors.push(mk("adi", ADI_POS[0], ADI_POS[2], OUTFIT_ADI, {
        steps: [{ afterSec: 0, pose: "two_hand_hold", expr: "neutral" }],
        prop: TASBIH_HP_PROP as never, propHand: "right", lip: null, facing: "front",
      }));
    } else if (shotId === 26) {
      // Tasbih masuk saku kemeja BIRU (L15b VO) — bukti dibawa diam-diam.
      actors.push(mk("adi", ADI_POS[0], ADI_POS[2], OUTFIT_ADI, {
        steps: [{ afterSec: 0, pose: "idle", expr: "neutral" }],
        prop: TASBIH_HP_PROP as never, propHand: "right", lip: null, facing: "front",
      }));
    } else if (shotId === 27) {
      // Adi menatap kamera (L16a) — fourth wall.
      actors.push(mk("adi", ADI_POS[0], ADI_POS[2], OUTFIT_ADI, {
        steps: [{ afterSec: 0, pose: "idle", expr: "neutral" }],
        prop: null, lip: speechLipAt(t, WORDS, "adi"), facing: "front",
      }));
    } else if (shotId === 28) {
      // Adi tighter (L16b) — mata berkaca, menahan.
      actors.push(mk("adi", ADI_POS[0], ADI_POS[2], OUTFIT_ADI, {
        steps: [{ afterSec: 0, pose: "idle", expr: "pained" }],
        prop: null, lip: speechLipAt(t, WORDS, "adi"), facing: "front",
      }));
    } else if (shotId === 29) {
      // FREEZE Adi (sunyi) — kerupuk berserakan + light beams di lantai.
      actors.push(mk("adi", ADI_POS[0], ADI_POS[2], OUTFIT_ADI, {
        steps: [{ afterSec: 0, pose: "idle", expr: "pained" }],
        prop: null, lip: null, facing: "front",
      }));
    } else if (shotId === 30) {
      // WIDE halaman musala (sunyi) — no actors in frame.
    }

    stageScene(root, pool, actorsPool, fxsPool, cam, light, actors, []);
    return camSpec.look;
  };

  return { root, update: updateScene };
}
