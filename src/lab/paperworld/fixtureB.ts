// Paper-world look-dev FIXTURE B (not an episode): a different story and six different places, same probe frames as
// fixture A so one sweep job renders both. Story (fixture only): a girl's kite breaks loose at the warung, she follows
// it over the roofs, through the surau, the night market and a sunset gate, and finds it on the hill.
// Set colours were chosen from DATA, not by eye: the albedo->render model (.agents/skills/style-lab/scripts/
// albedo_model.py, calibrated on fixture A's real renders) was inverted on each reference probe's palette, and the
// predicted render of this file's albedo maps was checked before the cloud job (docs/style_lab/paperworld/T011_PLAN.md).
import * as THREE from "three";
import type { World } from "./PaperLab";
import {
  PaperKit, PaperLook, arch, archHole, circle, createPaperKit, ellipse, createPaperLights, labelCard, paperHouse, paperTree,
  polygon, puffs, rectHole, ring, roundRect, star,
} from "../../core/paperWorld";
import { createPaperPuppet } from "../../core/paperPuppet";
import { animate, applyPaperMotion, popup, stepped } from "../../core/paperMotion";
import { applyMoodLight, createMoodRig, moodAtFrame, moodLook, type MoodKey } from "../../core/paperMood";
import { createAtmosphere, type Impact } from "../../core/paperAtmos";
import { batikCloth, gunungan, gununganWipe, megaMendungCloud, type BatikPattern } from "../../core/paperNusantara";
import { alignHold, hitStopFrame, paperShake, type CamImpact } from "../../core/paperCamera";

type V3 = [number, number, number];
type CastRow = { who: string; pos: number[]; yaw: number; mode: string; mouth?: string; talking?: boolean; armR?: number; armL?: number };
type Shot = {
  id: number; probe: string; place: string; time: string; transition: string; door_glow?: number;
  cast: CastRow[]; props: { id: string; state: string }[];
  camera: { from: { pos: number[]; look: number[] }; to: { pos: number[]; look: number[] } };
  flash?: { from_u: number; to_u: number; max: number }; card?: { plain: string; accent: string };
  /** mood fixture (scene_c.json): config/paper_moods.json id; snap = hard change at the cut instead of a blend */
  mood?: string; mood_snap?: boolean;
  /** dramatic impacts: u in the shot, hold = hit-stop frames, kind = burst (debris | confetti), pos default = look target */
  impacts?: { u: number; hold?: number; strength?: number; kind?: "debris" | "confetti"; pos?: number[] }[];
};
type Scene = { fps: number; segment_frames: number; places: Record<string, { centre: number[] }>; shots: Shot[]; nusantara?: boolean };

const smooth = (u: number) => u * u * (3 - 2 * u);
const lerp3 = (a: number[], b: number[], u: number) => new THREE.Vector3(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u);

/** flat piece lying on the ground (shape x/y -> world x/-z) */
function ground(kit: PaperKit, shape: THREE.Shape, depth: number, color: string, y = 0) {
  const m = kit.extrude(shape, depth, color);
  m.rotation.x = -Math.PI / 2;
  m.position.y = y;
  return m;
}
function planks(kit: PaperKit, w: number, d: number, n: number, colors: string[], z0 = 0) {
  const g = new THREE.Group();
  const pw = w / n;
  for (let i = 0; i < n; i++) {
    const p = ground(kit, roundRect(pw - 0.015, d, 0.01, 0, 0), 0.05, colors[i % colors.length]);
    p.position.set(-w / 2 + pw * (i + 0.5), 0.0, z0 + d / 2);
    g.add(p);
  }
  return g;
}
function wall(kit: PaperKit, w: number, h: number, color: string, holes: THREE.Path[] = [], depth = 0.08) {
  const s = roundRect(w, h, 0.02);
  s.holes.push(...holes);
  return kit.extrude(s, depth, color);
}
function hangingStar(kit: PaperKit, r: number, len: number, color: string) {
  const g = new THREE.Group();
  g.add(kit.extrude(star(5, r, r * 0.45), 0.03, color));
  const th = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, len, 4), kit.face("#efe3c6"));
  th.position.y = len / 2;
  g.add(th);
  return g;
}
function kiteShape(s: number) {
  return polygon([[0, s], [s * 0.7, s * 0.15], [0, -s], [-s * 0.7, s * 0.15]]);
}
function kite(kit: PaperKit, s: number, body: string, cross: string, tail: string) {
  const g = new THREE.Group();
  g.add(kit.extrude(kiteShape(s), 0.02, body));
  const v = kit.extrude(roundRect(0.02 * s * 4, s * 2, 0.005, 0, -s), 0.01, cross);
  v.position.z = 0.015; g.add(v);
  const h = kit.extrude(roundRect(s * 1.4, 0.02 * s * 4, 0.005, 0, s * 0.11), 0.01, cross);
  h.position.z = 0.015; g.add(h);
  for (let i = 0; i < 4; i++) {
    const t = kit.extrude(polygon([[-0.08 * s, 0], [0.08 * s, 0], [0, -0.22 * s]]), 0.01, tail);
    t.position.set(Math.sin(i * 1.3) * 0.12 * s, -s - 0.25 * s * i, 0);
    g.add(animate(t, { kind: "pendulum", amp: 14, period: 0.9, phase: i * 0.2 }));
  }
  return g;
}

