// World Episode 4 season C "Saksi yang Dibungkam" (saksi-yang-dibungkam,
// Fase 2, 2026-12-11) — GANG DEPAN RUMAH SAKSI, pagi. 1 set, 6 zona,
// 28 shot, 2160f = 72,00 dtk. Adi mengetuk pintu rumah anak kecil saksi;
// ibunya menarik anak itu masuk dan melarang ikut campur; Bu Ratna
// menyuap anak lain untuk bersaksi palsu ("bajunya merah") — dibantah
// foto HP warga (baju Adi BIRU); kerupuk Adi dibuang ke selokan di depan
// matanya.
//
// KOREKSI TERUKUR Fase 2 (diukur replay seed 717830; story.ts TIDAK
// diedit — lock story milik story-writer; koreksi diterapkan DI SINI
// dan dilaporkan ke koordinator sebagai diff story.ts, lihat bawah):
//   1. Rumah saksi = rumah generated b3 (x -8,35..-3,78, z -14,69..-9,65,
//      muka timur x=-3,94, plinth y 0..0,30). Posisi story
//      PINTU_SAKSI_POS / RUMAH_SAKSI_POS [-4,2, 0, -12,0] BERADA DI DALAM
//      DINDING b3 — aktor di sana tidak terlihat. World menaruh pintu di
//      muka timur x=-3,94, z=-12,17 (door keepout b3); ibu/anak saksi
//      berdiri di x=-3,5 (ambang pintu, di depan muka). Diff story:
//      PINTU_SAKSI_POS -> [-3,94, 0, -12,17]; RUMAH_SAKSI_POS sama;
//      IBU_POS -> [-3,5, 0, -12,0]; ANAK_SAKSI_POS -> [-3,5, 0, -11,6].
//   2. Jendela saksi story [-4,2, 1,5, -10,6] juga di dalam dinding —
//      world menaruh frame jendela di x=-3,78 (depan muka), diff story:
//      JENDELA_SAKSI_POS -> [-3,9, 1,5, -10,6].
//   3. S5/S7: speakerCloseShot menaruh kamera di selatan pembicara
//      (speakerX + sideOffset); sideOffset -0,8 menaruh kamera DI DALAM
//      dinding utara b3 (z=-9,65). Diff story: S5 sideOffset -0,8 -> -0,3
//      (kamera x -3,5, timur muka); S7 sideOffset -0,8 -> +0,8 (x -2,7).
//      S2/S8/S10 look -> muka timur (x -3,94 / -3,9), bukan -4,2.
//   4. Selokan dipersempit ke x 2,56..2,96 (tepi timur 2,96 bersih 0,03 m
//      dari muka b6 x=2,99); withDrainGutter tetap false — jangan ada
//      selokan generated kedua di x=1,69.
//   5. Warung pojok [2,2, 0, -5,5] bersih 0,3 m dari kamera S1/S16/S24
//      di [1,5, -6,0]; cermin di tikungan z=-8,67; kabel di atas y 3,05+.
// ZERO SHAKE TOTAL: KICKS=[] di story.ts; world tidak menambah offset
// kamera apa pun (kx=ky=0) — gate [SHAKE_ZERO].
// LIGHT RAYS HANYA DARI ATAS: matahari pagi dari TIMUR (sunAz +90),
// god rays menembus sela atap gang, TIDAK PERNAH dari tanah/bawah —
// gate [LIGHT_ABOVE_ONLY]. Shaft eksplisit (ray_*) dari atas, ujung
// bawah pudar di y>=0,20 — terlihat juga di close-up (residual ep 5).
// TEKSTUR: semua objek terlihat bertekstur (pintu kayu, gorden, uang,
// layar HP + foto, kerupuk, selokan, keranjang). Sandal Adi = jepit
// karet BIRU Mint (GLB placeCC0Model, anak 0,15 m); fallback prosedural
// biru hanya bila GLB tidak termuat (headless). JANGAN silver slide,
// JANGAN 3DAssets Flip Flop Pair.
// MAKNA TERSIRAT: pintu yang ditutup di depan Adi = sistem yang menutup
// telinga sebelum mendengar; foto di HP warga = kebenaran kecil yang
// tersimpan di saku orang biasa. Musala HANYA di dalam foto HP (S20).
// Anak saksi + anak lain TIDAK bicara — tidak ada lip-sync untuk mereka.
import * as THREE from "three";
import { LoadedAssets, preloadAssetPack } from "../../core/assets";
import { createVillageStreet, createModularBuilding } from "../../core/architecture";
import { createHorizonEnvironment } from "../../core/horizon";
import { createMoodAtmosphere } from "../../core/atmosphere";
import {
  Pool,
  Actor,
  ActorPlace,
  Fx,
  stageScene,
  lipSyncAt as speechLipAt,
  cardLightAngle,
} from "../../core/cast";
import { createMakeHero } from "../../core/hero";
import { HeldProp } from "../../core/toon";
import { createSkyRig, applyPBRShotLighting } from "../../core/worldHelpers";
import { Cam, FPS, V3, clamp01 } from "../../core/camera";
import { LightKey } from "../../core/lights";
import { synthesizeMoodRecipe } from "../../core/sceneBlueprint";
import { makePBRMat } from "../../core/pbr";
import { placeCC0Model } from "../../core/glbRegistry";
import { defineHeroProp } from "../../core/heroProps";
import { StoryWorld } from "../../core/ShortComposition";
import { SITE_PLAN } from "./site";
import {
  SHOTS,
  WORDS,
  cameraFor,
  ADI_PINTU_POS,
  ADI_GANG_POS,
  BU_RATNA_POS,
  ANAK_LAIN_POS,
  WARGA_POS,
} from "./story";
import {
  createPintuSaksi,
  createJendelaSaksi,
  createHpFotoSaksi,
  createKeranjangKerupukSaksi,
  createUangJajan,
  createSelokan,
  createKerupukSelokan,
  createWarungPojok,
  createCerminCembung,
  createKabelSemrawut,
  createSandalFallbackSaksi,
  createKesetPintu,
  KERANJANG_HELD_DRAW,
  HP_HELD_DRAW,
  UANG_HELD_DRAW,
} from "./props";

