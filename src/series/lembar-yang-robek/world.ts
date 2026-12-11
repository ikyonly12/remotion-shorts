// world.ts — Lembar yang Robek (EPISODE 7 season C "Anak yang Difitnah",
// Fase 2, 2026-12-11). SATU set: musala SUBUH GELAP + serambi +
// halaman (6 zona: Z1 pintu serambi, Z2 aula tengah, Z3 kotak amal,
// Z4 sajadah imam + mihrab, Z5 jendela atas, Z6 halaman luar gelap).
//
// LAYOUT (REUSE set Ep1 adi-dituduh-maling — HANYA set/geometri/
// registry/props/rig/light pair; denah/seed BARU: SitePlan roll seed
// 876998, typology kampung_sawah_pematang + betawi, layout
// variable_width, edges houses|sawah, hero lot KIRI z=-11,5, staging
// north, vista OPEN — lihat site.ts / SITE_PLAN.md):
//   Paviliun musala x 1,7..8,7, z -20,5..-14,0, pusat [5,2, 0, -17,5]
//   (= MUSALA_POS story.ts, SAMA dengan Ep1 — reuse geometri).
//   Serambi/teras di depan (z -14,0..-11,0), halaman z -11,0..-3,0.
//   Semua posisi aktor/prop dibaca dari story.ts (single source of
//   truth) KECUALI koreksi terukur di bawah.
//
// KOREKSI TERUKUR vs story.ts Fase 1 (diukur dari sightline kamera
// story.ts + geometri paviliun Ep1, BUKAN estimasi):
//   1. LEMBAR_POS z -18,0 -> -17,75 (story.ts): nilai Fase 1 menaruh
//      lembar SEPENUHNYA di bawah sajadah imam (sajadah z -18,775..
//      -17,625; lembar 0,28 m di -18,0 = tersembunyi total) — macro
//      S13/S16 tidak akan melihat apa-apa. Di -17,75: utara 0,14 m
//      di bawah sajadah, selatan 0,14 m menyembul = "setengah terselip".
//   2. DINDING SELATAN (z -14,0) = bukaan lebar x 2,9..7,5, y 0..2,0
//      + pita jendela kisi x 4,5..5,9, y 2,0..2,4 (pusat JENDELA_POS)
//      + ambang y 2,4..3,1 — SAMA dengan Ep1 (koreksi 1 Ep1, ray
//      terukur); dinding penuh = Bu Ratna tertutup di S25.
//   3. SISI BARAT TERBUKA (tiang kayu + pagar bambu rendah y 0..0,45
//      saja, bukan dinding): kamera S1/S2/S8/S26/S28 di x 0,5..2,0
//      menghadap timur/selatan; dinding barat akan memotong sightline.
//   4. KOTAK AMAL di atas lemari kecil (y alas 0,78, pusat kotak 0,9 =
//      KOTAK_AMAL_POS) MENEMPEL DINDING TIMUR [7,9, -15,5], BUKAN
//      melayang (koreksi 3 Ep1) dan BUKAN di tengah aula [4,8, -15,5]
//      seperti Ep1 — pre-viz pv_45 membuktikan posisi tengah menutup
//      S1 hook + S28. "Menempel dinding dalam" (koreksi 3/4 Ep1) baru
//      terpenuhi di dinding timur.
//   5. TANGGA dipindah ke dinding timur [8,2, 0, -18,8] (dressing
//      sudut, BUKAN di KANG_UDIN_POS — di Ep7 Kang Udin jongkok
//      mencari bukti, bukan memperbaiki lampu; tangga di posisi Ep1
//      akan menabrak aktor jongkok).
//   6. LAMPU gantung: grup di y 2,74 (bukan LAMPU_POS + 0,5 = 3,1
//      seperti Ep1) supaya bohlam jatuh TEPAT di LAMPU_POS y 2,6 =
//      pusat PointLight sodium; kabel 0,5 m mencapai langit-langit
//      ~3,0. Bohlam MENYALA (sodium, satu-satunya lampu yang nyala).
//   7. SAJADAH BIASA: baris 1 z -15,9 (3 matras), baris 2 z -17,4
//      (2 matras, x 3,4 & 7,0 — kolom tengah DIHAPUS karena di situ
//      sajadah imam [5,2, -18,2]); di Ep1 baris 2 penuh 3 matras dan
//      akan menabrak sajadah imam.
//
// ZERO SHAKE (user 2026-12-10 23:07 WIB): KICKS=[] di story.ts; di
// sini kx=ky=0 — kamera locked. (handheldSway ±0,006 m di dalam
// speakerCloseShot/driftCam adalah drift organik grammar kamera,
// bukan kick; tidak ada Kick yang dievaluasi di file ini.)
// LIGHT (user 2026-12-09 22:46 WIB): MALAM sodium_vapor_night —
// SATU lampu gantung sodium DI ATAS (y 2,6), cahaya TURUN ke lantai;
// biru subuh tipis HANYA lewat jendela atas (dari langit, sunEl 12
// timur + 2 shaft biru redup dari jendela ATAS). TIDAK PERNAH cahaya
// dari tanah (gate qa_light_above_only). TIDAK ADA god rays siang
// (built-in opacity 0 — malam bukan siang). Light pair SitePlan:
// petromak gubuk (light_warm_lampu_petromak_gubuk, PointLight 0,12
// jarak 3,5 m — HANYA menerangi gubuk, 25 m dari musala) + langit
// subuh biru (light_cool_langit_subuh_biru = sky rig). Sodium
// musala SATU-SATUNYA cahaya interior ("cuma satu lampu nyala").
// TEKSTUR: semua objek terlihat bertekstur (props.ts); tidak ada
// low-poly flat — terutama lembar arisan (tulisan TERBACA S16).
// KARAKTER tidak pernah terhalang: tidak ada tiang/papan di antara
// kamera story.ts dan subjek (koreksi 2–3; pagar bambu barat rendah
// 0,45 m, sightline terendah ke subjek ~y 0,9 di z -14).
// TRANSISI: 1 set — semua dissolve (Rule B, di story.ts SHOTS).
// LEMBAR HANDOFF (seperti tasbih Ep1 S24–S26): lembar 3D HANYA di
// S12/S13/S16 (macro/prop-only); di shot lain lembar dipegang =
// HeldProp 2D LEMBAR_HP_PROP (S14/S15/S17/S21–S24/S26/S27). Kalau
// 3D tidak digating, ada DUA lembar dalam satu frame.
// TASBIH: 3D TIDAK dipakai episode ini (di saku Adi sejak awal —
// S4 hanya HeldProp 2D di genggaman); tasbih 3D lantai Ep1 TIDAK
// dibangun di sini (Adi sudah memungutnya di Ep1 S24).
// MAKNA TERSIRAT (dibangun di dunia, bukan diucapkan): subuh gelap +
// satu lampu musala = kebenaran kecil yang dicari dalam gelap (S2–S3
// wide aula gelap, S8 pencarian); lembar sobekan dilipat ke saku =
// bukti rapuh (S24, paralel tasbih Ep1 masuk saku).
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
import { Pen, rrect } from "../../core/toon";
import { createHorizonEnvironment } from "../../core/horizon";
import { LightKey } from "../../core/lights";
import { synthesizeMoodRecipe } from "../../core/sceneBlueprint";
import { applyPBRShotLighting, createSkyRig } from "../../core/worldHelpers";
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
  MUSALA_POS,
  SERAMBI_POS,
  KOTAK_AMAL_POS,
  LAMPU_POS,
  JENDELA_POS,
  SAJADAH_IMAM_POS,
  LEMBAR_POS,
  ADI_POS,
  KANG_UDIN_POS,
  PINTU_POS,
  BU_RATNA_POS,
  HALAMAN_POS,
} from "./story";
import { SITE_PLAN } from "./site";
import {
  createKotakAmal,
  createSajadah,
  createTanggaKayu,
  createRakSandal,
  createRehal,
  createPapanPengumuman,
  createKetapang,
  createLembarArisan,
  createHpMati,
  createLampuGantungSodium,
  createSajadahImam,
  createGubukJagaSawah,
  createSaluranIrigasi,
  createWarungRokok,
  createPetromak,
  woodMat,
} from "./props";