// ------------------------------------------------------------------ places
function buildWarung(kit: PaperKit) {
  // close stage: big warm wall right behind the hero (the reference close-up is ~45 % one warm tan surface)
  const g = new THREE.Group();
  g.add(planks(kit, 12, 11, 15, ["#9e8068", "#a8896f"], -1.6));
  const back = wall(kit, 8, 4.2, "#edbd97", [rectHole(1.6, 1.1, 0.05, 1.7, 1.25)]);
  back.position.set(0, 0, -1.6);
  g.add(back);
  const dado = wall(kit, 8, 0.85, "#9e8068", [], 0.04);
  dado.position.set(0, 0, -1.54);
  g.add(dado);
  const outside = wall(kit, 3, 2, "#43503e", [], 0.04);
  outside.position.set(1.7, 0.6, -2.4);
  g.add(outside);
  // awning: green and tan stripes along the top of the wall
  for (let i = 0; i < 12; i++) {
    const s = kit.extrude(polygon([[0, 0], [0.66, 0], [0.66, -0.5], [0.33, -0.62], [0, -0.5]]), 0.03, i % 2 ? "#43503e" : "#edbd97");
    s.position.set(-4 + i * 0.66, 3.2, -1.2);
    s.rotation.x = 0.5;
    g.add(animate(s, { kind: "flutter", amp: 2.4, phase: i * 0.11 }));
  }
  // counter with jars, rust tins, a dark shelf
  const counter = new THREE.Group();
  const top = kit.extrude(roundRect(2.4, 0.9, 0.02), 0.5, "#ba5b0e");
  counter.add(top);
  const lip = kit.extrude(roundRect(2.5, 0.08, 0.01, 0, 0.9), 0.56, "#4d0a00");
  counter.add(lip);
  counter.position.set(-1.9, 0, -1.0);
  g.add(popup(counter, 1));
  for (let i = 0; i < 4; i++) {
    const jar = kit.extrude(roundRect(0.26, 0.36, 0.08), 0.24, i % 2 ? "#edbd97" : "#ba5b0e");
    jar.position.set(-2.8 + i * 0.5, 0.98, -1.0);
    g.add(popup(animate(jar, { kind: "pendulum", amp: 1.5, period: 2.2, phase: i * 0.3 }), 2 + i));
  }
  const shelf = kit.extrude(roundRect(2.2, 0.08, 0.01), 0.3, "#4d0a00");
  shelf.position.set(-1.9, 2.1, -1.45);
  g.add(shelf);
  for (let i = 0; i < 3; i++) {
    const tin = kit.extrude(roundRect(0.3, 0.42, 0.04), 0.25, ["#43503e", "#ba5b0e", "#1d2350"][i]);
    tin.position.set(-2.6 + i * 0.6, 2.18, -1.45);
    g.add(tin);
  }
  // clock on the wall (navy face rim)
  const clock = kit.extrude(ring(0.24, 0.32), 0.06, "#1d2350");
  clock.position.set(0.4, 2.7, -1.5);
  const face = kit.extrude(circle(0.24), 0.03, "#edbd97");
  face.position.set(0.4, 2.7, -1.52);
  g.add(clock, face);
  // clock hands tick (stepped) and a pendulum tin sign swings outside the door
  const hand = kit.extrude(roundRect(0.025, 0.2, 0.01, 0, 0), 0.02, "#1d2350");
  hand.position.set(0.4, 2.7, -1.48);
  g.add(animate(hand, { kind: "spin", axis: "z", period: -12 }));
  const hand2 = kit.extrude(roundRect(0.03, 0.14, 0.01, 0, 0), 0.02, "#1d2350");
  hand2.position.set(0.4, 2.7, -1.47);
  g.add(animate(hand2, { kind: "spin", axis: "z", period: -90 }));
  // leaves outside the doorway (the dark green panel is the garden): swaying flats
  for (let i = 0; i < 4; i++) {
    const leaf = kit.extrude(puffs(0.9, 0.7, 3, 90 + i), 0.03, i % 2 ? "#5f7a52" : "#2f3b2b");
    leaf.position.set(1.1 + i * 0.4, 0.55 + (i % 2) * 0.5, -2.3);
    g.add(animate(leaf, { kind: "sway", amp: 2, phase: i * 0.17 }));
  }
  return g;
}

