// Paper-world 3D look-dev FIXTURE (not an episode). Renders scene.json: one segment per probe shot.
// Look numbers: config/looks.json engine_looks.paper_diorama3d, optionally overridden per render by input props
// `{ look: {...} }` (sweeps: scripts/render-still.mjs SWEEP=<file>). Cloud render only (AGENTS.md).
import React, { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useFrame, useThree } from "@react-three/fiber";
import { BloomEffect, BlendFunction, EffectComposer, EffectPass, RenderPass, ToneMappingEffect, ToneMappingMode } from "postprocessing";
import { LensBlur, GrainEffect } from "../../core/lensblur";
import {
  DeepPartial, PaperExposureEffect, PaperGradeEffect, PaperKit, PaperLook, arch, archHole, circle, createPaperKit, createPaperLights, labelCard,
  paperHouse, paperTree, polygon, puffs, rectHole, resolvePaperLook, ring, roundRect, star, stackSheets,
} from "../../core/paperWorld";
import { createPaperPuppet, paperEnvelope } from "../../core/paperPuppet";
import sceneJson from "./scene.json";
import sceneBJson from "./scene_b.json";
import sceneCJson from "./scene_c.json";
import { animate, applyPaperMotion, stepped } from "../../core/paperMotion";
import { createFixtureBWorld } from "./fixtureB";
import { createBoardWorld, BOARD_KINDS, type BoardKind } from "./boards";
import { createTaleWorld } from "../../core/paperTale";
import { TALES } from "./tales";

type V3 = [number, number, number];
type CastRow = { who: string; pos: number[]; yaw: number; mode: string; mouth?: string; talking?: boolean; armR?: number };
type Shot = {
  id: number; probe: string; place: string; time: string; transition: string; door_glow?: number;
  cast: CastRow[]; props: { id: string; state: string }[];
  camera: { from: { pos: number[]; look: number[] }; to: { pos: number[]; look: number[] } };
  flash?: { from_u: number; to_u: number; max: number }; card?: { plain: string; accent: string };
};
const SCENE = sceneJson as unknown as { fps: number; segment_frames: number; places: Record<string, { centre: number[]; anchors: Record<string, number[]> }>; shots: Shot[] };
export const PAPER_LAB_SEG = SCENE.segment_frames;
export const PAPER_LAB_FRAMES = SCENE.shots.length * SCENE.segment_frames;
/** Fixed probe frames (mid-segment; the loop probe is the last frame). Never change between tuning iterations. */
export const PAPER_LAB_PROBES = SCENE.shots.map((s, i) => ({ probe: s.probe, frame: i === SCENE.shots.length - 1 ? PAPER_LAB_FRAMES - 1 : i * PAPER_LAB_SEG + PAPER_LAB_SEG / 2 }));
/** Fixtures: A = scene.json (tin kampung), B = scene_b.json (a different story and worlds, same probe frames so one
 * sweep job renders both and the probes pair with the same reference frames). */
export const PAPER_LAB_SCENES: Record<string, typeof SCENE> = { A: SCENE, B: sceneBJson as unknown as typeof SCENE, C: sceneCJson as unknown as typeof SCENE };
for (const [id, sc] of Object.entries(PAPER_LAB_SCENES)) {
  const same = sc.segment_frames === SCENE.segment_frames && sc.shots.length === SCENE.shots.length && sc.shots.every((s, i) => s.probe === SCENE.shots[i].probe);
  if (!same) throw new Error(`[PAPER_FIXTURE_PROBES] fixture ${id}: shots/probes/segment_frames must equal fixture A (probe frames are shared)`);
}

const smooth = (u: number) => u * u * (3 - 2 * u);
const lerp3 = (a: number[], b: number[], u: number) => new THREE.Vector3(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u);

// ------------------------------------------------------------------ world
export type World = {
  root: THREE.Group;
  /** mood: grade numbers of the current mood (src/core/paperMood.ts); flashColor: lightning is cold, impacts warm */
  update: (frame: number, cam: THREE.PerspectiveCamera) => { focus: number; dofScale?: number; flash: number; night: boolean; flashColor?: string; mood?: { exposure_mul: number; sat_mul: number; tint: number[]; contrast: number; vignette: number; lift_mul?: number } };
  dispose: () => void;
};

