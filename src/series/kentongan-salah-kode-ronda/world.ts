// Episode #4 — "Kentongan Salah Kode Ronda" (`v3.2.0` Systemic Reality Engine Showcase).
// - Authentic `desa_lereng_gunung` street (`createVillageStreet` w/ `reserveHeroLot` -> ZERO mid-road buildings!)
// - Multi-Style Indonesian Signage (`plang_rt_rw` ONLY on Pos Ronda, `spanduk_warung` on Gerobak Nasgor,
//   `papan_kayu_cat` / `papan_kapur` / `seng_jadul` on Helmholtz cutaway plaques — ZERO cloned boards!)
// - Real 3D CC0 props (`wooden_bucket_01`, `wooden_lantern_01`, `wooden_stool_01` + tropical foliage)
// - Location B Creative 3D Cutaway (`loc_cutaway_akustik` @ z=82): `createPBRRoomShell({ roomType: "empty_shell", clockTime: "18:15" })`
//   + `createHelmholtzCutawayRig` showing live bamboo standing waves & 3 glowing Javanese kentongan codes!
// - Full 2D->3D Cast Realism: `bodyBack()` on Doni facing Pos Ronda & villagers sprinting, `attachPropToActorSocket()`
//   for 3D handheld buckets & wooden lantern, `poseAtBeat()` (<=2.0s acting beats), `groundY: 0` grounded shadows,
//   `idleBreath()` & `speechLipAt()`.
import * as THREE from "three";
import { createKampungCat, createSwayingLaundry } from "../../core/ambientLife";
import { createVillageStreet } from "../../core/architecture";
import { LoadedAssets, preloadAssetPack } from "../../core/assets";
import { createMoodAtmosphere } from "../../core/atmosphere";
import { FPS, V3, clamp01 } from "../../core/camera";
import { setCardLook } from "../../core/cardshade";
import {
  Actor,
  ActorPlace,
  Fx,
  FxPlace,
  Pool,
  SpeechCue,
  attachPropToActorSocket,
  blinkAt,
  cardLightAngle,
  idleBreath,
  locomotionPhase,
  speechLipAt,
  stageScene,
} from "../../core/cast";
import { LoadedDecalMaps, createPBRDecal, preloadDecals } from "../../core/decals";
import { createPBRRoomShell } from "../../core/dressing";
import { createOrganicBushCluster, createOrganicTreeCluster, createTropicalFrondCluster } from "../../core/foliage";
import { CC0ModelKey, pickCC0Models, placeCC0Model } from "../../core/glbRegistry";
import { createHorizonEnvironment } from "../../core/horizon";
import {
  KentonganCodeId,
  createHelmholtzCutawayRig,
  createKentonganAcousticRig,
  createNasiGorengCartRig,
} from "../../core/kentonganProps";
import { makePBRMat } from "../../core/pbr";
import { boxGeo, V } from "../../core/props";
import { StoryWorld } from "../../core/ShortComposition";
import { createRondaGuardPost } from "../../core/streetFeatures";
import {
  ArmPose,
  Expr,
  HeldProp,
  Outfit,
  SKIN_EDITORIAL,
  bodyBack,
  bodyFront,
  fxBurst,
  fxSparkle,
  poseAtBeat,
} from "../../core/toon";
import { applyPBRShotLighting, createSkyRig } from "../../core/worldHelpers";
import { BREAKDOWN_AUDIT } from "./breakdown";
import {
  POS,
  SHOTS,
  WORDS,
  buLasmiSprintPos,
  cameraAt,
  gerobakZAt,
  mbahSprintPos,
  shotLook,
} from "./story";

const EP4_CC0_KEYS: readonly CC0ModelKey[] = [
  "wooden_bucket_01",
  "wooden_lantern_01",
  "wooden_stool_01",
  "anthurium_botany_01",
  "fern_02",
  "shrub_01",
  "grass_bermuda_01",
  "boulder_01",
  "metal_trash_can",
  "water_manhole_cover",
  "utility_box_01",
  "woodenchair_01",
  "lantern_01",
];

let cachedAssets: LoadedAssets | null = null;
let cachedDecals: Record<string, LoadedDecalMaps> = {};

export async function waitForKentonganAssets(): Promise<void> {
  if (cachedAssets) return;
  const [assets, decals] = await Promise.all([
    preloadAssetPack({
      hdris: {
        dusk: "pbr/hdri/aarfontein_dusk_1k.hdr",
        sunset: "pbr/hdri/bambanani_sunset_1k.hdr",
        indoor: "pbr/hdri/comfy_cafe_1k.hdr",
      },
      pbr: [
        "concrete_moss",
        "clay_plaster",
        "clay_roof_tiles_02",
        "brown_planks_05",
        "bamboo_wall",
        "corrugated_iron",
        "brick_moss_001",
        "chipped_concrete",
        "asphalt_02",
      ],
      glbs: pickCC0Models(EP4_CC0_KEYS),
    }),
    preloadDecals(["leaking012a", "leaking017b"]),
  ]);
  cachedAssets = assets;
  cachedDecals = decals;
}

// ---- Expressive Editorial 2D Cast Outfits (4 Distinct Silhouettes & Palettes) ----
const DONI: Outfit = {
  jacket: "#385570",
  pants: "#8b7c63",
  boots: "#332c28",
  skin: SKIN_EDITORIAL,
  build: "adult",
  hat: "hair",
  hair: "#241d1c",
  hairStyle: "wavy",
  collar: "#e8e0cf",
};

