// Generic, zero-hardcode 2D-in-3D billboard casting & pooling system.
// Any story creates its own actors (ActorPlace[]) & effect cards (FxPlace[]) and passes them to stageScene().
import * as THREE from "three";
import {
  ArmPose,
  Expr,
  ExprStep,
  HeldProp,
  Outfit,
  Pen,
  SpeechCue,
  SpokenWord,
  bodyBack,
  bodyFront,
  bodySide,
  exprAtBeat,
  fxContact,
  idleBreath,
  speakingExpr,
  speechLipAt,
} from "./toon";
export { exprAtBeat, idleBreath, speakingExpr, speechLipAt };

/**
 * L034 — one-call lip-sync wiring for episode worlds. ep07 failed because its
 * world wired NONE of the three places a lip-sync needs: the `speechLipAt`
 * call itself, the actor cache `key` (Pool reuses a texture while the key is
 * unchanged, so a mouth that is not in the key NEVER visibly moves), and
 * `mouthOverride` on the body draw. Future worlds must use this helper so
 * the three cannot drift apart again:
 *   const lip = lipSyncAt(t, WORDS, "pak_rt");
 *   key: `pak_rt_${lip.key}_...`            // key changes whenever the mouth does
 *   mouthOverride: lip.mouth               // closed ("dash") while idle, viseme while speaking
 *   headTilt: lip.cue.headNodDeg
 * `qa_lipsync.mjs` hard-fails any non-grandfathered episode whose world.ts
 * calls neither `speechLipAt` nor `lipSyncAt` for a speaking on-screen
 * character. Narrator (voice-only, no body) is exempt by design.
 */
export function lipSyncAt(
  t: number,
  words: readonly SpokenWord[],
  speaker?: string,
): { cue: SpeechCue; key: string; mouth: SpeechCue["mouth"] } {
  const cue = speechLipAt(t, words, speaker);
  return { cue, key: cue.speaking ? (cue.mouth ?? "s") : "0", mouth: cue.mouth };
}
export type { ExprStep, SpeechCue, SpokenWord };
import { NOINK } from "./ink";
import { cardShade, blobMaterial, CARD_K } from "./cardshade";
import { LIGHTS, LightKey } from "./lights";

type Entry = { cv: HTMLCanvasElement; tex: THREE.CanvasTexture; w: number; h: number };
export type Req = { key: string; w: number; h: number; k: number; draw: (p: Pen) => void; tex?: THREE.CanvasTexture };

const makeEntry = (w: number, h: number): Entry => {
  const cv = document.createElement("canvas");
  cv.width = w; cv.height = h;
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return { cv, tex, w, h };
};

export class Pool {
  private live = new Map<string, Entry>();
  private free: Entry[] = [];
  private reqs: Req[] = [];
  req(key: string, w: number, h: number, k: number, draw: (p: Pen) => void) {
    const r: Req = { key: `${w}x${h}|${key}`, w, h, k, draw };
    this.reqs.push(r);
    return r;
  }
  flush() {
    const want = new Map<string, Req[]>();
    for (const r of this.reqs) {
      const l = want.get(r.key);
      if (l) l.push(r); else want.set(r.key, [r]);
    }
    for (const [key, e] of this.live) if (!want.has(key)) { this.live.delete(key); this.free.push(e); }
    for (const [key, rs] of want) {
      let e = this.live.get(key);
      if (!e) {
        const r = rs[0], i = this.free.findIndex((x) => x.w === r.w && x.h === r.h);
        e = i >= 0 ? this.free.splice(i, 1)[0] : makeEntry(r.w, r.h);
        const g = e.cv.getContext("2d")!;
        g.setTransform(1, 0, 0, 1, 0, 0);
        g.clearRect(0, 0, e.w, e.h);
        g.setTransform(r.k, 0, 0, r.k, 0, 0);
        r.draw(new Pen(g));
        e.tex.needsUpdate = true;
        this.live.set(key, e);
      }
      for (const r of rs) r.tex = e.tex;
    }
    this.reqs = [];
  }
}

const blank = (() => { const c = document.createElement("canvas"); c.width = c.height = 2; return new THREE.CanvasTexture(c); })();
export const SU = 0.00216;
const BODY = (() => { const g = new THREE.PlaneGeometry(600 * SU, 1000 * SU); g.translate(0, (975 - 500) * SU, 0); return g; })();
const CARD = new THREE.PlaneGeometry(1, 1);