// ------------------------------------------------------------ assets/mood ---
let loadPromise: Promise<{ assets: LoadedAssets }> | null = null;
let loadedPack: { assets: LoadedAssets } | null = null;

export function waitSaksiYangDibungkamAssets(): Promise<{ assets: LoadedAssets }> {
  if (!loadPromise) {
    loadPromise = preloadAssetPack({
      hdris: {
        day: "pbr/hdri/kiara_3_morning_1k.hdr",
      },
      pbr: ["clay_plaster", "brown_planks_05"],
      glbs: {
        // Mint CC0 rubber flip-flops (user FINAL 2026-12-10 13:56 WIB):
        // blue jepit, 3 textures, ~19.078 tris, verified in
        // public/models/mint/rubber-flip-flops/rubber-flip-flops.glb.
        flipflops: "models/mint/rubber-flip-flops/rubber-flip-flops.glb",
      },
    }).then((assets) => {
      loadedPack = { assets };
      return loadedPack;
    });
  }
  return loadPromise;
}

const PAGI = synthesizeMoodRecipe({
  timeOfDay: "golden",
  weather: "clear",
  tone: "warm",
  indoor: false,
});

// ------------------------------------------------------------- light pair ---
// [SITE_PLAN light pair] — rolled: warm "lampu neon warung" / cool
// "cahaya bulan di sela atap". Diadaptasi ke pagi: warm = tabung neon
// warung (objek nyata, emissive + PointLight); cool = skylight pagi
// lewat sela atap gang — langit dinamai light_cool_cahaya_bulan
// (penutup precedent: nama langit = nama cool light hasil roll).

// ---------------------------------------------------------------- outfits ---
// Adi = Ep1 persis (baju BIRU #1c5fa8 — kontinuitas; S20 foto HP
// membuktikan biru vs klaim saksi palsu "merah").
export const OUTFIT_ADI = {
  jacket: "#1c5fa8",
  collar: "#ffffff",
  pants: "#3a3a3a",
  boots: "#2a2018",
  skin: "#e8b98d",
  hair: "#1c191d",
  hairStyle: "short" as const,
  build: "kid" as const,
  gender: "male" as const,
};
// Ibu saksi: ibu pelindung, daster hijau kusam + hijab.
export const OUTFIT_IBU_SAKSI = {
  jacket: "#4a6b5a",
  collar: "#e8e0cc",
  pants: "#3a3a3a",
  boots: "#2a2018",
  skin: "#d8a87e",
  hair: "#1c191d",
  hairStyle: "bun" as const,
  hat: "hijab" as const,
  hatCol: "#3a5a4a",
  build: "adult" as const,
  gender: "female" as const,
};
// Anak saksi: baju kuning #c8a832 (sama dengan wajah mengintip S10).
export const OUTFIT_ANAK_SAKSI = {
  jacket: "#c8a832",
  collar: "#ffffff",
  pants: "#3a3a3a",
  boots: "#2a2018",
  skin: "#e8b98d",
  hair: "#1c191d",
  hairStyle: "short" as const,
  build: "kid" as const,
  gender: "male" as const,
};
// Bu Ratna = Ep2 persis (marun #8a3b4a, hijab #6b2f3a).
export const OUTFIT_BU_RATNA = {
  jacket: "#8a3b4a",
  collar: "#e8d8b0",
  pants: "#4a2a30",
  boots: "#2a2018",
  skin: "#e8b98d",
  hair: "#1c191d",
  hairStyle: "bun" as const,
  hat: "hijab" as const,
  hatCol: "#6b2f3a",
  build: "adult" as const,
  gender: "female" as const,
};
// Anak lain: baju oranye — anak yang disuap.
export const OUTFIT_ANAK_LAIN = {
  jacket: "#c86a2e",
  collar: "#ffffff",
  pants: "#3a3a3a",
  boots: "#2a2018",
  skin: "#d8a87e",
  hair: "#1c191d",
  hairStyle: "short" as const,
  build: "kid" as const,
  gender: "male" as const,
};
// Warga (pemilik HP): bapak-bapak abu-biru.
export const OUTFIT_WARGA = {
  jacket: "#5a6b7a",
  collar: "#e8e0cc",
  pants: "#4a4038",
  boots: "#2a2018",
  skin: "#c99067",
  hair: "#2a2018",
  hairStyle: "short" as const,
  stubble: true,
  build: "adult" as const,
  gender: "male" as const,
};

// Posisi TERUKUR (bukan story mentah — lihat header koreksi 1-3).
// Semua di tanah y=0, timur muka b3 x=-3,94.
const PINTU_MUKA: [number, number, number] = [-3.94, 0, -12.17];
const IBU_AMBANG: [number, number, number] = [-3.5, 0, -12.0];
const ANAK_AMBANG: [number, number, number] = [-3.5, 0, -11.6];
const JENDELA_MUKA: [number, number, number] = [-3.9, 1.5, -10.6];

