// HIHU Terakhir — Efek Alarm Palsu (Standar Motor) — World (v3.3 + L124 SitePlan).
//
// ONE exterior place (L090): a kampung_sawah_pematang + pinggir_hutan_kebun
// street rolled by `plan_site.mjs` (site.ts): sawah on the LEFT edge, house
// grammar on the RIGHT, Bu Tini's warung on the hero lot, a yellow-black
// polisi tidur at z = -7.4 and a chalk "SKOR HIHU JAKA" board.
// Story: Jaka shouts "Mas! Standar motornya belum naik tuh!" at passing riders
// for 3 days (5 -> 3 -> 0 fooled); on day 4 Rafi's stand REALLY drops.
//
// L034/L036: every on-screen character changes `expr` per beat, is lip-synced
// via `lipSyncAt(t, WORDS, speaker)` (speaker-tagged, L119) and the Pool key
// carries expr + lip key. Narrator is voice-only. L120: riders stay SEATED
// (legKickLeft / lookDown / wave / hands_up_shock), no dismount teleport.
// L123: every speaking hero declares `gender` next to its speaker id.
import * as THREE from "three";
import { LoadedAssets, preloadAssetPack } from "../../core/assets";
import { createVillageStreet } from "../../core/architecture";
import { createMoodAtmosphere } from "../../core/atmosphere";
import { Cam, FPS, V3, evalKicks } from "../../core/camera";
import {
  Actor,
  ActorPlace,
  Fx,
  Pool,
  blinkAt,
  cardLightAngle,
  createVillageCrowd,
  idleBreath,
  lipSyncAt,
  stageScene,
} from "../../core/cast";
import { CC0_MODELS, placeCC0Model } from "../../core/glbRegistry";
import { createHorizonEnvironment } from "../../core/horizon";
import { PbrQualityProfile } from "../../core/qualityProfile";
import { synthesizeMoodRecipe } from "../../core/sceneBlueprint";
import { StoryWorld } from "../../core/ShortComposition";
import { createRoadsideSpeedBump } from "../../core/storyWorldSettings";
import { registryFromZones } from "../../core/surfaceRegistry";
import { ArmPose, Expr, HeldProp, Outfit, Pen, bodyFront, exprAtBeat, poseAtBeat, speakingExpr } from "../../core/toon";
import { createMotorbikeRig } from "../../core/vehicles";
import { createJavaneseWarungSaung } from "../../core/warungAudioProps";
import { applyPBRShotLighting, createSkyRig } from "../../core/worldHelpers";
import { ALARM_BOARD_POS, BUMP_Z, BU_TINI_BASE, RAFI_PARK_BASE, STORY_BEATS } from "./breakdown";
import { SITE_PLAN } from "./site";
import {
  KICKS,
  RIDER_EVENTS,
  RAFI4_X,
  RiderEvent,
  RiderId,
  SHOTS,
  SHOT_BEATS,
  T_BUMP,
  T_RAFI4_START,
  T_STOP,
  WORDS,
  cameraFor,
  jakaPosAt,
  rafi4At,
  riderZ,
} from "./story";

// ---------------------------------------------------------------------------
// Cast outfits. Every speaking hero declares `gender` (L123): Jaka male
// (voice id_male_energetic), Rafi male (id_male_young), Bu Tini female
// (id_ibu_sepuh). Riders are silent extras (still gendered for the look).
// ---------------------------------------------------------------------------
const OUTFIT_JAKA: Outfit = {
  gender: "male",
  jacket: "#c8472f",
  pants: "#2d3340",
  boots: "#2a231f",
  skin: "#e8b98d",
  hair: "#1d1a1c",
  hairStyle: "short",
  hat: "cap",
  hatCol: "#274a6e",
  build: "adult",
};
const OUTFIT_BU_TINI: Outfit = {
  gender: "female",
  jacket: "#7b5471",
  pants: "#3a3030",
  boots: "#2c2420",
  skin: "#e6b890",
  hat: "hijab",
  hatCol: "#d8c9a4",
  apron: "#e7dcc8",
  collar: "#efe4cf",
  build: "stout",
};
const OUTFIT_RAFI: Outfit = {
  gender: "male",
  jacket: "#2f61a3",
  pants: "#2b2f38",
  boots: "#201d20",
  skin: "#dcae85",
  hair: "#1b1819",
  hairStyle: "short",
  hat: "helmet",
  hatCol: "#ece6d6",
  build: "adult",
};
const OUTFIT_IBU: Outfit = {
  gender: "female",
  jacket: "#3b8176",
  pants: "#3a3535",
  boots: "#2b2420",
  skin: "#f0c9a2",
  hat: "hijab",
  hatCol: "#a6465d",
  build: "adult",
};
const OUTFIT_OJEK: Outfit = {
  gender: "male",
  jacket: "#e07129",
  pants: "#2a2d34",
  boots: "#201c1a",
  skin: "#c99067",
  hat: "helmet",
  hatCol: "#26262b",
  build: "adult",
};
const OUTFIT_SMA: Outfit = {
  gender: "male",
  jacket: "#ecebe3",
  pants: "#6b7079",
  boots: "#2b2825",
  skin: "#f1ccaa",
  hair: "#201b1b",
  hairStyle: "short",
  hat: "none",
  build: "adult",
};
const OUTFIT_KAKEK: Outfit = {
  gender: "male",
  jacket: "#80704f",
  pants: "#4d4a42",
  boots: "#2e2822",
  skin: "#d3a47e",
  hat: "peci",
  hatCol: "#1f1f23",
  moustache: "#dcdad2",
  scarf: "#5e4d72",
  pattern: "plaid",
  patternCol: "#cdbb8c",
  build: "adult",
};

// L123: each speaking hero is bound to its named Outfit right next to the speaker id (gender == voice gender).
export const HERO_CAST = [
  { speaker: "jaka", outfit: OUTFIT_JAKA }, // id_male_energetic (male)
  { speaker: "bu_tini", outfit: OUTFIT_BU_TINI }, // id_ibu_sepuh (female)
  { speaker: "rafi", outfit: OUTFIT_RAFI }, // id_male_young (male)
] as const;

