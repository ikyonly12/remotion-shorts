// Node-side (no WebGL) framing/occlusion probe of the paper-world fixture. Bundled and run by
// scripts/qa_paperlab_framing.mjs. Builds the REAL world (same code the renderer uses), steps it to every probe
// frame and checks the hero puppet with geometry only: head inside the frame, not hidden behind set pieces,
// facing the camera unless the shot says facing "away". Prints one JSON line.
import * as THREE from "three";
import { buildPaperCues, type CueSheet } from "../../core/paperSound";
import { createPaperLabWorld, PAPER_LAB_PROBES, PAPER_LAB_SCENES } from "./PaperLab";
import { resolvePaperLook } from "../../core/paperWorld";
import { getMood } from "../../core/paperMood";

type Finding = { code: string; where: string; what: string; fix: string };
type FrameSpec = { hero_h?: [number, number]; subjects?: string[]; whole?: string[] };
type SceneShape = { segment_frames: number; shots: { id: number; probe: string; time?: string; cast: { facing?: string }[]; frame?: FrameSpec }[] };

/** Screen-space box (NDC) of an object's world bounding box. */
function ndcBox(o: THREE.Object3D, cam: THREE.Camera) {
  const b = new THREE.Box3().setFromObject(o, true);
  const xs: number[] = [], ys: number[] = [];
  for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) for (const z of [b.min.z, b.max.z]) {
    const p = new THREE.Vector3(x, y, z).project(cam);
    xs.push(p.x); ys.push(p.y);
  }
  return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys), box: b };
}


type FramingMesh = { m: THREE.Mesh; box: THREE.Box3; vol: number; isPuppet: boolean; isShadow: boolean };

function collectFramingMeshes(root: THREE.Object3D, visibleChain: (o: THREE.Object3D | null) => boolean, puppet: THREE.Object3D): FramingMesh[] {
  const out: FramingMesh[] = [];
  const size = new THREE.Vector3();
  root.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh || !visibleChain(m)) return;
    if (!m.geometry.boundingBox) m.geometry.computeBoundingBox();
    const gb = m.geometry.boundingBox;
    if (!gb || gb.isEmpty()) return;
    const box = new THREE.Box3().copy(gb).applyMatrix4(m.matrixWorld);
    box.getSize(size);
    let pFlag = false;
    for (let q: THREE.Object3D | null = m; q; q = q.parent) if (q === puppet) { pFlag = true; break; }
    out.push({
      m,
      box,
      vol: Math.max(size.x * size.y, size.x * size.z, size.y * size.z),
      isPuppet: pFlag,
      isShadow: !!m.castShadow,
    });
  });
  return out;
}

function intersectFraming(ray: THREE.Raycaster, entries: FramingMesh[], pred?: (e: FramingMesh) => boolean): THREE.Intersection[] {
  const hits: THREE.Intersection[] = [];
  for (let i = 0; i < entries.length; i++) {
    const e = entries[i];
    if (pred && !pred(e)) continue;
    if (!ray.ray.intersectsBox(e.box)) continue;
    e.m.raycast(ray, hits);
  }
  hits.sort((a, b) => a.distance - b.distance);
  return hits;
}

/** Light reaching the hero face (Lambert on the face plane, key/spot/point occlusion by ray), linear units.
 * [PAPER_FACE_DARK] compares it with the day probes: T011 night face rendered L 26 where day faces were L 65-74. */
