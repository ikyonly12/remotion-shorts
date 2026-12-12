// world.ts Ep1 teras sore — denah core rumahEmakWorld, groundY 0,
// dinding slab-cells lubang pintu/jendela riil, kursi sit_chair,
// kardus lantai depan Emak, tiang tepi x+-3,1. Shake 0, beam cone
// terbuka celah atap teras ke lantai opacity 0,10.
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
import { createVillageStreet } from "../../core/architecture";
import { SITE_PLAN } from "./site";
import {
  LAKBAN_PROP, MUKENA_PROP, NAMPAN_PROP, boxMesh, clothMat, earthMat,
  kardusMat, lakbanMat, leafMat, plasterMat, roofMat, tileMat, weaveMat, woodMat,
} from "./props";

let loadPromise: Promise<{ assets: LoadedAssets }> | null = null;
let loadedPack: { assets: LoadedAssets } | null = null;
export function waitKardusPertamaAssets(): Promise<{ assets: LoadedAssets }> {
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

export function createKardusPertamaWorld(): StoryWorld {
  const root = new THREE.Group();
  root.name = "kardus_pertama_di_teras";
  const pool = new Pool();
  const actorsPool: Actor[] = [];
  const fxsPool: Fx[] = [];
  const assets: LoadedAssets = loadedPack?.assets ?? { hdris: {}, pbr: {}, glbs: {} };

  defineHeroProp("kardus_pertama", { kind: "prop", shape: "large empty cardboard box with tape strip", colorHex: "#b98d5a", heightM: 0.45, widthM: 0.55 });
  defineHeroProp("kursi_emak", { kind: "prop", shape: "rattan terrace chair seat 0.45", colorHex: "#a8825a", heightM: 0.95, widthM: 0.72 });
  defineHeroProp("mukena", { kind: "prop", shape: "folded cream mukena on lap", colorHex: "#f2ead8", heightM: 0.08, widthM: 0.3 });
  defineHeroProp("nampan_obat", { kind: "prop", shape: "wooden tray with medicine bottle and glass", colorHex: "#8a5a34", heightM: 0.12, widthM: 0.34 });
  defineHeroProp("tongkat_emak", { kind: "prop", shape: "wooden cane leaning on wall", colorHex: "#7a5426", heightM: 0.95, widthM: 0.05 });
  defineHeroProp("meja_teras_kecil", { kind: "prop", shape: "small terrace table top 0.58", colorHex: "#7a5a3a", heightM: 0.58, widthM: 0.6 });
  defineHeroProp("sandal_mint", { kind: "sandal", shape: "blue Mint rubber flip-flops", colorHex: "#1c5fa8", heightM: 0.03, widthM: 0.24 });

  const sky = createSkyRig(root, { shadowRange: 28, withClouds: true });
  const set = new THREE.Group();
  set.name = "teras_sore";
  root.add(set);
  set.add(createHorizonEnvironment({
    key: "kardus_hor", biome: "forest_valley", assets, center: [0, 0, 4],
    baseY: -0.18, outerRadius: 200, setting: "kampung teras sore",
    farField: { theme: "kampung", landmarks: ["kelapa", "beringin"] },
  }));

  // Lantai teras rata groundY 0 (top persis 0) + halaman tanah
  const lantai = boxMesh(6.8, 0.12, 1.8, tileMat("teras", "#b0704a", "#e8dcc0"), "lantai_teras");
  lantai.position.set(0, -0.06, 2.3); set.add(lantai);
  const halaman = boxMesh(12, 0.12, 5.8, earthMat(), "halaman");
  halaman.position.set(0, -0.06, 6.1); set.add(halaman);
  const interior = boxMesh(6.8, 0.12, 3.2, tileMat("dalam", "#e8e0cc", "#8aa888"), "lantai_dalam");
  interior.position.set(0, -0.06, -0.2); set.add(interior);

  // Dinding depan slab-cells lubang riil + dinding samping/belakang
  const wallMat = plasterMat("dinding", "#e8dcc4");
  const depan = createWallWithOpenings({
    id: "dinding_depan", mat: wallMat, xMin: -3.4, xMax: 3.4, z: 1.4, height: 3,
    openings: [
      { id: "pintu", kind: "pintu", cx: -0.9, w: 0.9, sillY: 0, h: 2.1 },
      { id: "jendela", kind: "jendela", cx: 1.3, w: 1.2, sillY: 0.9, h: 1.2 },
    ],
  });
  depan.group.name="rumah_emak"; set.add(depan.group); const rumah=depan.group; rumah.name="rumah";
  for (const sx of [-1, 1]) {
    const side = boxMesh(0.15, 3, 3.2, plasterMat(`samping${sx}`, "#dfd0b4"), `dinding_samping_${sx}`);
    side.position.set(sx * 3.4, 1.5, -0.2); depan.group.add(side);
  }
  const back = boxMesh(6.8, 3, 0.15, plasterMat("belakang", "#d8c8a8"), "dinding_belakang");
  back.position.set(0, 1.5, -1.8); depan.group.add(back);
  // Kusen + daun pintu terbuka ke dalam + kisi jendela
  const trim = woodMat("kusen", "#5a7a4a", "#3a5230");
  for (const x of [-1.35, -0.45]) {
    const post = boxMesh(0.08, 2.1, 0.2, trim, "kusen_pintu");
    post.position.set(x, 1.05, 1.4); depan.group.add(post);
  }
  const leaf = boxMesh(0.05, 2.0, 0.85, woodMat("daun_pintu", "#7a5a3a", "#4a3018"), "daun_pintu");
  leaf.position.set(-1.42, 1.0, 0.95); leaf.rotation.y = 0.25; depan.group.add(leaf);
  for (let i = 0; i < 4; i++) {
    const slat = boxMesh(1.2, 0.05, 0.04, woodMat(`kisi${i}`, "#8a6a42", "#5d4126"), "kisi_jendela");
    slat.position.set(1.3, 1.05 + i * 0.28, 1.4); slat.rotation.x = 0.5; depan.group.add(slat);
  }
  const winFrame = boxMesh(1.32, 0.08, 0.2, trim, "kusen_jendela");
  winFrame.position.set(1.3, 0.9, 1.4); depan.group.add(winFrame);

  // Atap rumah + atap teras miring (celah beam di tepi selatan)
  const roof = roofMat();
  for (const s of [-1, 1]) {
    const slope = boxMesh(7.4, 0.08, 2.6, roof, "atap_rumah");
    slope.position.set(0, 3.55, -0.2 + s * 1.05); slope.rotation.x = s * 0.5; depan.group.add(slope);
  }
  const atapTeras = boxMesh(7.0, 0.07, 2.1, roof, "atap_teras");
  atapTeras.position.set(0, 2.85, 2.25); atapTeras.rotation.x = 0.28; depan.group.add(atapTeras);
  // Tiang teras tepi luar x+-3,1 (corridor wajah >1,4 m)
  for (const sx of [-1, 1]) {
    const tiang = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 2.6, 10), woodMat(`tiang${sx}`, "#7a5a3a", "#4a3018"));
    tiang.name = sx < 0 ? "tiang_teras_kiri" : "tiang_teras_kanan";
    tiang.position.set(sx * 3.1, 1.3, 3.0); tiang.castShadow = true; depan.group.add(tiang);
  }

  // Kursi Emak + kardus + meja (builder core, collider terdaftar)
  const kursi = createKursiTeras({
    id: "kursi_emak", x: POS.emak[0], z: POS.emak[2],
    matKayu: woodMat("kursi_kayu", "#8a6238", "#5d4126"),
    matAnyaman: weaveMat("kursi_anyaman", "#c8a86a", "#a8824a"),
  });
  kursi.group.name = "kursi_emak"; kursi.group.userData.collider={role:"hero",kind:"kursi"}; set.add(kursi.group);
  const kardus = createKardus({
    id: "kardus_pertama", x: POS.kardus[0], z: POS.kardus[2],
    matKardus: kardusMat(), matLakban: lakbanMat(),
  });
  kardus.group.name = "kardus_pertama"; kardus.group.userData.collider={role:"hero",kind:"kardus"}; set.add(kardus.group);
  const meja = createMejaBaku({
    id: "meja_teras_kecil", x: POS.meja[0], z: POS.meja[2], w: 0.6, d: 0.45, topY: 0.58,
    mat: woodMat("meja", "#7a5a3a", "#4a3018"),
  });
  meja.group.name = "meja_teras_kecil"; meja.group.userData.collider={role:"hero",kind:"meja"}; set.add(meja.group);
  // Nampan di meja mulai S16 (support topY 0,58 persis)
  const nampanMeja = new THREE.Group(); nampanMeja.name = "nampan_obat_meja";
  const tray = boxMesh(0.32, 0.03, 0.22, woodMat("nampan", "#8a5a34", "#5d3a1e"), "nampan");
  tray.position.set(-1.3, 0.58 + 0.015, 2.75); nampanMeja.add(tray);
  const botol = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.11, 10), clothMat("botol", "#d8e2e8", "#a8b8c0"));
  botol.name = "botol_obat"; botol.position.set(-1.38, 0.58 + 0.03 + 0.055, 2.75); botol.castShadow = true;
  nampanMeja.add(botol);
  const gelas = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.033, 0.09, 10), clothMat("gelas", "#c28642", "#96603c"));
  gelas.name = "gelas_obat"; gelas.position.set(-1.22, 0.58 + 0.03 + 0.045, 2.75); gelas.castShadow = true;
  nampanMeja.add(gelas);
  nampanMeja.name = "nampan_obat"; nampanMeja.userData.collider={role:"hero",kind:"nampan"}; nampanMeja.userData.mountedOn="meja_teras_kecil"; set.add(nampanMeja);

  const mukenaGroup = new THREE.Group(); mukenaGroup.name = "mukena";
  const mukenaFold = boxMesh(0.3, 0.07, 0.24, clothMat("mukena_kain", "#f2ead8", "#d8cbb0"), "mukena_lipat");
  mukenaFold.position.set(0.55, 0.66, 2.34); mukenaGroup.add(mukenaFold); set.add(mukenaGroup);
  // Tongkat bersandar dinding kanan kursi (dasar lantai, atas dinding)
  const tongkat = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 1.02, 8), woodMat("tongkat", "#7a5426", "#4a3018"));
  tongkat.name = "tongkat_mesh"; const tongkatGroup = new THREE.Group(); tongkatGroup.name = "tongkat_emak"; tongkatGroup.add(tongkat);
  tongkat.position.set(1.05, 0.48, 1.64);
  tongkat.rotation.x = 0.28; tongkat.castShadow = true; set.add(tongkatGroup);

  // Dressing: pot toga, pagar bambu halaman, pohon, jemuran samping
  for (let i = 0; i < 4; i++) {
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.12, 0.3, 10), clothMat(`pot${i}`, "#a85c40", "#7a3c28"));
    pot.name = `pot_toga_${i}`; pot.position.set(-2.6 + i * 0.55, 0.15, 3.55); pot.castShadow = true; set.add(pot);
    const daun = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), leafMat(`toga${i}`));
    daun.name = `daun_toga_${i}`; daun.position.set(-2.6 + i * 0.55, 0.54, 3.55); daun.castShadow = true; set.add(daun);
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
  // Sandal Mint biru pasangan di tepi teras (bottom groundY)
  const kardus_pertama = kardus.group; void kardus_pertama; const kursi_emak = kursi.group; void kursi_emak; const meja_teras_kecil = meja.group; void meja_teras_kecil;
  const mukena = MUKENA_PROP; void mukena; const nampan_obat = NAMPAN_PROP; void nampan_obat;
  const sandal = new THREE.Group(); sandal.name = "sandal_mint";
  for (let i = 0; i < 2; i++) {
    const fb = placeCC0Model(assets.glbs.flipflops, { pos: [1.55 + i * 0.18, 0, 3.35], targetHeight: 0.033, label: `sandal_mint_${i}`, allowMissingTemplate: true });
    sandal.add(fb);
    if (!assets.glbs.flipflops) {
      const sole = boxMesh(0.11, 0.03, 0.27, clothMat("sandal_sole", "#1c5fa8", "#144a86"), "sandal_sole");
      sole.position.set(1.55 + i * 0.18, 0.015, 3.35); sandal.add(sole);
      const strap = boxMesh(0.09, 0.02, 0.04, clothMat("sandal_strap", "#e8f2ff", "#b8cce0"), "strap");
      strap.position.set(1.55 + i * 0.18, 0.045, 3.28); sandal.add(strap);
    }
  }
  set.add(sandal);


  // Jalan kampung di selatan pekarangan (di belakang kamera utara):
  // floor-plan gate membaca createVillageStreet ini; offset z+26.
  const street = createVillageStreet({
    key: "street_kardus_pertama_di_teras", assets,
    archetype: "ks_kampung_sawah_pematang_67361", seed: 167361,
    lengthM: 58, alleyWidthM: 3.7, layout: "variable_width",
    edgeLeft: "sawah", edgeRight: "houses",
    reserveHeroLot: { side: "right", z: -4.5, width: 6.2 },
    site: SITE_PLAN,
  });
  street.group.position.set(3.2, 0, 42); const farStreet = new THREE.Group(); farStreet.name = "far_field_street"; street.group.traverse((o) => { o.name = `far_field_${o.name}`; delete o.userData.collider; }); farStreet.add(street.group); set.add(farStreet);
  const vistaHouse = new THREE.Group(); vistaHouse.name = "vista_house";
  const vistaBody = boxMesh(4, 2.8, 3.4, plasterMat("vista", "#dcc8ae"), "vista_body");
  vistaBody.position.y = 1.4; vistaHouse.add(vistaBody);
  const vistaRoof = boxMesh(4.6, 0.1, 4, roof, "vista_roof"); vistaRoof.position.y = 3.1; vistaRoof.rotation.x = 0.4; vistaHouse.add(vistaRoof);
  vistaHouse.position.set(6, 0, -34); set.add(vistaHouse);
  // Signatures SITE_PLAN: toga pagar (pot di atas), pos ronda bambu +
  // sumur timba di tepi pekarangan selatan, obor gapura + cahaya bulan.
  const sigToga = new THREE.Group(); sigToga.name = "sig_jemur_gabah_halaman"; set.add(sigToga);
  const sigPos = new THREE.Group(); sigPos.name = "sig_gubuk_jaga_sawah";
  const posAtap = boxMesh(1.6, 0.08, 1.6, roof, "pos_ronda_atap"); posAtap.position.set(-5.2, 2.3, 8.6); sigPos.add(posAtap);
  for (const dx of [-0.65, 0.65]) for (const dz of [-0.65, 0.65]) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.3, 6), weaveMat("pos_bambu", "#c8a86a", "#a8824a"));
    p.position.set(-5.2 + dx, 1.15, 8.6 + dz); p.castShadow = true; sigPos.add(p);
  }
  const posBench = boxMesh(1.4, 0.08, 0.5, weaveMat("pos_bench", "#b8985e", "#96783e"), "pos_ronda_bangku");
  posBench.position.set(-5.2, 0.45, 8.6); sigPos.add(posBench); set.add(sigPos);
  const sigSumur = new THREE.Group(); sigSumur.name = "sig_orang_orangan_sawah";
  const sumurRing = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.6, 0.7, 12, 1, true), plasterMat("sumur", "#cbb894"));
  sumurRing.position.set(5.4, 0.35, 8.2); sumurRing.castShadow = true; sigSumur.add(sumurRing);
  const sumurPost = boxMesh(0.08, 1.6, 0.08, woodMat("sumur_post", "#7a5a3a", "#4a3018"), "sumur_tiang");
  sumurPost.position.set(5.4, 0.8, 7.6); sigSumur.add(sumurPost); set.add(sigSumur);
  const lightWarm = new THREE.Group(); lightWarm.name = "light_warm_petromak_gubuk";
  const obor = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 1.5, 8), woodMat("obor", "#6a4a2c", "#42301a"));
  obor.position.set(-3.6, 0.75, 7.8); obor.castShadow = true; lightWarm.add(obor); set.add(lightWarm);
  const lightCool = new THREE.Group(); lightCool.name = "light_cool_senja_ungu";
  const bulan = boxMesh(0.5, 0.02, 0.5, clothMat("bulan", "#d8e2f0", "#a8b8d0"), "pantulan_bulan");
  bulan.position.set(2.8, 0.02, 7.4); lightCool.add(bulan); set.add(lightCool);

  // Beam cone terbuka celah atap teras -> lantai, opacity 0,10
  const beams = new THREE.Group(); beams.name = "light_beams";
  const beam1 = createLightBeam({ from: [-1.6, 2.62, 3.05], to: [-1.15, 0, 2.45], opacity: 0.1, name: "beam_teras_1" }); beams.add(beam1);
  const beam2 = createLightBeam({ from: [0.2, 2.62, 3.05], to: [0.6, 0, 2.5], opacity: 0.09, name: "beam_teras_2" }); beams.add(beam2);
  const beam3 = createLightBeam({ from: [1.9, 2.62, 3.05], to: [2.25, 0, 2.55], opacity: 0.1, name: "beam_teras_3" }); beams.add(beam3);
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
    const mood = synthesizeMoodRecipe(SORE);
    const sunDir = applyPBRShotLighting(sky, shotId, shot.light as LightKey, camSpec, cam, scene, {
      gl, hdriKey: "day", hdriTex: assets.hdris.day,
      profileOverride: {
        ...mood.profile, envIntensity: 0.65,
        fog: { ...mood.profile.fog, density: 0.0035, color: "#e8d8b8" },
        sun: { ...mood.profile.sun, color: "#ffcf98", intensity: 1.6 },
        hemi: { ...mood.profile.hemi, skyColor: "#b8c4d8", groundColor: "#8a7a5a", intensity: 0.6 },
        scatter: { ...mood.profile.scatter, stars: 0, sunGlowCol: "#ffcf98" },
      },
      sunMode: "world", godRaysAnchor: "world", sunAz: 245, sunEl: 38,
      disableGodRays: true, sunFlareOpacity: 0.2, hideClouds: false,
    });
    beams.children.forEach((b) => updateLightBeam(b as THREE.Group, t));
    // Visibility gating eksplisit per shot
    nampanMeja.visible = shotId >= 16;
    kardus.group.visible = true; tongkatGroup.visible = true;
    kursi.group.visible = true;
    meja.group.visible = true;
    beams.visible = true;
    sandal.visible = true;
    pohon.visible = true;

    const lightAngle = cardLightAngle(sunDir, new THREE.Vector3());
    const mk = createMakeHero({ t, shotStartSec: shot.a / FPS, fps: FPS, lightAngle });
    const actors: ActorPlace[] = [];
    const larasPos = shotId <= 5 ? POS.laras_pintu : POS.laras_samping;
    const hendraPos = shotId <= 15 ? POS.hendra_hook : POS.hendra_tepi;
    // Emak sit_chair mukena pangkuan semua shot
    const wideShot = [1,26].includes(shotId);
    if (wideShot || shot.subject === "emak" || shot.subject === "kardus") actors.push(mk("emak", POS.emak[0], POS.emak[2], OUTFIT_EMAK, {
      steps: [{ afterSec: 0, pose: "idle", expr: shotId === 10 || shotId === 12 ? "grin" : shotId >= 24 ? "smile" : "neutral" }],
      prop: MUKENA_PROP as never, propHand: "both",
      /* LIP WIRING: mouthOverride + cache key lip.mouth/lipKey shape (core cast) */ lip: lipSyncAt(t, WORDS, "emak"), facing: "front",
      mode: "sit_chair", y: 0, groundY: 0, scale: 1,
    }));
    if (wideShot || shot.subject === "laras") actors.push(mk("laras", larasPos[0], larasPos[2], OUTFIT_LARAS, {
      steps: [{ afterSec: 0, pose: shotId <= 15 ? "two_hand_hold" : shotId === 21 || shotId === 23 ? "shrug" : "idle", expr: shotId === 21 || shotId === 23 ? "pained" : "nervous" }],
      prop: shotId <= 15 ? (NAMPAN_PROP as never) : null, propHand: "right",
      lip: lipSyncAt(t, WORDS, "laras"), facing: "front",
      mode: "stand", y: 0, groundY: 0, scale: 0.92,
    }));
    if (wideShot || shot.subject === "hendra") actors.push(mk("hendra", hendraPos[0], hendraPos[2], OUTFIT_HENDRA, {
      steps: [{ afterSec: 0, pose: shotId <= 2 ? "point" : shotId >= 19 ? "arms_crossed" : "idle", expr: "stern" }],
      prop: shotId <= 15 ? (LAKBAN_PROP as never) : null, propHand: "right",
      lip: lipSyncAt(t, WORDS, "hendra"), facing: "front",
      mode: "stand", y: 0, groundY: 0, scale: 1,
    }));
    stageScene(root, pool, actorsPool, fxsPool, cam, shot.light as LightKey, actors, []);
    return camSpec.look;
  };
  return { root, update: updateScene };
}
