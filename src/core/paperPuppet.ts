// LEGACY (phase 6, 2026-12-11): new cast work goes to src/core/paperCharacter.ts (data config/paper_characters.json:
// printed face, expressions, actions, proposed variants). This file stays until the travel scene switches (phase 8).
// Hinged paper puppet for the paper-world 3D style. Every piece is a thin extruded cut-out, parented at a joint
// pivot (hip, shoulder, neck), so the puppet walks and turns 360 degrees as a real object: from behind the back
// hair piece covers the head (the 3D twin of bodyBack()). Face = swappable cut-outs (eyes, cheeks, 3 mouths).
// Hand-held props are flat paper cut-outs welded to the wrist pivot (the paper form of [V3.3_HANDHELD_2D_ONLY]).
// No story names in here: a puppet is described by a PuppetSpec (colours + options).
import * as THREE from "three";
import { PaperKit, circle, ellipse, polygon, roundRect } from "./paperWorld";
import { PAL } from "./paperStylePack";

export type PuppetSpec = {
  skin: string; hair: string; top: string; bottom: string; legs: string; shoes: string; cheek: string;
  hat?: { color: string; kind: "peci" | "caping" | "pilot" | "none"; goggles?: string };
  buttons?: string;
  scarf?: string;
  /** "short" (default: fringe cap) | "bob" (chin-length side hair + fringe + a clip: reads as a girl at 1080 px;
   * T011: the short cut on a girl read as a boy in a cap) */
  hairStyle?: "short" | "bob";
  /** declared gender of the role; a girl must carry a visible cue (bob hair or a hat/hijab), see [PAPER_GENDER_CUE] */
  gender?: "f" | "m";
  hairClip?: string;
  height?: number; // metres, default 1.3
};
export type Mouth = "smile" | "o" | "flat";
export type PuppetPose = {
  t: number;            // seconds (drives walk/breath)
  walk?: number;        // 0 = stand, 1 = full walk cycle amplitude
  cadence?: number;     // steps per second
  mouth?: Mouth;
  talking?: boolean;    // mouth swaps open/closed at 6 Hz
  armR?: number;        // extra right-arm raise (radians)
  armL?: number;
  headTilt?: number;
  /** living paper idle: blink every N seconds (0 = never), body weight-shift sway in degrees */
  blinkPeriod?: number;
  idleDeg?: number;
  /** 0 = standing, 1 = seated (legs forward from the hip, hips on the root's origin): riding the paper plane */
  seat?: number;
};
export type Puppet = { root: THREE.Group; hand: THREE.Group; pose: (p: PuppetPose) => void; height: number };

