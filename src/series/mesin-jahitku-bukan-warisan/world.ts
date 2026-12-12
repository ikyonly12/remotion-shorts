// world.ts Ep9 gang sore — denah core rumahEmakWorld groundY 0,
// dinding slab-cells lubang pintu/jendela riil, atap genteng
// tambalan baru + warga crouch support genteng, tangga bambu
// support tanah+dinding, pegangan bambu kamar mandi annex muka
// terbuka support dinding, mesin jahit support meja teras 0,72
// grip dua tangan Hendra, Emak sit_chair->berdiri ambang tongkat,
// kardus 9 tepi timur gang, tiang gang luar corridor wajah.
// Shake 0, cahaya sore dari atas atap, beam cone terbuka di gang
// terbuka tidak menembus genteng, debu hanya di beam.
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
  GENTENG_PROP, GORENGAN_PROP, MUKENA_PROP, NAMPAN_PROP, TONGKAT_PROP,
  bambooMat, boxMesh, clothMat, earthMat, kardusMat, lakbanMat, leafMat,
  metalMat, plasterMat, roofMat, roofNewMat, tileMat, weaveMat, woodMat,
} from "./props";

let loadPromise: Promise<{ assets: LoadedAssets }> | null = null;
let loadedPack: { assets: LoadedAssets } | null = null;
export function waitMesinJahitkuBukanWarisanAssets(): Promise<{ assets: LoadedAssets }> {
  if (!loadPromise) {
    loadPromise = preloadAssetPack({
      hdris: { day: "pbr/hdri/kiara_3_morning_1k.hdr" },
      pbr: ["concrete_moss", "clay_plaster", "brown_planks_05", "clay_roof_tiles_02"],
      glbs: { flipflops: "models/mint/rubber-flip-flops/rubber-flip-flops.glb" },
    }).then((assets) => { loadedPack = { assets }; return loadedPack; });
  }
  return loadPromise;
}

const SORE = { timeOfDay: "golden" as const, weather: "clear" as const, tone: "warm" as const, hasWarmSource: true };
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
const OUTFIT_NADIA = {
  jacket: "#c85a7a", collar: "#ffffff", pants: "#3a3a4a", boots: "#2a2018",
  skin: "#e8b98d", hair: "#241d1a", hairStyle: "bob" as const,
  build: "adult" as const, gender: "female" as const,
};
const OUTFIT_BU_WATI = {
  jacket: "#7a4a6a", collar: "#f2e2c8", dress: "#8a5a7a", pants: "#4a3a4a", boots: "#382b24",
  skin: "#d8a87e", hair: "#3a2c22", hairStyle: "bob" as const,
  hat: "hijab" as const, hatCol: "#a86a8a", build: "adult" as const, gender: "female" as const,
};
const OUTFIT_WARGA = {
  jacket: "#5a6a3a", collar: "#e8dcc0", pants: "#3a3a2e", boots: "#2a2018",
  skin: "#c89060", hair: "#1c191d", hairStyle: "sidepart" as const,
  hat: "cap" as const, hatCol: "#8a3a2a", build: "adult" as const, gender: "male" as const,
};
const OUTFIT_WARGA2 = {
  jacket: "#6a5a3a", collar: "#ffffff", pants: "#2e3a3a", boots: "#2a2018",
  skin: "#d8a87e", hair: "#241d1a", hairStyle: "sidepart" as const,
  build: "adult" as const, gender: "male" as const,
};