function faceLight(root: THREE.Object3D, face: THREE.Vector3, n: THREE.Vector3, entries: FramingMesh[], visibleChain: (o: THREE.Object3D | null) => boolean): number {
  const ray = new THREE.Raycaster();
  const lum = (c: THREE.Color) => 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
  const hitBuf: THREE.Intersection[] = [];
  const lit = (from: THREE.Vector3) => {
    const d = from.clone().sub(face);
    const far = d.length();
    ray.set(face.clone().addScaledVector(n, 0.02), d.normalize());
    ray.far = far;
    for (let i = 0; i < entries.length; i++) {
      const e = entries[i];
      if (!e.isShadow || e.isPuppet) continue;
      if (!ray.ray.intersectsBox(e.box)) continue;
      hitBuf.length = 0;
      e.m.raycast(ray, hitBuf);
      if (hitBuf.length > 0) return 0;
    }
    return 1;
  };
  let e = 0;
  root.traverse((o) => {
    if (!visibleChain(o)) return;
    const L = o as THREE.Light;
    if (!L.isLight || L.intensity <= 0) return;
    const pos = new THREE.Vector3().setFromMatrixPosition(L.matrixWorld);
    if ((L as THREE.HemisphereLight).isHemisphereLight) {
      const h = L as THREE.HemisphereLight;
      const w = 0.5 + 0.5 * n.y;
      e += L.intensity * (w * lum(h.color) + (1 - w) * lum(h.groundColor));
    } else if ((L as THREE.AmbientLight).isAmbientLight) {
      e += L.intensity * lum(L.color);
    } else if ((L as THREE.DirectionalLight).isDirectionalLight) {
      const t = new THREE.Vector3().setFromMatrixPosition((L as THREE.DirectionalLight).target.matrixWorld);
      const l = pos.clone().sub(t).normalize();
      const far = face.clone().addScaledVector(l, 30);
      e += L.intensity * lum(L.color) * Math.max(0, n.dot(l)) * lit(far);
    } else {
      const P = L as THREE.PointLight;
      const d = pos.distanceTo(face);
      if (P.distance > 0 && d >= P.distance) return;
      const l = pos.clone().sub(face).normalize();
      let a = 1 / Math.max(d, 0.01) ** P.decay;
      if (P.distance > 0) a *= Math.max(0, 1 - (d / P.distance) ** 4) ** 2;
      if ((L as unknown as THREE.SpotLight).isSpotLight) {
        const S = L as unknown as THREE.SpotLight;
        const t = new THREE.Vector3().setFromMatrixPosition(S.target.matrixWorld);
        const cos = t.sub(pos).normalize().dot(l.clone().negate());
        const outer = Math.cos(S.angle), inner = Math.cos(S.angle * (1 - S.penumbra));
        a *= THREE.MathUtils.smoothstep(cos, outer, inner);
      }
      e += P.intensity * lum(L.color) * a * Math.max(0, n.dot(l)) * lit(pos);
    }
  });
  return e;
}

/** Air (paperAtmos particles, haze, kelir, the gunungan wipe) passes in front of the hero by design: rain or confetti
 *  crossing a face is weather, not a blocking error. Occlusion checks skip it; the albedo map still sees it. */
const named = (o: THREE.Object3D): string => { const path: string[] = []; for (let p: THREE.Object3D | null = o; p && path.length < 6; p = p.parent) if (p.name) path.push(p.name); return path.join(" < ") || o.type; };
const isPuppetPart = (o: THREE.Object3D | null): boolean => { for (let p = o; p; p = p.parent) if (p.name === "puppet" || p.name === "extra") return true; return false; };
const isAir = (o: THREE.Object3D | null): boolean => { for (let p = o; p; p = p.parent) if (p.name === "atmosphere" || p.name === "gunungan") return true; return false; };

