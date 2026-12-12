// world.ts Ep6 ruang jahit malam hujan — muka terbuka selatan,
// dinding belakang slab-cells lubang jendela+pintu gudang RIIL,
// meja jahit topY 0,78 mesin support footprint dalam meja, Laras +
// Emak sit_chair seat 0,45 kaki lantai, ember lantai tetesan atap
// ke mulut ember, HP support meja lalu grip lampu, gembok daun
// pintu gudang, token dinding mati, kardus 6 tepi barat.
// Cahaya: sodium-vapor dari jendela belakang (beam cone terbuka
// lubang jendela riil ke lantai, TIDAK tembus atap) + lampu HP
// titik kecil grip Laras. Shake 0, nol cahaya dari bawah lantai.
import * as THREE from "three";
import { LoadedAssets, preloadAssetPack } from "../../core/assets";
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
  HP_LAMPU_PROP, KAIN_PROP, KUNCI_PROP, MUKENA_PROP, batikMat, boxMesh,
  clothMat, enamelMat, kardusMat, lakbanMat, metalMat, plasterMat,
  roofMat, tileMat, weaveMat, woodMat,
} from "./props";

let loadPromise: Promise<{ assets: LoadedAssets }> | null = null;
let loadedPack: { assets: LoadedAssets } | null = null;
export function waitListrikRuangJahitMatiAssets(): Promise<{ assets: LoadedAssets }> {
  if (!loadPromise) {
    loadPromise = preloadAssetPack({
      hdris: { day: "pbr/hdri/kiara_3_morning_1k.hdr" },
      pbr: ["concrete_moss", "clay_plaster", "brown_planks_05", "clay_roof_tiles_02"],
      glbs: { flipflops: "models/mint/rubber-flip-flops/rubber-flip-flops.glb" },
    }).then((assets) => { loadedPack = { assets }; return loadedPack; });
  }
  return loadPromise;
}

const MALAM_HUJAN = { timeOfDay: "night" as const, weather: "rain" as const, tone: "warm" as const, hasWarmSource: true };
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
const OUTFIT_HENDRA = {
  jacket: "#2a3a5a", collar: "#ffffff", pants: "#26221e", boots: "#1f1813",
  skin: "#e8b98d", hair: "#1c191d", hairStyle: "sidepart" as const,
  build: "adult" as const, gender: "male" as const,
};
// Nadia suara voice note HP saja; outfit untuk qa_cast_gender.
const OUTFIT_NADIA = {
  jacket: "#c85a7a", collar: "#ffffff", pants: "#3a3a4a", boots: "#2a2018",
  skin: "#e8b98d", hair: "#241d1a", hairStyle: "bob" as const,
  build: "adult" as const, gender: "female" as const,
};
void OUTFIT_NADIA;