const HERO_OUTFITS: Outfit[] = [OUTFIT_JAKA, OUTFIT_BU_TINI, OUTFIT_RAFI, OUTFIT_IBU, OUTFIT_OJEK, OUTFIT_SMA, OUTFIT_KAKEK];

const BAG_PROP: HeldProp = { kind: "plastic_bag", contents: "groceries" };
const COFFEE_PROP: HeldProp = { kind: "coffee" };

// ---------------------------------------------------------------------------
// Mood profile per shot (shared by the world lighting and the composition).
// ---------------------------------------------------------------------------
export function resolveHihuShotProfile(shotId: number): PbrQualityProfile {
  const beat = STORY_BEATS.find((b) => b.id === (SHOT_BEATS[shotId] ?? 1)) ?? STORY_BEATS[0];
  const prof = synthesizeMoodRecipe(beat.mood).profile;
  return {
    ...prof,
    envIntensity: 0.82,
    sun: { ...prof.sun, intensity: 2.5, color: "#fff0d2" },
    hemi: { ...prof.hemi, intensity: 0.56 },
    scatter: { ...prof.scatter, sunGlowCol: "#ffd9a0", sunGlowStr: 0.26 },
  };
}

// ---------------------------------------------------------------------------
// Asset loading (CC0: morning HDRI + PBR sets + 3 prop GLBs)
// ---------------------------------------------------------------------------
let loadedPack: { assets: LoadedAssets } | null = null;
let loadPromise: Promise<{ assets: LoadedAssets }> | null = null;

export function waitHihuAlarmAssets(): Promise<{ assets: LoadedAssets }> {
  if (!loadPromise) {
    loadPromise = preloadAssetPack({
      hdris: { morning: "pbr/hdri/kiara_3_morning_1k.hdr" },
      pbr: [
        "concrete_floor_damaged_01",
        "concrete_moss",
        "clay_plaster",
        "clay_roof_tiles_02",
        "chipped_concrete",
        "asphalt_02",
        "brown_planks_05",
        "brick_moss_001",
        "bamboo_wall",
      ],
      glbs: {
        metal_trash_can: CC0_MODELS.metal_trash_can,
        anthurium_botany_01: CC0_MODELS.anthurium_botany_01,
        fern_02: CC0_MODELS.fern_02,
      },
    }).then((assets) => {
      loadedPack = { assets };
      return loadedPack;
    });
  }
  return loadPromise;
}

// ---------------------------------------------------------------------------
// Bespoke 3D set pieces
// ---------------------------------------------------------------------------

/** Chalk score board: SKOR HIHU JAKA with bars 5 / 3 / 0 + an ILUSTRASI plate. FrontSide + opaque + repeat.x = 1 (L060). */
function createAlarmBoard(): THREE.Group {
  const g = new THREE.Group();
  g.name = "papan_alarm";
  const W = 1024;
  const H = 768;
  const cv = document.createElement("canvas");
  cv.width = W;
  cv.height = H;
  const c = cv.getContext("2d")!;
  c.fillStyle = "#2b2f33";
  c.fillRect(0, 0, W, H);
  // chalk smudges
  c.fillStyle = "rgba(255,255,255,0.045)";
  for (let i = 0; i < 26; i++) c.fillRect((i * 97) % W, (i * 61) % H, 160, 22);
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.fillStyle = "#f3ead4";
  c.font = "bold 84px Arial, sans-serif";
  c.fillText("SKOR HIHU JAKA", W / 2, 92);
  c.fillRect(120, 150, W - 240, 5);
  const rows: Array<{ label: string; filled: number; score: string }> = [
    { label: "HARI 1", filled: 5, score: "5/5" },
    { label: "HARI 2", filled: 3, score: "3/5" },
    { label: "HARI 3", filled: 0, score: "0/5" },
  ];
  rows.forEach((r, i) => {
    const y = 270 + i * 150;
    c.textAlign = "left";
    c.fillStyle = "#f3ead4";
    c.font = "bold 60px Arial, sans-serif";
    c.fillText(r.label, 70, y);
    for (let k = 0; k < 5; k++) {
      const x = 330 + k * 92;
      if (k < r.filled) {
        c.fillStyle = "#e9d27a";
        c.fillRect(x, y - 38, 74, 76);
      } else {
        c.strokeStyle = "rgba(243,234,212,0.55)";
        c.lineWidth = 5;
        c.strokeRect(x + 2, y - 36, 70, 72);
      }
    }
    c.textAlign = "right";
    c.fillStyle = i === 2 ? "#ff9a7a" : "#f3ead4";
    c.font = "bold 66px Arial, sans-serif";
    c.fillText(r.score, W - 50, y);
  });
  // ILUSTRASI plate (story illustration, NOT research data)
  c.fillStyle = "#e9d27a";
  c.fillRect(250, 668, 524, 72);
  c.textAlign = "center";
  c.fillStyle = "#2b2f33";
  c.font = "bold 44px Arial, sans-serif";
  c.fillText("ILUSTRASI CERITA", W / 2, 706);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.repeat.x = 1;
  tex.anisotropy = 8;
  const face = new THREE.Mesh(
    new THREE.PlaneGeometry(1.3, 0.975),
    new THREE.MeshBasicMaterial({ map: tex, side: THREE.FrontSide, transparent: false, opacity: 1 }),
  );
  face.position.set(0, 1.2, 0.05);
  const wood = new THREE.MeshStandardMaterial({ color: "#6a4a30", roughness: 0.85 });
  const frame = new THREE.Mesh(new THREE.BoxGeometry(1.42, 1.09, 0.07), wood);
  frame.position.set(0, 1.2, 0.0);
  g.add(frame, face);
  for (const px of [-0.52, 0.52]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.95, 0.09), wood);
    post.position.set(px, 0.975, -0.06);
    g.add(post);
  }
  g.traverse((o) => {
    if ((o as THREE.Mesh).isMesh) {
      o.castShadow = true;
    }
  });
  return g;
}