const BU_LASMI: Outfit = {
  jacket: "#8f3e3b",
  pants: "#3a302c",
  boots: "#4a3326",
  skin: SKIN_EDITORIAL,
  build: "stout",
  hat: "hair",
  hair: "#231b1a",
  hairStyle: "bun",
  apron: "#d8c49e",
  pattern: "dots",
  patternCol: "#c98b5b",
};

const MBAH_RT: Outfit = {
  jacket: "#524132",
  pants: "#2d2825",
  boots: "#2c221b",
  skin: SKIN_EDITORIAL,
  build: "adult",
  hat: "peci",
  hatCol: "#1f1d24",
  hair: "#b8b4aa",
  hairStyle: "short",
  glasses: "round",
  moustache: "#dcd8ce",
  pattern: "parang",
  patternCol: "#9c7c52",
};

const MAS_JOKO: Outfit = {
  jacket: "#4c6b4b",
  pants: "#35393e",
  boots: "#2b2520",
  skin: SKIN_EDITORIAL,
  build: "adult",
  hat: "cap",
  hatCol: "#2e5c78",
  hair: "#241c1a",
  apron: "#e3dcd0",
  stubble: true,
};

type BreathPack = ReturnType<typeof idleBreath>;

const buildActor = (
  key: string,
  o: Outfit,
  pos: [number, number, number],
  light: number,
  opts: {
    back?: boolean;
    backMode?: "walk" | "stand" | "sit";
    backArm?: "idle" | "point" | "arms_up";
    expr?: Expr;
    lip?: SpeechCue;
    armPose?: ArmPose;
    mode?: "walk" | "stand" | "sit" | "crouch";
    phase?: number;
    blink?: number;
    br: BreathPack;
    facing?: -1 | 0 | 1;
    mirror?: boolean;
    prop?: HeldProp;
    propHand?: "right" | "left" | "both";
    tilt?: number;
    shockLines?: boolean;
    seed: number;
    scale?: number;
  },
): ActorPlace => ({
  key: `${key}_${opts.lip?.mouth ?? "n"}_${opts.blink ?? 0}_${opts.br.keyBucket}`,
  x: pos[0],
  y: pos[1],
  z: pos[2],
  groundY: 0,
  mirror: opts.mirror ?? false,
  scale: opts.scale ?? 1.0,
  shadow: true,
  shadowSize: 1.02,
  draw: (p) => {
    if (opts.back) {
      bodyBack(p, o, {
        mode: opts.backMode ?? "stand",
        armPose: opts.backArm ?? "idle",
        phase: opts.phase ?? 0,
        breath: opts.br.breath,
        tilt: (opts.tilt ?? 0) + opts.br.tilt,
        light,
        seed: opts.seed,
        editorial: true,
      });
    } else {
      bodyFront(p, o, {
        mode: opts.mode ?? "stand",
        expr: opts.expr ?? "neutral",
        mouthOverride: opts.lip?.mouth,
        armPose: opts.armPose ?? "idle",
        phase: opts.phase ?? 0,
        blink: opts.blink ?? 0,
        breath: opts.br.breath,
        headTilt: (opts.lip?.headNodDeg ?? 0) + opts.br.headTilt,
        tilt: (opts.tilt ?? 0) + opts.br.tilt,
        wave: opts.lip?.speaking ? opts.lip.gestureWave : undefined,
        facing: opts.facing ?? 0,
        prop: opts.prop ?? null,
        propHand: opts.propHand ?? "right",
        shockLines: opts.shockLines ?? false,
        light,
        seed: opts.seed,
        editorial: true,
      });
    }
  },
});