export function createPaperPuppet(kit: PaperKit, spec: PuppetSpec): Puppet {
  if (spec.gender === "f" && spec.hairStyle !== "bob" && (spec.hat?.kind ?? "none") === "none")
    throw new Error("[PAPER_GENDER_CUE] a girl puppet needs hairStyle \"bob\" (T011: the short cut read as a boy in a cap)");
  const H = spec.height ?? 1.3;
  const k = H / 1.3; // all numbers below are for a 1.3 m puppet
  const T = 0.045 * k;
  const root = new THREE.Group();
  root.name = "puppet";
  const body = new THREE.Group();
  root.add(body);
  // layer offsets (z) scale with the look's extrusion thickness, so thicker paper never buries the face cut-outs
  // (T008: edge.depth_scale 1.6 hid eyes/mouth inside the head -> [PAPER_FACE_BURIED] in qa_paperlab_framing)
  const zk = kit.look.edge.depth_scale;
  const add = (parent: THREE.Object3D, m: THREE.Object3D, x = 0, y = 0, z = 0) => {
    m.position.set(x * k, y * k, z * k * zk);
    parent.add(m);
    return m;
  };

  // legs (pivot at hip)
  const hipY = 0.5;
  const legs: THREE.Group[] = [];
  for (const sx of [-1, 1]) {
    const pivot = add(body, new THREE.Group(), sx * 0.075, hipY, -0.01) as THREE.Group;
    add(pivot, kit.extrude(roundRect(0.095 * k, 0.44 * k, 0.03 * k, 0, -0.44 * k), T, spec.legs));
    add(pivot, kit.extrude(ellipse(0.075 * k, 0.045 * k, 0.02 * k * sx, 0), T * 1.4, spec.shoes), 0, -0.46, 0.01);
    legs.push(pivot);
  }
  // bottom (shorts / sarong) and top (shirt / coat)
  add(body, kit.extrude(roundRect(0.36 * k, 0.16 * k, 0.03 * k), T, spec.bottom), 0, hipY - 0.06, 0.005);
  const topShape = polygon([[-0.19 * k, 0], [0.19 * k, 0], [0.16 * k, 0.4 * k], [-0.16 * k, 0.4 * k]].map(([x, y]) => [x, y]) as [number, number][]);
  add(body, kit.extrude(topShape, T * 1.2, spec.top), 0, hipY + 0.06, 0.012);
  if (spec.buttons) for (let i = 0; i < 3; i++) add(body, kit.extrude(circle(0.016 * k), T * 0.5, spec.buttons), 0, hipY + 0.14 + i * 0.1, 0.05);
  let tail: THREE.Object3D | null = null;
  if (spec.scarf) {
    add(body, kit.extrude(roundRect(0.34 * k, 0.07 * k, 0.03 * k), T, spec.scarf), 0, hipY + 0.4, 0.05);
    tail = add(body, kit.extrude(roundRect(0.07 * k, 0.22 * k, 0.02 * k, 0, -0.22 * k), T, spec.scarf), 0.08, hipY + 0.44, 0.075);
    tail.rotation.z = 0.12;
  }
  const seed = (spec.skin.charCodeAt(1) + spec.top.charCodeAt(2)) % 17;
  // arms (pivot at shoulder), right hand carries the prop socket
  const arms: THREE.Group[] = [];
  let hand = new THREE.Group();
  for (const sx of [-1, 1]) {
    const pivot = add(body, new THREE.Group(), sx * 0.19, hipY + 0.42, 0.02) as THREE.Group;
    add(pivot, kit.extrude(roundRect(0.085 * k, 0.34 * k, 0.035 * k, 0, -0.34 * k), T, spec.top));
    add(pivot, kit.extrude(circle(0.045 * k), T, spec.skin), 0, -0.36, 0.005);
    pivot.rotation.z = sx * 0.12;
    if (sx > 0) hand = add(pivot, new THREE.Group(), 0, -0.37, 0.03) as THREE.Group;
    arms.push(pivot);
  }
  // head (pivot at neck)
  const neck = add(body, new THREE.Group(), 0, hipY + 0.46, 0) as THREE.Group;
  neck.name = "puppet:head";
  const R = 0.2;
  add(neck, kit.extrude(circle(R * k, 0, R * k), T * 2, spec.skin)).name = "puppet:headdisc";
  add(neck, kit.extrude(ellipse(0.04 * k, 0.06 * k), T * 1.2, spec.skin), -R - 0.01, R, -0.01);
  add(neck, kit.extrude(ellipse(0.04 * k, 0.06 * k), T * 1.2, spec.skin), R + 0.01, R, -0.01);
  // back of head: hair disc behind the face, covers the head when seen from behind
  add(neck, kit.extrude(circle((R + 0.012) * k, 0, R * k), T * 0.8, spec.hair), 0, 0, -0.06);
  // front hair fringe / hat
  if (spec.hat?.kind === "peci") {
    add(neck, kit.extrude(roundRect(0.36 * k, 0.15 * k, 0.03 * k), T * 2.6, spec.hat.color), 0, 0.3, 0.005);
  } else if (spec.hat?.kind === "pilot") {
    // cloth pilot cap: a dome over the crown, two ear flaps, flying goggles pushed up on the brim
    add(neck, kit.extrude(ellipse((R + 0.025) * k, 0.14 * k, 0, 0), T * 2.6, spec.hat.color), 0, 0.33, 0.005);
    for (const sx of [-1, 1]) add(neck, kit.extrude(roundRect(0.07 * k, 0.16 * k, 0.03 * k, 0, -0.16 * k), T * 2.2, spec.hat.color), sx * 0.205, 0.24, 0.006);
    if (spec.hat.goggles) for (const sx of [-1, 1]) add(neck, kit.extrude(circle(0.052 * k), T * 1.2, spec.hat.goggles), sx * 0.075, 0.36, 0.07);
    // T011: a cap alone reads as a boy; a girl keeps her bob locks below the flaps and the wide back piece
    if (spec.hairStyle === "bob") {
      add(neck, kit.extrude(ellipse((R + 0.07) * k, (R + 0.05) * k, 0, (R - 0.02) * k), T * 0.8, spec.hair), 0, 0, -0.07);
      for (const sx of [-1, 1]) add(neck, kit.extrude(roundRect(0.075 * k, 0.2 * k, 0.035 * k, 0, 0), T * 2.0, spec.hair), sx * 0.215, -0.02, 0.004);
    }
  } else if (spec.hat?.kind === "caping") {
    add(neck, kit.extrude(polygon([[-0.36 * k, 0], [0.36 * k, 0], [0, 0.16 * k]]), T * 2.4, spec.hat.color), 0, 0.33, 0.01);
  } else if (spec.hairStyle === "bob") {
    // bob: a wider, lower back piece (shows past the cheeks), a fringe, and two side locks down to the jaw
    add(neck, kit.extrude(ellipse((R + 0.07) * k, (R + 0.05) * k, 0, (R - 0.02) * k), T * 0.8, spec.hair), 0, 0, -0.07);
    add(neck, kit.extrude(ellipse((R + 0.03) * k, 0.12 * k, 0, 0), T * 2.4, spec.hair), 0, 0.34, 0.005);
    for (const sx of [-1, 1]) add(neck, kit.extrude(roundRect(0.075 * k, 0.3 * k, 0.035 * k, 0, 0), T * 2.2, spec.hair), sx * 0.205, 0.04, 0.005);
    if (spec.hairClip) for (const sx of [-1, 1]) add(neck, kit.extrude(polygon([[0, 0], [sx * 0.07 * k, 0.045 * k], [sx * 0.07 * k, -0.045 * k]]), T * 0.8, spec.hairClip), 0.13, 0.4, 0.12);
  } else {
    add(neck, kit.extrude(ellipse((R + 0.01) * k, 0.1 * k, 0, 0), T * 2.4, spec.hair), 0, 0.35, 0.005);
  }
  // face cut-outs (front only)
  const fz = 0.056;
  const eyes: THREE.Object3D[] = [];
  for (const sx of [-1, 1]) {
    // each eye is a group pivoting at its centre so a blink squashes it (a paper eyelid flick)
    const eye = add(neck, new THREE.Group(), sx * 0.075, 0.21, 0);
    eyes.push(eye);
    add(eye, kit.extrude(circle(0.026 * k), T * 0.4, PAL.ink.eye), 0, 0, fz).name = "puppet:face";
    add(eye, kit.extrude(circle(0.008 * k), T * 0.4, PAL.ink.glint), 0.008, 0.012, fz + 0.012).name = "puppet:face";
    add(neck, kit.extrude(ellipse(0.04 * k, 0.025 * k), T * 0.3, spec.cheek), sx * 0.12, 0.14, fz - 0.004).name = "puppet:face";
  }
  const mouths: Record<Mouth, THREE.Object3D> = {
    smile: add(neck, kit.extrude(smileShape(0.05 * k), T * 0.3, PAL.ink.mouth), 0, 0.11, fz),
    o: add(neck, kit.extrude(ellipse(0.022 * k, 0.03 * k), T * 0.3, PAL.ink.mouth), 0, 0.1, fz),
    flat: add(neck, kit.extrude(roundRect(0.06 * k, 0.012 * k, 0.006 * k), T * 0.3, PAL.ink.mouth), 0, 0.1, fz),
  };

  Object.values(mouths).forEach((m) => (m.name = "puppet:face"));
  const pose = (p: PuppetPose) => {
    const w = (p.walk ?? 0) * (1 - Math.min(1, p.seat ?? 0));
    const st = Math.min(1, Math.max(0, p.seat ?? 0));
    const ph = p.t * Math.PI * 2 * (p.cadence ?? 1.6) * 0.5;
    legs[0].rotation.x = Math.sin(ph) * 0.45 * w;
    legs[1].rotation.x = -Math.sin(ph) * 0.45 * w;
    arms[0].rotation.x = -Math.sin(ph) * 0.4 * w - (p.armL ?? 0);
    arms[1].rotation.x = Math.sin(ph) * 0.4 * w - (p.armR ?? 0);
    const breath = Math.sin(p.t * Math.PI * 2 * 0.35) * 0.006;
    body.position.y = (Math.abs(Math.sin(ph)) * 0.03 * w + breath - hipY * st) * k;
    if (st > 0) for (const L of legs) L.rotation.x = -Math.PI / 2 * st;
    neck.rotation.z = (p.headTilt ?? 0) + Math.sin(p.t * 1.3) * 0.02;
    const idle = ((p.idleDeg ?? 0) * Math.PI) / 180 * (1 - w);
    body.rotation.z = Math.sin(p.t * 0.9 + seed) * idle * 0.5;
    if (tail) tail.rotation.z = 0.12 + Math.sin(p.t * 2.3 + seed) * idle * 2.5;
    const bp = p.blinkPeriod ?? 0;
    const blink = bp > 0 && ((p.t + seed * 0.37) % bp) < 0.09;
    for (const e of eyes) e.scale.y = blink ? 0.15 : 1;
    const open = p.talking ? Math.floor(p.t * 6) % 2 === 0 : false;
    const m: Mouth = open ? "o" : p.mouth ?? "smile";
  (Object.keys(mouths) as Mouth[]).forEach((key) => (mouths[key].visible = key === m));
  };
  pose({ t: 0 });
  return { root, hand, pose, height: H };
}