/** Signature: small concrete irrigation flume (saluran irigasi kecil) along the sawah side of the road. */
function createIrrigationFlume(): THREE.Group {
  const g = new THREE.Group();
  g.name = "sig_saluran_irigasi_kecil";
  const concrete = new THREE.MeshStandardMaterial({ color: "#a39d8e", roughness: 0.92 });
  const water = new THREE.MeshStandardMaterial({ color: "#6f9aa3", roughness: 0.18, metalness: 0.12, emissive: "#1d3a42", emissiveIntensity: 0.18 });
  const len = 18;
  for (const sx of [-0.27, 0.27]) {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.34, len), concrete);
    wall.position.set(sx, 0.17, 0);
    wall.castShadow = wall.receiveShadow = true;
    g.add(wall);
  }
  const bed = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.06, len), concrete);
  bed.position.set(0, 0.03, 0);
  bed.receiveShadow = true;
  const surface = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.04, len), water);
  surface.position.set(0, 0.2, 0);
  g.add(bed, surface);
  // small sluice gate every 6 m
  for (const z of [-6, 0, 6]) {
    const gate = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.42, 0.06), new THREE.MeshStandardMaterial({ color: "#4a5a66", roughness: 0.55, metalness: 0.5 }));
    gate.position.set(0, 0.21, z);
    g.add(gate);
  }
  return g;
}

/** Signature: scarecrow (orang-orangan sawah) with caping + a red shirt, tilted pole. */
function createScarecrow(): THREE.Group {
  const g = new THREE.Group();
  g.name = "sig_orang_orangan_sawah";
  const wood = new THREE.MeshStandardMaterial({ color: "#6a4a30", roughness: 0.9 });
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 2.0, 7), wood);
  pole.position.y = 1.0;
  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 1.5, 7), wood);
  arm.rotation.z = Math.PI / 2;
  arm.position.y = 1.55;
  const shirt = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.66, 0.14), new THREE.MeshStandardMaterial({ color: "#c33f2e", roughness: 0.9 }));
  shirt.position.y = 1.34;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 10), new THREE.MeshStandardMaterial({ color: "#d8b988", roughness: 0.95 }));
  head.position.y = 1.82;
  const caping = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.26, 14), new THREE.MeshStandardMaterial({ color: "#c9ad62", roughness: 0.9 }));
  caping.position.y = 2.02;
  const rag = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.5), new THREE.MeshStandardMaterial({ color: "#e8d9a8", roughness: 0.95, side: THREE.DoubleSide }));
  rag.position.set(0.82, 1.28, 0);
  g.add(pole, arm, shirt, head, caping, rag);
  g.traverse((o) => {
    if ((o as THREE.Mesh).isMesh) o.castShadow = true;
  });
  return g;
}

/** Signature: tall firewood stack (tumpukan kayu bakar tinggi) under a small sheet-iron lean-to. */
function createFirewoodStack(): THREE.Group {
  const g = new THREE.Group();
  g.name = "sig_tumpukan_kayu_bakar_tinggi";
  const logMat = [
    new THREE.MeshStandardMaterial({ color: "#7a5636", roughness: 0.9 }),
    new THREE.MeshStandardMaterial({ color: "#8b6540", roughness: 0.9 }),
    new THREE.MeshStandardMaterial({ color: "#5f4228", roughness: 0.92 }),
  ];
  const endMat = new THREE.MeshStandardMaterial({ color: "#c9a574", roughness: 0.85 });
  const logGeo = new THREE.CylinderGeometry(0.075, 0.075, 0.55, 8);
  logGeo.rotateX(Math.PI / 2); // logs run along z; the stack is wide (x) and tall (y), shallow (z)
  const rows = 11;
  for (let r = 0; r < rows; r++) {
    const n = 10 - Math.floor(r / 4);
    for (let i = 0; i < n; i++) {
      const log = new THREE.Mesh(logGeo, logMat[(r * 3 + i) % 3]);
      const jitter = ((i * 7 + r * 13) % 5) * 0.004;
      log.position.set((i - (n - 1) / 2) * 0.152 + (r % 2) * 0.07, 0.08 + r * 0.147, jitter);
      log.rotation.y = ((i + r) % 3 - 1) * 0.025;
      log.castShadow = log.receiveShadow = true;
      g.add(log);
      const cap = new THREE.Mesh(new THREE.CircleGeometry(0.07, 8), endMat);
      cap.position.set(log.position.x, log.position.y, 0.276 + jitter);
      g.add(cap);
    }
  }
  // two corner posts + a tilted sheet-iron lean-to roof
  const postMat = new THREE.MeshStandardMaterial({ color: "#4d3924", roughness: 0.9 });
  for (const px of [-0.82, 0.82]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.07, 1.95, 0.07), postMat);
    post.position.set(px, 0.97, 0.3);
    g.add(post);
  }
  const roof = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.03, 0.8), new THREE.MeshStandardMaterial({ color: "#8d949a", roughness: 0.5, metalness: 0.55 }));
  roof.position.set(0.0, 2.0, 0.05);
  roof.rotation.x = 0.12;
  roof.castShadow = true;
  g.add(roof);
  return g;
}

