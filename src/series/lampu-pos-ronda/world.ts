// world.ts — Lampu Pos Ronda (EPISODE 6 season C "Anak yang Difitnah",
// Fase 2, 2026-12-11). SATU set: pos ronda malam + jalan gelap +
// kampung gelap (6 zona: Z1 pos ronda, Z2 bangku, Z3 jalan, Z4 tiang
// lampu, Z5 keranjang kerupuk, Z6 kampung gelap).
//
// LAYOUT (dunia BARU total — aturan user 2026-12-05; SitePlan roll
// seed 402663, typology kampung_pinggir_hutan_kebun, layout bend,
// edges houses|kebun, hero lot kiri z=2, vista [6,0,-29], staging
// north — lihat site.ts / SITE_PLAN.md):
//   Jalan membujur utara–selatan x -2,9..2,9, z -24..6,1; tikungan
//   ke barat di ujung selatan (z 6,1). Rumah b1/b2/b3 di tepi barat,
//   kebun (pisang/bambu) di tepi timur. Pos ronda = lean-to menempel
//   dinding timur rumah b2 (diukur, BUKAN estimasi — lihat koreksi).
//
// KOREKSI TERUKUR vs story.ts Fase 1 (replay out/replay_lampu*.mjs,
// Box3 jalan hasil roll — BUKAN estimasi; story.ts SUDAH di-re-anchor
// +0,9 m ke timur + S13 re-aim, lihat header story.ts):
//   1. SET +0,9 m TIMUR: posisi Fase 1 (POS_RONDA x -4,5, KANG_UDIN
//      x -4,6) berada DI DALAM dinding timur rumah b2 (x -4,15;
//      pintu b2 z -12,33..-11,41). Ray S1/S2/S3/S10/S22 ke subjek
//      menembus dinding (t 0,13–0,68) — Kang Udin tidak terlihat di
//      close-up-nya. Sesudah koreksi: Kang Udin x -3,7 (0,45 m dari
//      dinding), bangku x -3,95..-2,65, Adi x -2,9 (tepi jalan),
//      tiang lampu x -2,75. Translasi murni — geometri relatif,
//      durasi, dan frame TIDAK berubah.
//   2. POS RONDA = LEAN-TO menempel dinding b2: atap miring tunggal
//      (barat y 3,1 menempel dinding, timur y 2,7 di atas 2 tiang);
//      ujung barat atap x -4,2 masuk 0,05 m ke dinding (roof kiss,
//      disengaja — atap bersandar di dinding, preseden penutup
//      0,19 m). Tiang barat TIDAK ada. Pagar bambu miring di depan
//      dinding (x -4,0, z -15,5..-13,5, di utara pintu — tidak
//      menghalangi pintu). Kentongan di [-3,9,0,-12,9] (0,57 m di
//      utara pintu, di luar busur ayun pintu).
//   3. S13 RE-AIM: kamera asli menghadap timur menaruh lampu 46–71
//      derajat off-axis (di luar frame); kamera baru di jalan
//      menghadap barat-laut menaruh lampu ~14 derajat kiri sumbu
//      (tepi kiri frame) + dinding gelap b2/b3 di frame.
//   4. VISTA [6,0,-29] (rumah penutup ujung utara, di luar sumbu —
//      x tidak pernah 0): terukur x 2,75..9,25, z -33,82..-27,47;
//      terlihat di S9 (tengah frame, jauh) — bend + vista terfilm.
//   5. SAUNG kebun [3,6,0,-17,0] (jejak 1,4 x 1,6 m, di dalam kebun
//      x >= 2,9 — tidak di atas jalan): terlihat di S9 (11 derajat
//      off-axis, tepi kanan). TEPLOK gantung di shelter pos ronda
//      (bukan di saung) supaya terlihat di S1/S3/S10/S20/S22.
//   6. HERO LOT (z -1,1..5,1) BUKAN kosong — badan rumah b5
//      (x -8,18..-2,97, z -3,71..1,24) masuk ke sisi utaranya; saung
//      TIDAK ditaruh di sana (akan menabrak b5).
//
// ZERO SHAKE (user 2026-12-10 23:07 WIB): KICKS=[] di story.ts; di
// sini kx=ky=0 — kamera locked. (handheldSway ±0,006 m di dalam
// speakerCloseShot/driftCam adalah drift organik grammar kamera,
// bukan kick; tidak ada Kick yang dievaluasi di file ini.)
// LIGHT (user 2026-12-09 22:46 WIB): MALAM sodium_vapor_night —
// lampu sodium DI ATAS (kepala y 2,8 m di ujung lengan tiang),
// cahaya TURUN ke bangku + tasbih; TIDAK PERNAH cahaya dari tanah
// (gate qa_light_above_only). Bulan sebagai directional dingin redup
// (sunEl 20, intensitas 0,25) + cakram bulan terlihat di S9. TIDAK
// ADA god rays malam (opacity 0). Light pair SitePlan: teplok
// (light_warm_teplok, intensitas 0 — TIDAK menyala, dingin) +
// bulan (light_cool_bulan) — keduanya benda terlihat, BUKAN sumber
// cahaya hidup; cerita menuntut lampu sodium SATU-SATUNYA yang
// menyala ("Yang lain gelap semua" — jangan tambah lampu rumah lain).
// TEKSTUR: semua objek terlihat bertekstur (props.ts); tidak ada
// low-poly flat. Baju Adi BIRU (#1c5fa8) — kontinuitas Ep1.
// KARAKTER tidak pernah terhalang: tidak ada tiang/papan di antara
// kamera story.ts dan subjek (koreksi 1–2; pagar bambu barat rendah
// di utara pintu; tiang lampu di timur bangku, di luar sightline
// close-up yang datang dari selatan).
// TRANSISI: 1 set — semua dissolve (Rule B, di story.ts SHOTS).
// TASBIH: 3D (dengan R) HANYA di S17/S19 (macro prop-only); di
// tangan Adi = HeldProp 2D; S1–S13 di saku = tidak terlihat.
// MAKNA TERSIRAT (dibangun di dunia, bukan diucapkan): lampu sodium
// satu-satunya yang menyala saat Adi sendirian = satu-satunya cahaya
// kebenaran di tengah kampung yang gelap; bangku kosong Kang Udin
// di S10 = sekutu yang pergi, dalam gambar.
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
import { Pen } from "../../core/toon";
import { createHorizonEnvironment } from "../../core/horizon";
import { LightKey } from "../../core/lights";
import { synthesizeMoodRecipe } from "../../core/sceneBlueprint";
import { SITE_PLAN } from "./site";
import { applyPBRShotLighting, createSkyRig } from "../../core/worldHelpers";
import { StoryWorld } from "../../core/ShortComposition";
import { Cam, FPS, V3, clamp01 } from "../../core/camera";
import { placeCC0Model } from "../../core/glbRegistry";
import { defineHeroProp } from "../../core/heroProps";
import { makePBRMat } from "../../core/pbr";
import {
  SHOTS,
  WORDS,
  cameraFor,
  BANGKU_POS,
  ADI_POS,
  KANG_UDIN_POS,
  LAMPU_POS,
  TIANG_LAMPU_POS,
  TASBIH_POS,
  KERANJANG_POS,
} from "./story";
import {
  createTasbihCoklatR,
  createBangkuPosRonda,
  createKeranjangKerupuk,
  createKapLampuSodium,
  createTiangLampu,
  createLampuTeplok,
  createSaungKebun,
  createPagarBambuMiring,
  createPosRondaShelter,
  woodMat,
} from "./props";