export class Actor {
  mesh: THREE.Mesh;
  mat: THREE.MeshLambertMaterial;
  dmat: THREE.MeshDepthMaterial;
  r: Req | null = null;
  constructor(parent: THREE.Object3D) {
    this.mat = cardShade(new THREE.MeshLambertMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide }));
    this.mat.alphaToCoverage = false;
    this.dmat = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: blank, alphaTest: 0.5, side: THREE.DoubleSide });
    this.mesh = new THREE.Mesh(BODY, this.mat);
    this.mesh.customDepthMaterial = this.dmat;
    this.mesh.onBeforeRender = (r) => {
      const rt = r.getRenderTarget();
      CARD_K.uPx.value = (rt ? rt.height : r.domElement.height) / 1920;
    };
    this.mesh.castShadow = true;
    this.mesh.receiveShadow = true;
    this.mesh.visible = false;
    this.mesh.rotation.order = "YXZ";
    this.mesh.renderOrder = 1;
    this.mesh.layers.set(NOINK);
    parent.add(this.mesh);
  }
  bind() { const t = this.r?.tex; if (t) { this.mat.map = t; this.dmat.map = t; } }
}

export class Fx {
  mesh: THREE.Mesh;
  mat: THREE.MeshBasicMaterial;
  soft: THREE.MeshBasicMaterial;
  blob: THREE.MeshBasicMaterial;
  r: Req | null = null;
  constructor(parent: THREE.Object3D) {
    this.mat = new THREE.MeshBasicMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide });
    this.mat.alphaToCoverage = false;
    this.soft = new THREE.MeshBasicMaterial({ map: blank, transparent: true, depthWrite: false, side: THREE.DoubleSide });
    this.blob = blobMaterial(blank);
    this.mesh = new THREE.Mesh(CARD, this.mat);
    this.mesh.visible = false;
    this.mesh.layers.set(NOINK);
    parent.add(this.mesh);
  }
  use(soft: boolean) { this.mesh.material = soft ? this.soft : this.mat; }
  bind() {
    const t = this.r?.tex;
    if (!t) return;
    if (this.r!.key.includes("|blob|")) {
      if (t.generateMipmaps) { t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.needsUpdate = true; }
      this.blob.map = t;
      this.mesh.material = this.blob;
      this.mesh.renderOrder = 0.5;
    } else {
      this.mat.map = t;
      this.soft.map = t;
      this.mesh.renderOrder = 0;
    }
  }
}

export type ActorPlace = {
  key: string;
  draw: (p: Pen) => void;
  x: number;
  y: number;
  z: number;
  scale?: number;
  mirror?: boolean;
  yaw?: number;
  roll?: number;
  shadow?: boolean;
  shadowSize?: number;
  /** Supporting floor Y for contact blob shadow (v3.2 — keeps shadow grounded during jumps/riding!). */
  groundY?: number;
};

export type ActorSocketKind = "rightHand" | "leftHand" | "mouth" | "headTop";

/**
 * Computes exact 3D world coordinates for a 2D editorial actor's hand/mouth/head socket (v3.2).
 * Prevents handheld 3D props (megaphones, flashlights, mugs) from floating at guessed coordinates!
 */
export function getActorSocketWorldPos(
  actorPos: [number, number, number],
  socket: ActorSocketKind,
  cam: THREE.Camera,
  opts: { scale?: number; mirror?: boolean; forwardOffset?: number; handY?: number; handX?: number } = {},
): [number, number, number] {
  const { scale = 1, mirror = false, forwardOffset = 0.08, handY, handX } = opts;
  const camRight = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0).normalize();
  const camFwd = new THREE.Vector3(0, 0, -1).applyQuaternion(cam.quaternion);
  camFwd.y = 0;
  if (camFwd.lengthSq() > 1e-6) camFwd.normalize();
  const sgn = mirror ? -1 : 1;

  // Offsets in meters aligned to canonical 2D character proportions (`SU = 0.00216`, height ~1.72m)
  let dx = 0;
  let dy = 1.2;
  let df = -forwardOffset;
  if (socket === "rightHand") { dx = (handX ?? 0.34) * sgn * scale; dy = (handY ?? 1.14) * scale; }
  else if (socket === "leftHand") { dx = -(handX ?? 0.34) * sgn * scale; dy = (handY ?? 1.14) * scale; }
  else if (socket === "mouth") { dx = 0.14 * sgn * scale; dy = 1.38 * scale; df = -(forwardOffset + 0.06); }
  else if (socket === "headTop") { dx = 0; dy = 1.66 * scale; df = 0; }

  return [
    actorPos[0] + camRight.x * dx + camFwd.x * df,
    actorPos[1] + dy,
    actorPos[2] + camRight.z * dx + camFwd.z * df,
  ];
}