/** Small white chicken (ayam) for the day-1 near miss. */
function createChicken(): THREE.Group {
  const g = new THREE.Group();
  g.name = "ayam_lewat";
  const white = new THREE.MeshStandardMaterial({ color: "#f1ebdd", roughness: 0.9 });
  const red = new THREE.MeshStandardMaterial({ color: "#c93a2e", roughness: 0.8 });
  const orange = new THREE.MeshStandardMaterial({ color: "#e0983a", roughness: 0.8 });
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 10), white);
  body.scale.set(1.25, 1, 0.95);
  body.position.y = 0.3;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), white);
  head.position.set(0.2, 0.46, 0);
  const comb = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.08, 6), red);
  comb.position.set(0.2, 0.55, 0);
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.07, 6), orange);
  beak.rotation.z = -Math.PI / 2;
  beak.position.set(0.28, 0.45, 0);
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.2, 6), white);
  tail.rotation.z = Math.PI * 0.62;
  tail.position.set(-0.24, 0.4, 0);
  g.add(body, head, comb, beak, tail);
  for (const lz of [-0.05, 0.05]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.16, 5), orange);
    leg.position.set(0, 0.1, lz);
    g.add(leg);
  }
  g.traverse((o) => {
    if ((o as THREE.Mesh).isMesh) o.castShadow = true;
  });
  return g;
}

// ---------------------------------------------------------------------------
// Rider acting (all SEATED — L120). `u` = seconds relative to the pass moment.
// ---------------------------------------------------------------------------
type Act = {
  expr: Expr;
  legKick?: number;
  lookDown?: boolean;
  wave?: number;
  pose?: ArmPose;
  facing: -1 | 0 | 1;
  look: number;
  shock?: boolean;
  tilt: number;
  yawBike: number;
  pitchBike: number;
};

const q = (x: number, step = 0.1): number => Math.round(x / step) * step;
const env = (u: number, a: number, b: number): number => (u >= a && u <= b ? Math.sin(((u - a) / (b - a)) * Math.PI) : 0);

function reactionAct(ev: RiderEvent, t: number): Act {
  const u = t - ev.tPass;
  const base: Act = { expr: "neutral", facing: 0, look: 0, tilt: 0, yawBike: 0, pitchBike: 0 };
  switch (ev.reaction) {
    case "kick_big": {
      const k = env(u, -0.3, 1.3);
      return {
        ...base,
        expr: u < -0.25 ? "smile" : u < 0.9 ? "shock" : "nervous",
        lookDown: u > -0.3 && u < 1.1,
        legKick: q(Math.max(0, Math.sin(((u + 0.3) / 1.5) * Math.PI * 2.4)) * (u > -0.3 && u < 1.2 ? 1 : 0), 0.2),
        shock: u > -0.1 && u < 0.5,
        tilt: q(k * 6, 2),
      };
    }
    case "brake_hard": {
      const brake = env(u, -0.4, 0.5);
      return {
        ...base,
        expr: u < -0.3 ? "smile" : u < 0.7 ? "shock" : "nervous",
        lookDown: u > -0.2 && u < 0.9,
        shock: u > -0.2 && u < 0.4,
        pitchBike: -0.055 * brake,
        tilt: q(brake * 8, 2),
      };
    }
    case "stuck_foot":
      return {
        ...base,
        expr: u < -0.1 ? "smile" : u < 0.8 ? "nervous" : "pained",
        lookDown: u > -0.2 && u < 1.4,
        legKick: u > -0.2 && u < 1.4 ? 1 : 0,
        tilt: u > -0.2 ? 6 : 0,
      };
    case "wobble": {
      const w = env(u, -0.5, 1.4);
      return {
        ...base,
        expr: u < -0.35 ? "smile" : "shock",
        lookDown: u > -0.4 && u < 1.0,
        legKick: q(u > -0.3 && u < 0.6 ? 0.4 : 0, 0.2),
        yawBike: 0.2 * Math.sin((u + 0.5) * 9) * w,
        tilt: q(Math.sin((u + 0.5) * 9) * w * 10, 2),
      };
    }
    case "hesitant":
      return {
        ...base,
        expr: u < -0.1 ? "neutral" : u < 0.5 ? "nervous" : "stern",
        lookDown: u > 0.0 && u < 0.5,
        legKick: u > 0.05 && u < 0.5 ? 0.4 : 0,
        facing: 1,
        look: 0.5,
        tilt: 0,
      };
    case "hihu_back": {
      const on = u > -0.5 && u < 1.4;
      return {
        ...base,
        expr: on ? (u < 0.4 ? "grin" : "laugh") : "smile",
        wave: on ? q(Math.sin(t * 9) * 0.9, 0.3) : undefined,
        facing: 1,
        look: 0.8,
      };
    }
    case "fake_kick": {
      const on = u > -0.2 && u < 1.2;
      return {
        ...base,
        expr: on ? "smile" : "neutral",
        legKick: on ? q(Math.max(0, Math.sin(((u + 0.2) / 1.4) * Math.PI * 2.2)), 0.2) : 0,
        facing: 1,
        look: 0.7,
        wave: on && u > 0.5 ? q(Math.sin(t * 7) * 0.8, 0.4) : undefined,
      };
    }
    case "wave_off": {
      const on = u > -0.3 && u < 1.4;
      return {
        ...base,
        expr: on ? "eye_roll" : "neutral",
        wave: on ? q(0.7 + Math.sin(t * 6) * 0.3, 0.3) : undefined,
        facing: 1,
        look: 0.6,
      };
    }
    case "ignore":
      return { ...base, expr: u > -0.2 && u < 1.0 ? "stern" : "neutral", look: 0.0, facing: 0 };
    case "eye_roll":
    case "ignore_roll": {
      const on = u > -0.4 && u < 1.2;
      return { ...base, expr: on ? "eye_roll" : "smug", facing: 0, look: 0.2, tilt: on ? 3 : 0 };
    }
    default:
      return base;
  }
}

// ---------------------------------------------------------------------------
// Parked spectators (final beats): seated on their parked bikes, mouths closed.
// ---------------------------------------------------------------------------
type Park = { x: number; z: number; yaw: number };
const SPECTATOR_PARK: Partial<Record<RiderId, Park>> = {
  ibu: { x: -0.6, z: -3.7, yaw: 0.4 },
  ojek: { x: 2.55, z: -3.5, yaw: -0.3 },
  sma: { x: -2.0, z: -1.5, yaw: 0.3 },
  kakek: { x: 0.5, z: -6.3, yaw: 0.1 },
};
const T_SPECTATORS = 50.4;