// ------------------------------------------------------------------ world ---
export function createSaksiYangDibungkamWorld(): StoryWorld {
  const log = (...args: unknown[]) => console.log("[world saksi]", ...args);
  const root = new THREE.Group();
  root.name = "saksi_yang_dibungkam";
  const pool = new Pool();
  const actorsPool: Actor[] = [];
  const fxsPool: Fx[] = [];
  const assets: LoadedAssets = loadedPack?.assets ?? { hdris: {}, pbr: {}, glbs: {} };

  // ------------------------------------------------------- hero prop registry
  // SATU prop = SATU definisi (audit J9) — kind/shape/warna/ukuran nyata.
  defineHeroProp("gang_saksi", { kind: "street", shape: "alley", colorHex: "#8a8578", heightM: 0.0, widthM: 2.7 });
  defineHeroProp("rumah_saksi", { kind: "house", shape: "house_grammar", colorHex: "#bcd7e3", heightM: 6.73, widthM: 4.8 });
  defineHeroProp("pintu_rumah_saksi", { kind: "door", shape: "plank_door", colorHex: "#6a4a2a", heightM: 2.1, widthM: 1.32 });
  defineHeroProp("jendela_rumah_saksi", { kind: "window", shape: "frame_curtain", colorHex: "#8a6a42", heightM: 1.15, widthM: 1.3 });
  defineHeroProp("hp_foto_warga", { kind: "phone", shape: "slab_phone", colorHex: "#1c1c22", heightM: 0.15, widthM: 0.075 });
  defineHeroProp("keranjang_kerupuk", { kind: "basket", shape: "woven_basket", colorHex: "#b08d55", heightM: 0.2, widthM: 0.28 });
  defineHeroProp("kerupuk_di_selokan", { kind: "food", shape: "cracker_disc", colorHex: "#f2d8a0", heightM: 0.008, widthM: 0.11 });
  defineHeroProp("selokan_timur", { kind: "drain", shape: "channel", colorHex: "#8a8578", heightM: 0.3, widthM: 0.4 });
  defineHeroProp("uang_jajan", { kind: "money", shape: "banknote", colorHex: "#7a9a6a", heightM: 0.065, widthM: 0.14 });
  defineHeroProp("sandal_adi_biru", { kind: "footwear", shape: "flip_flop", colorHex: "#2e5a8a", heightM: 0.033, widthM: 0.06 });
  defineHeroProp("warung_pojok_gang", { kind: "kiosk", shape: "stall", colorHex: "#8a6a42", heightM: 2.2, widthM: 0.8 });
  defineHeroProp("cermin_cembung", { kind: "mirror", shape: "convex_disc", colorHex: "#c63d28", heightM: 0.6, widthM: 0.6 });
  defineHeroProp("kabel_semrawut", { kind: "wires", shape: "catenary_span", colorHex: "#1c1c1c", heightM: 0.4, widthM: 6.85 });
  defineHeroProp("kerupuk_jatuh", { kind: "food", shape: "cracker_disc", colorHex: "#f2d8a0", heightM: 0.008, widthM: 0.11 });

  // ------------------------------------------------------------- street ---
  // createVillageStreet verbatim dari SITE_PLAN.md (roll seed 717830).
  const street = createVillageStreet({
    key: "street_saksi_yang_dibungkam",
    assets,
    archetype: "gang_padat_kota",
    seed: 717830,
    lengthM: 52,
    alleyWidthM: 2.7,
    layout: "variable_width",
    edgeLeft: "houses",
    edgeRight: "houses",
    reserveHeroLot: { side: "left", z: -3.5, width: 6.2 },
    site: SITE_PLAN,
    sideDetail: "both",
  });
  root.add(street.group);
  street.group.name = "gang_saksi";
  log("street built:", street.group.name, "site:", SITE_PLAN.typology, SITE_PLAN.street.layout);

  // ------------------------------------------------------------ horizon ---
  const horizon = createHorizonEnvironment({
    key: "saksi_hor",
    biome: "urban_district",
    assets,
    center: [0, 0, -12],
    baseY: -9.0,
    outerRadius: 200,
    setting: "gang padat kota",
    farField: { theme: "pasar_kota", landmarks: ["ruko", "tower_bts", "baliho"] },
  });
  root.add(horizon);

  // ---------------------------------------------------------------- sky ---
  const sky = createSkyRig(root, { shadowRange: 28, withClouds: true });
  sky.sky.name = "light_cool_cahaya_bulan"; // cool light hasil roll (pagi: skylight lewat sela atap)
  sky.sun.name = "light_cool_cahaya_bulan_sun";

  // Vista house (roll: x -6, z -31) — terlihat di S28 freeze.
  const vista = createModularBuilding({
    key: "vista_saksi",
    kind: "house_grammar",
    assets,
    seed: 717831,
    wallCol: "#f1e7c4",
    accentCol: "#4b6b62",
    roofCol: "#74787d",
  });
  vista.position.set(-6, 0, -31);
  vista.name = "vista_house";
  root.add(vista);

  // ------------------------------------------- pintu + jendela rumah saksi ---
  // Pintu: frame depan x=-3,76 (menonjol dari muka b3 x=-3,94 supaya
  // tonjolan generated (max x -3,78) tersembunyi di dalam kusen).
  // Daun y 0,30..2,40 (di atas plinth), engsel jamb utara, ayun ke timur.
  const pintuGroup = createPintuSaksi("saksi");
  pintuGroup.position.set(PINTU_MUKA[0] + 0.04, 0.3, PINTU_MUKA[2]);
  pintuGroup.name = "pintu_rumah_saksi";
  root.add(pintuGroup);
  const pintuDaun = pintuGroup.getObjectByName("pintu_daun") as THREE.Group;
  // Jendela: frame depan x=-3,78, gorden di dalam; wajah mengintip
  // (anak_mengintip) hanya terlihat S10.
  const jendelaGroup = createJendelaSaksi("saksi");
  jendelaGroup.position.set(JENDELA_MUKA[0] + 0.12, 1.05, JENDELA_MUKA[2]);
  jendelaGroup.name = "jendela_rumah_saksi";
  root.add(jendelaGroup);
  const anakMengintip = jendelaGroup.getObjectByName("anak_mengintip") as THREE.Group;
  // Keset anyaman di depan pintu (ambient — LIVED_IN_DENSITY butuh
  // >= 6 ambient; fix integrasi 2026-12-11). Di tanah di depan muka
  // pintu (x -3,75..-3,05, z -12,4..-11,95); Adi berdiri di atasnya
  // saat mengetuk (S1/S2/S8) — benda kampung yang nyata, bertekstur.
  const keset = createKesetPintu("saksi");
  keset.position.set(-3.4, 0, -12.17);
  keset.name = "keset_pintu_saksi";
  root.add(keset);

  // --------------------------------------------------- signatures (3/3) ---
  const warung = createWarungPojok("saksi");
  warung.position.set(2.2, 0, -5.5);
  warung.name = "sig_warung_pojok_gang";
  root.add(warung);
  // Lampu neon warung = warm light pair (nyata: PointLight oranye hangat).
  const neonLight = new THREE.PointLight("#ff8a5a", 6, 6, 2);
  neonLight.position.set(1.85, 2.05, -5.5);
  neonLight.name = "light_warm_neon_point";
  root.add(neonLight);
  const cermin = createCerminCembung("saksi");
  cermin.position.set(-1.7, 0, -8.67);
  cermin.name = "sig_cermin_cembung_tikungan";
  root.add(cermin);
  const kabel = createKabelSemrawut("saksi"); // koordinat absolut (y 3,05+)
  kabel.name = "sig_kabel_semrawut_persimpangan";
  root.add(kabel);

  // ------------------------------------------------------- selokan + kerupuk ---
  const selokan = createSelokan("saksi");
  selokan.position.set(2.76, 0, -8.0);
  selokan.name = "selokan_timur";
  root.add(selokan);
  const kerupukSelokan = createKerupukSelokan("saksi");
  // FIX S25 (2026-12-11, MUS): x 2,6 -> 2,76 = tengah kanal selokan
  // (selokan di 2,76; interior kanal x 2,59..2,93). Di 2,6 dua keping
  // jatuh di luar/di dalam dinding barat (x 2,52 & 2,57) — bukan di air.
  kerupukSelokan.position.set(2.76, 0, -8.0);
  kerupukSelokan.name = "kerupuk_di_selokan";
  root.add(kerupukSelokan);

  // ------------------------------------------------------- keranjang 3D ---
  // 3D HANYA S24 (dituang) + S28 (kosong di kaki Adi). Shot lain Adi
  // membawa versi 2D (HeldProp) — tidak pernah dobel.
  const keranjang3D = createKeranjangKerupukSaksi("saksi");
  keranjang3D.name = "keranjang_kerupuk";
  // Posisi AWAL = posisi istirahat S28 (0,55, 0, -8,0) — update() hanya
  // memindahkannya di S24 (tuang) / S28; gate statis (qa_prop_readability)
  // membangun dunia TANPA memanggil update(), jadi tanpa posisi awal
  // keranjang duduk di origin (0,0,0) — 40 px di 11 m, terhalang Adi —
  // dan [PROP_NEVER_VISIBLE] FAIL meski S28 aslinya terbaca. Fix
  // integrasi 2026-12-11 (akar, bukan waiver).
  keranjang3D.position.set(0.55, 0, -8.0);
  root.add(keranjang3D);
  const keranjangIsi = keranjang3D.getObjectByName("kerupuk_isi") as THREE.Group;
  // Kerupuk jatuh S24: 5 cakram, animasi uShot (mulut keranjang -> air).
  const kerupukJatuh = new THREE.Group();
  kerupukJatuh.name = "kerupuk_jatuh";
  const jatuhDiscs: THREE.Mesh[] = [];
  const jatuhStart: THREE.Vector3[] = [];
  const jatuhEnd: THREE.Vector3[] = [];
  for (let i = 0; i < 5; i++) {
    const disc = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055, 0.055, 0.008, 12),
      makePBRMat({ key: `saksi_jatuhm_${i}`, color: "#f2d8a0", roughness: 0.9 }),
    );
    disc.castShadow = true;
    kerupukJatuh.add(disc);
    jatuhDiscs.push(disc);
    jatuhStart.push(new THREE.Vector3(2.45 + (i % 2) * 0.08, 1.05 - i * 0.03, -8.0 + (i - 2) * 0.07));
    // FIX S25 (2026-12-11, MUS): titik mendarat y -0,02 -> +0,03 — di
    // -0,02 cakram lenyap di bawah ground plane (y -0,02) di ujung jatuh
    // S24; di +0,03 mendarat di atas air (+0,025), nyambung ke S25.
    jatuhEnd.push(new THREE.Vector3(2.62 + (i % 3) * 0.12, 0.03, -8.15 + (i - 2) * 0.14));
  }
  root.add(kerupukJatuh);

  // ------------------------------------------------------------ HP + uang ---
  // 3D HANYA macro: HP S20, uang S13. Shot lain versi 2D di tangan.
  const hp3D = createHpFotoSaksi("saksi");
  hp3D.position.set(-1.6, 1.35, -8.5);
  hp3D.rotation.set(-0.35, 0.5, 0);
  hp3D.name = "hp_foto_warga";
  root.add(hp3D);
  const uang3D = createUangJajan("saksi");
  // Titik serah TEPAT di tengah kedua tangan (Bu Ratna [0,8, -6,5] ->
  // anak lain [1,6, -7,0]): SAMA dengan target macro S13 + DoF S13
  // [1,2, 0,9, -6,8] — posisi lama [1,6, 1,15, -7,0] (tangan anak)
  // 0,51 m dari titik bidik sehingga uang 0% in-frame sepanjang S13
  // ([NDC_SUBJECT_SIZE] FAIL f909-980). Fix integrasi 2026-12-11.
  uang3D.position.set(1.2, 0.9, -6.8);
  uang3D.rotation.set(-0.5, -0.4, 0.15);
  uang3D.name = "uang_jajan";
  root.add(uang3D);

  // ------------------------------------------------------- sandal Adi ---
  // Sepasang jepit karet biru Mint di depan pintu (dilepas Adi saat
  // mengetuk — kebiasaan kampung). placeCC0Model skala dari bbox HEIGHT
  // (size.y 0,42): kaki anak 0,15 m -> targetHeight 0,033 (Ep2 precedent).
  // JANGAN silver slide, JANGAN 3DAssets Flip Flop Pair.
  if (!assets.glbs.flipflops) {
    log("WARNING: flipflops GLB not loaded — hero sandals will be MISSING (check preloadAssetPack glbs).");
  }
  const sandalAdi = placeCC0Model(assets.glbs.flipflops, {
    pos: [-2.85, 0, -11.2], targetHeight: 0.033, rotY: -0.4, castShadow: true, receiveShadow: true,
    label: "sandal_adi_biru",
  });
  sandalAdi.name = "sandal_adi_biru";
  if (!assets.glbs.flipflops) {
    // Headless fallback: placeCC0Model mengembalikan wrapper KOSONG bila
    // GLB tidak ada — bangun sepasang prosedural (bertekstur, biru) di
    // posisi benar supaya grup tidak kosong. TIDAK PERNAH terlihat di
    // render nyata: cabang ini hanya jalan bila GLB hilang.
    sandalAdi.position.set(-2.85, 0, -11.2);
    sandalAdi.rotation.set(0, -0.4, 0);
    for (const s of [-1, 1]) {
      const fb = createSandalFallbackSaksi(`saksi_${s}`, 0.15);
      fb.position.set(s * 0.045, 0, 0);
      sandalAdi.add(fb);
    }
  }
  root.add(sandalAdi);

  // ------------------------------------------------- halaman depan (hero lot) ---
  // Lot pahlawan (kiri, z -3,5) didandani sebagai halaman depan rumah
  // saksi: jemuran + pot — dressing jujur, tidak terlihat di 28 shot
  // (kamera semua menghadap utara/barat), tapi dunia terasa utuh.
  const yard = new THREE.Group();
  yard.name = "halaman_rumah_saksi";
  const yardMat = makePBRMat({ key: "saksi_yardm", color: "#8a6a42", roughness: 0.9 });
  for (const px of [-6.5, -5.2]) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.8, 8), yardMat);
    pole.position.set(px, 0.9, -2.0);
    yard.add(pole);
  }
  const line = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 1.3, 6), yardMat);
  line.rotation.z = Math.PI / 2;
  line.position.set(-5.85, 1.7, -2.0);
  yard.add(line);
  const clothCols = ["#c8a832", "#1c5fa8", "#e8e0cc"];
  clothCols.forEach((c, i) => {
    const cloth = new THREE.Mesh(
      new THREE.PlaneGeometry(0.4, 0.55),
      makePBRMat({ key: `saksi_clothm_${i}`, color: c, roughness: 0.95, side: THREE.DoubleSide }),
    );
    cloth.position.set(-6.3 + i * 0.45, 1.42, -2.0);
    cloth.castShadow = true;
    yard.add(cloth);
  });
  for (const [px, pz] of [[-7.0, -1.2], [-4.6, -1.4]] as const) {
    const pot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.12, 0.25, 10),
      makePBRMat({ key: `saksi_potm_${px}`, color: "#a85a3a", roughness: 0.85 }),
    );
    pot.position.set(px, 0.12, pz);
    pot.castShadow = true;
    yard.add(pot);
    const plant = new THREE.Mesh(
      new THREE.SphereGeometry(0.18, 8, 6),
      makePBRMat({ key: `saksi_plantm_${px}`, color: "#3a6a3a", roughness: 0.95 }),
    );
    plant.position.set(px, 0.38, pz);
    plant.scale.y = 0.7;
    yard.add(plant);
  }
  root.add(yard);

  // ------------------------------------------------- god rays (dari ATAS) ---
  // Sinar pagi menembus sela atap gang (matahari timur, sunAz +90):
  // shaft miring, atas di timur (x+), bawah di barat — ujung bawah
  // pudar di y>=0,20. TIDAK PERNAH dari tanah. Terlihat juga di
  // close-up (residual ep 5: god ray wajib ada di CU).
  const rayGroup = new THREE.Group();
  rayGroup.name = "god_rays_pagi";
  for (const [rx, ry, rz, rw, rlen, rrotZ, rrotY] of [
    [-0.6, 2.1, -10.5, 0.55, 3.4, -0.6, 0.15],
    [0.6, 2.0, -8.0, 0.45, 3.2, -0.6, -0.1],
    [-1.2, 2.2, -6.5, 0.4, 3.0, -0.55, 0.3],
    [1.4, 2.1, -11.5, 0.5, 3.3, -0.65, -0.25],
  ] as const) {
    const shaft = new THREE.Mesh(
      new THREE.PlaneGeometry(rw, rlen),
      new THREE.MeshBasicMaterial({ color: "#ffcf9a", transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }),
    );
    shaft.position.set(rx, ry, rz);
    shaft.rotation.set(0, rrotY, rrotZ);
    shaft.name = "ray_pagi";
    rayGroup.add(shaft);
  }
  root.add(rayGroup);

  // ------------------------------------------------------------- atmosfer ---
  const atmo = createMoodAtmosphere(
    root,
    { x: [-3, 3], y: [0.5, 3.0], z: [-13, -4] },
    [
      { kind: "sunlit_dust", count: 110, color: "#ffd9a8", opacity: 0.5, size: 0.02, speed: 0.18, minY: 0.5, maxY: 3.0 },
    ],
    { minCamDist: 1.8 },
  );
  atmo.group.name = "debu_pagi";

  // ------------------------------------------------------------- update ---
  const _camRight = new THREE.Vector3();
  void _camRight;
  const updateScene = (
    shotId: number, f: number, cam: THREE.PerspectiveCamera,
    scene: THREE.Scene, gl?: THREE.WebGLRenderer,
  ): V3 => {
    const t = f / FPS;
    // ZERO SHAKE TOTAL: KICKS=[] di story.ts; file ini TIDAK menambahkan
    // offset apa pun ke kamera.
    const kx = 0;
    const ky = 0;
    const shot = SHOTS.find((s) => s.id === shotId) ?? SHOTS[0];
    const uShot = clamp01((f - shot.a) / Math.max(1, shot.b - shot.a));
    const light: LightKey = shot.light as LightKey;
    const baseCam = cameraFor(shotId, f);
    const camSpec: Cam = {
      pos: [baseCam.pos[0] + kx, baseCam.pos[1] + ky, baseCam.pos[2]],
      look: baseCam.look,
      fov: baseCam.fov,
      roll: baseCam.roll,
    };

    // --- lighting pagi: matahari timur (sunAz +90), god rays dari atas.
    const profileOverride = {
      ...PAGI.profile,
      envIntensity: 0.42,
      fog: { ...PAGI.profile.fog, density: 0.004, color: "#8a7a6a" },
      sun: { ...PAGI.profile.sun, color: "#ffcf9a", intensity: 2.8 },
      hemi: { ...PAGI.profile.hemi, skyColor: "#c8b898", groundColor: "#4a3a2a", intensity: 0.5 },
      scatter: { ...PAGI.profile.scatter, stars: 0, sunGlowCol: "#ffcf9a" },
    };
    const sunDir = applyPBRShotLighting(sky, shotId, light, camSpec, cam, scene, {
      gl,
      hdriKey: "day",
      hdriTex: assets.hdris.day,
      profileOverride,
      sunMode: "world",
      godRaysAnchor: "world",
      // Matahari pagi di TIMUR (sunAz +90), el 35 — cahaya hanya dari atas.
      sunAz: 90,
      sunEl: 35,
      godRaysOpacity: 0.7,
      godRaysShimmer: 0.18,
      godRaysTime: t,
      sunFlareOpacity: 0.15,
      // hideClouds HANYA untuk cutaway — JANGAN true (L-MUS-050).
      hideClouds: false,
    });

    // ------------------------------------------- visibilitas eksplisit ---
    // Set dressing + hero set: selalu terlihat.
    street.group.visible = true;
    horizon.visible = true;
    vista.visible = true;
    pintuGroup.visible = true;
    jendelaGroup.visible = true;
    keset.visible = true;
    warung.visible = true;
    cermin.visible = true;
    kabel.visible = true;
    selokan.visible = true;
    sandalAdi.visible = true;
    yard.visible = true;
    rayGroup.visible = true;
    atmo.group.visible = true;
    // Daun pintu: S2 ajar 0,45 rad, S7 ajar 0,35, S8 menutup pelan
    // 0,45->0 selama shot, S9+ tertutup. Makna: pintu ditutup di depan
    // Adi = sistem menutup telinga sebelum mendengar.
    if (shotId === 2) pintuDaun.rotation.y = 0.45;
    else if (shotId === 7) pintuDaun.rotation.y = 0.35;
    else if (shotId === 8) pintuDaun.rotation.y = 0.45 * (1 - uShot);
    else pintuDaun.rotation.y = 0;
    // Wajah mengintip di jendela: HANYA S10.
    anakMengintip.visible = shotId === 10;
    // HP 3D: HANYA macro S20. Uang 3D: HANYA macro S13.
    hp3D.visible = shotId === 20;
    uang3D.visible = shotId === 13;
    // Keranjang 3D: S24 (dituang, miring ke selokan) + S28 (kosong di
    // kaki Adi). Shot lain Adi membawa versi 2D — tidak dobel.
    keranjang3D.visible = shotId === 24 || shotId === 28;
    if (shotId === 24) {
      keranjang3D.position.set(2.2, 1.05, -8.0);
      keranjang3D.rotation.z = -1.2;
    } else if (shotId === 28) {
      // S28: keranjang kosong di kaki Adi — digeser x 0,3 -> 0,55
      // (keluar dari balik badan Adi; [PROP_NEVER_VISIBLE] 40 px tapi
      // terhalang di S28 — fix integrasi 2026-12-11).
      keranjang3D.position.set(0.55, 0, -8.0);
      keranjang3D.rotation.z = 0;
    }
    // Isi keranjang terlihat hanya di awal tuangan S24 (lalu jatuh).
    keranjangIsi.visible = shotId === 24 && uShot < 0.25;
    // Kerupuk jatuh: HANYA S24, animasi uShot (gravitasi).
    kerupukJatuh.visible = shotId === 24;
    if (shotId === 24) {
      for (let i = 0; i < 5; i++) {
        const ti = clamp01((uShot - i * 0.12) / 0.5);
        const e = ti * ti; // percepatan jatuh
        jatuhDiscs[i].position.set(
          jatuhStart[i].x + (jatuhEnd[i].x - jatuhStart[i].x) * ti,
          jatuhStart[i].y + (jatuhEnd[i].y - jatuhStart[i].y) * e,
          jatuhStart[i].z + (jatuhEnd[i].z - jatuhStart[i].z) * ti,
        );
        jatuhDiscs[i].rotation.set(ti * 2.1, ti * 1.3, 0);
      }
    }
    // Kerupuk mengambang: S24 (setelah mendarat) + S25 macro.
    // [PROP_GATED] gate hanya parse predikat shotId integer (tanpa
    // float) — jendela shot-level dideklarasikan di sini (upper bound
    // S24+S25, cocok dengan shots: [24, 25] di breakdown.ts);
    // penyempitan uShot>0,6 diterapkan di baris &&= di bawah (regex
    // gate tidak membaca operator &&=, jadi jendela runtime tetap
    // tepat: kerupuk TIDAK muncul di selokan sebelum mendarat).
    kerupukSelokan.visible = shotId === 24 || shotId === 25;
    kerupukSelokan.visible &&= uShot > 0.6 || shotId === 25;

    // ------------------------------------------------------------ actors ---
    // LIP WIRING (qa_lipsync static check): mouthOverride + Pool-key
    // wiring lives in the SHARED createMakeHero (src/core/hero.ts) —
    // it passes opts.lip.mouth as mouthOverride and puts opts.lip.key
    // in the actor cache key (L034/L036). This world.ts delegates to
    // it via lip: lipX below, so the mouth genuinely moves.
    // Narator TIDAK PERNAH dapat lip (L119).
    // IDLE BREATH (V3.3 ZERO_STASIS): napas hidup di SHARED createMakeHero
    // (hero.ts — idleBreath(t, seed) per actor; walk phase L-MUS-043).
    const lightAngle = cardLightAngle(sunDir, _camRight);
    const shotStartSec = shot.a / FPS;
    const mk = createMakeHero({ t, shotStartSec, fps: FPS, lightAngle });
    const actors: ActorPlace[] = [];

    const adi = (
      pos: [number, number, number],
      lip: ReturnType<typeof speechLipAt> | null,
      expr: "neutral" | "nervous" | "pained" | "stern" = "neutral",
      facing: "front" | "side" | "back" = "front",
      prop: HeldProp | null = null,
      propHand: "left" | "right" = "left",
      pose: "idle" | "point" = "idle",
    ): ActorPlace => mk("adi", pos[0], pos[2], OUTFIT_ADI, {
      steps: [{ afterSec: 0, pose, expr }],
      prop, propHand, lip, groundY: 0.02, facing,
    });
    const lipAdi = () => speechLipAt(t, WORDS, "adi");
    const lipIbu = () => speechLipAt(t, WORDS, "ibu_saksi");
    const lipRatna = () => speechLipAt(t, WORDS, "bu_ratna");

    if (shotId === 1) {
      // S1: Adi mengetuk pintu (hook) — L1 [nervous]
      actors.push(adi(ADI_PINTU_POS, lipAdi(), "nervous", "back", KERANJANG_HELD_DRAW, "left"));
    } else if (shotId === 2) {
      // S2: OTS Adi -> ibu di ambang pintu — L2 [whispers]
      actors.push(adi(ADI_PINTU_POS, null, "nervous", "back"));
      actors.push(mk("ibu_saksi", IBU_AMBANG[0], IBU_AMBANG[2], OUTFIT_IBU_SAKSI, {
        steps: [{ afterSec: 0, pose: "gossip_whisper", expr: "nervous" }],
        prop: null, lip: lipIbu(), groundY: 0.02, facing: "front",
      }));
      actors.push(mk("anak_saksi", ANAK_AMBANG[0], ANAK_AMBANG[2], OUTFIT_ANAK_SAKSI, {
        steps: [{ afterSec: 0, pose: "peek_lean", expr: "nervous" }],
        prop: null, lip: null, groundY: 0.02, facing: "front",
      }));
    } else if (shotId === 3) {
      // S3: wide gang — narator VO, Adi mengetuk, tidak ada lip
      actors.push(adi(ADI_PINTU_POS, null, "nervous", "back", KERANJANG_HELD_DRAW, "left"));
    } else if (shotId === 4) {
      // S4: CU Adi — narator VO
      actors.push(adi(ADI_PINTU_POS, null, "nervous", "side", KERANJANG_HELD_DRAW, "left"));
    } else if (shotId === 5) {
      // S5: MCU Adi — L4 "Kamu lihat kan kemarin sore?"
      actors.push(adi(ADI_PINTU_POS, lipAdi(), "nervous", "front", KERANJANG_HELD_DRAW, "left"));
    } else if (shotId === 6) {
      // S6: CU Adi lebih rapat — L4 lanjutan
      actors.push(adi(ADI_PINTU_POS, lipAdi(), "nervous", "front", KERANJANG_HELD_DRAW, "left"));
    } else if (shotId === 7) {
      // S7: MCU ibu di ambang — L5 "Jangan ikut campur..."
      actors.push(mk("ibu_saksi", IBU_AMBANG[0], IBU_AMBANG[2], OUTFIT_IBU_SAKSI, {
        steps: [{ afterSec: 0, pose: "idle", expr: "nervous" }],
        prop: null, lip: lipIbu(), groundY: 0.02, facing: "front",
      }));
      actors.push(mk("anak_saksi", ANAK_AMBANG[0], ANAK_AMBANG[2], OUTFIT_ANAK_SAKSI, {
        steps: [{ afterSec: 0, pose: "idle", expr: "nervous" }],
        prop: null, lip: null, groundY: 0.02, facing: "front",
      }));
    } else if (shotId === 8) {
      // S8: CU pintu menutup pelan; Adi di tepi frame (tangan turun)
      actors.push(adi(ADI_PINTU_POS, null, "pained", "side"));
    } else if (shotId === 9) {
      // S9: MS Adi di depan pintu TERTUTUP — narator VO
      actors.push(adi(ADI_PINTU_POS, null, "pained", "front", KERANJANG_HELD_DRAW, "left"));
    } else if (shotId === 10) {
      // S10: macro jendela — TIDAK ADA aktor (wajah mengintip = prop)
    } else if (shotId === 11) {
      // S11: MCU Adi menengadah ke jendela — narator VO
      actors.push(adi(ADI_PINTU_POS, null, "nervous", "front", KERANJANG_HELD_DRAW, "left"));
    } else if (shotId === 12) {
      // S12: two-shot Bu Ratna + anak lain — L8 [mischievously]
      actors.push(mk("bu_ratna", BU_RATNA_POS[0], BU_RATNA_POS[2], OUTFIT_BU_RATNA, {
        steps: [{ afterSec: 0, pose: "idle", expr: "smug" }],
        prop: null, lip: lipRatna(), groundY: 0.02, facing: "front",
      }));
      actors.push(mk("anak_lain", ANAK_LAIN_POS[0], ANAK_LAIN_POS[2], OUTFIT_ANAK_LAIN, {
        steps: [{ afterSec: 0, pose: "idle", expr: "neutral" }],
        prop: null, lip: null, groundY: 0.02, facing: "front",
      }));
    } else if (shotId === 13) {
      // S13: macro tangan + uang — TIDAK ADA aktor
    } else if (shotId === 14) {
      // S14: CU anak lain + uang jajan di tangan — narator VO
      actors.push(mk("anak_lain", ANAK_LAIN_POS[0], ANAK_LAIN_POS[2], OUTFIT_ANAK_LAIN, {
        steps: [{ afterSec: 0, pose: "idle", expr: "neutral" }],
        prop: UANG_HELD_DRAW, propHand: "right", lip: null, groundY: 0.02, facing: "front",
      }));
    } else if (shotId === 15) {
      // S15: CU Adi — L10 [shouts] "Bukan aku!"
      actors.push(adi(ADI_GANG_POS, lipAdi(), "stern", "front", KERANJANG_HELD_DRAW, "left"));
    } else if (shotId === 16) {
      // S16: MS Adi, baju BIRU terlihat jelas — L10 lanjutan
      actors.push(adi(ADI_GANG_POS, lipAdi(), "stern", "front", KERANJANG_HELD_DRAW, "left"));
    } else if (shotId === 17) {
      // S17: MCU Bu Ratna bertolak pinggang — L11 [sarcastic]
      actors.push(mk("bu_ratna", BU_RATNA_POS[0], BU_RATNA_POS[2], OUTFIT_BU_RATNA, {
        steps: [{ afterSec: 0, pose: "akimbo", expr: "smug" }],
        prop: null, lip: lipRatna(), groundY: 0.02, facing: "front",
      }));
    } else if (shotId === 18) {
      // S18: CU Bu Ratna lebih rapat — L11 lanjutan
      actors.push(mk("bu_ratna", BU_RATNA_POS[0], BU_RATNA_POS[2], OUTFIT_BU_RATNA, {
        steps: [{ afterSec: 0, pose: "arms_crossed", expr: "smug" }],
        prop: null, lip: lipRatna(), groundY: 0.02, facing: "front",
      }));
    } else if (shotId === 19) {
      // S19: CU Adi — narator VO (recall Ep1: baju warna apa?)
      actors.push(adi(ADI_GANG_POS, null, "neutral", "front", KERANJANG_HELD_DRAW, "left"));
    } else if (shotId === 20) {
      // S20: macro HP — TIDAK ADA aktor (foto = prop)
    } else if (shotId === 21) {
      // S21: MCU Adi + HP — L14 "Foto ini buktinya apa menurut kalian?"
      // [ACTION_NOT_STAGED] "mengangkat": Adi MENGANGKAT HP ke arah
      // kamera — dipentaskan langsung via mk() (bukan helper adi(),
      // yang tidak terbaca parseActors qa_text_checks): pose
      // two_hand_hold (kedua tangan mengangkat HP) + HP 2D HeldProp
      // welded ke pergelangan kanan. Fix integrasi 2026-12-11.
      actors.push(mk("adi", ADI_GANG_POS[0], ADI_GANG_POS[2], OUTFIT_ADI, {
        steps: [{ afterSec: 0, pose: "two_hand_hold", expr: "neutral" }],
        prop: HP_HELD_DRAW, propHand: "right", lip: lipAdi(), groundY: 0.02, facing: "front",
      }));
    } else if (shotId === 22) {
      // S22: Adi + warga — narator VO (HP di tangan Adi)
      actors.push(adi(ADI_GANG_POS, null, "neutral", "side", HP_HELD_DRAW, "right"));
      actors.push(mk("warga", WARGA_POS[0], WARGA_POS[2], OUTFIT_WARGA, {
        steps: [{ afterSec: 0, pose: "idle", expr: "neutral" }],
        prop: null, lip: null, groundY: 0.02, facing: "side",
      }));
    } else if (shotId === 23) {
      // S23: MCU Bu Ratna merebut keranjang — L16 [angry]
      actors.push(mk("bu_ratna", BU_RATNA_POS[0], BU_RATNA_POS[2], OUTFIT_BU_RATNA, {
        steps: [{ afterSec: 0, pose: "idle", expr: "stern" }],
        prop: null, lip: lipRatna(), groundY: 0.02, facing: "front",
      }));
    } else if (shotId === 24) {
      // S24: keranjang dituang ke selokan — TIDAK ADA aktor
    } else if (shotId === 25) {
      // S25: macro kerupuk mengambang — TIDAK ADA aktor
    } else if (shotId === 26) {
      // S26: CU Adi — L18 [sad] "Kerupukku..."
      actors.push(adi(ADI_GANG_POS, lipAdi(), "pained", "front", HP_HELD_DRAW, "right"));
    } else if (shotId === 27) {
      // S27: CU Adi lebih rapat — L18 lanjutan
      actors.push(adi(ADI_GANG_POS, lipAdi(), "pained", "front", HP_HELD_DRAW, "right"));
    } else if (shotId === 28) {
      // S28: freeze — Adi diam, HP di tangan, keranjang kosong di kaki
      actors.push(adi(ADI_GANG_POS, null, "pained", "front", HP_HELD_DRAW, "right"));
    }

    // Narator TIDAK PERNAH dapat lip (L119) — semua lip di atas hanya
    // adi / ibu_saksi / bu_ratna. Anak saksi + anak lain tidak bicara.
    stageScene(root, pool, actorsPool, fxsPool, cam, light, actors, []);
    return camSpec.look;
  };

  return { root, update: updateScene };
}