export function runFraming(fixture = "A"): { findings: Finding[]; rows: unknown[] } {
  const scene = PAPER_LAB_SCENES[fixture] as unknown as SceneShape;
  const look = resolvePaperLook();
  const world = createPaperLabWorld(look, fixture);
  const cam = new THREE.PerspectiveCamera(look.camera.fov, 1080 / 1920, 0.05, 120);
  const findings: Finding[] = [];
  const rows: unknown[] = [];
  const ray = new THREE.Raycaster();
  const faceRows: { where: string; e: number; night: boolean; away: boolean }[] = [];
  const visibleChain = (o: THREE.Object3D | null): boolean => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
  for (const p of PAPER_LAB_PROBES) {
    world.update(p.frame, cam);
    world.root.updateMatrixWorld(true);
    cam.updateMatrixWorld(true);
    const shot = scene.shots[Math.min(scene.shots.length - 1, Math.floor(p.frame / scene.segment_frames))];
    const puppet = world.root.getObjectByName("puppet")!;
    const head = world.root.getObjectByName("puppet:head")!;
    const headC = new THREE.Vector3(0, 0.2, 0).applyMatrix4(head.matrixWorld);
    const feet = new THREE.Vector3().setFromMatrixPosition(puppet.matrixWorld);
    const ndcH = headC.clone().project(cam), ndcF = feet.clone().project(cam);
    const where = `${fixture === "A" ? "" : `fixture ${fixture} `}${p.probe} f${p.frame}`;
    if (!Number.isFinite(cam.position.x + cam.position.y + cam.position.z)) findings.push({ code: "PAPER_CAMERA_NAN", where, what: "camera position not finite", fix: "fix scene.json camera" });
    const inFrame = Math.abs(ndcH.x) < 0.88 && Math.abs(ndcH.y) < 0.9 && ndcH.z < 1;
    // wide shots may keep the hero small, but the head must still be in frame
    if (!inFrame) findings.push({ code: "PAPER_HERO_OFFFRAME", where, what: `head NDC (${ndcH.x.toFixed(2)}, ${ndcH.y.toFixed(2)}, z ${ndcH.z.toFixed(2)})`, fix: "re-aim camera.look at the hero or move the cast row" });
    const entries = collectFramingMeshes(world.root, visibleChain, puppet);
    const solidEntries = entries.filter((e) => !isAir(e.m));
    // occlusion: first visible hit along camera -> head centre must belong to the puppet
    ray.set(cam.position, headC.clone().sub(cam.position).normalize());
    ray.far = headC.distanceTo(cam.position) + 0.3;
    const hits = intersectFraming(ray, solidEntries);
    let blocker = "";
    if (hits.length) {
      let isPuppet = false;
      for (let o: THREE.Object3D | null = hits[0].object; o; o = o.parent) if (o === puppet) isPuppet = true;
      if (!isPuppet) blocker = `${hits[0].object.type}@${hits[0].point.toArray().map((x) => x.toFixed(2)).join(",")}`;
    }
    if (blocker) findings.push({ code: "PAPER_HERO_OCCLUDED", where, what: `head hidden by ${blocker}`, fix: "move the camera or the set piece; the hero face must be clear" });
    // facing: puppet forward (+z local) vs direction to camera
    const fwd = new THREE.Vector3(0, 0, 1).transformDirection(puppet.matrixWorld);
    const toCam = cam.position.clone().sub(feet).setY(0).normalize();
    const dot = fwd.setY(0).normalize().dot(toCam);
    const away = shot.cast[0]?.facing === "away";
    if (!away && dot < 0.25) findings.push({ code: "PAPER_FACING", where, what: `hero turned away from camera (dot ${dot.toFixed(2)}) but shot is not facing "away"`, fix: "set yaw toward the camera or declare facing: away" });
    if (away && dot > -0.25) findings.push({ code: "PAPER_FACING", where, what: `shot says facing away but hero faces camera (dot ${dot.toFixed(2)})`, fix: "fix yaw" });
    // per-probe framing contract from scene.json "frame"
    const spec = shot.frame ?? {};
    const pb = ndcBox(puppet, cam);
    const heroH = (Math.min(pb.y1, 1) - Math.max(pb.y0, -1)) / 2;
    // [PAPER_HERO_CROPPED]: the hero may be cut at the bottom (close-ups) but never by the side edges (T012 prep: surau
    // hero half outside the left edge while the head was still "in frame")
    if (pb.x0 < -0.98 || pb.x1 > 0.98) findings.push({ code: "PAPER_HERO_CROPPED", where, what: `hero body cut by the side of the frame (ndc x ${pb.x0.toFixed(2)}..${pb.x1.toFixed(2)})`, fix: "aim the camera so the whole hero width is inside the frame" });
    if (spec.hero_h && (heroH < spec.hero_h[0] || heroH > spec.hero_h[1])) findings.push({ code: "PAPER_HERO_SCALE", where, what: `hero fills ${(heroH * 100).toFixed(0)} % of frame height, band ${spec.hero_h.map((x) => x * 100).join("-")} %`, fix: "move the camera in/out (scene.json camera) until the hero size is in its band" });
    for (const name of spec.whole ?? []) {
      const o = world.root.getObjectByName(name);
      if (!o) { findings.push({ code: "PAPER_SUBJECT_MISSING", where, what: `no object "${name}"`, fix: "name the object in the fixture" }); continue; }
      const nb = ndcBox(o, cam);
      if (nb.x0 < -0.97 || nb.x1 > 0.97 || nb.y0 < -0.97 || nb.y1 > 0.97) findings.push({ code: "PAPER_SUBJECT_CROPPED", where, what: `"${name}" cut by the frame edge (ndc x ${nb.x0.toFixed(2)}..${nb.x1.toFixed(2)}, y ${nb.y0.toFixed(2)}..${nb.y1.toFixed(2)})`, fix: "pull the camera back or move the object; it must be whole" });
    }
    for (const name of spec.subjects ?? []) {
      const o = world.root.getObjectByName(name);
      if (!o) { findings.push({ code: "PAPER_SUBJECT_MISSING", where, what: `no object "${name}"`, fix: "name the object in the fixture" }); continue; }
      const b = new THREE.Box3().setFromObject(o, true);
      const c = b.getCenter(new THREE.Vector3()), h = b.getSize(new THREE.Vector3()).multiplyScalar(0.3);
      let clear = 0, n = 0;
      for (const [dx, dy] of [[0, 0], [-1, -1], [1, -1], [-1, 1], [1, 1]]) {
        const pt = c.clone().add(new THREE.Vector3(dx * h.x, dy * h.y, 0));
        const nd = pt.clone().project(cam);
        n++;
        if (Math.abs(nd.x) > 1 || Math.abs(nd.y) > 1 || nd.z > 1) continue;
        ray.set(cam.position, pt.clone().sub(cam.position).normalize());
        ray.far = pt.distanceTo(cam.position) + 0.5;
        const hh = intersectFraming(ray, solidEntries);
        let mine = false;
        if (hh.length) for (let q: THREE.Object3D | null = hh[0].object; q; q = q.parent) if (q === o) mine = true;
        if (mine) clear++;
      }
      if (clear / n < 0.6) findings.push({ code: "PAPER_SUBJECT_OCCLUDED", where, what: `"${name}" visible at ${clear}/${n} sample points`, fix: "move the camera off the hero's back / the blocker so the subject reads" });
    }
    // [PAPER_VOID_VISIBLE]: rays that hit nothing render as black void (T011: floor ended before the camera)
    // Early-out on first hit sorted by descending volume (floor/backdrop walls hit first -> ~20x faster with identical boolean verdict).
    const byVol = [...entries].sort((a, b) => b.vol - a.vol);
    const voidBuf: THREE.Intersection[] = [];
    let miss = 0, nr = 0;
    for (let j = 0; j < 32; j++) for (let i = 0; i < 18; i++) {
      ray.setFromCamera(new THREE.Vector2(((i + 0.5) / 18) * 2 - 1, 1 - ((j + 0.5) / 32) * 2), cam);
      ray.far = Infinity;
      nr++;
      let anyHit = false;
      for (let k = 0; k < byVol.length; k++) {
        const e = byVol[k];
        if (!ray.ray.intersectsBox(e.box)) continue;
        voidBuf.length = 0;
        e.m.raycast(ray, voidBuf);
        if (voidBuf.length > 0) { anyHit = true; break; }
      }
      if (!anyHit) miss++;
    }
    if (miss / nr > 0.01) findings.push({ code: "PAPER_VOID_VISIBLE", where, what: `${((miss / nr) * 100).toFixed(1)} % of the frame sees no set (black void)`, fix: "extend the floor/backdrop toward and around the camera, or re-aim the camera inside the set" });
    const nFace = new THREE.Vector3(0, 0, 1).transformDirection(head.matrixWorld).setY(0).normalize();
    const faceE = faceLight(world.root, headC, nFace, entries, visibleChain);
    // silhouette moods (wayang): a dark face is the point, IF the glowing kelir is right behind the head on screen
    const sil = !!(shot as { mood?: string }).mood && !!getMood((shot as { mood?: string }).mood!).silhouette;
    if (sil) {
      const dir = headC.clone().sub(cam.position).normalize();
      ray.set(cam.position, dir);
      ray.far = Infinity;
      const behind = intersectFraming(ray, entries, (e) => !isPuppetPart(e.m));
      const first = behind[0]?.object;
      let onKelir = false;
      for (let q: THREE.Object3D | null = first ?? null; q; q = q.parent) if (q.name === "atmos:kelir") onKelir = true;
      if (!onKelir) findings.push({ code: "PAPER_SILHOUETTE_WEAK", where, what: `silhouette mood but the first thing behind the head is "${first?.name || first?.type || "nothing"}", not the glowing kelir (${behind[0] ? named(first!) + ` at ${behind[0].distance.toFixed(2)} m, head at ${headC.distanceTo(cam.position).toFixed(2)} m` : "-"})`, fix: "keep the kelir (mood atmos.kelir) between the cast and the set, or pick a mood that lights the face" });
    }
    faceRows.push({ where, e: faceE, night: shot.time === "night", away: away || sil });
    rows.push({ fixture, probe: p.probe, face_e: +faceE.toFixed(3), void_pct: +((miss / nr) * 100).toFixed(1), hero_h: +heroH.toFixed(2), frame: p.frame, head_ndc: [+ndcH.x.toFixed(2), +ndcH.y.toFixed(2)], feet_ndc: [+ndcF.x.toFixed(2), +ndcF.y.toFixed(2)], head_screen_h: +(Math.abs(new THREE.Vector3(0, 0.4, 0).applyMatrix4(head.matrixWorld).project(cam).y - new THREE.Vector3(0, 0, 0).applyMatrix4(head.matrixWorld).project(cam).y) / 2).toFixed(3), facing_dot: +dot.toFixed(2), blocker });
  }
  world.dispose();
  // [PAPER_FACE_DARK]: a front-facing hero face must get at least 45 % of the median day-probe face light
  const day = faceRows.filter((r) => !r.night && !r.away).map((r) => r.e).sort((a, b) => a - b);
  const ref = day.length ? day[Math.floor(day.length / 2)] : 0;
  for (const r of faceRows) if (!r.away && ref > 0 && r.e < 0.45 * ref) findings.push({ code: "PAPER_FACE_DARK", where: r.where, what: `face light ${r.e.toFixed(2)} = ${((r.e / ref) * 100).toFixed(0)} % of the day median ${ref.toFixed(2)} (floor 45 %)`, fix: "put a practical light in front of the hero (lantern, bulb, window) or turn the hero toward one" });
  if (fixture === "A") findings.push(...faceLayering());
  return { findings, rows };
}

