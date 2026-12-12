// Paper-world T-C: inside the tale (user 2026-12-12, reference channel Nicomeetssiren). One tale = one data file
// (src/lab/paperworld/tales/<tale>/tale.json): its own set (recipes placed for THIS story, never a template), its own
// cast (paperCharacter, role "tale") acting on the MID layer, and the travelling trio (Kirana, Bangau, Kancil, the same
// selected variants as the plane) watching from the FRONT layer at the frame edges. A new tale character gets a paper
// name tag the first time it is on screen. Moods / lightning / hit-stop come from paperMood + paperAtmos.
// checkTale() = data gates, probeTale() = framing gates on the camera of every shot (no WebGL). Remotion time only.
import * as THREE from "three";
import { type PaperKit, type PaperLook, createPaperKit, createPaperLights, labelCard } from "./paperWorld";
import { buildCharacter, CAST, type Character } from "./paperCharacter";
import { buildRecipe, RECIPES } from "./paperRecipe";
import { applyMoodLight, createMoodRig, moodAtFrame, moodLook, MOODS, type MoodKey } from "./paperMood";
import { createAtmosphere, type Impact } from "./paperAtmos";
import { alignHold, hitStopFrame, paperShake, type CamImpact } from "./paperCamera";
import { applyPaperMotion, stepped } from "./paperMotion";
import { PAL } from "./paperStylePack";

type V3 = [number, number, number];
export type TaleCastCue = { who: string; pos: V3; yaw: number; action?: string; layer: "front" | "mid"; walk?: [number, number]; talking?: boolean; stone?: [number, number] };
export type TaleShot = {
  id: number | string; name: string; mood: string; place: string;
  camera: { from: { pos: V3; look: V3 }; to: { pos: V3; look: V3 } };
  cast: TaleCastCue[];
  cards?: { who: string; u: [number, number] }[];
  impacts?: { u: number; hold?: number; strength?: number; kind?: Impact["kind"]; pos?: V3 }[];
};
export type TaleDoc = {
  id: string; title: string; region: string; fps: number; segment_frames: number;
  /** the travelling trio, ids from config/paper_characters.json (they keep the variant the user selected) */
  host: { trio: string[] };
  places: Record<string, { centre: V3; ground: string; sea?: { z: number; color: string }; sky: string }>;
  /** the story's own set: recipes placed for this tale. sig = a story signature the gate wants on screen */
  set: { recipe: string; pos: V3; yaw?: number; scale?: number; seed?: number; sig?: string }[];
  /** the tale's own characters (role "tale"): name tag text */
  cast: Record<string, { card: string; sub: string }>;
  shots: TaleShot[];
};
export type TaleIssue = { code: string; msg: string; frame?: number };

const lerp3 = (a: V3, b: V3, u: number) => new THREE.Vector3(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u);
const smooth = (x: number) => { const u = Math.min(1, Math.max(0, x)); return u * u * (3 - 2 * u); };
export const TALE_HOST_TRIO = ["kirana", "bangau", "kancil"];

