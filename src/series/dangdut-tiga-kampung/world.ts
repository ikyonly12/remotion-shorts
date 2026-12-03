// Dangdut Tiga Kampung — World (v3.3).
// Gang Padat Kota x Dusk Twilight: hajatan Pak RT at dusk sliding into night,
// sound travelling down the gang to Kampung Sebelah, plus the isolated 3D
// temperature-inversion cutaway chamber (z = 140).
//
// TIMING STATUS — CAMERA NOW WIRED TO `story.ts`:
// `story.ts` has landed with the final `SHOTS` table (20 shots, 2053f),
// `cameraFor()` / `evalCam()`, `SHOT_BEATS`, `KICKS` and `DOF_STOPS`.
// This world therefore drives its camera + lighting from the dynamic
// `story.ts` camera (via `cameraFor(shotId, f)` + final `KICKS`), while
// acting and prop animation still run from absolute time `t = f / FPS`
// with pose cycles <= 1.7 s (L005: nobody frozen > 2.5 s). `story.ts`
// will later replace the absolute-time pose cycles with word-timed
// `speechLipAt` lipsync and shot-relative `poseAtBeat` steps — the hero
// builders, rigs and landmark constants in this file are already final
// and must not move.
import * as THREE from "three";
import { LoadedAssets, preloadAssetPack } from "../../core/assets";
import { createVillageStreet, createDetailedBirdcage } from "../../core/architecture";
import { createKampungCat, createSwayingLaundry } from "../../core/ambientLife";
import { createCatenaryCable, createMoodAtmosphere } from "../../core/atmosphere";
import {
  Actor,
  ActorPlace,
  Fx,
  Pool,
  blinkAt,
  cardLightAngle,
  createVillageCrowd,
  idleBreath,
  stageScene,
} from "../../core/cast";
import { LoadedDecalMaps, createPBRDecal, preloadDecals } from "../../core/decals";
import { createStreetClutterCluster } from "../../core/dressing";
import { NOINK } from "../../core/ink";
import { createHorizonEnvironment } from "../../core/horizon";
import { CC0_MODELS, placeCC0Model } from "../../core/glbRegistry";
import { createInversionCutawayRig } from "../../core/inversionCutaway";
import { LightKey } from "../../core/lights";
import { makePBRMat } from "../../core/pbr";
import { createPBRSignPost } from "../../core/pbrProps";
import { createStringBokehLights } from "../../core/practicals";
import { ctex } from "../../core/paint";
import { synthesizeMoodRecipe } from "../../core/sceneBlueprint";
import { signBoardTex } from "../../core/textures";
import {
  ArmPose,
  Expr,
  HeldProp,
  Outfit,
  Pen,
  bodyBack,
  bodyFront,
  bodySide,
  poseAtBeat,
} from "../../core/toon";
import { createMotorbikeRig } from "../../core/vehicles";
import { createToaSpeakerPole } from "../../core/warungAudioProps";
import { applyPBRShotLighting, createSkyRig } from "../../core/worldHelpers";
import { StoryWorld } from "../../core/ShortComposition";
import { Cam, FPS, V3, evalKicks } from "../../core/camera";
import {
  CUTAWAY_ORIGIN,
  GAPURA_Z,
  GOAT_POS,
  PAK_RT_BASE,
  SPEAKER_POS,
  STORY_BEATS,
  TOA_POS,
  WARGA2_BASE,
  WARGA2_TENT_BASE,
  WARGA_LEAD_BASE,
} from "./breakdown";
import { cameraFor, KICKS } from "./story";

// ---------------------------------------------------------------------------
// Cast outfits — Pak RT must read instantly as the host; the crowd generator
// is fed these via `avoidOutfits` + `excludeKeys` so no villager clones him
// (ep05 feedback: crowd dedup). Narrator has no on-screen body (voice only).
// ---------------------------------------------------------------------------
const OUTFIT_PAK_RT: Outfit = {
  jacket: "#7a2e2e",
  pattern: "parang",
  patternCol: "#d9a24e",
  collar: "#e2d5bd",
  pants: "#2e2a26",
  boots: "#241d18",
  skin: "#e8b98d",
  hair: "#1c191d",
  hairStyle: "sidepart",
  hat: "peci",
  hatCol: "#14141a",
  moustache: "#1e1a18",
  build: "stout",
};

const OUTFIT_WARGA_LEAD: Outfit = {
  jacket: "#e0a92e",
  pants: "#29425a",
  boots: "#3c2b1e",
  skin: "#dfb189",
  hair: "#221a16",
  hairStyle: "sidepart",
  hat: "cap",
  hatCol: "#c63d28",
  build: "adult",
};

const OUTFIT_WARGA2: Outfit = {
  jacket: "#2f6e4f",
  dress: "#3a7a5c",
  pants: "#3a3532",
  boots: "#2a231f",
  skin: "#e6b896",
  hat: "hijab",
  hatCol: "#2f6e4f",
  build: "adult",
};

const HERO_OUTFITS: Outfit[] = [OUTFIT_PAK_RT, OUTFIT_WARGA_LEAD, OUTFIT_WARGA2];

// Bass pulse of dangdut koplo (~120 BPM) drives woofer cones, goat nods and
// dancer squash alike. Camera kicks are the final `KICKS` from `story.ts`.
const BASS_HZ = 2.0;

// ---------------------------------------------------------------------------
// Asset loading (CC0: dusk HDRI + night HDRI + 3 freshly auto-acquired models)
// ---------------------------------------------------------------------------
let loadedPack: { assets: LoadedAssets; decals: Record<string, LoadedDecalMaps> } | null = null;
let loadPromise: Promise<{ assets: LoadedAssets; decals: Record<string, LoadedDecalMaps> }> | null = null;

