// World assembly for "Tragedi HIHU: Prank Standar Motor yang Bikin Trust Issue" (`v3.3`).
// Uses bespoke roadside commercial setting `simpang_aspal_niaga` (L089) + unique tag-derived seed (497667)
// + strictly isolated visibility between Street (wStreet) and Studio Cutaway (wCutaway) (L090 zero collapse!).
import * as THREE from "three";
import { createSwayingLaundry } from "../../core/ambientLife";
import { createVillageStreet } from "../../core/architecture";
import { LoadedAssets, preloadAssetPack } from "../../core/assets";
import { createMoodAtmosphere } from "../../core/atmosphere";
import { Cam, V3 } from "../../core/camera";
import {
  Actor,
  Fx,
  Pool,
  blinkAt,
  cardLightAngle,
  createVillageCrowd,
  lipSyncAt,
  stageScene,
} from "../../core/cast";
import { LoadedDecalMaps, createPBRDecal, preloadDecals } from "../../core/decals";
import { pickCC0Models, placeCC0Model } from "../../core/glbRegistry";
import { createHorizonEnvironment } from "../../core/horizon";
import { resolveCameraOcclusion } from "../../core/camera";
import { createPBRSignPost } from "../../core/pbrProps";
import { createStandarTrustCutawayRig } from "../../core/standarCutaway";
import { StoryWorld } from "../../core/ShortComposition";
import { createRoadsideSpeedBump, createSeedFromStoryTag, defineBespokeStreetSetting } from "../../core/storyWorldSettings";
import { registryFromZones } from "../../core/surfaceRegistry";
import {
  ArmPose,
  Expr,
  Outfit,
  bodyBack,
  bodyFront,
  exprAtBeat,
  fxBurst,
  idleBreath,
  poseAtBeat,
  speakingExpr,
} from "../../core/toon";
import { createMotorbikeRig } from "../../core/vehicles";
import { createJavaneseWarungSaung } from "../../core/warungAudioProps";
import { applyPBRShotLighting, createSkyRig } from "../../core/worldHelpers";
import {
  BAGAS_CALLBACK_BASE,
  BAGAS_WARUNG_BASE,
  BANG_RIO_BASE,
  BANG_RIO_CALLBACK_BASE,
  CUTAWAY_RIG_POS,
  DANI_CRASH_STOP_BASE,
  HIHU_BESPOKE_ARCHETYPE,
  HIHU_STREET_SEED,
  MOTO_DANI_CRASH_POS,
  MOTO_PARKIR_POS,
  POLISI_TIDUR_POS,
  SIGN_POLISI_TIDUR_POS,
  STORY_AUDIT,
  WARUNG_LOT_POS,
} from "./breakdown";
import { FPS, SHOTS, WORDS, cameraFor, daniScooterPosAt } from "./story";

export const HIHU_BESPOKE_PALETTE = defineBespokeStreetSetting({
  id: HIHU_BESPOKE_ARCHETYPE,
  description: "Jalan penghubung simpang niaga aspal 5.2m dengan polisi tidur karet dan ruko warung pinggir jalan",
  walls: ["#e5ded0", "#cbd6dd", "#e2ccb4", "#d3dcd1"],
  accents: ["#3f586e", "#874b34", "#4a6656", "#9a5d36"],
  roofs: ["#5f676e", "#94543b", "#75513d"],
  kinds: ["warung_shophouse", "corner_kiosk", "house_2f_balkon", "warung_shophouse"],
  roadPbr: "asphalt_02",
  roadCol: "#4f545c",
  defaultWidthM: 5.2,
  openGardenChance: 0.08,
  groundCol: "#7b6d54",
  posterLines: ["AWAS POLISI", "TIDUR 20 KM"],
});

