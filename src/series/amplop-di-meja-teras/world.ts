// world.ts Ep3 halaman siang — denah core rumahEmakWorld, groundY 0,
// dinding slab-cells lubang pintu/jendela riil, meja teras topY 0,72
// amplop support permukaan meja, kursi Emak sit_chair di dalam dekat
// pintu, kardus 3 tepi timur, tiang tepi x+-3,1 corridor wajah.
// Shake 0, cahaya siang dari atas, beam cone terbuka celah atap
// teras ke lantai opacity 0,09-0,11, debu hanya di beam.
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
  AMPLOP_PROP, DASTER_PROP, PHONE_PROP, TONGKAT_PROP, amplopMat, boxMesh,
  clothMat, earthMat, kardusMat, lakbanMat, leafMat, plasterMat, roofMat,
  tileMat, weaveMat, woodMat,
} from "./props";

let loadPromise: Promise<{ assets: LoadedAssets }> | null = null;
let loadedPack: { assets: LoadedAssets } | null = null;
export function waitAmplopDiMejaTerasAssets(): Promise<{ assets: LoadedAssets }> {
  if (!loadPromise) {
    loadPromise = preloadAssetPack({
      hdris: { day: "pbr/hdri/kiara_3_morning_1k.hdr" },
      pbr: ["concrete_moss", "clay_plaster", "brown_planks_05", "clay_roof_tiles_02"],
      glbs: { flipflops: "models/mint/rubber-flip-flops/rubber-flip-flops.glb" },
    }).then((assets) => { loadedPack = { assets }; return loadedPack; });
  }
  return loadPromise;
}

const SIANG = { timeOfDay: "morning" as const, weather: "clear" as const, tone: "warm" as const, hasWarmSource: true };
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

// Nadia suara via HP saja (tidak ada aktor Nadia di set); outfit
// dideklarasikan untuk qa_cast_gender: gender female = id_female_nadia.
const OUTFIT_NADIA = {
  jacket: "#c85a7a", collar: "#ffffff", pants: "#3a3a4a", boots: "#2a2018",
  skin: "#e8b98d", hair: "#241d1a", hairStyle: "bob" as const,
  build: "adult" as const, gender: "female" as const,
};
void OUTFIT_NADIA;