// ------------------------------------------------------------------ data gates
export function checkTale(t: TaleDoc): TaleIssue[] {
  const out: TaleIssue[] = [];
  const add = (code: string, msg: string, frame?: number) => out.push({ code, msg, frame });
  if (JSON.stringify(t.host?.trio ?? []) !== JSON.stringify(TALE_HOST_TRIO)) add("TALE_HOST_MISMATCH", `host.trio ${JSON.stringify(t.host?.trio)} — FIX: ${JSON.stringify(TALE_HOST_TRIO)} (the same trio that flies the plane)`);
  for (const id of TALE_HOST_TRIO) if (!CAST.selected[id]) add("TALE_HOST_MISMATCH", `${id} has no selected variant: the tale would show a different ${id} than the plane — FIX: config/paper_characters.json selected.${id}`);
  for (const [id] of Object.entries(t.cast ?? {})) {
    const def = CAST.characters[id];
    if (!def) add("TALE_CAST_UNKNOWN", `tale character "${id}" is not in config/paper_characters.json — FIX: add it (role "tale") with its axes`);
    else if (def.role !== "tale") add("TALE_CAST_UNKNOWN", `"${id}" has role "${def.role}", a tale character has role "tale"`);
  }
  for (const s of t.set ?? []) if (!RECIPES.recipes[s.recipe]) add("TALE_SET_SCHEMA", `set piece recipe "${s.recipe}" is unknown — FIX: one of config/paper_recipes.json`);
  if ((t.set ?? []).filter((s) => s.sig).length < 2) add("TALE_SET_SIGNATURE_MISSING", "fewer than 2 story signatures in the set (sig) — FIX: mark the objects only THIS tale has (its ship, its rock, its house)");
  const seen = new Set<string>();
  t.shots.forEach((s, i) => {
    const f0 = i * t.segment_frames;
    if (!MOODS.moods[s.mood]) add("TALE_SCHEMA", `shot ${s.id}: mood "${s.mood}" — FIX: one of ${Object.keys(MOODS.moods).join(", ")}`, f0);
    if (!t.places[s.place]) add("TALE_SCHEMA", `shot ${s.id}: place "${s.place}" is not in places`, f0);
    const ids = s.cast.map((c) => c.who);
    for (const h of TALE_HOST_TRIO) if (!ids.includes(h)) add("TALE_TRIO_MISSING", `shot ${s.id}: ${h} is not in the shot — FIX: the trio watches every tale shot from the front layer`, f0);
    for (const c of s.cast) {
      const host = TALE_HOST_TRIO.includes(c.who);
      if (!host && !t.cast[c.who]) add("TALE_CAST_UNKNOWN", `shot ${s.id}: "${c.who}" is neither the trio nor in cast`, f0);
      if (host && c.layer !== "front") add("TALE_TRIO_MISSING", `shot ${s.id}: ${c.who} is on layer "${c.layer}" — FIX: layer "front"`, f0);
      if (!host && c.layer !== "mid") add("TALE_CAST_NOT_MID", `shot ${s.id}: tale character ${c.who} on layer "${c.layer}" — FIX: layer "mid" (the trio owns the front)`, f0);
      if (!host && !seen.has(c.who)) {
        seen.add(c.who);
        if (!(s.cards ?? []).some((k) => k.who === c.who)) add("TALE_NAME_CARD_MISSING", `shot ${s.id}: ${c.who} appears for the first time without a name tag — FIX: cards: [{ who: "${c.who}", u: [0.15, 0.9] }]`, f0);
      }
    }
  });
  return out;
}

/** How alike two tales' sets are (0..1): recipe multiset Jaccard (0.7) + their signatures' recipes (0.3). A tale set is
 * designed from its story, never copied: >= TALE_SET_MAX_SIM fails [TALE_SET_TOO_SIMILAR]. */
export const TALE_SET_MAX_SIM = 0.5;
export function taleSetSimilarity(a: TaleDoc, b: TaleDoc): number {
  const jac = (x: string[], y: string[]) => {
    const cx: Record<string, number> = {}, cy: Record<string, number> = {};
    for (const r of x) cx[r] = (cx[r] ?? 0) + 1;
    for (const r of y) cy[r] = (cy[r] ?? 0) + 1;
    let inter = 0, uni = 0;
    for (const k of new Set([...Object.keys(cx), ...Object.keys(cy)])) { inter += Math.min(cx[k] ?? 0, cy[k] ?? 0); uni += Math.max(cx[k] ?? 0, cy[k] ?? 0); }
    return uni ? inter / uni : 0;
  };
  return 0.7 * jac(a.set.map((s) => s.recipe), b.set.map((s) => s.recipe)) + 0.3 * jac(a.set.filter((s) => s.sig).map((s) => s.recipe), b.set.filter((s) => s.sig).map((s) => s.recipe));
}
export function checkTaleVariety(tales: Record<string, TaleDoc>): TaleIssue[] {
  const ids = Object.keys(tales), out: TaleIssue[] = [];
  for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) {
    const s = taleSetSimilarity(tales[ids[i]], tales[ids[j]]);
    if (s >= TALE_SET_MAX_SIM) out.push({ code: "TALE_SET_TOO_SIMILAR", msg: `${ids[i]} and ${ids[j]} share ${(s * 100).toFixed(0)} % of their set (>= ${TALE_SET_MAX_SIM * 100} %): a tale's set comes from its own story, never a template — FIX: build ${ids[j]}'s set from what only its story has` });
  }
  return out;
}