// Cast outfits (distinct colors, unworn in recent ledger, passed into createVillageCrowd `avoidOutfits`!)
const OUTFIT_DANI: Outfit = {
  jacket: "#355c7d",
  pants: "#232933",
  boots: "#1f1d20",
  hat: "helmet",
  hatCol: "#c93e2e",
  collar: "#e8dec8",
  build: "adult",
};
const OUTFIT_BAGAS: Outfit = {
  jacket: "#c96b3b",
  pants: "#2b303a",
  boots: "#2d241f",
  hat: "none",
  hair: "#1c1816",
  hairStyle: "short",
  pattern: "stripes",
  patternCol: "#f2dec4",
  build: "adult",
};
const OUTFIT_BANG_RIO: Outfit = {
  jacket: "#4f6d56",
  pants: "#32302c",
  boots: "#28221e",
  hat: "cap",
  hatCol: "#2b3c4d",
  apron: "#d9ccb0",
  moustache: "#2c2420",
  build: "stout",
};

let cachedPack: { assets: LoadedAssets; decals: Record<string, LoadedDecalMaps> } | null = null;
let loadPromise: Promise<void> | null = null;

const clamp = (x: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, x));

export async function waitHihuAssets(): Promise<void> {
  if (cachedPack) return;
  if (!loadPromise) {
    loadPromise = Promise.all([
      preloadAssetPack({
        hdris: {
          golden: "pbr/hdri/bambanani_sunset_1k.hdr",
          studio: "pbr/hdri/abandoned_workshop_1k.hdr",
        },
        pbr: ["asphalt_02", "chipped_concrete", "concrete_floor_damaged_01", "clay_plaster", "clay_roof_tiles_02", "concrete_moss", "brown_planks_05"],
        glbs: pickCC0Models([
          "woodentable_01",
          "woodenchair_01",
          "wooden_stool_01",
          "metal_trash_can",
          "anthurium_botany_01",
          "fern_02",
          "old_tyre",
          "exterior_aircon_unit",
          "utility_box_01",
          "water_manhole_cover",
        ]),
      }),
      preloadDecals(["manholecover011", "roadlines022a", "leaking013a"]),
    ]).then(([assets, decals]) => {
      cachedPack = { assets, decals };
    });
  }
  await loadPromise;
}