export function waitDangdutAssets(): Promise<{ assets: LoadedAssets; decals: Record<string, LoadedDecalMaps> }> {
  if (!loadPromise) {
    loadPromise = Promise.all([
      preloadAssetPack({
        hdris: {
          dusk: "pbr/hdri/aarfontein_dusk_1k.hdr",
          golden: "pbr/hdri/kiara_3_morning_1k.hdr",
          night: "pbr/hdri/cobblestone_street_night_1k.hdr",
        },
        pbr: [
          "concrete_floor_damaged_01",
          "concrete_moss",
          "clay_plaster",
          "blue_plaster_weathered",
          "clay_roof_tiles_02",
          "brown_planks_05",
          "corrugated_iron",
          "checkered_pavement_tiles",
          "chipped_concrete",
          "brick_moss_001",
        ],
        glbs: {
          boombox: CC0_MODELS.boombox,
          brass_diya_lantern: CC0_MODELS.brass_diya_lantern,
          industrial_caged_sconce: CC0_MODELS.industrial_caged_sconce,
          classicnightstand_01: CC0_MODELS.classicnightstand_01,
          street_lamp_02: CC0_MODELS.street_lamp_02,
          flood_lights: CC0_MODELS.flood_lights,
          utility_box_01: CC0_MODELS.utility_box_01,
          metal_trash_can: CC0_MODELS.metal_trash_can,
          anthurium_botany_01: CC0_MODELS.anthurium_botany_01,
          fern_02: CC0_MODELS.fern_02,
          water_manhole_cover: CC0_MODELS.water_manhole_cover,
        },
      }),
      preloadDecals(["ManholeCover011"]),
    ]).then(([assets, decals]) => {
      loadedPack = { assets, decals };
      return loadedPack;
    });
  }
  return loadPromise;
}

// ---------------------------------------------------------------------------
// Sculpted hero props (L003: Extrude / Lathe / Tube — zero raw-Box heroes)
// ---------------------------------------------------------------------------

function stripedCanopyTex(key: string): THREE.CanvasTexture {
  return ctex(`dg_canopy_${key}`, 512, 256, (g) => {
    for (let i = 0; i < 16; i++) {
      g.fillStyle = i % 2 === 0 ? "#c63d28" : "#f2e7ce";
      g.fillRect(i * 32, 0, 32, 256);
    }
    g.fillStyle = "rgba(60,30,16,0.18)";
    for (let i = 0; i < 300; i++) {
      g.fillRect((i * 53) % 512, (i * 97) % 256, 2, 2);
    }
  });
}

/** Hajatan tent: shallow arched striped canopy (partial cylinder shell) on four
 *  bamboo poles, draped side curtains, spanduk_warung banner on the street face. */
function createHajatanTent(key: string): THREE.Group {
  const g = new THREE.Group();
  const bambooMat = makePBRMat({ key: `tn_bm_${key}`, color: "#9c8a5e", roughness: 0.72 });
  const canopyMat = new THREE.MeshStandardMaterial({
    map: stripedCanopyTex(key),
    roughness: 0.82,
    side: THREE.DoubleSide,
  });

  // Shallow arch: chord 4.4 m, rise 1.0 m (r = 2.92 m) — edges y=2.43, apex y=3.42.
  const shell = new THREE.Mesh(
    new THREE.CylinderGeometry(2.92, 2.92, 4.6, 28, 1, true, Math.PI - 0.85, 1.7),
    canopyMat,
  );
  shell.rotation.x = Math.PI / 2;
  shell.position.y = 0.5;
  shell.castShadow = shell.receiveShadow = true;
  g.add(shell);

  const ridge = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 4.7, 8), bambooMat);
  ridge.rotation.x = Math.PI / 2;
  ridge.position.y = 3.38;
  ridge.castShadow = true;
  g.add(ridge);

  for (const [px, pz] of [[-2.2, -2.15], [-2.2, 2.15], [2.2, -2.15], [2.2, 2.15]] as const) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.065, 2.5, 10), bambooMat);
    pole.position.set(px, 1.25, pz);
    pole.castShadow = pole.receiveShadow = true;
    g.add(pole);
  }

  // Draped curtains on the street-facing front corners (sine-displaced planes).
  const curtainMat = new THREE.MeshStandardMaterial({
    map: stripedCanopyTex(`${key}_ct`),
    roughness: 0.85,
    side: THREE.DoubleSide,
  });
  for (const cz of [-1.6, 1.6]) {
    const geo = new THREE.PlaneGeometry(1.0, 1.9, 10, 6);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      pos.setZ(i, 0.07 * Math.sin(x * 4.0 + y * 2.0) + 0.04 * Math.sin(y * 5.0));
    }
    geo.computeVertexNormals();
    const curtain = new THREE.Mesh(geo, curtainMat);
    curtain.position.set(-2.08, 1.45, cz);
    curtain.rotation.y = -Math.PI / 2;
    curtain.castShadow = true;
    g.add(curtain);
  }

  // Spanduk banner hung between the front poles (street face).
  const bannerTex = signBoardTex(`${key}_spanduk`, ["HAJATAN PAK RT", "DANGDUT • JOGET GRATIS"], {
    w: 512,
    h: 160,
    style: "spanduk_warung",
    fontSize: 44,
  });
  const banner = new THREE.Mesh(
    new THREE.PlaneGeometry(2.6, 0.62),
    new THREE.MeshBasicMaterial({ map: bannerTex, side: THREE.DoubleSide }),
  );
  banner.position.set(-2.18, 2.0, 0);
  banner.rotation.y = -Math.PI / 2;
  banner.layers.set(NOINK);
  g.add(banner);
  // QA R2: back face so the spanduk reads correctly from the street side too.
  // The banner's front faces the far end of the gang, so street cameras see
  // its DoubleSide back, which renders MIRRORED ("HAJATAN PAK RT" reversed
  // in R1 f0/f65/f241/f1594). Rotating the whole tent instead (R1 attempt)
  // moved the banner + curtains out of the hero shots and put a curtain
  // across the shot-11 lens (R2 f886: frame full of stripes) — reverted.
  // Same trick as the gapura sign backface / neon-box backFace.
  const bannerBack = banner.clone();
  bannerBack.position.set(-2.168, 2.0, 0);
  bannerBack.rotation.y = Math.PI / 2;
  bannerBack.layers.set(NOINK);
  g.add(bannerBack);
  const wireMat = makePBRMat({ key: `tn_wr_${key}`, color: "#2b2b2e", roughness: 0.6, metalness: 0.4 });
  for (const wz of [-1.1, 1.1]) {
    const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.16, 6), wireMat);
    wire.position.set(-2.18, 2.36, wz);
    g.add(wire);
  }
  return g;
}

/** 3-cabinet sound-system stack: ExtrudeGeometry rounded cabinets,
 *  LatheGeometry woofer cones + horn flare, pulsing LED strip. */
