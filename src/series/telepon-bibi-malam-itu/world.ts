// world.ts Ep4 kamar Emak malam — denah core rumahEmakWorld,
// groundY 0, muka selatan terbuka, pintu barat + jendela utara
// lubang riil slab-cells, kasur fondasi topY 0,35 bantal 0,47,
// kursi Laras sit_chair seat 0,414, meja samping 0,60, kardus
// keempat tepi set. Lampu gantung dari atas, shake 0, nol beam.
import * as THREE from "three";
import { LoadedAssets, preloadAssetPack } from "../../core/assets";
import { Actor, ActorPlace, Fx, Pool, cardLightAngle, lipSyncAt, stageScene } from "../../core/cast";
import { createMakeHero } from "../../core/hero";
import { Outfit } from "../../core/toon";
import { createHorizonEnvironment } from "../../core/horizon";
import { LightKey } from "../../core/lights";
import { synthesizeMoodRecipe } from "../../core/sceneBlueprint";
import { applyPBRShotLighting, createSkyRig } from "../../core/worldHelpers";
import { StoryWorld } from "../../core/ShortComposition";
import { Cam, FPS, V3 } from "../../core/camera";
import { placeCC0Model } from "../../core/glbRegistry";
import { defineHeroProp } from "../../core/heroProps";
import { createKardus, createKasurEmak, createMejaBaku, createWallWithOpenings } from "../../core/rumahEmakWorld";
import { POS, SHOTS, WORDS, cameraFor } from "./story";
import {
  MUKENA_PROP, PHONE_PROP, batikMat, boxMesh, clothMat, kardusMat,
  lakbanMat, plasterMat, screenMat, tileMat, weaveMat, woodMat,
} from "./props";

let loadPromise: Promise<{ assets: LoadedAssets }> | null = null;
let loadedPack: { assets: LoadedAssets } | null = null;
export function waitTeleponBibiAssets(): Promise<{ assets: LoadedAssets }> {
  if (!loadPromise) {
    loadPromise = preloadAssetPack({
      hdris: { day: "pbr/hdri/kiara_3_morning_1k.hdr" },
      pbr: ["concrete_moss", "clay_plaster", "brown_planks_05", "clay_roof_tiles_02"],
      glbs: { flipflops: "models/mint/rubber-flip-flops/rubber-flip-flops.glb" },
    }).then((assets) => { loadedPack = { assets }; return loadedPack; });
  }
  return loadPromise;
}

const MALAM = { timeOfDay: "night" as const, weather: "clear" as const, tone: "warm" as const, hasWarmSource: true };
const OUTFIT_EMAK: Outfit = {
  jacket: "#8a6a7a", collar: "#f2ead8", dress: "#7a5a6a", pants: "#4a3a42", boots: "#382b24",
  skin: "#d8a87e", hair: "#c8c0b8", hairStyle: "bob" as const,
  hat: "hijab" as const, hatCol: "#f2ead8", build: "adult" as const, gender: "female" as const,
};
// Bibi + Hendra suara saja (speaker HP / voice note), tidak tampil
// di frame — outfit terdaftar untuk cast gender gate.
const OUTFIT_BIBI: Outfit = {
  jacket: "#6a4a7a", collar: "#f2ead8", dress: "#5a3a6a", pants: "#3a2a42", boots: "#2a2018",
  skin: "#e8b98d", hair: "#4a3a3a", hairStyle: "bob" as const,
  hat: "hijab" as const, hatCol: "#6a4a7a", build: "adult" as const, gender: "female" as const,
};
const OUTFIT_HENDRA: Outfit = {
  jacket: "#2a3a5a", collar: "#ffffff", pants: "#26221e", boots: "#1f1813",
  skin: "#e8b98d", hair: "#1c191d", hairStyle: "sidepart" as const,
  build: "adult" as const, gender: "male" as const,
};
void OUTFIT_BIBI; void OUTFIT_HENDRA;
const OUTFIT_LARAS: Outfit = {
  jacket: "#2e7a7a", collar: "#ede3ce", dress: "#3a8a8a", pants: "#2b3a3a", boots: "#2a2018",
  skin: "#e8b98d", hair: "#241d1a", hairStyle: "bob" as const,
  hat: "hijab" as const, hatCol: "#2e6a6a", build: "adult" as const, gender: "female" as const,
};

