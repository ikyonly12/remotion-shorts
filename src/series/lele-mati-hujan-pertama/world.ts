// Lele Mati Hujan Pertama — World (v3.3).
// Bespoke `kampung_kolam_hujan` lane + Pak Bambang's terpal kolam (z -7..-1),
// Mbah Karto's yard + kolam semen + kipas jimat (z = 70) and an isolated 3D
// kolam cross-section cutaway (z = 140). Scene groups are mutually exclusive
// per shot (L090): the lane, the yard and the cutaway are never co-visible.
//
// L034 / L036 / L119: every on-screen speaker is lip-synced with
// `lipSyncAt(t, WORDS, speaker)` (WORDS keeps the `speaker` tags verbatim from
// words.json — the narrator is voice-only and never drives a mouth); every
// hero changes `expr` at least once per shot via `poseAtBeat` steps that
// CARRY `expr` into the actor Pool key.
// Handheld props are 2D-welded `HeldProp`s only (dupa, tongkat, kantong,
// phone) — never a 3D socket (V3.3_HANDHELD_2D_ONLY).
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { LoadedAssets, preloadAssetPack } from "../../core/assets";
import { createModularBuilding, createVillageStreet } from "../../core/architecture";
import { createKampungCat, createSwayingLaundry } from "../../core/ambientLife";
import { createMoodAtmosphere } from "../../core/atmosphere";
import {
  Actor,
  ActorPlace,
  Fx,
  Pool,
  blinkAt,
  cardLightAngle,
  createVillageCrowd,
  heroOutfitPreset,
  idleBreath,
  lipSyncAt,
  stageScene,
} from "../../core/cast";
import { CC0_MODELS, placeCC0Model } from "../../core/glbRegistry";
import { createHorizonEnvironment } from "../../core/horizon";
import { LightKey } from "../../core/lights";
import { makePBRMat } from "../../core/pbr";
import { synthesizeMoodRecipe } from "../../core/sceneBlueprint";
import { createSeedFromStoryTag, defineBespokeStreetSetting } from "../../core/storyWorldSettings";
import { signBoardTex } from "../../core/textures";
import { ArmPose, Expr, HeldProp, MouthK, Outfit, Pen, bodyFront, poseAtBeat } from "../../core/toon";
import { applyPBRShotLighting, createSkyRig } from "../../core/worldHelpers";
import { StoryWorld } from "../../core/ShortComposition";
import { Cam, FPS, V3, evalKicks } from "../../core/camera";
import {
  BAMBANG_BASE,
  BU_NARTI_BASE,
  BU_NARTI_YARD_BASE,
  CUTAWAY_ORIGIN,
  DUKUN_BASE,
  GOSIP_A_BASE,
  GOSIP_C_BASE,
  JALI_BASE,
  KAMPUNG_ARCHETYPE,
  KAMPUNG_SEED_TAG,
  KIPAS_POS,
  KOLAM_BAMBANG_POS,
  KOLAM_KARTO_POS,
  MBAH_KARTO_BASE,
  STORY_BEATS,
  WARGA_A_BASE,
  WARGA_B_BASE,
  WARGA_C_BASE,
  YARD_Z,
} from "./breakdown";
import { KICKS, SHOTS, SHOT_BEATS, WORDS, cameraFor } from "./story";

// ---------------------------------------------------------------------------
// Bespoke street setting (L089) + story-tag seed.
// ---------------------------------------------------------------------------
export const KAMPUNG_STREET_SEED = createSeedFromStoryTag(KAMPUNG_SEED_TAG);
const KAMPUNG_PALETTE = defineBespokeStreetSetting({
  id: KAMPUNG_ARCHETYPE,
  description: "Gang kampung sempit 4.4 m tepi kolam: rumah kapur pudar, atap seng berlumut, kolam terpal di lot kanan",
  walls: ["#d9d2c0", "#c8d3cf", "#e2d0b4", "#cfd9c8"],
  accents: ["#5b7a68", "#8b5a3c", "#3f586e"],
  roofs: ["#8c5a43", "#6e6a60", "#5d7a6a"],
  kinds: ["house_1f_classic", "house_limasan", "corner_kiosk"],
  roadPbr: "concrete_moss",
  roadCol: "#7b7a70",
  defaultWidthM: 4.4,
  openGardenChance: 0.35,
  groundCol: "#6f6656",
  posterLines: ["RT 03", "KAMPUNG KOLAM"],
});

// ---------------------------------------------------------------------------
// Cast outfits. Rotation N=3 (L087): Bu Narti + Mbah Karto use bank presets no
// shipped episode wore; Pak Bambang / Mas Jali / the dukun are bespoke.
// ---------------------------------------------------------------------------
const OUTFIT_BU_NARTI: Outfit = heroOutfitPreset("mbok_darmi_caping");
const OUTFIT_MBAH_KARTO: Outfit = heroOutfitPreset("pak_tua_botak_sarung");
const OUTFIT_PAK_BAMBANG: Outfit = {
  jacket: "#6c7f5a",
  pants: "#3d3a35",
  boots: "#2a231f",
  skin: "#dfb189",
  hair: "#1c191d",
  hairStyle: "sidepart",
  hat: "cap",
  hatCol: "#7a3a2a",
  moustache: "#2c2420",
  build: "adult",
};
const OUTFIT_MAS_JALI: Outfit = {
  jacket: "#3f6e8c",
  pants: "#2b3a52",
  boots: "#2a231f",
  skin: "#e6b896",
  hair: "#1c191d",
  hairStyle: "wavy",
  build: "adult",
};
const OUTFIT_DUKUN: Outfit = {
  jacket: "#1f1f24",
  pattern: "parang",
  patternCol: "#7a5a3a",
  pants: "#2a231f",
  boots: "#241d18",
  skin: "#d9a97f",
  hair: "#2a2420",
  hairStyle: "sidepart",
  hat: "headband",
  hatCol: "#6e1f1f",
  moustache: "#2a2420",
  build: "adult",
};
const HERO_OUTFITS: Outfit[] = [OUTFIT_BU_NARTI, OUTFIT_MBAH_KARTO, OUTFIT_PAK_BAMBANG, OUTFIT_MAS_JALI, OUTFIT_DUKUN];

// ---------------------------------------------------------------------------
// 2D-welded handheld props (customs drawn on the wrist).
// ---------------------------------------------------------------------------
const DUPA_PROP: HeldProp = {
  // Dupa kemenyan: small brass bowl on a chain with smoke curls.
  kind: "custom",
  draw: (p: Pen, hx: number, hy: number, u: number) => {
    p.stroke([[hx, hy - 30 * u], [hx, hy - 8 * u]], 2 * u, "#8a6a3e");
    p.poly(
      [[hx - 14 * u, hy - 8 * u], [hx + 14 * u, hy - 8 * u], [hx + 9 * u, hy + 8 * u], [hx - 9 * u, hy + 8 * u]],
      "#c9a227",
      2 * u,
    );
    p.poly([[hx - 11 * u, hy - 8 * u], [hx + 11 * u, hy - 8 * u], [hx + 9 * u, hy - 4 * u], [hx - 9 * u, hy - 4 * u]], "#3a2a1a", 1 * u);
    p.stroke([[hx - 3 * u, hy - 10 * u], [hx + 3 * u, hy - 24 * u], [hx - 4 * u, hy - 36 * u]], 2 * u, "#d8d8d8");
    p.stroke([[hx + 5 * u, hy - 10 * u], [hx + 10 * u, hy - 22 * u], [hx + 4 * u, hy - 32 * u]], 1.5 * u, "#e8e8e8");
  },
};
const TONGKAT_PROP: HeldProp = {
  // Walking stick, bamboo.
  kind: "custom",
  draw: (p: Pen, hx: number, hy: number, u: number) => {
    p.stroke([[hx, hy - 34 * u], [hx + 2 * u, hy + 52 * u]], 4 * u, "#8a6a3e");
    p.stroke([[hx - 6 * u, hy - 34 * u], [hx + 4 * u, hy - 34 * u]], 4 * u, "#8a6a3e");
    p.dot(hx + 1 * u, hy + 6 * u, 2 * u, "#5d4630");
  },
};
const KANTONG_PROP: HeldProp = { kind: "plastic_bag", contents: "groceries" };
const PHONE_PROP: HeldProp = { kind: "phone" };