// ------------------------------------------------------------------ world
export type TaleWorld = {
  root: THREE.Group;
  update: (frame: number, cam: THREE.PerspectiveCamera) => { focus: number; flash: number; night: boolean; flashColor?: string; mood?: { exposure_mul: number; sat_mul: number; tint: number[]; contrast: number; vignette: number; lift_mul?: number } };
  /** for the gates: who / which card / which signature is what */
  actors: Record<string, Character>; cards: Record<string, THREE.Object3D>; sigs: Record<string, THREE.Object3D>;
  shotAt: (frame: number) => { i: number; u: number };
  dispose: () => void;
};

function stoneable(c: Character) {
  const mats: { m: THREE.MeshStandardMaterial; c0: THREE.Color }[] = [];
  c.root.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    const arr = (Array.isArray(m.material) ? m.material : [m.material]).map((x) => x.clone());
    m.material = Array.isArray(m.material) ? arr : arr[0];
    for (const x of arr) if ((x as THREE.MeshStandardMaterial).color) mats.push({ m: x as THREE.MeshStandardMaterial, c0: (x as THREE.MeshStandardMaterial).color.clone() });
  });
  const stone = new THREE.Color(PAL.tale.stone);
  return (k: number) => { for (const { m, c0 } of mats) m.color.copy(c0).lerp(stone, k); };
}