/**
 * @deprecated REMOVED (root fix 2026-12-12, audit C9): 3D socket-held
 * props float/clip because the socket offset knows nothing about pose,
 * mode or furniture. v3.3 policy: ALL character-held props MUST be drawn
 * in 2D inside `toon.ts` (`HeldProp` on `bodyFront`/`bodySide`/`bodyBack`),
 * welded to the wrist. This export now THROWS so no new episode can use
 * it (grep 2026-12-12: 0/10 Season C callers; the only caller left is the
 * frozen legacy `kentongan-salah-kode-ronda`, which check_and_render.py
 * already blocks with [V3.3_HANDHELD_2D_ONLY]). The export name is kept
 * so legacy imports still type-check and fail loudly at build time
 * instead of silently floating.
 */
export function attachPropToActorSocket(
  _propObj: THREE.Object3D,
  _actorPos: [number, number, number],
  _socket: ActorSocketKind,
  _cam: THREE.Camera,
  _opts: { scale?: number; mirror?: boolean; forwardOffset?: number; handY?: number; handX?: number; aimTarget?: [number, number, number]; rotOffsetY?: number } = {},
): [number, number, number] {
  void _opts;
  throw new Error(
    "[HELD_PROP_3D_DEPRECATED] attachPropToActorSocket is removed — draw held props in 2D via HeldProp in src/core/toon.ts (bodyFront/bodySide/bodyBack), welded to the wrist.",
  );
}

export type FxPlace = {
  key: string;
  cw: number;
  ch: number;
  draw: (p: Pen) => void;
  x: number;
  y: number;
  z: number;
  w: number;
  h: number;
  flat?: boolean;
  rot?: number;
  soft?: boolean;
};

const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
const LID = [0.5, 1, 1, 0.5];

/**
 * Anti-walk-in-place locomotion helper: binds step/pedal cycle `phase` directly to real-world
 * XZ travel distance so characters never march or pedal in place with zero ground translation.
 */
export const locomotionPhase = (
  from: [number, number],
  to: [number, number],
  u: number,
  strideM = 1.15,
): { x: number; z: number; phase: number; moved: boolean } => {
  const k = Math.max(0, Math.min(1, u));
  const dx = to[0] - from[0];
  const dz = to[1] - from[1];
  const dist = Math.hypot(dx, dz);
  const traveled = dist * k;
  return {
    x: from[0] + dx * k,
    z: from[1] + dz * k,
    phase: dist > 0.05 ? traveled / Math.max(0.25, strideM) : 0,
    moved: dist > 0.05,
  };
};

/** Natural non-uniform blink curve (every 0.7-2.2s, 4 frames). */
export const blinkAt = (t: number, id: number, fps = 30, swaps: number[] = []): number => {
  const f = Math.round(t * fps);
  for (const ts of swaps) {
    const k = f - Math.round((ts - 2 / fps) * fps) + 1;
    if (k >= 0 && k < 4) return LID[k];
  }
  let s = Math.round(-50 * hh(id, 9));
  for (let n = 0; s <= f && n < 500; n++) {
    const k = f - s;
    if (k >= 0 && k < 4) return LID[k];
    s += Math.round((0.7 + 1.5 * hh(id, n + 11)) * fps);
  }
  return 0;
};

/** 2D canvas angle where the 3D sun hits an upright billboard card (quantized to 45 deg for cache reuse). */
export const cardLightAngle = (sunDir: THREE.Vector3, camRight: THREE.Vector3, mirror = false) => {
  const sx = sunDir.dot(camRight) * (mirror ? -1 : 1);
  const sy = -sunDir.y;
  return Math.round(Math.atan2(sy, sx) / (Math.PI / 4)) * (Math.PI / 4);
};

