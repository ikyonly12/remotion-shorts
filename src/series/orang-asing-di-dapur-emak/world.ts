// world.ts Ep7 pekarangan siang — dapur muka terbuka + sumur
// pekarangan belakang, groundY 0, dinding belakang slab-cells
// lubang pintu kamar/jendela riil, Emak sit_chair seat 0,45 balik
// pintu kasur samping, pembeli meteran grip ujung support lantai,
// meja dapur topY 0,72 gelas teh+teko support, sumur bibir 0,70
// ember+tali support, kardus ketujuh stack tepi timur, tiang x+-3,3.
// Shake 0, cahaya SIANG dari atas bayangan pohon, beam cone
// terbuka muka terbuka ke lantai opacity 0,08, debu hanya di beam.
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
import { createKardus, createKasurEmak, createKursiTeras, createMejaBaku, createWallWithOpenings } from "../../core/rumahEmakWorld";
import { POS, SHOTS, WORDS, cameraFor } from "./story";
import {
  BUKU_PENA_PROP, HP_PROP, METERAN_PROP, TAS_PROP, TONGKAT_PROP, boxMesh,
  clothMat, earthMat, emberMat, kardusMat, lakbanMat, leafMat, logamMat,
  meteranMat, plasterMat, roofMat, stoneMat, taliMat, tehMat, tileMat,
  weaveMat, woodMat,
} from "./props";

let loadPromise: Promise<{ assets: LoadedAssets }> | null = null;
let loadedPack: { assets: LoadedAssets } | null = null;
export function waitOrangAsingDiDapurEmakAssets(): Promise<{ assets: LoadedAssets }> {
  if (!loadPromise) {
    loadPromise = preloadAssetPack({
      hdris: { day: "pbr/hdri/kiara_3_morning_1k.hdr" },
      pbr: ["concrete_moss", "clay_plaster", "brown_planks_05", "clay_roof_tiles_02"],
      glbs: { flipflops: "models/mint/rubber-flip-flops/rubber-flip-flops.glb" },
    }).then((assets) => { loadedPack = { assets }; return loadedPack; });
  }
  return loadPromise;
}

const SIANG = { timeOfDay: "midday" as const, weather: "clear" as const, tone: "warm" as const, hasWarmSource: true };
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
const OUTFIT_PEMBELI = {
  jacket: "#7a5a2e", collar: "#f2ead8", pants: "#3a3428", boots: "#2a2018",
  skin: "#d8a87e", hair: "#2c2620", hairStyle: "sidepart" as const,
  hat: "cap" as const, hatCol: "#5a4a2e", build: "adult" as const, gender: "male" as const,
};
const OUTFIT_HENDRA = {
  jacket: "#2a3a5a", collar: "#ffffff", pants: "#26221e", boots: "#1f1813",
  skin: "#e8b98d", hair: "#1c191d", hairStyle: "sidepart" as const,
  build: "adult" as const, gender: "male" as const,
};

// Binding speaker->Outfit eksplisit (qa_cast_gender): satu voice =
// satu speaker, gender outfit = gender voice. Hendra voice note HP
// saja (tidak di-stage), outfit terdaftar untuk cast lock.
const CAST_OUTFITS = {
  "laras": OUTFIT_LARAS, "emak": OUTFIT_EMAK, "bu_wati": OUTFIT_BU_WATI,
  "pembeli": OUTFIT_PEMBELI, "hendra": OUTFIT_HENDRA,
};
void CAST_OUTFITS;