export function createTaleWorld(look: PaperLook, tale: TaleDoc, kitIn?: PaperKit): TaleWorld {
  const kit = kitIn ?? createPaperKit(look);
  const root = new THREE.Group();
  root.name = `tale:${tale.id}`;
  const lights = createPaperLights(look);
  root.add(lights.group);
  const rig = createMoodRig();
  root.add(rig.group);
  // places: ground, sea, sky (one group per place; only the shot's place is shown)
  const places: Record<string, THREE.Group> = {};
  for (const [id, p] of Object.entries(tale.places)) {
    const g = new THREE.Group();
    g.name = `place:${id}`;
    g.position.set(...p.centre);
    const ground = new THREE.Mesh(new THREE.CircleGeometry(60, 64), kit.face(p.ground));
    ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; ground.name = "ground";
    g.add(ground);
    if (p.sea) {
      const sea = new THREE.Mesh(new THREE.PlaneGeometry(140, 70), kit.face(p.sea.color));
      sea.rotation.x = -Math.PI / 2; sea.position.set(0, 0.02, p.sea.z - 35); sea.receiveShadow = true; sea.name = "sea";
      g.add(sea);
    }
    const sky = new THREE.Mesh(new THREE.CylinderGeometry(58, 58, 50, 48, 1, true), new THREE.MeshBasicMaterial({ color: p.sky, side: THREE.BackSide }));
    sky.position.y = 24; sky.name = "sky";
    g.add(sky);
    places[id] = g;
    root.add(g);
  }
  const firstPlace = Object.keys(places)[0];
  const sigs: Record<string, THREE.Object3D> = {};
  tale.set.forEach((s, k) => {
    const o = buildRecipe(kit, s.recipe, { seed: s.seed ?? 101 + k * 17 });
    o.position.set(...s.pos);
    o.rotation.y = s.yaw ?? 0;
    o.scale.setScalar(s.scale ?? 1);
    o.name = `set:${s.recipe}${s.sig ? `:${s.sig}` : ""}`;
    o.traverse((m) => { if ((m as THREE.Mesh).isMesh) { m.castShadow = true; m.receiveShadow = true; } });
    places[firstPlace].add(o);
    if (s.sig) sigs[s.sig] = o;
  });
  // cast: trio first (their selected variants = the plane's), then the tale's own characters
  const actors: Record<string, Character> = {};
  const stone: Record<string, (k: number) => void> = {};
  for (const id of [...TALE_HOST_TRIO, ...Object.keys(tale.cast)]) {
    const c = buildCharacter(kit, id);
    c.root.name = `${TALE_HOST_TRIO.includes(id) ? "host" : "tale"}:${id}`;
    c.root.traverse((m) => { if ((m as THREE.Mesh).isMesh) m.castShadow = true; });
    root.add(c.root);
    actors[id] = c;
    if (!TALE_HOST_TRIO.includes(id)) stone[id] = stoneable(c);
  }
  // name tags: a paper card on a stick that pops up beside the character the first time it is on screen
  const cards: Record<string, THREE.Object3D> = {};
  for (const [id, cc] of Object.entries(tale.cast)) {
    const g = new THREE.Group();
    const card = labelCard(kit, cc.card, cc.sub, 1.5, 0.42);
    g.add(card);
    g.name = `card:${id}`;
    g.visible = false;
    root.add(g);
    cards[id] = g;
  }
  // moods, lightning, hit-stop
  const seg = tale.segment_frames;
  const moodKeys: MoodKey[] = tale.shots.map((s, i) => ({ frame: i * seg, mood: s.mood, snap: true }));
  const camImpacts: CamImpact[] = [];
  const bursts: Impact[] = [];
  tale.shots.forEach((s, i) => (s.impacts ?? []).forEach((im) => {
    const f = i * seg + Math.round(im.u * (seg - 1));
    camImpacts.push({ frame: f, hold: alignHold(f, im.hold ?? 3, Math.round(tale.fps / look.motion.fps)), strength: im.strength ?? 1 });
    if (im.kind) bursts.push({ t: f / tale.fps, pos: (im.pos ?? s.camera.to.look) as V3, kind: im.kind, strength: im.strength ?? 1 });
  }));
  const atmos = createAtmosphere(kit, look, { seed: 977, impacts: bursts });
  root.add(atmos.group);

  const shotAt = (frame: number) => {
    const i = Math.max(0, Math.min(tale.shots.length - 1, Math.floor(frame / seg)));
    return { i, u: Math.min(1, Math.max(0, (frame - i * seg) / (seg - 1))) };
  };

  const update = (rawFrame: number, cam: THREE.PerspectiveCamera) => {
    const frame = hitStopFrame(rawFrame, camImpacts);
    const mood = moodAtFrame(moodKeys, frame, tale.fps);
    const stepFrame = Math.round(stepped(frame / tale.fps, look.motion.fps) * tale.fps);
    const mlook = moodLook(look, moodAtFrame(moodKeys, stepFrame, tale.fps));
    const { i, u } = shotAt(frame);
    const shot = tale.shots[i];
    const t = frame / tale.fps;
    const su = smooth(Math.min(1, u * mlook.camera.speed_scale));
    cam.position.copy(lerp3(shot.camera.from.pos, shot.camera.to.pos, su));
    const lookAt = lerp3(shot.camera.from.look, shot.camera.to.look, su);
    cam.fov = look.camera.fov; cam.near = 0.05; cam.far = 160;
    cam.lookAt(lookAt);
    const sh = paperShake(rawFrame, tale.fps, look.motion.fps, camImpacts, mood.camera.shake, cam);
    cam.position.add(sh); lookAt.add(sh); cam.lookAt(lookAt);
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
    for (const [id, g] of Object.entries(places)) g.visible = id === shot.place;
    const centre = new THREE.Vector3(...tale.places[shot.place].centre);
    lights.set(centre, false);
    applyMoodLight(lights, rig, look, mood, false, centre, new THREE.Vector3(...shot.camera.from.pos), new THREE.Vector3(...shot.camera.from.look));
    // cast on the stop-motion steps
    const ts = stepped(t, look.motion.fps);
    const us = Math.min(1, Math.max(0, (ts * tale.fps - i * seg) / (seg - 1)));
    for (const a of Object.values(actors)) a.root.visible = false;
    for (const c of shot.cast) {
      const a = actors[c.who];
      if (!a) continue;
      a.root.visible = true;
      const w = c.walk ? smooth((us - c.walk[0]) / Math.max(1e-3, c.walk[1] - c.walk[0])) : 0;
      const step = c.walk ? w * 1.2 : 0;
      a.root.position.set(c.pos[0] + Math.sin(c.yaw) * step, c.pos[1], c.pos[2] + Math.cos(c.yaw) * step);
      a.root.rotation.y = c.yaw;
      const walking = !!c.walk && us > c.walk[0] && us < c.walk[1];
      a.pose({ action: walking ? "walk" : c.action ?? "idle", t: ts + (c.who.length % 5) * 0.37, talking: !!c.talking });
      if (stone[c.who]) stone[c.who](c.stone ? smooth((u - c.stone[0]) / Math.max(1e-3, c.stone[1] - c.stone[0])) : 0);
    }
    // name tags: pop up beside their character, facing the lens
    for (const [id, g] of Object.entries(cards)) {
      const cue = (shot.cards ?? []).find((k) => k.who === id);
      const a = actors[id];
      if (!cue || !a.root.visible) { g.visible = false; continue; }
      const k = Math.min(smooth((u - cue.u[0]) / 0.08), smooth((cue.u[1] - u) / 0.06));
      g.visible = k > 0.01;
      const d = cam.position.distanceTo(a.root.position), sc = Math.max(0.6, d / 13);
      g.position.copy(a.root.position).add(new THREE.Vector3(0, a.height + 0.3 + 0.21 * sc, 0));
      g.quaternion.copy(cam.quaternion);
      g.scale.setScalar(Math.max(1e-3, k) * sc);
      // keep the whole tag inside the safe frame: slide it toward the frame centre along the lens' right vector
      const pc = g.position.clone().project(cam), tanH = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)) * cam.aspect;
      const halfNdc = (0.75 * sc) / Math.max(0.1, d * tanH), lim = 0.9 - halfNdc;
      if (Math.abs(pc.x) > lim) g.position.addScaledVector(new THREE.Vector3(1, 0, 0).applyQuaternion(cam.quaternion), -(pc.x - Math.sign(pc.x) * lim) * d * tanH);
    }
    applyPaperMotion(root, t, mlook, places[shot.place]);
    const fwd = new THREE.Vector3();
    cam.getWorldDirection(fwd);
    const midCast = shot.cast.find((c) => c.layer === "mid");
    const focusAt = midCast ? actors[midCast.who].root.position : lookAt;
    const focus = Math.max(0.3, focusAt.clone().sub(cam.position).dot(fwd));
    const air = atmos.update(t, mood, cam, lookAt);
    let flash = air.flash, flashColor = air.flashColor;
    for (const im of camImpacts) {
      const d = rawFrame - im.frame;
      if (d >= 0 && d < (im.hold ?? 3) + 4) { const f = 0.55 * (im.strength ?? 1) * (1 - Math.max(0, d - (im.hold ?? 3)) / 4); if (f > flash) { flash = f; flashColor = PAL.tale.impact_flash; } }
    }
    return { focus, flash, night: false, flashColor, mood: { ...mood.grade } };
  };
  return { root, update, actors, cards, sigs, shotAt, dispose: () => { if (!kitIn) kit.dispose(); } };
}