// ---------------------------------------------------------------------------
// Bespoke geometry helpers
// ---------------------------------------------------------------------------
const paintGeo = (g: THREE.BufferGeometry, hex: string): THREE.BufferGeometry => {
  const c = new THREE.Color(hex);
  const n = g.attributes.position.count;
  const arr = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    arr[i * 3] = c.r;
    arr[i * 3 + 1] = c.g;
    arr[i * 3 + 2] = c.b;
  }
  g.setAttribute("color", new THREE.BufferAttribute(arr, 3));
  return g;
};

/** Lele (catfish): flat head, long body, pale belly, tail, barbels. Long axis = +X, belly = -Y. ~0.34 m. */
function createLeleGeometry(): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  const sphere = (sx: number, sy: number, sz: number, x: number, y: number, z: number, hex: string): void => {
    const g = new THREE.SphereGeometry(1, 10, 8);
    g.scale(sx, sy, sz);
    g.translate(x, y, z);
    parts.push(paintGeo(g, hex));
  };
  sphere(0.15, 0.034, 0.045, 0, 0, 0, "#3d423a");
  sphere(0.055, 0.03, 0.05, 0.14, -0.002, 0, "#33372f");
  sphere(0.075, 0.028, 0.01, -0.17, 0, 0, "#34382f");
  sphere(0.11, 0.017, 0.034, -0.005, -0.027, 0, "#d6cfbb");
  sphere(0.06, 0.012, 0.004, -0.03, 0.034, 0, "#2f332b");
  for (const z of [-0.035, 0.035]) {
    for (const dy of [-0.008, 0.006]) {
      const g = new THREE.CylinderGeometry(0.003, 0.002, 0.075, 4);
      g.rotateZ(Math.PI / 2);
      g.translate(0.2, dy, z);
      parts.push(paintGeo(g, "#2a2d26"));
    }
  }
  return mergeGeometries(parts, false) as THREE.BufferGeometry;
}

interface FishSchool {
  mesh: THREE.InstancedMesh;
  set: (i: number, pos: V3, rotY: number, rotZ: number, scale?: number) => void;
  flush: () => void;
}

function createFishSchool(count: number, geo: THREE.BufferGeometry, mat: THREE.Material): FishSchool {
  const mesh = new THREE.InstancedMesh(geo, mat, count);
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  mesh.frustumCulled = false;
  const d = new THREE.Object3D();
  return {
    mesh,
    set: (i, pos, rotY, rotZ, scale = 1) => {
      d.position.set(pos[0], pos[1], pos[2]);
      d.rotation.set(0, rotY, rotZ, "YXZ");
      d.scale.setScalar(scale);
      d.updateMatrix();
      mesh.setMatrixAt(i, d.matrix);
    },
    flush: () => {
      mesh.instanceMatrix.needsUpdate = true;
    },
  };
}

const sstep = (a: number, b: number, x: number): number => {
  const k = Math.min(1, Math.max(0, (x - a) / Math.max(1e-6, b - a)));
  return k * k * (3 - 2 * k);
};
const hash = (i: number, k: number): number => {
  const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return v - Math.floor(v);
};

// --- Kolam terpal (Pak Bambang) with dead + gasping lele ---------------------
function createKolamTerpalRig(opts: { key: string; geo: THREE.BufferGeometry }): {
  group: THREE.Group;
  dead: THREE.Object3D;
  gasp: THREE.Object3D;
  update: (t: number) => void;
} {
  const group = new THREE.Group();
  group.name = opts.key;
  const HX = 1.85;
  const HZ = 2.4;
  const rimMat = makePBRMat({ key: `${opts.key}_rim`, color: "#8a6b45", roughness: 0.9 });
  const bar = (w: number, d: number, x: number, z: number): void => {
    const m = new THREE.Mesh(new RoundedBoxGeometry(w, 0.46, d, 2, 0.03), rimMat);
    m.position.set(x, 0.23, z);
    m.castShadow = m.receiveShadow = true;
    group.add(m);
  };
  bar(2 * HX + 0.12, 0.12, 0, -HZ);
  bar(2 * HX + 0.12, 0.12, 0, HZ);
  bar(0.12, 2 * HZ, -HX, 0);
  bar(0.12, 2 * HZ, HX, 0);
  const postMat = makePBRMat({ key: `${opts.key}_pst`, color: "#6a5236", roughness: 0.92 });
  for (const [px, pz] of [[-HX, -HZ], [HX, -HZ], [-HX, HZ], [HX, HZ]] as const) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.62, 8), postMat);
    post.position.set(px, 0.31, pz);
    post.castShadow = true;
    group.add(post);
  }
  const liner = new THREE.Mesh(new THREE.PlaneGeometry(2 * HX - 0.1, 2 * HZ - 0.1), new THREE.MeshStandardMaterial({ color: "#2f4a42", roughness: 0.6 }));
  liner.rotation.x = -Math.PI / 2;
  liner.position.y = 0.1;
  group.add(liner);
  const water = new THREE.Mesh(
    new THREE.PlaneGeometry(2 * HX - 0.1, 2 * HZ - 0.1),
    new THREE.MeshStandardMaterial({ color: "#58786a", roughness: 0.12, metalness: 0.05, transparent: true, opacity: 0.9 }),
  );
  water.rotation.x = -Math.PI / 2;
  water.position.y = 0.34;
  water.receiveShadow = true;
  group.add(water);

  const fishMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55 });
  const DEAD_N = 150;
  const dead = createFishSchool(DEAD_N, opts.geo, fishMat);
  const GASP_N = 90;
  const gasp = createFishSchool(GASP_N, opts.geo, fishMat);
  const place = (i: number): { x: number; z: number; s: number; r: number } => {
    const cols = 10;
    const rows = Math.ceil(DEAD_N / cols);
    const cx = i % cols;
    const cz = Math.floor(i / cols);
    const x = -HX + 0.3 + (cx + 0.5 * hash(i, 1)) * ((2 * HX - 0.6) / cols);
    const z = -HZ + 0.3 + (cz + 0.5 * hash(i, 2)) * ((2 * HZ - 0.6) / rows);
    return { x, z, s: 0.85 + 0.35 * hash(i, 3), r: hash(i, 4) * Math.PI * 2 };
  };
  const bob = (t: number): void => {
    for (let i = 0; i < DEAD_N; i++) {
      const p = place(i);
      const wob = Math.sin(t * 0.7 + i) * 0.012;
      dead.set(i, [p.x, 0.355 + wob, p.z], p.r + Math.sin(t * 0.3 + i) * 0.05, Math.PI + (hash(i, 5) - 0.5) * 0.25, p.s);
    }
    // the macro-shot subject: one lele belly-up right in front of the macro lens
    dead.set(0, [5.0 - KOLAM_BAMBANG_POS[0], 0.356, -3.2 - KOLAM_BAMBANG_POS[2]], 0.5, Math.PI, 1.3);
    dead.flush();
    for (let i = 0; i < GASP_N; i++) {
      const p = place(i);
      const flick = Math.sin(t * (3 + hash(i, 6) * 2) + i) * 0.5 + 0.5;
      gasp.set(i, [p.x, 0.33 + flick * 0.025, p.z], p.r, 0.45 + flick * 0.25, p.s);
    }
    gasp.flush();
  };
  group.add(dead.mesh, gasp.mesh);
  bob(0);
  return { group, dead: dead.mesh, gasp: gasp.mesh, update: bob };
}

// --- Bale-bale (bamboo bench) + lampu teras ----------------------------------
function createBaleBale(): THREE.Group {
  const g = new THREE.Group();
  const mat = makePBRMat({ key: "lk_bale", color: "#b89a62", roughness: 0.88 });
  const deck = new THREE.Mesh(new RoundedBoxGeometry(0.95, 0.07, 1.9, 2, 0.02), mat);
  deck.position.set(0, 0.4, 0);
  deck.castShadow = deck.receiveShadow = true;
  g.add(deck);
  for (const [x, z] of [[-0.4, -0.85], [0.4, -0.85], [-0.4, 0.85], [0.4, 0.85]] as const) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.4, 8), mat);
    leg.position.set(x, 0.2, z);
    g.add(leg);
  }
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 10), new THREE.MeshBasicMaterial({ color: "#ffd9a0" }));
  bulb.position.set(0.1, 2.35, 0.2);
  g.add(bulb);
  return g;
}