// ---------------------------------------------------------------- assets ---

let loadPromise: Promise<{ assets: LoadedAssets }> | null = null;
let loadedPack: { assets: LoadedAssets } | null = null;

export function waitLembarYangRobekAssets(): Promise<{ assets: LoadedAssets }> {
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

// SATU mood subuh gelap (satu-satunya cahaya hangat = lampu sodium;
// biru subuh redup dari timur).
const SUBUH = { timeOfDay: "night" as const, weather: "clear" as const, tone: "warm" as const, hasWarmSource: true };

// --------------------------------------------------------------- outfits ---
// Gender declared on every speaking hero (qa_cast_gender).
// Adi BIRU (#1c5fa8) — kontinuitas Ep1. Kang Udin hijau + peci.
// Bu Ratna marun + hijab (kontinuitas Ep1).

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
const OUTFIT_KANG_UDIN = {
  jacket: "#5a6b4a", collar: "#ede3ce", pants: "#3a3230", boots: "#2a2018",
  skin: "#d8a87e", hair: "#3a3a3a", hairStyle: "short" as const,
  hat: "peci" as const, hatCol: "#3a2a1a",
  build: "adult" as const, gender: "male" as const,
};

// ------------------------------------------------------------ held props ---
// 2D-welded ONLY (V3.3_HANDHELD_2D_ONLY). Tasbih di genggaman Adi
// (S4), senter mati di tangan Kang Udin (S5/S8), lembar arisan di
// tangan (S14/S15/S17/S21–S24/S26/S27), HP mati di tangan Kang Udin
// (S19/S20) — semuanya gambar 2D menempel di pergelangan, bukan 3D.

const TASBIH_HP_PROP = {
  kind: "custom" as const,
  draw(p: Pen, hx: number, hy: number, u: number) {
    // Genggaman tasbih coklat: loop butiran kayu + rumbai kecil.
    // TANPA huruf R (kanon: R TIDAK perlu terbaca di episode ini).
    p.ell(hx, hy - 2 * u, 8 * u, 10 * u, "#5d3a1e", 1.5 * u);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      p.dot(hx + Math.cos(a) * 8 * u, hy - 2 * u + Math.sin(a) * 10 * u, 2.2 * u);
    }
    p.stroke([[hx, hy + 8 * u], [hx + 2 * u, hy + 16 * u]], 2 * u, "#8a6d3a");
  },
};

const SENTER_HP_PROP = {
  kind: "custom" as const,
  draw(p: Pen, hx: number, hy: number, u: number) {
    // Senter kecil MATI: tabung gelap + lensa gelap, TANPA sorot cahaya.
    p.poly(rrect(hx - 4 * u, hy - 4 * u, hx + 4 * u, hy + 12 * u, 2 * u), "#3a3a40", 1.5 * u);
    p.ell(hx, hy - 6 * u, 4 * u, 2.5 * u, "#0a0a0c", 1 * u);
  },
};

const LEMBAR_HP_PROP = {
  kind: "custom" as const,
  draw(p: Pen, hx: number, hy: number, u: number) {
    // Lembar arisan di tangan: kertas putih + kop + nama RATNA +
    // lingkaran merah. Digambar 2D supaya terbaca di CU (S15/S17).
    p.poly(rrect(hx - 12 * u, hy - 16 * u, hx + 12 * u, hy + 16 * u, 1 * u), "#f2ead8", 1.5 * u);
    p.g.font = `bold ${Math.max(5, 6 * u)}px Georgia, serif`;
    p.g.textAlign = "center";
    p.g.fillStyle = "#2a2a4a";
    p.g.fillText("BUKU ARISAN", hx, hy - 9 * u);
    p.g.font = `italic ${Math.max(5, 6 * u)}px Georgia, serif`;
    p.g.fillText("RATNA", hx, hy + 1 * u);
    p.g.strokeStyle = "#c02020";
    p.g.lineWidth = Math.max(1, 1.5 * u);
    p.g.beginPath();
    p.g.ellipse(hx, hy + 8 * u, 8 * u, 4 * u, 0, 0, 7);
    p.g.stroke();
  },
};

const HP_HP_PROP = {
  kind: "custom" as const,
  draw(p: Pen, hx: number, hy: number, u: number) {
    // HP MATI di tangan: bodi gelap + layar HITAM total, tanpa UI.
    p.poly(rrect(hx - 6 * u, hy - 12 * u, hx + 6 * u, hy + 12 * u, 2 * u), "#1a1a1e", 1.5 * u);
    p.poly(rrect(hx - 4.5 * u, hy - 9 * u, hx + 4.5 * u, hy + 9 * u, 1 * u), "#050505", 0);
  },
};

// ------------------------------------------- textured material helpers ---
// (disalin dari Ep1 — reuse set yang sama; prefix "lembar_" supaya
// kunci tekstur tidak bertabrakan dengan cache Ep1.)

function plasterMat(key: string, col: string): THREE.MeshStandardMaterial {
  const tex = ctex(`lembar_plaster_${key}`, 128, 128, (g, r) => {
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
  const triplet = canvasToPBRMaps(`lembar_plaster_${key}`, tex);
  return makePBRMat({ key: `lembar_plasterm_${key}`, color: col, triplet, roughness: 0.9 });
}

function tileMat(key: string, c1: string, c2: string): THREE.MeshStandardMaterial {
  const tex = ctex(`lembar_tile_${key}`, 128, 128, (g, r) => {
    g.fillStyle = c1;
    g.fillRect(0, 0, 128, 128);
    g.strokeStyle = c2;
    g.lineWidth = 3;
    for (let i = 0; i <= 4; i++) {
      g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32, 128); g.stroke();
      g.beginPath(); g.moveTo(0, i * 32); g.lineTo(128, i * 32); g.stroke();
    }
    for (let i = 0; i < 120; i++) {
      g.globalAlpha = 0.08 + r() * 0.15;
      g.fillStyle = r() < 0.5 ? "#000000" : "#ffffff";
      g.fillRect(r() * 128, r() * 128, 1 + r() * 2, 1 + r() * 2);
    }
    g.globalAlpha = 1;
  });
  const triplet = canvasToPBRMaps(`lembar_tile_${key}`, tex);
  return makePBRMat({ key: `lembar_tilem_${key}`, color: c1, triplet, roughness: 0.85 });
}

function earthMat(key: string): THREE.MeshStandardMaterial {
  const tex = ctex(`lembar_earth_${key}`, 128, 128, (g, r) => {
    g.fillStyle = "#6b6643";
    g.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 400; i++) {
      g.globalAlpha = 0.15 + r() * 0.3;
      g.fillStyle = r() < 0.5 ? "#4a4430" : "#8a8058";
      g.beginPath();
      g.arc(r() * 128, r() * 128, 1 + r() * 3, 0, 7);
      g.fill();
    }
    g.globalAlpha = 1;
  });
  const triplet = canvasToPBRMaps(`lembar_earth_${key}`, tex);
  return makePBRMat({ key: `lembar_earthm_${key}`, color: "#6b6643", triplet, roughness: 0.95 });
}

