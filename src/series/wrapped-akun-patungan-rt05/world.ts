// 3D World & Cast Director for "Wrapped Akun Patungan RT 05" (`wrapped-akun-patungan-rt05`, Engine v3.3.0).
// Features:
//  - `perumahan_lama_80an` (house_perumahan_kluster carports/gates + house_2f_balkon + pastel plaster facades)
//  - `golden_afternoon` visible sunlight (`sunMode: "world"`, `sunAz: 16`, `sunEl: 15`), 3D volumetric god-rays,
//    warm directional lens flare, painterly wispy clouds & crisp 28m diagonal shadows
//  - 100% 2D-welded handheld props (`phone`, `coffee`, `tray`, `plastic_bag`, `broom` — ZERO floating 3D socket props!)
//  - 5 distinct speaking Indonesian characters + 7 background villagers via `createVillageCrowd()` (12 actors total!)
//  - Bespoke sculpted `createWrappedPhoneDisplayRig` (4 animated OLED slides) + `createAlgorithmCutawayRig` (3D Micro-World!)
import * as THREE from "three";
import { createKampungCat, createSwayingLaundry } from "../../core/ambientLife";
import { createVillageStreet } from "../../core/architecture";
import { LoadedAssets, preloadAssetPack } from "../../core/assets";
import { createMoodAtmosphere } from "../../core/atmosphere";
import { FPS, V3, clamp01, evalKicks, resolveCameraOcclusion } from "../../core/camera";
import { setCardLook } from "../../core/cardshade";
import {
  Actor,
  ActorPlace,
  Fx,
  FxPlace,
  Pool,
  blinkAt,
  cardLightAngle,
  createVillageCrowd,
  idleBreath,
  locomotionPhase,
  speechLipAt,
  stageScene,
} from "../../core/cast";
import { LoadedDecalMaps, createPBRDecal, preloadDecals } from "../../core/decals";
import { CC0_MODELS, placeCC0Model, preloadCC0Models } from "../../core/glbRegistry";
import { createHorizonEnvironment } from "../../core/horizon";
import { StoryWorld } from "../../core/ShortComposition";
import { ArmPose, Expr, HeldProp, Outfit, bodyBack, bodyFront, fxBurst, fxSparkle, poseAtBeat } from "../../core/toon";
import { createClassicCarRig } from "../../core/vehicles";
import { createJavaneseWarungSaung } from "../../core/warungAudioProps";
import { applyPBRShotLighting, createSkyRig } from "../../core/worldHelpers";
import { WrappedSlideIndex, createAlgorithmCutawayRig, createWrappedPhoneDisplayRig } from "../../core/wrappedProps";
import { BREAKDOWN_AUDIT } from "./breakdown";
import {
  BOOMBOX_POS,
  BU_LILIS_POS,
  CUTAWAY_Z,
  DIMAS_HOME_POS,
  KICKS,
  MAS_AGUNG_POS,
  MBAK_RINA_POS,
  PAK_RT_ANGRY_POS,
  PAK_RT_POS,
  PHONE_DOCK_POS,
  SHOTS,
  TOTAL,
  WARUNG_POS,
  WORDS,
  cameraFor,
  dimasPosAt,
} from "./story";

let cachedAssets: LoadedAssets | null = null;
let cachedDecals: Record<string, LoadedDecalMaps> = {};

