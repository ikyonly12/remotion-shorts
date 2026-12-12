// world.ts Ep8 balai warga pagi muka terbuka + depan rumah Emak
// (offset x30, dissolve). Crowd arc sit_chair seat 0,45 kaki
// lantai jarak >=1,05, tikar tergulung tidak diduduki, buku grip
// Bu Wati -> support meja 0,72, rantang support meja -> grip
// Bibi/Laras, kardus kedelapan stack tepi, tiang luar corridor.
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
  BUKU_PROP, RANTANG_PROP, SURAT_PROP, TAS_PROP, boxMesh, bukuPageMat,
  clothMat, earthMat, kardusMat, lakbanMat, leafMat, plasterMat,
  roofMat, tileMat, weaveMat, woodMat,
} from "./props";

let loadPromise: Promise<{ assets: LoadedAssets }> | null = null;
let loadedPack: { assets: LoadedAssets } | null = null;
export function waitVotingDiBalaiWargaAssets(): Promise<{ assets: LoadedAssets }> {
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
const OUTFIT_LARAS = {
  jacket: "#2e7a7a", collar: "#ede3ce", dress: "#3a8a8a", pants: "#2b3a3a", boots: "#2a2018",
  skin: "#e8b98d", hair: "#241d1a", hairStyle: "bob" as const,
  hat: "hijab" as const, hatCol: "#2e6a6a", build: "adult" as const, gender: "female" as const,
};
const OUTFIT_EMAK = {
  jacket: "#8a6a7a", collar: "#f2ead8", dress: "#7a5a6a", pants: "#4a3a42", boots: "#382b24",
  skin: "#d8a87e", hair: "#c8c0b8", hairStyle: "bob" as const,
  hat: "hijab" as const, hatCol: "#f2ead8", build: "adult" as const, gender: "female" as const,
};
const OUTFIT_HENDRA = {
  jacket: "#2a3a5a", collar: "#ffffff", pants: "#26221e", boots: "#1f1813",
  skin: "#e8b98d", hair: "#1c191d", hairStyle: "sidepart" as const,
  build: "adult" as const, gender: "male" as const,
};
const OUTFIT_BIBI = {
  jacket: "#7a4a6a", collar: "#f2ead8", dress: "#8a5a7a", pants: "#3a2b3a", boots: "#2a2018",
  skin: "#e0aa80", hair: "#3a2c22", hairStyle: "bob" as const,
  hat: "hijab" as const, hatCol: "#d8c8e8", build: "adult" as const, gender: "female" as const,
};
const OUTFIT_BIBI2 = {
  jacket: "#6a5a2e", collar: "#f2ead8", dress: "#7a6a3a", pants: "#342e22", boots: "#2a2018",
  skin: "#d8a87e", hair: "#2c2620", hairStyle: "bob" as const,
  hat: "hijab" as const, hatCol: "#e8dcc0", build: "adult" as const, gender: "female" as const,
};
const OUTFIT_BU_WATI = {
  jacket: "#2e6a4a", collar: "#f2ead8", dress: "#3a7a54", pants: "#2b3a2e", boots: "#2a2018",
  skin: "#e0aa80", hair: "#3a2c22", hairStyle: "bob" as const,
  hat: "hijab" as const, hatCol: "#e8e2cc", build: "adult" as const, gender: "female" as const,
};
const OUTFIT_PAK_RT = {
  jacket: "#6a5a3a", collar: "#f2ead8", pants: "#3a3428", boots: "#2a2018",
  skin: "#d8a87e", hair: "#2c2620", hairStyle: "sidepart" as const,
  hat: "peci" as const, hatCol: "#22262c", build: "adult" as const, gender: "male" as const,
};
const OUTFIT_NADIA = {
  jacket: "#c86a8a", collar: "#ffffff", dress: "#d87a9a", pants: "#3a3a4a", boots: "#2a2018",
  skin: "#e8b98d", hair: "#241d1a", hairStyle: "bob" as const,
  hat: "hijab" as const, hatCol: "#f2d8e2", build: "adult" as const, gender: "female" as const,
};

// Binding speaker->Outfit eksplisit (qa_cast_gender): satu voice =
// satu speaker tanpa dup. Emak/Nadia cast season: Emak tidak
// hadir balai (kursi teras kosong), Nadia visual arc tanpa voice.
const CAST_OUTFITS = {
  "laras": OUTFIT_LARAS, "emak": OUTFIT_EMAK, "hendra": OUTFIT_HENDRA,
  "bibi": OUTFIT_BIBI, "bu_wati": OUTFIT_BU_WATI, "pak_rt": OUTFIT_PAK_RT,
  "nadia": OUTFIT_NADIA,
};
void CAST_OUTFITS;

const RUMAH_X = 30;

export function createVotingDiBalaiWargaWorld(): StoryWorld {
  const root = new THREE.Group();
  root.name = "voting_di_balai_warga";
  const pool = new Pool();
  const actorsPool: Actor[] = [];
  const fxsPool: Fx[] = [];
  const assets: LoadedAssets = loadedPack?.assets ?? { hdris: {}, pbr: {}, glbs: {} };

  defineHeroProp("buku_posyandu", { kind: "prop", shape: "posyandu record book six years grip Bu Wati then on balai table", colorHex: "#2e6a4a", heightM: 0.24, widthM: 0.32 });
  defineHeroProp("rantang", { kind: "prop", shape: "enamel stacked food carrier on balai table then grip Bibi", colorHex: "#2e6a4a", heightM: 0.18, widthM: 0.36 });
  defineHeroProp("meja_balai_voting", { kind: "prop", shape: "balai table top 0.72 buku rantang support", colorHex: "#7a5a3a", heightM: 0.72, widthM: 1.0 });
  defineHeroProp("kardus_kedelapan", { kind: "prop", shape: "eight cardboard boxes stacked at east edge balai and house", colorHex: "#b98d5a", heightM: 1.35, widthM: 0.55 });
  defineHeroProp("tikar_gulung", { kind: "prop", shape: "rolled mat at west edge not sat on", colorHex: "#c8a86a", heightM: 0.18, widthM: 0.3 });
  defineHeroProp("kursi_teras_emak", { kind: "prop", shape: "empty terrace chair seat 0.45 Emak absent", colorHex: "#a8825a", heightM: 0.95, widthM: 0.72 });
  defineHeroProp("sandal_mint", { kind: "sandal", shape: "blue Mint rubber flip-flops", colorHex: "#1c5fa8", heightM: 0.03, widthM: 0.24 });

  const sky = createSkyRig(root, { shadowRange: 28, withClouds: true });

  const kardusGroup = (cx: number, name: string) => {
    const g = new THREE.Group(); g.name = name;
    const cols = [1.7, 2.3, 2.9];
    let n = 0;
    for (let level = 0; level < 3; level++) for (const z of cols) {
      if (n >= 8) break;
      n++;
      g.add(createKardus({
        id: `kardus_${n}`, x: cx, z, stackLevel: level,
        matKardus: kardusMat(), matLakban: lakbanMat(),
      }).group);
    }
    return g;
  };
  const kursiAt = (id: string, x: number, z: number) => {
    const k = createKursiTeras({
      id, x, z,
      matKayu: woodMat(`${id}_kayu`, "#8a6238", "#5d4126"),
      matAnyaman: weaveMat(`${id}_anyaman`, "#c8a86a", "#a8824a"),
    });
    k.group.name = id;
    return k.group;
  };

  // ===== BALAI WARGA PAGI muka terbuka =====
  const balai = new THREE.Group(); balai.name = "balai_pagi"; root.add(balai);
  balai.add(createHorizonEnvironment({
    key: "votingbalai_hor", biome: "forest_valley", assets, center: [0, 0, 2],
    baseY: -0.18, outerRadius: 200, setting: "kampung balai warga pagi",
    farField: { theme: "kampung", landmarks: ["kelapa", "beringin"] },
  }));
  const lantai = boxMesh(7.2, 0.12, 3.4, tileMat("balai", "#e8e0cc", "#a8b8a0"), "lantai_balai");
  lantai.position.set(0, -0.06, 0.1); balai.add(lantai);
  const halaman = boxMesh(10, 0.12, 4.2, earthMat(), "halaman_balai");
  halaman.position.set(0, -0.06, 3.9); balai.add(halaman);
  const belakang = createWallWithOpenings({
    id: "dinding_balai", mat: plasterMat("dinding_balai", "#e8e2cc"),
    xMin: -3.6, xMax: 3.6, z: -1.6, height: 3,
    openings: [
      { id: "jendela1", kind: "jendela", cx: -0.6, w: 1.4, sillY: 0.95, h: 1.15 },
      { id: "jendela2", kind: "jendela", cx: 1.8, w: 1.2, sillY: 0.95, h: 1.15 },
    ],
  });
  balai.add(belakang.group);
  for (let i = 0; i < 4; i++) {
    const bush = new THREE.Mesh(new THREE.SphereGeometry(0.55, 10, 8), leafMat(`luar_balai${i}`));
    bush.name = "semak_luar_balai"; bush.position.set(-1.2 + i * 0.9, 0.75, -2.5);
    bush.castShadow = true; balai.add(bush);
  }
  const roof = roofMat();
  for (const s of [-1, 1]) {
    const slope = boxMesh(7.8, 0.08, 2.6, roof, "atap_balai");
    slope.position.set(0, 3.8, -0.1 + s * 1.0); slope.rotation.x = s * 0.48; balai.add(slope);
  }
  const atapDepan = boxMesh(7.4, 0.07, 1.2, roof, "atap_depan_balai");
  atapDepan.position.set(0, 2.9, 2.0); atapDepan.rotation.x = 0.26; balai.add(atapDepan);
  // Plafon interior balai y3,04 (user 2026-12-12: interior wajib atap/plafon)
  const plafon = boxMesh(7.2, 0.12, 3.4, plasterMat("plafon", "#e8e0cc"), "plafon_balai");
  plafon.position.set(0, 3.1, 0); balai.add(plafon);
  // Tiang balai tepi luar x+-3,4 z1,8 luar corridor wajah
  for (const sx of [-1, 1]) {
    const tiang = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 2.8, 10), woodMat(`tiang_balai${sx}`, "#7a5a3a", "#4a3018"));
    tiang.name = sx < 0 ? "tiang_kiri" : "tiang_kanan";
    tiang.position.set(sx * 3.4, 1.4, 1.8); tiang.castShadow = true; balai.add(tiang);
  }
  // Papan kayu polos tanpa tulisan (nol tulisan) + bendera kain
  const papan = boxMesh(1.6, 0.5, 0.05, woodMat("papan_balai", "#8a6238", "#5d4126"), "papan_balai_polos");
  papan.position.set(0.6, 2.45, -1.5); balai.add(papan);
  for (let i = 0; i < 6; i++) {
    const flag = boxMesh(0.22, 0.3, 0.02, clothMat(`bendera${i}`, i % 2 ? "#c0392b" : "#f4ecd8", i % 2 ? "#96281b" : "#d8c8a8"), "bendera_kain");
    flag.position.set(-2.5 + i * 1.0, 2.62, 1.78); flag.rotation.z = 0.08; balai.add(flag);
  }
  // Kursi balai arc + Laras sendirian seat 0,45
  const kursi_laras = kursiAt("kursi_laras", POS.laras[0], POS.laras[2]); balai.add(kursi_laras);
  const kursi_bibi = kursiAt("kursi_bibi", POS.bibi[0], POS.bibi[2]); balai.add(kursi_bibi);
  balai.add(kursiAt("kursi_bibi2", POS.bibi2[0], POS.bibi2[2]));
  const kursi_nadia = kursiAt("kursi_nadia", POS.nadia[0], POS.nadia[2]); balai.add(kursi_nadia);
  // Meja balai topY 0,72 + rantang/buku support terpisah
  const meja = createMejaBaku({
    id: "meja_balai_voting", x: POS.meja[0], z: POS.meja[2], w: 1.0, d: 0.55, topY: 0.72,
    mat: woodMat("meja_balai_voting", "#7a5a3a", "#4a3018"),
  });
  meja.group.name = "meja_balai_voting"; balai.add(meja.group);
  const rantang = new THREE.Group(); rantang.name = "rantang";
  for (let i = 0; i < 3; i++) {
    const tier = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.055, 16),
      clothMat(`rantang${i}`, i % 2 ? "#f2ead8" : "#2e6a4a", i % 2 ? "#d8c8a8" : "#1e4a32"));
    tier.name = `rantang_tier_${i}`;
    tier.position.set(POS.rantang[0], 0.72 + 0.0275 + i * 0.055, POS.rantang[2]);
    tier.castShadow = true; rantang.add(tier);
  }
  const rantangHandle = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.012, 6, 16, Math.PI), woodMat("gagang_rantang", "#3a3f46", "#262a30"));
  rantangHandle.name = "gagang_rantang";
  rantangHandle.position.set(POS.rantang[0], 0.885, POS.rantang[2]); rantang.add(rantangHandle);
  balai.add(rantang);
  const buku_posyandu = new THREE.Group(); buku_posyandu.name = "buku_posyandu";
  const bukuBody = boxMesh(0.32, 0.04, 0.22, clothMat("sampul_buku_balai", "#2e6a4a", "#1e4a32"), "buku_body");
  bukuBody.position.set(POS.buku[0], 0.72 + 0.02, POS.buku[2]); buku_posyandu.add(bukuBody);
  const bukuPage = boxMesh(0.29, 0.006, 0.19, bukuPageMat(), "halaman_buku");
  bukuPage.position.set(POS.buku[0], 0.76 + 0.003, POS.buku[2]); buku_posyandu.add(bukuPage);
  balai.add(buku_posyandu);
  // Tikar tergulung tepi barat support lantai tidak diduduki
  const tikar = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 1.1, 10), weaveMat("tikar_gulung", "#c8a86a", "#a8824a"));
  tikar.name = "tikar_gulung"; tikar.rotation.x = Math.PI / 2;
  tikar.position.set(-3.2, 0.09, -0.75); tikar.castShadow = true; balai.add(tikar);
  const kardus_kedelapan = kardusGroup(POS.kardus[0], "kardus_kedelapan"); balai.add(kardus_kedelapan);
  const sandal = new THREE.Group(); sandal.name = "sandal_mint";
  for (let i = 0; i < 2; i++) {
    sandal.add(placeCC0Model(assets.glbs.flipflops, {
      pos: [-2.35 + i * 0.18, 0, 1.15], targetHeight: 0.033, label: `sandal_mint_${i}`,
    }));
  }
  balai.add(sandal);
  const beams = new THREE.Group(); beams.name = "light_beams";
  const beamList = [
    createLightBeam({ from: [-2.1, 2.75, 1.75], to: [-1.5, 0, 0.6], opacity: 0.1, name: "beam_pagi_1" }),
    createLightBeam({ from: [1.1, 2.75, 1.75], to: [1.6, 0, 0.7], opacity: 0.09, name: "beam_pagi_2" }),
  ];
  beamList.forEach((b) => beams.add(b));
  balai.add(beams);
  createMoodAtmosphere(balai, { x: [-4, 4], y: [0, 3.5], z: [-1.5, 4] }, [
    { kind: "sunlit_dust", count: 40, color: "#ffd9a8", opacity: 0.35, size: 0.05, speed: 0.16, minY: 0.4, maxY: 2.6 },
  ], { minCamDist: 1.8 });

  // ===== DEPAN RUMAH EMAK pagi (dissolve, offset x30) =====
  const rumah = new THREE.Group(); rumah.name = "rumah_pagi";
  rumah.position.x = RUMAH_X; root.add(rumah);
  const halamanR = boxMesh(10, 0.12, 7.6, earthMat(), "halaman_rumah");
  halamanR.position.set(0, -0.06, 2.2); rumah.add(halamanR);
  const dindingR = createWallWithOpenings({
    id: "dinding_rumah", mat: plasterMat("dinding_rumah", "#e2d8c0"),
    xMin: -3.4, xMax: 3.4, z: -1.6, height: 3,
    openings: [
      { id: "pintu", kind: "pintu", cx: -0.9, w: 0.9, sillY: 0, h: 2.1 },
      { id: "jendela", kind: "jendela", cx: 1.35, w: 1.3, sillY: 0.9, h: 1.2 },
    ],
  });
  rumah.add(dindingR.group);
  for (const s of [-1, 1]) {
    const slope = boxMesh(7.4, 0.08, 2.4, roof, "atap_rumah");
    slope.position.set(0, 3.75, -0.1 + s * 0.95); slope.rotation.x = s * 0.5; rumah.add(slope);
  }
  const atapTeras = boxMesh(7.0, 0.07, 1.1, roof, "atap_teras");
  atapTeras.position.set(0, 2.8, 1.85); atapTeras.rotation.x = 0.28; rumah.add(atapTeras);
  for (const sx of [-1, 1]) {
    const tiang = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 2.6, 10), woodMat(`tiang_teras${sx}`, "#7a5a3a", "#4a3018"));
    tiang.name = sx < 0 ? "tiang_teras_kiri" : "tiang_teras_kanan";
    tiang.position.set(sx * 3.1, 1.3, 1.6); tiang.castShadow = true; rumah.add(tiang);
  }
  rumah.add(kursiAt("kursi_teras_emak", POS.kursi_teras[0], POS.kursi_teras[2]));
  rumah.add(kardusGroup(POS.kardus_rumah[0], "kardus_kedelapan_rumah"));
  for (let i = 0; i < 3; i++) {
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.12, 0.3, 10), clothMat(`pot_rumah${i}`, "#a85c40", "#7a3c28"));
    pot.name = `pot_rumah_${i}`; pot.position.set(-2.9, 0.15, -0.6 + i * 0.55);
    pot.castShadow = true; rumah.add(pot);
    const daun = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), leafMat(`daun_rumah${i}`));
    daun.name = `daun_rumah_${i}`; daun.position.set(-2.9, 0.48, -0.6 + i * 0.55);
    daun.castShadow = true; rumah.add(daun);
  }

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
        sun: { ...mood.profile.sun, color: "#f4f6e8", intensity: 1.45 },
        hemi: { ...mood.profile.hemi, skyColor: "#9ab8d4", groundColor: "#8a7a5a", intensity: 0.65 },
        scatter: { ...mood.profile.scatter, stars: 0, sunGlowCol: "#f4f6e8" },
      },
      sunMode: "world", godRaysAnchor: "world", sunAz: 85, sunEl: 42,
      disableGodRays: true, sunFlareOpacity: 0.2, hideClouds: false,
    });
    beamList.forEach((b) => updateLightBeam(b, t));
    const diRumah = shotId >= 26;
    balai.visible = !diRumah;
    rumah.visible = diRumah;
    // Buku grip Bu Wati S18-S19, support meja mulai S20 macro;
    // rantang support meja sampai S22, grip Bibi S23+ (2D).
    buku_posyandu.visible = shotId >= 20 && shotId <= 25;
    rantang.visible = shotId <= 22;
    meja.group.visible = true;
    tikar.visible = true;
    sandal.visible = true;
    kursi_laras.visible = true;
    kursi_bibi.visible = true;
    kursi_nadia.visible = true;
    kardus_kedelapan.visible = true;

    const lightAngle = cardLightAngle(sunDir, new THREE.Vector3());
    const mk = createMakeHero({ t, shotStartSec: shot.a / FPS, fps: FPS, lightAngle });
    const actors: ActorPlace[] = [];
    const wide = [1, 6, 12, 16].includes(shotId);
    const show = (id: string) => {
      if (diRumah) return id === "laras";
      if (shot.subject === id) return true;
      if (wide) return ["laras", "hendra", "bibi", "bibi2", "nadia"].includes(id);
      if (shotId === 4) return ["bibi", "nadia"].includes(id);
      if (shotId === 23) return id === "laras";
      if (shotId === 25) return id === "bibi";
      if (shotId === 20) return ["bu_wati", "laras", "hendra"].includes(id);
      if (shotId === 22) return ["hendra", "laras"].includes(id);
      if (shotId === 24) return ["bibi", "bu_wati"].includes(id);
      return false;
    };
    if (show("laras")) actors.push(mk("laras",
      diRumah ? RUMAH_X + POS.laras_rumah[0] : POS.laras[0],
      diRumah ? POS.laras_rumah[2] : POS.laras[2], OUTFIT_LARAS, {
        steps: [{ afterSec: 0, pose: diRumah ? "two_hand_hold" : "idle", expr: shotId >= 25 ? "nervous" : shotId >= 13 ? "stern" : "nervous" }],
        prop: (diRumah ? RANTANG_PROP : TAS_PROP) as never, propHand: "left",
        lip: lipSyncAt(t, WORDS, "laras"), facing: "front",
        mode: diRumah ? "stand" : "sit_chair", y: 0, groundY: 0, scale: 1,
      }));
    if (show("hendra")) actors.push(mk("hendra", POS.hendra[0], POS.hendra[2], OUTFIT_HENDRA, {
      steps: [{ afterSec: 0, pose: "point", expr: "stern" }],
      prop: SURAT_PROP as never, propHand: "right",
      lip: lipSyncAt(t, WORDS, "hendra"), facing: "front",
      mode: "stand", y: 0, groundY: 0, scale: 1,
    }));
    if (show("pak_rt")) actors.push(mk("pak_rt", POS.pak_rt[0], POS.pak_rt[2], OUTFIT_PAK_RT, {
      steps: [{ afterSec: 0, pose: "arms_crossed", expr: "stern" }],
      prop: null, propHand: "right",
      lip: lipSyncAt(t, WORDS, "pak_rt"), facing: "front",
      mode: "stand", y: 0, groundY: 0, scale: 1,
    }));
    if (show("bibi")) actors.push(mk("bibi", POS.bibi[0],
      shotId >= 23 ? 0.05 : POS.bibi[2], OUTFIT_BIBI, {
        steps: [{ afterSec: 0, pose: shotId >= 23 ? "two_hand_hold" : "idle", expr: shotId >= 23 ? "nervous" : "neutral" }],
        prop: shotId >= 23 ? (RANTANG_PROP as never) : null, propHand: "right",
        lip: lipSyncAt(t, WORDS, "bibi"), facing: "front",
        mode: shotId >= 23 ? "stand" : "sit_chair", y: 0, groundY: 0, scale: 1,
      }));
    if (show("bibi2")) actors.push(mk("bibi2", POS.bibi2[0], POS.bibi2[2], OUTFIT_BIBI2, {
      steps: [{ afterSec: 0, pose: "idle", expr: "neutral" }],
      prop: null, propHand: "right",
      lip: lipSyncAt(t, WORDS, "bibi2"), facing: "front",
      mode: "sit_chair", y: 0, groundY: 0, scale: 1,
    }));
    if (show("nadia")) actors.push(mk("nadia", POS.nadia[0], POS.nadia[2], OUTFIT_NADIA, {
      steps: [{ afterSec: 0, pose: "shrug", expr: "nervous" }],
      prop: null, propHand: "right",
      lip: lipSyncAt(t, WORDS, "nadia"), facing: "front",
      mode: "sit_chair", y: 0, groundY: 0, scale: 1,
    }));
    if (show("bu_wati")) actors.push(mk("bu_wati", POS.bu_wati[0], POS.bu_wati[2], OUTFIT_BU_WATI, {
      steps: [{ afterSec: 0, pose: "two_hand_hold", expr: shotId >= 24 ? "nervous" : "stern" }],
      prop: shotId <= 19 ? (BUKU_PROP as never) : null, propHand: "right",
      lip: lipSyncAt(t, WORDS, "bu_wati"), facing: "front",
      mode: "stand", y: 0, groundY: 0, scale: 0.95,
    }));
    stageScene(root, pool, actorsPool, fxsPool, cam, shot.light as LightKey, actors, []);
    return camSpec.look;
  };
  return { root, update: updateScene };
}