export function createListrikRuangJahitMatiWorld(): StoryWorld {
  const root = new THREE.Group();
  root.name = "listrik_ruang_jahit_mati";
  const pool = new Pool();
  const actorsPool: Actor[] = [];
  const fxsPool: Fx[] = [];
  const assets: LoadedAssets = loadedPack?.assets ?? { hdris: {}, pbr: {}, glbs: {} };

  defineHeroProp("mesin_jahit", { kind: "prop", shape: "sewing machine on sewing table top 0.78 needle above cloth", colorHex: "#3a3f46", heightM: 0.3, widthM: 0.56 });
  defineHeroProp("meja_jahit", { kind: "prop", shape: "wooden sewing table top 0.78", colorHex: "#7a5a3a", heightM: 0.78, widthM: 1.3 });
  defineHeroProp("ember_bocor", { kind: "prop", shape: "enamel bucket catching roof drips on floor", colorHex: "#3a6a8a", heightM: 0.32, widthM: 0.32 });
  defineHeroProp("gembok_gudang", { kind: "prop", shape: "new padlock on closed warehouse door leaf", colorHex: "#c8a84a", heightM: 0.16, widthM: 0.14 });
  defineHeroProp("token_listrik", { kind: "prop", shape: "dead electricity token meter box on back wall", colorHex: "#d8d4c8", heightM: 0.26, widthM: 0.22 });
  defineHeroProp("kardus_keenam", { kind: "prop", shape: "six cardboard boxes stacked west edge", colorHex: "#a87e4e", heightM: 0.9, widthM: 0.55 });
  defineHeroProp("hp_lampu", { kind: "prop", shape: "phone torch light held by Laras over cloth", colorHex: "#fff2c8", heightM: 0.16, widthM: 0.08 });
  defineHeroProp("kain_daster", { kind: "prop", shape: "batik daster cloth on sewing table", colorHex: "#7a4a6a", heightM: 0.04, widthM: 0.48 });
  defineHeroProp("mukena_emak", { kind: "prop", held2d: true, shape: "folded white mukena on Emak lap while reciting", colorHex: "#f2ead8", heightM: 0.1, widthM: 0.3 });
  defineHeroProp("kunci_gembok", { kind: "prop", held2d: true, shape: "padlock key ring held by Hendra", colorHex: "#c8a84a", heightM: 0.12, widthM: 0.08 });
  defineHeroProp("sandal_mint", { kind: "sandal", shape: "blue Mint rubber flip-flops", colorHex: "#1c5fa8", heightM: 0.03, widthM: 0.24 });

  const sky = createSkyRig(root, { shadowRange: 28, withClouds: true });
  const set = new THREE.Group();
  set.name = "ruang_jahit_malam_hujan";
  root.add(set);
  set.add(createHorizonEnvironment({
    key: "jahit_hor", biome: "forest_valley", assets, center: [0, 0, -4],
    baseY: -0.18, outerRadius: 200, setting: "kampung malam hujan di balik jendela ruang jahit",
    farField: { theme: "kampung", landmarks: ["kelapa", "beringin"] },
  }));

  // Lantai ruang jahit groundY 0 top persis 0
  const lantai = boxMesh(6.8, 0.12, 4.0, tileMat("lantai", "#8a7a62", "#5d6a5a"), "lantai_ruang_jahit");
  lantai.position.set(0, -0.06, 0.2); set.add(lantai);

  // Dinding belakang slab-cells lubang RIIL jendela + pintu gudang
  const wallMat = plasterMat("dinding", "#cbb894");
  const belakang = createWallWithOpenings({
    id: "dinding_belakang", mat: wallMat, xMin: -3.4, xMax: 3.4, z: -1.8, height: 3,
    openings: [
      { id: "jendela", kind: "jendela", cx: -2.2, w: 1.2, sillY: 0.9, h: 1.2 },
      { id: "pintu_gudang", kind: "pintu", cx: 2.2, w: 0.9, sillY: 0, h: 2.1 },
    ],
  });
  set.add(belakang.group);
  for (const sx of [-1, 1]) {
    const side = boxMesh(0.15, 3, 3.93, plasterMat(`samping${sx}`, "#bfae8c"), sx < 0 ? "dinding_barat" : "dinding_timur");
    side.position.set(sx * 3.4, 1.5, 0.24); set.add(side);
  }
  // Kisi jendela + kusen (lubang tetap riil, sodium masuk lewat celah)
  const trim = woodMat("kusen", "#4a5a3a", "#2e3a24");
  for (let i = 0; i < 4; i++) {
    const slat = boxMesh(1.2, 0.05, 0.04, woodMat(`kisi${i}`, "#6a4a2c", "#42301a"), "kisi_jendela");
    slat.position.set(-2.2, 1.05 + i * 0.28, -1.8); slat.rotation.x = 0.5; set.add(slat);
  }
  const winFrame = boxMesh(1.16, 0.06, 0.1, trim, "kusen_jendela");
  winFrame.position.set(-2.2, 0.86, -1.66); set.add(winFrame);
  // Daun pintu gudang tertutup di lubang + gembok support daun pintu
  const daunGrup = new THREE.Group(); daunGrup.name = "daun_pintu_gudang";
  const daun = boxMesh(0.84, 2.05, 0.08, woodMat("daun_gudang", "#6a4a2c", "#42301a"), "daun_pintu_gudang");
  daun.position.set(2.2, 1.025, -1.78); daunGrup.add(daun);
  for (let i = 0; i < 3; i++) {
    const plank = boxMesh(0.8, 0.06, 0.03, woodMat(`plank${i}`, "#7a5a3a", "#4a3018"), "papan_gudang");
    plank.position.set(2.2, 0.5 + i * 0.6, -1.72); daunGrup.add(plank);
  }
  set.add(daunGrup);
  const gembok = new THREE.Group(); gembok.name = "gembok_gudang";
  const gBody = boxMesh(0.14, 0.12, 0.06, metalMat("gembok", "#c8a84a"), "gembok_body");
  gBody.position.set(POS.gembok[0], POS.gembok[1], POS.gembok[2]); gembok.add(gBody);
  const shackle = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.012, 8, 16, Math.PI), metalMat("gembok_besi", "#8a929a"));
  shackle.name = "gembok_gudang_shackle";
  shackle.position.set(POS.gembok[0], POS.gembok[1] + 0.06, POS.gembok[2]); shackle.castShadow = true; gembok.add(shackle);
  const hasp = boxMesh(0.2, 0.05, 0.03, metalMat("hasp", "#5a6068"), "hasp_gudang");
  hasp.position.set(POS.gembok[0], POS.gembok[1] + 0.1, -1.7); gembok.add(hasp);
  set.add(gembok);
  // Token listrik support dinding belakang, layar mati gelap + kabel
  const token = new THREE.Group(); token.name = "token_listrik";
  const tBody = boxMesh(0.22, 0.26, 0.08, enamelMat("token", "#d8d4c8", "#8a8578"), "token_body");
  tBody.position.set(POS.token[0], POS.token[1], POS.token[2]); token.add(tBody);
  const tScreen = boxMesh(0.14, 0.07, 0.02, metalMat("token_layar", "#22262c"), "token_layar_mati");
  tScreen.position.set(POS.token[0], POS.token[1] + 0.04, -1.63); token.add(tScreen);
  const kabel = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.1, 6), clothMat("kabel", "#2a2a2a", "#1a1a1a"));
  kabel.name = "kabel_token"; kabel.position.set(POS.token[0] + 0.08, 0.95, -1.7); kabel.castShadow = true; token.add(kabel);
  set.add(token);

  // Atap genteng + plafon balok (beam TIDAK menembus atap ini)
  const roof = roofMat();
  for (const s of [-1, 1]) {
    const slope = boxMesh(7.4, 0.08, 2.8, roof, "atap_rumah");
    slope.position.set(0, 3.85, 0.1 + s * 1.15); slope.rotation.x = s * 0.5; set.add(slope);
  }
  for (let i = 0; i < 4; i++) {
    const balok = boxMesh(6.8, 0.12, 0.14, woodMat(`balok${i}`, "#5d4126", "#382612"), "balok_plafon");
    balok.position.set(0, 2.95, -1.4 + i * 1.0); set.add(balok);
  }
  // Plafon interior ruang jahit di atas balok y3,04 (user 2026-12-12)
  const plafon = boxMesh(6.8, 0.12, 3.7, plasterMat("plafon", "#ddd2b8"), "plafon_ruang_jahit");
  plafon.position.set(0, 3.1, 0.05); set.add(plafon);
  // Lampu gantung ruang jahit MATI (bohlam gelap, kabel dari balok)
  const lampuMati = new THREE.Group(); lampuMati.name = "lampu_ruang_jahit_mati";
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.55, 6), clothMat("kabel_lampu", "#2a2a2a", "#1a1a1a"));
  cord.position.set(-0.4, 2.68, 0.5); lampuMati.add(cord);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 10), enamelMat("bohlam_mati", "#6a6f76", "#3a3f46"));
  bulb.name = "bohlam_mati"; bulb.position.set(-0.4, 2.36, 0.5); bulb.castShadow = true; lampuMati.add(bulb);
  set.add(lampuMati);

  // Meja jahit topY 0,78 + mesin jahit SUPPORT meja footprint dalam
  const meja = createMejaBaku({
    id: "meja_jahit", x: POS.meja[0], z: POS.meja[2], w: 1.3, d: 0.65, topY: 0.78,
    mat: woodMat("meja", "#7a5a3a", "#4a3018"),
  });
  meja.group.name = "meja_jahit"; set.add(meja.group);
  const mesin = new THREE.Group(); mesin.name = "mesin_jahit";
  const mBase = boxMesh(0.56, 0.07, 0.36, metalMat("mesin_base", "#3a3f46"), "mesin_base");
  mBase.position.set(POS.mesin[0], 0.78 + 0.035, POS.mesin[2]); mesin.add(mBase);
  const mArm = boxMesh(0.5, 0.11, 0.16, metalMat("mesin_arm", "#2e3238"), "mesin_jahit_arm");
  mArm.position.set(POS.mesin[0], 1.02, POS.mesin[2]); mesin.add(mArm);
  const mPillar = boxMesh(0.12, 0.24, 0.16, metalMat("mesin_pilar", "#34383f"), "mesin_jahit_pilar");
  mPillar.position.set(POS.mesin[0] + 0.2, 0.93, POS.mesin[2]); mesin.add(mPillar);
  const mHead = boxMesh(0.11, 0.2, 0.15, metalMat("mesin_kepala", "#2a2e34"), "mesin_jahit_kepala");
  mHead.position.set(POS.mesin[0] - 0.21, 0.95, POS.mesin[2]); mesin.add(mHead);
  // Jarum di z=0,15 berhenti di atas kain support (kain z=0,42 aman)
  const needle = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.001, 0.09, 6), metalMat("jarum", "#c8ccd0"));
  needle.name = "jarum_mesin"; needle.position.set(POS.mesin[0] - 0.21, 0.86, POS.mesin[2]); mesin.add(needle);
  const spool = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.05, 10), clothMat("benang", "#e8e0cc", "#c8b898"));
  spool.name = "spool_benang"; spool.position.set(POS.mesin[0] + 0.05, 1.11, POS.mesin[2]); spool.castShadow = true; mesin.add(spool);
  const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.016, 8, 20), metalMat("roda_mesin", "#8a929a"));
  wheel.name = "roda_mesin"; wheel.position.set(POS.mesin[0] + 0.3, 0.98, POS.mesin[2]); wheel.rotation.y = Math.PI / 2; wheel.castShadow = true; mesin.add(wheel);
  set.add(mesin);
  // Kain daster SUPPORT meja bottom 0,78 di selatan jarum (aman)
  const kain = boxMesh(0.48, 0.09, 0.1, batikMat("kain_daster", "#7a4a6a", "#e8d8a8"), "kain_daster");
  kain.position.set(POS.kain[0], 0.78 + 0.045, POS.kain[2]); kain.rotation.y = 0.06; set.add(kain);
  // HP SUPPORT meja topY 0,78 layar menyala (sebelum grip lampu)
  const hpMeja = new THREE.Group(); hpMeja.name = "hp_lampu";
  const hpBody = boxMesh(0.09, 0.018, 0.17, metalMat("hp_body", "#22262c"), "hp_body");
  hpBody.position.set(POS.hpMeja[0], 0.78 + 0.009, POS.hpMeja[2]); hpBody.rotation.y = -0.3; hpMeja.add(hpBody);
  const hpScreen = boxMesh(0.075, 0.006, 0.15, enamelMat("hp_layar", "#fff2c8", "#e8c84a"), "hp_layar");
  hpScreen.position.set(POS.hpMeja[0], 0.78 + 0.02, POS.hpMeja[2]); hpScreen.rotation.y = -0.3; hpMeja.add(hpScreen);
  set.add(hpMeja);

  // Kursi sit_chair Laras + Emak seat 0,45
  const kursiLaras = createKursiTeras({
    id: "kursi_jahit_laras", x: POS.laras[0], z: POS.laras[2],
    matKayu: woodMat("kursi_laras_kayu", "#8a6238", "#5d4126"),
    matAnyaman: weaveMat("kursi_laras_anyaman", "#c8a86a", "#a8824a"),
  });
  kursiLaras.group.name = "kursi_jahit_laras"; set.add(kursiLaras.group);
  const kursiEmak = createKursiTeras({
    id: "kursi_emak", x: POS.emak[0], z: POS.emak[2],
    matKayu: woodMat("kursi_emak_kayu", "#7a5426", "#4a3018"),
    matAnyaman: weaveMat("kursi_emak_anyaman", "#b89858", "#8a6a3a"),
  });
  kursiEmak.group.name = "kursi_emak"; set.add(kursiEmak.group);

  // Ember bocor SUPPORT lantai + air + tetesan atap ke mulut ember
  const ember = new THREE.Group(); ember.name = "ember_bocor";
  const eBody = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.12, 0.32, 18, 1, true), enamelMat("ember", "#3a6a8a", "#24465c"));
  eBody.name = "ember_body"; eBody.position.y = 0.16; eBody.castShadow = true; ember.add(eBody);
  const eBottom = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.02, 18), enamelMat("ember_dasar", "#2e546e", "#1c3648"));
  eBottom.position.y = 0.01; ember.add(eBottom);
  const eWater = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.145, 0.015, 18), enamelMat("air_ember", "#7ab8d8", "#4a7a9a"));
  eWater.name = "air_ember"; eWater.position.y = 0.26; ember.add(eWater);
  const eRim = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.012, 8, 24), metalMat("ember_rim", "#8a929a"));
  eRim.rotation.x = Math.PI / 2; eRim.position.y = 0.32; ember.add(eRim);
  ember.position.set(POS.emberAwal[0], 0, POS.emberAwal[2]);
  set.add(ember);
  // Tetesan: garis jatuh dari celah plafon y2,9 ke mulut ember y0,32
  const dripMat = new THREE.MeshBasicMaterial({ color: "#a8d4ec", transparent: true, opacity: 0.85 });
  const drip = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.003, 0.22, 6), dripMat);
  drip.name = "tetesan_bocor"; set.add(drip);
  const splash = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.006, 6, 18), dripMat);
  splash.name = "splash_ember"; splash.rotation.x = Math.PI / 2; set.add(splash);
  // Noda bocor plafon di atas ember awal/geser
  for (const dx of [POS.emberAwal[0], POS.emberGeser[0]]) {
    const stain = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.02, 14), plasterMat(`noda${dx}`, "#6a5a44"));
    stain.name = "noda_bocor_plafon"; stain.position.set(dx, 2.9, POS.emberAwal[2]); set.add(stain);
  }

  // Kardus keenam tepi barat 3 lantai + 3 stack
  const kardusList = [
    createKardus({ id: "kardus_1", x: -2.85, z: -1.2, matKardus: kardusMat(), matLakban: lakbanMat() }),
    createKardus({ id: "kardus_2", x: -2.85, z: -0.55, matKardus: kardusMat(), matLakban: lakbanMat() }),
    createKardus({ id: "kardus_3", x: -2.85, z: 0.1, matKardus: kardusMat(), matLakban: lakbanMat() }),
    createKardus({ id: "kardus_4", x: -2.85, z: -1.2, stackLevel: 1, matKardus: kardusMat(), matLakban: lakbanMat() }),
    createKardus({ id: "kardus_5", x: -2.85, z: -0.55, stackLevel: 1, matKardus: kardusMat(), matLakban: lakbanMat() }),
    createKardus({ id: "kardus_6", x: -2.85, z: 0.1, stackLevel: 1, matKardus: kardusMat(), matLakban: lakbanMat() }),
  ];
  const kardusKeenam = new THREE.Group(); kardusKeenam.name = "kardus_keenam";
  kardusList.forEach((k) => kardusKeenam.add(k.group)); set.add(kardusKeenam);
  // Rak kain timur + gulungan kain bertekstur
  const rak = new THREE.Group(); rak.name = "rak_kain";
  for (const lx of [2.88, 3.22]) for (const lz of [-0.35, 0.75]) {
    const leg = boxMesh(0.06, 1.7, 0.06, woodMat(`rak_kaki${lx}${lz}`, "#6a4a2c", "#42301a"), "rak_kain_kaki");
    leg.position.set(lx, 0.85, lz); rak.add(leg);
  }
  for (let i = 0; i < 3; i++) {
    const shelf = boxMesh(0.4, 0.05, 1.2, woodMat(`rak${i}`, "#7a5a3a", "#4a3018"), "rak_kain");
    shelf.position.set(3.05, 0.45 + i * 0.55, 0.2); rak.add(shelf);
    for (let j = 0; j < 3; j++) {
      const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.34, 12),
        batikMat(`gulung${i}${j}`, ["#7a4a6a", "#3a6a8a", "#8a5a3a"][(i + j) % 3], "#e8d8a8"));
      roll.name = "gulungan_kain"; roll.rotation.x = Math.PI / 2;
      roll.position.set(3.05, 0.55 + i * 0.55, -0.15 + j * 0.35); roll.castShadow = true; rak.add(roll);
    }
  }
  set.add(rak);
  // Tongkat Emak bersandar dinding timur (ujung lantai, sandar dinding)
  const tongkat = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 1.0, 8), woodMat("tongkat", "#7a5426", "#4a3018"));
  tongkat.name = "tongkat_emak_sandar";
  tongkat.position.set(1.54, 0.48, -0.24); tongkat.rotation.z = 0.12; tongkat.castShadow = true; set.add(tongkat);
  // Sandal Mint biru tepi kursi Laras bottom groundY
  const sandal = new THREE.Group(); sandal.name = "sandal_mint";
  for (let i = 0; i < 2; i++) {
    sandal.add(placeCC0Model(assets.glbs.flipflops, { pos: [-1.45 + i * 0.18, 0, 1.45], targetHeight: 0.033, label: `sandal_mint_${i}` }));
  }
  set.add(sandal);

  // Dressing lived-in: keranjang kain, pot, sapu sandar, jam dinding
  const keranjang = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.18, 0.34, 14, 1, true), weaveMat("keranjang", "#c8a86a", "#a8824a"));
  keranjang.name = "keranjang_kain"; keranjang.position.set(-2.9, 0.17, 1.6); keranjang.castShadow = true; set.add(keranjang);
  const kainKeranjang = new THREE.Mesh(new THREE.SphereGeometry(0.19, 12, 8), batikMat("kain_keranjang", "#3a6a8a", "#e8d8a8"));
  kainKeranjang.name = "kain_keranjang"; kainKeranjang.position.set(-2.9, 0.36, 1.6); kainKeranjang.castShadow = true; set.add(kainKeranjang);
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.13, 0.32, 12), enamelMat("pot", "#a85c40", "#7a3c28"));
  pot.name = "pot_tanaman"; pot.position.set(2.9, 0.16, 1.7); pot.castShadow = true; set.add(pot);
  const daunPot = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 10), clothMat("daun_pot", "#3f7a3a", "#2e5c2a"));
  daunPot.name = "daun_pot"; daunPot.position.set(2.9, 0.52, 1.7); daunPot.castShadow = true; set.add(daunPot);
  const sapu = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.02, 1.25, 8), woodMat("sapu", "#a8824a", "#7a5426"));
  sapu.name = "sapu_sandar"; sapu.position.set(-3.22, 0.6, 0.9); sapu.rotation.z = 0.14; sapu.castShadow = true; set.add(sapu);
  const jam = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.04, 20), enamelMat("jam", "#e8e0cc", "#8a7a5a"));
  jam.name = "jam_dinding"; jam.rotation.x = Math.PI / 2; jam.position.set(0.4, 2.25, -1.68); jam.castShadow = true; set.add(jam);

  // Hujan di balik jendela belakang (streak jatuh, luar ruangan)
  const rainGeo = new THREE.BufferGeometry();
  const rainPos = new Float32Array(240 * 3);
  for (let i = 0; i < 240; i++) {
    rainPos[i * 3] = -3.2 + (i % 24) * 0.28;
    rainPos[i * 3 + 1] = (i * 0.37) % 3.2;
    rainPos[i * 3 + 2] = -2.6 - (i % 5) * 0.3;
  }
  rainGeo.setAttribute("position", new THREE.BufferAttribute(rainPos, 3));
  const rain = new THREE.Points(rainGeo, new THREE.PointsMaterial({ color: "#a8c4dc", size: 0.035, transparent: true, opacity: 0.7 }));
  rain.name = "hujan_jendela"; set.add(rain);

  // Beam sodium cone terbuka: lubang jendela riil -> lantai dalam,
  // opacity rendah, debu hanya di beam. Tidak tembus atap/dinding.
  const beams = new THREE.Group(); beams.name = "light_beams";
  const beamList = [
    createLightBeam({ from: [-2.2, 1.9, -1.75], to: [-1.55, 0, -0.55], opacity: 0.1, name: "beam_sodium_jendela" }),
    createLightBeam({ from: [-2.45, 1.6, -1.75], to: [-1.95, 0, -0.7], opacity: 0.08, name: "beam_sodium_jendela_2" }),
  ];
  beamList.forEach((b) => beams.add(b));
  set.add(beams);
  // Lampu HP titik kecil terdaftar di grip Laras (nyala S17+)
  const hpLight = new THREE.PointLight("#ffe9b0", 0, 3.2, 1.6);
  hpLight.position.set(POS.laras[0] - 0.25, 1.05, POS.laras[2] + 0.25);
  set.add(hpLight);
  const sodiumLight = new THREE.PointLight("#ff9a3c", 14, 9, 1.8);
  sodiumLight.position.set(-2.2, 1.8, -2.6);
  set.add(sodiumLight);

  const updateScene = (
    shotId: number, f: number, cam: THREE.PerspectiveCamera,
    scene: THREE.Scene, gl?: THREE.WebGLRenderer,
  ): V3 => {
    const t = f / FPS;
    const shot = SHOTS.find((s) => s.id === shotId) ?? SHOTS[0];
    const baseCam = cameraFor(shotId, f);
    const camSpec: Cam = { pos: baseCam.pos, look: baseCam.look, fov: baseCam.fov, roll: baseCam.roll };
    const mood = synthesizeMoodRecipe(MALAM_HUJAN);
    const sunDir = applyPBRShotLighting(sky, shotId, shot.light as LightKey, camSpec, cam, scene, {
      gl, hdriKey: "day", hdriTex: assets.hdris.day,
      profileOverride: {
        ...mood.profile, envIntensity: 0.3,
        fog: { ...mood.profile.fog, density: 0.004, color: "#1a202e" },
        sun: { ...mood.profile.sun, color: "#ff9a3c", intensity: 0.5 },
        hemi: { ...mood.profile.hemi, skyColor: "#3a4a6a", groundColor: "#4a3a2c", intensity: 0.5 },
        scatter: { ...mood.profile.scatter, stars: 0, sunGlowCol: "#ff9a3c" },
      },
      sunMode: "world", godRaysAnchor: "world", sunAz: 245, sunEl: 38,
      disableGodRays: true, sunFlareOpacity: 0, hideClouds: true,
    });
    beamList.forEach((b) => updateLightBeam(b, t));
    // Ember geser kiri mulai S11 (komedi L7), tetesan ikut mulut ember
    const emberX = shotId >= 11 ? POS.emberGeser[0] : POS.emberAwal[0];
    ember.position.x = emberX;
    const dripCycle = (t * 0.9) % 1;
    drip.position.set(emberX, 2.85 - dripCycle * 2.45, POS.emberAwal[2]);
    drip.visible = dripCycle < 0.92;
    splash.position.set(emberX, 0.275, POS.emberAwal[2]);
    splash.scale.setScalar(0.6 + dripCycle * 0.9);
    rain.position.y = -((t * 1.6) % 0.8);
    // HP support meja sebelum grip lampu S17; grip = held 2D + light
    hpMeja.visible = shotId < 17;
    hpLight.intensity = shotId >= 17 ? 6 : 0;
    beams.visible = true;
    sandal.visible = true;
    kursiLaras.group.visible = true;
    kursiEmak.group.visible = true;
    meja.group.visible = true;
    mesin.visible = true;
    ember.visible = true;
    gembok.visible = true;
    token.visible = true;
    kain.visible = true;
    kardusKeenam.visible = true;
    kardusList.forEach((k) => { k.group.visible = true; });

    const lightAngle = cardLightAngle(sunDir, new THREE.Vector3());
    const mk = createMakeHero({ t, shotStartSec: shot.a / FPS, fps: FPS, lightAngle });
    const actors: ActorPlace[] = [];
    // LIP WIRING: mouthOverride + lip.key cache key di createMakeHero
    // bersama (hero.ts) — delegasi lip: di bawah. Nadia/Hendra voice
    // note HP: cue dihitung, nol aktor Nadia di frame.
    void lipSyncAt(t, WORDS, "nadia"); void OUTFIT_NADIA;
    const showHendra = [1, 2, 6].includes(shotId);
    const showLaras = [1, 3, 4, 9, 11, 14, 17, 19, 21, 22, 23, 25, 27].includes(shotId);
    const showEmak = [1, 3, 8, 11, 13, 16, 19, 20, 22, 23, 24, 25, 27].includes(shotId);
    if (showHendra) actors.push(mk("hendra", POS.hendra[0], POS.hendra[2], OUTFIT_HENDRA, {
      steps: [{ afterSec: 0, pose: shotId === 6 ? "shrug" : "arms_crossed", expr: shotId <= 2 ? "stern" : "neutral" }],
      prop: KUNCI_PROP as never, propHand: "right",
      lip: lipSyncAt(t, WORDS, "hendra"), facing: "front",
      mode: "stand", y: 0, groundY: 0, scale: 1,
    }));
    // Laras sit_chair: kain grip S1-S16, HP lampu grip S17-S27
    if (showLaras) actors.push(mk("laras", POS.laras[0], POS.laras[2], OUTFIT_LARAS, {
      steps: [{ afterSec: 0, pose: "two_hand_hold", expr: shotId === 22 ? "pained" : shotId === 11 ? "smile" : shotId === 14 ? "pained" : "nervous" }],
      prop: (shotId >= 17 ? HP_LAMPU_PROP : KAIN_PROP) as never, propHand: shotId >= 17 ? "left" : "both",
      lip: lipSyncAt(t, WORDS, "laras"), facing: "front",
      mode: "sit_chair", y: 0, groundY: 0, scale: 1,
    }));
    // Emak sit_chair ngaji mukena pangkuan semua shot tampil
    if (showEmak) actors.push(mk("emak", POS.emak[0], POS.emak[2], OUTFIT_EMAK, {
      steps: [{ afterSec: 0, pose: "two_hand_hold", expr: shotId === 13 ? "smile" : "neutral" }],
      prop: MUKENA_PROP as never, propHand: "both",
      lip: lipSyncAt(t, WORDS, "emak"), facing: "front",
      mode: "sit_chair", y: 0, groundY: 0, scale: 1,
    }));
    stageScene(root, pool, actorsPool, fxsPool, cam, shot.light as LightKey, actors, []);
    return camSpec.look;
  };
  return { root, update: updateScene };
}