function buildTinKampung(kit: PaperKit) {
  const LG = kit.look.light;
  const g = new THREE.Group();
  const night: THREE.Object3D[] = [], day: THREE.Object3D[] = [];
  // the table the tin stands on
  const table = new THREE.Group();
  // T012: the table and a paper room wall run past every camera ([PAPER_VOID_VISIBLE]: T011 saw black above the tin
  // rim and past the table edge)
  for (let i = 0; i < 34; i++) {
    const p = kit.extrude(roundRect(60, 1.2, 0.02, 0, 0), 0.08, i % 2 ? "#b98257" : "#c28b5f");
    p.rotation.x = -Math.PI / 2;
    p.position.set(0, -0.06, 22 - i * 1.21);
    table.add(p);
  }
  // room colour chosen by the albedo model over 8 candidates (cream predicted worst: 06_card 5.3 -> 7.3; deep navy 6.2)
  const room = new THREE.Mesh(new THREE.CylinderGeometry(24, 24, 30, 96, 1, true), kit.face("#1d2350", { side: THREE.BackSide }));
  room.position.y = 14;
  table.add(room);
  g.add(table);
  // tin: outer painted wall, cream inner wall, gold rims, floor
  const R = 6.5, Ht = 3.2;
  const outer = new THREE.Mesh(new THREE.CylinderGeometry(R, R, Ht, 96, 1, true), kit.face("#2d4987"));
  outer.position.y = Ht / 2; outer.castShadow = outer.receiveShadow = true;
  const inner = new THREE.Mesh(new THREE.CylinderGeometry(R - 0.04, R - 0.04, Ht, 96, 1, true), kit.face("#e6d8bb", { side: THREE.BackSide }));
  inner.position.y = Ht / 2; inner.receiveShadow = true;
  g.add(outer, inner);
  for (const y of [Ht, 0.25]) {
    const rim = kit.extrude(ring(R - 0.06, R + 0.1), 0.12, "#d9a441");
    rim.rotation.x = -Math.PI / 2; rim.position.y = y;
    g.add(rim);
  }
  for (let i = 0; i < 6; i++) {          // paper ornaments printed round the tin
    const a = (i / 6) * Math.PI * 2 + 0.3;
    const s = kit.extrude(star(5, 0.32, 0.14), 0.03, "#e9c46a");
    s.position.set(Math.sin(a) * (R + 0.03), 1.7, Math.cos(a) * (R + 0.03));
    s.rotation.y = a;
    g.add(s);
  }
  const floor = kit.extrude(circle(R - 0.05), 0.1, "#a9b08f");
  floor.rotation.x = -Math.PI / 2; floor.position.y = 0.05;
  g.add(floor);
  const path = kit.extrude(roundRect(1.4, 9, 0.5, 0, -4.8), 0.04, "#efe3c6", { edgeColor: "#d9c9a6" });
  path.rotation.x = -Math.PI / 2; path.position.y = 0.12;
  g.add(path);
  // lid leaning behind the tin
  const lid = new THREE.Group();
  const lidTop = kit.extrude(circle(R + 0.15), 0.12, "#2d4987");
  const lidRim = kit.extrude(ring(R - 0.2, R + 0.18), 0.16, "#d9a441");
  lidRim.position.z = 0.1;
  lid.add(lidTop, lidRim);
  lid.position.set(-5.5, 5.2, -8.6); lid.rotation.set(-0.35, 0.35, 0);
  g.add(lid);
  // painted backdrop inside the back of the tin: day sky with clouds, night sky with hanging stars
  const backdropGeo = new THREE.CylinderGeometry(R - 0.12, R - 0.12, Ht - 0.3, 64, 1, true, Math.PI * 0.6, Math.PI * 0.8);
  const daySky = new THREE.Mesh(backdropGeo, kit.face("#a8c3d4", { side: THREE.BackSide }));
  const nightSky = new THREE.Mesh(backdropGeo, kit.face("#22356b", { side: THREE.BackSide }));
  for (const m of [daySky, nightSky]) { m.position.y = (Ht - 0.3) / 2 + 0.2; m.receiveShadow = true; }
  day.push(daySky); night.push(nightSky);
  g.add(daySky, nightSky);
  [[-2.4, 2.4, -5.4], [1.8, 2.7, -5.6], [3.6, 2.2, -4.6]].forEach(([x, y, z], i) => {
    const c = kit.extrude(puffs(1.5, 0.6, 4, 40 + i), 0.04, "#f4efe4");
    c.position.set(x, y, z); c.rotation.y = -Math.atan2(x, -z) * 0.6;
    day.push(c); g.add(animate(c, { kind: "slide", amp: 0.35, period: 9 + i * 2, phase: i * 0.3 }));
  });
  [[-1.6, 2.6, -3.8, 0.22], [0.9, 2.85, -4.2, 0.18], [2.4, 2.4, -3.4, 0.2], [-3.0, 2.2, -3.0, 0.16], [0.0, 2.3, -2.6, 0.14]].forEach(([x, y, z, r], i) => {
    const hang = new THREE.Group();
    const s = kit.extrude(star(5, r, r * 0.45), 0.03, "#e9c46a");
    const thread = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, Ht - y + 0.2, 4), kit.face("#efe3c6"));
    thread.position.y = (Ht - y + 0.2) / 2;
    hang.add(s, thread); hang.position.set(x, y, z); hang.rotation.y = i * 0.4;
    night.push(hang); g.add(animate(hang, { kind: "spin", period: 6 + i, phase: i * 0.2 }));
  });
  const moon = kit.extrude(polygonMoon(0.55), 0.04, "#f1d98a");
  moon.position.set(-0.6, 2.4, -5.2);
  night.push(moon); g.add(animate(moon, { kind: "bob", amp: 0.06, period: 5 }));
  // night spot: projects the hanging stars' shadows onto the backdrop
  const spot = new THREE.SpotLight("#ffe0a8", 0, 20, 0.6, 0.6, 1.2);
  spot.position.set(0, 2.6, 2.5); spot.target.position.set(0, 2.0, -6);
  spot.castShadow = true; spot.shadow.mapSize.set(1024, 1024); spot.shadow.radius = 4; spot.shadow.bias = -0.0005;
  g.add(spot, spot.target);
  // houses facing the path
  const houses: [number, number, number, number, string, string][] = [
    [-2.6, -2.2, Math.PI / 2, 2.4, "#d98c5f", "#8f3b2a"],
    [2.7, -1.6, -Math.PI / 2, 2.2, "#8d977f", "#2d4987"],
    [-2.7, 0.6, Math.PI / 2, 2.0, "#e8d9b0", "#3e5d57"],
    [2.8, 1.4, -Math.PI / 2, 2.6, "#c9a6c2", "#bc5e2c"],
  ];
  houses.forEach(([x, z, ry, h, wall, roof], i) => {
    const hs = paperHouse(kit, { w: 1.9, h, d: 1.5, wall, roof, trim: "#f3ead6", door: i % 2 ? "#2d4987" : "#bc5e2c", windows: i % 2 ? 1 : 2, seed: i });
    hs.position.set(x, 0.1, z); hs.rotation.y = ry;
    g.add(hs);
  });
  const tree = paperTree(kit, 2.2, "#5f8a5a", "#7a5232", 7);
  tree.position.set(-1.7, 0.1, 3.0);
  const tree2 = paperTree(kit, 1.7, "#7aa06a", "#7a5232", 9);
  tree2.position.set(3.4, 0.1, -3.4);
  g.add(animate(tree, { kind: "sway", amp: 0.9 }), animate(tree2, { kind: "sway", amp: 1.1, phase: 0.3 }));
  // bunting over the path: pennants on strings, flapping in the wind (seen in every street shot)
  const cols = ["#bc5e2c", "#e9c46a", "#2d4987", "#f3ead6"];
  for (const [z, y] of [[0.4, 2.2], [-3.7, 2.4]]) { // placements tried against the gates: z -1.8 hid the card + shaded the face, z 2.2 / 3.4 cut the card's sightline
    const str = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 2.6, 4), kit.face("#efe3c6"));
    str.rotation.z = Math.PI / 2; str.position.set(0, y + 0.01, z);
    g.add(str);
    for (let i = 0; i < 9; i++) {
      const pen = kit.extrude(polygon([[-0.1, 0], [0.1, 0], [0, -0.26]]), 0.01, cols[(i + Math.round(z)) % 4]);
      pen.position.set(-1.2 + i * 0.3, y, z);
      g.add(animate(pen, { kind: "flutter", amp: 5, phase: i * 0.09 + z * 0.05 }));
    }
  }
  // fence
  for (let i = 0; i < 7; i++) {
    const p = kit.extrude(polygon([[-0.07, 0], [0.07, 0], [0.07, 0.5], [0, 0.6], [-0.07, 0.5]]), 0.03, "#f3ead6");
    p.position.set(-1.1, 0.1, 2.0 - i * 0.28); p.rotation.y = Math.PI / 2;
    g.add(animate(p, { kind: "sway", amp: 0.6, axis: "x", phase: i * 0.1 }));
  }
  // mailbox with a door that changes state
  const mb = new THREE.Group();
  mb.add(kit.extrude(roundRect(0.08, 0.9, 0.01), 0.08, "#7a5232"));
  const box = kit.extrude(arch(0.42, 0.42, 0, 0), 0.34, "#bc5e2c");
  box.position.y = 0.88;
  mb.add(box);
  const mbDoor = new THREE.Group();
  mbDoor.position.set(-0.21, 0.88, 0.175);
  const doorPiece = kit.extrude(arch(0.4, 0.4, 0.2, 0), 0.02, "#d9a441");
  mbDoor.add(doorPiece);
  mb.add(mbDoor);
  mb.position.set(1.15, 0.1, 1.0); mb.rotation.y = -0.5;
  mb.name = "mailbox";
  g.add(mb);
  // lamp posts with practical lights (night)
  const practicals: THREE.PointLight[] = [];
  const bulbs: THREE.Mesh[] = [];
  for (const [x, z] of [[1.25, 0.5], [-1.25, -2.2]]) {
    const lp = new THREE.Group();
    lp.add(kit.extrude(roundRect(0.07, 1.7, 0.01), 0.07, "#3b2f2a"));
    const bulb = kit.extrude(circle(0.13, 0, 0), 0.1, "#ffe7b0", { emissive: LG.night.practical_color, emissiveIntensity: 0 });
    bulb.position.y = 1.8; lp.add(bulb); bulbs.push(bulb);
    const cap = kit.extrude(polygon([[-0.17, 0], [0.17, 0], [0, 0.14]]), 0.12, "#3b2f2a");
    cap.position.y = 1.9; lp.add(cap);
    const pl = new THREE.PointLight(LG.night.practical_color, 0, 5, 1.6);
    pl.position.y = 1.75; lp.add(animate(pl, { kind: "flicker", light: pl, phase: x })); practicals.push(pl);
    lp.position.set(x, 0.1, z);
    g.add(lp);
  }
  // portal: blue arch door at the end of the path, glowing inside
  const portal = new THREE.Group();
  const frame = arch(1.5, 2.3, 0, 0);
  frame.holes.push(archHole(1.05, 2.0, 0, 0.001));
  portal.add(kit.extrude(frame, 0.22, "#2d4987"));
  const glowMat = kit.face("#fff1cf", { emissive: LG.glow.color, emissiveIntensity: 0.2 });
  const glow = new THREE.Mesh(new THREE.ShapeGeometry(arch(1.05, 2.0, 0, 0), 24), glowMat.clone());
  glow.position.z = -0.08;
  portal.add(glow);
  const leaf = kit.extrude(arch(1.02, 1.98, 0.51, 0), 0.06, "#4f6db0");
  leaf.position.set(-0.52, 0, 0.12); leaf.rotation.y = -1.25;
  portal.add(leaf);
  const portalLight = new THREE.PointLight(LG.glow.color, 0, 6, 1.5);
  portalLight.position.set(0, 1.0, 0.6);
  portal.add(portalLight);
  portal.position.set(0, 0.1, -4.6);
  portal.name = "portal";
  g.add(portal);
  const card = labelCard(kit, "KOTAK POS", "kosong", 1.0, 0.27);
  card.name = "card";
  card.position.set(0.1, 2.0, 1.6);
  g.add(card);

  return {
    group: g, spot,
    setTime: (isNight: boolean, look: PaperLook) => {
      night.forEach((o) => (o.visible = isNight));
      day.forEach((o) => (o.visible = !isNight));
      spot.intensity = isNight ? 22 : 0;
      practicals.forEach((p) => (p.intensity = isNight ? look.light.night.practical_intensity : 0));
      bulbs.forEach((b) => ((b.material as THREE.MeshStandardMaterial[])[0].emissiveIntensity = isNight ? 2.5 : 0));
    },
    setMailbox: (state: string) => { mbDoor.rotation.y = state === "open" ? -1.9 : 0; },
    setGlow: (v: number) => { (glow.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.2 + v * LG.glow.intensity; portalLight.intensity = v * LG.glow.light; },
    card,
  };
}