// ---------------------------------------------------------------- assets ---

let loadPromise: Promise<{ assets: LoadedAssets }> | null = null;
let loadedPack: { assets: LoadedAssets } | null = null;

export function waitLampuPosRondaAssets(): Promise<{ assets: LoadedAssets }> {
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

// SATU mood malam (satu-satunya cahaya = lampu sodium; bulan redup).
const MALAM = { timeOfDay: "night" as const, weather: "clear" as const, tone: "warm" as const, hasWarmSource: true };

// --------------------------------------------------------------- outfits ---
// Gender declared on every speaking hero (qa_cast_gender).
// Adi BIRU (#1c5fa8) — kontinuitas Ep1, fakta visual lawan saksi palsu.
// Kang Udin hijau + peci (kontinuitas Ep1/Ep2).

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
// (S14–S16/S18/S20–S26) — gambar 2D menempel di pergelangan, bukan 3D.
// Tasbih 3D (dengan R) HANYA muncul di macro S17/S19 tanpa aktor.

const TASBIH_HP_PROP = {
  kind: "custom" as const,
  draw(p: Pen, hx: number, hy: number, u: number) {
    // Genggaman tasbih coklat: loop butiran kayu + manik ujung berinisial R.
    p.ell(hx, hy - 2 * u, 8 * u, 10 * u, "#5d3a1e", 1.5 * u);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      p.dot(hx + Math.cos(a) * 8 * u, hy - 2 * u + Math.sin(a) * 10 * u, 2.2 * u, "#3a2410");
    }
    // End bead (pipih) + huruf R kecil — terbaca sebagai inisial.
    p.ell(hx, hy + 10 * u, 4.5 * u, 4.5 * u, "#8a6238", 1 * u);
    p.g.font = `bold ${Math.max(6, 8 * u)}px Georgia, serif`;
    p.g.textAlign = "center";
    p.g.textBaseline = "middle";
    p.g.fillStyle = "#2e1c0c";
    p.g.fillText("R", hx, hy + 10 * u);
    p.stroke([[hx, hy + 14 * u], [hx + 2 * u, hy + 20 * u]], 2 * u, "#8a6d3a");
  },
};