/** Albedo map per probe (no lights, no grade): first visible mesh hit per pixel ray, its material colour (+ emissive).
 * Feeds .agents/skills/style-lab/scripts/albedo_model.py, which is calibrated on real renders and predicts what a
 * set's colours will look like BEFORE a cloud job is spent. */
export function runAlbedo(fixture: string, palette = "model", w = 36, h = 64): { probe: string; frame: number; w: number; h: number; rgb: string[] }[] {
  const look = resolvePaperLook();
  const world = createPaperLabWorld(look, fixture, palette);
  const cam = new THREE.PerspectiveCamera(look.camera.fov, 1080 / 1920, 0.05, 120);
  const ray = new THREE.Raycaster();
  const visibleChain = (o: THREE.Object3D | null): boolean => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
  const out = [];
  for (const p of PAPER_LAB_PROBES) {
    world.update(p.frame, cam);
    world.root.updateMatrixWorld(true);
    cam.updateMatrixWorld(true);
    const meshes: THREE.Object3D[] = [];
    world.root.traverse((o) => { if ((o as THREE.Mesh).isMesh && visibleChain(o)) meshes.push(o); });
    const rgb: string[] = [];
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      ray.setFromCamera(new THREE.Vector2(((i + 0.5) / w) * 2 - 1, 1 - ((j + 0.5) / h) * 2), cam);
      const hit = ray.intersectObjects(meshes, false)[0];
      if (!hit) { rgb.push("000000"); continue; }
      const m = (hit.object as THREE.Mesh).material;
      const mat = (Array.isArray(m) ? m[hit.face?.materialIndex ?? 0] ?? m[0] : m) as THREE.MeshStandardMaterial;
      const c = mat.color ? mat.color.clone() : new THREE.Color(1, 1, 1);
      if (mat.emissive && mat.emissiveIntensity > 0) c.add(mat.emissive.clone().multiplyScalar(Math.min(1, mat.emissiveIntensity * 0.05)));
      rgb.push(new THREE.Color(Math.min(1, c.r), Math.min(1, c.g), Math.min(1, c.b)).getHexString());
    }
    out.push({ probe: p.probe, frame: p.frame, w, h, rgb });
  }
  world.dispose();
  return out;
}