function polygonMoon(r: number) {
  const s = circle(r);
  const h = new THREE.Path();
  h.absarc(r * 0.45, r * 0.2, r * 0.85, 0, Math.PI * 2, true);
  s.holes.push(h);
  return s;
}

function buildInterior(kit: PaperKit) {
  const g = new THREE.Group();
  for (let i = 0; i < 8; i++) {
    const p = kit.extrude(roundRect(0.62, 6, 0.02, 0, -3), 0.06, i % 2 ? "#b07a4f" : "#c28b5f");
    p.rotation.x = -Math.PI / 2; p.position.set(-2.2 + i * 0.63, 0, 0.5);
    g.add(p);
  }
  const back = roundRect(5.4, 3.2, 0.02);
  back.holes.push(rectHole(1.3, 1.0, 0.06, 0.4, 1.3));
  const bw = kit.extrude(back, 0.1, "#e6d6b6");
  bw.position.set(0, 0, -2);
  g.add(bw);
  const dado = kit.extrude(roundRect(5.4, 0.7, 0.02), 0.04, "#8fb3a2");
  dado.position.set(0, 0.02, -1.93);
  g.add(dado);
  const sky = kit.extrude(roundRect(3, 2.4, 0.02), 0.04, "#a8c3d4");
  sky.position.set(0.4, 0.5, -2.8);
  g.add(sky);
  const wf = roundRect(1.5, 1.2, 0.06, 0, -0.1);
  wf.holes.push(rectHole(1.3, 1.0, 0.06, 0, 0));
  const wfm = kit.extrude(wf, 0.08, "#2d4987");
  wfm.position.set(0.4, 1.3, -1.9);
  g.add(wfm);
  // living paper (interior): curtain flaps hinge at the rail, a tree outside the window sways, steam rises from the cup
  for (const [x, ph] of [[-0.25, 0], [1.05, 0.35]]) {
    const cur = kit.extrude(roundRect(0.34, 1.15, 0.03, 0, -1.15), 0.02, "#e9c46a");
    cur.position.set(x, 2.38, -1.82);
    g.add(animate(cur, { kind: "flutter", amp: 3, phase: ph }));
  }
  const outTree = kit.extrude(puffs(1.6, 1.3, 4, 61), 0.03, "#5f8a5a");
  outTree.position.set(0.2, 0.9, -2.6);
  g.add(animate(outTree, { kind: "sway", amp: 1.4 }));
  const outCloud = kit.extrude(puffs(0.9, 0.35, 3, 62), 0.03, "#f4efe4");
  outCloud.position.set(0.5, 2.15, -2.7);
  g.add(animate(outCloud, { kind: "slide", amp: 0.35, period: 7 }));
  const lampG = new THREE.Group();
  lampG.position.set(0.9, 3.2, -0.9);
  const shade = kit.extrude(polygon([[-0.22, 0], [0.22, 0], [0.12, 0.22], [-0.12, 0.22]]), 0.12, "#bc5e2c");
  shade.position.y = -0.75;
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.55, 4), kit.face("#3b2f2a"));
  cord.position.y = -0.27;
  lampG.add(shade, cord);
  g.add(animate(lampG, { kind: "pendulum", amp: 4, period: 2.8 }));
  const left = roundRect(5, 3.2, 0.02, 0, 0);
  left.holes.push(archHole(1.0, 1.9, 0.6, 0.001));
  const lw = kit.extrude(left, 0.1, "#ead9b8");
  lw.rotation.y = Math.PI / 2; lw.position.set(-2.5, 0, 0.5);
  g.add(lw);
  const ldoor = kit.extrude(arch(0.98, 1.88, 0.49, 0), 0.05, "#4f6db0");
  ldoor.rotation.y = Math.PI / 2 - 0.6; ldoor.position.set(-2.42, 0, 0.4 + 0.49);
  g.add(ldoor);
  const pic = roundRect(0.8, 0.6, 0.03, 0, 0);
  pic.holes.push(rectHole(0.66, 0.46, 0.02, 0, 0.07));
  const picm = kit.extrude(pic, 0.05, "#3e5d57");
  picm.position.set(-1.5, 1.7, -1.92);
  const picIn = kit.extrude(polygon([[-0.3, 0], [0.3, 0], [0.05, 0.38]]), 0.02, "#e9c46a");
  picIn.position.set(-1.5, 1.78, -1.94);
  g.add(picm, picIn);
  const table = new THREE.Group();
  const top = stackSheets(kit, 1.4, 0.8, 3, 0.04, ["#bc5e2c", "#efe3c6"]);
  top.position.y = 0.7; table.add(top);
  for (const [x, z] of [[-0.6, -0.32], [0.6, -0.32], [-0.6, 0.32], [0.6, 0.32]]) {
    const l = kit.extrude(roundRect(0.08, 0.7, 0.01), 0.08, "#7a5232");
    l.position.set(x, 0, z); table.add(l);
  }
  const cup = kit.extrude(roundRect(0.16, 0.18, 0.04), 0.16, "#f3ead6");
  cup.position.set(0.3, 0.83, 0.1); table.add(cup);
  for (let i = 0; i < 3; i++) {
    const steam = kit.extrude(puffs(0.12, 0.08, 2, 70 + i), 0.01, "#fbf6ea");
    steam.position.set(0.3 + (i - 1) * 0.04, 1.1 + i * 0.12, 0.1);
    table.add(animate(steam, { kind: "bob", amp: 0.05, period: 1.4, phase: i * 0.33 }, { kind: "pendulum", amp: 12, period: 1.9, phase: i * 0.2 }));
  }
  table.position.set(0.9, 0, -1.0);
  g.add(table);
  return g;
}