function createSpeakerStack(key: string): { group: THREE.Group; setPulse: (t: number) => void } {
  const group = new THREE.Group();
  const cabMat = makePBRMat({ key: `sp_cb_${key}`, color: "#26262c", roughness: 0.5, metalness: 0.35 });
  const coneMat = makePBRMat({ key: `sp_cn_${key}`, color: "#3d3d46", roughness: 0.42, metalness: 0.5 });
  const ringMat = makePBRMat({ key: `sp_rg_${key}`, color: "#14141a", roughness: 0.6 });
  const ledMat = new THREE.MeshBasicMaterial({ color: "#ff5a3c", transparent: true, opacity: 0.8 });

  const roundedRect = (w: number, h: number, r: number): THREE.Shape => {
    const s = new THREE.Shape();
    s.moveTo(-w / 2 + r, -h / 2);
    s.lineTo(w / 2 - r, -h / 2);
    s.absarc(w / 2 - r, -h / 2 + r, r, -Math.PI / 2, 0);
    s.lineTo(w / 2, h / 2 - r);
    s.absarc(w / 2 - r, h / 2 - r, r, 0, Math.PI / 2);
    s.lineTo(-w / 2 + r, h / 2);
    s.absarc(-w / 2 + r, h / 2 - r, r, Math.PI / 2, Math.PI);
    s.lineTo(-w / 2, -h / 2 + r);
    s.absarc(-w / 2 + r, -h / 2 + r, r, Math.PI, Math.PI * 1.5);
    return s;
  };
  const cabGeo = new THREE.ExtrudeGeometry(roundedRect(0.62, 0.62, 0.06), {
    depth: 0.5,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.02,
    bevelSegments: 2,
  });
  const footMat = makePBRMat({ key: `sp_ft_${key}`, color: "#14141a", roughness: 0.7 });
  for (let i = 0; i < 3; i++) {
    const cab = new THREE.Mesh(cabGeo, cabMat);
    // Extrude shape is centred on its local Y: stack so cabinet 0 sits on y=0.
    cab.position.set(0, 0.33 + i * 0.66, -0.25);
    cab.castShadow = cab.receiveShadow = true;
    group.add(cab);
  }
  for (const [fx, fz] of [[-0.24, -0.2], [0.24, -0.2], [-0.24, 0.2], [0.24, 0.2]] as const) {
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.035, 0.06, 8), footMat);
    foot.position.set(fx, 0.03, fz);
    group.add(foot);
  }

  const dishPts: THREE.Vector2[] = [];
  for (let i = 0; i <= 8; i++) {
    const u = i / 8;
    dishPts.push(new THREE.Vector2(0.02 + u * 0.22, -0.05 + u * 0.1));
  }
  const mkWoofer = (y: number): THREE.Mesh => {
    const cone = new THREE.Mesh(new THREE.LatheGeometry(dishPts, 20), coneMat);
    cone.rotation.x = Math.PI / 2;
    cone.position.set(0, y, 0.28);
    cone.castShadow = true;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.02, 8, 24), ringMat);
    ring.position.set(0, y, 0.28);
    group.add(ring);
    group.add(cone);
    return cone;
  };
  const subCone = mkWoofer(0.33);
  const midCone = mkWoofer(0.99);

  // Horn flare on the top cabinet.
  const hornPts: THREE.Vector2[] = [];
  for (let i = 0; i <= 8; i++) {
    const u = i / 8;
    hornPts.push(new THREE.Vector2(0.02 + u * u * 0.18, u * 0.2));
  }
  const horn = new THREE.Mesh(new THREE.LatheGeometry(hornPts, 20), coneMat);
  horn.rotation.x = Math.PI / 2;
  horn.position.set(0, 1.65, 0.28);
  horn.castShadow = true;
  group.add(horn);

  const led = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.035), ledMat);
  led.position.set(0, 0.6, 0.275);
  group.add(led);

  const setPulse = (t: number): void => {
    const beat = Math.sin(t * Math.PI * 2 * BASS_HZ);
    subCone.position.z = 0.28 + 0.018 * beat;
    midCone.position.z = 0.28 + 0.012 * Math.sin(t * Math.PI * 2 * BASS_HZ + 0.9);
    ledMat.opacity = 0.55 + 0.45 * Math.max(0, beat);
  };
  return { group, setPulse };
}

/** Nodding kampung goat cameo (beat 5): LatheGeometry body, TubeGeometry
 *  legs/neck/tail, pivoted head that nods on the bass beat. */