// ------------------------------------------------------------------ framing gates (camera of every sampled frame)
export type TaleBands = { trio_edge_x: number; trio_head_in: number; trio_max_h: number; mid_min_h: number; mid_max_x: number; cover_max: number; card_min_h: number; sample_step: number };
export const TALE_BANDS: TaleBands = { trio_edge_x: 0.3, trio_head_in: 0.96, trio_max_h: 0.75, mid_min_h: 0.14, mid_max_x: 0.7, cover_max: 0.2, card_min_h: 0.035, sample_step: 6 };

function ndcBox(o: THREE.Object3D, cam: THREE.Camera) {
  const b = new THREE.Box3().setFromObject(o);
  const box = { x0: Infinity, x1: -Infinity, y0: Infinity, y1: -Infinity, behind: false };
  for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) for (const z of [b.min.z, b.max.z]) {
    const p = new THREE.Vector3(x, y, z).applyMatrix4(cam.matrixWorldInverse);
    if (p.z > -0.05) { box.behind = true; continue; }
    p.applyMatrix4((cam as THREE.PerspectiveCamera).projectionMatrix);
    box.x0 = Math.min(box.x0, p.x); box.x1 = Math.max(box.x1, p.x); box.y0 = Math.min(box.y0, p.y); box.y1 = Math.max(box.y1, p.y);
  }
  return box;
}
const clip = (b: { x0: number; x1: number; y0: number; y1: number }) => ({ x0: Math.max(-1, b.x0), x1: Math.min(1, b.x1), y0: Math.max(-1, b.y0), y1: Math.min(1, b.y1) });
const area = (b: { x0: number; x1: number; y0: number; y1: number }) => Math.max(0, b.x1 - b.x0) * Math.max(0, b.y1 - b.y0);