const tier = (d: number): [number, number, number] => {
  if ((globalThis as { __STORY_DRAFT_MODE?: boolean }).__STORY_DRAFT_MODE) {
    return d < 5.0 ? [720, 1200, 1.2] : [360, 600, 0.6];
  }
  return d < 3.2 ? [1800, 3000, 3.0] : d < 6.5 ? [1080, 1800, 1.8] : d < 16 ? [480, 800, 0.8] : [240, 400, 0.4];
};

const blobHex = (light: LightKey) => {
  const c = LIGHTS[light].blob;
  const ch = (x: number) => Math.round(Math.min(1, Math.max(0, x ** (1 / 2.2))) * 255).toString(16).padStart(2, "0");
  return `#${ch(c[0])}${ch(c[1])}${ch(c[2])}`;
};

export function stageScene(
  root: THREE.Object3D,
  pool: Pool,
  actorsPool: Actor[],
  fxsPool: Fx[],
  cam: THREE.PerspectiveCamera,
  light: LightKey,
  actors: ActorPlace[],
  fxs: FxPlace[],
) {
  const camRight = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0).normalize();
  const faceYaw = Math.atan2(camRight.z, camRight.x);
  const fxList: FxPlace[] = [...fxs];
  const bHex = blobHex(light);
  const actorShadow = LIGHTS[light].actorShadow;

  while (actorsPool.length < actors.length) actorsPool.push(new Actor(root));

  actors.forEach((p, i) => {
    const a = actorsPool[i];
    const dist = cam.position.distanceTo(new THREE.Vector3(p.x, p.y + 0.9, p.z));
    const [cw, ch, ck] = tier(dist);
    a.r = pool.req(`${cw}x${ch}|${p.key}`, cw, ch, ck, p.draw);
    a.mesh.position.set(p.x, p.y, p.z);
    const sc = p.scale ?? 1;
    a.mesh.scale.set((p.mirror ? -1 : 1) * sc, sc, 1);
    a.mesh.rotation.set(0, p.yaw ?? -faceYaw, p.roll ?? 0);
    a.mesh.castShadow = actorShadow;
    a.mesh.visible = true;

    if (p.shadow !== false) {
      // Ground contact blob shadow strictly at supporting floor `groundY` (shrinking naturally when jumping!)
      const gY = p.groundY ?? 0;
      const lift = Math.max(0, p.y - gY);
      const liftScale = Math.max(0.42, 1 - lift * 0.45);
      const sz = (p.shadowSize ?? 1.05) * sc * liftScale;
      if (lift < 1.35) {
        fxList.push({
          key: `blob|${bHex}`, cw: 128, ch: 128,
          draw: (pen) => fxContact(pen, bHex),
          x: p.x, y: gY + 0.015, z: p.z, w: sz, h: sz * 0.72, flat: true,
        });
      }
    }
  });
  for (let i = actors.length; i < actorsPool.length; i++) actorsPool[i].mesh.visible = false;

  while (fxsPool.length < fxList.length) fxsPool.push(new Fx(root));
  fxList.forEach((f, i) => {
    const x = fxsPool[i];
    x.r = pool.req(f.key, f.cw, f.ch, 1, f.draw);
    x.use(!!f.soft);
    x.mesh.position.set(f.x, f.y, f.z);
    x.mesh.scale.set(f.w, f.h, 1);
    x.mesh.rotation.set(f.flat ? -Math.PI / 2 : 0, f.flat ? 0 : -faceYaw, f.rot ?? 0);
    x.mesh.visible = true;
  });
  for (let i = fxList.length; i < fxsPool.length; i++) fxsPool[i].mesh.visible = false;

  pool.flush();
  for (let i = 0; i < actors.length; i++) actorsPool[i].bind();
  for (let i = 0; i < fxList.length; i++) fxsPool[i].bind();
}