function buildRooftops(kit: PaperKit) {
  // wide: a pop-up page of roofs under a huge pale sky (reference wide is ~55 % pale cream sky)
  const g = new THREE.Group();
  g.add(ground(kit, roundRect(22, 22, 0.1, 0, -11), 0.08, "#cccabb", 0));
  const sky = new THREE.Mesh(new THREE.CylinderGeometry(10, 10, 14, 64, 1, true, Math.PI * 0.55, Math.PI * 0.9), kit.face("#ffffff", { side: THREE.BackSide }));
  sky.position.set(0, 7, 2);
  sky.receiveShadow = true;
  g.add(sky);
  // far hills (blue-grey) and a navy ridge, flats standing in front of the sky
  [[-5, -7, 9, 3.2, "#a8beed"], [4, -7.4, 10, 2.6, "#a8beed"], [0, -6.4, 12, 1.4, "#2f5492"]].forEach(([x, z, w, h, c]) => {
    const hill = kit.extrude(puffs(w as number, h as number, 3, (x as number) + 11), 0.06, c as string);
    hill.position.set(x as number, 0, z as number);
    g.add(animate(hill, { kind: "slide", amp: 0.12, period: 6, phase: (x as number) * 0.05 }));
  });
  [[-3, 6.5, -6], [2.5, 7.5, -6.4], [5.5, 6.2, -5.6]].forEach(([x, y, z], i) => {
    const c = kit.extrude(puffs(1.8, 0.7, 4, 50 + i), 0.04, "#ffffff");
    c.position.set(x, y, z);
    g.add(animate(c, { kind: "slide", amp: 0.5, period: 8 + i * 2, phase: i * 0.3 }));
  });
  const houses: [number, number, number, number, string, string][] = [
    [-3.2, -3.0, 0.3, 2.0, "#e8e2cf", "#c87050"], [-0.6, -3.6, 0.1, 2.4, "#cccabb", "#2f5492"],
    [2.2, -3.1, -0.2, 2.1, "#e8e2cf", "#c87050"], [4.4, -2.0, -0.6, 1.8, "#cccabb", "#c87050"],
    [-4.6, -1.0, 0.7, 1.7, "#cccabb", "#2f5492"], [-1.8, 1.8, 0.2, 1.6, "#e8e2cf", "#c87050"],
    [3.0, 2.0, -0.4, 1.7, "#e8e2cf", "#2f5492"],
  ];
  houses.forEach(([x, z, ry, h, wall, roof], i) => {
    const hs = paperHouse(kit, { w: 1.8, h, d: 1.5, wall, roof, trim: "#ffffff", door: i % 2 ? "#2f5492" : "#c87050", windows: 1 + (i % 2), seed: i });
    hs.position.set(x, 0.04, z); hs.rotation.y = ry;
    g.add(popup(hs, i));
  });
  const path = ground(kit, roundRect(1.3, 9, 0.4, 0, -6.5), 0.03, "#ffffff", 0.05);
  g.add(path);
  // T012: the wide's top and bottom bands were blank (look_compare depth_ratio 35.8 vs ref 1.3): a minaret that rises
  // into the sky (the story goes to the surau next), poles with sagging wires across the sky (a foreground fence was tried and dropped: busy bottom band)
  const minaret = new THREE.Group();
  minaret.add(kit.extrude(roundRect(0.9, 6.2, 0.02), 0.5, "#e8e2cf"));
  for (const y of [1.6, 3.4, 5.2]) {
    const band = kit.extrude(roundRect(1.1, 0.22, 0.02, 0, y), 0.6, "#2f5492");
    band.position.z = -0.05;
    minaret.add(band);
  }
  const top = kit.extrude(arch(1.0, 1.1, 0, 6.2), 0.5, "#c87050");
  minaret.add(top);
  const moonM = kit.extrude(ring(0.14, 0.2), 0.04, "#d7ab00");
  moonM.position.set(0, 7.55, 0.25);
  minaret.add(moonM);
  minaret.position.set(-2.4, 0, -4.8);
  g.add(popup(minaret, 3));
  const wireMat = kit.face("#2a160c");
  const poles: [number, number][] = [[-4.2, 6.5], [4.6, 7.5], [-6.5, -1.5]];
  for (const [x, z] of poles) {
    const pole = kit.extrude(roundRect(0.14, 7.2, 0.01), 0.14, "#5a2c08");
    pole.position.set(x, 0, z);
    g.add(animate(pole, { kind: "sway", amp: 0.25 }));
  }
  const sag = (a: THREE.Vector3, b: THREE.Vector3, drop: number) => {
    const curve = new THREE.QuadraticBezierCurve3(a, a.clone().lerp(b, 0.5).add(new THREE.Vector3(0, -drop, 0)), b);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.025, 4), wireMat));
  };
  for (const dy of [0, 0.35]) {
    sag(new THREE.Vector3(-4.2, 6.9 - dy, 6.5), new THREE.Vector3(4.6, 6.9 - dy, 7.5), 1.0);
    sag(new THREE.Vector3(-4.2, 6.9 - dy, 6.5), new THREE.Vector3(-6.5, 6.9 - dy, -1.5), 0.8);
  }
  const fly = kite(kit, 0.45, "#f8cf67", "#c87050", "#c87050");
  fly.position.set(0.6, 4.6, -2.4);
  fly.rotation.z = 0.35;
  fly.name = "kite";
  g.add(animate(fly, { kind: "pendulum", amp: 9, period: 2.1 }, { kind: "bob", amp: 0.12, period: 2.9 }));
  const string = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 4.2, 4), kit.face("#ffffff"));
  string.position.set(0.3, 2.6, -1.0); string.rotation.set(0.5, 0, 0.12);
  g.add(string);
  return g;
}