export function createPaperLabWorld(look: PaperLook, fixture = "A", palette = "model"): World {
  // T-C: a tale stage (src/lab/paperworld/tales/<id>/tale.json, engine src/core/paperTale.ts)
  if (fixture.startsWith("tale:")) {
    const tale = TALES[fixture.slice(5)];
    if (!tale) throw new Error(`[PAPER_FIXTURE_UNKNOWN] tale "${fixture.slice(5)}" (${Object.keys(TALES).join(" | ")})`);
    return createTaleWorld(look, tale);
  }
  if (fixture === "B" || fixture === "C") return createFixtureBWorld(look, PAPER_LAB_SCENES[fixture] as never, palette);
  if ((BOARD_KINDS as readonly string[]).includes(fixture)) return createBoardWorld(look, fixture as BoardKind);   // library review boards
  if (fixture !== "A") throw new Error(`[PAPER_FIXTURE_UNKNOWN] "${fixture}" (A | B | C | ${BOARD_KINDS.join(" | ")})`);
  const kit = createPaperKit(look);
  const root = new THREE.Group();
  const lights = createPaperLights(look);
  root.add(lights.group);
  const tin = buildTinKampung(kit);
  const interior = buildInterior(kit);
  const places: Record<string, THREE.Group> = { tin_kampung: tin.group, interior };
  for (const [id, grp] of Object.entries(places)) {
    const c = SCENE.places[id].centre;
    grp.position.set(c[0], c[1], c[2]);
    root.add(grp);
  }
  const kid = createPaperPuppet(kit, {
    skin: "#e9b98f", hair: "#3a2216", top: "#3e7d63", bottom: "#7a5232", legs: "#2d4987", shoes: "#4a2c1a", cheek: "#e58b7a",
    hat: { kind: "peci", color: "#1e1b1a" }, buttons: "#d9a441",
  });
  const letter = paperEnvelope(kit);
  letter.group.position.set(0.02, -0.04, 0.02);
  letter.group.rotation.set(-0.2, 0, 0.15);
  kid.hand.add(letter.group);
  root.add(kid.root);

  const update = (frame: number, cam: THREE.PerspectiveCamera) => {
    const i = Math.min(SCENE.shots.length - 1, Math.floor(frame / SCENE.segment_frames));
    const shot = SCENE.shots[i];
    const u = (frame - i * SCENE.segment_frames) / (SCENE.segment_frames - 1);
    const t = frame / SCENE.fps;
    // camera: eased move from -> to, scaled by the look's camera speed (1 = authored move)
    const su = smooth(Math.min(1, u * look.camera.speed_scale));
    cam.position.copy(lerp3(shot.camera.from.pos, shot.camera.to.pos, su));
    const lookAt = lerp3(shot.camera.from.look, shot.camera.to.look, su);
    cam.fov = look.camera.fov;
    cam.near = 0.05; cam.far = 120;
    cam.lookAt(lookAt);
    cam.updateProjectionMatrix();
    // place + time
    for (const [id, grp] of Object.entries(places)) grp.visible = id === shot.place;
    const night = shot.time === "night";
    lights.set(new THREE.Vector3(...(SCENE.places[shot.place].centre as V3)), night);
    tin.setTime(night, look);
    const mailbox = shot.props.find((p) => p.id === "mailbox");
    tin.setMailbox(mailbox?.state ?? "closed");
    const letterState = shot.props.find((p) => p.id === "letter")?.state ?? "sealed";
    letter.setState(letterState === "open" ? "open" : "sealed");
    // transition glow + flash
    let flash = 0;
    if (shot.flash) flash = shot.flash.max * smooth(Math.min(1, Math.max(0, (u - shot.flash.from_u) / (shot.flash.to_u - shot.flash.from_u))));
    tin.setGlow(shot.door_glow ? Math.max(0.35, flash / Math.max(shot.flash?.max ?? 1, 1e-3)) : 0);
    tin.card.visible = !!shot.card;
    if (shot.card) {
      tin.card.rotation.set(0.05, -0.7 * (1 - smooth(Math.min(1, u * 1.6))) + 0.12, -0.044);
    }
    // cast (fixture has one puppet)
    const c = shot.cast[0];
    const us = Math.max(0, Math.min(1, (stepped(t, look.motion.fps) * SCENE.fps - i * SCENE.segment_frames) / (SCENE.segment_frames - 1)));
    const step = c.mode === "walk" ? us * 0.6 : 0;
    kid.root.position.set(c.pos[0] + Math.sin(c.yaw) * step, c.pos[1] + 0.1, c.pos[2] + Math.cos(c.yaw) * step);
    kid.root.rotation.y = c.yaw;
    kid.pose({ blinkPeriod: look.motion.blink_period_s, idleDeg: look.motion.idle_deg, t: stepped(t, look.motion.fps), walk: c.mode === "walk" ? 1 : 0, mouth: (c.mouth as "smile" | "o" | "flat") ?? "smile", talking: !!c.talking, armR: c.armR ?? 0 });
    applyPaperMotion(root, t, look);
    const fwd = new THREE.Vector3();
    cam.getWorldDirection(fwd);
    const focus = Math.max(0.3, lookAt.clone().sub(cam.position).dot(fwd));
    return { focus, flash, night };
  };
  return { root, update, dispose: () => kit.dispose() };
}