export function createOrangAsingDiDapurEmakWorld(): StoryWorld {
  const root = new THREE.Group();
  root.name = "orang_asing_di_dapur_emak";
  const pool = new Pool();
  const actorsPool: Actor[] = [];
  const fxsPool: Fx[] = [];
  const assets: LoadedAssets = loadedPack?.assets ?? { hdris: {}, pbr: {}, glbs: {} };

  defineHeroProp("meteran_pembeli", { kind: "prop", held2d: true, shape: "yellow tape measure held by buyer tip on floor", colorHex: "#e8c832", heightM: 1.0, widthM: 0.12 });
  defineHeroProp("tas_obat", { kind: "prop", held2d: true, shape: "medicine bag held by Laras", colorHex: "#8a6238", heightM: 0.3, widthM: 0.3 });
  defineHeroProp("meja_dapur", { kind: "prop", shape: "kitchen table top 0.72", colorHex: "#7a5a3a", heightM: 0.72, widthM: 1.3 });
  defineHeroProp("gelas_teh", { kind: "prop", shape: "glass of tea on kitchen table", colorHex: "#8a4a1c", heightM: 0.09, widthM: 0.08 });
  defineHeroProp("kursi_emak", { kind: "prop", shape: "rattan chair seat 0.45 bedroom", colorHex: "#a8825a", heightM: 0.95, widthM: 0.72 });
  defineHeroProp("kasur_emak", { kind: "prop", shape: "Emak bed top 0.35 beside chair", colorHex: "#7a5a6a", heightM: 0.35, widthM: 0.9 });
  defineHeroProp("sumur_pekarangan", { kind: "prop", shape: "stone well rim 0.70 backyard", colorHex: "#8a8578", heightM: 0.7, widthM: 0.9 });
  defineHeroProp("ember_sumur", { kind: "prop", shape: "blue bucket rope tied to well post on ground", colorHex: "#2a5a8a", heightM: 0.34, widthM: 0.34 });
  defineHeroProp("kardus_ketujuh", { kind: "prop", shape: "seven cardboard boxes stacked at east edge top unsealed", colorHex: "#b98d5a", heightM: 1.35, widthM: 0.55 });
  defineHeroProp("buku_posyandu", { kind: "prop", held2d: true, shape: "posyandu record book held by Bu Wati", colorHex: "#2e6a4a", heightM: 0.3, widthM: 0.3 });
  defineHeroProp("sandal_mint", { kind: "sandal", shape: "blue Mint rubber flip-flops", colorHex: "#1c5fa8", heightM: 0.03, widthM: 0.24 });

  const sky = createSkyRig(root, { shadowRange: 28, withClouds: true });
  const set = new THREE.Group();
  set.name = "pekarangan_siang";
  root.add(set);
  set.add(createHorizonEnvironment({
    key: "orangasing_hor", biome: "forest_valley", assets, center: [0, 0, 2],
    baseY: -0.18, outerRadius: 200, setting: "kampung pekarangan siang",
    farField: { theme: "kampung", landmarks: ["kelapa", "beringin"] },
  }));

  // Lantai dapur+kamar rata groundY 0 + tanah pekarangan satu level
  const lantai = boxMesh(7.2, 0.12, 3.2, tileMat("dapur", "#e8e0cc", "#a8b898"), "lantai_dapur");
  lantai.position.set(0, -0.06, 0); set.add(lantai);
  const lantaiKamar = boxMesh(2.4, 0.12, 2.3, tileMat("kamar", "#d8c8b0", "#b09a7a"), "lantai_kamar");
  lantaiKamar.position.set(-2.4, -0.06, -2.75); set.add(lantaiKamar);
  const tanah = boxMesh(9.6, 0.12, 4.6, earthMat(), "tanah_pekarangan");
  tanah.position.set(0, -0.06, 3.9); set.add(tanah);

  // Dinding belakang slab-cells lubang RIIL pintu kamar+jendela.
  // Muka depan TERBUKA (dapur pekarangan siang).
  const wallMat = plasterMat("dinding", "#e8dfc8");
  const belakang = createWallWithOpenings({
    id: "dinding_belakang", mat: wallMat, xMin: -3.6, xMax: 3.6, z: -1.6, height: 3,
    openings: [
      { id: "pintu_kamar", kind: "pintu", cx: -2.2, w: 0.9, sillY: 0, h: 2.1 },
      { id: "jendela_dapur", kind: "jendela", cx: 1.6, w: 1.2, sillY: 0.95, h: 1.15 },
    ],
  });
  set.add(belakang.group);
  for (const sx of [-1, 1]) {
    const side = boxMesh(0.15, 3, 3.125, plasterMat(`samping${sx}`, "#ded2b4"), `dinding_samping_${sx < 0 ? "kiri" : "kanan"}`);
    side.position.set(sx * 3.6, 1.5, 0.0375); set.add(side);
  }
  const kamarKiri = boxMesh(0.15, 3, 2.15, plasterMat("kamar_kiri", "#d8cbb2"), "dinding_kamar_kiri");
  kamarKiri.position.set(-3.6, 1.5, -2.75); set.add(kamarKiri);
  const kamarBelakang = boxMesh(2.25, 3, 0.15, plasterMat("kamar_belakang", "#d8cbb2"), "dinding_kamar_belakang");
  kamarBelakang.position.set(-2.4, 1.5, -3.9); set.add(kamarBelakang);
  const kamarKanan = boxMesh(0.15, 3, 2.15, plasterMat("kamar_kanan", "#ded2b4"), "dinding_kamar_kanan");
  kamarKanan.position.set(-1.2, 1.5, -2.75); set.add(kamarKanan);
  const trim = woodMat("kusen", "#5d7a4a", "#3e552e");
  for (const x of [-2.65, -1.75]) {
    const post = boxMesh(0.08, 2.1, 0.2, trim, "kusen_pintu");
    post.position.set(x, 1.05, -1.6); set.add(post);
  }
  // Daun pintu kamar terbuka ke dalam kamar, lubang riil tidak tertutup
  const leaf = boxMesh(0.05, 2.0, 0.85, woodMat("daun_pintu", "#7a5a3a", "#4a3018"), "daun_pintu_kamar");
  leaf.position.set(-2.72, 1.0, -2.05); leaf.rotation.y = -0.2; set.add(leaf);
  for (let i = 0; i < 4; i++) {
    const slat = boxMesh(1.2, 0.05, 0.04, woodMat(`kisi${i}`, "#8a6a42", "#5d4126"), "kisi_jendela");
    slat.position.set(1.6, 1.1 + i * 0.28, -1.6); slat.rotation.x = 0.5; set.add(slat);
  }
  // Hijauan di luar jendela dapur (terlihat lewat lubang riil)
  for (let i = 0; i < 3; i++) {
    const bush = new THREE.Mesh(new THREE.SphereGeometry(0.55, 10, 8), leafMat(`luar${i}`));
    bush.name = "semak_luar"; bush.position.set(1.1 + i * 0.55, 0.75, -2.5); bush.castShadow = true; set.add(bush);
  }

  // Dressing dinding belakang (fix blind-rater: dinding krem polos):
  // semua bertekstur, proud z=-1,48 di depan muka dinding -1,525
  // (nol overlap collider dinding, nol koridor wajah — di belakang aktor).
  const wainscot = boxMesh(7.2, 0.9, 0.04, weaveMat("anyaman_bawah", "#a8825a", "#7a5c3a"), "anyaman_dinding_bawah");
  wainscot.position.set(0, 0.45, -1.48); set.add(wainscot);
  const tikar = boxMesh(1.1, 1.4, 0.04, weaveMat("tikar_dinding", "#c8a86a", "#8a6a42"), "tikar_dinding");
  tikar.position.set(-0.55, 1.85, -1.48); set.add(tikar);
  const fotoFrame = boxMesh(0.62, 0.48, 0.04, woodMat("bingkai_foto", "#6a4a2c", "#42301a"), "bingkai_foto_keluarga");
  fotoFrame.position.set(0.45, 2.05, -1.48); set.add(fotoFrame);
  const fotoIsi = boxMesh(0.5, 0.36, 0.045, clothMat("foto_isi", "#7a9a8a", "#4a6a5c"), "foto_keluarga");
  fotoIsi.position.set(0.45, 2.05, -1.475); set.add(fotoIsi);
  for (let i = 0; i < 3; i++) {
    const panci = new THREE.Mesh(new THREE.CylinderGeometry(0.14 - i * 0.02, 0.14 - i * 0.02, 0.035, 14), logamMat());
    panci.name = `panci_gantung_${i}`; panci.rotation.x = Math.PI / 2;
    panci.position.set(2.62 + i * 0.34, 2.15 - (i % 2) * 0.18, -1.46); panci.castShadow = true; set.add(panci);
  }
  for (let lvl = 0; lvl < 2; lvl++) {
    const rak = boxMesh(1.05, 0.045, 0.26, woodMat(`rak${lvl}`, "#7a5a3a", "#4a3018"), `rak_dapur_${lvl}`);
    rak.position.set(2.9, 1.18 + lvl * 0.42, -1.38); set.add(rak);
    for (let i = 0; i < 3; i++) {
      const piring = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.065, 0.025, 12),
        clothMat(`piring${lvl}${i}`, i % 2 ? "#e8e2cc" : "#7a9ab8", i % 2 ? "#c8bfa4" : "#527a9c"));
      piring.name = `piring_rak_${lvl}_${i}`;
      piring.position.set(2.58 + i * 0.32, 1.215 + lvl * 0.42, -1.38); piring.castShadow = true; set.add(piring);
    }
  }
  // Foreground pekarangan bertekstur (fix foreground coklat flat):
  // batu pijakan support tanah + rumpun rumput, rendah di luar
  // koridor wajah (y<0,35, z>=3,4 di depan kamera wide saja).
  for (let i = 0; i < 5; i++) {
    const batu = new THREE.Mesh(new THREE.CylinderGeometry(0.3 - (i % 2) * 0.06, 0.34 - (i % 2) * 0.06, 0.05, 9), stoneMat(`batu${i}`));
    batu.name = `batu_pijakan_${i}`;
    batu.position.set(-1.6 + i * 0.85, 0.025, 3.6 + (i % 2) * 0.55); batu.castShadow = true; batu.receiveShadow = true; set.add(batu);
    const rumput = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 6), leafMat(`rumput${i}`));
    rumput.name = `rumpun_rumput_${i}`; rumput.scale.set(1.3, 0.45, 1);
    rumput.position.set(-1.15 + i * 0.85, 0.09, 4.35 - (i % 2) * 0.4); rumput.castShadow = true; set.add(rumput);
  }
  // Jemuran timur (ambient breakdown jemuran 3,9/3,8 kini riil):
  // tiang bambu + tali + 3 kain bertekstur goyang halus (bukan shake).
  const jemuran = new THREE.Group(); jemuran.name = "jemuran";
  const jemuranKain: THREE.Mesh[] = [];
  for (const jx of [3.25, 4.55]) {
    const tiangJ = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 1.7, 7), weaveMat(`jemuran_tiang${jx}`, "#c8a86a", "#a8824a"));
    tiangJ.name = "tiang_jemuran"; tiangJ.position.set(jx, 0.85, 3.8); tiangJ.castShadow = true; jemuran.add(tiangJ);
  }
  const taliJ = boxMesh(1.3, 0.015, 0.015, taliMat(), "tali_jemuran");
  taliJ.position.set(3.9, 1.66, 3.8); jemuran.add(taliJ);
  const kainCols: Array<[string, string]> = [["#3a8a8a", "#2a6a6a"], ["#e8e2cc", "#c8bfa4"], ["#b85c48", "#8a3c2c"]];
  kainCols.forEach(([c1, c2], i) => {
    const kain = boxMesh(0.36, 0.55, 0.02, clothMat(`kain_jemuran${i}`, c1, c2), `kain_jemuran_${i}`);
    kain.position.set(3.52 + i * 0.4, 1.38, 3.8); jemuran.add(kain); jemuranKain.push(kain);
  });
  set.add(jemuran);

  const roof = roofMat();
  for (const s of [-1, 1]) {
    const slope = boxMesh(7.8, 0.08, 2.6, roof, "atap_rumah");
    slope.position.set(0, 3.85, -0.3 + s * 1.05); slope.rotation.x = s * 0.5; set.add(slope);
  }
  const atapDepan = boxMesh(7.4, 0.07, 1.1, roof, "atap_depan");
  atapDepan.position.set(0, 2.85, 1.95); atapDepan.rotation.x = 0.28; set.add(atapDepan);
  // Plafon interior dapur+kamar y3,04 (user 2026-12-12: interior wajib atap/plafon)
  const plafon = boxMesh(7.2, 0.12, 5.6, plasterMat("plafon", "#e8e0cc"), "plafon_dapur");
  plafon.position.set(0, 3.1, -1.3); // z[-4,1,1,5] tutup dapur+kamar Emak set.add(plafon);
  // Tiang muka terbuka tepi luar x+-3,3 z1,6 (corridor wajah jauh)
  for (const sx of [-1, 1]) {
    const tiang = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 2.6, 10), woodMat(`tiang${sx}`, "#7a5a3a", "#4a3018"));
    tiang.name = sx < 0 ? "tiang_kiri" : "tiang_kanan";
    tiang.position.set(sx * 3.3, 1.3, 1.6); tiang.castShadow = true; set.add(tiang);
  }

  // Meja dapur topY 0,72 + gelas teh/teko support permukaan meja
  const meja = createMejaBaku({
    id: "meja_dapur", x: POS.meja[0], z: POS.meja[2], w: 1.3, d: 0.6, topY: 0.72,
    mat: woodMat("meja", "#7a5a3a", "#4a3018"),
  });
  meja.group.name = "meja_dapur"; set.add(meja.group);
  const gelas_teh = new THREE.Group(); gelas_teh.name = "gelas_teh";
  const gelasBody = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.032, 0.09, 12), tehMat());
  gelasBody.name = "gelas_body"; gelasBody.position.set(POS.gelas[0], 0.72 + 0.045, POS.gelas[2]);
  gelasBody.castShadow = true; gelas_teh.add(gelasBody);
  const alasGelas = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.008, 12), logamMat());
  alasGelas.name = "alas_gelas"; alasGelas.position.set(POS.gelas[0], 0.72 + 0.004, POS.gelas[2]);
  alasGelas.castShadow = true; gelas_teh.add(alasGelas);
  set.add(gelas_teh);
  const teko = new THREE.Group(); teko.name = "teko_dapur";
  const tekoBody = new THREE.Mesh(new THREE.SphereGeometry(0.09, 14, 10), logamMat());
  tekoBody.name = "teko_body"; tekoBody.scale.y = 0.85;
  tekoBody.position.set(1.25, 0.72 + 0.075, 0.65); tekoBody.castShadow = true; teko.add(tekoBody);
  const tekoCorot = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.024, 0.13, 8), logamMat());
  tekoCorot.name = "corot_teko"; tekoCorot.position.set(1.35, 0.72 + 0.11, 0.65);
  tekoCorot.rotation.z = -0.7; tekoCorot.castShadow = true; teko.add(tekoCorot);
  set.add(teko);

  // Kursi kamar Emak sit_chair seat 0,45 balik pintu + kasur samping
  const kursi = createKursiTeras({
    id: "kursi_emak", x: POS.emak[0], z: POS.emak[2],
    matKayu: woodMat("kursi_kayu", "#8a6238", "#5d4126"),
    matAnyaman: weaveMat("kursi_anyaman", "#c8a86a", "#a8824a"),
  });
  kursi.group.name = "kursi_emak"; set.add(kursi.group);
  const kasur = createKasurEmak({
    id: "kasur_emak", x: POS.kasur[0], z: POS.kasur[2],
    matKasur: clothMat("kasur", "#7a5a6a", "#5d4250"),
    matBantal: clothMat("bantal", "#f2ead8", "#d8cbb2"),
    matRangka: woodMat("rangka_kasur", "#6a4a2c", "#42301a"),
  });
  kasur.group.name = "kasur_emak"; set.add(kasur.group);

  // Sumur pekarangan: bibir batu ring topY 0,70 + lubang gelap +
  // tiang tali + ember SUPPORT tanah + tali terikat tiang ke ember
  const sumur = new THREE.Group(); sumur.name = "sumur_pekarangan";
  const bibir = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.48, 0.7, 18, 1, true), stoneMat("bibir_sumur"));
  bibir.name = "bibir_sumur"; bibir.position.set(POS.sumur[0], 0.35, POS.sumur[2]);
  bibir.castShadow = true; bibir.receiveShadow = true; sumur.add(bibir);
  const bibirTop = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.045, 8, 20), stoneMat("bibir_top"));
  bibirTop.name = "bibir_top_sumur"; bibirTop.rotation.x = Math.PI / 2;
  bibirTop.position.set(POS.sumur[0], 0.7, POS.sumur[2]); bibirTop.castShadow = true; sumur.add(bibirTop);
  const lubang = new THREE.Mesh(new THREE.CircleGeometry(0.42, 18), clothMat("lubang_sumur", "#1c2622", "#101614"));
  lubang.name = "lubang_sumur"; lubang.rotation.x = -Math.PI / 2;
  lubang.position.set(POS.sumur[0], 0.62, POS.sumur[2]); sumur.add(lubang);
  const tiangSumur = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 1.9, 8), woodMat("tiang_sumur", "#6a4a2c", "#42301a"));
  tiangSumur.name = "tiang_sumur"; tiangSumur.position.set(-3.3, 0.95, 2.3);
  tiangSumur.castShadow = true; sumur.add(tiangSumur);
  const palang = boxMesh(1.05, 0.07, 0.07, woodMat("palang_sumur", "#7a5a3a", "#4a3018"), "palang_sumur");
  palang.position.set(-2.85, 1.82, 2.3); sumur.add(palang);
  set.add(sumur);
  const ember_sumur = new THREE.Group(); ember_sumur.name = "ember_sumur";
  const emberBody = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.13, 0.34, 14, 1, true), emberMat());
  emberBody.name = "ember_body"; emberBody.position.set(POS.ember[0], 0.17, POS.ember[2]);
  emberBody.castShadow = true; ember_sumur.add(emberBody);
  const emberAir = new THREE.Mesh(new THREE.CircleGeometry(0.155, 14), tehMat());
  emberAir.name = "air_ember"; emberAir.rotation.x = -Math.PI / 2;
  emberAir.position.set(POS.ember[0], 0.3, POS.ember[2]); ember_sumur.add(emberAir);
  const emberAlas = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.02, 14), emberMat());
  emberAlas.name = "alas_ember"; emberAlas.position.set(POS.ember[0], 0.01, POS.ember[2]);
  emberAlas.castShadow = true; ember_sumur.add(emberAlas);
  set.add(ember_sumur);
  // Tali: dari palang tiang turun ke gagang ember di tanah
  // (support tiang, ember tidak melayang di atas lubang sumur)
  const tali = new THREE.Group(); tali.name = "tali_ember";
  const taliSeg = (a: THREE.Vector3, b: THREE.Vector3) => {
    const len = a.distanceTo(b);
    const seg = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, len, 6), taliMat());
    seg.name = "tali_segmen";
    seg.position.copy(a).add(b).multiplyScalar(0.5);
    seg.quaternion.setFromUnitVectors(
      new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
    seg.castShadow = true; tali.add(seg);
  };
  taliSeg(new THREE.Vector3(-2.7, 1.82, 2.3), new THREE.Vector3(-2.45, 1.1, 2.55));
  taliSeg(new THREE.Vector3(-2.45, 1.1, 2.55), new THREE.Vector3(POS.ember[0], 0.36, POS.ember[2]));
  set.add(tali);

  // Meteran 3D cadangan di lantai dapur (ujung pita support lantai,
  // casing di kaki pembeli — grip utama tetap custom2d di kartu)
  const meteranLantai = boxMesh(0.3, 0.012, 0.05, meteranMat(), "ujung_meteran");
  meteranLantai.position.set(0.45, 0.006, 0.25); meteranLantai.rotation.y = -0.4;
  set.add(meteranLantai);

  // Kardus ketujuh: 7 stack tepi timur luar corridor/disc, atas
  // belum ditutup (flap terbuka miring, tanpa lakban di kardus 7)
  const kardusList = [
    createKardus({ id: "kardus_1", x: 2.45, z: 1.35, matKardus: kardusMat(), matLakban: lakbanMat() }),
    createKardus({ id: "kardus_2", x: 2.45, z: 2.0, matKardus: kardusMat(), matLakban: lakbanMat() }),
    createKardus({ id: "kardus_3", x: 2.45, z: 2.65, matKardus: kardusMat(), matLakban: lakbanMat() }),
    createKardus({ id: "kardus_4", x: 2.45, z: 2.0, stackLevel: 1, matKardus: kardusMat(), matLakban: lakbanMat() }),
    createKardus({ id: "kardus_5", x: 2.45, z: 2.65, stackLevel: 1, matKardus: kardusMat(), matLakban: lakbanMat() }),
    createKardus({ id: "kardus_6", x: 2.45, z: 2.0, stackLevel: 2, matKardus: kardusMat(), matLakban: lakbanMat() }),
    createKardus({ id: "kardus_7", x: 2.45, z: 2.65, stackLevel: 2, matKardus: kardusMat(), matLakban: lakbanMat() }),
  ];
  const kardus_ketujuh = new THREE.Group(); kardus_ketujuh.name = "kardus_ketujuh";
  kardusList.forEach((k) => kardus_ketujuh.add(k.group));
  const flap = boxMesh(0.5, 0.015, 0.26, kardusMat(), "flap_kardus_7");
  flap.position.set(2.45, 1.42, 2.5); flap.rotation.x = -0.55; kardus_ketujuh.add(flap);
  set.add(kardus_ketujuh);

  // Dressing siang: pohon pisang bayangan, jemuran, pot cabai, pagar
  const pisang = new THREE.Group(); pisang.name = "pohon_pisang";
  const batang = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.16, 2.4, 8), leafMat("batang_pisang"));
  batang.position.set(-4.3, 1.2, 3.4); batang.castShadow = true; pisang.add(batang);
  for (let i = 0; i < 4; i++) {
    const daun = new THREE.Mesh(new THREE.SphereGeometry(0.85, 10, 8), leafMat(`pisang${i}`));
    daun.name = `daun_pisang_${i}`; daun.scale.set(1.4, 0.32, 0.6);
    daun.position.set(-4.3 + (i % 2 ? 0.75 : -0.75), 2.65 + i * 0.18, 3.4 + (i % 3 - 1) * 0.4);
    daun.rotation.z = i % 2 ? -0.45 : 0.45; daun.castShadow = true; pisang.add(daun);
  }
  set.add(pisang);
  for (let i = 0; i < 2; i++) {
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.12, 0.3, 10), clothMat(`pot${i}`, "#a85c40", "#7a3c28"));
    pot.name = `pot_cabai_${i}`; pot.position.set(3.25, 0.15, 0.2 - i * 0.55); pot.castShadow = true; set.add(pot);
    const daun = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), leafMat(`cabai${i}`));
    daun.name = `daun_cabai_${i}`; daun.position.set(3.25, 0.48, 0.2 - i * 0.55); daun.castShadow = true; set.add(daun);
  }
  for (let i = 0; i < 9; i++) {
    const bambu = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.0, 6), weaveMat(`pagar${i}`, "#c8a86a", "#a8824a"));
    bambu.name = "pagar_bambu"; bambu.position.set(-4.4 + i * 0.55, 0.5, 5.9); bambu.castShadow = true; set.add(bambu);
  }
  const sandal = new THREE.Group(); sandal.name = "sandal_mint";
  for (let i = 0; i < 2; i++) {
    const fb = placeCC0Model(assets.glbs.flipflops, { pos: [-1.62 + i * 0.18, 0, 1.0], targetHeight: 0.033, label: `sandal_mint_${i}` });
    sandal.add(fb);
  }
  set.add(sandal);

  // Beam cone terbuka muka terbuka siang -> lantai, dari atas
  const beams = new THREE.Group(); beams.name = "light_beams";
  const beamList = [
    createLightBeam({ from: [-1.9, 2.7, 1.9], to: [-1.35, 0, 0.9], opacity: 0.08, name: "beam_siang_1" }),
    createLightBeam({ from: [0.9, 2.7, 1.9], to: [1.35, 0, 0.95], opacity: 0.08, name: "beam_siang_2" }),
  ];
  beamList.forEach((b) => beams.add(b));
  set.add(beams);
  const atmo = createMoodAtmosphere(set, { x: [-4, 4], y: [0, 3.5], z: [-1.5, 4.5] }, [
    { kind: "sunlit_dust", count: 40, color: "#ffe9b8", opacity: 0.35, size: 0.05, speed: 0.16, minY: 0.4, maxY: 2.6 },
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
    const mood = synthesizeMoodRecipe(SIANG);
    const sunDir = applyPBRShotLighting(sky, shotId, shot.light as LightKey, camSpec, cam, scene, {
      gl, hdriKey: "day", hdriTex: assets.hdris.day,
      profileOverride: {
        ...mood.profile, envIntensity: 0.75,
        fog: { ...mood.profile.fog, density: 0.0035, color: "#cfe0c0" },
        sun: { ...mood.profile.sun, color: "#fff0c8", intensity: 1.6 },
        hemi: { ...mood.profile.hemi, skyColor: "#a8c8e8", groundColor: "#8a7a5a", intensity: 0.7 },
        scatter: { ...mood.profile.scatter, stars: 0, sunGlowCol: "#fff0c8" },
      },
      sunMode: "world", godRaysAnchor: "world", sunAz: 85, sunEl: 58,
      disableGodRays: true, sunFlareOpacity: 0.2, hideClouds: false,
    });
    beamList.forEach((b) => updateLightBeam(b, t));
    gelas_teh.visible = true;
    teko.visible = true;
    meja.group.visible = true;
    kursi.group.visible = true;
    kasur.group.visible = true;
    sumur.visible = true;
    ember_sumur.visible = true;
    tali.visible = true;
    kardus_ketujuh.visible = true;
    beams.visible = true;
    // Ekor terisi: flap kardus ketujuh terangkat angin di S26.
    flap.rotation.x = shotId === 26 ? -0.55 + 0.22 * Math.sin(((f - 2139) / 72) * Math.PI) : -0.55;
    jemuranKain.forEach((k, i) => { k.rotation.x = 0.05 * Math.sin(t * 1.4 + i * 1.3); });
    pisang.visible = true;

    const lightAngle = cardLightAngle(sunDir, new THREE.Vector3());
    const mk = createMakeHero({ t, shotStartSec: shot.a / FPS, fps: FPS, lightAngle });
    const actors: ActorPlace[] = [];
    const gang = shotId >= 11;
    // Staging per-shot: subjek + wide/medium pasangan saja (aktor
    // non-subjek di luar frame = face cropped, gate face_probe).
    const show = (id: string) => {
      if (shot.subject === id) return true;
      if (shotId === 1 || shotId === 3) return ["laras", "pembeli"].includes(id);
      if (shotId === 26) return ["laras", "bu_wati", "pembeli"].includes(id);
      if (shotId === 23) return ["laras", "bu_wati"].includes(id);
      if (shotId === 7) return id === "laras";
      if (shotId === 13 || shotId === 19 || shotId === 22) return ["laras", "bu_wati"].includes(id);
      if (shotId === 5) return ["laras", "pembeli"].includes(id);
      if (shotId === 15) return ["laras", "pembeli"].includes(id);
      if (shotId === 24) return id === "laras";
      return false;
    };
    // Sandal Mint NEMPEL KAKI pembeli (fix sandal lepas di lantai
    // t3,6/72): grup mengikuti posisi pembeli shot ini (dapur/gang),
    // hanya tampil saat pembeli di-stage — nol sandal yatim di lantai.
    sandal.visible = shotId === 1 || shotId === 3 || shotId === 4 || shotId === 5 || shotId === 9 || shotId === 14 || shotId === 15 || shotId === 16 || shotId === 26; // = shot pembeli di-stage (show pembeli)
    if (sandal.visible) {
      const px = gang ? POS.pembeli_gang[0] : POS.pembeli[0];
      const pz = gang ? POS.pembeli_gang[2] : POS.pembeli[2];
      sandal.position.set(px + 1.53, 0, pz + 0.06 - 1.0);
    }
    if (show("laras")) actors.push(mk("laras",
      gang ? POS.laras_gang[0] : POS.laras[0], gang ? POS.laras_gang[2] : POS.laras[2], OUTFIT_LARAS, {
      steps: [{ afterSec: 0, pose: shotId === 1 ? "point" : shotId === 21 ? "arms_crossed" : shotId === 26 ? "shrug" : "idle", expr: shotId === 1 || shotId === 21 ? "stern" : [6, 7, 12, 13].includes(shotId) || shotId >= 17 ? "nervous" : "neutral" }],
      prop: (shotId === 25 ? HP_PROP : gang ? null : TAS_PROP) as never, propHand: shotId === 25 ? "right" : "left",
      lip: lipSyncAt(t, WORDS, "laras"), facing: "front",
      mode: "stand", y: 0, groundY: 0, scale: 0.92,
    }));
    if (show("pembeli")) actors.push(mk("pembeli",
      gang ? POS.pembeli_gang[0] : POS.pembeli[0], gang ? POS.pembeli_gang[2] : POS.pembeli[2], OUTFIT_PEMBELI, {
      steps: [{ afterSec: 0, pose: "two_hand_hold", expr: shotId >= 14 ? "nervous" : "shock" }],
      prop: METERAN_PROP as never, propHand: "right",
      lip: lipSyncAt(t, WORDS, "pembeli"), facing: "front",
      mode: "stand", y: 0, groundY: 0, scale: 1,
    }));
    if (show("emak")) actors.push(mk("emak", POS.emak[0], POS.emak[2], OUTFIT_EMAK, {
      steps: [{ afterSec: 0, pose: shotId === 8 ? "shrug" : "idle", expr: shotId === 8 ? "smile" : "stern" }],
      prop: TONGKAT_PROP as never, propHand: "right",
      lip: lipSyncAt(t, WORDS, "emak"), facing: "front",
      mode: "sit_chair", y: 0, groundY: 0, scale: 1,
    }));
    if (show("bu_wati")) actors.push(mk("bu_wati", POS.bu_wati[0], POS.bu_wati[2], OUTFIT_BU_WATI, {
      steps: [{ afterSec: 0, pose: "two_hand_hold", expr: shotId === 23 ? "smile" : shotId === 20 ? "stern" : "nervous" }],
      prop: BUKU_PENA_PROP as never, propHand: "right",
      lip: lipSyncAt(t, WORDS, "bu_wati"), facing: "front",
      mode: "stand", y: 0, groundY: 0, scale: 0.95,
    }));
    // Hendra tidak di-stage: L17 voice note HP Laras saja, mulut
    // Laras tutup selama voice note (lip hendra dihitung, tidak
    // ditempel ke aktor mana pun).
    const hendraVoiceNoteLip = lipSyncAt(t, WORDS, "hendra");
    void hendraVoiceNoteLip;
    stageScene(root, pool, actorsPool, fxsPool, cam, shot.light as LightKey, actors, []);
    return camSpec.look;
  };
  return { root, update: updateScene };
}