export interface CrowdVillagerSpec {
  id: string;
  x: number;
  y?: number;
  z: number;
  /** Optional outfit overrides; unspecified fields are filled with varied authentic Indonesian village wardrobe! */
  outfit?: Partial<Outfit>;
  facing?: "front" | "back" | "side";
  mirror?: boolean;
  scale?: number;
  mode?: "stand" | "walk" | "run";
  phase?: number;
  expr?: Expr;
  armPose?: ArmPose;
  /** Optional 2D-welded handheld prop (e.g., plastic_bag, lantern, broom, mug, phone, bucket). */
  prop?: HeldProp;
  look?: number;
  groundY?: number;
  /** L123: ask for a woman/man explicitly (e.g. a story that says "ibu-ibu"). Unset = whatever the wardrobe rotation gives. */
  gender?: "female" | "male";
}

export interface VillageCrowdOpts {
  /** Hero/cast outfits to avoid cloning in background villagers (auto-filters close hat/scarf/color/pattern twins!). */
  avoidOutfits?: readonly Partial<Outfit>[];
  /** Specific crowd preset keys, hats, or pattern keys to exclude (e.g., ["peci_plaid_sarung", "peci"]). */
  excludeKeys?: readonly string[];
}

interface CrowdOutfitEntry {
  key: string;
  outfit: Outfit;
}

/**
 * Hero outfit presets (Stage 3, cast variety — L087). The shipped
 * episodes dressed the SAME three heroes in byte-identical outfits
 * (Bu Siti hijab maroon, Pak RT peci parang maroon, Pak Udin cap yellow)
 * three episodes running — viewers recognise the cast before the story
 * starts. A new episode MUST pick its heroes from presets NOT used in
 * the last 3 episodes (see the cast-rotation rule in SKILL.md), and a
 * recurring character MUST NOT wear the same outfit two episodes in a
 * row (enforced by `qa_set_novelty.mjs` `[CAST_OUTFIT_REPEAT]` /
 * `[CAST_NOVELTY_QUOTA]`). Each preset below is a genuinely different
 * face — different hat/hair/glasses/moustache/build, not a recolour:
 * caping + stout, headband + wavy hair + round glasses, white songkok +
 * indigo batik + moustache, bob + round glasses, bald + grey moustache.
 * Copy the preset into the episode's own `OUTFIT_*` const (so the
 * episode stays self-contained) and record it in the ledger.
 */
export interface HeroOutfitPreset {
  /** Human-readable role for the preset (e.g. "mbok_darmi"). */
  role: string;
  outfit: Outfit;
  /** What makes this face different from every shipped hero. */
  note: string;
}

export const HERO_OUTFIT_PRESETS: Record<string, HeroOutfitPreset> = {
  mbok_darmi_caping: {
    role: "mbok_darmi",
    outfit: { gender: "female", jacket: "#8a6d3b", dress: "#a8814f", pants: "#3a3532", boots: "#2a231f", skin: "#e6b896", hat: "caping", hatCol: "#caa566", scarf: "#d8c49a", build: "stout" },
    note: "Caping + stout build + earthy kebaya — no shipped hero wears a caping.",
  },
  mas_bagus_headband: {
    role: "mas_bagus",
    outfit: { gender: "male", jacket: "#5a7a3a", pants: "#2e2a26", boots: "#241d18", skin: "#e8b98d", hair: "#1c191d", hairStyle: "wavy", hat: "headband", hatCol: "#3a5a7a", glasses: "round", build: "adult" },
    note: "Headband + wavy hair + round glasses — the only bespectacled young hero.",
  },
  bu_rt_kebaya_kuning: {
    role: "bu_rt",
    outfit: { gender: "female", jacket: "#d4a017", dress: "#e8c85a", pants: "#3a3532", boots: "#2a231f", skin: "#e6b896", hat: "hijab", hatCol: "#8a6d1f", pattern: "dots", patternCol: "#f2e4ce", collar: "#ede3ce", build: "adult" },
    note: "Mustard kebaya + dotted hijab — a hijab hero in a palette no shipped episode used.",
  },
  pak_dhe_kumis_batik: {
    role: "pak_dhe",
    outfit: { gender: "male", jacket: "#4a3a6e", pattern: "parang", patternCol: "#c8b58a", collar: "#e2d5bd", pants: "#2e2a26", boots: "#241d18", skin: "#e8b98d", hair: "#1c191d", hairStyle: "sidepart", hat: "peci", hatCol: "#e8e2d2", moustache: "#1e1a18", stubble: true, build: "stout" },
    note: "White songkok + indigo batik + moustache + stubble — the peci hero in the opposite palette from Pak RT.",
  },
  neng_sari_bob_kacamata: {
    role: "neng_sari",
    outfit: { gender: "female", jacket: "#7a4a6e", dress: "#8a5a7a", pants: "#35302c", boots: "#29221d", skin: "#f0d0b8", hair: "#241d1a", hairStyle: "bob", glasses: "round", collar: "#ede3ce", build: "adult" },
    note: "Bob haircut + round glasses, no hat — a young face unlike any shipped hero.",
  },
  pak_tua_botak_sarung: {
    role: "pak_tua",
    outfit: { gender: "male", jacket: "#6e3a2e", pattern: "plaid", patternCol: "#8a7558", pants: "#2e2a26", boots: "#2a231f", skin: "#dfb189", hairStyle: "bald", hat: "none", moustache: "#e8e2d2", scarf: "#c9a362", build: "stout" },
    note: "Bald + grey moustache + plaid sarung scarf — the elder face the cast never had.",
  },
};