export async function waitForWrappedAssets(): Promise<void> {
  if (cachedAssets) return;
  const [pack, cc0, decals] = await Promise.all([
    preloadAssetPack({
      hdris: {
        sunset: "pbr/hdri/bambanani_sunset_1k.hdr",
        night: "pbr/hdri/cobblestone_street_night_1k.hdr",
      },
      pbr: [
        "concrete_floor_damaged_01",
        "concrete_moss",
        "clay_plaster",
        "blue_plaster_weathered",
        "clay_roof_tiles_02",
        "brick_moss_001",
        "brown_planks_05",
        "corrugated_iron",
        "checkered_pavement_tiles",
        "bamboo_wall",
        "chipped_concrete",
      ],
    }),
    preloadCC0Models([
      "boombox",
      "wooden_stool_01",
      "woodentable_01",
      "woodentable_02",
      "vintage_electric_kettle",
      "anthurium_botany_01",
      "calathea_orbifolia_01",
      "fern_02",
      "exterior_aircon_unit",
      "utility_box_01",
      "metal_trash_can",
      "water_manhole_cover",
    ]),
    preloadDecals(["leaking012a", "leaking017b"]),
  ]);
  cachedAssets = {
    hdris: pack.hdris,
    pbr: pack.pbr,
    glbs: { ...pack.glbs, ...cc0 },
  };
  cachedDecals = decals;
}

// ---------------- 5 Distinct Hero Outfits (Zero Recycled Silhouettes!) ----------------
const OUTFIT_DIMAS: Outfit = {
  jacket: "#5e6e48", // Corduroy olive skena jacket
  pants: "#2d323b",
  boots: "#382a22",
  hair: "#1e1a18",
  hairStyle: "wavy",
  glasses: "round",
  collar: "#ece5d5",
  build: "adult",
};

const OUTFIT_MBAK_RINA: Outfit = {
  jacket: "#d47d64",
  dress: "#cf745b",
  pants: "#3a2e2a",
  boots: "#2f2420",
  hat: "hijab",
  hatCol: "#b85042",
  pattern: "dots",
  patternCol: "#f7e8d4",
  build: "adult",
};

const OUTFIT_MAS_AGUNG: Outfit = {
  jacket: "#486882",
  pants: "#2b323d",
  boots: "#2c241f",
  hat: "cap",
  hatCol: "#2d4b63",
  apron: "#7c5234",
  moustache: "#231e1b",
  build: "stout",
};

const OUTFIT_BU_LILIS: Outfit = {
  jacket: "#6b8468",
  dress: "#657d62",
  pants: "#383530",
  boots: "#332a24",
  hat: "hijab",
  hatCol: "#e6d8be",
  pattern: "parang",
  patternCol: "#d8c49a",
  build: "stout",
};

const OUTFIT_PAK_RT: Outfit = {
  jacket: "#dfd4be",
  pants: "#2a2d34",
  boots: "#241d18",
  hat: "peci",
  hatCol: "#1c1c21",
  scarf: "#7a3e32",
  moustache: "#2e2a28",
  pattern: "plaid",
  patternCol: "#b5a486",
  build: "adult",
};