function buildSurau(kit: PaperKit) {
  // interior: white walls, sage dado, blue door, dark wood beams, peach prayer mat
  const g = new THREE.Group();
  g.add(planks(kit, 9, 10, 11, ["#f5f4ee", "#ebe8dd"], -2));
  // T012: the back-wall arch is a real door to the floor (ref interior: hero walks toward a blue arched door)
  const back = wall(kit, 7, 3.6, "#f7f8f3", [archHole(1.2, 2.05, -1.3, 0.001) as THREE.Path]);
  back.position.set(0, 0, -2);
  g.add(back);
  for (const [x0, x1] of [[-3.5, -2.05], [-0.55, 3.5]]) {
    const dado = wall(kit, x1 - x0, 0.9, "#95c5b1", [], 0.04);
    dado.position.set((x0 + x1) / 2, 0, -1.94);
    g.add(dado);
  }
  const doorG = new THREE.Group();
  doorG.add(kit.extrude(arch(1.2, 2.05, 0, 0), 0.05, "#a8beed"));
  const win = kit.extrude(ring(0.17, 0.24), 0.03, "#2f5492");
  win.position.set(0, 1.45, 0.05);
  doorG.add(win);
  const knob = kit.extrude(circle(0.05), 0.04, "#d7ab00");
  knob.position.set(0.38, 0.95, 0.05);
  doorG.add(knob);
  doorG.position.set(-1.3, 0, -2.02);
  doorG.name = "door";
  g.add(popup(doorG, 1));
  // living paper (surau): a paper garland over the door flaps, potted palms either side sway
  for (let i = 0; i < 9; i++) {
    const pen = kit.extrude(polygon([[-0.09, 0], [0.09, 0], [0, -0.22]]), 0.01, i % 2 ? "#ffbe89" : "#95c5b1");
    pen.position.set(-2.3 + i * 0.25, 2.55 - Math.sin((i / 8) * Math.PI) * 0.18, -1.88);
    g.add(animate(pen, { kind: "flutter", amp: 4, phase: i * 0.1 }));
  }
  for (const x of [-2.35, -0.25]) {
    const pot = kit.extrude(roundRect(0.34, 0.36, 0.05), 0.3, "#ca5f39");
    pot.position.set(x, 0, -1.6);
    g.add(pot);
    const palm = paperTree(kit, 1.2, "#759c7d", "#5a2c08", 31 + Math.round(x * 10));
    palm.position.set(x, 0.3, -1.55);
    g.add(animate(palm, { kind: "sway", amp: 1.3, phase: x * 0.1 }));
  }
  const rug = ground(kit, roundRect(1.7, 3.2, 0.12, 0, -1.6), 0.02, "#ffbe89", 0.05);
  rug.position.set(-1.3, 0.05, 1.6);
  g.add(rug);
  const rugIn = ground(kit, roundRect(1.35, 2.85, 0.1, 0, -1.425), 0.02, "#fbf3e3", 0.06);
  rugIn.position.set(-1.3, 0.06, 1.6);
  g.add(rugIn);
  const side = wall(kit, 5, 3.6, "#f7f8f3", [archHole(1.0, 2.0, 0.4, 0.001) as THREE.Path]);
  side.rotation.y = Math.PI / 2; side.position.set(-3.3, 0, 0.5);
  g.add(side);
  const door = kit.extrude(arch(0.98, 1.98, 0.49, 0), 0.06, "#536faa");
  door.rotation.y = Math.PI / 2 - 0.7; door.position.set(-3.22, 0, 0.6);
  g.add(door);
  const frame = arch(1.5, 2.3, 0, 0);
  frame.holes.push(archHole(1.2, 2.05, 0, 0.001));
  const fm = kit.extrude(frame, 0.12, "#536faa");
  fm.position.set(-1.3, 0, -1.9);
  g.add(popup(fm, 0));
  for (const x of [-3.2, 3.2]) {
    const beam = kit.extrude(roundRect(0.22, 3.6, 0.01), 0.22, "#3b1000");
    beam.position.set(x, 0, -1.85);
    g.add(beam);
  }
  const lintel = kit.extrude(roundRect(7, 0.22, 0.01, 0, 3.3), 0.22, "#3b1000");
  lintel.position.set(0, 0, -1.8);
  g.add(lintel);
  const mat = ground(kit, roundRect(1.1, 1.8, 0.04, 0, -0.9), 0.02, "#ffbe89", 0.05);
  mat.position.set(1.2, 0.05, 0.2);
  g.add(mat);
  const mat2 = ground(kit, roundRect(1.1, 1.8, 0.04, 0, -0.9), 0.02, "#ffbe89", 0.05);
  mat2.position.set(2.5, 0.05, 0.2);
  g.add(mat2);
  // hanging lamp on a pivot at the ceiling: swings, its glow flickers
  const lampG = new THREE.Group();
  lampG.position.set(1.4, 3.7, -0.6);
  const lamp = kit.extrude(circle(0.18), 0.12, "#fff6d8", { emissive: "#ffd9a0", emissiveIntensity: 0.6 });
  lamp.position.set(0, -0.9, 0);
  lampG.add(lamp);
  const lampCord = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.8, 4), kit.face("#3b1000"));
  lampCord.position.set(0, -0.4, 0);
  lampG.add(lampCord);
  g.add(animate(lampG, { kind: "pendulum", amp: 5, period: 2.6 }));
  // a curtain flap in the doorway on the side wall
  for (let i = 0; i < 3; i++) {
    const c = kit.extrude(roundRect(0.3, 1.6, 0.02, 0, -1.6), 0.02, i % 2 ? "#95c5b1" : "#f7f8f3");
    c.position.set(-3.2, 2.1, 0.0 + i * 0.32);
    c.rotation.y = Math.PI / 2;
    g.add(animate(c, { kind: "flutter", amp: 3, axis: "z", phase: i * 0.25 }));
  }
  return g;
}