/** Returns a COPY of a hero preset outfit (mutating the episode const must never mutate the bank). */
export function heroOutfitPreset(key: string): Outfit {
  const preset = HERO_OUTFIT_PRESETS[key];
  if (!preset) throw new Error(`[CAST] Unknown hero outfit preset '${key}' — pick one of: ${Object.keys(HERO_OUTFIT_PRESETS).join(", ")}`);
  return { ...preset.outfit };
}

const CROWD_OUTFIT_BANK: CrowdOutfitEntry[] = [
  {
    key: "hijab_sage_parang",
    outfit: { gender: "female", jacket: "#4b7b6b", pants: "#2b303a", boots: "#382b24", hat: "hijab", hatCol: "#c98b78", dress: "#538273", pattern: "parang", patternCol: "#d8c49a", build: "adult" },
  },
  {
    key: "peci_plaid_sarung",
    outfit: { gender: "male", jacket: "#d6c8ad", pants: "#3a3532", boots: "#2a231f", hat: "peci", hatCol: "#1f1f24", scarf: "#7d4536", pattern: "plaid", patternCol: "#8a7558", build: "adult" },
  },
  {
    key: "cap_denim_stripes",
    outfit: { gender: "male", jacket: "#68829e", pants: "#2f3845", boots: "#35302c", hat: "cap", hatCol: "#8f3f32", pattern: "stripes", patternCol: "#d8e0e8", build: "adult" },
  },
  {
    key: "hijab_terracotta_dots",
    outfit: { gender: "female", jacket: "#c9855a", pants: "#3d332c", boots: "#2e241d", hat: "hijab", hatCol: "#486b7a", dress: "#c27d55", pattern: "dots", patternCol: "#f2e4ce", build: "stout" },
  },
  {
    key: "caping_olive_towel",
    outfit: { gender: "male", jacket: "#7a8c62", pants: "#3d372e", boots: "#453324", hat: "caping", hatCol: "#caa566", scarf: "#e2dcc8", build: "adult" },
  },
  {
    key: "bun_crimson",
    outfit: { gender: "female", jacket: "#b85c52", pants: "#2e3542", boots: "#242228", hat: "none", hair: "#211d1b", hairStyle: "bun", build: "adult" },
  },
  {
    key: "kid_navy_plaid",
    outfit: { gender: "male", jacket: "#4f6d82", pants: "#2c3138", boots: "#362b22", hat: "none", hair: "#26211e", pattern: "plaid", patternCol: "#2b4252", build: "kid" },
  },
  {
    key: "hijab_mustard_plum",
    outfit: { gender: "female", jacket: "#d4ae6a", pants: "#383430", boots: "#2e2620", hat: "hijab", hatCol: "#7d546a", dress: "#c9a362", build: "adult" },
  },
  {
    key: "short_teal_scales",
    outfit: { gender: "male", jacket: "#3d6f7a", pants: "#2b323b", boots: "#2e2620", hat: "none", hair: "#1f1a18", hairStyle: "short", pattern: "scales", patternCol: "#b6d2cf", build: "adult" },
  },
  {
    key: "bob_ochre_collar",
    outfit: { gender: "female", jacket: "#b67f45", pants: "#35302c", boots: "#29221d", hat: "none", hair: "#241d1a", hairStyle: "bob", collar: "#ede3ce", build: "adult" },
  },
  {
    key: "cap_forest_plain",
    outfit: { gender: "male", jacket: "#527256", pants: "#2e3338", boots: "#352b22", hat: "cap", hatCol: "#394e68", collar: "#e8dfc8", build: "stout" },
  },
  {
    key: "peci_indigo_batik",
    outfit: { gender: "male", jacket: "#354b6e", pants: "#262930", boots: "#211c18", hat: "peci", hatCol: "#1d1c22", pattern: "parang", patternCol: "#c8b58a", build: "adult" },
  },
  // Stage 3 (L087) — six more crowd faces so background villagers stop
  // recycling the same twelve outfits: white songkok, blue mega-mendung
  // hijab, caping farmer, grey-bun glasses, red-shirt kid, plaid sarung.
  {
    key: "hijab_biru_mega",
    outfit: { gender: "female", jacket: "#3a5a7a", pants: "#2f3845", boots: "#35302c", hat: "hijab", hatCol: "#2e4a6e", dress: "#46688a", pattern: "scales", patternCol: "#b6d2cf", build: "adult" },
  },
  {
    key: "songkok_putih_lurik",
    outfit: { gender: "male", jacket: "#d8cdb2", pants: "#3a3532", boots: "#2a231f", hat: "peci", hatCol: "#e8e2d2", scarf: "#7d4536", pattern: "stripes", patternCol: "#8a7558", build: "adult" },
  },
  {
    key: "caping_batik_tani",
    outfit: { gender: "female", jacket: "#6b7a4a", pants: "#3d372e", boots: "#453324", hat: "caping", hatCol: "#caa566", scarf: "#b85c52", build: "adult" },
  },
  {
    key: "bun_abu_kacamata",
    outfit: { gender: "female", jacket: "#7a6a5a", pants: "#2e3542", boots: "#242228", hat: "none", hair: "#3a3532", hairStyle: "bun", glasses: "rect", build: "adult" },
  },
  {
    key: "kid_merah_kaos",
    outfit: { gender: "male", jacket: "#b83a2e", pants: "#2c3138", boots: "#362b22", hat: "none", hair: "#26211e", hairStyle: "short", pattern: "dots", patternCol: "#f2e4ce", build: "kid" },
  },
  {
    key: "stout_sarung_kotak",
    outfit: { gender: "male", jacket: "#5a4a6e", pants: "#262930", boots: "#211c18", hat: "peci", hatCol: "#1d1c22", pattern: "plaid", patternCol: "#c8b58a", scarf: "#2b303a", build: "stout" },
  },
];