type RiderState = {
  on: boolean;
  x: number;
  z: number;
  yaw: number;
  pitch: number;
  y: number;
  odo: number;
  kick01: number;
  lamp: boolean;
  act: Act;
  key: string;
};

const OFF: RiderState = { on: false, x: 0, z: 0, yaw: 0, pitch: 0, y: 0, odo: 0, kick01: 0, lamp: true, act: { expr: "neutral", facing: 0, look: 0, tilt: 0, yawBike: 0, pitchBike: 0 }, key: "off" };

function riderState(id: RiderId, t: number): RiderState {
  // Pass-by events of this rider (Day 1-3).
  for (const ev of RIDER_EVENTS) {
    if (ev.rider !== id) continue;
    // visible from just before its own shot starts (the dissolve half-length) until it has passed the lens
    const showFrom = Math.max(ev.tPass - 2.7, (SHOTS[ev.shot - 1].a - 5) / FPS);
    if (t >= showFrom && t <= ev.tPass + 2.0) {
      const z = riderZ(ev, t);
      if (z > 4.5) continue;
      const act = reactionAct(ev, t);
      const sway = ev.reaction === "wobble" ? act.yawBike : 0;
      return {
        on: true,
        x: ev.lane + sway * 1.4,
        z,
        yaw: sway,
        pitch: act.pitchBike,
        y: 0,
        odo: z + 40,
        kick01: 0,
        lamp: true,
        act,
        key: ev.id,
      };
    }
  }
  if (id === "rafi") {
    // HOOK: Rafi's bike parked, stand TUCKED, he looks down checking.
    if (t < 5.3) {
      const down = t > 1.6 ? 1 : 0;
      return {
        on: true,
        x: RAFI_PARK_BASE[0],
        z: RAFI_PARK_BASE[2],
        yaw: 0,
        pitch: 0,
        y: 0,
        odo: 0,
        kick01: 0,
        lamp: true,
        act: { expr: down ? "nervous" : "neutral", lookDown: down === 1, legKick: down ? q(Math.max(0, Math.sin((t - 1.6) * 5.5)) * 0.8, 0.2) : 0, facing: 0, look: 0, tilt: 0, yawBike: 0, pitchBike: 0 },
        key: "hook",
      };
    }
    // HARI 4
    if (t >= T_RAFI4_START - 0.1 && t <= T_STOP + 12) {
      const s = rafi4At(t);
      const bump = t > T_BUMP - 0.05 && t < T_BUMP + 0.35 ? 0.055 * Math.sin(((t - (T_BUMP - 0.05)) / 0.4) * Math.PI) : 0;
      const talking = t >= 43.4 && t <= 48.8;
      let act: Act = { expr: "smile", facing: 0, look: 0, tilt: 0, yawBike: 0, pitchBike: 0 };
      if (t < T_BUMP) act = { ...act, expr: "smile", look: 0.2 };
      else if (t < 43.4) act = { ...act, expr: t < 41.4 ? "dazed" : "stern", facing: 1, look: 0.7 };
      else if (t < 47.25) {
        const eye = t < 45.0;
        act = { ...act, expr: eye ? "eye_roll" : "smug", facing: 1, look: 0.55, tilt: 3 };
      } else if (t < 49.4) {
        act = { ...act, expr: t < 48.4 ? "shock" : "jaw_drop", pose: "hands_up_shock", shock: t < 48.2, facing: 0, look: 0 };
      } else {
        act = { ...act, expr: t < 51.5 ? "dazed" : "pained", pose: poseAtBeat(t, 49.4, [{ afterSec: 0, pose: "hands_up_shock" }, { afterSec: 1.3, pose: "idle" }]).pose };
      }
      void talking;
      return {
        on: true,
        x: RAFI4_X,
        z: s.z,
        yaw: 0,
        pitch: 0,
        y: bump,
        odo: s.z + 40,
        kick01: s.standDown01,
        lamp: s.lampOn,
        act,
        key: "h4",
      };
    }
  }
  // Closing spectators.
  const park = SPECTATOR_PARK[id];
  if (park && t >= T_SPECTATORS) {
    const phase = Math.sin((t - T_SPECTATORS) * 2.1 + park.x);
    const watching: Expr = id === "kakek" ? "smile" : id === "ojek" ? "shock" : "nervous";
    return {
      on: true,
      x: park.x,
      z: park.z,
      yaw: park.yaw,
      pitch: 0,
      y: 0,
      odo: 0,
      kick01: 0,
      lamp: true,
      act: { expr: watching, facing: park.x < 1.4 ? 1 : -1, look: 0.6, tilt: q(phase * 2, 2), yawBike: 0, pitchBike: 0 },
      key: "spectator",
    };
  }
  return OFF;
}

