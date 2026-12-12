// world.ts Ep5 posyandu pagi — interior muka terbuka rumah Bu Wati,
// groundY 0, dinding belakang slab-cells lubang pintu/jendela riil,
// meja posyandu topY 0,75 buku+surat+bantalan+tensimeter support
// terpisah, Emak sit_chair seat 0,45 kaki lantai, timbangan support
// lantai, kardus kelima stack tepi timur luar corridor, tiang x+-3,1.
// Shake 0, cahaya pagi dari atas/depan, beam cone terbuka muka
// terbuka ke lantai opacity 0,09-0,10, debu hanya di beam.
import * as THREE from "three";
import { LoadedAssets, preloadAssetPack } from "../../core/assets";
import { createMoodAtmosphere } from "../../core/atmosphere";
import { Actor, ActorPlace, Fx, Pool, cardLightAngle, lipSyncAt, stageScene } from "../../core/cast";
import { createMakeHero } from "../../core/hero";
import { createHorizonEnvironment } from "../../core/horizon";
import { LightKey } from "../../core/lights";
import { synthesizeMoodRecipe } from "../../core/sceneBlueprint";
import { applyPBRShotLighting, createLightBeam, createSkyRig, updateLightBeam } from "../../core/worldHelpers";
import { StoryWorld } from "../../core/ShortComposition";
import { Cam, FPS, V3 } from "../../core/camera";
import { placeCC0Model } from "../../core/glbRegistry";
import { defineHeroProp } from "../../core/heroProps";
import { createKardus, createKursiTeras, createMejaBaku, createWallWithOpenings } from "../../core/rumahEmakWorld";
import { POS, SHOTS, WORDS, cameraFor } from "./story";
import {
  BUKU_PENA_PROP, JEMPOL_PROP, SURAT_PROP, TAS_PROP, boxMesh, bukuPageMat,
  clothMat, kardusMat, kertasMat, lakbanMat, leafMat, logamMat,
  plasterMat, roofMat, suratPageMat, tileMat, tintaMat, weaveMat, woodMat,
} from "./props";

let loadPromise: Promise<{ assets: LoadedAssets }> | null = null;
let loadedPack: { assets: LoadedAssets } | null = null;
export function waitCapJempolYangDitolakAssets(): Promise<{ assets: LoadedAssets }> {
  if (!loadPromise) {
    loadPromise = preloadAssetPack({
      hdris: { day: "pbr/hdri/kiara_3_morning_1k.hdr" },
      pbr: ["concrete_moss", "clay_plaster", "brown_planks_05", "clay_roof_tiles_02"],
      glbs: { flipflops: "models/mint/rubber-flip-flops/rubber-flip-flops.glb" },
    }).then((assets) => { loadedPack = { assets }; return loadedPack; });
  }
  return loadPromise;
}

const PAGI = { timeOfDay: "morning" as const, weather: "clear" as const, tone: "warm" as const, hasWarmSource: true };
const OUTFIT_EMAK = {
  jacket: "#8a6a7a", collar: "#f2ead8", dress: "#7a5a6a", pants: "#4a3a42", boots: "#382b24",
  skin: "#d8a87e", hair: "#c8c0b8", hairStyle: "bob" as const,
  hat: "hijab" as const, hatCol: "#f2ead8", build: "adult" as const, gender: "female" as const,
};
const OUTFIT_LARAS = {
  jacket: "#2e7a7a", collar: "#ede3ce", dress: "#3a8a8a", pants: "#2b3a3a", boots: "#2a2018",
  skin: "#e8b98d", hair: "#241d1a", hairStyle: "bob" as const,
  hat: "hijab" as const, hatCol: "#2e6a6a", build: "adult" as const, gender: "female" as const,
};
const OUTFIT_BU_WATI = {
  jacket: "#2e6a4a", collar: "#f2ead8", dress: "#3a7a54", pants: "#2b3a2e", boots: "#2a2018",
  skin: "#e0aa80", hair: "#3a2c22", hairStyle: "bob" as const,
  hat: "hijab" as const, hatCol: "#e8e2cc", build: "adult" as const, gender: "female" as const,
};
const OUTFIT_HENDRA = {
  jacket: "#2a3a5a", collar: "#ffffff", pants: "#26221e", boots: "#1f1813",
  skin: "#e8b98d", hair: "#1c191d", hairStyle: "sidepart" as const,
  build: "adult" as const, gender: "male" as const,
};
const OUTFIT_PAK_RT = {
  jacket: "#6a5a3a", collar: "#f2ead8", pants: "#3a3428", boots: "#2a2018",
  skin: "#d8a87e", hair: "#2c2620", hairStyle: "sidepart" as const,
  hat: "peci" as const, hatCol: "#22262c", build: "adult" as const, gender: "male" as const,
};