export function createKentonganWorld(): StoryWorld {
  setCardLook("editorial");
  const assets: LoadedAssets = cachedAssets ?? { hdris: {}, pbr: {}, glbs: {} };
  const root = new THREE.Group();
  const skyRig = createSkyRig(root);

  // ---- LOCATION A: `loc_pos_ronda_lereng` (Desa Lereng Gunung, Senja `dusk_twilight`) ----
  const locA = new THREE.Group();
  const horizonA = createHorizonEnvironment({
    key: "kskr_hz",
    biome: "forest_valley",
    assets,
    outerRadius: 220,
    center: [0, 0, -4],
  });
  locA.add(horizonA);

  // Modular mountain-slope street with RESERVED RIGHT ROADSIDE LOT for Pos Ronda (ZERO mid-road building!)
  const street = createVillageStreet({
    key: "kskr_st",
    archetype: "desa_lereng_gunung",
    assets,
    seed: 404,
    lengthM: 48,
    alleyWidthM: 4.0,
    withDrainGutter: true,
    nightLampsOn: true,
    reserveHeroLot: { side: "right", z: -4.2, width: 6.2 },
  });
  locA.add(street.group);

  // Concrete stone stepping apron connecting gutter footbridge cleanly to Pos Ronda plinth
  const apronMat = makePBRMat({ key: "kskr_apr", color: "#969082", roughness: 0.9 });
  const apron = new THREE.Mesh(boxGeo(V(2.68, 0.0, -5.6), V(3.72, 0.06, -2.8), 0, true), apronMat);
  apron.receiveShadow = true;
  locA.add(apron);

  // Hero Pos Ronda RT 04 on reserved right roadside lot (`plang_rt_rw` ONLY here, `withBuiltInKentongan: false`!)
  const posRonda = createRondaGuardPost({
    key: "kskr_ronda",
    assets,
    title: "POS RONDA RT 04",
    subtitle: "DESA LERENG • JAGA MALAM",
    woodCol: "#6d4c32",
    roofCol: "#8f4d36",
    accentCol: "#2d4f40",
    signStyle: "plang_rt_rw",
    withBuiltInKentongan: false,
  });
  posRonda.group.position.set(POS.posRonda[0], 0, POS.posRonda[2]);
  posRonda.group.rotation.y = -Math.PI / 2;
  posRonda.setLampOn(true);
  locA.add(posRonda.group);

  // Brand-new sculpted Animated Bamboo Kentongan knotted solidly under Pos Ronda front timber beam!
  const kentonganRig = createKentonganAcousticRig({
    key: "kskr_hero_kt",
    bambooCol: "#c2a25c",
    ropeLen: 0.36,
    withStand: false,
  });
  kentonganRig.group.position.set(0.82, 1.56, 0.92);
  kentonganRig.group.userData.mountedOn = "pos_ronda_beam";
  posRonda.group.add(kentonganRig.group);

  // Pos Ronda authentic CC0 props (strictly grounded on deck y=0.44 or ground y=0, ZERO collisions!)
  if (assets.glbs.wooden_lantern_01) {
    const deckLantern = placeCC0Model(assets.glbs.wooden_lantern_01, {
      pos: [-0.88, 0.44, 0.58],
      targetHeight: 0.38,
      rotY: 0.4,
      snapToFloor: false,
    });
    deckLantern.userData.mountedOn = "pos_ronda_deck";
    posRonda.group.add(deckLantern);
  }
  if (assets.glbs.wooden_stool_01) {
    locA.add(
      placeCC0Model(assets.glbs.wooden_stool_01, {
        pos: [3.25, 0, -6.15],
        targetHeight: 0.48,
        rotY: 0.5,
      }),
    );
  }
  if (assets.glbs.wooden_bucket_01) {
    locA.add(
      placeCC0Model(assets.glbs.wooden_bucket_01, {
        pos: [3.35, 0, -2.05],
        targetHeight: 0.38,
        rotY: 0.8,
      }),
    );
  }

  // Brand-new sculpted Mas Joko Fried-Rice Cart (`spanduk_warung` cloth banner — NEVER green-white clone!)
  const gerobak = createNasiGorengCartRig({
    key: "kskr_ng",
    assets,
    title: "NASI GORENG MAS JOKO",
    subtitle: "PEDAS MANIS • BUKA SENJA",
    signStyle: "spanduk_warung",
  });
  gerobak.group.position.set(POS.gerobakFar[0], 0, POS.gerobakFar[2]);
  gerobak.group.rotation.y = Math.PI * 0.32;
  gerobak.setLampOn(true);
  locA.add(gerobak.group);

  // Rich mountain-slope tropical vegetation framing the misty lane + mountain boulders
  locA.add(
    createOrganicTreeCluster([
      { pos: [-8.5, 0, -14], scale: 1.25, rotY: 0.4 },
      { pos: [9.2, 0, -13], scale: 1.32, rotY: 1.7 },
      { pos: [-9.4, 0, -2], scale: 1.28, rotY: 2.5 },
      { pos: [9.8, 0, 2.5], scale: 1.2, rotY: 0.9 },
      { pos: [-8.2, 0, 9.5], scale: 1.3, rotY: 1.9 },
      { pos: [8.8, 0, -22], scale: 1.45, rotY: 0.3 },
      { pos: [-7.6, 0, -24], scale: 1.4, rotY: 2.8 },
    ]),
    createOrganicBushCluster([
      { pos: [3.35, 0, -7.8], scale: 0.95 },
      { pos: [-3.15, 0, -6.5], scale: 0.85 },
      { pos: [3.5, 0, 1.4], scale: 0.9 },
      { pos: [-3.2, 0, 3.2], scale: 0.82 },
    ]),
    createTropicalFrondCluster([
      { pos: [3.55, 0, -2.55], rotY: 0.4, scale: 0.9 },
      { pos: [-3.1, 0, -2.4], rotY: -0.8, scale: 0.85 },
      { pos: [3.6, 0, -5.9], rotY: 1.2, scale: 0.92 },
    ]),
  );

  if (assets.glbs.boulder_01) {
    locA.add(placeCC0Model(assets.glbs.boulder_01, { pos: [3.65, 0, -0.6], targetHeight: 0.55, rotY: 1.1 }));
    locA.add(placeCC0Model(assets.glbs.boulder_01, { pos: [-3.35, 0, -9.4], targetHeight: 0.62, rotY: 2.3 }));
  }
  if (assets.glbs.shrub_01) {
    locA.add(placeCC0Model(assets.glbs.shrub_01, { pos: [3.2, 0, 2.2], targetHeight: 0.65, rotY: 0.5 }));
  }
  if (assets.glbs.grass_bermuda_01) {
    for (const [gx, gz] of [[2.85, -1.3], [-2.55, -0.9], [2.95, -6.8], [-2.6, -4.8]] as const) {
      locA.add(placeCC0Model(assets.glbs.grass_bermuda_01, { pos: [gx, 0, gz], targetHeight: 0.24, rotY: gx * 2 }));
    }
  }

  // AmbientCG authentic moisture decals on concrete curbs / plaster walls (ZERO highway crosswalk strips!)
  if (cachedDecals.leaking012a) {
    locA.add(
      createPBRDecal(cachedDecals.leaking012a, {
        pos: [-4.12, 0.85, -2.8],
        rot: [0, Math.PI / 2, 0],
        width: 1.35,
        height: 1.25,
        opacity: 0.52,
      }),
    );
  }
  if (cachedDecals.leaking017b) {
    locA.add(
      createPBRDecal(cachedDecals.leaking017b, {
        pos: [4.12, 0.78, 1.4],
        rot: [0, -Math.PI / 2, 0],
        width: 1.4,
        height: 1.1,
        opacity: 0.48,
      }),
    );
  }

  // Living Kampung Details: Textured PBR tabby cat perched neatly beside Pos Ronda + high laundry line clear of S1 crane!
  const cat = createKampungCat({ key: "kskr_cat", furCol: "#c47131", stripeCol: "#ece0c8" });
  cat.group.position.set(3.25, 0, -5.55);
  cat.group.rotation.y = -1.1;
  locA.add(cat.group);

  const laundry = createSwayingLaundry({
    key: "kskr_ld",
    from: [-4.05, 3.85, -9.8],
    to: [4.05, 3.85, -10.4],
    sag: 0.42,
  });
  locA.add(laundry.group);

  // Dusk village atmosphere (subtle mountain mist + warm fireflies + wok steam around gerobak)
  const atmoA = createMoodAtmosphere(
    locA,
    { x: [-5.5, 5.5], y: [0.2, 3.4], z: [-16, 6] },
    [
      { kind: "ground_mist", count: 14, color: "#e5cdb4", opacity: 0.14, size: 4.5, minY: 0.2, maxY: 1.4 },
      { kind: "fireflies", count: 18, color: "#ffe28a", opacity: 0.65, size: 0.055, minY: 0.7, maxY: 3.1 },
      { kind: "steam", count: 8, color: "#f5eee0", opacity: 0.26, size: 0.26, minY: 1.25, maxY: 2.4 },
    ],
    {
      steamOrigin: [POS.gerobakNear[0] - 0.2, 1.28, POS.gerobakNear[2]],
      minCamDist: 1.6,
    },
  );

  // Socket-Attached 3D Handheld CC0 Props (`wooden_bucket_01` for Bu Lasmi, Mas Joko & Mbah RT; `wooden_lantern_01` for Mbah RT!)
  const heldBucketLasmi = assets.glbs.wooden_bucket_01
    ? placeCC0Model(assets.glbs.wooden_bucket_01, { pos: [0, 0, 0], targetHeight: 0.34, snapToFloor: false })
    : new THREE.Group();
  heldBucketLasmi.visible = false;
  locA.add(heldBucketLasmi);

  const heldLanternMbah = assets.glbs.wooden_lantern_01
    ? placeCC0Model(assets.glbs.wooden_lantern_01, { pos: [0, 0, 0], targetHeight: 0.34, snapToFloor: false })
    : new THREE.Group();
  heldLanternMbah.visible = false;
  locA.add(heldLanternMbah);

  const heldBucketMbah = assets.glbs.wooden_bucket_01
    ? placeCC0Model(assets.glbs.wooden_bucket_01, { pos: [0, 0, 0], targetHeight: 0.34, snapToFloor: false })
    : new THREE.Group();
  heldBucketMbah.visible = false;
  locA.add(heldBucketMbah);

  const heldBucketJoko = assets.glbs.wooden_bucket_01
    ? placeCC0Model(assets.glbs.wooden_bucket_01, { pos: [0, 0, 0], targetHeight: 0.34, snapToFloor: false })
    : new THREE.Group();
  heldBucketJoko.visible = false;
  locA.add(heldBucketJoko);

  root.add(locA);

  // ---- LOCATION B: `loc_cutaway_akustik` (Studio Workshop Cutaway Helmholtz @ z=82, empty_shell!) ----
  const locB = new THREE.Group();
  const studioShell = createPBRRoomShell({
    key: "kskr_cut",
    assets,
    zOffset: 78,
    roomType: "empty_shell",
    clockTime: "18:15",
    artTheme: "mountain_dawn",
    wallCol: "#dfd5c3",
    wainscotCol: "#3c5446",
  });
  locB.add(studioShell);

  // Hero 3D Helmholtz Resonator Cutaway + 3 Glowing Carved Signal-Code Plaques (`MALING`, `DARA MULUK`, `TITIR`)
  const helmholtzRig = createHelmholtzCutawayRig({ key: "kskr_hc" });
  helmholtzRig.group.position.set(0, 0, 81.4);
  locB.add(helmholtzRig.group);

  // Authentic Workshop CC0 Dressing (zero double-stacked living-room clutter, all grounded at y=0!)
  if (assets.glbs.wooden_stool_01) {
    locB.add(placeCC0Model(assets.glbs.wooden_stool_01, { pos: [-2.05, 0, 81.1], targetHeight: 0.48, rotY: 0.4 }));
  }
  if (assets.glbs.wooden_bucket_01) {
    locB.add(placeCC0Model(assets.glbs.wooden_bucket_01, { pos: [2.05, 0, 81.1], targetHeight: 0.4, rotY: -0.6 }));
  }
  if (assets.glbs.wooden_lantern_01) {
    const stLant = placeCC0Model(assets.glbs.wooden_lantern_01, {
      pos: [-2.05, 0.48, 81.1],
      targetHeight: 0.34,
      rotY: 0.2,
      snapToFloor: false,
    });
    stLant.userData.mountedOn = "studio_stool_l";
    locB.add(stLant);
  }
  if (assets.glbs.anthurium_botany_01) {
    locB.add(placeCC0Model(assets.glbs.anthurium_botany_01, { pos: [2.15, 0, 79.35], targetHeight: 0.72, rotY: 0.9 }));
  }
  if (assets.glbs.fern_02) {
    locB.add(placeCC0Model(assets.glbs.fern_02, { pos: [-2.25, 0, 79.45], targetHeight: 0.56, rotY: 1.5 }));
  }
  // Dedicated warm studio key & cavity accent light so the hollow bamboo interior pops dramatically!
  const studioKey = new THREE.PointLight("#ffdfb0", 6.2, 11, 1.3);
  studioKey.position.set(0.4, 2.75, 83.2);
  const cavityGlow = new THREE.PointLight("#ffd070", 2.8, 4.5, 1.4);
  cavityGlow.position.set(0, 1.15, 81.65);
  locB.add(studioKey, cavityGlow);

  const atmoB = createMoodAtmosphere(
    locB,
    { x: [-2.6, 2.4], y: [0.5, 3.0], z: [79.2, 85.4] },
    [{ kind: "sunlit_dust", count: 16, color: "#fff0cc", opacity: 0.16, size: 0.015, minY: 0.6, maxY: 2.9 }],
    { minCamDist: 1.85 },
  );
  root.add(locB);

  // ---- Dynamic 2D Editorial Cast & Comic FX Pool ----
  const pool = new Pool();
  const actorsPool: Actor[] = [];
  const fxsPool: Fx[] = [];
  const camRight = new THREE.Vector3();

  const update = (
    shotId: number,
    f: number,
    cam: THREE.PerspectiveCamera,
    scene: THREE.Scene,
    gl?: THREE.WebGLRenderer,
  ): V3 => {
    const t = f / FPS;
    const shot = SHOTS.find((s) => s.id === shotId) ?? SHOTS[0];
    const inCutaway = shot.scene === "loc_cutaway_akustik";
    locA.visible = !inCutaway;
    locB.visible = inCutaway;

    const c = cameraAt(shotId, f);
    cam.position.set(c.pos[0], c.pos[1], c.pos[2]);
    cam.fov = c.fov;
    cam.lookAt(c.look[0], c.look[1], c.look[2]);
    if (c.roll) cam.rotateZ(c.roll);
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();

    // Apply orthogonal synthesized MoodRecipe PBR lighting + HDRI environment
    const moodRec = BREAKDOWN_AUDIT.synthesizedMoods[shotId];
    const hdriKey = inCutaway ? "indoor" : "dusk";
    const sunDir = applyPBRShotLighting(skyRig, shotId, shot.light, c, cam, scene, {
      gl,
      hdriKey,
      hdriTex: assets.hdris[hdriKey] ?? assets.hdris.dusk ?? null,
      sunAz: shot.sunAz,
      sunEl: shot.sunEl,
      profileOverride: moodRec?.profile,
    });

    camRight.setFromMatrixColumn(cam.matrixWorld, 0).normalize();
    const lAng = cardLightAngle(sunDir, camRight, false);
    const lAngMir = cardLightAngle(sunDir, camRight, true);

    // Move Mas Joko's fried-rice cart smoothly along its chronological timeline
    const gz = gerobakZAt(f);
    gerobak.group.position.set(POS.gerobakFar[0], 0, gz);
    gerobak.group.rotation.y = f >= 1804 ? Math.PI * 0.34 : Math.PI * 0.42;

    // Drive Bamboo Kentongan strike physics synced tightly to audio_plan.json timestamps!
    let strikeHit = 0;
    let strikePhase = 0;
    if (t >= 0.55 && t <= 2.25) {
      strikeHit = 0.65;
      strikePhase = (t - 0.55) * 1.4;
    } else if (t >= 6.35 && t <= 7.6) {
      strikeHit = 0.9;
      strikePhase = (t - 6.35) * 5.2;
    } else if (t >= 18.12 && t <= 22.1) {
      strikeHit = 1.0;
      strikePhase = (t - 18.12) * 5.6;
    } else if (t >= 62.05 && t <= 62.75) {
      strikeHit = 0.38;
      strikePhase = (t - 62.05) * 1.2;
    }
    kentonganRig.setStrike(strikeHit, strikePhase);

    // Drive Location B Helmholtz Cutaway & glowing Javanese code plaques synced to Mbah RT's dialogue!
    if (inCutaway) {
      let activeCode: KentonganCodeId = "helmholtz";
      if (f >= 1560 && f < 1635) activeCode = "maling_2";
      else if (f >= 1635 && f < 1695) activeCode = "dara_muluk";
      else if (f >= 1695) activeCode = "titir";
      helmholtzRig.update(t, activeCode);
      atmoB.update(t, cam.position);
    } else {
      cat.update(t);
      laundry.update(t);
      atmoA.update(t, cam.position);
    }

    // Reset socketed handheld 3D props before per-shot assignment
    heldBucketLasmi.visible = false;
    heldLanternMbah.visible = false;
    heldBucketMbah.visible = false;
    heldBucketJoko.visible = false;

    // Phonetic lip-sync & continuous idle breath
    const lipDoni = speechLipAt(t, WORDS, "doni");
    const lipLasmi = speechLipAt(t, WORDS, "bu_lasmi");
    const lipMbah = speechLipAt(t, WORDS, "mbah_rt");
    const lipJoko = speechLipAt(t, WORDS, "mas_joko");

    const brDoni = idleBreath(t, 1);
    const brLasmi = idleBreath(t, 2);
    const brMbah = idleBreath(t, 3);
    const brJoko = idleBreath(t, 4);

    const actList: ActorPlace[] = [];
    const fxList: FxPlace[] = [];

    if (inCutaway) {
      // Location B: Mbah RT appears in Beats 14–16 explaining the 3 glowing traditional codes!
      if (shotId >= 14) {
        const mbBeat = poseAtBeat(
          t,
          SHOTS[13].a / FPS,
          [
            { afterSec: 0.0, pose: "point", expr: "smug" },
            { afterSec: 2.0, pose: "two_hand_hold", expr: "stern" },
            { afterSec: 4.1, pose: "point", expr: "stern" },
            { afterSec: 6.2, pose: "akimbo", expr: "shock" },
            { afterSec: 8.2, pose: "point", expr: "shock" },
          ],
          "point",
        );
        actList.push(
          buildActor(`mbah_cut_${shotId}_${mbBeat.pose}`, MBAH_RT, POS.mbahCutaway, lAng, {
            expr: mbBeat.expr ?? "stern",
            lip: lipMbah,
            armPose: mbBeat.pose,
            blink: blinkAt(t, 3),
            br: brMbah,
            facing: 1,
            seed: 31,
          }),
        );
      }
    } else {
      // ---- LOCATION A CAST STAGING BY BEAT ----
      if (shotId <= 4) {
        // Beats 1–4: Doni neutral in Hook (Beats 1-2), hungry in Setup (Beat 3), plotting in Dialogue (Beat 4)!
        const dBeat =
          shotId <= 2
            ? { pose: "idle" as ArmPose, expr: "neutral" as Expr }
            : poseAtBeat(
                t,
                shotId === 4 ? SHOTS[3].a / FPS : SHOTS[2].a / FPS,
                shotId === 4
                  ? [
                      { afterSec: 0.0, pose: "peek_lean", expr: "neutral" },
                      { afterSec: 1.75, pose: "point", expr: "grin" },
                    ]
                  : [
                      { afterSec: 0.0, pose: "idle", expr: "pained" },
                      { afterSec: 2.0, pose: "peek_lean", expr: "neutral" },
                      { afterSec: 4.0, pose: "head_scratch", expr: "nervous" },
                    ],
                "idle",
              );
        actList.push(
          buildActor(`doni_s${shotId}_${dBeat.pose}`, DONI, POS.doniIdle, lAngMir, {
            expr: dBeat.expr ?? "neutral",
            lip: lipDoni,
            armPose: dBeat.pose,
            blink: blinkAt(t, 1),
            br: brDoni,
            facing: -1,
            mirror: true,
            seed: 11,
          }),
        );
        // Mas Joko visible glowing far down the mountain lane behind his gerobak!
        actList.push(
          buildActor("joko_far", MAS_JOKO, [POS.masJokoFar[0] + 0.15, 0, gz - 0.55], lAng, {
            expr: "smile",
            armPose: "lean_work",
            blink: blinkAt(t, 4),
            br: brJoko,
            facing: 1,
            seed: 41,
          }),
        );
      } else if (shotId === 5) {
        // Beat 5: Doni uses `bodyBack()` facing Pos Ronda furiously hammering TITIR!
        const swingUp = Math.sin((t - 18.12) * 18) > 0;
        actList.push(
          buildActor(`doni_strike_${swingUp ? "u" : "d"}`, DONI, POS.doniStrike, lAng, {
            back: true,
            backMode: "stand",
            backArm: swingUp ? "arms_up" : "point",
            br: brDoni,
            tilt: swingUp ? 5 : -3,
            seed: 11,
          }),
        );
        const bu = ((t - 18.12) * 2.4) % 1;
        fxList.push({
          key: `fx_titir_${Math.round(bu * 12)}`,
          cw: 220,
          ch: 220,
          draw: (p) => fxBurst(p, bu, "#ffd46a", 10),
          x: POS.kentongan[0] - 0.16,
          y: POS.kentongan[1] + 0.08,
          z: POS.kentongan[2],
          w: 0.72,
          h: 0.72,
          soft: true,
        });
      } else if (shotId === 6) {
        // Beat 6: Bu Lasmi bursts out in panic holding 3D CC0 `wooden_bucket_01` attached to right hand socket!
        const lBeat = poseAtBeat(
          t,
          SHOTS[5].a / FPS,
          [
            { afterSec: 0.0, pose: "hands_up_shock", expr: "shock" },
            { afterSec: 1.7, pose: "point", expr: "stern" },
          ],
          "hands_up_shock",
        );
        actList.push(
          buildActor(`lasmi_s6_${lBeat.pose}`, BU_LASMI, POS.buLasmiDoor, lAng, {
            expr: lBeat.expr ?? "shock",
            lip: lipLasmi,
            armPose: lBeat.pose,
            blink: blinkAt(t, 2),
            br: brLasmi,
            facing: 1,
            shockLines: t < SHOTS[5].a / FPS + 1.4,
            prop: { kind: "flashlight", on: true },
            propHand: "left",
            seed: 21,
          }),
        );
        heldBucketLasmi.visible = true;
        attachPropToActorSocket(heldBucketLasmi, POS.buLasmiDoor, "rightHand", cam, {
          forwardOffset: 0.14,
        });
      } else if (shotId === 7) {
        // Beat 7: Bu Lasmi & Mbah RT sprint down the street AWAY from camera using `bodyBack()` + lowered-hand 3D bucket & lantern!
        const uRun = clamp01((f - 773) / 118);
        const lMove = locomotionPhase([-0.85, 2.2], [0.72, -2.35], uRun, 1.05);
        const mMove = locomotionPhase([0.95, 1.9], [1.68, -2.95], uRun, 1.15);
        const [bx, bz] = buLasmiSprintPos(f);
        const [mx, mz] = mbahSprintPos(f);

        actList.push(
          buildActor(`lasmi_run_${Math.round(lMove.phase * 8)}`, BU_LASMI, [bx, 0, bz], lAng, {
            back: true,
            backMode: "walk",
            backArm: "point",
            phase: lMove.phase,
            br: brLasmi,
            tilt: 6,
            seed: 21,
          }),
          buildActor(`mbah_run_${Math.round(mMove.phase * 8)}`, MBAH_RT, [mx, 0, mz], lAng, {
            back: true,
            backMode: "walk",
            backArm: "point",
            phase: mMove.phase,
            br: brMbah,
            tilt: 5,
            seed: 31,
          }),
          buildActor("doni_wait_s7", DONI, POS.doniConfront, lAngMir, {
            expr: "shock",
            armPose: "hands_up_shock",
            blink: blinkAt(t, 1),
            br: brDoni,
            facing: -1,
            mirror: true,
            seed: 11,
          }),
        );
        heldBucketLasmi.visible = true;
        attachPropToActorSocket(heldBucketLasmi, [bx, 0, bz], "rightHand", cam, { forwardOffset: 0.12, handY: 0.78, handX: 0.36 });
        heldLanternMbah.visible = true;
        attachPropToActorSocket(heldLanternMbah, [mx, 0, mz], "leftHand", cam, { forwardOffset: 0.12, handY: 0.82, handX: 0.36 });
      } else if (shotId >= 8 && shotId <= 10) {
        // Beats 8–10: Mbah RT sets his lantern on the curb & confronts Doni; Doni points straight at Mas Joko's cart!
        const mBeat = poseAtBeat(
          t,
          SHOTS[7].a / FPS,
          [
            { afterSec: 0.0, pose: "akimbo", expr: "stern" },
            { afterSec: 1.6, pose: "point", expr: "stern" },
            { afterSec: 3.5, pose: "arms_crossed", expr: "stern" },
            { afterSec: 5.5, pose: "facepalm", expr: "pained" },
          ],
          "akimbo",
        );
        const dBeat = poseAtBeat(
          t,
          SHOTS[8].a / FPS,
          [
            { afterSec: 0.0, pose: "point", expr: "neutral" },
            { afterSec: 2.1, pose: "shrug", expr: "nervous" },
            { afterSec: 3.9, pose: "head_scratch", expr: "nervous" },
          ],
          "point",
        );
        actList.push(
          buildActor(`mbah_c_${mBeat.pose}`, MBAH_RT, POS.mbahConfront, lAng, {
            expr: mBeat.expr ?? "stern",
            lip: lipMbah,
            armPose: mBeat.pose,
            blink: blinkAt(t, 3),
            br: brMbah,
            facing: 1,
            seed: 31,
          }),
          buildActor(`doni_c_${dBeat.pose}`, DONI, POS.doniConfront, lAngMir, {
            expr: dBeat.expr ?? "nervous",
            lip: lipDoni,
            armPose: dBeat.pose,
            blink: blinkAt(t, 1),
            br: brDoni,
            facing: -1,
            mirror: true,
            seed: 11,
          }),
        );
        if (shotId === 8 || shotId === 9) {
          actList.push(
            buildActor("joko_approach", MAS_JOKO, [POS.masJokoFar[0] + 0.15, 0, gz - 0.55], lAng, {
              expr: "neutral",
              armPose: "lean_work",
              blink: blinkAt(t, 4),
              br: brJoko,
              facing: 1,
              seed: 41,
            }),
          );
        }
        // Mbah RT's lantern rests grounded on the curb beside him during confrontation (ZERO floating!)
        heldLanternMbah.visible = true;
        heldLanternMbah.position.set(1.22, 0.17, -2.75);
        heldLanternMbah.rotation.set(0, 0.35, 0);
      } else if (shotId === 17) {
        // Beat 17: Next dusk — Doni gingerly tiptoe-taps kentongan ONCE with clear reaching arm!
        const dBeat = poseAtBeat(
          t,
          SHOTS[16].a / FPS,
          [
            { afterSec: 0.0, pose: "peek_lean", expr: "nervous" },
            { afterSec: 1.8, pose: "point", expr: "nervous" },
            { afterSec: 3.6, pose: "peek_lean", expr: "smile" },
          ],
          "peek_lean",
        );
        actList.push(
          buildActor(`doni_s17_${dBeat.pose}`, DONI, POS.doniIdle, lAngMir, {
            expr: dBeat.expr ?? "nervous",
            armPose: dBeat.pose,
            blink: blinkAt(t, 1),
            br: brDoni,
            facing: 1,
            seed: 11,
          }),
        );
        if (t >= 62.05 && t <= 62.85) {
          const su = clamp01((t - 62.05) / 0.8);
          fxList.push({
            key: `fx_soft_tap_${Math.round(su * 12)}`,
            cw: 180,
            ch: 180,
            draw: (p) => fxSparkle(p, su, "#ffe7a3"),
            x: POS.kentongan[0] - 0.14,
            y: POS.kentongan[1] + 0.06,
            z: POS.kentongan[2],
            w: 0.48,
            h: 0.48,
            soft: true,
          });
        }
      } else if (shotId === 18) {
        // Beat 18: Mas Joko answers cleanly from wok side of glowing fried-rice cart hoisting a 3D wooden water bucket!
        const jBeat = poseAtBeat(
          t,
          SHOTS[17].a / FPS,
          [
            { afterSec: 0.0, pose: "laugh_bounce", expr: "grin" },
            { afterSec: 2.0, pose: "point", expr: "laugh" },
          ],
          "laugh_bounce",
        );
        const jPos: [number, number, number] = [POS.masJokoNear[0] + 0.14, 0, POS.masJokoNear[2] + 0.71];
        actList.push(
          buildActor(`joko_s18_${jBeat.pose}`, MAS_JOKO, jPos, lAng, {
            expr: jBeat.expr ?? "grin",
            lip: lipJoko,
            armPose: jBeat.pose,
            blink: blinkAt(t, 4),
            br: brJoko,
            facing: 1,
            seed: 41,
          }),
        );
        heldBucketJoko.visible = true;
        attachPropToActorSocket(heldBucketJoko, jPos, "rightHand", cam, { forwardOffset: 0.16, handY: 1.08, handX: 0.36 });
      } else {
        // Beat 19: Comic Finale — Doni facepalms by Pos Ronda while Mbah RT, Bu Lasmi & Mas Joko ALL raise wooden buckets!
        const dFin = poseAtBeat(
          t,
          SHOTS[18].a / FPS,
          [
            { afterSec: 0.0, pose: "shrug", expr: "nervous" },
            { afterSec: 2.0, pose: "facepalm", expr: "pained" },
          ],
          "facepalm",
        );
        const mFin = poseAtBeat(
          t,
          SHOTS[18].a / FPS,
          [
            { afterSec: 0.0, pose: "point", expr: "smug" },
            { afterSec: 2.0, pose: "laugh_bounce", expr: "grin" },
          ],
          "point",
        );
        const jPos: [number, number, number] = [POS.masJokoNear[0] + 0.14, 0, POS.masJokoNear[2] + 0.71];
        actList.push(
          buildActor(`doni_fin_${dFin.pose}`, DONI, POS.doniIdle, lAngMir, {
            expr: dFin.expr ?? "nervous",
            armPose: dFin.pose,
            blink: blinkAt(t, 1),
            br: brDoni,
            facing: -1,
            mirror: true,
            seed: 11,
          }),
          buildActor(`mbah_fin_${mFin.pose}`, MBAH_RT, POS.mbahConfront, lAng, {
            expr: mFin.expr ?? "grin",
            armPose: mFin.pose,
            blink: blinkAt(t, 3),
            br: brMbah,
            facing: 1,
            seed: 31,
          }),
          buildActor("lasmi_fin", BU_LASMI, POS.buLasmiFinale, lAng, {
            expr: "grin",
            armPose: "point",
            blink: blinkAt(t, 2),
            br: brLasmi,
            facing: 1,
            seed: 21,
          }),
          buildActor("joko_fin", MAS_JOKO, jPos, lAng, {
            expr: "laugh",
            armPose: "laugh_bounce",
            blink: blinkAt(t, 4),
            br: brJoko,
            facing: 1,
            seed: 41,
          }),
        );
        heldBucketLasmi.visible = true;
        attachPropToActorSocket(heldBucketLasmi, POS.buLasmiFinale, "rightHand", cam, { forwardOffset: 0.14, handY: 1.08, handX: 0.36 });
        heldBucketMbah.visible = true;
        attachPropToActorSocket(heldBucketMbah, POS.mbahConfront, "rightHand", cam, { forwardOffset: 0.14, handY: 1.08, handX: 0.36 });
        heldBucketJoko.visible = true;
        attachPropToActorSocket(heldBucketJoko, jPos, "rightHand", cam, { forwardOffset: 0.16, handY: 1.08, handX: 0.36 });
      }
    }

    stageScene(root, pool, actorsPool, fxsPool, cam, shot.light, actList, fxList);
    return shotLook(c);
  };

  return { root, update };
}