export function createHihuWorld(): StoryWorld {
  if (!STORY_AUDIT.valid) {
    throw new Error(`HIHU StoryBreakdown audit failed:\n${STORY_AUDIT.violations.join("\n")}`);
  }
  // Double-assert deterministic tag seed invariant (L089)
  const verifiedSeed = createSeedFromStoryTag("hihu-standar-motor-trust-issue-simpang-v1");
  if (verifiedSeed !== HIHU_STREET_SEED) {
    throw new Error(`Seed mismatch: ${verifiedSeed} !== ${HIHU_STREET_SEED}`);
  }

  const assets = cachedPack?.assets ?? { hdris: {}, pbr: {}, glbs: {} };
  const decals = cachedPack?.decals ?? {};

  const root = new THREE.Group();
  const rig = createSkyRig(root, { shadowRange: 28, withClouds: true });
  const blockers: THREE.Object3D[] = [];

  // ============================================================================
  // LOCATION 1: `loc_simpang_polisi_tidur` (Bespoke `simpang_aspal_niaga` setting)
  // ============================================================================
  const wStreet = new THREE.Group();
  wStreet.add(
    createHorizonEnvironment({
      key: "hh_hor",
      biome: "urban_district",
      assets,
      center: [0, 0, 0],
      baseY: -0.14,
      outerRadius: 210,
      corridorHalfW: 3.4,
    }),
  );

  const street = createVillageStreet({
    key: "hh_st",
    archetype: "simpang_aspal_niaga",
    assets,
    seed: 497667,
    lengthM: 56,
    alleyWidthM: 5.2,
    withDrainGutter: false,
    nightLampsOn: false,
    layout: "straight",
    reserveHeroLot: { side: "right", z: -5.0, width: 6.4 },
    sideDetail: "both",
    customPalette: HIHU_BESPOKE_PALETTE,
  });
  street.group.position.set(0, 0, 0);
  wStreet.add(street.group);

  const regStreet = registryFromZones(street.surfaces);

  // Sculpted Black-Yellow Rubber Polisi Tidur across road at z = -1.6
  const polisiTidur = createRoadsideSpeedBump({
    key: "hh_bump",
    assets,
    widthM: 5.2,
    depthM: 0.56,
    heightM: 0.095,
    ribCount: 9,
  });
  polisiTidur.position.set(POLISI_TIDUR_POS[0], 0, POLISI_TIDUR_POS[2]);
  wStreet.add(polisiTidur);

  // Roadside warning sign on right shoulder (outside carriageway)
  const bumpSign = createPBRSignPost("hh_sign", ["AWAS POLISI", "TIDUR • PELAN"], {
    w: 1.15,
    h: 0.56,
    postH: 1.38,
    bg: "#2e465c",
    accentBg: "#e09f3e",
    textCol: "#f4efe0",
    fontSize: 38,
  });
  bumpSign.position.set(...SIGN_POLISI_TIDUR_POS);
  bumpSign.rotation.y = 0.38;
  wStreet.add(bumpSign);

  // Clean weathering decal (no oversized yellow zebra box over manhole!)
  if (decals.leaking013a) {
    wStreet.add(
      createPBRDecal(decals.leaking013a, { pos: [0.65, 0.011, 2.3], rot: [-Math.PI / 2, 0, 0.4], width: 1.4, height: 1.1, opacity: 0.42 }),
    );
  }
  if (decals.manholecover011) {
    wStreet.add(
      createPBRDecal(decals.manholecover011, { pos: [1.45, 0.012, -8.5], rot: [-Math.PI / 2, 0, 0], width: 0.85, height: 0.85, opacity: 0.9 }),
    );
  }

  // Hero Warung Es Bang Rio on reserved right lot (x=5.95, z=-5.0)
  const lot = street.zoning.heroLots[0];
  const warung = createJavaneseWarungSaung({
    key: "hh_wrg",
    assets,
    title: "WARUNG ES BANG RIO",
    subtitle: "ES TEH • GORENGAN • KOPI",
    signStyle: "spanduk_warung",
    roofCol: "#94543b",
  });
  warung.group.position.set(WARUNG_LOT_POS[0], 0, WARUNG_LOT_POS[2]);
  warung.group.rotation.y = lot?.rotY ?? -Math.PI / 2;
  wStreet.add(warung.group);

  // Hero Scooter (Dani) + Parked Bystander Scooter on curb shoulder
  const motoDani = createMotorbikeRig({
    key: "hh_moto_dani",
    bodyCol: "#c43e2d",
    seatCol: "#26282e",
    plateText: "B 4127 HHU",
  });
  motoDani.group.position.set(...MOTO_DANI_CRASH_POS);
  wStreet.add(motoDani.group);

  const motoParkir = createMotorbikeRig({
    key: "hh_moto_pk",
    bodyCol: "#2b526e",
    seatCol: "#23252a",
    plateText: "B 6093 KPR",
  });
  motoParkir.group.position.set(...MOTO_PARKIR_POS);
  motoParkir.group.rotation.y = -0.45;
  motoParkir.setKickstand?.(1.0);
  wStreet.add(motoParkir.group);

  // Overhead banner/laundry strung high cleanly above eaves (never bisecting heads!)
  const laundry = createSwayingLaundry({ key: "hh_lnd", from: [-4.5, 4.7, -12.5], to: [4.5, 4.65, -13.0] });
  wStreet.add(laundry.group);

  // Audited literal CC0 props strictly matching `breakdown.ts` (ground-checked against regStreet!)
  wStreet.add(placeCC0Model(assets.glbs.wooden_stool_01, { pos: [4.25, 0, -0.45], targetHeight: 0.46, rotY: 0.5, surfaceRegistry: regStreet, label: "bangku_warung_a" }));
  wStreet.add(placeCC0Model(assets.glbs.wooden_stool_01, { pos: [4.25, 0, -1.55], targetHeight: 0.46, rotY: -0.4, surfaceRegistry: regStreet, label: "bangku_warung_b" }));
  wStreet.add(placeCC0Model(assets.glbs.woodentable_01, { pos: [5.1, 0, -1.0], targetHeight: 0.72, rotY: 0.1, surfaceRegistry: regStreet, label: "meja_warung" }));
  wStreet.add(placeCC0Model(assets.glbs.metal_trash_can, { pos: [3.85, 0, -9.15], targetHeight: 0.72, surfaceRegistry: regStreet, label: "tong_sampah_warung" }));
  wStreet.add(placeCC0Model(assets.glbs.anthurium_botany_01, { pos: [-3.95, 0, -5.2], targetHeight: 0.68, rotY: 0.9, surfaceRegistry: regStreet, label: "pot_anthurium_barat" }));
  wStreet.add(placeCC0Model(assets.glbs.fern_02, { pos: [3.95, 0, 2.2], targetHeight: 0.55, rotY: 1.4, surfaceRegistry: regStreet, label: "pot_pakis_timur" }));
  wStreet.add(placeCC0Model(assets.glbs.old_tyre, { pos: [-3.85, 0, -1.8], targetHeight: 0.3, rotY: 0.6, surfaceRegistry: regStreet, label: "ban_bekas_bahu" }));
  wStreet.add(placeCC0Model(assets.glbs.anthurium_botany_01, { pos: [3.85, 0, -11.4], targetHeight: 0.7, rotY: 2.1, surfaceRegistry: regStreet, label: "pot_anthurium_selatan" }));

  const streetAtmo = createMoodAtmosphere(
    wStreet,
    { x: [-4.5, 4.5], y: [0.3, 3.6], z: [-14, 6] },
    STORY_AUDIT.synthesizedMoods[1].particles,
    { minCamDist: 1.6 },
  );

  blockers.push(warung.group, bumpSign, motoParkir.group);
  root.add(wStreet);

  // ============================================================================
  // LOCATION 2: `loc_cutaway_trust_issue` (Illuminated Studio Workbench — L090)
  // ============================================================================
  const wCutaway = new THREE.Group();
  const studioFloorMat = new THREE.MeshStandardMaterial({ color: "#354457", roughness: 0.82, metalness: 0.14 });
  const studioFloor = new THREE.Mesh(new THREE.CircleGeometry(14, 36), studioFloorMat);
  studioFloor.rotation.x = -Math.PI / 2;
  studioFloor.receiveShadow = true;
  wCutaway.add(studioFloor);

  // Subtle architectural drafting blueprint backdrop wall + crisp slate dome (eliminates black crush!)
  const gridTex = (() => {
    const cv = document.createElement("canvas");
    cv.width = 512;
    cv.height = 512;
    const g = cv.getContext("2d")!;
    g.fillStyle = "#263344";
    g.fillRect(0, 0, 512, 512);
    g.strokeStyle = "rgba(156, 196, 232, 0.16)";
    g.lineWidth = 2;
    for (let p = 0; p <= 512; p += 64) {
      g.beginPath(); g.moveTo(p, 0); g.lineTo(p, 512); g.stroke();
      g.beginPath(); g.moveTo(0, p); g.lineTo(512, p); g.stroke();
    }
    const t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(3, 2);
    return t;
  })();
  const studioWall = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 8),
    new THREE.MeshBasicMaterial({ map: gridTex }),
  );
  studioWall.position.set(0, 3.2, -2.4);
  wCutaway.add(studioWall);

  const studioBackMat = new THREE.MeshBasicMaterial({ color: "#283546", side: THREE.BackSide });
  const studioDome = new THREE.Mesh(new THREE.SphereGeometry(24, 24, 16), studioBackMat);
  wCutaway.add(studioDome);

  const cutawayRig = createStandarTrustCutawayRig({ key: "hh_ct" });
  cutawayRig.group.position.set(...CUTAWAY_RIG_POS);
  wCutaway.add(cutawayRig.group);
  wCutaway.visible = false;
  root.add(wCutaway);

  const pool = new Pool();
  const actorsPool: Actor[] = [];
  const fxsPool: Fx[] = [];
  root.updateMatrixWorld(true);

  const update = (shotId: number, frame: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene, gl?: THREE.WebGLRenderer): V3 => {
    const shot = SHOTS.find((s) => s.id === shotId) ?? SHOTS[0];
    const t = frame / FPS;
    const inCutaway = shot.scene === "cutaway_trust";

    // Strict L090 Location Isolation: Street vs Studio Cutaway NEVER co-visible!
    wStreet.visible = !inCutaway;
    wCutaway.visible = inCutaway;

    let camSpec: Cam = cameraFor(shot, frame);
    if (!inCutaway && shotId !== 4 && shotId !== 5 && shotId !== 15) {
      camSpec = {
        ...camSpec,
        pos: resolveCameraOcclusion(camSpec.pos, camSpec.look, [[3.55, 1.35, -4.55], [-0.85, 1.0, 0]], blockers, {
          stepSide: 0.28,
          maxTries: 5,
          actorRadius: 0.45,
        }),
      };
    }

    if (inCutaway) {
      applyPBRShotLighting(rig, shotId, "day", camSpec, cam, scene, {
        sunAz: -18,
        sunEl: 34,
        hideClouds: true,
        disableGodRays: true,
        gl,
        hdriTex: assets.hdris.studio ?? assets.hdris.golden,
        profileOverride: {
          ...STORY_AUDIT.synthesizedMoods[10].profile,
          sun: { ...STORY_AUDIT.synthesizedMoods[10].profile.sun, intensity: 2.8, color: "#fff3df" },
          hemi: { ...STORY_AUDIT.synthesizedMoods[10].profile.hemi, intensity: 0.85 },
          envIntensity: 0.92,
          fog: { ...STORY_AUDIT.synthesizedMoods[10].profile.fog, density: 0.001, color: "#283546" },
          post: { ...STORY_AUDIT.synthesizedMoods[10].profile.post, bloomThreshold: 1.05, bloomIntensity: 0.22, exposure: 1.18 },
        },
      });
      const ctPhase = clamp((frame - 625) / (1223 - 625), 0, 1);
      cutawayRig.update(ctPhase);
      stageScene(root, pool, actorsPool, fxsPool, cam, "day", [], []);
      return camSpec.look;
    }

    const sunDir = applyPBRShotLighting(rig, shotId, "golden", camSpec, cam, scene, {
      sunAz: -22,
      sunEl: 16,
      hideClouds: false,
      godRaysAnchor: "world",
      godRaysOpacity: 0.16,
      godRaysShimmer: 0.18,
      godRaysTime: t,
      gl,
      hdriTex: assets.hdris.golden,
      profileOverride: STORY_AUDIT.synthesizedMoods[1].profile,
    });
    streetAtmo.update(t, cam.position);

    // Animate Hero Scooter along road trajectory
    const m = daniScooterPosAt(frame);
    motoDani.group.position.set(m.x, m.bumpY, m.z);
    motoDani.group.rotation.y = m.yaw;
    motoDani.setDistance(m.odemeters, m.steer);
    motoDani.setKickstand?.(m.kickDown01);
    motoDani.setLampOn(m.lampOn);

    const camRight = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0).normalize();
    const lAng = cardLightAngle(sunDir, camRight, false);
    const lipDani = lipSyncAt(t, WORDS, "dani");
    const lipBagas = lipSyncAt(t, WORDS, "bagas");
    const lipRio = lipSyncAt(t, WORDS, "bang_rio");
    const bDani = blinkAt(t, 1, FPS);
    const bBagas = blinkAt(t, 2, FPS);
    const bRio = blinkAt(t, 3, FPS);
    const shotStartSec = shot.a / FPS;

    // Expressive acting states & micro-poses (<= 2.0s hold)
    let daniPos: V3 = [m.x, m.bumpY + 0.16, m.z - 0.24];
    let daniYaw = m.yaw;
    let daniMode: "stand" | "crouch" | "ride_moto" = "ride_moto";
    let daniPose: ArmPose = "idle";
    let daniExpr: Expr = "neutral";
    let daniWave: number | undefined;
    let daniTilt = 0;
    let daniLook = 0.2;
    let daniFacing: -1 | 0 | 1 = 0;
    let daniLookDown = false;
    let daniLegKickLeft: number | undefined;
    let daniShockLines = false;
    let daniUseBack = shotId === 9;

    if (shotId >= 4 && shotId <= 6) {
      // L120: Stay seated ON scooter checking kickstand & kicking empty air with left boot (ZERO stand teleport!)
      daniMode = "ride_moto";
      daniUseBack = false;
      daniTilt = shotId === 9 ? -10 : 0;
      if (shotId === 4) {
        daniLookDown = frame >= 245;
        daniLook = 0.7;
        daniFacing = 1;
        daniExpr = exprAtBeat(
          t,
          shotStartSec,
          [
            { afterSec: 0, expr: "nervous" },
            { afterSec: 1.15, expr: "stern" },
          ],
          "nervous",
        );
      } else if (shotId === 5) {
        // Double outward left-boot kick swinging cleanly into air above tucked kickstand (f292..357)
        const ku = clamp((frame - 294) / 60, 0, 1);
        const kickWave = Math.max(0, Math.sin(ku * Math.PI * 2.2));
        daniLegKickLeft = Math.round(kickWave * 10) / 10; // quantized for clean pool cache keys
        daniLookDown = true;
        daniFacing = -1;
        daniExpr = "stern";
      } else {
        // Shot 6: staring back sternly across road toward warung
        daniFacing = 1;
        daniLook = 0.85;
        daniExpr = "stern";
      }
    } else if (shotId === 8 || shotId === 9) {
      daniExpr = exprAtBeat(
        t,
        shotStartSec,
        [
          { afterSec: 0, expr: "stern" },
          { afterSec: 1.5, expr: "eye_roll" },
        ],
        "stern",
      );
      daniTilt = shotId === 9 ? -10 : 0;
      daniPose = "idle";
    } else if (shotId === 16) {
      daniExpr = "smile";
      daniPose = "idle";
    } else if (shotId === 17) {
      // L048 + L120: Keep eyes OPEN (smug/smile, NOT squint laugh) while driving & waving smugly!
      daniExpr = speakingExpr(t, WORDS, "dani", "smug", "smile");
      daniPose = "idle";
      daniWave = Math.round(Math.sin(t * 7.5) * 4) / 4;
      daniFacing = 1;
      daniLook = 0.5;
    } else if (shotId === 18) {
      // L120: Stay seated ON stalling bike as ignition dies and throw BOTH hands up in shock!
      daniMode = "ride_moto";
      daniUseBack = false;
      daniShockLines = true;
      daniPose = "hands_up_shock";
      daniExpr = speakingExpr(t, WORDS, "dani", "jaw_drop", "shock");
    } else if (shotId >= 19) {
      // Dismount cleanly right alongside stopped scooter (0.70m <= 0.90m, L120)
      daniPos = [DANI_CRASH_STOP_BASE[0], 0, DANI_CRASH_STOP_BASE[2]];
      daniYaw = -0.35;
      daniMode = shotId === 19 ? "crouch" : "stand";
      daniUseBack = false;
      daniPose =
        shotId === 19
          ? "facepalm"
          : poseAtBeat(t, shotStartSec, [
              { afterSec: 0, pose: "shrug" },
              { afterSec: 1.8, pose: "facepalm" },
              { afterSec: 3.6, pose: "head_scratch" },
            ]).pose;
      daniExpr =
        shotId === 19
          ? "dazed"
          : exprAtBeat(
              t,
              shotStartSec,
              [
                { afterSec: 0, expr: "dazed" },
                { afterSec: 2.2, expr: "pained" },
              ],
              "dazed",
            );
      daniFacing = -1;
    } else if (shotId === 1 || shotId === 2 || shotId === 3 || shotId === 7 || shotId === 14 || shotId === 15) {
      daniExpr = shotId === 7 ? "stern" : "smile";
      daniPose = "idle";
    }

    const bagasBase: V3 = shotId >= 19 ? BAGAS_CALLBACK_BASE : BAGAS_WARUNG_BASE;
    const bagasPoseInfo =
      shotId === 3
        ? poseAtBeat(t, shotStartSec, [
            { afterSec: 0, pose: "point" },
            { afterSec: 1.25, pose: "shrug" },
          ])
        : shotId === 7
          ? poseAtBeat(t, shotStartSec, [
              { afterSec: 0, pose: "point" },
              { afterSec: 0.75, pose: "laugh_bounce" },
            ])
          : shotId === 8
            ? poseAtBeat(t, shotStartSec, [
                { afterSec: 0, pose: "point" },
                { afterSec: 1.2, pose: "shrug" },
              ])
            : shotId === 19
              ? poseAtBeat(t, shotStartSec, [
                  { afterSec: 0, pose: "point" },
                  { afterSec: 1.15, pose: "shrug" },
                ])
              : shotId === 20
                ? poseAtBeat(t, shotStartSec, [
                    { afterSec: 0, pose: "head_scratch" },
                    { afterSec: 2.0, pose: "shrug" },
                  ])
                : poseAtBeat(t, shotStartSec, [
                    { afterSec: 0, pose: "arms_crossed" },
                    { afterSec: 1.4, pose: "gossip_whisper" },
                  ]);
    const bagasPose: ArmPose = bagasPoseInfo.pose;
    const bagasWave = shotId === 3 && t - shotStartSec >= 1.25 ? Math.round(Math.sin(t * 8.0) * 4) / 4 : undefined;
    const bagasExpr: Expr =
      shotId === 7
        ? speakingExpr(t, WORDS, "bagas", "grin", "grin") // L048: keep eyes OPEN while shouting HIHUUU!
        : shotId === 16 || shotId === 18
          ? "shock"
          : shotId === 20
            ? exprAtBeat(t, shotStartSec, [{ afterSec: 0, expr: "nervous" }, { afterSec: 2.2, expr: "pained" }], "nervous")
            : speakingExpr(t, WORDS, "bagas", "grin", shotId === 6 ? "smug" : "smile");

    const rioBase: V3 = shotId >= 19 ? BANG_RIO_CALLBACK_BASE : BANG_RIO_BASE;
    const rioPose: ArmPose =
      shotId === 16
        ? poseAtBeat(t, shotStartSec, [
            { afterSec: 0, pose: "hands_up_shock" },
            { afterSec: 1.0, pose: "point" },
          ]).pose
        : shotId === 19
          ? "head_scratch"
          : shotId === 20
            ? poseAtBeat(t, shotStartSec, [
                { afterSec: 0, pose: "arms_crossed" },
                { afterSec: 2.2, pose: "shrug" },
              ]).pose
            : poseAtBeat(t, shotStartSec, [
                { afterSec: 0, pose: "akimbo" },
                { afterSec: 1.5, pose: "arms_crossed" },
              ]).pose;
    const rioExpr: Expr =
      shotId === 16
        ? speakingExpr(t, WORDS, "bang_rio", "shock", "shock")
        : shotId === 7
          ? "grin"
          : shotId >= 19
            ? exprAtBeat(t, shotStartSec, [{ afterSec: 0, expr: "nervous" }, { afterSec: 2.0, expr: "stern" }], "nervous")
            : shotId === 18
              ? "shock"
              : "smile";

    const brDani = idleBreath(t, 1);
    const brBagas = idleBreath(t, 2);
    const brRio = idleBreath(t, 3);
    const kickKey = daniLegKickLeft ? daniLegKickLeft.toFixed(1) : "0";
    const waveKey = daniWave !== undefined ? daniWave.toFixed(1) : "n";

    const actors: Parameters<typeof stageScene>[6] = [
      {
        key: `dani_${daniUseBack ? "b" : "f"}_${shotId}_${daniMode}_${daniPose}_${daniExpr}_${lipDani.key}_k${kickKey}_ld${daniLookDown ? 1 : 0}_w${waveKey}_r${brDani.keyBucket}`,
        x: daniPos[0],
        y: daniPos[1],
        z: daniPos[2],
        groundY: 0,
        yaw: daniYaw,
        scale: 1.0,
        draw: (p) => {
          if (daniUseBack) {
            bodyBack(p, OUTFIT_DANI, {
              phase: (t * 2) % 1,
              mode: "ride_moto",
              armPose: "ride",
              tilt: daniTilt,
              breath: brDani.breath,
              light: lAng,
              seed: 11,
            });
          } else {
            bodyFront(p, OUTFIT_DANI, {
              phase: daniMode === "ride_moto" ? (t * 2) % 1 : 0,
              mode: daniMode,
              armPose: daniPose,
              wave: daniWave,
              expr: daniExpr,
              blink: bDani,
              mouthOverride: lipDani.mouth,
              facing: daniFacing,
              look: daniLook,
              lookDown: daniLookDown,
              legKickLeft: daniLegKickLeft,
              tilt: daniTilt,
              headTilt: brDani.headTilt + lipDani.cue.headNodDeg,
              breath: brDani.breath,
              shockLines: daniShockLines,
              light: lAng,
              seed: 11,
            });
          }
        },
      },
      {
        key: `bagas_${shotId}_${bagasPose}_${bagasExpr}_${lipBagas.key}_bw${bagasWave ?? "n"}_r${brBagas.keyBucket}`,
        x: bagasBase[0],
        y: bagasBase[1],
        z: bagasBase[2],
        groundY: 0,
        yaw: -Math.PI * 0.42,
        scale: 1.0,
        draw: (p) => {
          bodyFront(p, OUTFIT_BAGAS, {
            phase: 0,
            mode: "stand",
            armPose: bagasPose,
            wave: bagasWave,
            expr: bagasExpr,
            blink: bBagas,
            mouthOverride: lipBagas.mouth,
            facing: -1,
            look: -0.3,
            headTilt: brBagas.headTilt + lipBagas.cue.headNodDeg,
            breath: brBagas.breath,
            light: lAng,
            seed: 22,
          });
        },
      },
      {
        key: `bang_rio_${shotId}_${rioPose}_${rioExpr}_${lipRio.key}_r${brRio.keyBucket}`,
        x: rioBase[0],
        y: rioBase[1],
        z: rioBase[2],
        groundY: 0,
        yaw: -Math.PI * 0.45,
        scale: 1.02,
        draw: (p) => {
          bodyFront(p, OUTFIT_BANG_RIO, {
            phase: 0,
            mode: "stand",
            armPose: rioPose,
            expr: rioExpr,
            blink: bRio,
            mouthOverride: lipRio.mouth,
            facing: -1,
            look: -0.3,
            headTilt: brRio.headTilt + lipRio.cue.headNodDeg,
            breath: brRio.breath,
            light: lAng,
            seed: 33,
          });
        },
      },
    ];

    // Asphalt scrape sparks right as kickstand strikes road in Shot 15 & Shot 18!
    const fxs: Parameters<typeof stageScene>[7] = [];
    if (frame >= 1338 && frame <= 1368) {
      const su = clamp((frame - 1338) / 30, 0, 1);
      fxs.push({
        key: `scrape_spk_${Math.floor(su * 8)}`,
        cw: 500,
        ch: 500,
        x: m.x - 0.16,
        y: 0.24,
        z: m.z - 0.20,
        w: 0.48,
        h: 0.48,
        soft: true,
        draw: (p) => fxBurst(p, (su * 2) % 1, "#ffbe45", 10, 30, 210),
      });
    }

    // Background roadside customers/pedestrians cleanly outside camera sightlines (`avoidOutfits` deduplication!)
    const crowd = createVillageCrowd(
      [
        { id: "w1", x: 4.85, z: -6.9, facing: "front", armPose: "idle", expr: shotId === 7 ? "laugh" : "smile", prop: { kind: "coffee" } },
        { id: "w2", x: -3.78, z: -8.6, facing: "front", armPose: "arms_crossed", expr: "smile", prop: { kind: "plastic_bag", contents: "groceries" } },
        { id: "w3", x: -3.85, z: -15.2, mode: "walk", facing: "front", phase: (t * 0.55) % 1, expr: "neutral" },
        { id: "w4", x: 3.92, z: -14.8, facing: "front", armPose: "gossip_whisper", expr: "smile", prop: { kind: "phone" } },
        { id: "w5", x: -3.9, z: 3.6, facing: "front", armPose: "idle", expr: "shock" },
      ],
      t,
      lAng,
      FPS,
      { avoidOutfits: [OUTFIT_DANI, OUTFIT_BAGAS, OUTFIT_BANG_RIO] },
    );
    actors.push(...crowd);

    stageScene(root, pool, actorsPool, fxsPool, cam, "golden", actors, fxs);
    return camSpec.look;
  };

  return { root, update };
}