/** [PAPER_FACE_BURIED]: at every extrusion thickness the look file may use, each face cut-out must sit in front of
 * the head disc's front face (in head space). Thicker paper once hid the whole face (T008 edge16). */
export function faceLayering(): Finding[] {
  const out: Finding[] = [];
  for (const ds of [0.5, 1, 1.6, 2, 4]) {
    const w = createPaperLabWorld(resolvePaperLook({ edge: { depth_scale: ds } }));
    w.update(PAPER_LAB_PROBES[0].frame, new THREE.PerspectiveCamera());
    w.root.updateMatrixWorld(true);
    const head = w.root.getObjectByName("puppet:head")!;
    const inv = new THREE.Matrix4().copy(head.matrixWorld).invert();
    // geometry box taken straight into head space (a world AABB of a rotated puppet would inflate it)
    const zFront = (o: THREE.Object3D) => {
      const g = (o as THREE.Mesh).geometry;
      g.computeBoundingBox();
      return g.boundingBox!.clone().applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld)).max.z;
    };
    const disc = head.getObjectByName("puppet:headdisc")!;
    const front = zFront(disc);
    const faces: THREE.Object3D[] = [];
    head.traverse((o) => { if (o.name === "puppet:face") faces.push(o); });
    if (!faces.length) out.push({ code: "PAPER_FACE_BURIED", where: `depth_scale ${ds}`, what: "no face pieces found", fix: "name face cut-outs puppet:face" });

    const buried = faces.filter((f) => zFront(f) <= front + 1e-4).length;
    if (buried) out.push({ code: "PAPER_FACE_BURIED", where: `depth_scale ${ds}`, what: `${buried}/${faces.length} face cut-outs are inside or behind the head disc`, fix: "layer offsets must scale with edge.depth_scale (paperPuppet.ts zk)" });
    w.dispose();
  }
  return out;
}