// --- Kipas jimat (Mbah Karto) --------------------------------------------------
function createKipasJimatRig(opts: { key: string }): {
  group: THREE.Group;
  cloth: THREE.Object3D;
  update: (t: number) => void;
} {
  const group = new THREE.Group();
  group.name = opts.key;
  const bambu = makePBRMat({ key: `${opts.key}_bmb`, color: "#b49a54", roughness: 0.8 });
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + 0.4;
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.03, 1.2, 8), bambu);
    leg.position.set(Math.cos(a) * 0.18, 0.58, Math.sin(a) * 0.18);
    leg.rotation.z = -Math.cos(a) * 0.12;
    leg.rotation.x = Math.sin(a) * 0.12;
    leg.castShadow = true;
    group.add(leg);
  }
  const head = new THREE.Group();
  head.position.set(0, 1.12, 0.05);
  const metal = new THREE.MeshStandardMaterial({ color: "#cfcdbf", roughness: 0.45, metalness: 0.5 });
  const cage = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.012, 8, 28), metal);
  head.add(cage);
  const cage2 = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.008, 8, 22), metal);
  cage2.position.z = 0.002;
  head.add(cage2);
  const motor = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.16, 14), new THREE.MeshStandardMaterial({ color: "#d9d6c8", roughness: 0.6 }));
  motor.rotation.x = Math.PI / 2;
  motor.position.z = -0.1;
  head.add(motor);
  const blades = new THREE.Group();
  const bladeMat = new THREE.MeshStandardMaterial({ color: "#9fb4c2", roughness: 0.4, transparent: true, opacity: 0.85 });
  for (let i = 0; i < 3; i++) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 6), bladeMat);
    b.scale.set(0.1, 0.19, 0.012);
    b.position.set(0, 0.12, 0);
    const arm = new THREE.Group();
    arm.rotation.z = (i / 3) * Math.PI * 2;
    arm.add(b);
    blades.add(arm);
  }
  head.add(blades);
  group.add(head);
  // Price tag, faces +z (the camera / pond side).
  const tagTex = signBoardTex("lk_tag", ["Rp85.000"], { style: "poster_kertas", w: 256, h: 128, bg: "#e8d9a8", textCol: "#3a2418", accentBg: "#c63d28", accentCol: "#fff2dc", fontSize: 54 });
  tagTex.repeat.x = 1;
  const tag = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.17), new THREE.MeshBasicMaterial({ map: tagTex, side: THREE.FrontSide }));
  tag.position.set(0, 0.74, 0.2);
  group.add(tag);
  const string = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.14, 4), new THREE.MeshBasicMaterial({ color: "#5d4630" }));
  string.position.set(0, 0.86, 0.19);
  group.add(string);
  // Cable inside a PVC pipe (never touching the water).
  const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.1, 8), new THREE.MeshStandardMaterial({ color: "#e8e4d6", roughness: 0.5 }));
  pipe.position.set(0.12, 0.55, -0.08);
  group.add(pipe);
  // "Jimat" cloth veil (only before the reveal).
  const cloth = new THREE.Mesh(
    new THREE.LatheGeometry(
      [new THREE.Vector2(0.01, 0.34), new THREE.Vector2(0.18, 0.3), new THREE.Vector2(0.3, 0.12), new THREE.Vector2(0.34, -0.1)],
      18,
    ),
    new THREE.MeshStandardMaterial({ color: "#efe9d8", roughness: 0.9, side: THREE.DoubleSide }),
  );
  cloth.position.set(0, 1.12, 0.05);
  cloth.rotation.x = Math.PI / 2;
  group.add(cloth);
  const update = (t: number): void => {
    blades.rotation.z = t * 26;
  };
  return { group, cloth, update };
}

// --- Ripple rings on the Karto pond --------------------------------------------
function createRippleRings(opts: { y: number; origin: V3; count: number }): { group: THREE.Group; update: (t: number) => void } {
  const group = new THREE.Group();
  const rings: Array<{ m: THREE.Mesh; mat: THREE.MeshBasicMaterial; ph: number }> = [];
  for (let i = 0; i < opts.count; i++) {
    const mat = new THREE.MeshBasicMaterial({ color: "#e6f4f4", transparent: true, opacity: 0.35, depthWrite: false, side: THREE.DoubleSide });
    const m = new THREE.Mesh(new THREE.RingGeometry(0.92, 1.0, 32), mat);
    m.rotation.x = -Math.PI / 2;
    group.add(m);
    rings.push({ m, mat, ph: i / opts.count });
  }
  const update = (t: number): void => {
    for (const r of rings) {
      const u = (t * 0.55 + r.ph) % 1;
      const s = 0.2 + u * 1.7;
      r.m.scale.set(s, s * 0.8, 1);
      r.m.position.set(opts.origin[0], opts.y, opts.origin[2] + 0.3 + u * 1.1);
      r.mat.opacity = 0.4 * (1 - u);
    }
  };
  return { group, update };
}

// --- Cutaway: kolam cross-section (turnover) ------------------------------------
const T_COLD = 34.27; // "Padahal penyebabnya fisika..."
const T_SINK = 37.3; // "jadi lebih berat dan tenggelam"
const T_RISE = 39.84; // "Air dasar ... terdorong naik"
const T_GASP = 42.28; // "Lele pun kehabisan napas"
const TANK_W = 2.8;
const TANK_Y0 = 0.3;
const TANK_H = 3.0;