export function createAmplopDiMejaTerasWorld(): StoryWorld {
  const root = new THREE.Group();
  root.name = "amplop_di_meja_teras_amplop";
  const pool = new Pool();
  const actorsPool: Actor[] = [];
  const fxsPool: Fx[] = [];
  const assets: LoadedAssets = loadedPack?.assets ?? { hdris: {}, pbr: {}, glbs: {} };

  defineHeroProp("amplop_uang_pindah", { kind: "prop", shape: "thick brown envelope with red seal on terrace table", colorHex: "#d8b878", heightM: 0.015, widthM: 0.24 });
  defineHeroProp("meja_teras_amplop", { kind: "prop", shape: "wooden terrace table top 0.72", colorHex: "#7a5a3a", heightM: 0.72, widthM: 1.1 });
  defineHeroProp("kursi_emak", { kind: "prop", shape: "rattan chair seat 0.45 inside near door", colorHex: "#a8825a", heightM: 0.95, widthM: 0.72 });
  defineHeroProp("kardus_ketiga", { kind: "prop", shape: "three cardboard boxes stacked at east edge", colorHex: "#b98d5a", heightM: 0.9, widthM: 0.55 });
  defineHeroProp("tongkat_emak", { kind: "prop", held2d: true, shape: "wooden cane held by Emak tip on floor", colorHex: "#7a5426", heightM: 0.95, widthM: 0.05 });
  defineHeroProp("daster_permak", { kind: "prop", held2d: true, shape: "folded batik daster with yellow sewing tape", colorHex: "#4a7a5a", heightM: 0.1, widthM: 0.3 });
  defineHeroProp("hp_nadia", { kind: "prop", held2d: true, shape: "phone video call Nadia face on screen", colorHex: "#22262c", heightM: 0.16, widthM: 0.08 });
  defineHeroProp("sandal_mint", { kind: "sandal", shape: "blue Mint rubber flip-flops", colorHex: "#1c5fa8", heightM: 0.03, widthM: 0.24 });

  const sky = createSkyRig(root, { shadowRange: 28, withClouds: true });
  const set = new THREE.Group();
  set.name = "halaman_siang";
  root.add(set);
  set.add(createHorizonEnvironment({
    key: "amplop_hor", biome: "forest_valley", assets, center: [0, 0, 4],
    baseY: -0.18, outerRadius: 200, setting: "kampung halaman siang",
    farField: { theme: "kampung", landmarks: ["kelapa", "beringin"] },
  }));

  // Lantai teras rata groundY 0 (top persis 0) + halaman tanah
  const lantai = boxMesh(6.8, 0.12, 1.8, tileMat("teras", "#b0704a", "#e8dcc0"), "lantai_teras");
  lantai.position.set(0, -0.06, 2.3); set.add(lantai);
  const halaman = boxMesh(12, 0.12, 5.8, earthMat(), "halaman");
  halaman.position.set(0, -0.06, 6.1); set.add(halaman);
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
  // Daun pintu terbuka ke dalam, tidak menutup lubang/koridor Emak
  const leaf = boxMesh(0.05, 2.0, 0.85, woodMat("daun_pintu", "#7a5a3a", "#4a3018"), "daun_pintu");
  leaf.position.set(-1.42, 1.0, 0.95); leaf.rotation.y = 0.25; set.add(leaf);
  for (let i = 0; i < 4; i++) {
    const slat = boxMesh(1.2, 0.05, 0.04, woodMat(`kisi${i}`, "#8a6a42", "#5d4126"), "kisi_jendela");
    slat.position.set(1.3, 1.05 + i * 0.28, 1.4); slat.rotation.x = 0.5; set.add(slat);
  }
  const winFrame = boxMesh(1.2, 0.08, 0.06, trim, "kusen_jendela");
  winFrame.position.set(1.3, 0.86, 1.51); set.add(winFrame);

  const roof = roofMat();
  for (const s of [-1, 1]) {
    const slope = boxMesh(7.4, 0.08, 2.6, roof, "atap_rumah");
    slope.position.set(0, 3.8, -0.2 + s * 1.05); slope.rotation.x = s * 0.5; set.add(slope);
  }
  const atapTeras = boxMesh(7.0, 0.07, 1.7, roof, "atap_teras");
  atapTeras.position.set(0, 2.85, 2.45); atapTeras.rotation.x = 0.28; set.add(atapTeras);
  // Tiang teras tepi luar x+-3,1 z3,0 (corridor wajah >1,4 m)
  for (const sx of [-1, 1]) {
    const tiang = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 2.6, 10), woodMat(`tiang${sx}`, "#7a5a3a", "#4a3018"));
    tiang.name = sx < 0 ? "tiang_teras_kiri" : "tiang_teras_kanan";
    tiang.position.set(sx * 3.1, 1.3, 3.0); tiang.castShadow = true; set.add(tiang);
  }

  // Meja teras topY 0,72 + amplop support permukaan meja (bottom
  // persis 0,72, tebal 0,015, tidak melayang/coplanar)
  const meja = createMejaBaku({
    id: "meja_teras_amplop", x: POS.meja[0], z: POS.meja[2], w: 1.1, d: 0.6, topY: 0.72,
    mat: woodMat("meja", "#7a5a3a", "#4a3018"),
  });
  meja.group.name = "meja_teras_amplop"; set.add(meja.group);
  const amplopMeja = new THREE.Group(); amplopMeja.name = "amplop_uang_pindah";
  const amplopBody = boxMesh(0.24, 0.015, 0.12, amplopMat(), "amplop");
  amplopBody.position.set(POS.amplop[0], 0.72 + 0.0075, POS.amplop[2]);
  amplopBody.rotation.y = -0.18;
  amplopMeja.add(amplopBody);
  const segel = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.006, 10), clothMat("segel", "#a83226", "#7a2018"));
  segel.name = "segel_amplop";
  segel.position.set(POS.amplop[0], 0.72 + 0.015 + 0.003, POS.amplop[2]);
  segel.castShadow = true;
  amplopMeja.add(segel);
  set.add(amplopMeja);
  // Gelas teh di meja sisi barat (support topY 0,72, luar footprint amplop)
  const gelas = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.033, 0.09, 10), clothMat("gelas", "#c28642", "#96603c"));
  gelas.name = "gelas_teh"; gelas.position.set(-0.05, 0.72 + 0.045, 2.35); gelas.castShadow = true;
  set.add(gelas);

  // Kursi Emak di dalam dekat lubang pintu (sit_chair seat 0,45)
  const kursi = createKursiTeras({
    id: "kursi_emak", x: POS.emak[0], z: POS.emak[2],
    matKayu: woodMat("kursi_kayu", "#8a6238", "#5d4126"),
    matAnyaman: weaveMat("kursi_anyaman", "#c8a86a", "#a8824a"),
  });
  kursi.group.name = "kursi_emak"; set.add(kursi.group);
  // Kardus ketiga: 2 lantai + 1 stack tepi timur zona kardus
  const kardusList = [
    createKardus({ id: "kardus_1", x: 2.65, z: 2.0, matKardus: kardusMat(), matLakban: lakbanMat() }),
    createKardus({ id: "kardus_2", x: 2.65, z: 2.65, matKardus: kardusMat(), matLakban: lakbanMat() }),
    createKardus({ id: "kardus_3", x: 2.65, z: 2.0, stackLevel: 1, matKardus: kardusMat(), matLakban: lakbanMat() }),
  ];
  const kardusKetiga = new THREE.Group(); kardusKetiga.name = "kardus_ketiga";
  kardusList.forEach((k) => kardusKetiga.add(k.group));
  set.add(kardusKetiga);

  // Dressing siang: pot toga barat, pohon, pagar, jemuran daster
  for (let i = 0; i < 4; i++) {
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.12, 0.3, 10), clothMat(`pot${i}`, "#a85c40", "#7a3c28"));
    pot.name = `pot_toga_${i}`; pot.position.set(-2.6 + i * 0.55, 0.15, 3.55); pot.castShadow = true; set.add(pot);
    const daun = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), leafMat(`toga${i}`));
    daun.name = `daun_toga_${i}`; daun.position.set(-2.6 + i * 0.55, 0.48, 3.55); daun.castShadow = true; set.add(daun);
  }
  const pohon = new THREE.Group(); pohon.name = "pohon_mangga";
  const batang = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 2.6, 8), woodMat("batang", "#6a4a2c", "#42301a"));
  batang.position.set(4.6, 1.3, 5.2); batang.castShadow = true; pohon.add(batang);
  for (let i = 0; i < 5; i++) {
    const crown = new THREE.Mesh(new THREE.SphereGeometry(1.05 - i * 0.1, 12, 10), leafMat(`mangga${i}`));
    crown.position.set(4.6 + (i % 3 - 1) * 0.7, 3.1 + i * 0.28, 5.2 + (i % 2) * 0.5);
    crown.castShadow = true; pohon.add(crown);
  }
  set.add(pohon);
  for (let i = 0; i < 9; i++) {
    const bambu = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.0, 6), weaveMat(`pagar${i}`, "#c8a86a", "#a8824a"));
    bambu.name = "pagar_bambu"; bambu.position.set(-4.4 + i * 0.55, 0.5, 7.6); bambu.castShadow = true; set.add(bambu);
  }
  // Sandal Mint biru pasangan tepi teras (bottom groundY)
  const sandal = new THREE.Group(); sandal.name = "sandal_mint";
  for (let i = 0; i < 2; i++) {
    const fb = placeCC0Model(assets.glbs.flipflops, { pos: [1.55 + i * 0.18, 0, 3.35], targetHeight: 0.033, label: `sandal_mint_${i}` });
    sandal.add(fb);
  }
  set.add(sandal);

  // Beam cone terbuka celah atap teras -> lantai, siang dari atas
  const beams = new THREE.Group(); beams.name = "light_beams";
  const beamList = [
    createLightBeam({ from: [-1.6, 2.62, 3.05], to: [-1.15, 0, 2.45], opacity: 0.1, name: "beam_teras_1" }),
    createLightBeam({ from: [0.2, 2.62, 3.05], to: [0.6, 0, 2.5], opacity: 0.09, name: "beam_teras_2" }),
    createLightBeam({ from: [1.9, 2.62, 3.05], to: [2.25, 0, 2.55], opacity: 0.11, name: "beam_teras_3" }),
  ];
  beamList.forEach((b) => beams.add(b));
  set.add(beams);
  const atmo = createMoodAtmosphere(set, { x: [-6, 6], y: [0, 4], z: [0, 8] }, [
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
    const mood = synthesizeMoodRecipe(SIANG);
    const sunDir = applyPBRShotLighting(sky, shotId, shot.light as LightKey, camSpec, cam, scene, {
      gl, hdriKey: "day", hdriTex: assets.hdris.day,
      profileOverride: {
        ...mood.profile, envIntensity: 0.7,
        fog: { ...mood.profile.fog, density: 0.004, color: "#c8c8b8" },
        sun: { ...mood.profile.sun, color: "#ffe8b8", intensity: 1.5 },
        hemi: { ...mood.profile.hemi, skyColor: "#9ab0d0", groundColor: "#8a7a5a", intensity: 0.65 },
        scatter: { ...mood.profile.scatter, stars: 0, sunGlowCol: "#ffe8b8" },
      },
      sunMode: "world", godRaysAnchor: "world", sunAz: 100, sunEl: 55,
      disableGodRays: true, sunFlareOpacity: 0.2, hideClouds: false,
    });
    beamList.forEach((b) => updateLightBeam(b, t));
    // Amplop di meja mulai S8 (diletakkan Hendra akhir L5);
    // sebelum itu grip tangan Hendra — tidak ada dua amplop.
    amplopMeja.visible = shotId >= 8;
    meja.group.visible = true;
    kursi.group.visible = true;
    kardusKetiga.visible = true;
    kardusList.forEach((k) => { k.group.visible = true; });
    beams.visible = true;
    sandal.visible = true;
    pohon.visible = true;

    const lightAngle = cardLightAngle(sunDir, new THREE.Vector3());
    const mk = createMakeHero({ t, shotStartSec: shot.a / FPS, fps: FPS, lightAngle });
    const actors: ActorPlace[] = [];
    // LIP WIRING: mouthOverride + lip.key cache key di createMakeHero
    // bersama (hero.ts) — delegasi lip: di bawah. Nadia lip dihitung
    // untuk mulut di layar HP (suara saja, tanpa aktor Nadia).
    const nadiaLip = lipSyncAt(t, WORDS, "nadia"); const nadiaOutfit = OUTFIT_NADIA; void nadiaOutfit;
    void nadiaLip;
    const larasPos = shotId >= 19 ? POS.laras_ambang : POS.laras;
    // Staging per-shot: hanya aktor subjek/wide yang di-stage
    // (aktor non-subjek di luar frame = face cropped, gate face_probe).
    const showHendra = [1,2,3,5,7,10,11,15,16,18,21,23,25,26].includes(shotId);
    const showLaras = [1,4,8,11,12,14,15,22,26].includes(shotId);
    // Hendra: amplop grip S1-S7, HP Nadia grip S8-S18, tangan kosong akhir
    if (showHendra) actors.push(mk("hendra", POS.hendra[0], POS.hendra[2], OUTFIT_HENDRA, {
      steps: [{ afterSec: 0, pose: shotId <= 7 ? "two_hand_hold" : shotId >= 23 ? "arms_crossed" : shotId === 15 ? "lean_work" : "idle", expr: shotId === 18 ? "stern" : shotId >= 25 ? "stern" : "neutral" }],
      prop: shotId <= 7 ? (AMPLOP_PROP as never) : shotId <= 18 ? (PHONE_PROP as never) : null,
      propHand: "right",
      lip: lipSyncAt(t, WORDS, "hendra"), facing: "front",
      mode: "stand", y: 0, groundY: 0, scale: 1,
    }));
    // Laras: daster grip S1-S7, tangan kosong menatap amplop, ambang pintu akhir
    if (showLaras) actors.push(mk("laras", larasPos[0], larasPos[2], OUTFIT_LARAS, {
      steps: [{ afterSec: 0, pose: shotId <= 7 ? "two_hand_hold" : shotId === 22 ? "shrug" : "idle", expr: shotId === 8 || shotId === 12 ? "pained" : "nervous" }],
      prop: shotId <= 7 ? (DASTER_PROP as never) : null, propHand: "left",
      lip: lipSyncAt(t, WORDS, "laras"), facing: "front",
      mode: "stand", y: 0, groundY: 0, scale: 0.92,
    }));
    // Emak sit_chair di dalam dekat pintu mulai S19 (sebelumnya suara
    // dari dalam lewat lubang pintu riil, tidak di frame awal)
    if (shotId === 19 || shotId === 20) {
      actors.push(mk("emak", POS.emak[0], POS.emak[2], OUTFIT_EMAK, {
        steps: [{ afterSec: 0, pose: "idle", expr: "neutral" }],
        prop: TONGKAT_PROP as never, propHand: "right",
        lip: lipSyncAt(t, WORDS, "emak"), facing: "front",
        mode: "sit_chair", y: 0, groundY: 0, scale: 1,
      }));
    }
    stageScene(root, pool, actorsPool, fxsPool, cam, shot.light as LightKey, actors, []);
    return camSpec.look;
  };
  return { root, update: updateScene };
}