function buildPasarMalam(kit: PaperKit, LG: PaperLook["light"]) {
  // night: the stage IS blue (painted backdrop + teal hills), lit by warm bulbs; never a darkened day set
  const g = new THREE.Group();
  g.add(planks(kit, 12, 11, 15, ["#492100", "#5a2c08"], -2.2));
  const sky = wall(kit, 10, 6, "#1f5ae0");
  sky.position.set(0, 0, -2.6);
  g.add(sky);
  const deep = wall(kit, 10, 2.2, "#002a90", [], 0.04);
  deep.position.set(0, 3.9, -2.52);
  g.add(deep);
  [[-3, -2.3, 6, 1.9, "#0080b0"], [2.8, -2.25, 7, 1.5, "#0080b0"], [0, -2.15, 9, 0.8, "#00597c"]].forEach(([x, z, w, h, c], i) => {
    const hill = kit.extrude(puffs(w as number, h as number, 3, 30 + i), 0.05, c as string);
    hill.position.set(x as number, 0, z as number);
    g.add(popup(animate(hill, { kind: "slide", amp: 0.1, period: 7, phase: i * 0.3 }), i));
  });
  const moon = kit.extrude(circle(0.5), 0.04, "#f3e2a4");
  moon.position.set(2.2, 3.6, -2.45);
  g.add(animate(moon, { kind: "bob", amp: 0.08, period: 5 }));
  [[-2.4, 3.4, -1.6, 0.2], [-0.8, 3.9, -1.9, 0.16], [0.9, 3.3, -1.5, 0.22], [3.2, 4.1, -1.8, 0.17], [-3.6, 4.2, -2.0, 0.15]].forEach(([x, y, z, r], i) => {
    const s = hangingStar(kit, r, 1.2, "#f3e2a4");
    s.position.set(x, y, z); s.rotation.y = i * 0.3;
    g.add(animate(s, { kind: "spin", phase: i * 0.21, period: 6 + i }, { kind: "pendulum", amp: 3, period: 2.4 + i * 0.3, axis: "x" }));
  });
  // stall: lavender roof flaps, wood posts, a string of warm bulbs (practical lights)
  const stall = new THREE.Group();
  for (const x of [-1.3, 1.3]) {
    const post = kit.extrude(roundRect(0.1, 2.3, 0.01), 0.1, "#5a2c08");
    post.position.set(x, 0, 0);
    stall.add(post);
  }
  for (let i = 0; i < 6; i++) {
    const f = kit.extrude(polygon([[0, 0], [0.46, 0], [0.46, -0.4], [0.23, -0.52], [0, -0.4]]), 0.03, i % 2 ? "#acaecd" : "#7282ad");
    f.position.set(-1.4 + i * 0.47, 2.3, 0.05);
    stall.add(animate(f, { kind: "flutter", amp: 3, phase: i * 0.13 }));
  }
  const table = kit.extrude(roundRect(2.6, 0.85, 0.02), 0.6, "#acaecd");
  table.position.set(0, 0, 0);
  stall.add(table);
  for (let i = 0; i < 5; i++) {
    const item = kit.extrude(circle(0.12), 0.1, ["#ed5900", "#f3e2a4", "#0077a4"][i % 3]);
    item.position.set(-1 + i * 0.5, 0.97, 0.1);
    stall.add(item);
  }
  stall.position.set(1.6, 0, -1.0);
  g.add(popup(stall, 3));
  const practicals: THREE.PointLight[] = [];
  const bulbs: THREE.Mesh[] = [];
  for (let i = 0; i < 5; i++) {
    const b = kit.extrude(circle(0.08), 0.08, "#ffe9b0", { emissive: LG.night.practical_color, emissiveIntensity: 2.5 });
    b.position.set(-1.0 + i * 0.65, 2.75 - Math.sin((i / 4) * Math.PI) * 0.25, -0.9);
    g.add(animate(b, { kind: "flicker", mat: (b.material as THREE.Material[])[0] as THREE.MeshStandardMaterial, phase: i })); bulbs.push(b);
  }
  for (const x of [0.6, 2.6]) {
    const pl = new THREE.PointLight(LG.night.practical_color, LG.night.practical_intensity, 5, 1.6);
    pl.position.set(x, 2.4, -0.4);
    g.add(animate(pl, { kind: "flicker", light: pl, phase: x })); practicals.push(pl);
  }
  // T012: a paper lantern hanging in FRONT of the hero lights her face ([PAPER_FACE_DARK]: T011 face L 26 vs day 65-74)
  const lantern = new THREE.Group();
  lantern.add(kit.extrude(ellipse(0.13, 0.17), 0.12, "#ffd27a", { emissive: LG.night.practical_color, emissiveIntensity: 1.6 }));
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 2.0, 4), kit.face("#2a160c"));
  cord.position.y = 1.15;
  lantern.add(cord);
  lantern.position.set(0.55, 2.1, 1.5);
  const lanternPivot = new THREE.Group();
  lanternPivot.position.set(0.55, 3.15, 1.5);
  lantern.position.set(0, -1.05, 0);
  lanternPivot.add(lantern);
  g.add(animate(lanternPivot, { kind: "pendulum", amp: 4, period: 2.2 }, { kind: "pendulum", amp: 2, period: 3.1, axis: "x" }));
  const lp = new THREE.PointLight(LG.night.practical_color, LG.night.practical_intensity, 5, 1.6);
  lp.position.set(0.55, 2.0, 1.65);
  g.add(animate(lp, { kind: "flicker", light: lp, phase: 7 })); practicals.push(lp);
  return { group: g, practicals };
}