function smileShape(w: number): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(-w, 0);
  s.quadraticCurveTo(0, -w * 1.1, w, 0);
  s.quadraticCurveTo(0, -w * 0.5, -w, 0);
  return s;
}

/** Paper envelope prop (flat cut-out). state "sealed" | "open": the flap turns up when opened. */
export function paperEnvelope(kit: PaperKit, color = PAL.paper.stock, stamp = PAL.ink.accent) {
  const g = new THREE.Group();
  const w = 0.26, h = 0.17;
  g.add(kit.extrude(roundRect(w, h, 0.01, 0, -h / 2), 0.012, color));
  const flap = new THREE.Group();
  flap.position.y = h / 2;
  const fm = kit.extrude(polygon([[-w / 2, 0], [w / 2, 0], [0, -h * 0.6]]), 0.01, PAL.paper.stock_fold);
  fm.position.z = 0.012;
  flap.add(fm);
  g.add(flap);
  const st = kit.extrude(roundRect(0.05, 0.06, 0.005, 0, -0.03), 0.008, stamp);
  st.position.set(w * 0.33, h * 0.2, 0.012);
  g.add(st);
  const setState = (s: "sealed" | "open") => { flap.rotation.x = s === "open" ? -2.6 : 0; };
  return { group: g, setState };
}