export function createMesinJahitkuBukanWarisanWorld(): StoryWorld {
  const root = new THREE.Group();
  root.name = "mesin_jahitku_bukan_warisan";
  const pool = new Pool();
  const actorsPool: Actor[] = [];
  const fxsPool: Fx[] = [];
  const assets: LoadedAssets = loadedPack?.assets ?? { hdris: {}, pbr: {}, glbs: {} };

  defineHeroProp("mesin_jahit", { kind: "prop", shape: "sewing machine carried to terrace table top 0.72", colorHex: "#3a3f46", heightM: 0.3, widthM: 0.56 });
  defineHeroProp("meja_teras_mesin", { kind: "prop", shape: "small wooden terrace table top 0.72", colorHex: "#7a5a3a", heightM: 0.72, widthM: 1.1 });
  defineHeroProp("kursi_emak", { kind: "prop", shape: "rattan chair seat 0.45 on terrace", colorHex: "#a8825a", heightM: 0.95, widthM: 0.72 });
  defineHeroProp("kardus_kesembilan", { kind: "prop", shape: "nine cardboard boxes stacked at gang east edge", colorHex: "#b98d5a", heightM: 1.35, widthM: 0.55 });
  defineHeroProp("tangga_bambu", { kind: "prop", shape: "bamboo ladder leaning wall foot 0.60 from wall", colorHex: "#c8a86a", heightM: 3.3, widthM: 0.4 });
  defineHeroProp("pegangan_bambu", { kind: "prop", shape: "bamboo grab bar mounted bathroom wall", colorHex: "#c8a86a", heightM: 0.08, widthM: 0.6 });
  defineHeroProp("tongkat_emak", { kind: "prop", held2d: true, shape: "wooden cane held by Emak tip on floor", colorHex: "#7a5426", heightM: 0.95, widthM: 0.05 });
  defineHeroProp("nampan_gorengan", { kind: "prop", held2d: true, shape: "woven tray of fried snacks two-hand grip", colorHex: "#d89a42", heightM: 0.1, widthM: 0.5 });
  defineHeroProp("gorengan_nadia", { kind: "prop", held2d: true, shape: "single fried snack in Nadia hand", colorHex: "#d89a42", heightM: 0.08, widthM: 0.12 });
  defineHeroProp("mukena_emak", { kind: "prop", held2d: true, shape: "folded white mukena on Emak lap", colorHex: "#f2ead8", heightM: 0.1, widthM: 0.35 });
  defineHeroProp("sandal_mint", { kind: "sandal", shape: "blue Mint rubber flip-flops", colorHex: "#1c5fa8", heightM: 0.03, widthM: 0.24 });

  const sky = createSkyRig(root, { shadowRange: 28, withClouds: true });
  const set = new THREE.Group();
  set.name = "gang_sore";
  root.add(set);
  set.add(createHorizonEnvironment({
    key: "mesinjahit_hor", biome: "forest_valley", assets, center: [0, 0, 4],
    baseY: -0.18, outerRadius: 200, setting: "kampung gang sore atap ditambal",
    farField: { theme: "kampung", landmarks: ["kelapa", "beringin"] },
  }));

  // Lantai teras rata groundY 0 + gang tanah + interior
  const lantai = boxMesh(6.8, 0.12, 1.8, tileMat("teras", "#b0704a", "#e8dcc0"), "lantai_teras");
  lantai.position.set(0, -0.06, 2.3); set.add(lantai);
  const gang = boxMesh(12, 0.12, 5.8, earthMat(), "gang");
  gang.position.set(0, -0.06, 6.1); set.add(gang);
  const interior = boxMesh(6.8, 0.12, 3.2, tileMat("dalam", "#e8e0cc", "#8aa888"), "lantai_dalam");
  interior.position.set(0, -0.06, -0.2); set.add(interior);

  // Dinding depan slab-cells lubang riil + samping/belakang
  const wallMat = plasterMat("dinding", "#e8dcc4");
  const depan = createWallWithOpenings({
    id: "dinding_depan", mat: wallMat, xMin: -3.4, xMax: 3.4, z: 1.4, height: 3,
    openings: [
      { id: "pintu", kind: "pintu", cx: -0.9, w: 0.9, sillY: 0, h: 2.1 },
      { id: "jendela", kind: "jendela", cx: 1.3, w: 1.2, sillY: 0.9, h: 1.2 },
    ],
  });
  set.add(depan.group);
  for (const sx of [-1, 1]) {
    const side = boxMesh(0.15, 3, 3.04, plasterMat(`samping${sx}`, "#dfd0b4"), `dinding_samping_${sx}`);
    side.position.set(sx * 3.4, 1.5, -0.28); set.add(side);
  }
  const back = boxMesh(6.8, 3, 0.15, plasterMat("belakang", "#d8c8a8"), "dinding_belakang");
  back.position.set(0, 1.5, -1.8); set.add(back);
  const trim = woodMat("kusen", "#5a7a4a", "#3a5230");
  for (const x of [-1.35, -0.45]) {
    const post = boxMesh(0.08, 2.1, 0.2, trim, "kusen_pintu");
    post.position.set(x, 1.05, 1.4); set.add(post);
  }
  const leaf = boxMesh(0.05, 2.0, 0.85, woodMat("daun_pintu", "#7a5a3a", "#4a3018"), "daun_pintu");
  leaf.position.set(-1.42, 1.0, 0.95); leaf.rotation.y = 0.25; set.add(leaf);
  for (let i = 0; i < 4; i++) {
    const slat = boxMesh(1.2, 0.05, 0.04, woodMat(`kisi${i}`, "#8a6a42", "#5d4126"), "kisi_jendela");
    slat.position.set(1.3, 1.05 + i * 0.28, 1.4); slat.rotation.x = 0.5; set.add(slat);
  }

  // Kamar mandi annex barat muka terbuka: dinding barat+belakang,
  // pegangan bambu mount dinding barat y0,89 bracket kontak dinding,
  // ember + gayung di lantai support groundY.
  const kmBarat = boxMesh(0.15, 2.2, 1.125, plasterMat("km_barat", "#cfe0d8"), "dinding_kamar_mandi_barat");
  kmBarat.position.set(-5.125, 1.1, 2.0375); set.add(kmBarat);
  const kmBelakang = boxMesh(1.8, 2.2, 0.15, plasterMat("km_belakang", "#c4d8cc"), "dinding_kamar_mandi_belakang");
  kmBelakang.position.set(-4.3, 1.1, 1.4); set.add(kmBelakang);
  const kmAtap = boxMesh(1.7, 0.07, 1.5, roofMat(), "atap_kamar_mandi");
  kmAtap.position.set(-4.45, 2.32, 2.0); kmAtap.rotation.x = 0.18; set.add(kmAtap);
  const pegangan = new THREE.Group(); pegangan.name = "pegangan_bambu";
  const pegBar = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.6, 10), bambooMat("pegangan"));
  pegBar.name = "pegangan_bar"; pegBar.rotation.x = Math.PI / 2;
  pegBar.position.set(-4.98, 0.89, 2.0); pegBar.castShadow = true; pegangan.add(pegBar);
  for (const dz of [-0.22, 0.22]) {
    const bracket = boxMesh(0.09, 0.05, 0.05, woodMat(`bracket${dz}`, "#7a5a3a", "#4a3018"), "bracket_pegangan");
    bracket.position.set(-5.02, 0.89, 2.0 + dz); pegangan.add(bracket);
  }
  set.add(pegangan);
  const ember = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.15, 0.34, 12), clothMat("ember", "#3a6a8a", "#2a4a62"));
  ember.name = "ember_kamar_mandi"; ember.position.set(-4.6, 0.17, 2.2); ember.castShadow = true; set.add(ember);

  // Atap genteng: slope depan tambalan baru lebih cerah di timur
  // (support warga crouch topY 3,77 di x2,2 z0,9), slope belakang lama.
  const roof = roofMat();
  const slopeBack = boxMesh(7.4, 0.08, 2.6, roof, "atap_rumah");
  slopeBack.position.set(0, 3.8, -1.25); slopeBack.rotation.x = -0.5; set.add(slopeBack);
  const slopeFront = boxMesh(7.4, 0.08, 2.6, roof, "atap_rumah");
  slopeFront.position.set(0, 3.8, 0.85); slopeFront.rotation.x = 0.5; set.add(slopeFront);
  const tambalan = boxMesh(1.0, 0.05, 1.0, roofNewMat(), "atap_genteng_tambalan");
  tambalan.position.set(2.2, 3.82, 0.9); tambalan.rotation.x = 0.5; set.add(tambalan);
  const atapTeras = boxMesh(7.0, 0.07, 1.7, roof, "atap_teras");
  atapTeras.position.set(0, 2.85, 2.45); atapTeras.rotation.x = 0.28; set.add(atapTeras);
  // Tiang teras tepi + tiang gang luar corridor wajah
  for (const sx of [-1, 1]) {
    const tiang = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 2.6, 10), woodMat(`tiang${sx}`, "#7a5a3a", "#4a3018"));
    tiang.name = sx < 0 ? "tiang_teras_kiri" : "tiang_teras_kanan";
    tiang.position.set(sx * 3.1, 1.3, 3.0); tiang.castShadow = true; set.add(tiang);
  }
  const tiangGang = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 5.2, 10), woodMat("tiang_gang", "#6a5a4a", "#42362a"));
  tiangGang.name = "tiang_gang"; tiangGang.position.set(-3.6, 2.6, 5.5); tiangGang.castShadow = true; set.add(tiangGang);
  const crossArm = boxMesh(1.1, 0.07, 0.07, woodMat("palang_tiang", "#6a5a4a", "#42362a"), "palang_tiang_gang");
  crossArm.position.set(-3.6, 4.9, 5.5); set.add(crossArm);

  // Tangga bambu sandar: kaki z2,0 (0,60 dinding), ujung z1,55 y3,3
  // di bawah lisplang — support tanah+dinding, tidak tembus atap.
  const tangga = new THREE.Group(); tangga.name = "tangga_bambu";
  const lean = Math.atan2(2.0 - 1.66, 2.55);
  for (const dx of [-0.18, 0.18]) {
    const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 2.6, 8), bambooMat(`rel${dx}`));
    rail.name = "tangga_rail"; rail.position.set(2.2 + dx, 1.27, 1.83);
    rail.rotation.x = lean; rail.castShadow = true; tangga.add(rail);
  }
  for (let i = 0; i < 8; i++) {
    const u = (i + 0.5) / 8;
    const rung = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.4, 8), bambooMat(`anak${i}`));
    rung.name = "tangga_rung"; rung.rotation.z = Math.PI / 2;
    rung.position.set(2.2, 0.22 + u * 2.25, 2.0 - u * 0.34);
    rung.castShadow = true; tangga.add(rung);
  }
  set.add(tangga);

  // Meja kecil teras topY 0,72 + mesin jahit SUPPORT permukaan meja
  // (bottom persis 0,72, footprint dalam meja, tidak melayang).
  const meja = createMejaBaku({
    id: "meja_teras_mesin", x: POS.meja[0], z: POS.meja[2], w: 1.1, d: 0.6, topY: 0.72,
    mat: woodMat("meja", "#7a5a3a", "#4a3018"),
  });
  meja.group.name = "meja_teras_mesin"; set.add(meja.group);
  const mesin = new THREE.Group(); mesin.name = "mesin_jahit";
  const mBase = boxMesh(0.56, 0.07, 0.36, metalMat("mesin_base", "#3a3f46"), "mesin_base");
  mBase.position.set(POS.mesin[0], 0.72 + 0.035, POS.mesin[2]); mesin.add(mBase);
  const mArm = boxMesh(0.5, 0.11, 0.16, metalMat("mesin_arm", "#2e3238"), "mesin_jahit_arm");
  mArm.position.set(POS.mesin[0], 0.96, POS.mesin[2]); mesin.add(mArm);
  const mPillar = boxMesh(0.12, 0.24, 0.16, metalMat("mesin_pilar", "#34383f"), "mesin_jahit_pilar");
  mPillar.position.set(POS.mesin[0] + 0.2, 0.87, POS.mesin[2]); mesin.add(mPillar);
  const mHead = boxMesh(0.11, 0.2, 0.15, metalMat("mesin_kepala", "#2a2e34"), "mesin_jahit_kepala");
  mHead.position.set(POS.mesin[0] - 0.21, 0.89, POS.mesin[2]); mesin.add(mHead);
  const needle = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.002, 0.09, 6), metalMat("jarum", "#b8bcc2"));
  needle.name = "jarum_mesin"; needle.position.set(POS.mesin[0] - 0.21, 0.8, POS.mesin[2]); mesin.add(needle);
  const spool = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.06, 10), clothMat("spool", "#a83226", "#7a2018"));
  spool.name = "spool_benang"; spool.position.set(POS.mesin[0] + 0.05, 1.045, POS.mesin[2]); spool.castShadow = true; mesin.add(spool);
  const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.018, 8, 18), metalMat("roda", "#22262c"));
  wheel.name = "roda_mesin"; wheel.position.set(POS.mesin[0] + 0.29, 0.92, POS.mesin[2]);
  wheel.rotation.y = Math.PI / 2; wheel.castShadow = true; mesin.add(wheel);
  set.add(mesin);

  // Kursi teras Emak sit_chair seat 0,45
  const kursi = createKursiTeras({
    id: "kursi_emak", x: POS.emak_kursi[0], z: POS.emak_kursi[2],
    matKayu: woodMat("kursi_kayu", "#8a6238", "#5d4126"),
    matAnyaman: weaveMat("kursi_anyaman", "#c8a86a", "#a8824a"),
  });
  kursi.group.name = "kursi_emak"; set.add(kursi.group);
  // Kardus 9: 3 tumpuk x 3 level tepi timur gang luar corridor
  const kardusList = [4.4, 5.05, 5.7].flatMap((z, i) =>
    [0, 1, 2].map((lvl) => createKardus({
      id: `kardus_${i * 3 + lvl + 1}`, x: 2.35, z, stackLevel: lvl,
      matKardus: kardusMat(), matLakban: lakbanMat(),
    })));
  const kardusSembilan = new THREE.Group(); kardusSembilan.name = "kardus_kesembilan";
  kardusList.forEach((k) => kardusSembilan.add(k.group));
  set.add(kardusSembilan);

  // Dressing gang sore: pohon pisang barat, pagar bambu, jemuran
  const pisang = new THREE.Group(); pisang.name = "pohon_pisang";
  const batang = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.18, 2.4, 8), leafMat("batang_pisang"));
  batang.position.set(-5.0, 1.2, 5.6); batang.castShadow = true; pisang.add(batang);
  for (let i = 0; i < 4; i++) {
    const daun = new THREE.Mesh(new THREE.SphereGeometry(0.85, 10, 8), leafMat(`pisang${i}`));
    daun.name = `daun_pisang_${i}`;
    daun.scale.set(0.9, 0.35, 0.7);
    daun.position.set(-5.0 + (i % 2 ? 0.4 : -0.4), 2.6 + i * 0.22, 5.6 + (i % 3 - 1) * 0.4);
    daun.rotation.z = i % 2 ? -0.5 : 0.5; daun.castShadow = true; pisang.add(daun);
  }
  set.add(pisang);
  for (let i = 0; i < 9; i++) {
    const bambu = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.0, 6), weaveMat(`pagar${i}`, "#c8a86a", "#a8824a"));
    bambu.name = "pagar_bambu"; bambu.position.set(-4.4 + i * 0.55, 0.5, 7.9); bambu.castShadow = true; set.add(bambu);
  }
  for (let i = 0; i < 2; i++) {
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.12, 0.3, 10), clothMat(`pot${i}`, "#a85c40", "#7a3c28"));
    pot.name = `pot_bunga_${i + 1}`; pot.position.set(-2.9 + i * 0.55, 0.15, 3.6); pot.castShadow = true; set.add(pot);
    const daun = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), leafMat(`bunga${i}`));
    daun.name = `daun_bunga_${i}`; daun.position.set(-2.9 + i * 0.55, 0.48, 3.6); daun.castShadow = true; set.add(daun);
  }
  const sapu = new THREE.Group(); sapu.name = "sapu_lidi";
  const sapuGagang = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.1, 8), bambooMat("sapu_gagang"));
  sapuGagang.name = "sapu_lidi"; sapuGagang.position.set(3.3, 0.55, 3.6); sapuGagang.rotation.z = 0.18; sapuGagang.castShadow = true; sapu.add(sapuGagang);
  const sapuKepala = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.4, 10), weaveMat("sapu_kepala", "#c8a86a", "#a8824a"));
  sapuKepala.name = "sapu_lidi_kepala"; sapuKepala.position.set(3.4, 0.2, 3.6); sapuKepala.rotation.x = Math.PI; sapuKepala.castShadow = true; sapu.add(sapuKepala);
  set.add(sapu);
  const sandal = new THREE.Group(); sandal.name = "sandal_mint";
  for (let i = 0; i < 2; i++) {
    const fb = placeCC0Model(assets.glbs.flipflops, { pos: [1.35 + i * 0.18, 0, 3.5], targetHeight: 0.033, label: `sandal_mint_${i}` });
    sandal.add(fb);
  }
  set.add(sandal);

  // Beam cone terbuka sore di gang terbuka: dari atas atap rumah
  // tetangga barat ke lantai gang — TIDAK menembus genteng Emak.
  const beams = new THREE.Group(); beams.name = "light_beams";
  const beamList = [
    createLightBeam({ from: [-3.4, 3.6, 5.2], to: [-2.2, 0, 4.2], opacity: 0.1, name: "beam_gang_1" }),
    createLightBeam({ from: [-1.2, 3.8, 5.6], to: [-0.2, 0, 4.5], opacity: 0.09, name: "beam_gang_2" }),
    createLightBeam({ from: [1.4, 3.9, 5.8], to: [2.2, 0, 4.8], opacity: 0.08, name: "beam_gang_3" }),
  ];
  beamList.forEach((b) => beams.add(b));
  set.add(beams);
  const atmo = createMoodAtmosphere(set, { x: [-6, 6], y: [0, 4.5], z: [0, 8] }, [
    { kind: "sunlit_dust", count: 40, color: "#ffd9a8", opacity: 0.35, size: 0.05, speed: 0.16, minY: 0.4, maxY: 3.2 },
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
    const mood = synthesizeMoodRecipe(SORE);
    const sunDir = applyPBRShotLighting(sky, shotId, shot.light as LightKey, camSpec, cam, scene, {
      gl, hdriKey: "day", hdriTex: assets.hdris.day,
      profileOverride: {
        ...mood.profile, envIntensity: 0.65,
        fog: { ...mood.profile.fog, density: 0.004, color: "#d8c4a8" },
        sun: { ...mood.profile.sun, color: "#ffb878", intensity: 1.6 },
        hemi: { ...mood.profile.hemi, skyColor: "#a8b4d4", groundColor: "#8a6a4a", intensity: 0.6 },
        scatter: { ...mood.profile.scatter, stars: 0, sunGlowCol: "#ffb878" },
      },
      sunMode: "world", godRaysAnchor: "world", sunAz: 115, sunEl: 28,
      disableGodRays: true, sunFlareOpacity: 0.25, hideClouds: false,
    });
    beamList.forEach((b) => updateLightBeam(b, t));
    mesin.visible = true;
    meja.group.visible = true;
    kursi.group.visible = true;
    kardusSembilan.visible = true;
    tangga.visible = true;
    pegangan.visible = true;
    beams.visible = true;
    sandal.visible = true;

    const lightAngle = cardLightAngle(sunDir, new THREE.Vector3());
    const mk = createMakeHero({ t, shotStartSec: shot.a / FPS, fps: FPS, lightAngle });
    const actors: ActorPlace[] = [];
    // LIP WIRING: mouthOverride + lip.key cache key di createMakeHero
    // bersama (hero.ts) — delegasi lip: di bawah per aktor.
    const gangScene = [3, 7, 8, 9, 10, 11, 12, 13, 14].includes(shotId);
    const mesinScene = [1, 2, 4, 5, 6, 7, 15, 16, 17, 18, 19, 20, 22, 23].includes(shotId);
    const akhirScene = shotId >= 21;
    // Hendra grip dua tangan sisi mesin di meja (pose two_hand_hold,
    // mesin 3D support meja — bukan held 3D melayang)
    if (mesinScene || akhirScene) actors.push(mk("hendra", POS.hendra[0], POS.hendra[2], OUTFIT_HENDRA, {
      steps: [{ afterSec: 0, pose: akhirScene ? "idle" : "two_hand_hold", expr: shotId <= 6 || shotId >= 22 ? "stern" : shotId >= 15 ? "nervous" : "neutral" }],
      prop: null, propHand: "right",
      lip: lipSyncAt(t, WORDS, "hendra"), facing: "front", look: -0.7, // eyeline ke Laras, bukan kamera
      mode: "stand", y: 0, groundY: 0, scale: 1,
    }));
    // Laras halangi mesin jarak 0,95; gang scene nampan grip dua tangan
    if (mesinScene || akhirScene) actors.push(mk("laras", POS.laras[0], POS.laras[2], OUTFIT_LARAS, {
      steps: [{ afterSec: 0, pose: shotId === 18 ? "arms_crossed" : "idle", expr: shotId === 4 || shotId === 5 || shotId === 18 || shotId === 19 ? "stern" : "nervous" }],
      prop: null, propHand: "left",
      lip: lipSyncAt(t, WORDS, "laras"), facing: "front", look: 0.7, // eyeline ke Hendra
      mode: "stand", y: 0, groundY: 0, scale: 0.92,
    }));
    if (gangScene) actors.push(mk("laras", POS.laras_nampan[0], POS.laras_nampan[2], OUTFIT_LARAS, {
      steps: [{ afterSec: 0, pose: "two_hand_hold", expr: "neutral" }],
      prop: NAMPAN_PROP as never, propHand: "left",
      lip: lipSyncAt(t, WORDS, "laras"), facing: "front",
      mode: "stand", y: 0, groundY: 0, scale: 0.92,
    }));
    // Nadia gorengan grip tangan kanan, selipkan ke kantong ayah
    if ([1, 15, 16, 17].includes(shotId) || akhirScene) actors.push(mk("nadia", POS.nadia[0], POS.nadia[2], OUTFIT_NADIA, {
      steps: [{ afterSec: 0, pose: "idle", expr: "neutral" }],
      prop: akhirScene ? null : (GORENGAN_PROP as never), propHand: "right",
      lip: lipSyncAt(t, WORDS, "nadia"), facing: "front", look: -0.6, // eyeline ke ayah Hendra
      mode: "stand", y: 0, groundY: 0, scale: 0.85,
    }));
    // Bu Wati gang scene
    if ([3, 8, 11, 13].includes(shotId)) actors.push(mk("bu_wati", POS.bu_wati[0], POS.bu_wati[2], OUTFIT_BU_WATI, {
      steps: [{ afterSec: 0, pose: "shrug", expr: "neutral" }],
      prop: null, propHand: "right",
      lip: lipSyncAt(t, WORDS, "bu_wati"), facing: "front",
      mode: "stand", y: 0, groundY: 0, scale: 0.95,
    }));
    // Warga tanah pegang tangga support tanah+dinding
    if ([3, 7, 9, 10, 14, 21, 27, 28].includes(shotId)) {
      actors.push(mk("warga_kiri", POS.warga_kiri[0], POS.warga_kiri[2], OUTFIT_WARGA, {
        steps: [{ afterSec: 0, pose: "two_hand_hold", expr: "neutral" }],
        prop: null, propHand: "right",
        lip: lipSyncAt(t, WORDS, "warga"), facing: "front",
        mode: "stand", y: 0, groundY: 0, scale: 1,
      }));
      actors.push(mk("warga_kanan", POS.warga_kanan[0], POS.warga_kanan[2], OUTFIT_WARGA2, {
        steps: [{ afterSec: 0, pose: "two_hand_hold", expr: "neutral" }],
        prop: null, propHand: "left",
        lip: lipSyncAt(t, WORDS, "warga"), facing: "front",
        mode: "stand", y: 0, groundY: 0, scale: 0.97,
      }));
      // Warga atap crouch support genteng tambalan topY 3,77
      actors.push(mk("warga_atap", POS.warga_atap[0], POS.warga_atap[2], OUTFIT_WARGA, {
        steps: [{ afterSec: 0, pose: "two_hand_hold", expr: "neutral" }],
        prop: GENTENG_PROP as never, propHand: "right",
        lip: lipSyncAt(t, WORDS, "warga"), facing: "front",
        mode: "crouch", y: 3.77, groundY: 3.77, scale: 1,
      }));
    }
    // Emak sit_chair kursi teras mukena grip pangkuan (gang scene)
    if ([3, 8, 12, 13, 14].includes(shotId)) actors.push(mk("emak", POS.emak_kursi[0], POS.emak_kursi[2], OUTFIT_EMAK, {
      steps: [{ afterSec: 0, pose: "idle", expr: shotId === 13 ? "grin" : "neutral" }],
      prop: MUKENA_PROP as never, propHand: "right",
      lip: lipSyncAt(t, WORDS, "emak"), facing: "front",
      mode: "sit_chair", y: 0, groundY: 0, scale: 1,
    }));
    // Emak BERDIRI ambang pintu tongkat tip lantai (dissolve S24)
    if (shotId >= 24) actors.push(mk("emak", POS.emak_ambang[0], POS.emak_ambang[2], OUTFIT_EMAK, {
      steps: [{ afterSec: 0, pose: "idle", expr: "stern" }],
      prop: TONGKAT_PROP as never, propHand: "right",
      lip: lipSyncAt(t, WORDS, "emak"), facing: "front", look: 0.65, // eyeline ke Hendra/Laras
      mode: "stand", y: 0, groundY: 0, scale: 1,
    }));
    stageScene(root, pool, actorsPool, fxsPool, cam, shot.light as LightKey, actors, []);
    return camSpec.look;
  };
  return { root, update: updateScene };
}