function createNoddingGoat(key: string): { group: THREE.Group; setNod: (t: number) => void } {
  const group = new THREE.Group();
  const body = new THREE.Group();
  group.add(body);
  const furMat = makePBRMat({ key: `gt_fr_${key}`, color: "#8a6f4d", roughness: 0.95 });
  const darkMat = makePBRMat({ key: `gt_dk_${key}`, color: "#6b543a", roughness: 0.95 });
  const hornMat = makePBRMat({ key: `gt_hn_${key}`, color: "#d8c49a", roughness: 0.6 });

  const bodyPts: THREE.Vector2[] = [
    new THREE.Vector2(0.001, -0.24),
    new THREE.Vector2(0.14, -0.2),
    new THREE.Vector2(0.2, -0.08),
    new THREE.Vector2(0.21, 0.06),
    new THREE.Vector2(0.16, 0.18),
    new THREE.Vector2(0.07, 0.24),
    new THREE.Vector2(0.001, 0.25),
  ];
  const torso = new THREE.Mesh(new THREE.LatheGeometry(bodyPts, 18), furMat);
  torso.rotation.z = Math.PI / 2;
  torso.position.y = 0.62;
  torso.castShadow = torso.receiveShadow = true;
  body.add(torso);

  for (const [lx, lz] of [[-0.16, -0.09], [-0.16, 0.09], [0.16, -0.09], [0.16, 0.09]] as const) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.028, 0.42, 8), darkMat);
    leg.position.set(lx, 0.21, lz);
    leg.castShadow = true;
    body.add(leg);
  }

  const neckCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.22, 0.68, 0),
    new THREE.Vector3(0.3, 0.85, 0),
    new THREE.Vector3(0.34, 1.0, 0),
  ]);
  const neck = new THREE.Mesh(new THREE.TubeGeometry(neckCurve, 12, 0.055, 8, false), furMat);
  neck.castShadow = true;
  body.add(neck);

  const headPivot = new THREE.Group();
  headPivot.position.set(0.34, 1.02, 0);
  body.add(headPivot);
  const headPts: THREE.Vector2[] = [
    new THREE.Vector2(0.001, -0.09),
    new THREE.Vector2(0.07, -0.06),
    new THREE.Vector2(0.085, 0.02),
    new THREE.Vector2(0.06, 0.09),
    new THREE.Vector2(0.001, 0.11),
  ];
  const head = new THREE.Mesh(new THREE.LatheGeometry(headPts, 14), furMat);
  head.rotation.z = Math.PI / 2;
  head.position.x = 0.06;
  head.castShadow = true;
  headPivot.add(head);
  const snout = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.09, 8), darkMat);
  snout.rotation.z = -Math.PI / 2;
  snout.position.set(0.17, -0.01, 0);
  headPivot.add(snout);
  const beard = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.07, 6), darkMat);
  beard.rotation.x = Math.PI;
  beard.position.set(0.1, -0.1, 0);
  headPivot.add(beard);
  const eyeMat = new THREE.MeshStandardMaterial({ color: "#14100c", roughness: 0.3 });
  for (const ez of [-0.055, 0.055]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.013, 8, 6), eyeMat);
    eye.position.set(0.09, 0.045, ez);
    headPivot.add(eye);
  }
  const earGeo = new THREE.ConeGeometry(0.03, 0.1, 6);
  const earL = new THREE.Mesh(earGeo, darkMat);
  earL.scale.set(1, 1, 0.4);
  earL.rotation.set(0.4, 0, -2.2);
  earL.position.set(-0.01, 0.06, -0.08);
  const earR = earL.clone();
  earR.rotation.set(-0.4, 0, -2.2);
  earR.position.set(-0.01, 0.06, 0.08);
  headPivot.add(earL, earR);
  for (const hz of [-0.04, 0.04]) {
    const hornCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.02, 0.08, hz),
      new THREE.Vector3(-0.08, 0.13, hz * 1.4),
      new THREE.Vector3(-0.13, 0.1, hz * 1.6),
    ]);
    const horn = new THREE.Mesh(new THREE.TubeGeometry(hornCurve, 8, 0.014, 6, false), hornMat);
    headPivot.add(horn);
  }

  const tailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.26, 0.7, 0),
    new THREE.Vector3(-0.34, 0.76, 0),
    new THREE.Vector3(-0.38, 0.72, 0.02),
  ]);
  const tail = new THREE.Mesh(new THREE.TubeGeometry(tailCurve, 8, 0.02, 6, false), darkMat);
  body.add(tail);

  const setNod = (t: number): void => {
    // Head dips on every bass beat (120 BPM), ears flick, tail wags, body bobs.
    headPivot.rotation.z = 0.05 + 0.28 * (0.5 - 0.5 * Math.cos(t * Math.PI * 2 * BASS_HZ));
    earL.rotation.x = 0.4 + 0.3 * Math.sin(t * 7.3);
    tail.rotation.y = 0.4 * Math.sin(t * 3.1);
    body.position.y = 0.012 * Math.abs(Math.sin(t * Math.PI * 2 * BASS_HZ));
  };
  return { group, setNod };
}

/** Gapura Gang Melati: LatheGeometry tapered posts, arched TubeGeometry beam,
 *  papan_kayu_cat sign + plat_nomor_rumah plaque on the posts. The beam
 *  crosses at y >= 2.95 — the road stays clear at ground level. */
function createGangGapura(key: string): THREE.Group {
  const g = new THREE.Group();
  const woodMat = makePBRMat({ key: `gp_wd_${key}`, color: "#7a4e36", roughness: 0.78 });
  const postPts: THREE.Vector2[] = [
    new THREE.Vector2(0.001, 0),
    new THREE.Vector2(0.17, 0),
    new THREE.Vector2(0.15, 0.12),
    new THREE.Vector2(0.11, 0.5),
    new THREE.Vector2(0.11, 2.6),
    new THREE.Vector2(0.16, 2.75),
    new THREE.Vector2(0.17, 2.9),
    new THREE.Vector2(0.001, 2.95),
  ];
  for (const px of [-2.55, 2.55]) {
    const post = new THREE.Mesh(new THREE.LatheGeometry(postPts, 14), woodMat);
    post.position.set(px, 0, GAPURA_Z);
    post.castShadow = post.receiveShadow = true;
    g.add(post);
  }
  const beamCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-2.55, 2.95, GAPURA_Z),
    new THREE.Vector3(-1.2, 3.22, GAPURA_Z),
    new THREE.Vector3(0, 3.3, GAPURA_Z),
    new THREE.Vector3(1.2, 3.22, GAPURA_Z),
    new THREE.Vector3(2.55, 2.95, GAPURA_Z),
  ]);
  const beam = new THREE.Mesh(new THREE.TubeGeometry(beamCurve, 24, 0.09, 8, false), woodMat);
  beam.castShadow = true;
  g.add(beam);
  const finialPts: THREE.Vector2[] = [
    new THREE.Vector2(0.001, 0),
    new THREE.Vector2(0.09, 0.02),
    new THREE.Vector2(0.05, 0.12),
    new THREE.Vector2(0.001, 0.22),
  ];
  const finial = new THREE.Mesh(new THREE.LatheGeometry(finialPts, 10), woodMat);
  finial.position.set(0, 3.3, GAPURA_Z);
  g.add(finial);

  const signTex = signBoardTex(`${key}_sign`, ["GANG MELATI", "RT 05 • RW 08"], {
    w: 512,
    h: 160,
    style: "papan_kayu_cat",
    fontSize: 46,
  });
  const signMat = new THREE.MeshBasicMaterial({ map: signTex, side: THREE.DoubleSide });
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 0.5), signMat);
  sign.position.set(0, 2.72, GAPURA_Z);
  sign.layers.set(NOINK);
  g.add(sign);
  // QA R1: back face so the sign reads correctly from Kampung Sebelah too
  // (DoubleSide back face renders mirrored — "GANG MELATI" was reversed in
  // the shot-8 OTS at f595). Same trick as makeNeonBoxSign's backFace.
  const backSign = sign.clone();
  backSign.position.set(0, 2.72, GAPURA_Z - 0.012);
  backSign.rotation.y = Math.PI;
  backSign.layers.set(NOINK);
  g.add(backSign);
  const wireMat = makePBRMat({ key: `gp_wr_${key}`, color: "#2b2b2e", roughness: 0.6, metalness: 0.4 });
  for (const wx of [-0.7, 0.7]) {
    const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.28, 6), wireMat);
    wire.position.set(wx, 3.1, GAPURA_Z);
    g.add(wire);
  }
  const arrowTex = signBoardTex(`${key}_arrow`, ["KAMPUNG SEBELAH", "300 m →"], {
    w: 512,
    h: 192,
    style: "poster_kertas",
    fontSize: 44,
  });
  const arrow = new THREE.Mesh(
    new THREE.PlaneGeometry(0.7, 0.26),
    new THREE.MeshBasicMaterial({ map: arrowTex, side: THREE.DoubleSide }),
  );
  arrow.position.set(2.55, 1.9, GAPURA_Z + 0.14);
  arrow.layers.set(NOINK);
  g.add(arrow);

  const numTex = signBoardTex(`${key}_num`, ["RT 05", "GANG MELATI"], {
    w: 320,
    h: 192,
    style: "plat_nomor_rumah",
    fontSize: 46,
  });
  const num = new THREE.Mesh(
    new THREE.PlaneGeometry(0.56, 0.34),
    new THREE.MeshBasicMaterial({ map: numTex, side: THREE.DoubleSide }),
  );
  num.position.set(-2.55, 1.9, GAPURA_Z + 0.14);
  num.layers.set(NOINK);
  g.add(num);
  return g;
}

