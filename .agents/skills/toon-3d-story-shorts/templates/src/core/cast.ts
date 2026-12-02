// Generic, zero-hardcode 2D-in-3D billboard casting & pooling system.
// Any story creates its own actors (ActorPlace[]) & effect cards (FxPlace[]) and passes them to stageScene().
import * as THREE from "three";
import { Pen, fxContact, idleBreath, speechLipAt, SpeechCue, SpokenWord } from "./toon";
export { idleBreath, speechLipAt };
export type { SpeechCue, SpokenWord };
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
 * Attaches & aims a 3D handheld prop (e.g. megaphone, flashlight, tool) directly to an actor's 2D->3D socket,
 * oriented cleanly toward `aimTarget` so handheld props NEVER float detached or point backwards!
 */
export function attachPropToActorSocket(
  propObj: THREE.Object3D,
  actorPos: [number, number, number],
  socket: ActorSocketKind,
  cam: THREE.Camera,
  opts: { scale?: number; mirror?: boolean; forwardOffset?: number; handY?: number; handX?: number; aimTarget?: [number, number, number]; rotOffsetY?: number } = {},
): [number, number, number] {
  const p = getActorSocketWorldPos(actorPos, socket, cam, opts);
  propObj.position.set(p[0], p[1], p[2]);
  if (opts.aimTarget) {
    propObj.lookAt(opts.aimTarget[0], opts.aimTarget[1], opts.aimTarget[2]);
    if (opts.rotOffsetY) propObj.rotateY(opts.rotOffsetY);
  }
  propObj.userData.mountedOn = `actor_socket:${socket}`;
  return p;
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

const tier = (d: number): [number, number, number] =>
  d < 3.2 ? [1800, 3000, 3.0] : d < 6.5 ? [1080, 1800, 1.8] : d < 16 ? [480, 800, 0.8] : [240, 400, 0.4];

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