export function probeTale(world: TaleWorld, tale: TaleDoc, bands: TaleBands = TALE_BANDS): { issues: TaleIssue[]; rows: Record<string, unknown>[] } {
  const cam = new THREE.PerspectiveCamera(28, 9 / 16, 0.05, 160);
  const issues: TaleIssue[] = [], rows: Record<string, unknown>[] = [];
  const fired = new Set<string>();
  const add = (code: string, key: string, msg: string, frame: number) => { if (fired.has(code + key)) return; fired.add(code + key); issues.push({ code, msg, frame }); };
  const cardSeen: Record<string, number> = {};
  const sigSeen: Record<string, number> = {};
  const total = tale.shots.length * tale.segment_frames;
  for (let f = 3; f < total; f += bands.sample_step) {
    world.update(f, cam);
    world.root.updateMatrixWorld(true);
    const { i } = world.shotAt(f);
    const shot = tale.shots[i];
    const camPos = cam.position.clone();
    const row: Record<string, unknown> = { f, shot: shot.id };
    const depth = (id: string) => world.actors[id].root.getWorldPosition(new THREE.Vector3()).distanceTo(camPos);
    const mids = shot.cast.filter((c) => c.layer === "mid");
    const midBoxes = mids.map((c) => ({ id: c.who, b: ndcBox(world.actors[c.who].root, cam), d: depth(c.who) }));
    for (const m of midBoxes) {
      const h = Math.min(1, m.b.y1) - Math.max(-1, m.b.y0), cx = (m.b.x0 + m.b.x1) / 2;
      row[m.id] = `${(h / 2 * 100).toFixed(0)}%h x${cx.toFixed(2)} d${m.d.toFixed(1)}`;
      if (m.b.behind || h / 2 < bands.mid_min_h) add("TALE_CAST_NOT_MID", `${shot.id}:${m.id}`, `shot ${shot.id} f${f}: ${m.id} is ${(h / 2 * 100).toFixed(0)} % of the frame tall (< ${bands.mid_min_h * 100} %): the story's actor reads as a speck — FIX: bring the actor / lens closer`, f);
      if (Math.abs(cx) > bands.mid_max_x) add("TALE_CAST_NOT_MID", `${shot.id}:${m.id}:x`, `shot ${shot.id} f${f}: ${m.id} stands at x ${cx.toFixed(2)} (|x| > ${bands.mid_max_x}): the action is off the stage centre — FIX: the tale actors play between the trio`, f);
    }
    for (const h of TALE_HOST_TRIO) {
      const a = world.actors[h];
      if (!a.root.visible) continue;
      const b = ndcBox(a.root, cam), hb = ndcBox(a.head, cam), d = depth(h);
      const cx = (b.x0 + b.x1) / 2, hh = (Math.min(1, b.y1) - Math.max(-1, b.y0)) / 2;
      const headIn = !hb.behind && hb.x1 > -bands.trio_head_in && hb.x0 < bands.trio_head_in && hb.y0 < bands.trio_head_in && hb.y1 > -1;
      row[h] = `${(hh * 100).toFixed(0)}%h x${cx.toFixed(2)} d${d.toFixed(1)}${headIn ? "" : " HEAD-OUT"}`;
      if (!headIn) add("TALE_TRIO_MISSING", `${shot.id}:${h}:head`, `shot ${shot.id} f${f}: ${h}'s head is outside the frame — FIX: the trio sits at the edge but stays readable (move it in / down)`, f);
      if (Math.abs(cx) < bands.trio_edge_x) add("TALE_TRIO_MISSING", `${shot.id}:${h}:edge`, `shot ${shot.id} f${f}: ${h} stands mid-frame (x ${cx.toFixed(2)}, |x| < ${bands.trio_edge_x}): the trio watches from the edges, the stage centre is the tale's — FIX: move it to a side`, f);
      if (hh > bands.trio_max_h) add("TALE_TRIO_MISSING", `${shot.id}:${h}:big`, `shot ${shot.id} f${f}: ${h} fills ${(hh * 100).toFixed(0)} % of the frame height (> ${bands.trio_max_h * 100} %) — FIX: further from the lens`, f);
      for (const m of midBoxes) {
        if (d >= m.d) add("TALE_TRIO_MISSING", `${shot.id}:${h}:depth`, `shot ${shot.id} f${f}: ${h} (${d.toFixed(1)} m) is not in front of ${m.id} (${m.d.toFixed(1)} m) — FIX: the trio owns the front layer`, f);
        const mb = clip(m.b), ov = area({ x0: Math.max(mb.x0, b.x0), x1: Math.min(mb.x1, b.x1), y0: Math.max(mb.y0, b.y0), y1: Math.min(mb.y1, b.y1) }) / Math.max(1e-6, area(mb));
        if (ov > bands.cover_max) add("TALE_TRIO_COVERS_CAST", `${shot.id}:${h}:${m.id}`, `shot ${shot.id} f${f}: ${h} covers ${(ov * 100).toFixed(0)} % of ${m.id} (> ${bands.cover_max * 100} %) — FIX: the trio frames the action from the edge, never over it`, f);
      }
    }
    for (const [id, g] of Object.entries(world.cards)) {
      if (!g.visible) continue;
      const b = ndcBox(g, cam), h = (Math.min(1, b.y1) - Math.max(-1, b.y0)) / 2;
      if (!b.behind && b.x0 > -1 && b.x1 < 1 && b.y0 > -1 && b.y1 < 1 && h >= bands.card_min_h) cardSeen[id] = Math.min(cardSeen[id] ?? Infinity, f);
      row[`card:${id}`] = `${(h * 100).toFixed(1)}%h`;
    }
    for (const [sig, o] of Object.entries(world.sigs)) {
      if (!o.parent?.visible) continue;
      const b = ndcBox(o, cam);
      if (!b.behind && area(clip(b)) > 0.002) sigSeen[sig] = Math.min(sigSeen[sig] ?? Infinity, f);
    }
    rows.push(row);
  }
  for (const id of Object.keys(world.cards)) {
    const first = tale.shots.findIndex((s) => s.cast.some((c) => c.who === id));
    if (first >= 0 && !(cardSeen[id] < (first + 1) * tale.segment_frames)) add("TALE_NAME_CARD_MISSING", id, `${id}'s name tag is never whole on screen (>= ${bands.card_min_h * 100} % tall) in the shot it first appears (${tale.shots[first].id}) — FIX: cards u window / card size / the lens`, first * tale.segment_frames);
  }
  for (const s of tale.set) if (s.sig && sigSeen[s.sig] === undefined) add("TALE_SET_SIGNATURE_MISSING", s.sig, `story signature ${s.sig} (${s.recipe}) is never on screen — FIX: place it where a shot sees it`, 0);
  return { issues, rows };
}