function roofTileMat(key: string): THREE.MeshStandardMaterial {
  const tex = ctex(`lembar_roof_${key}`, 128, 128, (g, r) => {
    g.fillStyle = "#8a4c34";
    g.fillRect(0, 0, 128, 128);
    g.strokeStyle = "#5d3018";
    g.lineWidth = 2;
    for (let y = 0; y < 128; y += 16) {
      g.beginPath(); g.moveTo(0, y); g.lineTo(128, y); g.stroke();
    }
    for (let i = 0; i < 150; i++) {
      g.globalAlpha = 0.1 + r() * 0.2;
      g.fillStyle = r() < 0.5 ? "#000000" : "#d8a878";
      g.fillRect(r() * 128, r() * 128, 1 + r() * 3, 1 + r() * 3);
    }
    g.globalAlpha = 1;
  });
  const triplet = canvasToPBRMaps(`lembar_roof_${key}`, tex);
  return makePBRMat({ key: `lembar_roofm_${key}`, color: "#8a4c34", triplet, roughness: 0.85 });
}

function box(w: number, h: number, d: number, mat: THREE.Material): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.castShadow = true;
  return m;
}

// =============================================================== world ===

export function createLembarYangRobekWorld(): StoryWorld {
  const log = (...args: unknown[]) => console.log("[world lembar]", ...args);
  const root = new THREE.Group();
  root.name = "lembar_yang_robek";

  const pool = new Pool();
  const actorsPool: Actor[] = [];
  const fxsPool: Fx[] = [];
  const assets: LoadedAssets = loadedPack?.assets ?? { hdris: {}, pbr: {}, glbs: {} };

  // ------------------------------------------------------------ hero props ---
  defineHeroProp("musala", { kind: "building", shape: "musala", colorHex: "#e7dbcc", heightM: 5.2, widthM: 7.0 });
  defineHeroProp("serambi", { kind: "building", shape: "terrace", colorHex: "#b0704a", heightM: 0.3, widthM: 7.0 });
  defineHeroProp("kotak_amal", { kind: "prop", shape: "open wooden charity box, empty", colorHex: "#7a5a3a", heightM: 0.2, widthM: 0.34 });
  defineHeroProp("tasbih_coklat", { kind: "prop", shape: "brown wooden prayer beads, 33 beads", colorHex: "#5d3a1e", heightM: 0.02, widthM: 0.11 });
  defineHeroProp("sajadah", { kind: "prop", shape: "prayer mat with mihrab arch", colorHex: "#2e5a4a", heightM: 0.02, widthM: 0.62 });
  defineHeroProp("sajadah_imam", { kind: "prop", shape: "imam prayer mat, south corner lifted, torn paper peeking out", colorHex: "#5a2e3e", heightM: 0.06, widthM: 0.62 });
  defineHeroProp("lembar_arisan_robek", { kind: "prop", shape: "torn arisan ledger sheet, BUKU ARISAN + RATNA + red circled due date, no rupiah figures", colorHex: "#f2ead8", heightM: 0.01, widthM: 0.21 });
  defineHeroProp("hp_mati", { kind: "prop", shape: "dead phone, black screen, no UI", colorHex: "#1a1a1e", heightM: 0.01, widthM: 0.07 });
  defineHeroProp("senter_mati", { kind: "prop", shape: "small flashlight, off", colorHex: "#3a3a40", heightM: 0.04, widthM: 0.09 });
  defineHeroProp("lampu_musala_sodium", { kind: "prop", shape: "hanging brass lamp, sodium bulb lit warm orange, the only light on", colorHex: "#ffb347", heightM: 0.7, widthM: 0.32 });
  defineHeroProp("tangga_kayu", { kind: "prop", shape: "wooden A-frame step ladder", colorHex: "#8a6a42", heightM: 1.8, widthM: 0.5 });
  defineHeroProp("rak_sandal", { kind: "prop", shape: "wooden sandal rack, 2 tiers", colorHex: "#7a5a3a", heightM: 0.62, widthM: 0.9 });
  defineHeroProp("sandal_adi_biru", { kind: "sandal", shape: "blue Mint rubber flip-flops, child 0.15 m", colorHex: "#1c5fa8", heightM: 0.03, widthM: 0.15 });
  defineHeroProp("sandal_kang_udin_biru", { kind: "sandal", shape: "blue Mint rubber flip-flops, adult 0.27 m", colorHex: "#1c5fa8", heightM: 0.04, widthM: 0.27 });
  defineHeroProp("rehal_mushaf", { kind: "prop", shape: "Quran stand with green mushaf", colorHex: "#1e5a3a", heightM: 0.42, widthM: 0.26 });
  defineHeroProp("papan_pengumuman", { kind: "prop", shape: "wooden notice board", colorHex: "#7a5a3a", heightM: 1.75, widthM: 1.0 });
  defineHeroProp("jendela_atas", { kind: "prop", shape: "louvered clerestory window", colorHex: "#8a6a42", heightM: 0.4, widthM: 1.4 });
  defineHeroProp("mihrab", { kind: "prop", shape: "prayer niche", colorHex: "#e7dbcc", heightM: 2.2, widthM: 1.2 });
  defineHeroProp("ketapang", { kind: "plant", shape: "tiered ketapang tree", colorHex: "#3f7d33", heightM: 4.2, widthM: 2.7 });
  defineHeroProp("pagar_bambu", { kind: "prop", shape: "low bamboo fence", colorHex: "#c8a86a", heightM: 0.9, widthM: 14.0 });
  defineHeroProp("menara_musala", { kind: "building", shape: "minaret", colorHex: "#e7dbcc", heightM: 5.6, widthM: 0.8 });
  defineHeroProp("gubuk_jaga_sawah", { kind: "building", shape: "small bamboo field-watch hut, thatch roof", colorHex: "#c8a86a", heightM: 2.8, widthM: 1.9 });
  defineHeroProp("saluran_irigasi_kecil", { kind: "prop", shape: "small irrigation channel, dark water between earth banks", colorHex: "#1c2a30", heightM: 0.25, widthM: 1.2 });
  defineHeroProp("warung_rokok_pinggir", { kind: "building", shape: "small roadside cigarette stall, closed at dawn, unlit", colorHex: "#7a5a3a", heightM: 2.1, widthM: 2.0 });
  defineHeroProp("lampu_petromak_gubuk", { kind: "prop", shape: "brass pressure lamp in the field hut, dim flame", colorHex: "#ff9a3c", heightM: 0.3, widthM: 0.18 });

  const sky = createSkyRig(root, { shadowRange: 28, withClouds: false });
  sky.sky.name = "light_cool_langit_subuh_biru"; // rolled light pair (cool) — langit subuh biru, dari ATAS

  const wStreet = new THREE.Group();
  wStreet.name = "musala_subuh";
  root.add(wStreet);

  // Far field: never bare fog (L122) — sawah silhouettes (SITE_PLAN).
  wStreet.add(createHorizonEnvironment({
    key: "lembar_hor",
    biome: "forest_valley",
    assets,
    center: [0, 0, -12],
    baseY: -0.18,
    outerRadius: 200,
    setting: "kampung sawah pematang subuh",
    farField: { theme: "sawah", landmarks: ["teras_sawah", "kelapa", "minaret"] },
  }));

  // ------------------------------------------------------- musala pavilion ---
  // Bespoke open pavilion — geometri SAMA dengan Ep1 (reuse set):
  // footprint x 1,7..8,7, z -20,5..-14,0; pusat [5,2, 0, -17,5].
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
  // band (koreksi 2). Bukaan x 2,9..7,5, y 0..2,0.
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
  // Door leaves: SATU daun terbuka lebar (bersandar di flank timur),
  // SATU daun setengah terbuka (ajar ~30°) — S1 "pintu terbuka
  // sedikit", S25 pintu berderit terbuka saat Bu Ratna muncul.
  const leafE = box(0.05, 2.0, 0.95, woodMat("pintu_timur", "#7a5a3a", "#4a3018", 0.75));
  leafE.position.set(7.45, 1.0, -13.75);
  leafE.rotation.y = 1.1;
  musala.add(leafE);
  const leafW = box(0.05, 2.0, 0.95, woodMat("pintu_barat", "#7a5a3a", "#4a3018", 0.75));
  leafW.position.set(3.05, 1.0, -13.9);
  leafW.rotation.y = -0.5;
  musala.add(leafW);

  // --- roof: gable, ridge along X at z -17,25, eaves y 3,05, ridge 4,4
  const roofMat = roofTileMat("atap");
  for (const s of [-1, 1]) {
    const slope = box(7.6, 0.08, 4.0, roofMat);
    slope.position.set(5.2, 3.72, -17.25 + s * 1.85);
    slope.rotation.x = s * 0.58;
    musala.add(slope);
  }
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
  const domeMat = makePBRMat({ key: "lembar_dome", color: "#2e5a4a", metalness: 0.4, roughness: 0.35 });
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.45, 0.35, 14), plasterMat("dome_drum", "#e7dbcc"));
  drum.position.set(5.2, 4.45, -17.25);
  drum.castShadow = true;
  musala.add(drum);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.48, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), domeMat);
  dome.position.set(5.2, 4.62, -17.25);
  dome.castShadow = true;
  musala.add(dome);
  const finial = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.3, 8), makePBRMat({ key: "lembar_finial", color: "#c9a227", metalness: 1.0, roughness: 0.25 }));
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
  const menaraTop = new THREE.Mesh(new THREE.ConeGeometry(0.62, 1.0, 4), makePBRMat({ key: "lembar_menara_top", color: "#2e5a4a", roughness: 0.8 }));
  menaraTop.position.y = 6.1;
  menaraTop.rotation.y = Math.PI / 4;
  menaraTop.castShadow = true;
  menara.add(menaraTop);
  menara.position.set(9.4, 0, -20.0);
  musala.add(menara);
  wStreet.add(musala);
  log("musala pavilion built, centre:", MUSALA_POS);

  // --- dawn-blue glow behind the high windows (biru subuh tipis,
  // dari langit — bidang tipis DI LUAR jendela, bukan sumber cahaya
  // dari tanah; cahaya hidupnya = directional sunEl 12 di update()).
  const dawnGlowMat = new THREE.MeshBasicMaterial({ color: "#7a90c8", transparent: true, opacity: 0.45, side: THREE.DoubleSide });
  for (const z of [-16.2, -18.6]) {
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.7), dawnGlowMat);
    glow.position.set(8.78, 2.45, z);
    glow.rotation.y = Math.PI / 2;
    musala.add(glow);
  }
  const glowS = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.4), dawnGlowMat);
  glowS.position.set(JENDELA_POS[0], JENDELA_POS[1], -13.93);
  musala.add(glowS);

  // ------------------------------------------------------------- halaman ---
  // Yard: packed earth x -6..12, z -11..-3 + stone path + grass fringe.
  const halaman = new THREE.Group();
  halaman.name = "halaman_musala";
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(18, 8), earthMat("halaman"));
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(3.0, 0.0, -7.0);
  ground.receiveShadow = true;
  halaman.add(ground);
  const pathMat = tileMat("jalan_batu", "#9a938a", "#7a7268");
  for (let i = 0; i < 4; i++) {
    const slab = box(1.6, 0.04, 1.4, pathMat);
    slab.position.set(3.2, 0.02, -4.6 - i * 1.5);
    slab.receiveShadow = true;
    halaman.add(slab);
  }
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
  const ketapang = createKetapang("halaman");
  ketapang.position.set(-2.5, 0, -5.0);
  ketapang.name = "ketapang";
  halaman.add(ketapang);
  const papan = createPapanPengumuman("halaman");
  papan.position.set(5.6, 0, -4.2);
  papan.rotation.y = -0.35;
  papan.name = "papan_pengumuman";
  halaman.add(papan);
  wStreet.add(halaman);
  void HALAMAN_POS;
  void SERAMBI_POS;
  void PINTU_POS;

  // ------------------------------------------- neighbour house (west only) ---
  // Sawah di timur (edgeRight sawah — TIDAK ADA rumah timur; dunia
  // baru, bukan copy Ep1 yang punya rumah timur).
  const rumahBarat = createModularBuilding({
    key: "lembar_rumah_barat",
    kind: "house_1f_classic",
    assets,
    seed: 876901,
    wallCol: "#d8cfae",
    accentCol: "#5a4a3a",
    roofCol: "#8a4c34",
  });
  rumahBarat.position.set(-6.5, 0, -19);
  rumahBarat.rotation.y = Math.PI / 2;
  rumahBarat.name = "rumah_tetangga_barat";
  wStreet.add(rumahBarat);

  // ------------------------------------------- site plan integration ---
  // SITE_PLAN literals, verbatim (scripts/plan_site.mjs, seed 876998,
  // kampung_sawah_pematang). Street = jalan kampung DI DEPAN halaman
  // (selatan); grup di-offset +32 m di z (local z -29..+29 -> world
  // +3..+61, di belakang semua kamera yang menghadap utara) dan +3,2 m
  // di x supaya jalan bertemu gapura gap / jalan batu (x 3,2). Vista
  // OPEN (SITE_PLAN.md) — TIDAK ADA vista house; ujung utara terbuka
  // ke far-field sawah.
  const street = createVillageStreet({
    key: "street_lembar_yang_robek",
    assets,
    archetype: "ks_kampung_sawah_pematang_76998",
    seed: 876998,
    lengthM: 58,
    alleyWidthM: 3.6,
    layout: "variable_width",
    edgeLeft: "houses",
    edgeRight: "sawah",
    reserveHeroLot: { side: "left", z: -11.5, width: 6.2 },
    site: SITE_PLAN,
  });
  street.group.position.set(3.2, 0, 32);
  wStreet.add(street.group);
  log("street built:", street.group.name, "site:", SITE_PLAN.typology, SITE_PLAN.street.layout);

  // Signatures — "only here" features (SITE_PLAN.md): geografi kampung
  // di tepi sawah; preseden Ep1 (gapura/bale/toga = geografi, bukan
  // subjek shot). Gubuk + petromak di tepi sawah timur halaman;
  // saluran irigasi di tepi timur halaman; warung di tepi jalan
  // selatan dekat gerbang.
  const sigGubuk = createGubukJagaSawah("sawah");
  sigGubuk.name = "sig_gubuk_jaga_sawah";
  sigGubuk.position.set(9.5, 0, -6.5);
  sigGubuk.rotation.y = -0.4;
  wStreet.add(sigGubuk);
  // Rolled light pair (warm): petromak di dalam gubuk — nyala redup
  // (PointLight 0,12, jarak 3,5 m: HANYA menerangi gubuk).
  const petromak = createPetromak("gubuk");
  petromak.name = "light_warm_lampu_petromak_gubuk";
  petromak.position.set(9.5, 1.6, -6.5);
  wStreet.add(petromak);
  const petromakLight = new THREE.PointLight("#ff9a3c", 0.12, 3.5, 1.6);
  petromakLight.position.set(9.5, 1.6, -6.5);
  petromakLight.name = "light_warm_petromak_point";
  wStreet.add(petromakLight);

  const sigIrigasi = createSaluranIrigasi("sawah");
  sigIrigasi.name = "sig_saluran_irigasi_kecil";
  sigIrigasi.position.set(10.4, 0, -7.0);
  wStreet.add(sigIrigasi);

  const sigWarung = createWarungRokok("pinggir");
  sigWarung.name = "sig_warung_rokok_pinggir";
  sigWarung.position.set(7.8, 0, -1.2);
  sigWarung.rotation.y = -0.5;
  wStreet.add(sigWarung);

  // ------------------------------------------------------- aula dressing ---
  // Sajadah rows (koreksi 7): baris 1 z -15,9 (3 matras); baris 2
  // z -17,4 (2 matras — kolom tengah diganti sajadah imam).
  const sajadahGroup = new THREE.Group();
  sajadahGroup.name = "sajadah";
  const sajadahCols = ["#2e5a4a", "#5a2e3e", "#2e4a6a"];
  for (let c = 0; c < 3; c++) {
    const s = createSajadah(`aula_0_${c}`, sajadahCols[c % 3], "#c9a227");
    s.position.set(3.4 + c * 1.8, 0.1, -15.9);
    s.rotation.y = Math.PI;
    sajadahGroup.add(s);
  }
  for (const [c, x] of [[0, 3.4], [2, 7.0]] as const) {
    const s = createSajadah(`aula_1_${c}`, sajadahCols[(1 + c) % 3], "#c9a227");
    s.position.set(x, 0.1, -17.4);
    s.rotation.y = Math.PI;
    sajadahGroup.add(s);
  }
  wStreet.add(sajadahGroup);
  // Sajadah imam (Z4, depan mihrab) + lembar di bawah ujungnya.
  const sajadahImam = createSajadahImam("imam");
  sajadahImam.position.set(SAJADAH_IMAM_POS[0], SAJADAH_IMAM_POS[1], SAJADAH_IMAM_POS[2]);
  sajadahImam.rotation.y = Math.PI; // kepala ke mihrab (utara)
  sajadahImam.name = "sajadah_imam";
  wStreet.add(sajadahImam);
  const lembar = createLembarArisan("robek");
  lembar.position.set(LEMBAR_POS[0], LEMBAR_POS[1], LEMBAR_POS[2]);
  lembar.rotation.y = 0.15; // sedikit miring — diselipkan buru-buru
  lembar.name = "lembar_arisan";
  wStreet.add(lembar);
  // HP MATI 3D — HANYA S18 (macro HP di tangan Kang Udin, target
  // kamera S18 = [KANG_UDIN_POS, y 1,0]); di S19/S20 HP dipegang =
  // HeldProp 2D HP_HP_PROP (handoff, seperti lembar).
  const hpMati = createHpMati("udin");
  hpMati.position.set(KANG_UDIN_POS[0] + 0.08, 0.98, KANG_UDIN_POS[2] + 0.12);
  hpMati.rotation.set(-0.4, 0.3, 0.1); // layar menghadap kamera (selatan)
  hpMati.name = "hp_mati";
  wStreet.add(hpMati);
  // Rehal + mushaf near the mihrab.
  const rehal = createRehal("aula");
  rehal.position.set(4.0, 0.1, -19.6);
  rehal.rotation.y = 0.3;
  rehal.name = "rehal_mushaf";
  wStreet.add(rehal);

  // --- kotak amal: lemari kecil + kotak TERBUKA KOSONG (koreksi 4)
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
  kotak.rotation.y = -0.35; // angled so the open lid + empty inside read from S9/S10
  kotak.name = "kotak_amal";
  wStreet.add(kotak);

  // --- tangga di dinding timur (koreksi 5) + lampu gantung sodium
  const tangga = createTanggaKayu("sudut");
  tangga.position.set(8.2, 0, -18.8);
  tangga.rotation.y = -0.2;
  tangga.name = "tangga_kayu";
  wStreet.add(tangga);
  const lampu = createLampuGantungSodium("aula");
  lampu.position.set(LAMPU_POS[0], LAMPU_POS[1] + 0.14, LAMPU_POS[2]); // bohlam tepat di LAMPU_POS y 2,6 (koreksi 6)
  lampu.name = "lampu_musala";
  wStreet.add(lampu);
  // SATU-SATUNYA cahaya interior: sodium PointLight DI ATAS (y 2,6).
  const sodiumLight = new THREE.PointLight("#ffa030", 2.5, 12, 1.6);
  sodiumLight.position.set(LAMPU_POS[0], LAMPU_POS[1], LAMPU_POS[2]);
  sodiumLight.name = "light_sodium_musala";
  wStreet.add(sodiumLight);

  // --- rak sandal di dekat pintu serambi (sisi barat bukaan)
  const rak = createRakSandal("serambi");
  rak.position.set(2.15, 0.12, -13.7);
  rak.rotation.y = Math.PI / 2;
  rak.name = "rak_sandal";
  wStreet.add(rak);

  // --- sandal: Adi (anak 0,15 m) + Kang Udin (dewasa) — Mint GLB biru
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
      const fb = new THREE.Group();
      const soleMat = makePBRMat({ key: `lembar_sandal_fb_${i}`, color: "#1c5fa8", roughness: 0.8 });
      const sole = box(0.06, 0.012, 0.15, soleMat);
      sole.position.y = 0.006;
      fb.add(sole);
      const strapMat = makePBRMat({ key: `lembar_sandal_fb_strap_${i}`, color: "#12294a", roughness: 0.8 });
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
  const sandalUdin = new THREE.Group();
  sandalUdin.name = "sandal_kang_udin_biru";
  for (let i = 0; i < 2; i++) {
    const one = placeCC0Model(assets.glbs.flipflops, {
      pos: [2.15 - 0.14 + i * 0.28, 0.12, -12.2],
      targetHeight: 0.05, rotY: (i - 1) * 0.05, castShadow: true, receiveShadow: true,
      label: `sandal_kang_udin_biru_${i + 1}`,
    });
    one.name = `sandal_kang_udin_biru_${i + 1}`;
    if (!assets.glbs.flipflops) {
      const fb = new THREE.Group();
      const soleMat = makePBRMat({ key: `lembar_sandal_udin_fb_${i}`, color: "#1c5fa8", roughness: 0.8 });
      const sole = box(0.09, 0.012, 0.27, soleMat);
      sole.position.y = 0.006;
      fb.add(sole);
      fb.position.set(2.15 - 0.14 + i * 0.28, 0.12, -12.2);
      sandalUdin.add(fb);
    } else {
      sandalUdin.add(one);
    }
  }
  wStreet.add(sandalUdin);

  // ------------------------------------------- explicit dawn-blue shafts ----
  // Biru subuh tipis HANYA dari jendela ATAS (bukan dari tanah):
  // shaft A dari pita kisi selatan [5,2, 2,2, -14,0] ke lantai serambi;
  // shaft B dari jendela tinggi timur ke lantai aula. Opacity 0,15
  // (TIPIS — subuh, bukan siang). bottomY >= 0,17 (gate
  // qa_light_above_only: bottomY = cy - cos(rx)*((w/2)*|sin rz| +
  // (h/2)*|cos rz|) — A: 1,1-0,825*(0,069+1,057)=0,17; B: 1,25-(0,141+0,908)=0,20).
  const rayTex = ctex("lembar_ray_biru", 64, 256, (g) => {
    const grad = g.createLinearGradient(0, 0, 64, 0);
    grad.addColorStop(0, "rgba(122,144,200,0)");
    grad.addColorStop(0.5, "rgba(122,144,200,0.75)");
    grad.addColorStop(1, "rgba(122,144,200,0)");
    g.fillStyle = grad;
    g.fillRect(0, 0, 64, 256);
  });
  const dawnShafts = new THREE.Group();
  dawnShafts.name = "dawn_shafts";
  const shaftDefs: [number, number, number, number, number, number][] = [
    [5.0, 1.1, -13.3, 0.0, -0.6, 0.28],
    [7.9, 1.25, -16.2, 0.0, 0.0, 0.6],
  ];
  for (const [x, y, z, ry, rx, rz] of shaftDefs) {
    const shaft = new THREE.Mesh(
      new THREE.PlaneGeometry(0.5, 2.2),
      new THREE.MeshBasicMaterial({ map: rayTex, transparent: true, opacity: 0.15, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }),
    );
    shaft.position.set(x, y, z);
    shaft.rotation.set(rx, ry, rz);
    dawnShafts.add(shaft);
  }
  wStreet.add(dawnShafts);

  // ---------------------------------------------------------- atmosphere ----
  const atmo = createMoodAtmosphere(
    wStreet,
    { x: [-8, 12], y: [0, 4], z: [-22, -2] },
    [
      { kind: "sunlit_dust", count: 36, color: "#ffa030", opacity: 0.35, size: 0.04, speed: 0.12, minY: 0.5, maxY: 3.0 },
      { kind: "ground_mist", count: 6, color: "#1a2038", opacity: 0.06, size: 2.4, speed: 0.08, minY: 0.08, maxY: 0.6 },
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
    const uShot = clamp01((f - shot.a) / Math.max(1, shot.b - shot.a));

    // --- lighting: SATU profil subuh gelap (sodium hangat di tengah
    // gelap biru — env redup, kabut tipis gelap, biru subuh dingin
    // redup dari timur, bintang samar). TIDAK ADA god rays built-in
    // (opacity 0) — malam bukan siang; biru subuh = shaft eksplisit.
    const mood = synthesizeMoodRecipe(SUBUH);
    const profileOverride = {
      ...mood.profile,
      envIntensity: 0.35,
      fog: { ...mood.profile.fog, density: 0.008, color: "#0e0c14" },
      sun: { ...mood.profile.sun, color: "#7a90c8", intensity: 0.3 },
      hemi: { ...mood.profile.hemi, skyColor: "#2a3a66", groundColor: "#1a140e", intensity: 0.35 },
      scatter: { ...mood.profile.scatter, stars: 0.4, sunGlowCol: "#7a90c8" },
    };
    const sunDir = applyPBRShotLighting(sky, shotId, light, camSpec, cam, scene, {
      gl,
      hdriKey: "night",
      hdriTex: assets.hdris.night,
      profileOverride,
      sunMode: "world",
      godRaysAnchor: "world",
      sunAz: 90, // subuh di TIMUR, di ATAS (el 12 > 0)
      sunEl: 12,
      godRaysOpacity: 0,
      godRaysShimmer: 0.18,
      godRaysTime: t,
      sunFlareOpacity: 0.08,
      hideClouds: true,
    });

    // --- visibility groups (L090 anti-collapse)
    musala.visible = true;
    halaman.visible = true;
    sajadahGroup.visible = true;
    sajadahImam.visible = true;
    rehal.visible = true;
    lemari.visible = true;
    kotak.visible = true;
    tangga.visible = true;
    lampu.visible = true;
    rak.visible = true;
    sandalAdi.visible = true;
    sandalUdin.visible = true;
    dawnShafts.visible = true;
    mihrab.visible = true;
    jendela.visible = true;
    menara.visible = true;
    pagar.visible = true;
    ketapang.visible = true;
    papan.visible = true;
    // [LEMBAR_HANDOFF] Lembar 3D HANYA di S12/S13/S16 (macro/prop-only).
    // Di shot lain lembar dipegang = HeldProp 2D; kalau 3D tidak
    // digating, ada DUA lembar dalam satu frame (S14–S15/S17).
    // [LEMBAR_S16_FLOOR] Di S16 kertas DILETAKKAN di lantai (celah antar
    // baris sajadah [5,2, -16,65], di bawah lampu) untuk dibaca — TERBUKA
    // PENUH (kop + RATNA + lingkaran merah terbaca); di S12/S13 kertas
    // tetap setengah terselip di bawah sajadah (LEMBAR_POS).
    lembar.visible = shotId === 12 || shotId === 13 || shotId === 16;
    if (shotId === 16) {
      lembar.position.set(5.2, 0.11, -16.65);
      lembar.rotation.y = 0.15;
    } else {
      lembar.position.set(LEMBAR_POS[0], LEMBAR_POS[1], LEMBAR_POS[2]);
      lembar.rotation.y = 0.15;
    }
    // [HP_HANDOFF] HP 3D HANYA di S18 (macro); S19/S20 = HeldProp 2D.
    hpMati.visible = shotId === 18;
    // Lampu sodium selalu menyala; petromak gubuk nyala redup (0,12).
    sodiumLight.intensity = 2.5;
    petromakLight.intensity = 0.12;

    // --- actors
    const lightAngle = cardLightAngle(sunDir, new THREE.Vector3());
    const shotStartSec = shot.a / FPS;
    const mk = createMakeHero({ t, shotStartSec, fps: FPS, lightAngle });
    // LIP WIRING (qa_lipsync static check): mouthOverride + Pool-key
    // wiring lives in the SHARED createMakeHero (src/core/hero.ts) —
    // it passes opts.lip.mouth as mouthOverride and puts opts.lip.key
    // in the actor cache key (L034/L036). This world.ts delegates to
    // it via lip: below, so the mouth genuinely moves. Narrator = VO
    // (lip null untuk semua aktor — L119: narator TIDAK PERNAH
    // menggerakkan mulut siapa pun).
    // IDLE BREATH (V3.3 ZERO_STASIS static check): breathing lives in
    // the SHARED createMakeHero (src/core/hero.ts — idleBreath(t, seed)
    // for every actor), so every listener genuinely breathes.
    const actors: ActorPlace[] = [];

    // NOTE (qa_cast_gender): lip di-inline per mk() call, BUKAN const
    // bersama — const bersama menaruh literal speaker yang jendelanya
    // 500 karakter menabrak outfit mk shot 1, sehingga gate salah
    // mengikat speaker ke outfit yang salah. Tiap mk() mengikat speaker
    // ke outfitnya sendiri, persis di sebelah literal speaker.

    // Helper: Adi + Kang Udin jongkok (mode "crouch") saat mencari.
    const crouchAdi = (
      lip: ReturnType<typeof speechLipAt> | null,
      opts: { pose?: "idle" | "point" | "two_hand_hold"; expr?: "nervous" | "neutral" | "pained"; prop?: "tasbih" | "lembar" | null; x?: number; z?: number } = {},
    ) =>
      mk("adi", opts.x ?? ADI_POS[0], opts.z ?? ADI_POS[2], OUTFIT_ADI, {
        steps: [{ afterSec: 0, pose: opts.pose ?? "idle", expr: opts.expr ?? "neutral" }],
        prop: opts.prop === "tasbih" ? TASBIH_HP_PROP as never : opts.prop === "lembar" ? LEMBAR_HP_PROP as never : null,
        propHand: "right",
        lip,
        mode: "crouch",
        facing: "front",
      });
    const crouchUdin = (
      lip: ReturnType<typeof speechLipAt> | null,
      opts: { pose?: "idle" | "point" | "two_hand_hold" | "gossip_whisper"; expr?: "nervous" | "neutral" | "pained"; prop?: "senter" | "lembar" | "hp" | null; x?: number; z?: number } = {},
    ) =>
      mk("kang_udin", opts.x ?? KANG_UDIN_POS[0], opts.z ?? KANG_UDIN_POS[2], OUTFIT_KANG_UDIN, {
        steps: [{ afterSec: 0, pose: opts.pose ?? "idle", expr: opts.expr ?? "neutral" }],
        prop: opts.prop === "senter" ? SENTER_HP_PROP as never : opts.prop === "lembar" ? LEMBAR_HP_PROP as never : opts.prop === "hp" ? HP_HP_PROP as never : null,
        propHand: "right",
        lip,
        mode: "crouch",
        facing: "front",
      });

    if (shotId === 1) {
      // HOOK: Kang Udin + Adi menyelinap MASUK lewat pintu (L1).
      // Keduanya berjalan pelan ke utara (ke arah kamera di mihrab);
      // Kang Udin di depan, Adi di belakang. NOL tulisan f0–90.
      const uPos = locomotionPhase([4.0, -11.0], [4.3, -13.2], uShot, 0.55);
      actors.push(mk("kang_udin", uPos.x, uPos.z, OUTFIT_KANG_UDIN, {
        steps: [{ afterSec: 0, pose: "idle", expr: "nervous" }],
        prop: null, lip: speechLipAt(t, WORDS, "kang_udin"), mode: "walk", facing: "front", phase: uPos.phase,
      }));
      const aPos = locomotionPhase([4.4, -11.8], [4.7, -13.9], uShot, 0.55);
      actors.push(mk("adi", aPos.x, aPos.z, OUTFIT_ADI, {
        steps: [{ afterSec: 0, pose: "idle", expr: "nervous" }],
        prop: null, lip: null, mode: "walk", facing: "front", phase: aPos.phase,
      }));
    } else if (shotId === 2) {
      // Wide aula gelap (L2a, narator VO) — keduanya baru masuk, di
      // tengah aula, menoleh ke lampu.
      actors.push(mk("kang_udin", 4.3, -13.6, OUTFIT_KANG_UDIN, {
        steps: [{ afterSec: 0, pose: "idle", expr: "nervous" }],
        prop: null, lip: null, facing: "front",
      }));
      actors.push(mk("adi", 4.7, -14.4, OUTFIT_ADI, {
        steps: [{ afterSec: 0, pose: "idle", expr: "nervous" }],
        prop: null, lip: null, facing: "front",
      }));
    } else if (shotId === 3) {
      // Lampu gantung (L2b VO) — NO actors (prop-only).
    } else if (shotId === 4) {
      // Adi CU recall (L3, narator VO) — tasbih di genggaman terangkat
      // ke cahaya lampu.
      actors.push(mk("adi", ADI_POS[0], ADI_POS[2], OUTFIT_ADI, {
        steps: [{ afterSec: 0, pose: "two_hand_hold", expr: "neutral" }],
        prop: TASBIH_HP_PROP as never, propHand: "right", lip: null, facing: "front",
      }));
    } else if (shotId === 5) {
      // Kang Udin MCU (L4a) — menunduk, senter MATI di tangan.
      actors.push(mk("kang_udin", KANG_UDIN_POS[0], KANG_UDIN_POS[2], OUTFIT_KANG_UDIN, {
        steps: [{ afterSec: 0, pose: "idle", expr: "nervous" }],
        prop: SENTER_HP_PROP as never, propHand: "right", lip: speechLipAt(t, WORDS, "kang_udin"), facing: "front",
      }));
    } else if (shotId === 6) {
      // Two-shot (L4b) — Kang Udin menoleh ke Adi; Adi mengangguk.
      actors.push(mk("kang_udin", KANG_UDIN_POS[0], KANG_UDIN_POS[2], OUTFIT_KANG_UDIN, {
        steps: [{ afterSec: 0, pose: "idle", expr: "nervous" }],
        prop: SENTER_HP_PROP as never, propHand: "right", lip: speechLipAt(t, WORDS, "kang_udin"), facing: "front",
      }));
      actors.push(mk("adi", ADI_POS[0], ADI_POS[2], OUTFIT_ADI, {
        steps: [{ afterSec: 0, pose: "idle", expr: "neutral" }],
        prop: null, lip: null, facing: "front",
      }));
    } else if (shotId === 7) {
      // Adi MCU lega (L5) — menatap Kang Udin.
      actors.push(mk("adi", ADI_POS[0], ADI_POS[2], OUTFIT_ADI, {
        steps: [{ afterSec: 0, pose: "idle", expr: "neutral" }],
        prop: null, lip: speechLipAt(t, WORDS, "adi"), facing: "front",
      }));
      actors.push(mk("kang_udin", KANG_UDIN_POS[0], KANG_UDIN_POS[2], OUTFIT_KANG_UDIN, {
        steps: [{ afterSec: 0, pose: "idle", expr: "neutral" }],
        prop: null, lip: null, facing: "front",
      }));
    } else if (shotId === 8) {
      // Wide pencarian (L6, narator VO) — keduanya JONGKOK memeriksa
      // sudut-sudut aula, senter mati di tangan Kang Udin. Kang Udin
      // di sisi barat, Adi di tengah (dekat sajadah imam); kotak amal
      // di dinding timur TIDAK dicari di sini (fokus S9–S10).
      actors.push(crouchUdin(null, { expr: "neutral", prop: "senter", x: 4.0, z: -15.5 }));
      actors.push(crouchAdi(null, { expr: "neutral", x: 4.6, z: -16.5 }));
    } else if (shotId === 9) {
      // Kang Udin jongkok di kotak amal (L7a) — membuka tutupnya pelan.
      // DI DINDING TIMUR [7,45, -15,5] (kotak di [7,9, -15,5]) — kamera
      // S9 custom dari barat-daya; staging HARUS di sini, bukan di
      // KANG_UDIN_POS (kamera S9 tidak lagi berjangkar di sana).
      // Pose gossip_whisper (integrasi 2026-12-11 MUS): L7 DIBISIKKAN
      // "[whispers] Kotak amal udah kosong dari kemarin" — tangan kanan
      // ke mulut, konspirasi di musala gelap; pose ke-2 dari 3 yang
      // memenuhi [V3_CRAFT_HARD_GATE:ACTING_VARIETY] (>= 3).
      actors.push(crouchUdin(speechLipAt(t, WORDS, "kang_udin"), { pose: "gossip_whisper", expr: "nervous", x: 7.45, z: -15.5 }));
    } else if (shotId === 10) {
      // MACRO kotak amal kosong (L7b VO) — NO actors (prop-only).
    } else if (shotId === 11) {
      // Adi CU jongkok menunjuk (L8a) — mata membesar, menunjuk ke
      // arah sajadah imam.
      actors.push(crouchAdi(speechLipAt(t, WORDS, "adi"), { pose: "point", expr: "neutral" }));
    } else if (shotId === 12) {
      // MACRO tangan angkat sajadah (L8b VO) — NO actors (prop-only:
      // sajadah imam terangkat + lembar menyembul).
    } else if (shotId === 13) {
      // MACRO lembar di bawah sajadah (L9a VO) — NO actors (prop-only).
    } else if (shotId === 14) {
      // Adi CU jongkok menarik lembar (L9b VO) — dua tangan, benda rapuh.
      actors.push(crouchAdi(null, { pose: "two_hand_hold", expr: "neutral", prop: "lembar" }));
    } else if (shotId === 15) {
      // Kang Udin CU gasps (L10a) — mengambil lembar dari Adi,
      // membaca di bawah cahaya lampu.
      actors.push(mk("kang_udin", KANG_UDIN_POS[0], KANG_UDIN_POS[2], OUTFIT_KANG_UDIN, {
        steps: [{ afterSec: 0, pose: "two_hand_hold", expr: "shock" }],
        prop: LEMBAR_HP_PROP as never, propHand: "right", lip: speechLipAt(t, WORDS, "kang_udin"), facing: "front",
      }));
    } else if (shotId === 16) {
      // MACRO lembar arisan (L10b VO) — NO actors (prop-only: lembar
      // 3D diletakkan di lantai di bawah lampu untuk dibaca).
    } else if (shotId === 17) {
      // Two-shot (L11 VO) — lembar dipegang Kang Udin di antara mereka.
      actors.push(mk("kang_udin", KANG_UDIN_POS[0], KANG_UDIN_POS[2], OUTFIT_KANG_UDIN, {
        steps: [{ afterSec: 0, pose: "two_hand_hold", expr: "neutral" }],
        prop: LEMBAR_HP_PROP as never, propHand: "right", lip: null, facing: "front",
      }));
      actors.push(mk("adi", ADI_POS[0], ADI_POS[2], OUTFIT_ADI, {
        steps: [{ afterSec: 0, pose: "idle", expr: "neutral" }],
        prop: null, lip: null, facing: "front",
      }));
    } else if (shotId === 18) {
      // MACRO HP di tangan (L12a+b) — Kang Udin mengeluarkan HP,
      // menekan tombol berkali-kali; layar tetap HITAM (HP 3D di
      // tangan, digating hanya S18 — lihat [HP_HANDOFF]).
      actors.push(mk("kang_udin", KANG_UDIN_POS[0], KANG_UDIN_POS[2], OUTFIT_KANG_UDIN, {
        steps: [{ afterSec: 0, pose: "idle", expr: "nervous" }],
        prop: null, lip: speechLipAt(t, WORDS, "kang_udin"), facing: "front",
      }));
    } else if (shotId === 19) {
      // Kang Udin CU "HP saya..." (L12b) — menatap HP yang tak menyala.
      actors.push(mk("kang_udin", KANG_UDIN_POS[0], KANG_UDIN_POS[2], OUTFIT_KANG_UDIN, {
        steps: [{ afterSec: 0, pose: "idle", expr: "nervous" }],
        prop: HP_HP_PROP as never, propHand: "right", lip: speechLipAt(t, WORDS, "kang_udin"), facing: "front",
      }));
    } else if (shotId === 20) {
      // Kang Udin CU "mati." (L12c, 4,7 dtk) — slow push, HP mati di tangan.
      actors.push(mk("kang_udin", KANG_UDIN_POS[0], KANG_UDIN_POS[2], OUTFIT_KANG_UDIN, {
        steps: [{ afterSec: 0, pose: "idle", expr: "pained" }],
        prop: HP_HP_PROP as never, propHand: "right", lip: speechLipAt(t, WORDS, "kang_udin"), facing: "front",
      }));
    } else if (shotId === 21) {
      // Adi CU dilema (L13a) — menatap lembar, lalu pintu; lembar di tangan.
      // Pose shrug (integrasi 2026-12-11 MUS): bahu terangkat, "bawa atau
      // tinggal?" — ketidakpastian moral dibaca di bahu, bukan cuma di
      // wajah; pose ke-3 dari 3 yang memenuhi [ACTING_VARIETY] (>= 3).
      // Lembar tetap di tangan kanan (HeldProp 2D menempel tangan yang
      // terangkat — dibaca sebagai lembar ikut terangkat saat mengangkat bahu).
      actors.push(mk("adi", ADI_POS[0], ADI_POS[2], OUTFIT_ADI, {
        steps: [{ afterSec: 0, pose: "shrug", expr: "pained" }],
        prop: LEMBAR_HP_PROP as never, propHand: "right", lip: speechLipAt(t, WORDS, "adi"), facing: "front",
      }));
    } else if (shotId === 22) {
      // Adi CU menoleh ke pintu (L13b) — lembar di tangan.
      actors.push(mk("adi", ADI_POS[0], ADI_POS[2], OUTFIT_ADI, {
        steps: [{ afterSec: 0, pose: "idle", expr: "pained" }],
        prop: LEMBAR_HP_PROP as never, propHand: "right", lip: speechLipAt(t, WORDS, "adi"), facing: "front",
      }));
    } else if (shotId === 23) {
      // Adi CU menatap kamera (L14, CELAH 2) — fourth wall, lembar di tangan.
      actors.push(mk("adi", ADI_POS[0], ADI_POS[2], OUTFIT_ADI, {
        steps: [{ afterSec: 0, pose: "idle", expr: "neutral" }],
        prop: LEMBAR_HP_PROP as never, propHand: "right", lip: speechLipAt(t, WORDS, "adi"), facing: "front",
      }));
    } else if (shotId === 24) {
      // CU tangan melipat + masuk saku (L15 VO) — Adi, lembar di tangan.
      actors.push(mk("adi", ADI_POS[0], ADI_POS[2], OUTFIT_ADI, {
        steps: [{ afterSec: 0, pose: "two_hand_hold", expr: "neutral" }],
        prop: LEMBAR_HP_PROP as never, propHand: "right", lip: null, facing: "front",
      }));
    } else if (shotId === 25) {
      // Pintu + Bu Ratna push-in (L16) — Bu Ratna di ambang pintu;
      // Adi + Kang Udin membeku di dekat mihrab (ujung wide).
      // Pose arms_crossed (integrasi 2026-12-11 MUS): Bu Ratna BERDIRI
      // dengan lengan terlipat — stern, menantang, "kalian cari apa di
      // musala saya?" dibaca dari dada terlipat + dagu; pose ke-1 dari 3
      // yang memenuhi [V3_CRAFT_HARD_GATE:ACTING_VARIETY] (>= 3).
      actors.push(mk("bu_ratna", BU_RATNA_POS[0], BU_RATNA_POS[2], OUTFIT_BU_RATNA, {
        steps: [{ afterSec: 0, pose: "arms_crossed", expr: "stern" }],
        prop: null, lip: speechLipAt(t, WORDS, "bu_ratna"), facing: "front",
      }));
      actors.push(mk("adi", ADI_POS[0], ADI_POS[2], OUTFIT_ADI, {
        steps: [{ afterSec: 0, pose: "idle", expr: "shock" }],
        prop: LEMBAR_HP_PROP as never, propHand: "right", lip: null, facing: "front",
      }));
      actors.push(mk("kang_udin", KANG_UDIN_POS[0], KANG_UDIN_POS[2], OUTFIT_KANG_UDIN, {
        steps: [{ afterSec: 0, pose: "idle", expr: "shock" }],
        prop: null, lip: null, facing: "front",
      }));
    } else if (shotId === 26) {
      // Three-shot freeze (L17 VO) — ketiganya membeku, tidak bergerak.
      actors.push(mk("adi", ADI_POS[0], ADI_POS[2], OUTFIT_ADI, {
        steps: [{ afterSec: 0, pose: "idle", expr: "shock" }],
        prop: LEMBAR_HP_PROP as never, propHand: "right", lip: null, facing: "front",
      }));
      actors.push(mk("kang_udin", KANG_UDIN_POS[0], KANG_UDIN_POS[2], OUTFIT_KANG_UDIN, {
        steps: [{ afterSec: 0, pose: "idle", expr: "shock" }],
        prop: null, lip: null, facing: "front",
      }));
      actors.push(mk("bu_ratna", BU_RATNA_POS[0], BU_RATNA_POS[2], OUTFIT_BU_RATNA, {
        steps: [{ afterSec: 0, pose: "idle", expr: "stern" }],
        prop: null, lip: null, facing: "front",
      }));
    } else if (shotId === 27) {
      // Adi CU prediksi (L18 VO) — menatap kamera, lalu melirik pintu.
      actors.push(mk("adi", ADI_POS[0], ADI_POS[2], OUTFIT_ADI, {
        steps: [{ afterSec: 0, pose: "idle", expr: "neutral" }],
        prop: LEMBAR_HP_PROP as never, propHand: "right", lip: null, facing: "front",
      }));
    } else if (shotId === 28) {
      // FREEZE wide (sunyi) — tiga sosok di bawah satu lampu. Kang Udin
      // digeser ke [5,2, -16,8] (BUKAN KANG_UDIN_POS): dari kamera crane
      // halaman [0,5, -6,5], sightline ke [4,0, -16,8] melintasi daun
      // pintu barat ajar di [3,05, -13,9] — pre-viz pv_2200 membuktikan
      // Kang Udin TERTUTUP daun pintu. Di [5,2, ...] sightline bersih
      // (x 3,88 di bidang pintu, 0,83 m timur daun) + lemari sudah di
      // dinding timur. Adi tetap [4,6, -17,6], Bu Ratna di pintu.
      actors.push(mk("adi", ADI_POS[0], ADI_POS[2], OUTFIT_ADI, {
        steps: [{ afterSec: 0, pose: "idle", expr: "shock" }],
        prop: LEMBAR_HP_PROP as never, propHand: "right", lip: null, facing: "front",
      }));
      actors.push(mk("kang_udin", 5.2, -16.8, OUTFIT_KANG_UDIN, {
        steps: [{ afterSec: 0, pose: "idle", expr: "shock" }],
        prop: null, lip: null, facing: "front",
      }));
      actors.push(mk("bu_ratna", BU_RATNA_POS[0], BU_RATNA_POS[2], OUTFIT_BU_RATNA, {
        steps: [{ afterSec: 0, pose: "idle", expr: "stern" }],
        prop: null, lip: null, facing: "front",
      }));
    }

    stageScene(root, pool, actorsPool, fxsPool, cam, light, actors, []);
    return camSpec.look;
  };

  return { root, update: updateScene };
}
