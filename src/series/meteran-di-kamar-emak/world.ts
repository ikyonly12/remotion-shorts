// world.ts Ep2 dapur pagi — denah core rumahEmakWorld (dapur
// x[-4.2,-1.8] z[-4.4,-1.6], partisi kamar x=-1.8 lubang pintu riil,
// jendela belakang riil), groundY 0, sit_chair, held custom2d.
// Shake 0, beam cone jendela ke lantai opacity 0,10. Posisi aktor
// persis relations.ts POS (gate qa_relasi PASS).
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
import { POS } from "./relations";
import { SHOTS, WORDS, cameraFor } from "./story";
import {
  METERAN_JAHIT_PROP, METERAN_TANAH_PROP, SENDOK_PROP, boxMesh, clothMat,
  kardusMat, lakbanMat, leafMat, plasterMat, tileMat, weaveMat, woodMat,
} from "./props";

let loadPromise: Promise<{ assets: LoadedAssets }> | null = null;
let loadedPack: { assets: LoadedAssets } | null = null;
export function waitMeteranAssets(): Promise<{ assets: LoadedAssets }> {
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
const OUTFIT_HENDRA = {
  jacket: "#2a3a5a", collar: "#ffffff", pants: "#26221e", boots: "#1f1813",
  skin: "#e8b98d", hair: "#1c191d", hairStyle: "sidepart" as const,
  build: "adult" as const, gender: "male" as const,
};
const OUTFIT_MAKELAR = {
  jacket: "#c8b060", collar: "#ffffff", pants: "#3a3630", boots: "#2a2018",
  skin: "#d8a87e", hair: "#2a2420", hairStyle: "sidepart" as const,
  build: "adult" as const, gender: "male" as const,
};
const OUTFIT_BU_WATI = {
  jacket: "#6a4a7a", collar: "#f2ead8", dress: "#5a3a6a", pants: "#3a2a42", boots: "#2a2018",
  skin: "#e0b088", hair: "#3a2c28", hairStyle: "bob" as const,
  hat: "hijab" as const, hatCol: "#7a5a8a", build: "adult" as const, gender: "female" as const,
};

export function createMeteranWorld(): StoryWorld {
  const root = new THREE.Group();
  root.name = "meteran_di_kamar_emak";
  const pool = new Pool();
  const actorsPool: Actor[] = [];
  const fxsPool: Fx[] = [];
  const assets: LoadedAssets = loadedPack?.assets ?? { hdris: {}, pbr: {}, glbs: {} };

  defineHeroProp("meteran_jahit", { kind: "prop", held2d: true, shape: "flexible tailor measuring tape", colorHex: "#f2e8c8", heightM: 0.05, widthM: 0.3 });
  defineHeroProp("meteran_tanah", { kind: "prop", held2d: true, shape: "yellow tape measure case with extended tape", colorHex: "#d8a028", heightM: 0.12, widthM: 0.14 });
  defineHeroProp("panci_bubur", { kind: "prop", shape: "porridge pot on stove", colorHex: "#8a8f96", heightM: 0.18, widthM: 0.32 });
  defineHeroProp("daster_permak", { kind: "prop", shape: "folded batik daster on sewing table", colorHex: "#a85c7a", heightM: 0.04, widthM: 0.36 });
  defineHeroProp("mesin_jahit", { kind: "prop", shape: "sewing machine on table", colorHex: "#3a3f44", heightM: 0.3, widthM: 0.42 });
  defineHeroProp("kardus_kedua", { kind: "prop", shape: "second cardboard box", colorHex: "#b98d5a", heightM: 0.45, widthM: 0.55 });
  defineHeroProp("kursi_dapur_emak", { kind: "prop", shape: "kitchen chair seat 0.45", colorHex: "#a8825a", heightM: 0.95, widthM: 0.72 });
  defineHeroProp("sandal_mint", { kind: "sandal", shape: "blue Mint rubber flip-flops", colorHex: "#1c5fa8", heightM: 0.03, widthM: 0.24 });

  const sky = createSkyRig(root, { shadowRange: 28, withClouds: true });
  const set = new THREE.Group();
  set.name = "dapur_pagi";
  root.add(set);
  set.add(createHorizonEnvironment({
    key: "meteran_hor", biome: "forest_valley", assets, center: [-2, 0, -2],
    baseY: -0.18, outerRadius: 200, setting: "kampung dapur pagi",
    farField: { theme: "kampung", landmarks: ["kelapa", "beringin"] },
  }));

  // Lantai dapur+kamar+ruang tengah top persis groundY 0
  const lantai = boxMesh(5.2, 0.12, 6.0, tileMat("dapur", "#e8dcc0", "#a8b898"), "lantai_dapur");
  lantai.position.set(-2.0, -0.06, -1.5); set.add(lantai);

  // Dinding belakang slab-cells jendela riil + barat + partisi kamar
  const wallMat = plasterMat("dinding", "#e8dcc4");
  const belakang = createWallWithOpenings({
    id: "dinding_belakang", mat: wallMat, xMin: -4.2, xMax: -1.8, z: -4.4, height: 3,
    openings: [{ id: "jendela_dapur", kind: "jendela", cx: -3.7, w: 1.0, sillY: 1.1, h: 1.0 }],
  });
  set.add(belakang.group);
  // Barat berhenti di muka dalam dinding belakang (z=-4,325): sudut L
  // tanpa overlap volume (PEN_SOLID corner join).
  const barat = boxMesh(0.15, 3, 2.725, plasterMat("barat", "#dfd0b4"), "dinding_barat_dapur");
  barat.position.set(-4.2, 1.5, -2.9625); set.add(barat);
  // Partisi kamar x=-1.8: segmen utara/selatan + lintel, lubang pintu
  // riil z[-3.4,-2.5] h2.05 (persis collider relations.ts)
  const partisiMat = plasterMat("partisi", "#e2d2b2");
  const pUtara = boxMesh(0.15, 3, 0.925, partisiMat, "partisi_kamar_utara");
  pUtara.position.set(-1.8, 1.5, -3.8625); set.add(pUtara);
  const pSelatan = boxMesh(0.15, 3, 0.9, partisiMat, "partisi_kamar_selatan");
  pSelatan.position.set(-1.8, 1.5, -2.05); set.add(pSelatan);
  const lintel = boxMesh(0.15, 0.95, 0.9, partisiMat, "lintel_pintu_kamar");
  lintel.position.set(-1.8, 2.525, -2.95); set.add(lintel);
  // Dinding timur kamar + belakang kamar (Emak terlihat lewat pintu)
  const timurKamar = boxMesh(0.15, 3, 2.8, plasterMat("kamar_timur", "#d8c8a8"), "dinding_kamar_timur");
  timurKamar.position.set(0.2, 1.5, -3.0); set.add(timurKamar);
  const belakangKamar = boxMesh(2.0, 3, 0.15, plasterMat("kamar_belakang", "#d8c8a8"), "dinding_kamar_belakang");
  belakangKamar.position.set(-0.8, 1.5, -4.4); set.add(belakangKamar);
  // Kusen pintu + daun terbuka menempel partisi selatan
  const trim = woodMat("kusen", "#5a7a4a", "#3a5230");
  for (const z of [-3.42, -2.48]) {
    const post = boxMesh(0.2, 2.05, 0.08, trim, "kusen_pintu_kamar");
    post.position.set(-1.8, 1.025, z); set.add(post);
  }
  const leaf = boxMesh(0.04, 1.98, 0.84, woodMat("daun_pintu", "#7a5a3a", "#4a3018"), "daun_pintu_kamar");
  leaf.position.set(-1.68, 0.99, -2.06); set.add(leaf);
  // Kisi jendela dapur
  for (let i = 0; i < 3; i++) {
    const slat = boxMesh(1.0, 0.05, 0.04, woodMat(`kisi${i}`, "#8a6a42", "#5d4126"), "kisi_jendela_dapur");
    slat.position.set(-3.7, 1.3 + i * 0.3, -4.4); slat.rotation.x = 0.5; set.add(slat);
  }

  // Counter + kompor + panci (support persis relations.ts)
  const counter = boxMesh(1.5, 0.85, 0.6, tileMat("counter", "#c8d4c0", "#7a9a7a"), "counter_dapur");
  counter.position.set(-3.3, 0.425, -4.02); set.add(counter);
  const kompor = boxMesh(0.54, 0.06, 0.54, clothMat("kompor", "#3a3f44", "#22262a"), "kompor");
  kompor.position.set(-3.3, 0.88, -4.02); set.add(kompor);
  const panci = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.15, 0.18, 18), clothMat("panci", "#9aa0a8", "#6a7078"));
  panci.name = "panci_bubur"; panci.position.set(-3.3, 0.91 + 0.09, -4.02); panci.castShadow = true; set.add(panci);
  const bubur = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.145, 0.02, 18), clothMat("bubur", "#f2e4c4", "#d8c298"));
  bubur.name = "bubur"; bubur.position.set(-3.3, 0.91 + 0.17, -4.02); set.add(bubur);
  // Prop counter support top0.85: toples, gelas, talenan, termos
  const toples = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.16, 12), clothMat("toples", "#c28642", "#96603c"));
  toples.name = "toples_bumbu"; toples.position.set(-2.75, 0.85 + 0.08, -4.15); toples.castShadow = true; set.add(toples);
  const gelas = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.033, 0.09, 10), clothMat("gelas", "#d8e2e8", "#a8b8c0"));
  gelas.name = "gelas_teh"; gelas.position.set(-2.95, 0.85 + 0.045, -3.9); gelas.castShadow = true; set.add(gelas);
  const talenan = boxMesh(0.3, 0.025, 0.2, woodMat("talenan", "#c8a86a", "#96603c"), "talenan");
  talenan.position.set(-3.85, 0.85 + 0.0125, -3.95); set.add(talenan);

  // Meja kecil Emak + mangkuk support top0.72
  const mejaEmak = createMejaBaku({
    id: "meja_kecil_emak", x: -2.5, z: -2.0, w: 0.85, d: 0.55, topY: 0.72,
    mat: woodMat("meja_emak", "#7a5a3a", "#4a3018"),
  });
  set.add(mejaEmak.group);
  const mangkuk = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.055, 0.07, 14), clothMat("mangkuk", "#e8e0cc", "#b8a888"));
  mangkuk.name = "mangkuk_bubur"; mangkuk.position.set(-2.5, 0.72 + 0.035, -2.205); mangkuk.castShadow = true; set.add(mangkuk);
  const buburMangkuk = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.015, 14), clothMat("bubur2", "#f2e4c4", "#d8c298"));
  buburMangkuk.name = "bubur_mangkuk"; buburMangkuk.position.set(-2.5, 0.72 + 0.07, -2.205); set.add(buburMangkuk);

  // Meja permak + daster + mesin jahit support top0.72
  const mejaPermak = createMejaBaku({
    id: "meja_permak", x: -3.85, z: -2.6, w: 0.55, d: 1.0, topY: 0.72,
    mat: woodMat("meja_permak", "#6a4a2c", "#42301a"),
  });
  set.add(mejaPermak.group);
  const daster = boxMesh(0.36, 0.035, 0.5, weaveMat("daster", "#a85c7a", "#7a3c58"), "daster_permak");
  daster.position.set(-3.85, 0.72 + 0.0175, -2.45); set.add(daster);
  const mesinBase = boxMesh(0.42, 0.06, 0.2, clothMat("mesin", "#3a3f44", "#22262a"), "mesin_jahit");
  mesinBase.position.set(-3.85, 0.72 + 0.03, -2.95); set.add(mesinBase);
  const mesinArm = boxMesh(0.38, 0.1, 0.12, clothMat("mesin2", "#4a5058", "#2c3036"), "mesin_jahit_lengan");
  mesinArm.position.set(-3.85, 0.72 + 0.2, -2.95); set.add(mesinArm);
  const mesinCol = boxMesh(0.08, 0.16, 0.12, clothMat("mesin3", "#4a5058", "#2c3036"), "mesin_jahit_tiang");
  mesinCol.position.set(-4.0, 0.72 + 0.12, -2.95); set.add(mesinCol);

  // Kursi dapur + kursi kamar Emak sit_chair seat0.45
  const kursiDapur = createKursiTeras({
    id: "kursi_dapur_emak", x: POS.emak_kursi_dapur[0], z: POS.emak_kursi_dapur[2], armrests: false,
    matKayu: woodMat("kursi_kayu", "#8a6238", "#5d4126"),
    matAnyaman: weaveMat("kursi_anyaman", "#c8a86a", "#a8824a"),
  });
  set.add(kursiDapur.group);
  const kursiKamar = createKursiTeras({
    id: "kursi_kamar_emak", x: 0, z: 0,
    matKayu: woodMat("kursi_kamar_kayu", "#7a5636", "#523a22"),
    matAnyaman: weaveMat("kursi_kamar_anyaman", "#b8985e", "#96783e"),
  });
  kursiKamar.group.position.set(POS.emak_kursi_kamar[0], 0, POS.emak_kursi_kamar[2]);
  kursiKamar.group.rotation.y = Math.PI / 2;
  set.add(kursiKamar.group);

  const kardus = createKardus({
    id: "kardus_kedua", x: -1.45, z: -1.85,
    matKardus: kardusMat(), matLakban: lakbanMat(),
  });
  set.add(kardus.group);
  // Tongkat bersandar partisi sisi kursi dapur, dasar lantai
  const tongkat = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 1.02, 8), woodMat("tongkat", "#7a5426", "#4a3018"));
  tongkat.name = "tongkat_emak";
  tongkat.position.set(-2.02, 0.48, -2.35);
  tongkat.rotation.z = -0.28; tongkat.castShadow = true; set.add(tongkat);
  // Kasur kamar latar (terlihat lewat pintu, support lantai)
  const kasur = boxMesh(1.6, 0.35, 0.9, weaveMat("kasur", "#8aa888", "#5d7a5d"), "kasur_kamar");
  kasur.position.set(-0.7, 0.175, -3.85); set.add(kasur);
  const bantal = boxMesh(0.5, 0.12, 0.55, clothMat("bantal", "#f2ead8", "#d8c8a8"), "bantal_kamar");
  bantal.position.set(-1.25, 0.35 + 0.06, -3.85); set.add(bantal);
  // Dressing dapur: rak bumbu dinding barat, pot, sapu, sandal Mint
  const rak = boxMesh(0.08, 0.04, 1.1, woodMat("rak", "#7a5a3a", "#4a3018"), "rak_bumbu");
  rak.position.set(-4.08, 1.55, -3.2); set.add(rak);
  for (let i = 0; i < 4; i++) {
    const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.13, 10), clothMat(`jar${i}`, ["#c28642", "#a85c40", "#7a9a5a", "#d8b078"][i], "#6a4a28"));
    jar.name = `toples_rak_${i}`; jar.position.set(-4.08, 1.55 + 0.085, -3.6 + i * 0.27); jar.castShadow = true; set.add(jar);
  }
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.11, 0.28, 10), clothMat("pot", "#a85c40", "#7a3c28"));
  pot.name = "pot_dapur"; pot.position.set(-3.95, 0.14, -1.85); pot.castShadow = true; set.add(pot);
  const daun = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), leafMat("daun_pot"));
  daun.name = "daun_pot"; daun.position.set(-3.95, 0.5, -1.85); daun.castShadow = true; set.add(daun);
  const sandal = new THREE.Group(); sandal.name = "sandal_mint";
  for (let i = 0; i < 2; i++) {
    const fb = placeCC0Model(assets.glbs.flipflops, { targetHeight: 0.033 });
    fb.position.set(-2.35 + i * 0.18, 0, -1.55);
    sandal.add(fb);
  }
  set.add(sandal);

  // Beam cone terbuka jendela dapur riil -> lantai, opacity 0,10
  const beams = new THREE.Group(); beams.name = "light_beams";
  const beamList = [
    createLightBeam({ from: [-3.9, 1.95, -4.35], to: [-3.25, 0, -2.7], opacity: 0.1, name: "beam_jendela_1" }),
    createLightBeam({ from: [-3.5, 1.95, -4.35], to: [-2.75, 0, -2.55], opacity: 0.09, name: "beam_jendela_2" }),
  ];
  beamList.forEach((b) => beams.add(b));
  set.add(beams);
  createMoodAtmosphere(set, { x: [-4.2, 0.2], y: [0, 3], z: [-4.4, -1.4] }, [
    { kind: "sunlit_dust", count: 36, color: "#ffd9a8", opacity: 0.32, size: 0.045, speed: 0.14, minY: 0.4, maxY: 2.2 },
  ], { minCamDist: 1.8 });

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
        fog: { ...mood.profile.fog, density: 0.003, color: "#e8dcc0" },
        sun: { ...mood.profile.sun, color: "#ffe0b0", intensity: 1.55 },
        hemi: { ...mood.profile.hemi, skyColor: "#b8c8dc", groundColor: "#8a7a5a", intensity: 0.65 },
        scatter: { ...mood.profile.scatter, stars: 0, sunGlowCol: "#ffe0b0" },
      },
      sunMode: "world", godRaysAnchor: "world", sunAz: 200, sunEl: 42,
      disableGodRays: true, sunFlareOpacity: 0.18, hideClouds: false,
    });
    beamList.forEach((b) => updateLightBeam(b, t));
    beams.visible = true;
    sandal.visible = true;
    kardus.group.visible = true;
    // Declared "always" set pieces: runtime enforcement for qa_prop_gated.
    counter.visible = true;
    kompor.visible = true;
    panci.visible = true;
    mejaEmak.group.visible = true;
    mejaPermak.group.visible = true;
    daster.visible = true;
    mesinBase.visible = true;
    kursiDapur.group.visible = true;
    tongkat.visible = true;
    kasur.visible = true;
    rak.visible = true;
    pot.visible = true;

    const pintu = shotId >= 14;
    // Staging per-shot (pola Ep3): hanya aktor subjek/ensemble shot ini.
    // Interior dapur sempit: stage semua aktor tiap shot = wajah
    // non-subjek cropped/blocked di tepi frame (face_probe 189 viol).
    const SHOW: Record<number, string[]> = {
      1: ["hendra", "makelar"], 2: ["hendra"], 3: ["makelar"],
      4: ["laras"], 5: [], 6: ["emak"], 7: ["laras"], 8: ["makelar"],
      9: ["hendra"], 10: [], 11: ["laras"], 12: ["laras"], 13: ["bu_wati"],
      14: ["laras", "hendra"], 15: ["hendra"], 16: ["laras"],
      17: ["makelar"], 18: ["laras"], 19: ["hendra"], 20: ["emak"],
      21: ["emak"], 22: ["makelar"], 23: ["hendra"], 24: ["emak"],
      25: ["laras"], 26: [],
    };
    const show = (id: string) => (SHOW[shotId] ?? []).includes(id);
    const lightAngle = cardLightAngle(sunDir, new THREE.Vector3());
    const mk = createMakeHero({ t, shotStartSec: shot.a / FPS, fps: FPS, lightAngle });
    const actors: ActorPlace[] = [];
    const emakPos = pintu ? POS.emak_kursi_kamar : POS.emak_kursi_dapur;
    if (show("emak")) actors.push(mk("emak", emakPos[0], emakPos[2], OUTFIT_EMAK, {
      steps: [{ afterSec: 0, pose: "idle", expr: shotId === 6 ? "grin" : shotId >= 20 ? "smile" : "neutral" }],
      prop: pintu ? (METERAN_JAHIT_PROP as never) : (SENDOK_PROP as never), propHand: "right",
      lip: lipSyncAt(t, WORDS, "emak"), facing: "front",
      mode: "sit_chair", y: 0, groundY: 0, scale: 1,
    }));
    const larasPos = pintu ? POS.laras_pintu : POS.laras_kompor;
    if (show("laras")) actors.push(mk("laras", larasPos[0], larasPos[2], OUTFIT_LARAS, {
      steps: [{ afterSec: 0, pose: pintu ? "akimbo" : "idle", expr: shotId === 16 ? "stern" : shotId === 18 ? "pained" : "nervous" }],
      prop: pintu ? null : (SENDOK_PROP as never), propHand: "right",
      lip: lipSyncAt(t, WORDS, "laras"), facing: "front",
      mode: "stand", y: 0, groundY: 0, scale: 0.92,
    }));
    const makelarPos = pintu ? POS.makelar_pintu : POS.makelar_ukur;
    if (show("makelar")) actors.push(mk("makelar", makelarPos[0], makelarPos[2], OUTFIT_MAKELAR, {
      steps: [{ afterSec: 0, pose: pintu ? "two_hand_hold" : "lean_work", expr: shotId === 22 ? "shock" : "neutral" }],
      prop: METERAN_TANAH_PROP as never, propHand: "both",
      lip: lipSyncAt(t, WORDS, "makelar"), facing: "front",
      mode: "stand", y: 0, groundY: 0, scale: 1,
    }));
    const hendraPos = pintu ? POS.hendra_pintu : POS.hendra_ambang;
    if (show("hendra")) actors.push(mk("hendra", hendraPos[0], hendraPos[2], OUTFIT_HENDRA, {
      steps: [{ afterSec: 0, pose: shotId <= 2 ? "point" : shotId >= 23 ? "arms_crossed" : "akimbo", expr: "stern" }],
      prop: null, propHand: "right",
      lip: lipSyncAt(t, WORDS, "hendra"), facing: "front",
      mode: "stand", y: 0, groundY: 0, scale: 1,
    }));
    if (show("bu_wati")) {
      actors.push(mk("bu_wati", POS.bu_wati_pintu[0], POS.bu_wati_pintu[2], OUTFIT_BU_WATI, {
        steps: [{ afterSec: 0, pose: shotId === 13 ? "gossip_whisper" : "idle", expr: "neutral" }],
        prop: null, propHand: "right",
        lip: lipSyncAt(t, WORDS, "bu_wati"), facing: "front",
        mode: "stand", y: 0, groundY: 0, scale: 0.95,
      }));
    }
    stageScene(root, pool, actorsPool, fxsPool, cam, shot.light as LightKey, actors, []);
    return camSpec.look;
  };
  return { root, update: updateScene };
}