// ------------------------------------------------------------------ render (Remotion + R3F + postprocessing)
const Inner: React.FC<{ look: PaperLook; fixture: string; palette: string }> = ({ look, fixture, palette }) => {
  const frame = useCurrentFrame();
  const { camera, scene, gl } = useThree();
  const world = useMemo(() => createPaperLabWorld(look, fixture, palette), [look, fixture, palette]);
  const fx = useMemo(() => {
    const bloom = new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: look.bloom.intensity, luminanceThreshold: look.bloom.threshold, luminanceSmoothing: look.bloom.smoothing, mipmapBlur: true });
    const grade = new PaperGradeEffect();
    grade.apply(look);
    const exposure = new PaperExposureEffect();
    exposure.exposure = look.grade.exposure;
    return {
      lens: new LensBlur({ maxCoC: look.dof.max_coc, nearScale: look.dof.near_scale }),
      bloom, grade, exposure,
      tone: new ToneMappingEffect({ mode: { aces: ToneMappingMode.ACES_FILMIC, neutral: ToneMappingMode.NEUTRAL, agx: ToneMappingMode.AGX }[look.grade.tone] }),
      grain: new GrainEffect({ amount: look.grain.amount, cellPx: look.grain.cell_px }),
    };
  }, [look]);
  const composer = useMemo(() => {
    const c = new EffectComposer(gl, { multisampling: 4 });
    c.addPass(new RenderPass(scene, camera));
    c.addPass(new EffectPass(camera, fx.lens.pre));
    c.addPass(new EffectPass(camera, fx.lens.main));
    c.addPass(new EffectPass(camera, fx.exposure, fx.bloom, fx.tone, fx.grade, fx.grain));
    const s = new THREE.Vector2();
    gl.getSize(s);
    c.setSize(s.x, s.y);
    return c;
  }, [gl, scene, camera, fx]);
  useEffect(() => () => { composer.dispose(); world.dispose(); }, [composer, world]);
  const size = useRef({ w: -1, h: -1 });
  useFrame((_, delta) => {
    const s = new THREE.Vector2();
    gl.getSize(s);
    if (s.x !== size.current.w || s.y !== size.current.h) { composer.setSize(s.x, s.y); size.current = { w: s.x, h: s.y }; }
    composer.render(delta);
  }, 1);
  const r = world.update(frame, camera as THREE.PerspectiveCamera);
  fx.lens.focus = r.focus;
  fx.lens.cInf = look.dof.c_inf * (r.dofScale ?? 1);
  fx.grade.flash = r.flash;
  fx.grade.flashColor = r.flashColor ?? "#fff2db";
  if (r.mood) fx.grade.applyMood(look, r.night, r.mood);
  else fx.grade.apply(look, r.night);
  fx.exposure.exposure = look.grade.exposure * (r.night ? look.grade.night_exposure : 1) * (r.mood?.exposure_mul ?? 1);
  fx.grain.seed = frame;
  return <primitive object={world.root} dispose={null} />;
};

export type PaperLabProps = { look?: DeepPartial<PaperLook>; variant?: string; fixture?: "A" | "B" | "C" | BoardKind | `tale:${string}`; palette?: "model" | "alt" | "t012" };

export const PaperLabFixture: React.FC<PaperLabProps> = ({ look: override, fixture = "A", palette = "model" }) => {
  const look = useMemo(() => resolvePaperLook(override), [override]);
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <ThreeCanvas
        width={width}
        height={height}
        shadows="percentage"
        gl={{ antialias: false, stencil: false, powerPreference: "high-performance" }}
        onCreated={({ gl }) => { gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFShadowMap; }}
        camera={{ fov: look.camera.fov, near: 0.05, far: 120 }}
      >
        <Inner look={look} fixture={fixture} palette={palette} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