export function createWrappedWorld(): StoryWorld {
  setCardLook("editorial");
  const assets: LoadedAssets = cachedAssets ?? { hdris: {}, pbr: {}, glbs: {} };
  const root = new THREE.Group();

  // 1. Sky Rig w/ tight 28m shadow frustum, 3D volumetric god-rays, warm lens flare & painterly wispy clouds
  const sky = createSkyRig(root, { shadowRange: 28, withClouds: true });

  // 2. Grounded 220m Urban Perumahan Horizon + `perumahan_lama_80an` Village Street (wider 4.6m street + carports + 2F balconies!)
  root.add(createHorizonEnvironment({ key: "wp_hz", biome: "urban_district", assets, center: [0, 0, -5], outerRadius: 220, groundColor: "#8d8a7e" }));

  const street = createVillageStreet({
    key: "wp_st",
    archetype: "perumahan_lama_80an",
    assets,
    seed: 505,
    lengthM: 52,
    withDrainGutter: true,
    nightLampsOn: false,
    layout: "straight",
    reserveHeroLot: { side: "right", z: -4.2, width: 6.4 },
  });
  root.add(street.group);

  // 3. Hero Warung Kopi Teras Mas Agung cleanly seated on Reserved Hero Lot OUTSIDE carriageway (x = 5.45)
  const warung = createJavaneseWarungSaung({
    key: "wp_warung",
    assets,
    title: "KOPI TERAS MAS AGUNG",
    subtitle: "KOPI TUBRUK • GORENGAN • WIFI",
    roofCol: "#a85a3a",
    accentCol: "#d48a28",
    signStyle: "spanduk_warung",
  });
  warung.group.position.set(...WARUNG_POS);
  warung.group.rotation.y = -Math.PI / 2;
  warung.setLampOn(false);
  root.add(warung.group);

  // 4. Grounded CC0 Tables, Chairs, Bluetooth Speaker (`boombox`) & Sculpted 3D Wrapped Phone Display Rig!
  if (assets.glbs.woodentable_01) {
    root.add(placeCC0Model(assets.glbs.woodentable_01, { pos: [BOOMBOX_POS[0], 0, BOOMBOX_POS[2]], targetHeight: 0.78, rotY: 0.1 }));
  }
  if (assets.glbs.boombox) {
    const bb = placeCC0Model(assets.glbs.boombox, { pos: BOOMBOX_POS, targetHeight: 0.28, rotY: -1.1, snapToFloor: false });
    bb.userData.mountedOn = "speaker_table";
    root.add(bb);
  }
  if (assets.glbs.woodentable_02) {
    root.add(placeCC0Model(assets.glbs.woodentable_02, { pos: [PHONE_DOCK_POS[0], 0, PHONE_DOCK_POS[2]], targetHeight: 0.77, rotY: 0.2 }));
  }
  if (assets.glbs.wooden_stool_01) {
    root.add(placeCC0Model(assets.glbs.wooden_stool_01, { pos: [2.62, 0, -3.55], targetHeight: 0.48, rotY: -0.6 }));
    root.add(placeCC0Model(assets.glbs.wooden_stool_01, { pos: [3.25, 0, -5.85], targetHeight: 0.48, rotY: 0.4 }));
  }
  if (assets.glbs.calathea_orbifolia_01) {
    root.add(placeCC0Model(assets.glbs.calathea_orbifolia_01, { pos: [4.05, 0, -1.65], targetHeight: 0.72, rotY: 0.8 }));
  }
  if (assets.glbs.vintage_electric_kettle) {
    const ket = placeCC0Model(assets.glbs.vintage_electric_kettle, { pos: [4.75, 0.92, -3.2], targetHeight: 0.24, rotY: 0.4, snapToFloor: false });
    ket.userData.mountedOn = "warung_rear_counter";
    root.add(ket);
  }

  // Sculpted beveled OLED smartphone resting on hangout table dock (for razor-sharp macro reveals!)
  const phoneRig = createWrappedPhoneDisplayRig({ key: "wp_phone", scale: 1.0 });
  phoneRig.group.position.set(...PHONE_DOCK_POS);
  phoneRig.group.rotation.y = -0.42;
  phoneRig.group.userData.mountedOn = "hangout_table";
  root.add(phoneRig.group);

  // Sculpted Vintage Indonesian Sedan parked cleanly along left curb + Ambient Kampung Cat + Swaying Laundry!
  const car = createClassicCarRig({ key: "wp_car", bodyCol: "#3c5f7a", roofCol: "#e6dfd0", plateText: "B 1988 RT5" });
  car.group.position.set(-1.95, 0, -10.8);
  car.group.rotation.y = 0.04;
  car.setLampOn(false);
  root.add(car.group);

  const cat = createKampungCat({ key: "wp_cat", furCol: "#cc7633", stripeCol: "#f0e2ca" });
  cat.group.position.set(-2.95, 0, -1.35);
  cat.group.rotation.y = 1.15;
  root.add(cat.group);

  const laundry = createSwayingLaundry({
    key: "wp_lnd",
    from: [-4.15, 3.25, -2.5],
    to: [-4.15, 3.15, -8.5],
    colors: ["#c85246", "#3d6e8c", "#dfb048", "#4e7c5a", "#ece4d4"],
  });
  root.add(laundry.group);

  // Subtle photogrammetry wall/road weathering decals (zero crosswalk strips!)
  if (cachedDecals.leaking012a) {
    root.add(createPBRDecal(cachedDecals.leaking012a, { width: 1.4, height: 1.4, pos: [-4.38, 0.85, -3.8], rot: [0, Math.PI / 2, 0], opacity: 0.48 }));
  }

  // 5. Immersive 3D Micro-World Cutaway: "SERVER ALGORITMA WRAPPED RT 05" at z = 80!
  const algoCutaway = createAlgorithmCutawayRig({ key: "wp_algo" });
  algoCutaway.group.position.set(0, 0, CUTAWAY_Z);
  root.add(algoCutaway.group);

  // 6. Sunlit Afternoon Dust Motes + Delicate Coffee Steam
  const goldenMood = BREAKDOWN_AUDIT.synthesizedMoods[1];
  const atmo = createMoodAtmosphere(root, { x: [-6, 6], y: [0.3, 4.2], z: [-18, 6] }, goldenMood?.particles ?? [], {
    steamOrigin: [4.65, 1.05, -3.2],
  });

  // 7. 2D Editorial Cast Pool
  const pool = new Pool();
  const actorsPool: Actor[] = [];
  const fxsPool: Fx[] = [];
  const blockers: THREE.Object3D[] = [street.group, warung.group];

  // Track unused CC0 reference cleanly
  void CC0_MODELS.boombox;

  const update = (shotId: number, frame: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene, gl?: THREE.WebGLRenderer): V3 => {
    const t = frame / FPS;
    const shot = SHOTS.find((s) => s.id === shotId) ?? SHOTS[0];
    const shotStartSec = shot.a / FPS;
    const isCutaway = shot.scene === "cutaway";
    const isMacroPhone = shotId === 4 || shotId === 6 || shotId === 10 || shotId === 17;

    // 1. Evaluate dynamic v3.3 camera + subtle impact kicks + anti-occlusion (skip raycast on tight macro phone shots!)
    const rawCam = cameraFor(shotId, frame);
    const [kx, ky] = evalKicks(KICKS, frame, FPS);
    const camSpec = {
      ...rawCam,
      pos: [rawCam.pos[0] + kx, rawCam.pos[1] + ky, rawCam.pos[2]] as V3,
    };

    const dimPos = dimasPosAt(frame);
    if (!isCutaway && !isMacroPhone) {
      const targetPt: V3 =
        shotId === 7
          ? [MBAK_RINA_POS[0], 1.35, MBAK_RINA_POS[2]]
          : shotId === 9
            ? [MAS_AGUNG_POS[0], 1.35, MAS_AGUNG_POS[2]]
            : shotId === 11
              ? [BU_LILIS_POS[0], 1.35, BU_LILIS_POS[2]]
              : shotId === 18
                ? [PAK_RT_ANGRY_POS[0], 1.35, PAK_RT_ANGRY_POS[2]]
                : [dimPos[0], 1.35, dimPos[2]];
      camSpec.pos = resolveCameraOcclusion(camSpec.pos, camSpec.look, [targetPt], blockers, { maxTries: 2, stepSide: 0.45 });
    }

    // 2. Apply v3.3 Golden Sunlight + Volumetric God-Rays + Warm Lens Flare (world-locked ahead-right!)
    const mood = BREAKDOWN_AUDIT.synthesizedMoods[shotId] ?? goldenMood;
    const hdriKey = mood.profile.hdri === "night" ? "night" : "sunset";
    const sunDir = applyPBRShotLighting(sky, shotId, mood.lightKey, camSpec, cam, scene, {
      gl,
      hdriKey,
      hdriTex: assets.hdris[hdriKey] ?? null,
      profileOverride: mood.profile,
      sunMode: "world",
      sunAz: shot.sunAz ?? 16,
      sunEl: shot.sunEl ?? 15,
      godRaysOpacity: isCutaway ? 0 : 0.17,
      sunFlareOpacity: isCutaway ? 0 : 0.34,
      hideClouds: isCutaway,
    });

    // 3. Update 3D props & ambient life
    const slideIdx: WrappedSlideIndex =
      frame >= 1717 ? 3 : frame >= 880 ? 2 : frame >= 360 ? 1 : 0;
    phoneRig.setSlide(slideIdx, t);
    algoCutaway.update(t);
    cat.update(t);
    laundry.update(t);
    atmo.update(t, cam.position);

    const actors: ActorPlace[] = [];
    const fxs: FxPlace[] = [];

    if (!isCutaway) {
      const camRight = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0).normalize();
      const lA = cardLightAngle(sunDir, camRight, false);
      const lAM = cardLightAngle(sunDir, camRight, true);

      // ---- Hero 1: DIMAS (2D-welded phone, dynamic walk -> shock jaw_drop -> sprint bodyBack run!) ----
      const dimLip = speechLipAt(t, WORDS, "dimas");
      const dimBr = idleBreath(t, 11);
      const dimBlink = blinkAt(t, 11, FPS);

      if (shotId === 1) {
        const loc = locomotionPhase([-0.35, -1.45], [DIMAS_HOME_POS[0], DIMAS_HOME_POS[2]], clamp01(frame / 122), 1.15);
        actors.push({
          key: `dim_s1_${Math.round(loc.phase * 14)}_${dimBlink}`,
          draw: (p) =>
            bodyFront(p, OUTFIT_DIMAS, {
              mode: loc.moved ? "walk" : "stand",
              phase: loc.phase,
              expr: "smug",
              armPose: "point",
              prop: { kind: "phone" },
              propHand: "right",
              blink: dimBlink,
              breath: t,
              light: lA,
              seed: 11,
              editorial: true,
            }),
          x: loc.x,
          y: 0,
          z: loc.z,
          groundY: 0,
          shadow: true,
        });
      } else if (shotId === 19) {
        // Shot 19: Dimas sprints AWAY down open center golden street in `mode: "run"` + `bodyBack()` + 2D-welded phone!
        const loc = locomotionPhase([1.25, -4.65], [0.05, -14.5], clamp01((frame - 2013) / (TOTAL - 2013)), 1.45);
        actors.push({
          key: `dim_run_${Math.round(loc.phase * 16)}`,
          draw: (p) =>
            bodyBack(p, OUTFIT_DIMAS, {
              mode: "run",
              phase: loc.phase,
              armPose: "arms_up",
              prop: { kind: "phone" },
              propHand: "right",
              breath: t,
              light: lA,
              seed: 11,
              editorial: true,
            }),
          x: loc.x,
          y: 0,
          z: loc.z,
          groundY: 0,
          shadow: true,
        });
      } else if (!isMacroPhone) {
        let dimPose: ArmPose = "idle";
        let dimExpr: Expr = "neutral";
        let dimSq = 0;
        let dimProp: HeldProp = { kind: "phone" };

        if (shotId === 2) {
          const act = poseAtBeat(t, shotStartSec, [
            { afterSec: 0, pose: "point", expr: "smug" },
            { afterSec: 1.5, pose: "laugh_bounce", expr: "smug" },
          ]);
          dimPose = act.pose;
          dimExpr = act.expr ?? "smug";
          dimSq = act.squash;
        } else if (shotId === 5) {
          const act = poseAtBeat(t, shotStartSec, [
            { afterSec: 0, pose: "hands_up_shock", expr: "jaw_drop" },
            { afterSec: 1.4, pose: "facepalm", expr: "shock" },
          ]);
          dimPose = act.pose;
          dimExpr = act.expr ?? "jaw_drop";
          dimSq = act.squash + (frame < 416 ? 0.12 * Math.exp(-(frame - 401) * 0.25) : 0);
        } else if (shotId === 8) {
          const act = poseAtBeat(t, shotStartSec, [
            { afterSec: 0, pose: "hands_up_shock", expr: "stern" },
            { afterSec: 1.7, pose: "point", expr: "pained" },
          ]);
          dimPose = act.pose;
          dimExpr = act.expr ?? "stern";
          dimSq = act.squash;
        } else if (shotId === 15) {
          const act = poseAtBeat(t, shotStartSec, [
            { afterSec: 0, pose: "shrug", expr: "eye_roll" },
            { afterSec: 1.8, pose: "akimbo", expr: "smug" },
          ]);
          dimPose = act.pose;
          dimExpr = act.expr ?? "eye_roll";
          dimSq = act.squash;
        } else if (shotId === 16 || shotId === 18) {
          dimPose = shotId === 18 ? "hands_up_shock" : "head_scratch";
          dimExpr = shotId === 18 ? "jaw_drop" : "nervous";
        } else {
          dimPose = shotId >= 7 ? "head_scratch" : "two_hand_hold";
          dimExpr = shotId >= 7 ? "nervous" : "smug";
          if (shotId === 3) dimProp = { kind: "phone" };
        }

        actors.push({
          key: `dim_${shotId}_${dimPose}_${dimExpr}_${dimLip.mouth ?? "n"}_${dimBlink}_${dimBr.keyBucket}_${Math.round(dimSq * 20)}`,
          draw: (p) =>
            bodyFront(p, OUTFIT_DIMAS, {
              mode: "stand",
              expr: dimExpr,
              mouthOverride: dimLip.speaking ? dimLip.mouth : undefined,
              armPose: dimPose,
              prop: dimProp,
              propHand: "right",
              blink: dimBlink,
              tilt: dimBr.headTilt + (dimLip.speaking ? dimLip.headNodDeg : 0),
              squash: dimSq,
              breath: t,
              light: lA,
              seed: 11,
              editorial: true,
            }),
          x: DIMAS_HOME_POS[0],
          y: 0,
          z: DIMAS_HOME_POS[2],
          groundY: 0,
          shadow: true,
        });

        // Subtle comic shock burst safely above Dimas's shoulder (never covering face or subtitles!)
        if (shotId === 5 && frame < 448) {
          const bu = clamp01((frame - 401) / 46);
          fxs.push({
            key: `fx_shk_${Math.round((frame - 401) / 3)}`,
            cw: 160,
            ch: 160,
            draw: (p) => fxBurst(p, bu, "#ff5c7c"),
            x: DIMAS_HOME_POS[0] + 0.56,
            y: 1.88,
            z: DIMAS_HOME_POS[2] + 0.05,
            w: 0.42,
            h: 0.42,
            soft: true,
          });
        }
      }

      // ---- Hero 2: MBAK RINA (Hijab + 2D-welded plastic_bag, laughing & gossiping!) ----
      if (!isMacroPhone) {
        const rinaLip = speechLipAt(t, WORDS, "mbak_rina");
        const rinaBr = idleBreath(t, 22);
        const rinaBlink = blinkAt(t, 22, FPS);
        const rinaAct =
          shotId === 7
            ? poseAtBeat(t, shotStartSec, [
                { afterSec: 0, pose: "laugh_bounce", expr: "laugh" },
                { afterSec: 1.6, pose: "gossip_whisper", expr: "grin" },
              ])
            : { pose: (shotId >= 5 ? "laugh_bounce" : "gossip_whisper") as ArmPose, expr: (shotId >= 5 ? "laugh" : "smile") as Expr, squash: 0 };

        actors.push({
          key: `rina_${shotId}_${rinaAct.pose}_${rinaAct.expr ?? "grin"}_${rinaLip.mouth ?? "n"}_${rinaBlink}_${rinaBr.keyBucket}`,
          draw: (p) =>
            bodyFront(p, OUTFIT_MBAK_RINA, {
              mode: "stand",
              expr: rinaAct.expr ?? "grin",
              mouthOverride: rinaLip.speaking ? rinaLip.mouth : undefined,
              armPose: rinaAct.pose,
              prop: { kind: "plastic_bag", col: "#e05a47" },
              propHand: "left",
              blink: rinaBlink,
              tilt: rinaBr.headTilt + (rinaLip.speaking ? rinaLip.headNodDeg : 0),
              squash: rinaAct.squash,
              breath: t,
              light: lAM,
              seed: 22,
              editorial: true,
            }),
          x: MBAK_RINA_POS[0],
          y: 0,
          z: MBAK_RINA_POS[2],
          mirror: true,
          groundY: 0,
          shadow: true,
        });
      }

      // ---- Hero 3: MAS AGUNG (Warung owner, cap + apron + 2D-welded coffee/tray!) ----
      if (!isMacroPhone) {
        const agLip = speechLipAt(t, WORDS, "mas_agung");
        const agBr = idleBreath(t, 33);
        const agBlink = blinkAt(t, 33, FPS);
        const agAct =
          shotId === 9
            ? poseAtBeat(t, shotStartSec, [
                { afterSec: 0, pose: "shrug", expr: "grin" },
                { afterSec: 1.8, pose: "point", expr: "laugh" },
              ])
            : { pose: (shotId >= 18 ? "laugh_bounce" : "arms_crossed") as ArmPose, expr: (shotId >= 7 ? "grin" : "smile") as Expr, squash: 0 };

        actors.push({
          key: `agung_${shotId}_${agAct.pose}_${agAct.expr ?? "grin"}_${agLip.mouth ?? "n"}_${agBlink}_${agBr.keyBucket}`,
          draw: (p) =>
            bodyFront(p, OUTFIT_MAS_AGUNG, {
              mode: "stand",
              expr: agAct.expr ?? "grin",
              mouthOverride: agLip.speaking ? agLip.mouth : undefined,
              armPose: agAct.pose,
              prop: shotId === 9 ? { kind: "coffee" } : { kind: "tray" },
              propHand: "right",
              blink: agBlink,
              tilt: agBr.headTilt + (agLip.speaking ? agLip.headNodDeg : 0),
              squash: agAct.squash,
              breath: t,
              light: lA,
              seed: 33,
              editorial: true,
            }),
          x: MAS_AGUNG_POS[0],
          y: 0,
          z: MAS_AGUNG_POS[2],
          groundY: 0,
          shadow: true,
        });
      }

      // ---- Hero 4: BU LILIS (Warm neighbor ibu, hijab + parang dress + 2D-welded broom!) ----
      if (!isMacroPhone || shotId === 10) {
        const lilLip = speechLipAt(t, WORDS, "bu_lilis");
        const lilBr = idleBreath(t, 44);
        const lilBlink = blinkAt(t, 44, FPS);
        const lilAct =
          shotId === 11
            ? poseAtBeat(t, shotStartSec, [
                { afterSec: 0, pose: "lean_work", expr: "grin" },
                { afterSec: 1.9, pose: "shrug", expr: "laugh" },
              ])
            : { pose: "lean_work" as ArmPose, expr: (shotId >= 9 ? "grin" : "smile") as Expr, squash: 0 };

        actors.push({
          key: `lilis_${shotId}_${lilAct.pose}_${lilAct.expr ?? "grin"}_${lilLip.mouth ?? "n"}_${lilBlink}_${lilBr.keyBucket}`,
          draw: (p) =>
            bodyFront(p, OUTFIT_BU_LILIS, {
              mode: "stand",
              expr: lilAct.expr ?? "grin",
              mouthOverride: lilLip.speaking ? lilLip.mouth : undefined,
              armPose: lilAct.pose,
              prop: { kind: "broom" },
              propHand: "right",
              blink: lilBlink,
              tilt: lilBr.headTilt + (lilLip.speaking ? lilLip.headNodDeg : 0),
              squash: lilAct.squash,
              breath: t,
              light: lA,
              seed: 44,
              editorial: true,
            }),
          x: BU_LILIS_POS[0],
          y: 0,
          z: BU_LILIS_POS[2],
          groundY: 0,
          shadow: true,
        });
      }

      // ---- Hero 5: PAK RT (Peci + sarung scarf + 2D-welded coffee, exploding in Shot 18!) ----
      if (!isMacroPhone) {
        const rtLip = speechLipAt(t, WORDS, "pak_rt");
        const rtBr = idleBreath(t, 55);
        const rtBlink = blinkAt(t, 55, FPS);
        const rtPos = shotId >= 18 ? PAK_RT_ANGRY_POS : PAK_RT_POS;
        const rtAct =
          shotId === 18
            ? poseAtBeat(t, shotStartSec, [
                { afterSec: 0, pose: "point", expr: "stern" },
                { afterSec: 1.5, pose: "hands_up_shock", expr: "stern" },
              ])
            : {
                pose: (shotId === 19 ? "point" : shotId >= 16 ? "akimbo" : "arms_crossed") as ArmPose,
                expr: (shotId === 19 ? "stern" : shotId >= 16 ? "stern" : "grin") as Expr,
                squash: 0,
              };

        actors.push({
          key: `pakrt_${shotId}_${rtAct.pose}_${rtAct.expr ?? "stern"}_${rtLip.mouth ?? "n"}_${rtBlink}_${rtBr.keyBucket}`,
          draw: (p) =>
            bodyFront(p, OUTFIT_PAK_RT, {
              mode: "stand",
              expr: rtAct.expr ?? "stern",
              mouthOverride: rtLip.speaking ? rtLip.mouth : undefined,
              armPose: rtAct.pose,
              prop: shotId === 18 ? null : { kind: "coffee" },
              propHand: "left",
              blink: rtBlink,
              tilt: rtBr.headTilt + (rtLip.speaking ? rtLip.headNodDeg : 0),
              squash: rtAct.squash,
              breath: t,
              light: lAM,
              seed: 55,
              editorial: true,
            }),
          x: rtPos[0],
          y: 0,
          z: rtPos[2],
          mirror: true,
          groundY: 0,
          shadow: true,
        });

        if (shotId === 2 && frame < 190) {
          const su = clamp01((frame - 133) / 57);
          fxs.push({
            key: `fx_sp_${Math.round(frame / 4)}`,
            cw: 128,
            ch: 128,
            draw: (p) => fxSparkle(p, su, "#ffe066"),
            x: DIMAS_HOME_POS[0] + 0.52,
            y: 1.78,
            z: DIMAS_HOME_POS[2] + 0.04,
            w: 0.34,
            h: 0.34,
            soft: true,
          });
        }
      }

      // ---- 7 Animated Background Villagers (`createVillageCrowd` — parked along BOTH sidewalks, keeping center sprint lane clear!) ----
      if (!isMacroPhone) {
        const w3RunU = shotId === 3 ? clamp01((frame - 218) / 95) : shotId > 3 ? 1 : 0;
        const w3Z = -10.8 + 2.6 * w3RunU;
        const w5WalkZ = -12.5 - ((t * 0.45) % 8.5);
        const crowd = createVillageCrowd(
          [
            { id: "w1", x: -2.05, z: -8.6, expr: shotId >= 6 ? "laugh" : "smile", armPose: "gossip_whisper", prop: { kind: "plastic_bag" } },
            { id: "w2", x: 2.45, z: -7.6, expr: shotId >= 6 ? "grin" : "smile", armPose: "arms_crossed" },
            { id: "w3", x: 1.95, z: w3Z, mode: shotId === 3 && w3RunU < 0.95 ? "run" : "stand", phase: w3RunU * 3.8, expr: "shock", prop: { kind: "phone" } },
            { id: "w4", x: 2.85, z: -1.3, expr: "grin", armPose: "idle", prop: { kind: "plastic_bag", col: "#4a8c68" } },
            { id: "w5", x: -1.75, z: w5WalkZ, facing: "back", mode: "walk", phase: t * 1.15 },
            { id: "w6", x: 1.85, z: -10.4, expr: "laugh", armPose: "laugh_bounce" },
            { id: "w7", x: -1.95, z: -0.6, expr: "smile", armPose: "peek_lean", prop: { kind: "phone" } },
          ],
          t,
          lA,
          FPS,
        );
        actors.push(...crowd);
      }
    }

    stageScene(root, pool, actorsPool, fxsPool, cam, mood.lightKey, actors, fxs);
    return camSpec.look;
  };

  return { root, update };
}