/** Living paper motion, measured on data (every frame of the fixture, no render):
 *  [PAPER_MOTION_CADENCE] set motion must change only on stop-motion steps that divide 30 fps evenly (2 or 3 frame
 *     holds, never 2-3-2-3 judder) ·
 *  [PAPER_WORLD_STILL] in the held part of every shot (after the pop-up) at least 3 set pieces in frame must move ·
 *  [PAPER_MOTION_JITTER] no set piece may jump more than 4 % of the frame height in one step (outside pop-ups). */
export function runMotion(fixture = "A"): { findings: Finding[]; rows: unknown[] } {
  const scene = PAPER_LAB_SCENES[fixture] as unknown as SceneShape & { fps: number };
  const look = resolvePaperLook();
  const findings: Finding[] = [];
  const rows: unknown[] = [];
  const fpsOut = scene.fps;
  const hold = fpsOut / look.motion.fps;
  if (Math.abs(hold - Math.round(hold)) > 1e-6) findings.push({ code: "PAPER_MOTION_CADENCE", where: `look.motion.fps ${look.motion.fps}`, what: `${fpsOut}/${look.motion.fps} = ${hold.toFixed(2)} frames per drawing: holds alternate ${Math.floor(hold)}-${Math.ceil(hold)} (judder)`, fix: `use a rate that divides ${fpsOut}: 15 (on twos) or 10 (on threes)` });
  const world = createPaperLabWorld(look, fixture);
  const cam = new THREE.PerspectiveCamera(look.camera.fov, 1080 / 1920, 0.05, 120);
  const visibleChain = (o: THREE.Object3D | null): boolean => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
  const tagged: THREE.Object3D[] = [];
  world.root.traverse((o) => { if (o.userData.paperMotion || o.userData.paperPop !== undefined) tagged.push(o); });
  const localCenterOf = new Map<THREE.Object3D, THREE.Vector3>();
  const centre = (o: THREE.Object3D) => {
    let lc = localCenterOf.get(o);
    if (!lc) {
      const inv = new THREE.Matrix4().copy(o.matrixWorld).invert();
      lc = new THREE.Box3().setFromObject(o).getCenter(new THREE.Vector3()).applyMatrix4(inv);
      localCenterOf.set(o, lc);
    }
    return lc.clone().applyMatrix4(o.matrixWorld);
  };
  const seg = scene.segment_frames;
  const total = scene.shots.length * seg;
  let prev: Map<THREE.Object3D, string> | null = null;
  const offStep: number[] = [];
  const keyOf = (o: THREE.Object3D) => o.matrixWorld.elements.map((x) => x.toFixed(5)).join(",");
  for (let f = 0; f < total; f++) {
    world.update(f, cam);
    world.root.updateMatrixWorld(true);
    const cur = new Map<THREE.Object3D, string>();
    for (const o of tagged) cur.set(o, keyOf(o));
    const onStep = Math.abs((f * look.motion.fps) / fpsOut - Math.round((f * look.motion.fps) / fpsOut)) < 1e-6 || Math.floor((f * look.motion.fps) / fpsOut) !== Math.floor(((f - 1) * look.motion.fps) / fpsOut);
    if (prev && f % seg !== 0 && !onStep) for (const o of tagged) if (prev.get(o) !== cur.get(o)) { offStep.push(f); break; }
    prev = cur;
  }
  if (offStep.length) findings.push({ code: "PAPER_MOTION_CADENCE", where: `fixture ${fixture}`, what: `set pieces moved between stop-motion steps at ${offStep.length} frame(s), e.g. ${offStep.slice(0, 5).join(", ")}`, fix: "drive every set motion with stepped() time (src/core/paperMotion.ts)" });
  // per shot: the held part (after pop-ups) must show >= 3 moving set pieces in frame; no big per-step jumps
  for (let i = 0; i < scene.shots.length; i++) {
    const a = i * seg + Math.round(seg * 0.55), b = (i + 1) * seg - 2;
    world.update(a, cam); world.root.updateMatrixWorld(true); cam.updateMatrixWorld(true);
    const inFrame = (o: THREE.Object3D) => { const p = centre(o).project(cam); return visibleChain(o) && Math.abs(p.x) < 1 && Math.abs(p.y) < 1 && p.z < 1; };
    const start = new Map<THREE.Object3D, THREE.Vector3>();
    const seen = new Set<THREE.Object3D>();
    for (const o of tagged) if (inFrame(o)) { start.set(o, o.matrixWorld.clone().elements.slice(0, 16) as unknown as THREE.Vector3); seen.add(o); }
    let maxJump = 0, jumpWho = "";
    const startKeys = new Map<THREE.Object3D, string>();
    for (const o of seen) startKeys.set(o, keyOf(o));
    let last = new Map<THREE.Object3D, THREE.Vector3>();
    for (const o of seen) last.set(o, centre(o).project(cam));
    const moved = new Set<THREE.Object3D>();
    for (let f = a + 1; f <= b; f++) {
      world.update(f, cam); world.root.updateMatrixWorld(true); cam.updateMatrixWorld(true);
      const now = new Map<THREE.Object3D, THREE.Vector3>();
      for (const o of seen) {
        if (keyOf(o) !== startKeys.get(o)) moved.add(o);
        const p = centre(o).project(cam);
        now.set(o, p);
        const d = Math.abs(p.y - last.get(o)!.y) / 2 + Math.abs(p.x - last.get(o)!.x) / 2 * (1080 / 1920);
        if (d > maxJump) { maxJump = d; jumpWho = o.name || o.type; }
      }
      last = now;
    }
    const where = `${fixture === "A" ? "" : `fixture ${fixture} `}shot ${scene.shots[i].id} (${scene.shots[i].probe}) f${a}-${b}`;
    if (moved.size < 3) findings.push({ code: "PAPER_WORLD_STILL", where, what: `only ${moved.size} set piece(s) in frame move in the held part of the shot`, fix: "tag more visible set pieces with animate() (wind sway, rail slide, thread spin, flicker)" });
    if (maxJump > 0.04) findings.push({ code: "PAPER_MOTION_JITTER", where, what: `a set piece (${jumpWho}) jumps ${(maxJump * 100).toFixed(1)} % of the frame height in one step`, fix: "lower its amplitude or lengthen its period" });
    rows.push({ fixture, shot: scene.shots[i].id, probe: scene.shots[i].probe, moving_in_frame: moved.size, tagged_in_frame: seen.size, max_step_jump_pct: +(maxJump * 100).toFixed(2) });
  }
  world.dispose();
  return { findings, rows };
}
export { PAPER_LAB_SCENES } from "./PaperLab";