// ---------------------------------------------------------------------------
// World
// ---------------------------------------------------------------------------
export function createHihuAlarmWorld(): StoryWorld {
  const root = new THREE.Group();
  root.name = "hihu_standar_alarm_palsu_world";
  const pool = new Pool();
  const actorsPool: Actor[] = [];
  const fxsPool: Fx[] = [];
  const assets: LoadedAssets = loadedPack?.assets ?? { hdris: {}, pbr: {}, glbs: {} };

  const sky = createSkyRig(root, { shadowRange: 28, withClouds: true });
  root.add(
    createHorizonEnvironment({
      key: "hh_hor",
      biome: "forest_valley",
      assets,
      center: [0, 0, -4],
      baseY: -0.16,
      outerRadius: 200,
      // L122: far background is never bare fog (SITE_PLAN far field).
      setting: "kampung sawah pematang pinggir kebun, pagi hari",
      farField: { theme: "sawah", landmarks: ["bambu", "beringin", "pohon_rimbun"] },
    }),
  );

  // 1. The story-fitted street (L124 SitePlan literals — replayed by qa_site_plan).
  const street = createVillageStreet({
    key: "street_hihu_standar_alarm_palsu",
    assets,
    archetype: "ks_kampung_sawah_pematang_62402",
    seed: 262402,
    lengthM: 52,
    alleyWidthM: 4.4,
    layout: "variable_width",
    edgeLeft: "sawah",
    edgeRight: "houses",
    reserveHeroLot: { side: "right", z: -4, width: 6.2 },
    site: SITE_PLAN,
  });
  root.add(street.group);
  const reg = registryFromZones(street.surfaces);

  // 2. Warung Bu Tini on the reserved hero lot (right side, faces the road).
  const lot = street.zoning.heroLots[0];
  const warung = createJavaneseWarungSaung({
    key: "hh_warung",
    assets,
    title: "WARUNG BU TINI",
    subtitle: "KOPI • GORENGAN • PULSA",
    signStyle: "spanduk_warung",
    roofCol: "#8f5a3c",
  });
  warung.group.position.set(...lot.pos);
  warung.group.rotation.y = lot.rotY;
  warung.setLampOn(false);
  root.add(warung.group);

  // 3. Polisi tidur (yellow-black rubber bump) across the road at z = -7.4.
  const bump = createRoadsideSpeedBump({ key: "hh_bump", assets, widthM: 6.4, depthM: 0.56, heightM: 0.095, ribCount: 9 });
  bump.position.set(0, 0, BUMP_Z);
  root.add(bump);

  // 4. Chalk alarm board.
  const board = createAlarmBoard();
  board.position.set(ALARM_BOARD_POS[0], 0, ALARM_BOARD_POS[2]);
  board.rotation.y = -1.0; // faces the road + the macro camera (normal ~ -x/+z)
  root.add(board);

  // 5. Signatures (SITE_PLAN: build + show).
  const flume = createIrrigationFlume();
  flume.position.set(-4.5, 0, -6);
  root.add(flume);
  const scarecrow = createScarecrow();
  scarecrow.position.set(-4.7, 0, -7.8);
  scarecrow.rotation.y = 0.5;
  scarecrow.rotation.z = 0.05;
  root.add(scarecrow);
  const firewood = createFirewoodStack();
  firewood.position.set(5.5, 0, -6.62);
  root.add(firewood);

  // 6. CC0 dressing declared in breakdown.ts (world audit replays these).
  root.add(placeCC0Model(assets.glbs.anthurium_botany_01, { pos: [4.4, 0, -0.3], targetHeight: 0.68, rotY: 0.6, surfaceRegistry: reg, label: "pot_anthurium_warung" }));
  root.add(placeCC0Model(assets.glbs.metal_trash_can, { pos: [7.2, 0, -0.5], targetHeight: 0.72, surfaceRegistry: reg, label: "trash_can_warung" }));

  // 7. Six motorbikes (5 riders + 1 demo bike for the side-stand macro).
  const mkBike = (key: string, bodyCol: string, plate: string): ReturnType<typeof createMotorbikeRig> => {
    const m = createMotorbikeRig({ key: `hh_${key}`, bodyCol, plateText: plate });
    m.group.visible = false;
    root.add(m.group);
    return m;
  };
  const bikes: Record<RiderId | "demo", ReturnType<typeof createMotorbikeRig>> = {
    ibu: mkBike("ibu", "#3f9a8f", "AD 5521 TN"),
    ojek: mkBike("ojek", "#c9611f", "AD 2087 OJ"),
    sma: mkBike("sma", "#b83a3a", "AD 6140 SM"),
    kakek: mkBike("kakek", "#6d6a4d", "AD 1963 KK"),
    rafi: mkBike("rafi", "#e9e3d3", "AD 4127 HH"),
    demo: mkBike("demo", "#e9e3d3", "AD 4127 HH"),
  };

  const chicken = createChicken();
  chicken.visible = false;
  root.add(chicken);

  // Morning mist over the paddies + sunlit dust.
  const atmo = createMoodAtmosphere(
    root,
    { x: [-6, 6], y: [0.3, 3.8], z: [-24, 6] },
    [
      { kind: "ground_mist", count: 20, color: "#e8efe0", opacity: 0.16, size: 2.8, speed: 0.14, minY: 0.06, maxY: 0.6 },
      { kind: "sunlit_dust", count: 110, color: "#fff0c4", opacity: 0.55, size: 0.08, speed: 0.24, minY: 0.4, maxY: 3.4 },
    ],
    { minCamDist: 1.8 },
  );

  const _camRight = new THREE.Vector3();

  const update = (shotId: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene, gl?: THREE.WebGLRenderer): V3 => {
    const t = f / FPS;
    const shot = SHOTS.find((s) => s.id === shotId) ?? SHOTS[0];
    const shotStartSec = shot.a / FPS;
    const [kx, ky] = evalKicks(KICKS, f, FPS);
    const baseCam = cameraFor(shotId, f);
    const camSpec: Cam = { pos: [baseCam.pos[0] + kx, baseCam.pos[1] + ky, baseCam.pos[2]], look: baseCam.look, fov: baseCam.fov, roll: baseCam.roll };

    const sunDir = applyPBRShotLighting(sky, shotId, "day", camSpec, cam, scene, {
      gl,
      hdriKey: "morning",
      hdriTex: assets.hdris.morning,
      profileOverride: resolveHihuShotProfile(shotId),
      sunMode: "world",
      sunAz: shot.sunAz ?? 22,
      sunEl: shot.sunEl ?? 19,
      godRaysOpacity: 0.16,
      sunFlareOpacity: 0.2,
      godRaysAnchor: "world",
      godRaysShimmer: 0.2,
      godRaysTime: t,
    });
    atmo.update(t, cam.position);

    _camRight.setFromMatrixColumn(cam.matrixWorld, 0).normalize();
    const lAng = cardLightAngle(sunDir, _camRight);

    // ---- bikes + riders -------------------------------------------------
    const actors: ActorPlace[] = [];
    const lipRafi = lipSyncAt(t, WORDS, "rafi");
    const lipJaka = lipSyncAt(t, WORDS, "jaka");
    const lipTini = lipSyncAt(t, WORDS, "bu_tini");

    const riderOutfit: Record<RiderId, Outfit> = { ibu: OUTFIT_IBU, ojek: OUTFIT_OJEK, sma: OUTFIT_SMA, kakek: OUTFIT_KAKEK, rafi: OUTFIT_RAFI };
    const riderProp: Partial<Record<RiderId, HeldProp>> = { ibu: BAG_PROP };
    (Object.keys(riderOutfit) as RiderId[]).forEach((id, idx) => {
      const st = riderState(id, t);
      const bike = bikes[id];
      bike.group.visible = st.on;
      if (!st.on) return;
      bike.group.position.set(st.x, st.y, st.z);
      bike.group.rotation.set(st.pitch, st.yaw, 0);
      bike.setDistance(st.odo, st.yaw * 2.2);
      bike.setKickstand?.(st.kick01);
      bike.setLampOn(st.lamp);
      const off = -0.24;
      const rx = st.x + off * Math.sin(st.yaw);
      const rz = st.z + off * Math.cos(st.yaw);
      const seed = 31 + idx * 17;
      const blink = blinkAt(t, seed, FPS);
      const breath = idleBreath(t, seed);
      const a = st.act;
      const lip = id === "rafi" ? lipRafi : null;
      const expr: Expr = id === "rafi" && lip && lip.cue.speaking && (st.key === "h4") ? speakingExpr(t, WORDS, "rafi", a.expr === "eye_roll" ? "smug" : a.expr, a.expr) : a.expr;
      const pose: ArmPose = a.pose ?? "idle";
      const prop = riderProp[id];
      const kickKey = a.legKick !== undefined ? a.legKick.toFixed(1) : "n";
      const waveKey = a.wave !== undefined ? a.wave.toFixed(1) : "n";
      actors.push({
        key: `rd_${id}_${expr}_${pose}_k${kickKey}_w${waveKey}_ld${a.lookDown ? 1 : 0}_f${a.facing}_s${a.shock ? 1 : 0}_t${a.tilt}_lip${lip ? lip.key : "0"}_p${prop ? 1 : 0}_b${blink}_r${breath.keyBucket}`,
        x: rx,
        y: st.y + 0.16,
        z: rz,
        groundY: 0,
        draw: (p: Pen) => {
          bodyFront(p, riderOutfit[id], {
            phase: (t * 2) % 1,
            mode: "ride_moto",
            armPose: pose,
            expr,
            blink,
            mouthOverride: lip ? lip.mouth : undefined,
            facing: a.facing,
            look: a.look,
            lookDown: a.lookDown,
            legKickLeft: a.legKick,
            wave: a.wave,
            prop,
            tilt: a.tilt,
            headTilt: breath.headTilt + (lip ? lip.cue.headNodDeg : 0),
            breath: breath.breath,
            shockLines: a.shock,
            light: lAng,
            seed,
          });
        },
      });
    });

    // Demo bike (side-stand macro, narrator explains the switch): stand drops
    // on "turun" (36.55 s), the lamp dies on "memutus mesin" (37.99 s).
    const demoOn = f >= 1012 && f <= 1164;
    bikes.demo.group.visible = demoOn;
    if (demoOn) {
      const dd = Math.max(0, Math.min(1, (t - 36.55) / 0.75));
      const down = dd * dd * (3 - 2 * dd);
      bikes.demo.group.position.set(1.4, 0, -4.8);
      bikes.demo.group.rotation.set(0, 0, 0);
      bikes.demo.setKickstand?.(down);
      bikes.demo.setLampOn(t < 37.99);
      const seed = 91;
      const blink = blinkAt(t, seed, FPS);
      const breath = idleBreath(t, seed);
      const ex: Expr = t < 37.0 ? "neutral" : "stern";
      actors.push({
        key: `rd_demo_${ex}_b${blink}_r${breath.keyBucket}`,
        x: 1.4,
        y: 0.16,
        z: -4.8 - 0.24,
        groundY: 0,
        draw: (p: Pen) => {
          bodyFront(p, OUTFIT_RAFI, { phase: 0, mode: "ride_moto", armPose: "idle", expr: ex, blink, facing: 0, look: 0, breath: breath.breath, headTilt: breath.headTilt, light: lAng, seed });
        },
      });
    }

    // Chicken crossing the road (HARI 1 ojek near miss, 13.3-14.4 s).
    const cu = (t - 13.25) / 1.2;
    chicken.visible = cu >= 0 && cu <= 1;
    if (chicken.visible) {
      chicken.position.set(2.7 - cu * 3.3, Math.abs(Math.sin(cu * 22)) * 0.03, -2.45);
      chicken.rotation.y = Math.PI; // faces -x (walking left across the road)
    }

    // ---- Jaka -----------------------------------------------------------
    const jp = jakaPosAt(t);
    const dashing = t > 41.3 && t < 42.2;
    {
      let pose: ArmPose = "idle";
      let expr: Expr = "smug";
      let prop: HeldProp | undefined;
      let facing: -1 | 0 | 1 = -1;
      const steps = (s: Array<{ afterSec: number; pose: ArmPose }>, from: number) => poseAtBeat(t, from, s).pose;
      if (shotId <= 2) {
        pose = "idle";
        expr = "smug";
        prop = COFFEE_PROP;
      } else if (shotId === 3) {
        pose = steps([{ afterSec: 0, pose: "point" }, { afterSec: 1.1, pose: "hands_up_shock" }], shotStartSec);
        expr = speakingExpr(t, WORDS, "jaka", "grin", "smug");
      } else if (shotId >= 4 && shotId <= 6) {
        pose = steps([{ afterSec: 0, pose: "akimbo" }, { afterSec: 1.2, pose: "laugh_bounce" }], shotStartSec);
        expr = exprAtBeat(t, shotStartSec, [{ afterSec: 0, expr: "smug" }, { afterSec: 1.3, expr: "grin" }], "smug");
      } else if (shotId === 7) {
        pose = steps([{ afterSec: 0, pose: "laugh_bounce" }, { afterSec: 1.4, pose: "akimbo" }], shotStartSec);
        expr = speakingExpr(t, WORDS, "jaka", "laugh", "grin");
      } else if (shotId >= 8 && shotId <= 9) {
        pose = steps([{ afterSec: 0, pose: "point" }, { afterSec: 1.4, pose: "arms_crossed" }], shotStartSec);
        expr = exprAtBeat(t, shotStartSec, [{ afterSec: 0, expr: "grin" }, { afterSec: 1.6, expr: "nervous" }], "grin");
      } else if (shotId === 10) {
        pose = steps([{ afterSec: 0, pose: "point" }, { afterSec: 0.9, pose: "shrug" }], shotStartSec);
        expr = exprAtBeat(t, shotStartSec, [{ afterSec: 0, expr: "nervous" }, { afterSec: 1.0, expr: "pained" }], "nervous");
      } else if (shotId >= 11 && shotId <= 13) {
        pose = steps([{ afterSec: 0, pose: "arms_crossed" }, { afterSec: 2.0, pose: "head_scratch" }], shotStartSec);
        expr = "pained";
      } else if (shotId === 14) {
        pose = "arms_crossed";
        expr = "nervous";
      } else if (shotId === 15) {
        pose = dashing ? "hands_up_shock" : "point";
        expr = speakingExpr(t, WORDS, "jaka", "shock", "shock");
        facing = -1;
      } else if (shotId >= 16 && shotId <= 17) {
        pose = steps([{ afterSec: 0, pose: "hands_up_shock" }, { afterSec: 1.5, pose: "head_scratch" }], shotStartSec);
        expr = "pained";
      } else if (shotId === 18) {
        pose = steps([{ afterSec: 0, pose: "shrug" }, { afterSec: 1.6, pose: "head_scratch" }], shotStartSec);
        expr = speakingExpr(t, WORDS, "jaka", "pained", "pained");
      } else {
        pose = steps([{ afterSec: 0, pose: "head_scratch" }, { afterSec: 1.8, pose: "arms_crossed" }], shotStartSec);
        expr = shotId === 19 ? "nervous" : "pained";
      }
      const seed = 11;
      const blink = blinkAt(t, 1, FPS);
      const breath = idleBreath(t, seed);
      const phase = dashing ? (t * 3.6) % 1 : 0;
      actors.push({
        key: `jaka_${shotId}_${pose}_${expr}_lip${lipJaka.key}_${prop ? 1 : 0}_d${dashing ? 1 : 0}_p${Math.round(phase * 10)}_r${breath.keyBucket}_b${blink}`,
        x: jp[0],
        y: 0,
        z: jp[2],
        groundY: 0,
        draw: (p: Pen) => {
          bodyFront(p, OUTFIT_JAKA, {
            phase,
            mode: dashing ? "run" : "stand",
            armPose: pose,
            expr,
            blink,
            mouthOverride: lipJaka.mouth,
            facing,
            look: -0.5,
            prop,
            propHand: prop ? "right" : undefined,
            headTilt: breath.headTilt + lipJaka.cue.headNodDeg,
            breath: breath.breath,
            light: lAng,
            seed,
          });
        },
      });
    }

    // ---- Bu Tini (behind her counter, on the warung plinth) ------------------
    {
      let pose: ArmPose;
      let expr: Expr;
      if (shotId === 7) {
        pose = poseAtBeat(t, 17.51, [{ afterSec: 0, pose: "arms_crossed" }, { afterSec: 1.7, pose: "akimbo" }]).pose;
        expr = speakingExpr(t, WORDS, "bu_tini", "smug", "stern");
      } else {
        pose = poseAtBeat(t, shotStartSec, [{ afterSec: 0, pose: "arms_crossed" }, { afterSec: 1.8, pose: "gossip_whisper" }]).pose;
        expr = shotId >= 14 ? exprAtBeat(t, shotStartSec, [{ afterSec: 0, expr: "nervous" }, { afterSec: 1.5, expr: "pained" }], "nervous") : "smile_closed";
      }
      const seed = 23;
      const blink = blinkAt(t, 2, FPS);
      const breath = idleBreath(t, seed);
      actors.push({
        key: `tini_${shotId}_${pose}_${expr}_lip${lipTini.key}_r${breath.keyBucket}_b${blink}`,
        x: BU_TINI_BASE[0],
        y: 0.24,
        z: BU_TINI_BASE[2],
        groundY: 0.24,
        draw: (p: Pen) => {
          bodyFront(p, OUTFIT_BU_TINI, {
            phase: 0,
            mode: "stand",
            armPose: pose,
            expr,
            blink,
            mouthOverride: lipTini.mouth,
            facing: -1,
            look: -0.4,
            headTilt: breath.headTilt + lipTini.cue.headNodDeg,
            breath: breath.breath,
            light: lAng,
            seed,
          });
        },
      });
    }

    // ---- background life: a petani (caping) working in the paddies -----------
    const crowd = createVillageCrowd(
      [
        { id: "petani", x: -6.4, z: -10.6, facing: "back", outfit: { gender: "male", hat: "caping" }, armPose: "idle" },
        { id: "pejalan", x: -3.8, z: -17.0, facing: "front", mode: "walk", phase: (t * 0.5) % 1, expr: "neutral", prop: { kind: "basket" } },
      ],
      t,
      lAng,
      FPS,
      { avoidOutfits: HERO_OUTFITS },
    );
    actors.push(...crowd);

    stageScene(root, pool, actorsPool, fxsPool, cam, "day", actors, []);
    return camSpec.look;
  };

  return { root, update };
}