function hexRgbDist(a?: string, b?: string): number {
  if (!a || !b || !a.startsWith("#") || !b.startsWith("#") || a.length < 7 || b.length < 7) return 999;
  const pa = parseInt(a.slice(1, 7), 16);
  const pb = parseInt(b.slice(1, 7), 16);
  if (Number.isNaN(pa) || Number.isNaN(pb)) return 999;
  const dr = ((pa >> 16) & 255) - ((pb >> 16) & 255);
  const dg = ((pa >> 8) & 255) - ((pb >> 8) & 255);
  const db = (pa & 255) - (pb & 255);
  return Math.hypot(dr, dg, db);
}

function isOutfitTooSimilar(candidate: Outfit, avoid: Partial<Outfit>): boolean {
  const cHat = candidate.hat ?? "none";
  const aHat = avoid.hat ?? "none";
  const sameHat = cHat === aHat;
  const jacketClose = hexRgbDist(candidate.jacket, avoid.jacket) < 95;
  const dressClose = Boolean(candidate.dress && avoid.dress && hexRgbDist(candidate.dress, avoid.dress) < 95);
  const hatColClose = hexRgbDist(candidate.hatCol, avoid.hatCol) < 85;
  const scarfMatch = Boolean(candidate.scarf && avoid.scarf);
  const patternMatch = Boolean(candidate.pattern && candidate.pattern !== "none" && candidate.pattern === avoid.pattern);

  if (sameHat && (jacketClose || dressClose || scarfMatch)) return true;
  if (sameHat && patternMatch && (cHat === "peci" || cHat === "hijab" || hatColClose)) return true;
  if (jacketClose && (scarfMatch || (patternMatch && (!avoid.hat || sameHat)))) return true;
  return false;
}