/** Sound cue sheet for a fixture (src/core/paperSound.ts), from the same world that is filmed. */
export function runCues(fixture = "C"): CueSheet {
  const scene = PAPER_LAB_SCENES[fixture] as unknown as SceneShape & { fps: number; segment_frames: number; places: Record<string, { interior?: boolean }> };
  const look = resolvePaperLook();
  const world = createPaperLabWorld(look, fixture);
  const cam = new THREE.PerspectiveCamera(look.camera.fov, 1080 / 1920, 0.05, 120);
  const seg = scene.segment_frames;
  type S = { place: string; transition: string; mood?: string; cast: { who: string; mode: string }[]; impacts?: { u: number; kind?: "debris" | "confetti"; strength?: number }[] };
  const shots = (scene.shots as unknown as S[]).map((s, i, all) => ({
    start: i * seg, end: (i + 1) * seg, place: s.place, mood: s.mood ?? "hangat_kampung", transition: s.transition,
    interior: !!scene.places[s.place]?.interior, arrived: i > 0 && all[i - 1].place !== s.place,
    walkers: s.cast.filter((c) => c.mode === "walk").map((c) => c.who),
  }));
  const impacts = (scene.shots as unknown as S[]).flatMap((s, i) => (s.impacts ?? []).map((im) => ({ frame: i * seg + Math.round(im.u * (seg - 1)), kind: im.kind ?? "debris", strength: im.strength ?? 1 })));
  const placeRoot = (id: string) => { let g: THREE.Object3D | undefined; world.root.traverse((o) => { if (!g && o.name === `place:${id}`) g = o; }); if (!g) throw new Error(`[PAPER_CUES_PLACE] no group place:${id}`); return g; };
  return buildPaperCues({
    fps: scene.fps, frames: scene.shots.length * seg, motionFps: look.motion.fps, popupStaggerS: look.motion.popup_stagger_s, popupS: look.motion.popup_s,
    shots, impacts, placeRoot,
    frameAt: (f) => { world.update(f, cam); world.root.updateMatrixWorld(true); cam.updateMatrixWorld(true); return cam; },
    actorRoot: (who) => { const r = world.root.getObjectByName(who === "girl" ? "puppet" : "extra"); return r ?? undefined; },
  });
}