export function createTeleponBibiWorld(): StoryWorld {
  const root = new THREE.Group();
  root.name = "telepon_bibi_malam_itu";
  const pool = new Pool();
  const actorsPool: Actor[] = [];
  const fxsPool: Fx[] = [];
  const assets: LoadedAssets = loadedPack?.assets ?? { hdris: {}, pbr: {}, glbs: {} };

  defineHeroProp("kasur_emak", { kind: "prop", shape: "bed mattress top 0.35 pillow top 0.47 blanket", colorHex: "#7a5a6a", heightM: 0.47, widthM: 2.0 });
  defineHeroProp("kursi_laras", { kind: "prop", shape: "rattan chair seat 0.414 beside bed", colorHex: "#a8825a", heightM: 0.9, widthM: 0.72 });
  defineHeroProp("mukena", { kind: "prop", shape: "folded cream mukena on lap", colorHex: "#f2ead8", heightM: 0.08, widthM: 0.3 });
  defineHeroProp("hp_meja", { kind: "prop", shape: "phone on bedside table top 0.60", colorHex: "#2a2d36", heightM: 0.02, widthM: 0.08 });
  defineHeroProp("kardus_keempat", { kind: "prop", shape: "four cardboard boxes stacks room edge", colorHex: "#b98d5a", heightM: 0.9, widthM: 0.55 });
  defineHeroProp("sandal_mint", { kind: "sandal", shape: "blue Mint rubber flip-flops", colorHex: "#1c5fa8", heightM: 0.03, widthM: 0.24 });

  const sky = createSkyRig(root, { shadowRange: 28, withClouds: false });
  const set = new THREE.Group();
  set.name = "kamar_emak_malam";
  root.add(set);
  set.add(createHorizonEnvironment({
    key: "telepon_hor", biome: "forest_valley", assets, center: [1.8, 0, -3],
    baseY: -0.12, outerRadius: 200, setting: "kamar Emak malam kampung",
    farField: { theme: "kampung", landmarks: ["kelapa", "beringin"] },
  }));

  // Lantai kamar top persis groundY 0 + plafon y3,0
  const lantai = boxMesh(3.2, 0.12, 2.8, tileMat("lantai", "#c8b898", "#8a9a7a"), "lantai_kamar");
  lantai.position.set(1.8, -0.06, -3.0); set.add(lantai);
  for (let i = 0; i < 3; i++) {
    const plafon = boxMesh(1.16, 0.12, 3.1, plasterMat(`plafon${i}`, "#e8e0cc"), `plafon_kamar_${i}`);
    plafon.position.set(0.62 + i * 1.18, 3.06, -3.0); set.add(plafon);
  }

  // Dinding utara slab-cells jendela riil + barat pintu riil + timur
  const wallMat = plasterMat("dinding", "#d8c8a8");
  const utara = createWallWithOpenings({
    id: "dinding_utara", mat: wallMat, xMin: 0.2, xMax: 3.4, z: -4.4, height: 3,
    openings: [{ id: "jendela", kind: "jendela", cx: 2.6, w: 0.9, sillY: 1.05, h: 0.95 }],
  });
  utara.group.userData.collider = { role: "building", kind: "dinding_utara" };
  set.add(utara.group);
  const baratUtara = boxMesh(0.15, 3, 1.9, plasterMat("barat_u", "#d0be9c"), "dinding_barat_utara");
  baratUtara.position.set(0.125, 1.5, -3.45); set.add(baratUtara);
  const baratAtas = boxMesh(0.15, 0.95, 0.9, plasterMat("barat_a", "#d0be9c"), "dinding_barat_atas_pintu");
  baratAtas.position.set(0.125, 2.525, -2.05); set.add(baratAtas);
  const timur = boxMesh(0.15, 3, 2.8, plasterMat("timur", "#d0be9c"), "dinding_timur");
  timur.position.set(3.475, 1.5, -3.0); set.add(timur);
  // Kusen jendela + kisi + gorden batik separuh (lubang tetap riil)
  const trim = woodMat("kusen", "#5a7a4a", "#3a5230");
  for (const x of [2.19, 3.01]) {
    const post = boxMesh(0.06, 0.95, 0.14, trim, "kusen_jendela");
    post.position.set(x, 1.525, -4.4); set.add(post);
  }
  const sill = boxMesh(0.88, 0.07, 0.14, trim, "kusen_jendela_bawah");
  sill.position.set(2.6, 1.09, -4.4); set.add(sill);
  for (let i = 0; i < 3; i++) {
    const slat = boxMesh(0.9, 0.05, 0.04, woodMat(`kisi${i}`, "#8a6a42", "#5d4126"), "kisi_jendela");
    slat.position.set(2.6, 1.3 + i * 0.28, -4.4); slat.rotation.x = 0.5; set.add(slat);
  }
  const gorden = boxMesh(0.42, 1.15, 0.05, batikMat("gorden", "#7a4a5a", "#4a2a3a"), "gorden_jendela");
  gorden.position.set(2.38, 1.5, -4.28); set.add(gorden);
  // Daun pintu barat terbuka ke dalam kamar (tidak menutup lubang)
  const daun = boxMesh(0.05, 2.0, 0.85, woodMat("daun_pintu", "#7a5a3a", "#4a3018"), "daun_pintu");
  daun.position.set(0.26, 1.0, -2.95); set.add(daun);
  for (const z of [-2.5, -1.6]) {
    const post = boxMesh(0.2, 2.05, 0.08, trim, "kusen_pintu");
    post.position.set(0.125, 1.025, z); set.add(post);
  }

  // Kasur fondasi + selimut timur badan + lipatan
  const kasur = createKasurEmak({
    id: "kasur_emak", x: POS.kasur[0], z: POS.kasur[2],
    matKasur: batikMat("kasur", "#8a6a7a", "#5a3a4a"),
    matBantal: clothMat("bantal", "#f2ead8", "#d8c8a8"),
    matRangka: woodMat("rangka", "#6a4a2c", "#42301a"),
  });
  kasur.group.userData.collider = { role: "furniture", kind: "kasur" };
  set.add(kasur.group);
  const selimut = boxMesh(1.0, 0.07, 0.8, batikMat("selimut", "#4a6a7a", "#2a4a5a"), "selimut_emak");
  selimut.position.set(2.24, 0.385, -3.4); set.add(selimut);
  const lipatan = boxMesh(0.18, 0.1, 0.8, batikMat("lipatan", "#5a7a8a", "#3a5a6a"), "lipatan_selimut");
  lipatan.position.set(1.83, 0.4, -3.4); set.add(lipatan);

  // Kursi Laras custom seat 0,414 (0,45*skala 0,92), backDist 0,34
  const kursi = new THREE.Group(); kursi.name = "kursi_laras";
  const seatY = 0.414, kx = POS.laras_kursi[0], kz = POS.laras_kursi[2];
  const seat = boxMesh(0.72, 0.04, 0.5, weaveMat("kursi_anyaman", "#c8a86a", "#a8824a"), "kursi_laras_seat");
  seat.position.set(kx, seatY - 0.02, kz - 0.09); kursi.add(seat);
  const back = boxMesh(0.72, 0.486, 0.05, weaveMat("kursi_sandar", "#c8a86a", "#a8824a"), "kursi_laras_back");
  back.position.set(kx, seatY + 0.243, kz - 0.365); kursi.add(back);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const leg = boxMesh(0.05, seatY - 0.04, 0.05, woodMat(`kursi_kaki${sx}${sz}`, "#8a6238", "#5d4126"), "kursi_laras_leg");
    leg.position.set(kx + sx * 0.3, (seatY - 0.04) / 2, kz - 0.09 + sz * 0.18); kursi.add(leg);
  }
  for (const sx of [-1, 1]) {
    const arm = boxMesh(0.05, 0.04, 0.5, woodMat(`kursi_arm${sx}`, "#8a6238", "#5d4126"), "kursi_laras_arm");
    arm.position.set(kx + sx * 0.36, seatY + 0.2, kz - 0.09); kursi.add(arm);
  }
  kursi.userData.collider = { role: "furniture", kind: "kursi" };
  set.add(kursi);

  // Meja samping topY 0,60 + gelas/botol obat support meja
  const meja = createMejaBaku({
    id: "meja_samping", x: POS.meja_samping[0], z: POS.meja_samping[2], w: 0.5, d: 0.4, topY: 0.6,
    mat: woodMat("meja", "#7a5a3a", "#4a3018"),
  });
  meja.group.userData.collider = { role: "furniture", kind: "meja" };
  set.add(meja.group);
  const gelas = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.033, 0.09, 10), clothMat("gelas", "#c28642", "#96603c"));
  gelas.name = "gelas_obat"; gelas.position.set(0.68, 0.645, -2.66); gelas.castShadow = true; set.add(gelas);
  const botol = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.11, 10), clothMat("botol", "#d8e2e8", "#a8b8c0"));
  botol.name = "botol_obat"; botol.position.set(0.76, 0.655, -2.44); botol.castShadow = true; set.add(botol);
  // HP 3D support meja (bottom 0,60) tampil S8+; mukena 3D S1-S7
  const hpMeja = new THREE.Group(); hpMeja.name = "hp_meja";
  const hpBody = boxMesh(0.08, 0.02, 0.16, clothMat("hp_badan", "#2a2d36", "#1a1c22"), "hp_badan");
  hpBody.position.set(POS.hp_meja[0], 0.61, POS.hp_meja[2]); hpMeja.add(hpBody);
  const hpScreen = boxMesh(0.07, 0.005, 0.145, screenMat("hp_layar", "#8cd3ff"), "hp_layar");
  hpScreen.position.set(POS.hp_meja[0], 0.6225, POS.hp_meja[2]); hpMeja.add(hpScreen);
  set.add(hpMeja);
  const mukenaMeja = new THREE.Group(); mukenaMeja.name = "mukena_meja";
  for (let i = 0; i < 3; i++) {
    const layer = boxMesh(0.3 - i * 0.03, 0.028, 0.22 - i * 0.02, clothMat(`mukena${i}`, "#f2ead8", "#d8c8a8"), "mukena_lipat");
    layer.position.set(POS.mukena_meja[0], 0.614 + i * 0.028, POS.mukena_meja[2]); mukenaMeja.add(layer);
  }
  set.add(mukenaMeja);

  // Lemari timur laut + kardus keempat 2 stack tepi set
  const lemari = boxMesh(0.45, 1.8, 0.7, woodMat("lemari", "#6a4a2c", "#42301a"), "lemari_emak");
  lemari.position.set(3.15, 0.9, -3.6); lemari.userData.collider = { role: "furniture", kind: "lemari" }; set.add(lemari);
  const kardusKeempat = new THREE.Group(); kardusKeempat.name = "kardus_keempat";
  for (const [id, x, z, lvl] of [
    ["kardus_se_1", POS.kardus_se[0], POS.kardus_se[2], 0],
    ["kardus_se_2", POS.kardus_se[0], POS.kardus_se[2], 1],
    ["kardus_nw_1", POS.kardus_nw[0], POS.kardus_nw[2], 0],
    ["kardus_nw_2", POS.kardus_nw[0], POS.kardus_nw[2], 1],
  ] as const) {
    const k = createKardus({ id, x, z, stackLevel: lvl, matKardus: kardusMat(), matLakban: lakbanMat() });
    k.group.userData.collider = { role: "prop", kind: "kardus" };
    if (lvl === 1) k.group.userData.mountedOn = id.replace("_2", "_1");
    kardusKeempat.add(k.group);
  }
  set.add(kardusKeempat);
  // Tongkat bersandar dinding utara, sandal Mint samping kasur
  const tongkat = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 1.02, 8), woodMat("tongkat", "#7a5426", "#4a3018"));
  tongkat.name = "tongkat_emak"; tongkat.position.set(0.85, 0.48, -4.18);
  tongkat.rotation.x = 0.28; tongkat.castShadow = true; set.add(tongkat);
  const sandal = new THREE.Group(); sandal.name = "sandal_mint";
  for (let i = 0; i < 2; i++) {
    const fb = placeCC0Model(assets.glbs.flipflops, { targetHeight: 0.033, label: `sandal_${i}` });
    fb.position.set(1.05 + i * 0.18, 0, -2.72);
    sandal.add(fb);
  }
  set.add(sandal);
  // Hiasan dinding utara: bingkai kaligrafi (tanpa teks terbaca) + jam
  const frame = boxMesh(0.7, 0.5, 0.04, woodMat("bingkai", "#5a3a22", "#38220f"), "bingkai_kaligrafi");
  frame.position.set(1.35, 2.05, -4.3); set.add(frame);
  const art = boxMesh(0.62, 0.42, 0.02, batikMat("kaligrafi", "#2e4a3a", "#c8a86a"), "kaligrafi");
  art.position.set(1.35, 2.05, -4.27); set.add(art);
  const jam = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.04, 20), clothMat("jam", "#f2ead8", "#c8b898"));
  jam.name = "jam_dinding"; jam.position.set(0.55, 2.25, -4.3); jam.rotation.x = Math.PI / 2; jam.castShadow = true; set.add(jam);

  // Lampu gantung dari atas: kabel plafon -> kap -> bohlam hangat
  const lampu = new THREE.Group(); lampu.name = "lampu_kamar";
  const kabel = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.45, 6), clothMat("kabel", "#2a2d36", "#1a1c22"));
  kabel.name = "kabel_lampu"; kabel.position.set(POS.lampu[0], 2.78, POS.lampu[2]); lampu.add(kabel);
  const kap = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.2, 0.18, 14, 1, true), weaveMat("kap", "#c8a86a", "#a8824a"));
  kap.name = "kap_lampu"; kap.position.set(POS.lampu[0], 2.55, POS.lampu[2]); kap.castShadow = true; lampu.add(kap);
  const bohlam = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 10), clothMat("bohlam", "#ffe2a8", "#e8b86a"));
  bohlam.name = "bohlam"; bohlam.position.set(POS.lampu[0], 2.44, POS.lampu[2]); lampu.add(bohlam);
  set.add(lampu);
  const lampLight = new THREE.PointLight("#ffb35c", 6, 8, 1.5);
  lampLight.position.set(POS.lampu[0], 2.4, POS.lampu[2]);
  lampLight.castShadow = true;
  set.add(lampLight);

  // Tangan macro di atas selimut (S21/S24): kontak selimut top 0,42
  const tangan = new THREE.Group(); tangan.name = "tangan_selimut";
  const skinMat = clothMat("kulit_tangan", "#d8a87e", "#b8875e");
  const tanganEmak = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), skinMat);
  tanganEmak.name = "tangan_emak"; tanganEmak.scale.set(1.3, 0.7, 1);
  tanganEmak.position.set(1.86, 0.455, -3.1); tanganEmak.castShadow = true; tangan.add(tanganEmak);
  const tanganLaras = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 8), clothMat("kulit_laras", "#e8b98d", "#c8986a"));
  tanganLaras.name = "tangan_laras"; tanganLaras.scale.set(1.3, 0.7, 1);
  tanganLaras.position.set(1.98, 0.455, -3.05); tanganLaras.castShadow = true; tangan.add(tanganLaras);
  set.add(tangan);

  const updateScene = (
    shotId: number, f: number, cam: THREE.PerspectiveCamera,
    scene: THREE.Scene, gl?: THREE.WebGLRenderer,
  ): V3 => {
    const t = f / FPS;
    const shot = SHOTS.find((s) => s.id === shotId) ?? SHOTS[0];
    const baseCam = cameraFor(shotId, f);
    const camSpec: Cam = { pos: baseCam.pos, look: baseCam.look, fov: baseCam.fov, roll: baseCam.roll };
    const mood = synthesizeMoodRecipe(MALAM);
    const sunDir = applyPBRShotLighting(sky, shotId, shot.light as LightKey, camSpec, cam, scene, {
      gl, hdriKey: "day", hdriTex: assets.hdris.day,
      profileOverride: {
        ...mood.profile, envIntensity: 0.3,
        fog: { ...mood.profile.fog, density: 0.004, color: "#1c2436" },
        sun: { ...mood.profile.sun, color: "#8aa8d8", intensity: 0.35 },
        hemi: { ...mood.profile.hemi, skyColor: "#3a4a6a", groundColor: "#4a3a2c", intensity: 0.45 },
        scatter: { ...mood.profile.scatter, stars: 1, sunGlowCol: "#8aa8d8" },
      },
      sunMode: "world", godRaysAnchor: "world", sunAz: 245, sunEl: 38,
      disableGodRays: true, sunFlareOpacity: 0, hideClouds: true,
    });
    // Visibility gating eksplisit per shot: HP grip S1-S7 lalu meja,
    // mukena meja S1-S7 lalu grip pangkuan, tangan macro S21/S24.
    hpMeja.visible = shotId >= 8;
    mukenaMeja.visible = shotId <= 7;
    tangan.visible = shotId === 21 || shotId === 24;
    lampu.visible = true;
    sandal.visible = true;
    kursi.visible = true;
    kasur.group.visible = true;
    meja.group.visible = true;

    // LIP WIRING: mouthOverride + lip.key cache key di createMakeHero
    // (hero.ts) — cue lipSyncAt di bawah benar-benar menggambar mulut.
    // Bibi/Hendra suara HP saja: cue dihitung, nol aktor di frame.
    void lipSyncAt(t, WORDS, "bibi"); void OUTFIT_BIBI;
    void lipSyncAt(t, WORDS, "hendra"); void OUTFIT_HENDRA;
    const lightAngle = cardLightAngle(sunDir, new THREE.Vector3());
    const mk = createMakeHero({ t, shotStartSec: shot.a / FPS, fps: FPS, lightAngle });
    const actors: ActorPlace[] = [];
    // Emak berbaring pura-pura tidur semua shot, mata tertutup,
    // nol Zzz (dia mendengar), kepala di bantal kasur top 0,35.
    actors.push(mk("emak", POS.emak_kasur[0], POS.emak_kasur[2], OUTFIT_EMAK, {
      steps: [{ afterSec: 0, pose: "idle", expr: shotId >= 20 ? "smile" : "neutral" }],
      prop: null, propHand: "both",
      lip: lipSyncAt(t, WORDS, "emak"), facing: "front",
      mode: "sleep_lying", y: 0.35, groundY: 0, scale: 0.92, zzz: false,
    }));
    // Laras duduk kursi samping kasur: HP telinga S1-S7, mukena
    // pangkuan dua tangan S8-S26 (melipat sambil menangis diam).
    actors.push(mk("laras", POS.laras_kursi[0], POS.laras_kursi[2], OUTFIT_LARAS, {
      steps: [{ afterSec: 0, pose: shotId === 4 ? "shrug" : shotId === 8 ? "arms_crossed" : "two_hand_hold", expr: shotId === 6 || shotId === 12 || shotId === 17 ? "pained" : shotId >= 22 ? "smile" : "nervous" }],
      prop: shotId <= 7 ? (PHONE_PROP as never) : (MUKENA_PROP as never),
      propHand: shotId <= 7 ? "right" : "both",
      lip: lipSyncAt(t, WORDS, "laras"), facing: "front",
      mode: "sit_chair", y: 0, groundY: 0, scale: 0.92,
    }));
    stageScene(root, pool, actorsPool, fxsPool, cam, shot.light as LightKey, actors, []);
    return camSpec.look;
  };
  return { root, update: updateScene };
}