function buildGerbang(kit: PaperKit, LG: PaperLook["light"]) {
  // sunset gate: orange and mustard striped backdrop, cream sun rays, plank floor, a glowing arch she walks into
  const g = new THREE.Group();
  g.add(planks(kit, 12, 13, 15, ["#8b4e00", "#9c5a0a"], -2.6));
  for (let i = 0; i < 12; i++) {
    const s = kit.extrude(roundRect(0.72, 5.2, 0.01), 0.04, i % 2 ? "#d7ab00" : "#ff9a00");
    s.position.set(-4.3 + i * 0.72 + 0.36, 0, -2.6);
    g.add(popup(s, Math.abs(i - 5.5) * 0.8));
  }
  for (let i = 0; i < 9; i++) {
    const a = -1.2 + (i / 8) * 2.4;
    const ray = kit.extrude(polygon([[-0.16, 0], [0.16, 0], [0, 2.6]]), 0.03, i % 2 ? "#fffcee" : "#ed5900");
    ray.position.set(0, 1.1, -2.4);
    ray.rotation.z = a;
    g.add(animate(ray, { kind: "pendulum", amp: 3, period: 4, phase: i * 0.09 }));
  }
  const portal = new THREE.Group();
  const frame = arch(1.6, 2.5, 0, 0);
  frame.holes.push(archHole(1.15, 2.2, 0, 0.001));
  portal.add(kit.extrude(frame, 0.24, "#ed5900"));
  const glowMat = kit.face("#fff1cf", { emissive: LG.glow.color, emissiveIntensity: 0.2 });
  const glow = new THREE.Mesh(new THREE.ShapeGeometry(arch(1.15, 2.2, 0, 0), 24), glowMat.clone());
  glow.position.z = -0.08;
  portal.add(glow);
  const light = new THREE.PointLight(LG.glow.color, 0, 7, 1.5);
  light.position.set(0, 1.1, 0.7);
  portal.add(light);
  portal.position.set(0, 0, -2.0);
  portal.name = "gate";
  g.add(popup(portal, 2));
  for (const x of [-2.6, 2.6]) {
    const p = kit.extrude(roundRect(0.5, 2.0, 0.2), 0.3, "#d7ab00");
    p.position.set(x, 0, -1.6);
    g.add(popup(p, 3));
  }
  return {
    group: g,
    setGlow: (v: number) => { (glow.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.2 + v * LG.glow.intensity; light.intensity = v * LG.glow.light; },
  };
}

function buildBukit(kit: PaperKit) {
  // hill: sage hill, navy arch over the path, pale wall behind, ochre grass, rust path; the kite is found here
  const g = new THREE.Group();
  g.add(ground(kit, roundRect(14, 12, 0.1, 0, -6), 0.06, "#fbf3e3", 0));
  const back = wall(kit, 14, 7, "#fbf3e3");
  back.position.set(0, 0, -4);
  g.add(back);
  const hill = kit.extrude(puffs(9, 3.4, 2, 77), 0.1, "#91cdb7");
  hill.position.set(0, 0, -3.2);
  g.add(popup(animate(hill, { kind: "slide", amp: 0.08, period: 7 }), 0));
  const hill2 = kit.extrude(puffs(6, 1.8, 3, 78), 0.08, "#759c7d");
  hill2.position.set(-2.5, 0, -2.4);
  g.add(popup(animate(hill2, { kind: "slide", amp: 0.12, period: 5.5, phase: 0.4 }), 1));
  const archS = arch(3.6, 3.0, 0, 0);
  archS.holes.push(archHole(2.6, 2.5, 0, 0.001));
  const ar = kit.extrude(archS, 0.3, "#184687");
  ar.position.set(0, 0, -1.6);
  g.add(popup(ar, 2));
  const path = ground(kit, roundRect(1.4, 6, 0.4, 0, -3.5), 0.03, "#ca5f39", 0.04);
  g.add(path);
  for (let i = 0; i < 10; i++) {
    const t = kit.extrude(polygon([[-0.12, 0], [0.12, 0], [0.02, 0.4]]), 0.03, "#d2ac55");
    t.position.set(-3 + i * 0.7 + (i % 2) * 0.2, 0, 0.6 - (i % 3) * 0.5);
    g.add(popup(animate(t, { kind: "sway", amp: 3, phase: i * 0.07 }), 4 + (i % 3)));
  }
  const tree = paperTree(kit, 2.4, "#759c7d", "#5a2c08", 12);
  tree.position.set(3.4, 0, -2.0);
  g.add(popup(animate(tree, { kind: "sway", amp: 0.9 }), 3));
  const card = labelCard(kit, "LAYANGAN", "pulang", 1.0, 0.27);
  card.name = "card";
  card.position.set(0.05, 2.15, 0.9);
  g.add(card);
  return { group: g, card };
}

// ------------------------------------------------------------------ palettes
/** "alt" = the colours one would pick by intuition (blue day sky, purple night, pink sunset, grass green ...), same
 * geometry. Rendered next to the model palette in T011 to test the albedo model on colours it did not choose. */
export const FIXTURE_B_ALT: Record<string, string> = {
  "#edbd97": "#d9cfa8", "#9e8068": "#b9a27a", "#43503e": "#5f8a5a", "#ba5b0e": "#c94f3a",
  "#ffffff": "#cfe3f0", "#cccabb": "#d8d2c0", "#a8beed": "#9fc7a0", "#2f5492": "#7a5232", "#c87050": "#bc5e2c",
  "#f7f8f3": "#efe3c6", "#f5f4ee": "#e6d6b6", "#ebe8dd": "#dcc9a5", "#95c5b1": "#8fb3a2", "#536faa": "#2d4987", "#ffbe89": "#c94f3a",
  "#1f5ae0": "#3a2d6e", "#002a90": "#241a4a", "#0080b0": "#2e6b4f", "#00597c": "#24513c", "#492100": "#6b4a2e", "#5a2c08": "#6b4a2e",
  "#ff9a00": "#e8607a", "#d7ab00": "#f2c14e", "#fffcee": "#fff1cf", "#ed5900": "#b8325a", "#8b4e00": "#7a5232", "#9c5a0a": "#86603e",
  "#91cdb7": "#8fc06a", "#759c7d": "#5f8a5a", "#184687": "#2d4987", "#fbf3e3": "#e9f1f5", "#ca5f39": "#c2a36b", "#d2ac55": "#7aa06a",
};
/** "t012" = the model palette recoloured by .agents/skills/style-lab/scripts/palette_opt.py: albedo model fitted on the
 * REAL T011 renders of fixture B (LOO 0.44, cross-palette check on B_alt 0.58), day probes 01/02/03/06/07, colour
 * change bounded to dE 14, puppet colours kept. Predicted day distance sum 26.65 -> 17.99 (36x64). */
export const FIXTURE_B_T012: Record<string, string> = {
  "#edbd97": "#caa18a",
  "#9e8068": "#7a6255",
  "#91cdb7": "#90ccba",
  "#f7f8f3": "#e5fffd",
  "#cccabb": "#b6aaa9",
  "#a8beed": "#919bc6",
  "#fbf3e3": "#ede4e4",
  "#e8e2cf": "#ccd2c8",
  "#ca5f39": "#a94b34",
  "#ebe8dd": "#fffaf1",
  "#759c7d": "#617e6d",
  "#a8896f": "#897861",
  "#184687": "#003481",
  "#f5f4ee": "#fffaf6",
  "#536faa": "#395398",
  "#95c5b1": "#61a795",
  "#efe3c6": "#dfd39d",
  "#ba5b0e": "#983a00",
  "#2f5492": "#063a80",
  "#ffbe89": "#eb9d63",
};
/** kit whose colours pass through a remap table (geometry untouched) */
function remapKit(kit: PaperKit, map: Record<string, string> | null): PaperKit {
  if (!map) return kit;
  const C = (c: string) => map[c.toLowerCase()] ?? c;
  return { ...kit, face: (c, o) => kit.face(C(c), o), extrude: (sh, d, c, o) => kit.extrude(sh, d, C(c), o) };
}

// ------------------------------------------------------------------ world
export function createFixtureBWorld(look: PaperLook, scene: Scene, palette = "model"): World {
  if (palette !== "model" && palette !== "alt" && palette !== "t012") throw new Error(`[PAPER_FIXTURE_PALETTE] "${palette}" (model | alt | t012)`);
  const baseKit = createPaperKit(look);
  const kit = remapKit(baseKit, palette === "alt" ? FIXTURE_B_ALT : palette === "t012" ? FIXTURE_B_T012 : null);
  const root = new THREE.Group();
  const lights = createPaperLights(look);
  root.add(lights.group);
  const LG = look.light;
  const pasar = buildPasarMalam(kit, LG);
  const gerbang = buildGerbang(kit, LG);
  const bukit = buildBukit(kit);
  const places: Record<string, THREE.Group> = {
    warung: buildWarung(kit), atap: buildRooftops(kit), surau: buildSurau(kit),
    pasar_malam: pasar.group, gerbang: gerbang.group, bukit: bukit.group,
  };
  for (const [id, grp] of Object.entries(places)) {
    const c = scene.places[id]?.centre;
    if (!c) throw new Error(`[PAPER_FIXTURE_PLACE] fixture B place "${id}" missing in scene_b.json places`);
    grp.position.set(c[0], c[1], c[2]);
    grp.name = `place:${id}`;
    root.add(grp);
  }
  // cast: the hero is added first, so name lookups ("puppet", "puppet:head") find her
  const girl = createPaperPuppet(kit, {
    skin: "#e2a87e", hair: "#2a160c", top: "#c0522a", bottom: "#4d1f10", legs: "#1d2350", shoes: "#2a160c", cheek: "#e5806e",
    hat: { kind: "none", color: "#2a160c" }, scarf: "#e2b13c", hairStyle: "bob", hairClip: "#e5806e", gender: "f", height: 1.2,
  });
  root.add(girl.root);
  const held = kite(kit, 0.2, "#f8cf67", "#c87050", "#c87050");
  held.position.set(0.0, 0.1, 0.06);
  held.name = "kite_held";
  girl.hand.add(held);
  const vendor = createPaperPuppet(kit, {
    skin: "#c98d63", hair: "#1a1310", top: "#acaecd", bottom: "#5a2c08", legs: "#3b2a2a", shoes: "#1a1310", cheek: "#d27a66",
    hat: { kind: "caping", color: "#d2ac55" }, gender: "m", height: 1.4,
  });
  vendor.root.name = "extra";
  vendor.root.traverse((o) => { if (o !== vendor.root && o.name.startsWith("puppet")) o.name = o.name.replace("puppet", "extra"); });
  root.add(vendor.root);
  const actors: Record<string, ReturnType<typeof createPaperPuppet>> = { girl, vendor };

  // ---------------- mood fixture only (a scene that declares moods); fixture B itself is untouched
  const useMood = scene.shots.some((s) => s.mood);
  const seg = scene.segment_frames;
  const moodKeys: MoodKey[] = scene.shots.map((s, i) => ({ frame: i * seg, mood: s.mood ?? "hangat_kampung", snap: !!s.mood_snap }));
  const camImpacts: CamImpact[] = [];
  const bursts: Impact[] = [];
  scene.shots.forEach((s, i) => (s.impacts ?? []).forEach((im) => {
    const f = i * seg + Math.round(im.u * (seg - 1));
    camImpacts.push({ frame: f, hold: alignHold(f, im.hold ?? 3, Math.round(scene.fps / look.motion.fps)), strength: im.strength ?? 1 });
    const at = im.pos ?? lerp3(s.camera.from.look, s.camera.to.look, smooth(im.u)).toArray();
    bursts.push({ t: f / scene.fps, pos: at as V3, kind: im.kind ?? "debris", strength: im.strength ?? 1 });
  }));
  const rig = useMood ? createMoodRig() : null;
  const atmos = useMood ? createAtmosphere(baseKit, look, { seed: 913, impacts: bursts }) : null;
  const gun = useMood ? gunungan(baseKit, 1) : null;
  if (rig) root.add(rig.group);
  if (atmos) root.add(atmos.group);
  if (gun) { gun.visible = false; root.add(gun); }
  if (scene.nusantara) {
    // Cirebon mega-mendung clouds in every sky, sliding on rails; batik umbul-umbul banners at the back corners
    const BATIK: [BatikPattern, { bg: string; fg: string; accent: string }][] = [
      ["parang", { bg: "#5a2a16", fg: "#d9a441", accent: "#f3e3c0" }], ["kawung", { bg: "#2b2f4a", fg: "#c9a35a", accent: "#efe2c4" }],
      ["truntum", { bg: "#1f2a44", fg: "#e9dcc0", accent: "#d9a441" }], ["mega_mendung", { bg: "#e9e2d0", fg: "#2f568f", accent: "#7aa2cf" }],
    ];
    Object.entries(places).forEach(([id, grp], pi) => {
      if (id === "surau") return; // interior: no sky
      for (let k = 0; k < 3; k++) {
        const c = megaMendungCloud(baseKit, 2.4 - k * 0.4, 31 + pi * 7 + k);
        c.position.set(-4 + k * 4, 5.2 + (k % 2) * 1.1, -10 - k);
        grp.add(animate(c, { kind: "slide", amp: 0.5 + 0.2 * k, period: 11 + k * 3, phase: k * 0.3 }));
      }
      for (const side of [-1, 1]) {
        const [pat, col] = BATIK[(pi + (side > 0 ? 1 : 0)) % BATIK.length];
        const pole = baseKit.extrude(roundRect(0.05, 3.2, 0.02, 0, 0), 0.05, "#5a3a22");
        pole.position.set(side * 3.6, 0, -3.2);
        const flag = batikCloth(baseKit, 0.45, 1.7, pat, col, 0.4);
        const hinge = new THREE.Group();
        hinge.position.set(side * 3.6 + 0.03, 1.4, -3.2);
        flag.position.set(0.24, 0, 0);
        hinge.add(flag);
        hinge.name = "umbul";
        grp.add(pole, animate(hinge, { kind: "flutter", axis: "y", amp: 4, phase: pi * 0.17 + (side > 0 ? 0.5 : 0) }));
      }
    });
  }

  const update = (rawFrame: number, cam: THREE.PerspectiveCamera) => {
    // hit-stop: an impact freezes the world (and the camera) for a few frames, then the shake carries the hit
    const frame = useMood ? hitStopFrame(rawFrame, camImpacts) : rawFrame;
    const mood = useMood ? moodAtFrame(moodKeys, frame, scene.fps) : null;
    // set motion must change only on the stop-motion steps: its amplitudes come from the mood AT the step
    // (a blend evaluated every frame moved the set between steps -> [PAPER_MOTION_CADENCE]); light/grade blend per frame
    const stepFrame = Math.round(stepped(frame / scene.fps, look.motion.fps) * scene.fps);
    const mlook = mood ? moodLook(look, moodAtFrame(moodKeys, stepFrame, scene.fps)) : look;
    const i = Math.min(scene.shots.length - 1, Math.floor(frame / scene.segment_frames));
    const shot = scene.shots[i];
    const u = (frame - i * scene.segment_frames) / (scene.segment_frames - 1);
    const t = frame / scene.fps;
    const su = smooth(Math.min(1, u * mlook.camera.speed_scale));
    cam.position.copy(lerp3(shot.camera.from.pos, shot.camera.to.pos, su));
    const lookAt = lerp3(shot.camera.from.look, shot.camera.to.look, su);
    cam.fov = look.camera.fov; cam.near = 0.05; cam.far = 120;
    cam.lookAt(lookAt);
    if (mood) {
      const sh = paperShake(rawFrame, scene.fps, look.motion.fps, camImpacts, mood.camera.shake, cam);
      cam.position.add(sh);
      lookAt.add(sh);
      cam.lookAt(lookAt);
    }
    cam.updateProjectionMatrix();
    for (const [id, grp] of Object.entries(places)) grp.visible = id === shot.place;
    const night = shot.time === "night";
    lights.set(new THREE.Vector3(...(scene.places[shot.place].centre as V3)), night);
    pasar.practicals.forEach((p) => (p.intensity = night ? LG.night.practical_intensity * (mood ? mood.practical_mul : 1) : 0));
    if (mood && rig) applyMoodLight(lights, rig, look, mood, night, new THREE.Vector3(...(scene.places[shot.place].centre as V3)), new THREE.Vector3(...shot.camera.from.pos), new THREE.Vector3(...shot.camera.from.look));
    const kiteState = shot.props.find((p) => p.id === "kite")?.state ?? "held";
    held.visible = kiteState === "held";
    let flash = 0;
    if (shot.flash) flash = shot.flash.max * smooth(Math.min(1, Math.max(0, (u - shot.flash.from_u) / (shot.flash.to_u - shot.flash.from_u))));
    gerbang.setGlow(shot.door_glow ? Math.max(0.35, flash / Math.max(shot.flash?.max ?? 1, 1e-3)) : 0);
    bukit.card.visible = !!shot.card;
    if (shot.card) bukit.card.rotation.set(0.05, -0.7 * (1 - smooth(Math.min(1, u * 1.6))) + 0.12, -0.044);
    for (const a of Object.values(actors)) a.root.visible = false;
    for (const c of shot.cast) {
      const a = actors[c.who];
      if (!a) throw new Error(`[PAPER_FIXTURE_CAST] fixture B has no puppet "${c.who}"`);
      a.root.visible = true;
      // living paper: puppets move on the stop-motion steps too (the camera stays smooth)
      const us = Math.min(1, (stepped(t, look.motion.fps) * scene.fps - i * scene.segment_frames) / (scene.segment_frames - 1));
      const step = c.mode === "walk" ? Math.max(0, us) * 0.6 : 0;
      a.root.position.set(c.pos[0] + Math.sin(c.yaw) * step, c.pos[1] + 0.06, c.pos[2] + Math.cos(c.yaw) * step);
      a.root.rotation.y = c.yaw;
      a.pose({ blinkPeriod: look.motion.blink_period_s, idleDeg: mlook.motion.idle_deg, t: stepped(t, look.motion.fps) + (c.who === "vendor" ? 0.7 : 0), walk: c.mode === "walk" ? 1 : 0, mouth: (c.mouth as "smile" | "o" | "flat") ?? "smile", talking: !!c.talking, armR: c.armR ?? 0, armL: c.armL ?? 0 });
    }
    // pop-up: a place assembles itself when the story arrives there (not on the first shot: the loop must close)
    const arrived = i > 0 && scene.shots[i - 1].place !== shot.place;
    applyPaperMotion(root, t, mlook, places[shot.place], arrived ? (frame - i * scene.segment_frames) / scene.fps : undefined);
    const fwd = new THREE.Vector3();
    cam.getWorldDirection(fwd);
    const focus = Math.max(0.3, lookAt.clone().sub(cam.position).dot(fwd));
    if (!mood || !atmos) return { focus, flash, night };
    // air: particles, haze, lightning, kelir — all from the mood
    const air = atmos.update(t, mood, cam, lookAt);
    let flashColor = "#fff2db";
    if (air.flash > flash) { flash = air.flash; flashColor = air.flashColor; }
    // impact: a warm white pop on the hit frame, gone in 4 frames
    for (const im of camImpacts) {
      const d = rawFrame - im.frame;
      if (d >= 0 && d < (im.hold ?? 3) + 4) flash = Math.max(flash, 0.55 * (im.strength ?? 1) * (1 - Math.max(0, d - (im.hold ?? 3)) / 4));
    }
    // gunungan: the wayang tree of life rises over the frame, the cut happens behind it
    if (gun) {
      gun.visible = false;
      scene.shots.forEach((s, j) => { if (s.transition === "gunungan" && Math.abs(rawFrame - j * seg) <= 10) gununganWipe(gun, cam, rawFrame, j * seg, scene.fps, look.motion.fps); });
    }
    return { focus, flash, night, flashColor, mood: { ...mood.grade } };
  };
  return { root, update, dispose: () => baseKit.dispose() };
}