function createKolamSliceRig(opts: { key: string; geo: THREE.BufferGeometry }): { group: THREE.Group; update: (t: number) => void } {
  const group = new THREE.Group();
  group.name = opts.key;
  const teak = new THREE.MeshStandardMaterial({ color: "#4a3423", roughness: 0.78 });
  const brass = new THREE.MeshStandardMaterial({ color: "#c9a227", roughness: 0.35, metalness: 0.6 });
  const plinth = new THREE.Mesh(new RoundedBoxGeometry(3.5, 0.28, 1.6, 2, 0.04), teak);
  plinth.position.set(0, 0.14, 0);
  group.add(plinth);
  // frame posts + rails
  for (const x of [-1.42, 1.42]) {
    for (const z of [-0.46, 0.46]) {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, TANK_H + 0.1, 10), brass);
      p.position.set(x, TANK_Y0 + TANK_H / 2, z);
      group.add(p);
    }
  }
  for (const y of [TANK_Y0, TANK_Y0 + TANK_H]) {
    const r = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, TANK_W + 0.1, 8), brass);
    r.rotation.z = Math.PI / 2;
    r.position.set(0, y, 0.46);
    group.add(r);
  }
  // back panel (teal gradient)
  const backTex = (() => {
    const cv = document.createElement("canvas");
    cv.width = 8;
    cv.height = 256;
    const g = cv.getContext("2d")!;
    const gr = g.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, "#5aa9b0");
    gr.addColorStop(1, "#1d4a58");
    g.fillStyle = gr;
    g.fillRect(0, 0, 8, 256);
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  })();
  const back = new THREE.Mesh(new THREE.PlaneGeometry(TANK_W, TANK_H), new THREE.MeshBasicMaterial({ map: backTex }));
  back.position.set(0, TANK_Y0 + TANK_H / 2, -0.44);
  group.add(back);
  const waterH = TANK_H - 0.3; // water top at TANK_Y0 + waterH
  const waterTop = TANK_Y0 + waterH;
  const volMat = (hex: string, op: number): THREE.MeshBasicMaterial =>
    new THREE.MeshBasicMaterial({ color: hex, transparent: true, opacity: op, depthWrite: false });
  const vol = (hex: string, op: number, order: number): THREE.Mesh => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(TANK_W - 0.06, 1, 0.86), volMat(hex, op));
    m.renderOrder = order;
    m.frustumCulled = false;
    group.add(m);
    return m;
  };
  const body = vol("#3d8f9a", 0.35, 1);
  body.scale.y = waterH;
  body.position.set(0, TANK_Y0 + waterH / 2, 0);
  const surface = new THREE.Mesh(new THREE.PlaneGeometry(TANK_W - 0.06, 0.86), new THREE.MeshBasicMaterial({ color: "#bfeaf0", transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false }));
  surface.rotation.x = -Math.PI / 2;
  surface.position.set(0, waterTop, 0);
  surface.renderOrder = 2;
  group.add(surface);
  const film = vol("#cfeeff", 0.55, 3); // cold surface film
  const dark = vol("#2a1f18", 0.72, 4); // low-oxygen bottom layer
  // sinking cold blob
  const blobMat = new THREE.MeshBasicMaterial({ color: "#d6f2ff", transparent: true, opacity: 0.6, depthWrite: false });
  const blob = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), blobMat);
  blob.scale.set(1.0, 0.45, 0.38);
  blob.renderOrder = 5;
  group.add(blob);
  // arrows (cold = down, bottom = up)
  const mkArrows = (hex: string, flip: boolean): THREE.Mesh[] =>
    [-0.8, 0, 0.8].map((x) => {
      const m = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.4, 14), new THREE.MeshBasicMaterial({ color: hex, transparent: true, opacity: 0.9 }));
      m.position.set(x, 2, 0.3);
      if (!flip) m.rotation.z = Math.PI;
      m.renderOrder = 6;
      group.add(m);
      return m;
    });
  const downArrows = mkArrows("#8fd8ff", false);
  const upArrows = mkArrows("#e2a85a", true);
  // bubbles
  const BUB = 36;
  const bubMat = new THREE.MeshBasicMaterial({ color: "#e8fbff", transparent: true, opacity: 0.8, depthWrite: false });
  const bubbles = new THREE.InstancedMesh(new THREE.SphereGeometry(0.035, 8, 6), bubMat, BUB);
  bubbles.frustumCulled = false;
  bubbles.renderOrder = 6;
  group.add(bubbles);
  // fish
  const FISH = 7;
  const school = createFishSchool(FISH, opts.geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5 }));
  school.mesh.renderOrder = 3;
  group.add(school.mesh);
  // oxygen gauge (front of the glass, right side)
  const gauge = new THREE.Group();
  gauge.position.set(0.85, 1.6, 0.62);
  const dialTex = (() => {
    const cv = document.createElement("canvas");
    cv.width = 256;
    cv.height = 256;
    const g = cv.getContext("2d")!;
    g.fillStyle = "#efe6cf";
    g.beginPath();
    g.arc(128, 128, 120, 0, Math.PI * 2);
    g.fill();
    const arc = (a0: number, a1: number, col: string): void => {
      g.strokeStyle = col;
      g.lineWidth = 26;
      g.beginPath();
      g.arc(128, 128, 84, a0, a1);
      g.stroke();
    };
    arc(Math.PI * 1.1, Math.PI * 1.4, "#c63d28");
    arc(Math.PI * 1.4, Math.PI * 1.65, "#e0b030");
    arc(Math.PI * 1.65, Math.PI * 1.9, "#4f9a5a");
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  })();
  const dial = new THREE.Mesh(new THREE.CircleGeometry(0.42, 36), new THREE.MeshBasicMaterial({ map: dialTex, side: THREE.FrontSide }));
  gauge.add(dial);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.43, 0.04, 10, 36), brass);
  ring.position.z = 0.01;
  gauge.add(ring);
  const needlePivot = new THREE.Group();
  needlePivot.position.z = 0.02;
  const needle = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.36, 0.01), new THREE.MeshBasicMaterial({ color: "#1d2229" }));
  needle.position.y = 0.17;
  needlePivot.add(needle);
  gauge.add(needlePivot);
  const hub = new THREE.Mesh(new THREE.CircleGeometry(0.05, 12), new THREE.MeshBasicMaterial({ color: "#1d2229" }));
  hub.position.z = 0.03;
  gauge.add(hub);
  group.add(gauge);
  // chalk labels (FrontSide, opaque, drawn normally, repeat.x = 1 — L060)
  const mkLabel = (key: string, lines: string[], w: number, h: number, x: number, y: number, z: number, bg: string): THREE.Mesh => {
    const tex = signBoardTex(key, lines, { style: "papan_kapur", w: 512, h: 160, bg, textCol: "#f4f1e6", fontSize: 54 });
    tex.repeat.x = 1;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, side: THREE.FrontSide, transparent: false, opacity: 1 }));
    m.position.set(x, y, z);
    group.add(m);
    return m;
  };
  const lblCold = mkLabel("lk_lbl_dingin", ["AIR DINGIN"], 1.5, 0.46, -0.2, 3.62, 0.5, "#2c4f6a");
  const lblBottom = mkLabel("lk_lbl_dasar", ["AIR DASAR"], 1.0, 0.32, -0.55, 0.5, 0.55, "#3a2a1f");
  const lblOxy = mkLabel("lk_lbl_oksigen", ["OKSIGEN"], 1.0, 0.34, 0.85, 1.05, 0.62, "#3a2a1f");

  const swimPos = (i: number, t: number): { x: number; z: number; ang: number } => {
    const ph = hash(i, 7) * 6.28;
    const w = 0.5 + hash(i, 8) * 0.3;
    return { x: Math.sin(t * w + ph) * 1.0, z: Math.cos(t * w * 0.7 + ph) * 0.22, ang: Math.cos(t * w + ph) > 0 ? 0 : Math.PI };
  };
  const update = (t: number): void => {
    // layers
    const filmTh = 0.55 * sstep(T_COLD, T_COLD + 2.0, t) * (1 - sstep(T_SINK + 0.1, T_SINK + 1.1, t));
    film.scale.y = Math.max(0.001, filmTh);
    film.position.y = waterTop - filmTh / 2;
    film.visible = filmTh > 0.01;
    const blobIn = sstep(T_SINK, T_SINK + 0.3, t) * (1 - sstep(T_RISE + 0.4, T_RISE + 1.4, t));
    const blobY = waterTop - 0.35 - sstep(T_SINK, T_RISE, t) * 1.85;
    blob.position.set(0, blobY, 0);
    blob.visible = blobIn > 0.02;
    blobMat.opacity = 0.6 * blobIn;
    const hb = 0.35 + 1.65 * sstep(T_RISE, T_GASP + 0.5, t);
    dark.scale.y = hb;
    dark.position.y = TANK_Y0 + hb / 2;
    // arrows
    const dIn = sstep(T_SINK, T_SINK + 0.3, t) * (1 - sstep(T_RISE, T_RISE + 0.5, t));
    downArrows.forEach((a, i) => {
      a.visible = dIn > 0.02;
      a.position.y = waterTop - 0.6 - ((t * 0.8 + i * 0.3) % 1) * 1.1;
    });
    const uIn = sstep(T_RISE, T_RISE + 0.3, t) * (1 - sstep(T_GASP + 1.5, T_GASP + 2.4, t));
    upArrows.forEach((a, i) => {
      a.visible = uIn > 0.02;
      a.position.y = TANK_Y0 + 0.5 + ((t * 0.7 + i * 0.33) % 1) * 1.7;
    });
    // bubbles (thin out as the oxygen drops)
    const bubVis = 1 - sstep(T_RISE, T_GASP + 1.0, t);
    const d = new THREE.Object3D();
    for (let i = 0; i < BUB; i++) {
      const u = (t * (0.18 + 0.1 * hash(i, 9)) + hash(i, 10)) % 1;
      d.position.set(-1.2 + 2.4 * hash(i, 11), TANK_Y0 + 0.15 + u * (waterH - 0.2), -0.1 + 0.3 * hash(i, 12));
      d.scale.setScalar(hash(i, 13) < bubVis ? 0.6 + 0.8 * hash(i, 14) : 0.0001);
      d.updateMatrix();
      bubbles.setMatrixAt(i, d.matrix);
    }
    bubbles.instanceMatrix.needsUpdate = true;
    // fish: calm swim, then rise + gasp at the surface
    const rise = sstep(T_GASP - 0.2, T_GASP + 1.5, t);
    for (let i = 0; i < FISH; i++) {
      const s = swimPos(i, t);
      const calmY = 0.75 + hash(i, 15) * 0.75;
      const gaspY = waterTop - 0.08 - hash(i, 16) * 0.1;
      const y = calmY + (gaspY - calmY) * rise + Math.sin(t * 5 + i) * 0.015 * rise;
      const x = s.x * (1 - 0.35 * rise) + (hash(i, 17) - 0.5) * 0.6 * rise;
      const pitch = rise * (0.5 + 0.2 * Math.sin(t * 6 + i));
      school.set(i, [x, y, s.z], s.ang, pitch * (s.ang === 0 ? 1 : -1), 1.7);
    }
    school.flush();
    // gauge: needle swings green -> red as oxygen drops (angle about the dial centre)
    const fall = sstep(T_RISE + 0.6, T_GASP + 2.2, t);
    needlePivot.rotation.z = 1.05 - 2.1 * fall;
    // labels
    lblCold.visible = t >= T_COLD - 0.2 && t < T_RISE;
    lblBottom.visible = t >= T_RISE - 0.2;
    lblOxy.visible = t >= T_GASP - 0.2;
    gauge.visible = t >= T_RISE - 0.3;
  };
  update(0);
  return { group, update };
}