function makeNeonBoxSign(key: string, lines: string[], accent = "#e09a3e"): THREE.Group {
  const g = new THREE.Group();
  const frameMat = makePBRMat({ key: `nb_fr_${key}`, color: "#2d3542", roughness: 0.35, metalness: 0.65 });
  const postMat = makePBRMat({ key: `nb_ps_${key}`, color: "#3d4654", roughness: 0.48, metalness: 0.55 });
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 2.25, 10), postMat);
  pole.position.y = 1.125;
  pole.castShadow = true;
  const box = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.54, 0.08), frameMat);
  box.position.y = 2.02;
  box.castShadow = true;
  const tex = signBoardTex(key, lines, {
    w: 512,
    h: 288,
    bg: "#132033",
    accentBg: accent,
    accentCol: "#ffffff",
    textCol: "#f4f8ff",
    style: "neon_box",
    fontSize: 44,
  });
  const face = new THREE.Mesh(new THREE.PlaneGeometry(0.88, 0.46), new THREE.MeshBasicMaterial({ map: tex }));
  face.position.set(0, 2.02, 0.043);
  face.layers.set(NOINK);
  const backFace = face.clone();
  backFace.position.z = -0.043;
  backFace.rotation.y = Math.PI;
  backFace.layers.set(NOINK);
  g.add(pole, box, face, backFace);
  return g;
}