// Binding speaker->Outfit eksplisit (qa_cast_gender): satu voice =
// satu speaker, gender outfit = gender voice.
const CAST_OUTFITS = {
  "hendra": OUTFIT_HENDRA, "bu_wati": OUTFIT_BU_WATI, "laras": OUTFIT_LARAS,
  "pak_rt": OUTFIT_PAK_RT, "emak": OUTFIT_EMAK,
};
void CAST_OUTFITS;

export function createCapJempolYangDitolakWorld(): StoryWorld {
  const root = new THREE.Group();
  root.name = "cap_jempol_yang_ditolak";
  const pool = new Pool();
  const actorsPool: Actor[] = [];
  const fxsPool: Fx[] = [];
  const assets: LoadedAssets = loadedPack?.assets ?? { hdris: {}, pbr: {}, glbs: {} };

  defineHeroProp("buku_posyandu", { kind: "prop", shape: "posyandu record book six years same escort name on table", colorHex: "#2e6a4a", heightM: 0.04, widthM: 0.32 });
  defineHeroProp("surat_kuasa", { kind: "prop", shape: "power of attorney letter empty thumbprint box on table", colorHex: "#f8f4e8", heightM: 0.012, widthM: 0.26 });
  defineHeroProp("bantalan_cap", { kind: "prop", shape: "blue thumbprint ink pad on posyandu table", colorHex: "#2a3a8a", heightM: 0.025, widthM: 0.14 });
  defineHeroProp("tensimeter", { kind: "prop", shape: "blood pressure gauge and cuff on posyandu table", colorHex: "#3a3f46", heightM: 0.09, widthM: 0.14 });
  defineHeroProp("timbangan", { kind: "prop", shape: "standing body scale with dial at west edge", colorHex: "#b8bcc2", heightM: 1.05, widthM: 0.4 });
  defineHeroProp("meja_posyandu", { kind: "prop", shape: "posyandu table top 0.75", colorHex: "#7a5a3a", heightM: 0.75, widthM: 1.4 });
  defineHeroProp("kursi_emak", { kind: "prop", shape: "rattan chair seat 0.45 posyandu", colorHex: "#a8825a", heightM: 0.95, widthM: 0.72 });
  defineHeroProp("kardus_kelima", { kind: "prop", shape: "five cardboard boxes stacked at east edge", colorHex: "#b98d5a", heightM: 1.35, widthM: 0.55 });
  defineHeroProp("tas_emak", { kind: "prop", held2d: true, shape: "brown bag held by Laras", colorHex: "#8a6238", heightM: 0.3, widthM: 0.3 });
  defineHeroProp("jempol_bertinta", { kind: "prop", held2d: true, shape: "Emak thumb with blue ink raised proudly", colorHex: "#2a3a8a", heightM: 0.09, widthM: 0.05 });
  defineHeroProp("sandal_mint", { kind: "sandal", shape: "blue Mint rubber flip-flops", colorHex: "#1c5fa8", heightM: 0.03, widthM: 0.24 });

  const sky = createSkyRig(root, { shadowRange: 28, withClouds: true });
  const set = new THREE.Group();
  set.name = "posyandu_pagi";
  root.add(set);
  set.add(createHorizonEnvironment({
    key: "capjempol_hor", biome: "forest_valley", assets, center: [0, 0, 2],
    baseY: -0.18, outerRadius: 200, setting: "kampung posyandu pagi",
    farField: { theme: "kampung", landmarks: ["kelapa", "beringin"] },
  }));

  // Lantai posyandu rata groundY 0 (top persis 0) + teras depan
  const lantai = boxMesh(6.8, 0.12, 3.2, tileMat("posyandu", "#e8e0cc", "#8aa888"), "lantai_posyandu");
  lantai.position.set(0, -0.06, 0); set.add(lantai);
  const teras = boxMesh(9, 0.12, 3.9, tileMat("teras", "#b98a62", "#8a6238"), "teras_depan");
  teras.position.set(0, -0.06, 3.55); set.add(teras);
  // Tikar anyaman foreground (fix rater: coklat flat ~22% frame):
  // bidang bertekstur weave di teras depan, bottom persis top teras.
  const tikar = boxMesh(3.4, 0.02, 1.5, weaveMat("tikar", "#c8a86a", "#7a9a5a"), "tikar_anyaman");
  tikar.position.set(0, 0.01, 2.75); set.add(tikar);
  const tikarTepi = boxMesh(3.4, 0.024, 0.12, clothMat("tikar_tepi", "#8a3a3a", "#5d2626"), "tikar_tepi");
  tikarTepi.position.set(0, 0.012, 2.06); set.add(tikarTepi);

  // Dinding belakang slab-cells lubang RIIL pintu+jendela + samping.
  // Muka depan TERBUKA (posyandu rumah Bu Wati pagi).
  const wallMat = plasterMat("dinding", "#e2e8d2");
  const belakang = createWallWithOpenings({
    id: "dinding_belakang", mat: wallMat, xMin: -3.4, xMax: 3.4, z: -1.6, height: 3,
    openings: [
      { id: "pintu", kind: "pintu", cx: -2.4, w: 0.9, sillY: 0, h: 2.1 },
      { id: "jendela", kind: "jendela", cx: 1.7, w: 1.3, sillY: 0.95, h: 1.15 },
    ],
  });
  set.add(belakang.group);
  for (const sx of [-1, 1]) {
    const side = boxMesh(0.15, 3, 3.125, plasterMat(`samping${sx}`, "#d8e0c2"), `dinding_samping_${sx < 0 ? "kiri" : "kanan"}`);
    side.position.set(sx * 3.4, 1.5, 0.0375); set.add(side);
  }
  const trim = woodMat("kusen", "#2e6a4a", "#1e4a32");
  for (const x of [-2.85, -1.95]) {
    const post = boxMesh(0.08, 2.1, 0.2, trim, "kusen_pintu");
    post.position.set(x, 1.05, -1.6); set.add(post);
  }
  // Daun pintu terbuka ke dalam, tidak menutup lubang riil
  const leaf = boxMesh(0.05, 2.0, 0.85, woodMat("daun_pintu", "#7a5a3a", "#4a3018"), "daun_pintu");
  leaf.position.set(-2.92, 1.0, -1.15); leaf.rotation.y = -0.25; set.add(leaf);
  for (let i = 0; i < 4; i++) {
    const slat = boxMesh(1.3, 0.05, 0.04, woodMat(`kisi${i}`, "#8a6a42", "#5d4126"), "kisi_jendela");
    slat.position.set(1.7, 1.1 + i * 0.28, -1.6); slat.rotation.x = 0.5; set.add(slat);
  }
  const winFrame = boxMesh(1.3, 0.08, 0.06, trim, "kusen_jendela");
  winFrame.position.set(1.7, 0.91, -1.49); set.add(winFrame);
  // Dressing dinding belakang (fix rater: krem polos dominan) —
  // semua bertekstur, di atas garis kepala aktor, tanpa teks
  // (nol tulisan 0-3 dtk): gorden anyaman jendela, panel anyaman,
  // rak obat kayu + botol warna, piring rotan.
  for (const gx of [1.12, 2.28]) {
    const gorden = boxMesh(0.34, 1.15, 0.05, weaveMat(`gorden${gx}`, "#2e7a7a", "#1e5656"), "gorden_jendela");
    gorden.position.set(gx, 1.52, -1.47); set.add(gorden);
  }
  const panel = boxMesh(0.95, 0.7, 0.05, weaveMat("panel_anyaman", "#c8a86a", "#8a6238"), "panel_anyaman");
  panel.position.set(-0.85, 2.25, -1.5); set.add(panel);
  const rak = boxMesh(1.1, 0.06, 0.2, woodMat("rak_obat", "#7a5a3a", "#4a3018"), "rak_obat");
  rak.position.set(0.35, 2.05, -1.42); set.add(rak);
  const botolCols: Array<[string, string]> = [["#3a7ab0", "#26567e"], ["#b05a3a", "#7e3c26"], ["#3a9a5a", "#266a3c"], ["#c8a83a", "#8a7426"], ["#8a5ab0", "#5d3c7e"]];
  botolCols.forEach(([c, d], i) => {
    const botol = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.2, 10), clothMat(`botol${i}`, c, d));
    botol.name = `botol_obat_${i}`; botol.position.set(-0.05 + i * 0.2, 2.18, -1.42);
    botol.castShadow = true; set.add(botol);
  });
  for (let i = 0; i < 3; i++) {
    const piring = new THREE.Mesh(new THREE.CylinderGeometry(0.17 - i * 0.03, 0.17 - i * 0.03, 0.03, 16), weaveMat(`piring${i}`, "#d8b878", "#a8824a"));
    piring.name = `piring_rotan_${i}`; piring.rotation.x = Math.PI / 2;
    piring.position.set(-1.75 + i * 0.42, 2.45, -1.5); piring.castShadow = true; set.add(piring);
  }
  // Hijauan di luar lubang jendela/pintu (terlihat lewat lubang riil)
  for (let i = 0; i < 3; i++) {
    const bush = new THREE.Mesh(new THREE.SphereGeometry(0.55, 10, 8), leafMat(`luar${i}`));
    bush.name = "semak_luar"; bush.position.set(1.1 + i * 0.65, 0.75, -2.5); bush.castShadow = true; set.add(bush);
  }

  const roof = roofMat();
  for (const s of [-1, 1]) {
    const slope = boxMesh(7.4, 0.08, 2.4, roof, "atap_rumah");
    slope.position.set(0, 3.75, -0.1 + s * 0.95); slope.rotation.x = s * 0.5; set.add(slope);
  }
  const atapDepan = boxMesh(7.0, 0.07, 1.1, roof, "atap_depan");
  atapDepan.position.set(0, 2.8, 1.85); atapDepan.rotation.x = 0.28; set.add(atapDepan);
  // Plafon interior posyandu y3,04 (user 2026-12-12: interior wajib atap/plafon, jangan bocorkan langit)
  const plafon = boxMesh(6.8, 0.12, 3.2, plasterMat("plafon", "#e8e0cc"), "plafon_posyandu");
  plafon.position.set(0, 3.1, -0.1); set.add(plafon);
  // Tiang muka terbuka tepi luar x+-3,1 z1,6 (corridor wajah jauh)
  for (const sx of [-1, 1]) {
    const tiang = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 2.6, 10), woodMat(`tiang${sx}`, "#7a5a3a", "#4a3018"));
    tiang.name = sx < 0 ? "tiang_kiri" : "tiang_kanan";
    tiang.position.set(sx * 3.1, 1.3, 1.6); tiang.castShadow = true; set.add(tiang);
  }

  // Meja posyandu topY 0,75 + prop support permukaan meja terpisah
  const meja = createMejaBaku({
    id: "meja_posyandu", x: POS.meja[0], z: POS.meja[2], w: 1.4, d: 0.65, topY: 0.75,
    mat: woodMat("meja", "#7a5a3a", "#4a3018"),
  });
  meja.group.name = "meja_posyandu"; set.add(meja.group);

  // Buku posyandu: badan bottom 0,75 top 0,79 + halaman bukti di atas
  const buku_posyandu = new THREE.Group(); buku_posyandu.name = "buku_posyandu";
  const bukuBody = boxMesh(0.32, 0.04, 0.22, clothMat("sampul_buku", "#2e6a4a", "#1e4a32"), "buku_body");
  bukuBody.position.set(POS.buku[0], 0.75 + 0.02, POS.buku[2]); buku_posyandu.add(bukuBody);
  const bukuPage = boxMesh(0.29, 0.006, 0.19, bukuPageMat(), "halaman_buku");
  bukuPage.position.set(POS.buku[0], 0.79 + 0.003, POS.buku[2]); buku_posyandu.add(bukuPage);
  // Cap jempol di permukaan buku: disc tinta bottom persis top
  // halaman 0,796, muncul mulai S18 (Emak cap ke buku bukan surat)
  const capDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.004, 12), tintaMat());
  capDisc.name = "cap_jempol_buku";
  capDisc.position.set(-0.2, 0.796 + 0.002, 0.85); capDisc.castShadow = true;
  buku_posyandu.add(capDisc);
  set.add(buku_posyandu);

  // Surat kuasa: kertas bottom 0,75 kotak cap KOSONG, di meja sampai
  // S17 lalu grip Hendra (tidak ada dua surat)
  const surat_kuasa = new THREE.Group(); surat_kuasa.name = "surat_kuasa";
  const suratBody = boxMesh(0.26, 0.012, 0.18, kertasMat(), "surat_body");
  suratBody.position.set(POS.surat[0], 0.75 + 0.006, POS.surat[2]);
  suratBody.rotation.y = 0.12; surat_kuasa.add(suratBody);
  const suratPage = boxMesh(0.24, 0.004, 0.16, suratPageMat(), "halaman_surat");
  suratPage.position.set(POS.surat[0], 0.762 + 0.002, POS.surat[2]);
  suratPage.rotation.y = 0.12; surat_kuasa.add(suratPage);
  set.add(surat_kuasa);

  // Bantalan cap jempol support meja di antara buku dan surat
  const bantalan_cap = boxMesh(0.14, 0.025, 0.1, tintaMat(), "bantalan_cap");
  bantalan_cap.position.set(POS.bantalan[0], 0.75 + 0.0125, POS.bantalan[2]); set.add(bantalan_cap);
  const bantalanTutup = boxMesh(0.15, 0.008, 0.11, logamMat(), "tutup_bantalan");
  bantalanTutup.position.set(POS.bantalan[0], 0.75 + 0.004, POS.bantalan[2] + 0.14); set.add(bantalanTutup);

  // Tensimeter support meja: kotak gauge + manset + selang ke manset
  const tensimeter = new THREE.Group(); tensimeter.name = "tensimeter";
  const tensiBox = boxMesh(0.14, 0.09, 0.1, clothMat("tensi_box", "#3a3f46", "#262a30"), "tensi_box_mesh");
  tensiBox.position.set(-0.45, 0.75 + 0.045, 1.05); tensimeter.add(tensiBox);
  const gauge = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.02, 14), logamMat());
  gauge.name = "gauge_tensi"; gauge.rotation.x = Math.PI / 2.6;
  gauge.position.set(-0.45, 0.75 + 0.1, 1.03); gauge.castShadow = true; tensimeter.add(gauge);
  const manset = boxMesh(0.16, 0.03, 0.09, clothMat("manset", "#2a4a6a", "#1c344c"), "manset_tensi");
  manset.position.set(-0.45, 0.75 + 0.015, 0.82); tensimeter.add(manset);
  set.add(tensimeter);

  // Kursi Emak sit_chair seat 0,45 + tongkat bersandar dinding
  const kursi = createKursiTeras({
    id: "kursi_emak", x: POS.emak[0], z: POS.emak[2],
    matKayu: woodMat("kursi_kayu", "#8a6238", "#5d4126"),
    matAnyaman: weaveMat("kursi_anyaman", "#c8a86a", "#a8824a"),
  });
  kursi.group.name = "kursi_emak"; set.add(kursi.group);
  const tongkat = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.024, 0.98, 8), woodMat("tongkat", "#7a5426", "#4a3018"));
  tongkat.name = "tongkat_emak"; tongkat.position.set(-1.38, 0.475, -1.44);
  tongkat.rotation.x = 0.14; tongkat.castShadow = true; set.add(tongkat);

  // Timbangan berdiri support lantai tepi barat: alas+tiang+dial
  const timbangan = new THREE.Group(); timbangan.name = "timbangan";
  const alas = boxMesh(0.4, 0.06, 0.4, logamMat(), "alas_timbangan");
  alas.position.set(-2.35, 0.03, -0.55); timbangan.add(alas);
  const tiangTimbang = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.95, 10), logamMat());
  tiangTimbang.name = "tiang_timbangan"; tiangTimbang.position.set(-2.35, 0.53, -0.7);
  tiangTimbang.castShadow = true; timbangan.add(tiangTimbang);
  const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.05, 18), kertasMat());
  dial.name = "dial_timbangan"; dial.rotation.x = Math.PI / 2;
  dial.position.set(-2.35, 1.02, -0.68); dial.castShadow = true; timbangan.add(dial);
  const jarum = boxMesh(0.015, 0.1, 0.01, tintaMat(), "jarum_timbangan");
  jarum.position.set(-2.35, 1.04, -0.65); jarum.rotation.z = 0.5; timbangan.add(jarum);
  set.add(timbangan);

  // Kardus kelima: 5 stack tepi timur luar corridor/disc
  const kardusList = [
    createKardus({ id: "kardus_1", x: 2.75, z: 1.95, matKardus: kardusMat(), matLakban: lakbanMat() }),
    createKardus({ id: "kardus_2", x: 2.75, z: 2.6, matKardus: kardusMat(), matLakban: lakbanMat() }),
    createKardus({ id: "kardus_3", x: 2.75, z: 1.95, stackLevel: 1, matKardus: kardusMat(), matLakban: lakbanMat() }),
    createKardus({ id: "kardus_4", x: 2.75, z: 2.6, stackLevel: 1, matKardus: kardusMat(), matLakban: lakbanMat() }),
    createKardus({ id: "kardus_5", x: 2.75, z: 1.95, stackLevel: 2, matKardus: kardusMat(), matLakban: lakbanMat() }),
  ];
  const kardus_kelima = new THREE.Group(); kardus_kelima.name = "kardus_kelima";
  kardusList.forEach((k) => kardus_kelima.add(k.group));
  set.add(kardus_kelima);

  // Dressing pagi: pot toga tepi depan, pohon, pagar bambu
  for (let i = 0; i < 4; i++) {
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.12, 0.3, 10), clothMat(`pot${i}`, "#a85c40", "#7a3c28"));
    pot.name = `pot_toga_${i}`; pot.position.set(-3.05, 0.15, -0.9 + i * 0.55); pot.castShadow = true; set.add(pot);
    const daun = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), leafMat(`toga${i}`));
    daun.name = `daun_toga_${i}`; daun.position.set(-3.05, 0.48, -0.9 + i * 0.55); daun.castShadow = true; set.add(daun);
  }
  const pohon = new THREE.Group(); pohon.name = "pohon_mangga";
  const batang = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 2.6, 8), woodMat("batang", "#6a4a2c", "#42301a"));
  batang.position.set(-4.8, 1.3, 4.6); batang.castShadow = true; pohon.add(batang);
  for (let i = 0; i < 5; i++) {
    const crown = new THREE.Mesh(new THREE.SphereGeometry(1.05 - i * 0.1, 12, 10), leafMat(`mangga${i}`));
    crown.position.set(-4.8 + (i % 3 - 1) * 0.7, 3.1 + i * 0.28, 4.6 + (i % 2) * 0.5);
    crown.castShadow = true; pohon.add(crown);
  }
  set.add(pohon);
  for (let i = 0; i < 9; i++) {
    const bambu = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.0, 6), weaveMat(`pagar${i}`, "#c8a86a", "#a8824a"));
    bambu.name = "pagar_bambu"; bambu.position.set(-4.4 + i * 0.55, 0.5, 5.6); bambu.castShadow = true; set.add(bambu);
  }
  // Sandal Mint biru NEMPEL kaki Emak sit_chair (fix rater: lepas
  // jauh di lantai t0,5/59,8): pasangan persis di depan kursi
  // Emak x-0,75, tepi depan kursi z0,56, sandal z0,78 di bawah
  // kaki yang menapak lantai (bottom groundY).
  const sandal = new THREE.Group(); sandal.name = "sandal_mint";
  for (let i = 0; i < 2; i++) {
    const fb = placeCC0Model(assets.glbs.flipflops, { pos: [-0.9 + i * 0.2, 0, 0.78], targetHeight: 0.033, label: `sandal_mint_${i}` });
    sandal.add(fb);
  }
  set.add(sandal);

  // Beam cone terbuka muka terbuka pagi -> lantai, dari atas
  const beams = new THREE.Group(); beams.name = "light_beams";
  const beamList = [
    createLightBeam({ from: [-1.9, 2.65, 1.55], to: [-1.35, 0, 0.55], opacity: 0.1, name: "beam_pagi_1" }),
    createLightBeam({ from: [0.9, 2.65, 1.55], to: [1.35, 0, 0.6], opacity: 0.09, name: "beam_pagi_2" }),
  ];
  beamList.forEach((b) => beams.add(b));
  set.add(beams);
  const atmo = createMoodAtmosphere(set, { x: [-4, 4], y: [0, 3.5], z: [-1.5, 4] }, [
    { kind: "sunlit_dust", count: 40, color: "#ffd9a8", opacity: 0.35, size: 0.05, speed: 0.16, minY: 0.4, maxY: 2.6 },
  ], { minCamDist: 1.8 });
  void atmo;

  const updateScene = (
    shotId: number, f: number, cam: THREE.PerspectiveCamera,
    scene: THREE.Scene, gl?: THREE.WebGLRenderer,
  ): V3 => {
    const t = f / FPS;
    const shot = SHOTS.find((s) => s.id === shotId) ?? SHOTS[0];
    const baseCam = cameraFor(shotId, f);
    const camSpec: Cam = { pos: baseCam.pos, look: baseCam.look, fov: baseCam.fov, roll: baseCam.roll };
    const mood = synthesizeMoodRecipe(PAGI);
    const sunDir = applyPBRShotLighting(sky, shotId, shot.light as LightKey, camSpec, cam, scene, {
      gl, hdriKey: "day", hdriTex: assets.hdris.day,
      profileOverride: {
        ...mood.profile, envIntensity: 0.7,
        fog: { ...mood.profile.fog, density: 0.004, color: "#c8d0b8" },
        sun: { ...mood.profile.sun, color: "#ffe4ae", intensity: 1.45 },
        hemi: { ...mood.profile.hemi, skyColor: "#9ab8d4", groundColor: "#8a7a5a", intensity: 0.65 },
        scatter: { ...mood.profile.scatter, stars: 0, sunGlowCol: "#ffe4ae" },
      },
      sunMode: "world", godRaysAnchor: "world", sunAz: 85, sunEl: 42,
      disableGodRays: true, sunFlareOpacity: 0.2, hideClouds: false,
    });
    beamList.forEach((b) => updateLightBeam(b, t));
    // Surat: grip Hendra disodorkan S1-S2 (hook aksi dimainkan),
    // di meja S3-S17, grip lagi S18+; cap disc di buku mulai S18.
    // Satu surat saja, tidak ada duplikat meja+tangan.
    surat_kuasa.visible = shotId >= 3 && shotId <= 17;
    capDisc.visible = shotId >= 18;
    buku_posyandu.visible = true;
    bantalan_cap.visible = true;
    tensimeter.visible = true;
    meja.group.visible = true;
    kursi.group.visible = true;
    timbangan.visible = true;
    kardus_kelima.visible = true;
    beams.visible = true;
    sandal.visible = true;
    pohon.visible = true;

    const lightAngle = cardLightAngle(sunDir, new THREE.Vector3());
    const mk = createMakeHero({ t, shotStartSec: shot.a / FPS, fps: FPS, lightAngle });
    const actors: ActorPlace[] = [];
    // Staging per-shot: subjek + wide/medium pasangan saja (aktor
    // non-subjek di luar frame = face cropped, gate face_probe).
    const show = (id: string) => {
      if (shot.subject === id) return true;
      if (shotId === 1) return ["emak", "hendra"].includes(id);
      if (shotId === 26) return ["emak", "laras"].includes(id);
      if (shotId === 7) return id === "bu_wati";
      if (shotId === 14 || shotId === 15) return id === "hendra";
      if (shotId === 21 || shotId === 22) return ["emak", "pak_rt", "hendra"].includes(id);
      if (shotId === 18 || shotId === 20 || shotId === 23) return id === "hendra";
      if (shotId === 4) return id === "bu_wati";
      return false;
    };
    if (show("emak")) actors.push(mk("emak", POS.emak[0], POS.emak[2], OUTFIT_EMAK, {
      // S26 ekor diisi aksi: jempol bertinta turun point->idle.
      steps: shotId === 26
        ? [{ afterSec: 0, pose: "point" as const, expr: "relief" as const }, { afterSec: 0.7, pose: "idle" as const, expr: "neutral" as const }]
        : [{ afterSec: 0, pose: shotId >= 18 ? "point" as const : "idle" as const, expr: shotId === 20 ? "stern" as const : shotId >= 18 ? "relief" as const : "neutral" as const }],
      prop: shotId >= 18 ? (JEMPOL_PROP as never) : null, propHand: "right",
      lip: lipSyncAt(t, WORDS, "emak"), facing: "front", look: 0.8, // eyeline ke Hendra (kanan), bukan kamera
      mode: "sit_chair", y: 0, groundY: 0, scale: 1,
    }));
    if (show("bu_wati")) actors.push(mk("bu_wati", POS.bu_wati[0], POS.bu_wati[2], OUTFIT_BU_WATI, {
      steps: [{ afterSec: 0, pose: "two_hand_hold", expr: shotId === 11 || shotId === 12 ? "stern" : shotId === 3 || shotId === 4 ? "neutral" : "smile" }],
      prop: BUKU_PENA_PROP as never, propHand: "right",
      lip: lipSyncAt(t, WORDS, "bu_wati"), facing: "front", look: 0.7, // eyeline ke Emak/Hendra (kanan)
      mode: "stand", y: 0, groundY: 0, scale: 0.95,
    }));
    if (show("laras")) actors.push(mk("laras", POS.laras[0], POS.laras[2], OUTFIT_LARAS, {
      // S26: tas digenggam dua tangan menutup episode (ekor beraksi).
      steps: shotId === 26
        ? [{ afterSec: 0, pose: "idle" as const, expr: "pained" as const }, { afterSec: 0.7, pose: "two_hand_hold" as const, expr: "pained" as const }]
        : [{ afterSec: 0, pose: "idle" as const, expr: shotId === 16 || shotId === 17 ? "stern" as const : shotId >= 24 ? "pained" as const : "nervous" as const }],
      prop: TAS_PROP as never, propHand: "left",
      lip: lipSyncAt(t, WORDS, "laras"), facing: "front", look: 0.8, // eyeline ke Hendra (kanan)
      mode: "stand", y: 0, groundY: 0, scale: 0.92,
    }));
    if (show("hendra")) actors.push(mk("hendra", POS.hendra[0], POS.hendra[2], OUTFIT_HENDRA, {
      // S19 L13 panik cap di buku bukan surat: hands_up_shock +
      // expr shock, surat grip tangan kanan ikut terangkat (weld
      // 2D, nol floating); S18/S20+ balik two_hand_hold supaya
      // punchline two-shot Emak+Hendra+buku tetap tenang terbaca.
      // Hook S1-S2: point mirror = lengan+surat grip terulur ke
      // Emak di kiri (disodorkan dimainkan, expr stern bukan senyum).
      // S9 point ke Laras (kiri, mirror), S13 point ke Pak RT
      // (kanan, tanpa mirror), S14-S15 listener arms_crossed,
      // S18+ two_hand_hold mirror surat ke arah Emak/meja.
      steps: [{ afterSec: 0, pose: shotId === 19 ? "hands_up_shock" as const : shotId >= 18 ? "two_hand_hold" as const : shotId === 14 || shotId === 15 ? "arms_crossed" as const : "point" as const, expr: shotId === 19 ? "shock" as const : "stern" as const }],
      prop: shotId <= 2 || shotId >= 18 ? (SURAT_PROP as never) : null, propHand: "right",
      mirror: !(shotId >= 13 && shotId <= 15),
      lip: lipSyncAt(t, WORDS, "hendra"), facing: "front", look: 0.8, // mirror: pupil ke kiri (Emak/Laras); S13-15 tanpa mirror: ke kanan (Pak RT)
      mode: "stand", y: 0, groundY: 0, scale: 1,
    }));
    if (show("pak_rt")) actors.push(mk("pak_rt", POS.pak_rt[0], POS.pak_rt[2], OUTFIT_PAK_RT, {
      steps: [{ afterSec: 0, pose: "arms_crossed", expr: "stern" }],
      prop: null, propHand: "right",
      lip: lipSyncAt(t, WORDS, "pak_rt"), facing: "front", look: -0.8, // eyeline ke Hendra (kiri)
      mode: "stand", y: 0, groundY: 0, scale: 1,
    }));
    stageScene(root, pool, actorsPool, fxsPool, cam, shot.light as LightKey, actors, []);
    return camSpec.look;
  };
  return { root, update: updateScene };
}