// ---------------------------------------------------------------------------
// Asset loading (CC0 HDRIs for dawn + night chamber, PBR for the street)
// ---------------------------------------------------------------------------
let loadedPack: { assets: LoadedAssets } | null = null;
let loadPromise: Promise<{ assets: LoadedAssets }> | null = null;

export function waitLeleAssets(): Promise<{ assets: LoadedAssets }> {
  if (!loadPromise) {
    loadPromise = preloadAssetPack({
      hdris: {
        dawn: "pbr/hdri/kiara_3_morning_1k.hdr",
        night: "pbr/hdri/cobblestone_street_night_1k.hdr",
      },
      pbr: [
        "asphalt_02",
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
// World
// ---------------------------------------------------------------------------
export function createLeleWorld(): StoryWorld {
  // L089: the street seed literal below (statically replayed by qa_world_audit) must be the story-tag seed.
  if (KAMPUNG_STREET_SEED !== 496564) throw new Error(`Seed mismatch: ${KAMPUNG_STREET_SEED} !== 496564`);
  const root = new THREE.Group();
  root.name = "lele_mati_hujan_pertama_world";
  const pool = new Pool();
  const actorsPool: Actor[] = [];
  const fxsPool: Fx[] = [];
  const assets: LoadedAssets = loadedPack?.assets ?? { hdris: {}, pbr: {}, glbs: {} };
  const sky = createSkyRig(root, { shadowRange: 28, withClouds: true });
  const leleGeo = createLeleGeometry();

  // ---- Scene 1: the lane + Pak Bambang's kolam (visible only in jalan_kolam shots) ----
  const lane = new THREE.Group();
  lane.name = "scene_jalan_kolam";
  root.add(lane);
  lane.add(
    createHorizonEnvironment({ key: "lk_hor_lane", biome: "forest_valley", assets, center: [0, 0, -8], baseY: -0.18, outerRadius: 200, keepOut: [{ id: "lane_stage", reason: "staging", xMin: -30, xMax: 30, zMin: -45, zMax: 22 }] }),
  );
  const street = createVillageStreet({
    key: "lk_gang",
    archetype: "kampung_kolam_hujan",
    assets,
    seed: 496564,
    lengthM: 40,
    alleyWidthM: 4.4,
    layout: "straight",
    withDrainGutter: false,
    reserveHeroLot: { side: "right", z: -4.0, width: 6.0 },
    sideDetail: "both",
    customPalette: KAMPUNG_PALETTE,
  });
  lane.add(street.group);
  const lot = street.zoning.heroLots[0];
  const kolam = createKolamTerpalRig({ key: "lk_kolam", geo: leleGeo });
  kolam.group.position.set(lot ? lot.pos[0] : KOLAM_BAMBANG_POS[0], 0, lot ? lot.pos[2] : KOLAM_BAMBANG_POS[2]);
  lane.add(kolam.group);
  lane.add(placeCC0Model(assets.glbs.anthurium_botany_01, { pos: [-3.2, 0, -1.8], targetHeight: 0.68 }));
  lane.add(placeCC0Model(assets.glbs.metal_trash_can, { pos: [-3.2, 0, -12.5], targetHeight: 0.72 }));
  lane.add(placeCC0Model(assets.glbs.fern_02, { pos: [3.3, 0, -11.5], targetHeight: 0.62 }));
  const vistaHouse = createModularBuilding({
    key: "lk_vista",
    kind: "house_limasan",
    assets,
    seed: 4417,
    wallCol: "#d9d2c0",
    accentCol: "#5b7a68",
    roofCol: "#8c5a43",
    posterLines: ["RT 03", "KAMPUNG KOLAM"],
    sideDetail: "both",
  });
  vistaHouse.position.set(0, 0, -27);
  lane.add(vistaHouse);
  const bale = createBaleBale();
  bale.position.set(BAMBANG_BASE[0], 0, BAMBANG_BASE[2]);
  lane.add(bale);
  const teraceLight = new THREE.PointLight("#ffc27a", 0, 8, 1.6);
  teraceLight.position.set(BAMBANG_BASE[0] + 0.1, 2.3, BAMBANG_BASE[2] + 0.2);
  lane.add(teraceLight);
  const laundry = createSwayingLaundry({ key: "lk_laundry", from: [-4.0, 3.9, -8.5], to: [4.0, 3.85, -8.9] });
  lane.add(laundry.group);

  // weather / atmosphere groups (each toggled by shot)
  const mistGroup = new THREE.Group();
  lane.add(mistGroup);
  const mist = createMoodAtmosphere(
    mistGroup,
    { x: [-4, 9], y: [0.1, 1.4], z: [-14, 2] },
    [{ kind: "ground_mist", count: 26, color: "#e1e7ea", opacity: 0.2, size: 3.0, speed: 0.12, minY: 0.12, maxY: 0.9 }],
    { minCamDist: 2.4 },
  );
  const rainGroup = new THREE.Group();
  lane.add(rainGroup);
  const rain = createMoodAtmosphere(
    rainGroup,
    { x: [-5, 9], y: [0, 9], z: [-14, 4] },
    [
      { kind: "rain_streaks", count: 700, color: "#cfe0ee", opacity: 0.45, size: 0.012, minY: 0, maxY: 9 },
      { kind: "rain_splashes", count: 60, color: "#e8f2fb", opacity: 0.5, size: 0.2, minY: 0.03 },
    ],
    { minCamDist: 2.0 },
  );
  const pondSplash = createMoodAtmosphere(
    rainGroup,
    { x: [3.9, 7.2], y: [0.3, 0.4], z: [-6.1, -1.9] },
    [{ kind: "rain_splashes", count: 70, color: "#f0f8ff", opacity: 0.6, size: 0.16, minY: 0.34 }],
    { minCamDist: 1.5 },
  );
  const smokeGroup = new THREE.Group();
  lane.add(smokeGroup);
  const smoke = createMoodAtmosphere(
    smokeGroup,
    { x: [2.8, 3.5], y: [1.0, 2.6], z: [-6.2, -5.6] },
    [{ kind: "steam", count: 22, color: "#d9d6d0", opacity: 0.32, size: 0.24, speed: 0.22, minY: 1.0, maxY: 2.6 }],
    { minCamDist: 1.4, steamOrigin: [DUKUN_BASE[0], 1.0, DUKUN_BASE[2] + 0.3] },
  );

  // ---- Scene 2: Mbah Karto's yard (z = 70) ----
  const yard = new THREE.Group();
  yard.name = "scene_halaman_karto";
  root.add(yard);
  yard.add(
    createHorizonEnvironment({ key: "lk_hor_yard", biome: "forest_valley", assets, center: [0, 0, YARD_Z - 4], baseY: -0.18, outerRadius: 200, keepOut: [{ id: "yard_stage", reason: "staging", xMin: -30, xMax: 30, zMin: YARD_Z - 30, zMax: YARD_Z + 12 }] }),
  );
  const yardGround = new THREE.Mesh(new THREE.PlaneGeometry(30, 28), makePBRMat({ key: "lk_yard_gnd", color: "#7a6d58", roughness: 0.94 }));
  yardGround.rotation.x = -Math.PI / 2;
  yardGround.position.set(0, -0.01, YARD_Z - 1);
  yardGround.receiveShadow = true;
  yard.add(yardGround);
  const backHouse = createModularBuilding({
    key: "lk_karto_house",
    kind: "house_limasan",
    assets,
    seed: 913,
    wallCol: "#cfd9c8",
    accentCol: "#8b5a3c",
    roofCol: "#6e6a60",
    sideDetail: "both",
  });
  backHouse.position.set(0, 0, YARD_Z - 11);
  yard.add(backHouse);
  const sideHouseL = createModularBuilding({ key: "lk_karto_l", kind: "house_1f_classic", assets, seed: 331, wallCol: "#e2d0b4", accentCol: "#3f586e", roofCol: "#8c5a43", sideDetail: "both" });
  sideHouseL.position.set(-9, 0, YARD_Z - 3);
  sideHouseL.rotation.y = Math.PI / 2;
  yard.add(sideHouseL);
  const sideHouseR = createModularBuilding({ key: "lk_karto_r", kind: "house_1f_classic", assets, seed: 332, wallCol: "#c8d3cf", accentCol: "#5b7a68", roofCol: "#5d7a6a", sideDetail: "both" });
  sideHouseR.position.set(9, 0, YARD_Z - 3);
  sideHouseR.rotation.y = -Math.PI / 2;
  yard.add(sideHouseR);
  // Concrete kolam of Mbah Karto (same footprint grammar as the terpal one, but semen).
  {
    const HX = 1.9;
    const HZ = 2.3;
    const semen = makePBRMat({ key: "lk_semen", color: "#8a8f90", roughness: 0.85 });
    const kg = new THREE.Group();
    kg.position.set(KOLAM_KARTO_POS[0], 0, KOLAM_KARTO_POS[2]);
    const bar = (w: number, d: number, x: number, z: number): void => {
      const m = new THREE.Mesh(new RoundedBoxGeometry(w, 0.48, d, 2, 0.03), semen);
      m.position.set(x, 0.24, z);
      m.castShadow = m.receiveShadow = true;
      kg.add(m);
    };
    bar(2 * HX + 0.2, 0.2, 0, -HZ);
    bar(2 * HX + 0.2, 0.2, 0, HZ);
    bar(0.2, 2 * HZ, -HX, 0);
    bar(0.2, 2 * HZ, HX, 0);
    const water = new THREE.Mesh(
      new THREE.PlaneGeometry(2 * HX - 0.2, 2 * HZ - 0.2),
      new THREE.MeshStandardMaterial({ color: "#4a8c8a", roughness: 0.1, metalness: 0.05, transparent: true, opacity: 0.78 }),
    );
    water.rotation.x = -Math.PI / 2;
    water.position.y = 0.34;
    kg.add(water);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(2 * HX - 0.2, 2 * HZ - 0.2), new THREE.MeshStandardMaterial({ color: "#2f4a42", roughness: 0.8 }));
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = 0.06;
    kg.add(floor);
    yard.add(kg);
  }
  const KARTO_FISH = 12;
  const kartoSchool = createFishSchool(KARTO_FISH, leleGeo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5 }));
  yard.add(kartoSchool.mesh);
  yard.add(placeCC0Model(assets.glbs.anthurium_botany_01, { pos: [-5.0, 0, YARD_Z - 0.5], targetHeight: 0.68 }));
  yard.add(placeCC0Model(assets.glbs.fern_02, { pos: [-5.6, 0, YARD_Z + 2.4], targetHeight: 0.62 }));
  yard.add(placeCC0Model(assets.glbs.metal_trash_can, { pos: [5.4, 0, YARD_Z + 1.5], targetHeight: 0.72 }));
  const kipas = createKipasJimatRig({ key: "lk_kipas" });
  kipas.group.position.set(KIPAS_POS[0], 0, KIPAS_POS[2]);
  yard.add(kipas.group);
  const ripples = createRippleRings({ y: 0.37, origin: [KIPAS_POS[0], 0, KIPAS_POS[2] + 1.0], count: 5 });
  yard.add(ripples.group);
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.9, 18), new THREE.MeshStandardMaterial({ color: "#2e5f8a", roughness: 0.5 }));
  drum.position.set(4.9, 0.45, YARD_Z - 4.4);
  drum.castShadow = true;
  yard.add(drum);
  const cat = createKampungCat({ key: "lk_cat", furCol: "#c47131" });
  cat.group.position.set(-3.8, 0, YARD_Z - 2.0);
  cat.group.rotation.y = 1.2;
  yard.add(cat.group);
  const yardLaundry = createSwayingLaundry({ key: "lk_laundry2", from: [-7.0, 3.6, YARD_Z + 2], to: [-2.0, 3.5, YARD_Z + 4] });
  yard.add(yardLaundry.group);
  const yardMistGroup = new THREE.Group();
  yard.add(yardMistGroup);
  const yardMist = createMoodAtmosphere(
    yardMistGroup,
    { x: [-6, 8], y: [0.1, 1.2], z: [YARD_Z - 8, YARD_Z + 6] },
    [{ kind: "ground_mist", count: 20, color: "#e1e7ea", opacity: 0.15, size: 3.0, speed: 0.1, minY: 0.12, maxY: 0.8 }],
    { minCamDist: 2.4 },
  );

  // ---- Scene 3: cutaway chamber (z = 140) ----
  const cut = new THREE.Group();
  cut.name = "scene_cutaway_kolam";
  root.add(cut);
  const sliceRig = createKolamSliceRig({ key: "lk_slice", geo: leleGeo });
  sliceRig.group.position.set(...CUTAWAY_ORIGIN);
  cut.add(sliceRig.group);
  const backdrop = new THREE.Mesh(new THREE.PlaneGeometry(18, 12), new THREE.MeshBasicMaterial({ color: "#0f1c26" }));
  backdrop.position.set(0, 3, CUTAWAY_ORIGIN[2] - 2.2);
  cut.add(backdrop);
  const cutRainGroup = new THREE.Group();
  cut.add(cutRainGroup);
  const cutRain = createMoodAtmosphere(
    cutRainGroup,
    { x: [-1.3, 1.3], y: [3.0, 4.8], z: [CUTAWAY_ORIGIN[2] - 0.4, CUTAWAY_ORIGIN[2] + 0.4] },
    [
      { kind: "rain_streaks", count: 160, color: "#cfe6f2", opacity: 0.6, size: 0.016, minY: 3.0, maxY: 4.8 },
      { kind: "rain_splashes", count: 24, color: "#e8f6ff", opacity: 0.6, size: 0.14, minY: 3.0 },
    ],
    { minCamDist: 1.0 },
  );

  // ------------------------------------------------------------------------------
  const PLAIN_EXPRS: Expr[] = ["neutral", "shock", "stern"];
  const _camRight = new THREE.Vector3();

  const update = (shotId: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene, gl?: THREE.WebGLRenderer): V3 => {
    const t = f / FPS;
    const [kx, ky] = evalKicks(KICKS, f, FPS);
    const beat = STORY_BEATS.find((b) => b.id === (SHOT_BEATS[shotId] ?? 1)) ?? STORY_BEATS[0];
    const shot = SHOTS.find((s) => s.id === shotId) ?? SHOTS[0];
    const inLane = shot.scene === "jalan_kolam";
    const inYard = shot.scene === "halaman_karto";
    const inCut = shot.scene === "cutaway_kolam";
    const flashback = shotId === 8 || shotId === 9;
    lane.visible = inLane;
    yard.visible = inYard;
    cut.visible = inCut;
    mistGroup.visible = inLane && !flashback;
    rainGroup.visible = flashback;
    smokeGroup.visible = shotId === 6 || shotId === 7;
    bale.visible = flashback;
    teraceLight.intensity = flashback ? 9 : 0;
    cutRainGroup.visible = inCut && t >= 34.27 && t < 39.9;
    kolam.dead.visible = !flashback;
    kolam.gasp.visible = flashback;
    kipas.cloth.visible = shotId < 21;
    yardMistGroup.visible = inYard;

    const light: LightKey = shot.light;
    const shotStartSec = shot.a / FPS;
    const shotLenSec = Math.max(0.5, (shot.b - shot.a) / FPS);
    const baseCam = cameraFor(shotId, f);
    const camSpec: Cam = { pos: [baseCam.pos[0] + kx, baseCam.pos[1] + ky, baseCam.pos[2]], look: baseCam.look, fov: baseCam.fov, roll: baseCam.roll };

    const mood = synthesizeMoodRecipe(beat.mood);
    const profileOverride = inCut
      ? { ...mood.profile, fog: { ...mood.profile.fog, density: 0.002 }, post: { ...mood.profile.post, bloomThreshold: 1.05, bloomIntensity: 0.24, exposure: 1.04 } }
      : { ...mood.profile, envIntensity: 0.9, hemi: { ...mood.profile.hemi, intensity: 0.62 } };
    const sunDir = applyPBRShotLighting(sky, shotId, light, camSpec, cam, scene, {
      gl,
      hdriKey: light === "night" ? "night" : "dawn",
      hdriTex: light === "night" ? assets.hdris.night : assets.hdris.dawn,
      profileOverride,
      sunMode: "world",
      sunAz: shot.sunAz ?? -24,
      sunEl: shot.sunEl ?? 9,
      godRaysOpacity: inCut || flashback ? 0 : 0.1,
      sunFlareOpacity: inCut || flashback ? 0.05 : 0.12,
      godRaysAnchor: "world",
      godRaysShimmer: 0.2,
      godRaysTime: t,
      hideClouds: inCut,
    });

    if (inLane) {
      kolam.update(t);
      laundry.update(t);
      mist.update(t, cam.position);
      rain.update(t, cam.position);
      pondSplash.update(t, cam.position);
      smoke.update(t, cam.position);
    }
    if (inYard) {
      cat.update(t);
      yardLaundry.update(t);
      yardMist.update(t, cam.position);
      kipas.update(t);
      ripples.update(t);
      for (let i = 0; i < KARTO_FISH; i++) {
        const w = 0.35 + hash(i, 21) * 0.3;
        const ph = hash(i, 22) * 6.28;
        const x = KOLAM_KARTO_POS[0] + Math.cos(t * w + ph) * (1.1 + hash(i, 23) * 0.3);
        const z = KOLAM_KARTO_POS[2] + Math.sin(t * w + ph) * (1.5 + hash(i, 24) * 0.4);
        const vx = -Math.sin(t * w + ph) * 1.2;
        const vz = Math.cos(t * w + ph) * 1.7;
        kartoSchool.set(i, [x, 0.22 + 0.06 * hash(i, 25), z], -Math.atan2(vz, vx), 0, 1.5);
      }
      kartoSchool.flush();
    }
    if (inCut) {
      sliceRig.update(t);
      cutRain.update(t, cam.position);
    }

    const actors: ActorPlace[] = [];
    _camRight.setFromMatrixColumn(cam.matrixWorld, 0).normalize();
    const lightAngle = cardLightAngle(sunDir, _camRight);
    const lipNarti = lipSyncAt(t, WORDS, "bu_narti");
    const lipBambang = lipSyncAt(t, WORDS, "pak_bambang");
    const lipKarto = lipSyncAt(t, WORDS, "mbah_karto");
    const lipJali = lipSyncAt(t, WORDS, "mas_jali");
    type Lip = ReturnType<typeof lipSyncAt>;

    const makeHero = (
      id: string,
      base: V3,
      outfit: Outfit,
      opts: {
        steps: Array<{ afterSec: number; pose: ArmPose; expr: Expr }>;
        prop: HeldProp;
        lip?: Lip | null;
        mirror?: boolean;
        look?: number;
        mode?: "walk" | "run" | "stand" | "sit" | "sleep_lying";
        y?: number;
        scale?: number;
      },
    ): ActorPlace => {
      const seed = id.charCodeAt(0) * 19 + id.length * 7;
      const blink = blinkAt(t, seed, FPS);
      const breath = idleBreath(t, seed);
      const act = poseAtBeat(t, shotStartSec, opts.steps, "idle");
      const expr: Expr = act.expr ?? opts.steps[0].expr;
      const propKey = opts.prop ? opts.prop.kind : "n";
      const lipKey = opts.lip ? opts.lip.key : "0";
      const sqBucket = Math.round((act.squash ?? 0) * 10);
      const mouth: MouthK | undefined = opts.lip ? opts.lip.mouth : undefined;
      const headTilt = opts.lip ? opts.lip.cue.headNodDeg : breath.headTilt;
      const mode = opts.mode ?? "stand";
      const key = `${id}_${mode}_${expr}_lip${lipKey}_${act.pose}_${propKey}_b${blink}_s${sqBucket}_r${breath.keyBucket}`;
      return {
        key,
        x: base[0],
        y: opts.y ?? 0,
        z: base[2],
        scale: opts.scale ?? 1.0,
        mirror: opts.mirror ?? false,
        groundY: 0,
        shadow: true,
        draw: (p: Pen) => {
          bodyFront(p, outfit, {
            expr,
            armPose: act.pose,
            blink,
            mouthOverride: mouth,
            prop: opts.prop,
            look: opts.look ?? 0,
            squash: act.squash,
            tilt: breath.tilt,
            headTilt,
            breath: t,
            light: lightAngle,
            seed,
            editorial: true,
            mode,
          });
        },
      };
    };
    const sw = (frac = 0.55): number => shotLenSec * frac;
    const crowd = (specs: Array<{ id: string; x: number; z: number; armPose: ArmPose; expr: Expr; prop?: HeldProp }>): ActorPlace[] =>
      createVillageCrowd(
        specs.map((c) => ({ id: c.id, x: c.x, z: c.z, facing: "front" as const, armPose: c.armPose, expr: c.expr, prop: c.prop ?? null })),
        t,
        lightAngle,
        FPS,
        { avoidOutfits: HERO_OUTFITS, excludeKeys: ["peci_plaid_sarung"] },
      );

    if (inLane) {
      if (shotId === 1) {
        actors.push(
          makeHero("pak_bambang", BAMBANG_BASE, OUTFIT_PAK_BAMBANG, {
            steps: [
              { afterSec: 0, pose: "facepalm" as ArmPose, expr: "shock" as Expr },
              { afterSec: sw(0.55), pose: "head_scratch" as ArmPose, expr: "pained" as Expr },
            ],
            prop: null,
            look: -0.2,
          }),
        );
      }
      if (shotId === 2) {
        actors.push(
          makeHero("pak_bambang", BAMBANG_BASE, OUTFIT_PAK_BAMBANG, {
            steps: [
              { afterSec: 0, pose: "hands_up_shock" as ArmPose, expr: "shock" as Expr },
              { afterSec: sw(0.5), pose: "facepalm" as ArmPose, expr: "pained" as Expr },
            ],
            prop: null,
            look: -0.2,
          }),
        );
      }
      if (shotId === 3) {
        actors.push(
          ...crowd([
            { id: "wa", x: WARGA_A_BASE[0], z: WARGA_A_BASE[2], armPose: "point", expr: "shock" },
            { id: "wb", x: WARGA_B_BASE[0], z: WARGA_B_BASE[2], armPose: "point", expr: "stern" },
            { id: "wc", x: WARGA_C_BASE[0], z: WARGA_C_BASE[2], armPose: "hands_up_shock", expr: "jaw_drop" },
          ]),
        );
        actors.push(
          makeHero("pak_bambang", BAMBANG_BASE, OUTFIT_PAK_BAMBANG, {
            steps: [{ afterSec: 0, pose: "facepalm" as ArmPose, expr: "pained" as Expr }, { afterSec: sw(0.6), pose: "hands_up_shock" as ArmPose, expr: "shock" as Expr }],
            prop: null,
          }),
        );
      }
      if (shotId === 4) {
        actors.push(
          makeHero("bu_narti", BU_NARTI_BASE, OUTFIT_BU_NARTI, {
            steps: [
              { afterSec: 0, pose: "point" as ArmPose, expr: "stern" as Expr },
              { afterSec: 1.5, pose: "gossip_whisper" as ArmPose, expr: "smug" as Expr },
              { afterSec: 3.3, pose: "point" as ArmPose, expr: "stern" as Expr },
            ],
            prop: KANTONG_PROP,
            lip: lipNarti,
            look: 0.25,
          }),
        );
      }
      if (shotId === 5) {
        actors.push(
          makeHero("pak_bambang", BAMBANG_BASE, OUTFIT_PAK_BAMBANG, {
            steps: [
              { afterSec: 0, pose: "hands_up_shock" as ArmPose, expr: "nervous" as Expr },
              { afterSec: 1.4, pose: "head_scratch" as ArmPose, expr: "pained" as Expr },
            ],
            prop: null,
            lip: lipBambang,
            look: -0.25,
          }),
        );
      }
      if (shotId === 6) {
        actors.push(
          makeHero("dukun", DUKUN_BASE, OUTFIT_DUKUN, {
            steps: [
              { afterSec: 0, pose: "two_hand_hold" as ArmPose, expr: "stern" as Expr },
              { afterSec: 1.8, pose: "point" as ArmPose, expr: "dazed" as Expr },
            ],
            prop: DUPA_PROP,
            look: 0.2,
          }),
          makeHero("pak_bambang", BAMBANG_BASE, OUTFIT_PAK_BAMBANG, {
            steps: [{ afterSec: 0, pose: "arms_crossed" as ArmPose, expr: "nervous" as Expr }, { afterSec: 1.8, pose: "head_scratch" as ArmPose, expr: "dazed" as Expr }],
            prop: null,
            look: 0.3,
          }),
        );
      }
      if (shotId === 8 || shotId === 9) {
        actors.push(
          makeHero("pak_bambang_sleep", BAMBANG_BASE, OUTFIT_PAK_BAMBANG, {
            steps: [
              { afterSec: 0, pose: "idle" as ArmPose, expr: "smile_closed" as Expr },
              { afterSec: sw(0.6), pose: "idle" as ArmPose, expr: "relief" as Expr },
            ],
            prop: null,
            mode: "sleep_lying",
            y: 0.43,
          }),
        );
      }
      if (shotId === 10) {
        actors.push(
          ...crowd([
            { id: "ga", x: GOSIP_A_BASE[0], z: GOSIP_A_BASE[2], armPose: "gossip_whisper", expr: "smug" },
            { id: "gb", x: 0.1, z: -9.7, armPose: "gossip_whisper", expr: "shock" },
            { id: "gc", x: GOSIP_C_BASE[0], z: GOSIP_C_BASE[2], armPose: "gossip_whisper", expr: "stern" },
          ]),
        );
      }
      if (shotId === 18 || shotId === 19) {
        actors.push(
          makeHero("mas_jali", JALI_BASE, OUTFIT_MAS_JALI, {
            steps:
              shotId === 18
                ? [{ afterSec: 0, pose: "point" as ArmPose, expr: "smile" as Expr }, { afterSec: 1.8, pose: "two_hand_hold" as ArmPose, expr: "smug" as Expr }]
                : [{ afterSec: 0, pose: "point" as ArmPose, expr: "smile" as Expr }, { afterSec: 1.6, pose: "laugh_bounce" as ArmPose, expr: "grin" as Expr }],
            prop: PHONE_PROP,
            lip: lipJali,
            look: -0.2,
          }),
        );
        if (shotId === 19) {
          actors.push(
            makeHero("pak_bambang", BAMBANG_BASE, OUTFIT_PAK_BAMBANG, {
              steps: [{ afterSec: 0, pose: "two_hand_hold" as ArmPose, expr: "dazed" as Expr }, { afterSec: 1.5, pose: "head_scratch" as ArmPose, expr: "nervous" as Expr }],
              prop: null,
              mirror: true,
              look: 0.25,
            }),
          );
        }
      }
      if (shotId === 20) {
        actors.push(
          makeHero("pak_bambang", BAMBANG_BASE, OUTFIT_PAK_BAMBANG, {
            steps: [
              { afterSec: 0, pose: "head_scratch" as ArmPose, expr: "dazed" as Expr },
              { afterSec: 1.4, pose: "two_hand_hold" as ArmPose, expr: "relief_open" as Expr },
            ],
            prop: null,
            lip: lipBambang,
            look: -0.25,
          }),
        );
      }
    }

    if (inYard) {
      if (shotId === 11) {
        actors.push(
          makeHero("mbah_karto", MBAH_KARTO_BASE, OUTFIT_MBAH_KARTO, {
            steps: [
              { afterSec: 0, pose: "idle" as ArmPose, expr: "smile_closed" as Expr },
              { afterSec: sw(0.55), pose: "idle" as ArmPose, expr: "neutral" as Expr },
            ],
            prop: TONGKAT_PROP,
            look: 0.2,
          }),
        );
      }
      if (shotId === 12) {
        actors.push(
          makeHero("bu_narti", BU_NARTI_YARD_BASE, OUTFIT_BU_NARTI, {
            steps: [
              { afterSec: 0, pose: "point" as ArmPose, expr: "smug" as Expr },
              { afterSec: 1.1, pose: "gossip_whisper" as ArmPose, expr: "stern" as Expr },
            ],
            prop: KANTONG_PROP,
            lip: lipNarti,
            look: 0.2,
          }),
        );
      }
      if (shotId === 13) {
        actors.push(
          makeHero("mbah_karto", MBAH_KARTO_BASE, OUTFIT_MBAH_KARTO, {
            steps: [
              { afterSec: 0, pose: "idle" as ArmPose, expr: "smile_closed" as Expr },
              { afterSec: 1.8, pose: "point" as ArmPose, expr: "smile" as Expr },
            ],
            prop: TONGKAT_PROP,
            lip: lipKarto,
            look: 0.2,
          }),
          makeHero("bu_narti", BU_NARTI_YARD_BASE, OUTFIT_BU_NARTI, {
            steps: [{ afterSec: 0, pose: "arms_crossed" as ArmPose, expr: "stern" as Expr }, { afterSec: 1.8, pose: "gossip_whisper" as ArmPose, expr: "nervous" as Expr }],
            prop: null,
            mirror: true,
            look: -0.2,
          }),
        );
      }
      if (shotId === 21) {
        actors.push(
          makeHero("mbah_karto", MBAH_KARTO_BASE, OUTFIT_MBAH_KARTO, {
            steps: [{ afterSec: 0, pose: "idle" as ArmPose, expr: "smile" as Expr }, { afterSec: 1.6, pose: "idle" as ArmPose, expr: "smug" as Expr }],
            prop: TONGKAT_PROP,
            look: 0.2,
          }),
        );
      }
      if (shotId === 23) {
        actors.push(
          makeHero("bu_narti", BU_NARTI_YARD_BASE, OUTFIT_BU_NARTI, {
            steps: [{ afterSec: 0, pose: "gossip_whisper" as ArmPose, expr: "grin" as Expr }, { afterSec: 0.7, pose: "laugh_bounce" as ArmPose, expr: "laugh" as Expr }],
            prop: KANTONG_PROP,
            lip: lipNarti,
            look: 0.2,
          }),
          makeHero("mbah_karto", MBAH_KARTO_BASE, OUTFIT_MBAH_KARTO, {
            steps: [{ afterSec: 0, pose: "idle" as ArmPose, expr: "eye_roll" as Expr }, { afterSec: 0.8, pose: "idle" as ArmPose, expr: "smug" as Expr }],
            prop: TONGKAT_PROP,
            mirror: true,
            look: -0.2,
          }),
        );
      }
    }
    void PLAIN_EXPRS;

    stageScene(root, pool, actorsPool, fxsPool, cam, light, actors, []);
    return camSpec.look;
  };

  return { root, update };
}