// ---------------------------------------------------------------------------
// World
// ---------------------------------------------------------------------------
export function createDangdutWorld(): StoryWorld {
  const root = new THREE.Group();
  root.name = "dangdut_tiga_kampung_world";
  const pool = new Pool();
  const actorsPool: Actor[] = [];
  const fxsPool: Fx[] = [];
  const assets: LoadedAssets = loadedPack?.assets ?? { hdris: {}, pbr: {}, glbs: {} };
  const decals: Record<string, LoadedDecalMaps> = loadedPack?.decals ?? {};

  const sky = createSkyRig(root, { shadowRange: 28, withClouds: true });
  root.add(
    createHorizonEnvironment({
      key: "dg_hor",
      biome: "urban_district",
      assets,
      center: [0, 0, -8],
      baseY: -0.12,
      outerRadius: 200,
    }),
  );

  // 1. Gang Padat Kota street (3.6 m carriageway) with reserved hero lot for the tent.
  const street = createVillageStreet({
    key: "dg_gang",
    archetype: "gang_padat_kota",
    assets,
    seed: 20261203,
    lengthM: 52,
    withDrainGutter: true,
    nightLampsOn: false,
    layout: "straight",
    reserveHeroLot: { side: "right", z: -4.25, width: 6.0 },
  });
  root.add(street.group);

  // Road manhole decal on the carriageway (wall decals skipped: facades sit at
  // |x| = 3.95 and seeded gaps make any fixed wall decal a floating risk).
  root.add(
    createPBRDecal(decals.ManholeCover011, {
      pos: [0.3, 0.012, -6.0],
      rot: [-Math.PI / 2, 0, 0],
      width: 0.88,
      height: 0.88,
      opacity: 0.9,
    }),
  );

  // Overhead cables anchored eave-to-eave (facades at |x| = 3.95), never mid-air.
  createCatenaryCable(root, [-3.9, 4.6, -8.0], [3.9, 4.55, -9.0], { sag: 0.34, color: "#1d2229", radius: 0.014 });
  createCatenaryCable(root, [-3.9, 4.7, -14.5], [3.9, 4.65, -16.0], { sag: 0.38, color: "#1d2229", radius: 0.014 });
  createCatenaryCable(root, [-3.9, 4.6, -19.5], [3.9, 4.6, -21.0], { sag: 0.35, color: "#1d2229", radius: 0.014 });

  // Swaying laundry strung facade-to-facade above the street (no floating ends).
  const laundry = createSwayingLaundry({
    key: "dg_laundry",
    from: [-3.9, 4.0, -10.2],
    to: [3.9, 3.95, -10.6],
  });
  root.add(laundry.group);

  // Kampung cat lounging under the tent edge.
  const cat = createKampungCat({ key: "dg_cat" });
  cat.group.position.set(4.6, 0, -2.3);
  cat.group.rotation.y = -2.2;
  root.add(cat.group);

  // 2. Hero tenda hajatan on the reserved right roadside lot.
  const lot = street.zoning.heroLots[0];
  const tent = createHajatanTent("dg_tent");
  tent.position.set(...lot.pos);
  // QA R2: back to lot.rotY — the R1 "+PI so the banner faces the street"
  // experiment is reverted (banner/curtains left the hero frames, curtain
  // blocked shot 11). Mirrored text is fixed by the banner backface instead.
  tent.rotation.y = lot.rotY;
  root.add(tent);

  // Birdcage hanging from the tent ridge pole (real mount point, zero floating).
  const birdcage = createDetailedBirdcage("dg_cage");
  birdcage.position.set(5.15, 2.42, -3.1);
  root.add(birdcage);
  const cageWireMat = makePBRMat({ key: "dg_cw", color: "#2b2b2e", roughness: 0.6, metalness: 0.4 });
  const cageWire = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.46, 6), cageWireMat);
  cageWire.position.set(5.15, 3.15, -3.1);
  root.add(cageWire);

  // 3. Sculpted speaker stack + TOA pole on the right shoulder (clear of the gutter).
  const speaker = createSpeakerStack("dg_spk");
  speaker.group.position.set(...SPEAKER_POS);
  speaker.group.rotation.y = -0.5;
  root.add(speaker.group);
  const toa = createToaSpeakerPole({ key: "dg_toa", poleHeight: 3.25, hornCol: "#e3dfd3", poleCol: "#8a7248" });
  toa.group.position.set(...TOA_POS);
  toa.group.rotation.y = -0.35;
  root.add(toa.group);

  // 4. Gapura boundary to Kampung Sebelah + goat pen on the far right shoulder.
  const gapura = createGangGapura("dg_gapura");
  root.add(gapura);
  const goat = createNoddingGoat("dg_goat");
  goat.group.position.set(...GOAT_POS);
  goat.group.rotation.y = -0.9;
  root.add(goat.group);
  // Low bamboo pen rails around the goat (all |x| >= 2.3, grounded).
  const penMat = makePBRMat({ key: "dg_pen", color: "#9c7242", roughness: 0.78 });
  for (const [px, pz, ry] of [[2.95, -18.6, 0], [2.95, -20.4, 0], [3.3, -19.5, Math.PI / 2]] as const) {
    const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.8, 8), penMat);
    rail.rotation.z = Math.PI / 2;
    rail.rotation.y = ry;
    rail.position.set(px, 0.55, pz);
    rail.castShadow = true;
    root.add(rail);
    for (const ox of [-0.85, 0, 0.85]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.7, 8), penMat);
      post.position.set(px + (ry === 0 ? ox : 0), 0.35, pz + (ry === 0 ? 0 : ox));
      post.castShadow = true;
      root.add(post);
    }
  }

  // 5. Parked sculpted motorbike on the left shoulder.
  const bike = createMotorbikeRig({ key: "dg_bike", bodyCol: "#a8382c", plateText: "B 4712 KPG" });
  bike.group.position.set(-2.6, 0, -7.5);
  bike.group.rotation.y = Math.PI * 0.42;
  root.add(bike.group);

  // 6. Signage variety — papan_kayu_cat signpost, neon_box, spanduk on tent (above).
  const hajatanSign = createPBRSignPost("dg_hajatan", ["HAJATAN PAK RT", "SOUND PALING KENCANG"], {
    w: 1.3,
    h: 0.62,
    postH: 1.5,
    bg: "#7a2e2e",
    accentBg: "#d9a24e",
    textCol: "#f2e7ce",
    fontSize: 40,
  });
  hajatanSign.position.set(3.3, 0, -1.9);
  hajatanSign.rotation.y = -0.5;
  root.add(hajatanSign);
  const neonBass = makeNeonBoxSign("dg_neon", ["DANGDUT", "BASS NENDANG"], "#e09a3e");
  neonBass.position.set(3.0, 0, -7.6);
  neonBass.rotation.y = -0.4;
  root.add(neonBass);

  // 7. CC0 dressing — all grounded or explicitly mounted (userData.mountedOn).
  const clutter = createStreetClutterCluster("dg_clut", assets);
  clutter.position.set(-2.5, 0, -12.5);
  root.add(clutter);

  root.add(placeCC0Model(assets.glbs.utility_box_01, { pos: [-2.2, 0, -3.4], targetHeight: 1.2, rotY: Math.PI / 2 }));
  root.add(placeCC0Model(assets.glbs.metal_trash_can, { pos: [2.6, 0, -8.8], targetHeight: 0.72 }));
  root.add(placeCC0Model(assets.glbs.anthurium_botany_01, { pos: [2.55, 0, -1.2], targetHeight: 0.68 }));
  root.add(placeCC0Model(assets.glbs.fern_02, { pos: [-2.15, 0, -12.8], targetHeight: 0.62 }));
  root.add(placeCC0Model(assets.glbs.street_lamp_02, { pos: [-2.45, 0, -16.2], targetHeight: 3.4, rotY: 0.3 }));
  root.add(placeCC0Model(assets.glbs.flood_lights, { pos: [3.1, 0, -7.9], targetHeight: 0.55, rotY: -0.9 }));

  // Panitia nightstand (fresh CC0) + boombox on the ground beside it.
  root.add(placeCC0Model(assets.glbs.classicnightstand_01, { pos: [3.6, 0, -1.9], targetHeight: 0.78, rotY: -Math.PI / 2 }));
  root.add(placeCC0Model(assets.glbs.boombox, { pos: [4.1, 0, -1.9], targetHeight: 0.22, rotY: -0.6 }));
  // Brass diya lantern (fresh CC0) by the tent entrance, on the ground.
  root.add(placeCC0Model(assets.glbs.brass_diya_lantern, { pos: [3.35, 0, -3.3], targetHeight: 0.3, rotY: 0.4 }));
  // Industrial caged sconce (fresh CC0) bracket-mounted on the gapura post.
  const sconce = placeCC0Model(assets.glbs.industrial_caged_sconce, {
    pos: [2.55, 2.0, -13.9],
    targetHeight: 0.42,
    rotY: Math.PI,
    snapToFloor: false,
  });
  sconce.userData.mountedOn = "gapura_post";
  root.add(sconce);

  // 8. Festive string lights: tent pole -> left facade, and facade-to-facade far end.
  const stringLights = createStringBokehLights({
    key: "dg_str",
    spans: [
      { from: [-3.85, 3.4, -3.4], to: [2.95, 2.55, -3.4], sag: 0.3, bulbs: 9 },
      { from: [-3.85, 3.5, -18.2], to: [3.85, 3.45, -18.6], sag: 0.32, bulbs: 11 },
    ],
    bulbColor: "#ffe29e",
    maxPointLights: 3,
    pointLightIntensity: 3.2,
    pointLightDistance: 12.0,
  });
  root.add(stringLights.group);

  // 9. Isolated 3D inversion cutaway chamber (z = 140).
  const cutawayRig = createInversionCutawayRig({ key: "dg_cut" });
  cutawayRig.group.position.set(...CUTAWAY_ORIGIN);
  // QA R1: 0.85 so the 3.3 m diorama + side labels fit the 9:16 frame —
  // UDARA DINGIN / UDARA HANGAT / title / Kampung plaques were all clipped
  // at f1121/f1238/f1353/f1453. (Cutaway cameras in story.ts pulled back too.)
  cutawayRig.group.scale.setScalar(0.85);
  root.add(cutawayRig.group);

  // Dusk golden dust + night fireflies across the gang.
  const atmo = createMoodAtmosphere(
    root,
    { x: [-5, 5], y: [0.4, 4.0], z: [-26, 2] },
    [
      { kind: "sunlit_dust", count: 80, color: "#ffd9a0", opacity: 0.5, size: 0.06, speed: 0.3, minY: 0.4, maxY: 3.6 },
      { kind: "fireflies", count: 36, color: "#ffe9a8", opacity: 0.55, size: 0.05, speed: 0.25, minY: 0.5, maxY: 3.0 },
    ],
    { minCamDist: 1.8 },
  );

  // Crowd: near-tent dancers + far-end Kampung Sebelah dancers + 2 background.
  // Dancing arm poses cycle with time (<= 1.4 s per pose) so the crowd never freezes.
  // QA R1: f2 (0.55, -18.1) -> (-1.9, -19.2): she stood dead-centre 1.25 m
  // from the shot-10/12 lenses and her face filled f779/f997, hiding the
  // subject. b2 (2.6, 0.6) -> (3.4, -11.0): he stood in the shot-19 camera
  // corridor and was sliced at the right edge at f1848.
  const crowdBase: Array<{
    id: string; x: number; z: number; armPose: ArmPose; facing: "front" | "back" | "side"; dance: boolean;
  }> = [
    { id: "n1", x: -1.6, z: -5.2, armPose: "laugh_bounce", facing: "front", dance: true },
    { id: "n2", x: 1.4, z: -7.6, armPose: "two_hand_hold", facing: "front", dance: true },
    { id: "n3", x: -2.0, z: -8.4, armPose: "gossip_whisper", facing: "side", dance: true },
    { id: "n4", x: 2.6, z: -9.8, armPose: "laugh_bounce", facing: "front", dance: true },
    { id: "f1", x: -1.15, z: -17.4, armPose: "laugh_bounce", facing: "front", dance: true },
    { id: "f2", x: -1.9, z: -19.2, armPose: "two_hand_hold", facing: "front", dance: true },
    { id: "f3", x: -0.6, z: -19.8, armPose: "gossip_whisper", facing: "front", dance: true },
    { id: "f4", x: 1.5, z: -20.6, armPose: "laugh_bounce", facing: "front", dance: true },
    { id: "b1", x: -2.1, z: 1.2, armPose: "arms_crossed", facing: "back", dance: false },
    { id: "b2", x: 3.4, z: -11.0, armPose: "idle", facing: "front", dance: false },
  ];
  const DANCE_POSES: ArmPose[] = ["laugh_bounce", "two_hand_hold", "gossip_whisper", "shrug"];

  const _camRight = new THREE.Vector3();

  const update = (shotId: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene, gl?: THREE.WebGLRenderer): V3 => {
    const t = f / FPS;
    const [kx, ky] = evalKicks(KICKS, f, FPS);
    const beat = STORY_BEATS.find((b) => b.id === shotId) ?? STORY_BEATS[0];
    const isCutaway = beat.locationId === "cutaway_inversi";
    const isNight = beat.mood.timeOfDay === "night" || isCutaway;
    const light: LightKey = isCutaway ? "night" : beat.mood.timeOfDay === "dusk" ? "golden" : "night";
    // Dynamic camera from `story.ts`: `cameraFor(shotId, f)` animates all 20
    // shots (12 camera families); `evalCam(f)` resolves the same camera by
    // frame (`cameraFor(shotAt(SHOTS, f).id, f)`). Bass kicks from `story.ts`
    // shake the camera position on impact frames.
    const baseCam = cameraFor(shotId, f);
    const camSpec: Cam = {
      pos: [baseCam.pos[0] + kx, baseCam.pos[1] + ky, baseCam.pos[2]],
      look: baseCam.look,
      fov: baseCam.fov,
      roll: baseCam.roll,
    };

    const mood = synthesizeMoodRecipe(beat.mood);
    const profileOverride = isCutaway
      ? { ...mood.profile, fog: { ...mood.profile.fog, density: 0.002 }, post: { ...mood.profile.post, bloomThreshold: 1.05, bloomIntensity: 0.24, exposure: 1.04 } }
      : {
          ...mood.profile,
          envIntensity: 0.78,
          sun: { ...mood.profile.sun, intensity: 2.05, color: "#ffdf9e" },
          hemi: { ...mood.profile.hemi, intensity: 0.5 },
          scatter: { ...mood.profile.scatter, sunGlowCol: "#ffb56b", sunGlowStr: 0.32 },
        };
    const sunDir = applyPBRShotLighting(sky, shotId, light, camSpec, cam, scene, {
      gl,
      hdriKey: isCutaway ? "night" : beat.mood.timeOfDay === "dusk" ? "dusk" : "night",
      hdriTex: isCutaway
        ? assets.hdris.night
        : beat.mood.timeOfDay === "dusk"
          ? assets.hdris.dusk
          : assets.hdris.night,
      profileOverride,
      sunMode: "world",
      sunAz: -18,
      sunEl: 16,
      godRaysOpacity: beat.mood.timeOfDay === "dusk" ? 0.16 : 0,
      sunFlareOpacity: beat.mood.timeOfDay === "dusk" ? 0.25 : 0.08,
      hideClouds: isCutaway,
    });

    speaker.setPulse(t);
    goat.setNod(t);
    toa.setBlast(0.85, t * BASS_HZ);
    cutawayRig.update(t);
    laundry.update(t);
    cat.update(t);
    atmo.update(t, cam.position);
    street.setNightLamps(isNight);
    stringLights.setActive(isNight);
    bike.setLampOn(isNight);

    const actors: ActorPlace[] = [];
    _camRight.setFromMatrixColumn(cam.matrixWorld, 0).normalize();
    const lightAngle = cardLightAngle(sunDir, _camRight);

    // Pose-cycle helper: absolute-time cycles (<= 1.7 s) until story.ts lands.
    const cyclePose = (poses: ArmPose[], cycleSec: number, offsetSec = 0): { pose: ArmPose; squash: number } => {
      const cyc = Math.floor((t + offsetSec) / cycleSec);
      const start = cyc * cycleSec - offsetSec;
      const step = poseAtBeat(t, start, [{ afterSec: 0, pose: poses[cyc % poses.length] }]);
      return { pose: step.pose, squash: step.squash };
    };

    if (!isCutaway) {
      const makeHero = (
        id: string,
        x: number,
        z: number,
        outfit: Outfit,
        opts: {
          expr: Expr;
          armPose: ArmPose;
          prop: HeldProp;
          facing?: "front" | "side" | "back";
          mirror?: boolean;
          look?: number;
          squash?: number;
        },
      ): ActorPlace => {
        const seed = id.charCodeAt(0) * 19 + id.length * 7;
        const blink = blinkAt(t, seed, FPS);
        const breath = idleBreath(t, seed);
        const facing = opts.facing ?? "front";
        const propKey = opts.prop ? opts.prop.kind : "n";
        const sqBucket = Math.round((opts.squash ?? 0) * 10);
        const key = `${id}_${facing}_${opts.expr}_${opts.armPose}_${propKey}_b${blink}_s${sqBucket}_r${breath.keyBucket}`;
        return {
          key,
          x,
          y: 0,
          z,
          scale: id === "pak_rt" ? 1.02 : 1.0,
          mirror: opts.mirror ?? false,
          groundY: 0,
          shadow: true,
          draw: (p: Pen) => {
            if (facing === "back") {
              bodyBack(p, outfit, {
                prop: opts.prop,
                tilt: breath.tilt,
                breath: t,
                light: lightAngle,
                seed,
                editorial: true,
              });
            } else if (facing === "side") {
              bodySide(p, outfit, {
                expr: opts.expr,
                blink,
                prop: opts.prop,
                tilt: breath.tilt,
                light: lightAngle,
                seed,
                editorial: true,
              });
            } else {
              bodyFront(p, outfit, {
                expr: opts.expr,
                armPose: opts.armPose,
                blink,
                prop: opts.prop,
                look: opts.look ?? 0,
                squash: opts.squash,
                tilt: breath.tilt,
                headTilt: breath.headTilt,
                breath: t,
                light: lightAngle,
                seed,
                editorial: true,
              });
            }
          },
        };
      };

      // Pak RT acting by shot: pamer (5-6) -> bingung (11) -> pasrah tertawa (18-19).
      const rtPoses: ArmPose[] =
        shotId === 11
          ? ["shrug", "head_scratch", "hands_up_shock"]
          : shotId === 18 || shotId === 19
            ? ["laugh_bounce", "two_hand_hold", "akimbo"]
            : shotId === 5 || shotId === 6
              ? ["point", "hands_up_shock", "two_hand_hold"]
              : ["arms_crossed", "two_hand_hold", "shrug"];
      const rtCycle = cyclePose(rtPoses, 1.7);
      const rtExpr: Expr =
        shotId === 11 ? "shock" : shotId === 18 || shotId === 19 ? "laugh" : shotId === 5 || shotId === 6 ? "grin" : "stern";
      // 2D-welded megaphone (L019): never a 3D socket prop.
      actors.push(
        makeHero("pak_rt", PAK_RT_BASE[0], PAK_RT_BASE[2], OUTFIT_PAK_RT, {
          expr: rtExpr,
          armPose: rtCycle.pose,
          prop: { kind: "megaphone", col: "#c63d28", active: shotId === 5 || shotId === 6 },
          look: 0.3,
          squash: rtCycle.squash,
        }),
      );

      // Warga sebelah: always dancing on the bass beat (joget), lead + second dancer.
      const w1 = cyclePose(DANCE_POSES, 1.4, 0);
      const w2 = cyclePose(DANCE_POSES, 1.4, 0.7);
      const bassSquash = 0.05 * Math.max(0, Math.sin(t * Math.PI * 2 * BASS_HZ));
      actors.push(
        makeHero("warga_sebelah", WARGA_LEAD_BASE[0], WARGA_LEAD_BASE[2], OUTFIT_WARGA_LEAD, {
          expr: "laugh",
          armPose: w1.pose,
          prop: null,
          look: -0.2,
          squash: w1.squash + bassSquash,
        }),
        makeHero("warga2", WARGA2_BASE[0], WARGA2_BASE[2], OUTFIT_WARGA2, {
          expr: "grin",
          armPose: w2.pose,
          prop: { kind: "plastic_bag", contents: "groceries" },
          mirror: true,
          look: 0.25,
          squash: w2.squash + bassSquash,
        }),
      );
      // Beat 19: warga2 has walked up to the tent (state transition in breakdown).
      if (shotId >= 19) {
        const last = actors[actors.length - 1];
        actors[actors.length - 1] = { ...last, x: WARGA2_TENT_BASE[0], z: WARGA2_TENT_BASE[2] };
      }

      // Diverse joget crowd (hero outfits excluded — no identical-outfit clones).
      const crowdSpecs = crowdBase.map((c, i) => ({
        id: c.id,
        x: c.x,
        z: c.z,
        facing: c.facing,
        armPose: c.dance ? DANCE_POSES[Math.floor(t * 1.4 + i * 0.7) % DANCE_POSES.length] : c.armPose,
        expr: (c.dance ? "laugh" : "neutral") as Expr,
      }));
      actors.push(
        ...createVillageCrowd(crowdSpecs, t, lightAngle, FPS, {
          avoidOutfits: HERO_OUTFITS,
          excludeKeys: ["peci_plaid_sarung"],
        }),
      );
    }

    stageScene(root, pool, actorsPool, fxsPool, cam, light, actors, []);
    return camSpec.look;
  };

  return { root, update };
}