/**
 * Reusable Indonesian Village Crowd Builder (v3.3 — breaks the 4-character ceiling!).
 * Rapidly populates market/warung/ronda/street crowd scenes with 4–12+ varied animated villagers
 * featuring hijabs, pecis, caps, caping, sarung scarves, subtle breathing, blinking, and 2D-welded props.
 * Supports `opts.avoidOutfits` / `opts.excludeKeys` to prevent twin outfits next to hero cast members!
 */
export function createVillageCrowd(
  specs: CrowdVillagerSpec[],
  t: number,
  lightAngle: number,
  fps = 30,
  opts: VillageCrowdOpts = {},
): ActorPlace[] {
  const excludeSet = new Set((opts.excludeKeys ?? []).map((k) => k.toLowerCase()));
  const avoidOutfits = opts.avoidOutfits ?? [];
  const filtered = CROWD_OUTFIT_BANK.filter((entry) => {
    if (excludeSet.has(entry.key.toLowerCase())) return false;
    if (entry.outfit.hat && excludeSet.has(String(entry.outfit.hat).toLowerCase())) return false;
    if (entry.outfit.pattern && excludeSet.has(String(entry.outfit.pattern).toLowerCase())) return false;
    return !avoidOutfits.some((av) => isOutfitTooSimilar(entry.outfit, av));
  });
  const poolBank = filtered.length > 0 ? filtered : CROWD_OUTFIT_BANK;

  const pickEntry = (sp: CrowdVillagerSpec, i: number): CrowdOutfitEntry => {
    if (!sp.gender) return poolBank[i % poolBank.length];
    const same = poolBank.filter((e) => e.outfit.gender === sp.gender);
    const bank = same.length ? same : CROWD_OUTFIT_BANK.filter((e) => e.outfit.gender === sp.gender);
    return bank[i % bank.length];
  };
  return specs.map((sp, i) => {
    const entry = pickEntry(sp, i);
    const outfit: Outfit = { ...entry.outfit, ...(sp.outfit ?? {}) };
    const seed = 100 + i * 37;
    const blink = blinkAt(t, seed, fps);
    const breath = idleBreath(t, seed);
    const facing = sp.facing ?? "front";
    const expr = sp.expr ?? "neutral";
    const armPose = sp.armPose ?? "idle";
    const mode = sp.mode ?? "stand";
    const phase = sp.phase ?? 0;
    const prop = sp.prop ?? null;
    const look = sp.look ?? 0;
    const qPh = Math.round(phase * 12);
    const qBr = breath.keyBucket;
    const propTag = prop ? prop.kind : "n";
    const key = `crowd_${sp.id}_${entry.key}_${facing}_${mode}_${expr}_${armPose}_${propTag}_b${blink}_p${qPh}_r${qBr}`;

    const draw = (p: Pen) => {
      if (facing === "back") {
        bodyBack(p, outfit, {
          mode,
          phase,
          prop,
          tilt: breath.tilt,
          breath: t,
          light: lightAngle,
          seed,
          editorial: true,
        });
      } else if (facing === "side") {
        bodySide(p, outfit, {
          mode,
          phase,
          expr,
          blink,
          prop,
          tilt: breath.tilt,
          light: lightAngle,
          seed,
          editorial: true,
        });
      } else {
        bodyFront(p, outfit, {
          mode,
          phase,
          expr,
          armPose,
          blink,
          prop,
          look,
          tilt: breath.tilt,
          headTilt: breath.headTilt,
          breath: t,
          light: lightAngle,
          seed,
          editorial: true,
        });
      }
    };

    return {
      key,
      draw,
      x: sp.x,
      y: sp.y ?? 0,
      z: sp.z,
      scale: sp.scale ?? (outfit.build === "kid" ? 0.78 : 0.96 + (i % 3) * 0.03),
      mirror: sp.mirror ?? i % 2 === 1,
      groundY: sp.groundY ?? 0,
      shadow: true,
    };
  });
}