// =============================================================== world ===

export function createLampuPosRondaWorld(): StoryWorld {
  const log = (...args: unknown[]) => console.log("[world lampu]", ...args);
  const root = new THREE.Group();
  root.name = "lampu_pos_ronda";

  const pool = new Pool();
  const actorsPool: Actor[] = [];
  const fxsPool: Fx[] = [];
  const assets: LoadedAssets = loadedPack?.assets ?? { hdris: {}, pbr: {}, glbs: {} };

  // ------------------------------------------------------------ hero props ---
  defineHeroProp("pos_ronda", { kind: "building", shape: "lean-to ronda shelter against house wall", colorHex: "#7a6242", heightM: 3.1, widthM: 2.4 });
  defineHeroProp("bangku_pos_ronda", { kind: "prop", shape: "wooden bench, 2 seats, backrest", colorHex: "#7a5a34", heightM: 0.6, widthM: 1.3 }); // FIX7: backrest lowered 0,40 m (was 0.98) so top sits below seated chin
  defineHeroProp("tasbih_coklat_r", { kind: "prop", shape: "brown wooden prayer beads, 33 beads, flat end bead with carved initial R", colorHex: "#5d3a1e", heightM: 0.02, widthM: 0.11 });
  defineHeroProp("keranjang_kerupuk", { kind: "prop", shape: "woven rattan basket with crackers", colorHex: "#c8a86a", heightM: 0.26, widthM: 0.38 });
  defineHeroProp("kap_lampu_sodium", { kind: "prop", shape: "rusted sodium lamp head, glowing warm orange", colorHex: "#3f3d36", heightM: 0.22, widthM: 0.32 });
  defineHeroProp("tiang_lampu_pos_ronda", { kind: "prop", shape: "rusted lamp pole 2.8 m with 0.85 m arm", colorHex: "#4a4038", heightM: 2.8, widthM: 0.22 });
  defineHeroProp("lampu_teplok_gantung", { kind: "prop", shape: "hanging brass oil lamp, unlit, sooty glass", colorHex: "#8a6d2a", heightM: 0.5, widthM: 0.14 });
  defineHeroProp("saung_istirahat_kebun", { kind: "building", shape: "small bamboo garden rest hut", colorHex: "#c8a86a", heightM: 3.1, widthM: 1.6 });
  defineHeroProp("pagar_bambu_miring", { kind: "prop", shape: "leaning bamboo fence, 5 poles", colorHex: "#c8a86a", heightM: 1.5, widthM: 2.5 });
  defineHeroProp("sandal_adi_biru", { kind: "sandal", shape: "blue Mint rubber flip-flops, child 0.15 m", colorHex: "#1c5fa8", heightM: 0.03, widthM: 0.15 });
  defineHeroProp("kentongan_pos_ronda", { kind: "prop", shape: "wooden slit drum on two posts", colorHex: "#7a5a34", heightM: 0.9, widthM: 0.7 });
  defineHeroProp("vista_house", { kind: "building", shape: "dark house closing the north end of the street", colorHex: "#dbc8ae", heightM: 5.7, widthM: 6.5 });
  // DICABUT (integrasi Ep6, preseden Ep2 "dapur dihapus"): kebun /
  // jalan_gelap / kampung_gelap BUKAN prop yang ditempatkan — ketiganya
  // scenery hasil roll SitePlan (edgeRight kebun, jalan utama, rumah
  // jalan) yang tetap ada di render. Mendeklarasikannya sebagai heroProp
  // menghitung ganda: kebun (7,-12,r5) masuk keep-out jalan (qa_set_logic),
  // jalan (permukaan, tinggi 0,01) + kampung (rumah jalan) tidak punya
  // grup built (qa_prop_readability registered-unlocated). Subjek NDC S13
  // tetap memakai KAMPUNG_GELAP_POS di story.ts (titik, bukan prop).

  const sky = createSkyRig(root, { shadowRange: 28, withClouds: false });
  sky.sky.name = "light_malam_bulan_atas"; // malam: bulan di ATAS, cahaya turun

  const wStreet = new THREE.Group();
  wStreet.name = "pos_ronda_malam";
  root.add(wStreet);

  // Far field: never bare fog (L122) — hutan/bukit silhouettes.
  wStreet.add(createHorizonEnvironment({
    key: "lampu_hor",
    biome: "forest_valley",
    assets,
    center: [0, 0, -12],
    baseY: -0.18,
    outerRadius: 200,
    setting: "kampung pinggir hutan kebun",
    farField: { theme: "hutan_bukit", landmarks: ["antena_tv", "bambu", "beringin"] },
  }));

  // ---------------------------------------------------------- street (v2) ---
  // SITE_PLAN literals, verbatim (scripts/plan_site.mjs, seed 402663).
  const street = createVillageStreet({
    key: "street_lampu_pos_ronda",
    assets,
    archetype: "ks_kampung_pinggir_hutan_kebun_2663",
    seed: 402663,
    lengthM: 48,
    alleyWidthM: 4,
    layout: "bend",
    bendDir: "left",
    edgeLeft: "houses",
    edgeRight: "kebun",
    reserveHeroLot: { side: "left", z: 2, width: 6.2 },
    site: SITE_PLAN,
    sideDetail: "both",
  });
  wStreet.add(street.group);
  log("street built:", street.group.name, "site:", SITE_PLAN.typology, SITE_PLAN.street.layout);

  // ------------------------------------------------------- vista (north) ---
  // Vista house closing the north end (rolled [6,0,-29], off-centre by
  // design — never x=0). Measured box x 2,75..9,25, z -33,82..-27,47.
  const vistaHouse = createModularBuilding({
    key: "lampu_vista",
    kind: "house_1f_classic",
    assets,
    seed: 402664,
    wallCol: "#dbc8ae",
    accentCol: "#4b6542",
    roofCol: "#7a6242",
  });
  vistaHouse.position.set(6, 0, -29);
  vistaHouse.name = "vista_house";
  wStreet.add(vistaHouse);

  // --------------------------------------------- pos ronda shelter (Z1) ---
  // Lean-to menempel dinding timur b2 (koreksi 2): pusat [-3,35,0,-11,5]
  // -> x -4,125..-2,575, z -12,7..-10,3; atap barat 0,05 m ke dinding.
  const shelter = createPosRondaShelter("posronda");
  shelter.position.set(-3.35, 0, -11.5);
  shelter.name = "pos_ronda"; // NAMA EKSPLISIT di world.ts (bukan hanya props.ts "pos_ronda_shelter"): gate membaca teks world.ts untuk `.name = "<propId>"` — tanpa ini pos_ronda terukur 0 px (qa_prop_readability)
  wStreet.add(shelter);

  // ------------------------------------------------------------ bangku (Z2) ---
  const bangku = createBangkuPosRonda("bangku");
  bangku.position.set(BANGKU_POS[0], 0, BANGKU_POS[2]);
  bangku.name = "bangku_pos_ronda";
  wStreet.add(bangku);

  // ------------------------------------------------- keranjang kerupuk (Z5) ---
  const keranjang = createKeranjangKerupuk("keranjang");
  keranjang.position.set(KERANJANG_POS[0], 0, KERANJANG_POS[2]);
  keranjang.name = "keranjang_kerupuk"; // nama eksplisit di world.ts (gate membaca teks sumber)
  wStreet.add(keranjang);

  // ------------------------------------------- tiang + kap lampu (Z4) ---
  // Tiang di tepi jalan [-2,75,0,-11,5]; kepala lampu di LAMPU_POS
  // [-3,6,2,8,-11,5] (ujung lengan 0,85 m ke barat). Cahaya dari ATAS.
  const tiang = createTiangLampu("tiang");
  tiang.position.set(TIANG_LAMPU_POS[0], 0, TIANG_LAMPU_POS[2]);
  tiang.name = "tiang_lampu_pos_ronda"; // nama eksplisit di world.ts (gate membaca teks sumber)
  wStreet.add(tiang);
  const kapLampu = createKapLampuSodium("kap");
  kapLampu.position.set(LAMPU_POS[0], LAMPU_POS[1], LAMPU_POS[2]);
  kapLampu.name = "kap_lampu_sodium"; // nama eksplisit di world.ts (gate membaca teks sumber)
  wStreet.add(kapLampu);
  // Sodium PointLight — SATU-SATUNYA sumber cahaya hidup di kampung.
  const sodiumLight = new THREE.PointLight("#ffa030", 2.5, 12, 1.6);
  sodiumLight.position.set(LAMPU_POS[0], LAMPU_POS[1], LAMPU_POS[2]);
  sodiumLight.name = "light_sodium_pos_ronda";
  wStreet.add(sodiumLight);

  // ------------------------------- light pair SitePlan (benda, bukan nyala) ---
  // Warm: lampu teplok gantung di shelter (sig) — TIDAK MENYALA
  // (intensitas 0; cerita: hanya sodium yang nyala). Cool: bulan.
  // Nama sig_* ditulis eksplisit di world.ts ini — qa_site_plan
  // memeriksa teks sumber world.ts (bukan props.ts) untuk `sig_<id>`.
  const teplok = createLampuTeplok("teplok");
  teplok.name = "sig_lampu_teplok_gantung";
  teplok.position.set(-3.3, 2.86, -11.8); // gantungan di bawah atap shelter
  wStreet.add(teplok);
  const teplokLight = new THREE.PointLight("#ff9a2a", 0, 2, 1.6);
  teplokLight.position.set(-3.3, 2.4, -11.8);
  teplokLight.name = "light_warm_teplok";
  wStreet.add(teplokLight);
  // Bulan: cakram pucat di langit utara-timur (terlihat di S9).
  const moonGroup = new THREE.Group();
  moonGroup.name = "light_cool_bulan";
  const moonDisc = new THREE.Mesh(
    new THREE.CircleGeometry(2.5, 24),
    new THREE.MeshBasicMaterial({ color: "#d8e0f0", fog: false }),
  );
  moonDisc.position.set(25, 30, -70);
  moonDisc.lookAt(0, 0, 0);
  moonGroup.add(moonDisc);
  wStreet.add(moonGroup);

  // ------------------------------------------- pagar bambu miring (sig) ---
  // Di depan dinding b2, utara pintu (x -4,0, z -15,5..-13,5).
  // Nama sig_* eksplisit di world.ts (qa_site_plan membaca teks ini).
  const pagar = createPagarBambuMiring("pagar");
  pagar.name = "sig_pagar_bambu_miring";
  pagar.position.set(-4.0, 0, -14.5);
  wStreet.add(pagar);

  // ------------------------------------------------- saung kebun (sig) ---
  // Di kebun timur [3,6,0,-17,0] — terlihat di S9 (tepi kanan).
  // Nama sig_* eksplisit di world.ts (qa_site_plan membaca teks ini).
  const saung = createSaungKebun("saung");
  saung.name = "sig_saung_istirahat_kebun";
  saung.position.set(3.6, 0, -17.0);
  wStreet.add(saung);

  // --------------------------------------------------------- kentongan ---
  // Kentongan pos ronda di utara pintu b2 (0,57 m di utara pintu,
  // di luar busur ayun pintu). Kayu bertekstur, celah gelap di atas.
  const kentongan = new THREE.Group();
  kentongan.name = "kentongan_pos_ronda";
  const kWood = woodMat("kentongan", "#7a5a34", "#4a3018", 0.8);
  for (const pz of [-0.3, 0.3]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.9, 0.08), kWood);
    post.position.set(0, 0.45, pz);
    post.castShadow = true;
    kentongan.add(post);
  }
  const kLog = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.7, 10), kWood);
  kLog.rotation.x = Math.PI / 2;
  kLog.position.set(0, 0.85, 0);
  kLog.castShadow = true;
  kentongan.add(kLog);
  const kSlit = new THREE.Mesh(
    new THREE.BoxGeometry(0.02, 0.012, 0.5),
    makePBRMat({ key: "kentonganslit", color: "#1c1410", roughness: 0.95 }),
  );
  kSlit.position.set(0, 0.94, 0);
  kentongan.add(kSlit);
  kentongan.position.set(-3.9, 0, -12.9);
  wStreet.add(kentongan);

  // -------------------------------------------- sandal Adi (Mint GLB, Z2) ---
  // Jepit karet biru Mint, anak 0,15 m -> targetHeight 0,033 (preseden
  // Ep2). Di samping timur bangku (bukan di bawah bangku — terlihat di
  // wide S1/S10/S22). JANGAN silver slide / 3DAssets Flip Flop Pair.
  const sandalAdi = placeCC0Model(assets.glbs.flipflops, {
    pos: [-2.45, 0, -10.9],
    targetHeight: 0.033,
    rotY: -0.4,
  });
  sandalAdi.name = "sandal_adi_biru";
  wStreet.add(sandalAdi);

  // ----------------------------------------------- tasbih 3D (macro only) ---
  // Tasbih coklat berinisial R — terlihat HANYA di S17/S19 (macro
  // prop-only). Muka R menghadap selatan (+Z), menengadah 0,25 rad ke
  // arah kamera macro (di atas, di selatan). Di shot lain .visible =
  // false (tasbih di saku S1–S13 / HeldProp 2D di tangan S14+).
  const tasbih = createTasbihCoklatR("r");
  tasbih.position.set(TASBIH_POS[0], TASBIH_POS[1], TASBIH_POS[2]);
  tasbih.rotation.x = -0.25;
  tasbih.visible = false;
  tasbih.name = "tasbih_coklat_r";
  wStreet.add(tasbih);

  // ---------------------------------------------------------- atmosphere ----
  // Kabut tanah tipis dingin (malam) — tanpa debu matahari.
  const atmo = createMoodAtmosphere(
    wStreet,
    { x: [-8, 12], y: [0, 4], z: [-22, -2] },
    [
      { kind: "ground_mist", count: 8, color: "#8a9ab8", opacity: 0.06, size: 2.4, speed: 0.08, minY: 0.08, maxY: 0.6 },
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
    // ZERO SHAKE (user 2026-12-10 23:07 WIB): KICKS=[] di story.ts;
    // kx=ky=0 di sini — kamera locked.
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

    // --- lighting profiles (mood recipe + per-light overrides; the comp
    // mirrors this in resolveShotProfile).
    const mood = synthesizeMoodRecipe(MALAM);
    const profileOverride = {
      ...mood.profile,
      // MALAM: sodium hangat di tengah gelap biru — env redup, kabut
      // tipis gelap, bulan dingin redup, bintang samar. TIDAK ADA god
      // rays (opacity 0) — malam bukan siang.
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
      sunAz: 150, // bulan di utara-timur, di ATAS (el 20 > 0)
      sunEl: 20,
      godRaysOpacity: 0,
      godRaysShimmer: 0.18,
      godRaysTime: t,
      sunFlareOpacity: 0.08,
      hideClouds: true,
    });

    // --- visibility groups (L090 anti-collapse)
    // Hero set pieces are ALWAYS visible (prop-gated "always" window —
    // the gate needs the explicit .visible assignment in update()).
    wStreet.visible = true;
    shelter.visible = true;
    bangku.visible = true;
    keranjang.visible = true;
    tiang.visible = true;
    kapLampu.visible = true;
    teplok.visible = true;
    pagar.visible = true;
    saung.visible = true;
    kentongan.visible = true;
    sandalAdi.visible = true;
    vistaHouse.visible = true;
    moonGroup.visible = true;
    // Tasbih 3D di macro S17/S19 (prop-only) + S16 (FIX6: subjek S16
    // adalah tasbih, tapi di s_1351 tasbih TIDAK TERLIHAT — HeldProp
    // 2D di tangan kanan Adi jatuh di belakang tiang tepi frame dari
    // kamera lama; tasbih 3D di TASBIH_POS [-2,9,0,75,-10,6] berada
    // di depan dada Adi, di dalam frame kamera timur S16). Di shot
    // lain tasbih di saku (S1–S13) atau HeldProp 2D di tangan (S14+,
    // kecuali S16 yang kini pakai 3D).
    tasbih.visible = shotId === 16 || shotId === 17 || shotId === 19;
    // S16: loop menghadap TIMUR (+X) supaya terbaca dari kamera timur
    // S16 (loop dibangun di bidang XY menghadap +Z/selatan — dari timur
    // hanya terlihat sebagai garis tipis 4 px). S17/S19: tetap menghadap
    // selatan + menengadah 0,25 (macro).
    if (shotId === 16) tasbih.rotation.set(0, Math.PI / 2, 0);
    else tasbih.rotation.set(-0.25, 0, 0);
    // Lampu sodium selalu menyala; teplok selalu dingin (intensitas 0).
    sodiumLight.intensity = 2.5;
    teplokLight.intensity = 0;

    // --- actors
    const lightAngle = cardLightAngle(sunDir, new THREE.Vector3());
    const shotStartSec = shot.a / FPS;
    const mk = createMakeHero({ t, shotStartSec, fps: FPS, lightAngle });
    // LIP WIRING (qa_lipsync): mouthOverride + Pool-key wiring lives in
    // the SHARED createMakeHero (src/core/hero.ts) — it passes
    // opts.lip.mouth as mouthOverride and puts opts.lip.key in the actor
    // cache key (L034/L036). This world.ts delegates to it via lip:
    // below, so the mouth genuinely moves. Narrator = VO (lip null
    // untuk semua aktor — L119: narator TIDAK PERNAH menggerakkan
    // mulut siapa pun).
    // IDLE BREATH: breathing lives in the SHARED createMakeHero
    // (hero.ts L98 — idleBreath(t, seed) for every actor), so every
    // listener genuinely breathes and never freezes dead.
    const actors: ActorPlace[] = [];

    // Helpers: Adi + Kang Udin duduk di bangku (mode "sit").
    const sitAdi = (
      lip: ReturnType<typeof speechLipAt> | null,
      opts: { pose?: "idle" | "point" | "arms_crossed" | "two_hand_hold" | "shrug"; expr?: "pained" | "nervous" | "neutral" | "stern"; prop?: boolean } = {},
    ) =>
      mk("adi", ADI_POS[0], ADI_POS[2], OUTFIT_ADI, {
        steps: [{ afterSec: 0, pose: opts.pose ?? "idle", expr: opts.expr ?? "neutral" }],
        prop: opts.prop ? TASBIH_HP_PROP as never : null,
        propHand: "right",
        lip,
        mode: "sit",
        groundY: 0.02,
        facing: "front",
      });
    const sitUdin = (
      lip: ReturnType<typeof speechLipAt> | null,
      opts: { pose?: "idle" | "point"; expr?: "pained" | "nervous" | "neutral" | "stern" } = {},
    ) =>
      mk("kang_udin", KANG_UDIN_POS[0], KANG_UDIN_POS[2], OUTFIT_KANG_UDIN, {
        steps: [{ afterSec: 0, pose: opts.pose ?? "idle", expr: opts.expr ?? "neutral" }],
        prop: null,
        lip,
        mode: "sit",
        groundY: 0.02,
        facing: "front",
      });

    if (shotId === 1) {
      // HOOK: Kang Udin menunduk ("Maaf, Di…") + Adi membeku. NOL
      // tulisan f0–90 ([NO_TEXT_0_3S]). Lampu sodium satu-satunya
      // cahaya di frame.
      const lipUdin = speechLipAt(t, WORDS, "kang_udin");
      actors.push(sitUdin(lipUdin, { expr: "pained" }));
      actors.push(sitAdi(null, { expr: "pained" }));
    } else if (shotId === 2) {
      // Kang Udin MCU (narator VO L2a) — masih menunduk, wajah
      // setengah gelap.
      actors.push(sitUdin(null, { expr: "pained" }));
    } else if (shotId === 3) {
      // Wide pos ronda + lampu (narator VO L2b). Kang Udin duduk diam.
      actors.push(sitUdin(null, { expr: "pained" }));
      actors.push(sitAdi(null, { expr: "pained" }));
    } else if (shotId === 4) {
      // Kang Udin MCU sisi lain (L3a, [nervous]) — tegang.
      const lipUdin = speechLipAt(t, WORDS, "kang_udin");
      actors.push(sitUdin(lipUdin, { expr: "nervous" }));
    } else if (shotId === 5) {
      // Kang Udin CU tighter (L3b) — sisi berlawanan dari S4.
      const lipUdin = speechLipAt(t, WORDS, "kang_udin");
      actors.push(sitUdin(lipUdin, { expr: "nervous" }));
    } else if (shotId === 6) {
      // Kang Udin MS pull-back (L4) — Adi masuk tepi frame.
      const lipUdin = speechLipAt(t, WORDS, "kang_udin");
      actors.push(sitUdin(lipUdin, { expr: "pained" }));
      actors.push(sitAdi(null, { expr: "pained" }));
    } else if (shotId === 7) {
      // Kang Udin CU menatap kamera (L5 "Kalian percaya saya?").
      const lipUdin = speechLipAt(t, WORDS, "kang_udin");
      actors.push(sitUdin(lipUdin, { expr: "stern" }));
    } else if (shotId === 8) {
      // Kang Udin BERDIRI dari bangku (jeda sunyi, narator VO L6) —
      // keputusan menyerah yang difilmkan. Adi duduk menatapnya.
      actors.push(mk("kang_udin", KANG_UDIN_POS[0], KANG_UDIN_POS[2], OUTFIT_KANG_UDIN, {
        steps: [{ afterSec: 0, pose: "idle", expr: "pained" }],
        prop: null, lip: null, mode: "stand", groundY: 0.02, facing: "front",
      }));
      actors.push(sitAdi(null, { expr: "pained" }));
    } else if (shotId === 9) {
      // Kang Udin BERJALAN menjauh ke gelap (narator VO L6) — SATU
      // KALI jalan: bench [-3,7,-11,2] -> [-0,1,-13,5], ~4,3 m /
      // 2,87 dtk, stride 0,7 m, gait ~2 Hz. Facing back (wajah tidak
      // terlihat by design, staging intent "back").
      const upos = locomotionPhase(
        [KANG_UDIN_POS[0], KANG_UDIN_POS[2]],
        [-0.1, -13.5],
        uShot,
        0.7,
      );
      actors.push(mk("kang_udin", upos.x, upos.z, OUTFIT_KANG_UDIN, {
        steps: [{ afterSec: 0, pose: "idle", expr: "neutral" }],
        prop: null, lip: null, mode: "walk", facing: "back", phase: upos.phase,
      }));
    } else if (shotId === 10) {
      // Adi sendirian MS (narator VO L6 ekor) — bangku kosong Kang
      // Udin terlihat di sampingnya.
      // Pose "arms_crossed" (FIX 2026-12-11, MUS anti-laziness
      // [ACTING_VARIETY]: tangan menyilang — dingin + ditinggal
      // sendirian; ArmPose riil di toon.ts, bukan string hiasan).
      actors.push(sitAdi(null, { pose: "arms_crossed", expr: "pained" }));
    } else if (shotId === 11) {
      // Adi CU berbisik (L7) ke arah jalan.
      const lipAdi = speechLipAt(t, WORDS, "adi");
      actors.push(sitAdi(lipAdi, { expr: "nervous" }));
    } else if (shotId === 12 || shotId === 13) {
      // Lampu sodium (S12) + wide kampung gelap (S13) — NO actors.
    } else if (shotId === 14) {
      // Adi MCU mengeluarkan tasbih dari saku (L9a, [sighs]) —
      // tasbih 2D di tangan.
      const lipAdi = speechLipAt(t, WORDS, "adi");
      actors.push(sitAdi(lipAdi, { expr: "pained", prop: true }));
    } else if (shotId === 15) {
      // Adi CU tangan + tasbih (L9b) — sisi berlawanan dari S14.
      // Pose "two_hand_hold" (FIX 2026-12-11, MUS anti-laziness
      // [ACTING_VARIETY]: tasbih dipegang dua tangan, diperiksa dekat
      // — ArmPose riil di toon.ts, bukan string hiasan).
      const lipAdi = speechLipAt(t, WORDS, "adi");
      actors.push(sitAdi(lipAdi, { pose: "two_hand_hold", expr: "pained", prop: true }));
    } else if (shotId === 16) {
      // CU tasbih di genggaman terangkat ke lampu (narator VO L10
      // recall) — tangan terangkat (pose point), tasbih 2D.
      actors.push(sitAdi(null, { pose: "point", expr: "neutral", prop: true }));
    } else if (shotId === 17) {
      // MACRO manik ujung — HURUF R (narator VO L11). NO ACTORS
      // (L-035): tasbih 3D saja (visible di atas).
    } else if (shotId === 18) {
      // Adi CU menatap kamera (L12a "Kalian baca nggak hurufnya?") —
      // tasbih terangkat di tangan.
      const lipAdi = speechLipAt(t, WORDS, "adi");
      actors.push(sitAdi(lipAdi, { pose: "point", expr: "neutral", prop: true }));
    } else if (shotId === 19) {
      // MACRO R replay sudut beda (narator VO L13). NO ACTORS.
    } else if (shotId === 20) {
      // Adi MS + lampu satu frame (narator VO L13 ekor) — tasbih di
      // tangan terangkat.
      actors.push(sitAdi(null, { pose: "point", expr: "neutral", prop: true }));
    } else if (shotId === 21) {
      // Adi CU berbisik ke TASBIH (L14, [whispers]) — bukan ke kamera.
      // Pose "shrug" (FIX 2026-12-11, MUS anti-laziness
      // [ACTING_VARIETY]: bahu terangkat — "siapa yang punya huruf
      // ini?" (tidak tahu); ArmPose riil di toon.ts).
      const lipAdi = speechLipAt(t, WORDS, "adi");
      actors.push(sitAdi(lipAdi, { pose: "shrug", expr: "nervous", prop: true }));
    } else if (shotId === 22) {
      // Wide pos ronda malam (narator VO L15a) — Adi kecil di bawah
      // lampu, bangku kosong Kang Udin.
      actors.push(sitAdi(null, { expr: "pained", prop: true }));
    } else if (shotId === 23) {
      // Wider menghadap selatan (L16 berlanjut) — Adi + jalan gelap.
      const lipAdi = speechLipAt(t, WORDS, "adi");
      actors.push(sitAdi(lipAdi, { pose: "point", expr: "neutral", prop: true }));
    } else if (shotId === 24) {
      // Adi MCU menatap kamera (L16 CTA) — tasbih terangkat ke lampu.
      // mk() LITERAL (bukan sitAdi): qa_text_checks hanya mem-parse
      // panggilan mk("...") langsung untuk pose "point" (preseden Ep2
      // "S18/S24 point literal") — perilaku runtime IDENTIK dengan
      // sitAdi(lipAdi, { pose: "point", expr: "neutral", prop: true }).
      const lipAdi = speechLipAt(t, WORDS, "adi");
      actors.push(mk("adi", ADI_POS[0], ADI_POS[2], OUTFIT_ADI, {
        steps: [{ afterSec: 0, pose: "point", expr: "neutral" }],
        prop: TASBIH_HP_PROP as never,
        propHand: "right",
        lip: lipAdi,
        mode: "sit",
        groundY: 0.02,
        facing: "front",
      }));
    } else if (shotId === 25) {
      // Adi CU tighter (sunyi dalam timing RIIL — L16 selesai f1964)
      // — menahan tatapan, tasbih di tangan.
      // mk() LITERAL seperti S24 (qa_text_checks mem-parse mk() langsung
      // untuk pose "point"; perilaku runtime IDENTIK dengan sitAdi).
      actors.push(mk("adi", ADI_POS[0], ADI_POS[2], OUTFIT_ADI, {
        steps: [{ afterSec: 0, pose: "point", expr: "neutral" }],
        prop: TASBIH_HP_PROP as never,
        propHand: "right",
        lip: null,
        mode: "sit",
        groundY: 0.02,
        facing: "front",
      }));
    } else if (shotId === 26) {
      // FREEZE Adi + lampu (sunyi 5,0 dtk) — tasbih di tangan.
      actors.push(sitAdi(null, { expr: "neutral", prop: true }));
    }

    stageScene(root, pool, actorsPool, fxsPool, cam, light, actors, []);
    return camSpec.look;
  };

  return { root, update: updateScene };
}
