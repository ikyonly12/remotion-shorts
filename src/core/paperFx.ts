// Paper-world FX (phase 7): water, fire, flock, vortex, wind — cut paper on the stop-motion steps.
// Every size, count, speed and colour comes from config/paper_fx.json; this file only knows HOW each effect moves.
// paperAtmos.ts mounts these next to its builtin systems (rain, smoke, lightning, particles ...), so a mood's `atmos`
// weight (or a shot's `fx`) switches them on exactly like drizzle or fireflies. `catalog` resolves the writer's words
// ("api", "kawanan burung") to system ids: resolveFxWords().
import * as THREE from "three";
import fxJson from "../../config/paper_fx.json";
import { circle, ellipse, polygon, type PaperKit } from "./paperWorld";
import type { PaperMood } from "./paperMood";
import { tagRole } from "./paperFrameProbe";

type V3 = [number, number, number];
type Range = [number, number];
export type FxConfig = {
  catalog: Record<string, string[]>;
  builtin: string[];
  systems: {
    water: { layers: number; width_m: number; layer_h_m: number; z_from_focus_m: Range; y_m: number; amp_m: number; slide_m: number; period_s: number; scallops: number; colors: string[]; foam: string };
    fire: { tongues: number; radius_m: number; height_m: Range; offset_from_focus_m: V3; flicker: number[]; colors: string[]; glow: number; light: { color: string; intensity: number; distance: number; decay: number }; logs: string };
    flock: { birds: number; span_m: number; flap_steps: number; depth_behind_focus_m: number; path_m: number; height_above_focus_m: Range; cross_s: number; spread_m: number; color: string };
    vortex: { strips: number; radius_m: Range; height_m: number; turn_s: number; offset_from_focus_m: V3; strip_m: [number, number]; colors: string[] };
    wind: { streaks: number; len_m: Range; speed_m_s: number; box_m: V3; curl: number; color: string; opacity: number };
  };
};
export const FX = fxJson as unknown as FxConfig;
export type FxId = keyof FxConfig["systems"];
export const FX_IDS = Object.keys(FX.systems) as FxId[];

/** "api" / "kawanan burung" / "fire" -> system ids; unknown words throw with the list (an LLM gets the fix in the error). */
export function resolveFxWords(words: string[]): string[] {
  const known = new Set([...FX.builtin, ...FX_IDS]);
  const out: string[] = [];
  for (const w of words) {
    const k = w.trim().toLowerCase().replace(/\s+/g, "_");
    if (FX.catalog[k]) out.push(...FX.catalog[k]);
    else if (known.has(k)) out.push(k);
    else throw new Error(`[PAPER_FX_UNKNOWN] "${w}" — FIX: use one of ${[...Object.keys(FX.catalog), ...known].join(", ")} (config/paper_fx.json)`);
  }
  return [...new Set(out)];
}

export type FxPart = { mesh: THREE.Object3D; base: number[] };
export type FxSystem = { id: FxId; parts: FxPart[]; step: (ts: number, w: number, m: PaperMood, focus: THREE.Vector3, cam: THREE.Camera) => void };

const TAU = Math.PI * 2;
const fract = (x: number) => x - Math.floor(x);
const lerp = (r: Range, k: number) => r[0] + (r[1] - r[0]) * k;
const show = (parts: FxPart[], w: number) => { const n = Math.round(parts.length * Math.max(0, Math.min(1, w))); parts.forEach((p, i) => (p.mesh.visible = i < n)); };
/** camera-facing yaw only (paper cut-outs stand upright, they do not tilt to the lens) */
const faceYaw = (o: THREE.Object3D, cam: THREE.Camera) => { o.rotation.set(0, Math.atan2(cam.position.x - o.position.x, cam.position.z - o.position.z), 0); };
/** view axes on the floor: v = toward the set, side = to the right */
const axes = (focus: THREE.Vector3, cam: THREE.Camera) => {
  const v = new THREE.Vector3().subVectors(focus, cam.position).setY(0);
  if (v.lengthSq() < 1e-8) v.set(0, 0, -1);
  v.normalize();
  return { v, side: new THREE.Vector3(-v.z, 0, v.x) };
};
const placeRel = (o: THREE.Object3D, focus: THREE.Vector3, cam: THREE.Camera, off: V3) => {
  const { v, side } = axes(focus, cam);
  o.position.copy(focus).addScaledVector(side, off[0]).addScaledVector(v, off[2]).setY(off[1]);
};

/** Build every FX system of config/paper_fx.json. r = the atmosphere's seeded random (deterministic renders);
 *  fps = look.motion.fps, the stop-motion step rate (ts arrives already stepped). */
export function buildPaperFx(kit: PaperKit, r: () => number, fps: number, cfg: FxConfig = FX): { systems: FxSystem[]; owned: { dispose: () => void }[] } {
  const owned: { dispose: () => void }[] = [];
  const S = cfg.systems, systems: FxSystem[] = [];
  const N = (n: number) => Array.from({ length: n }, (_, i) => i);

  // ---------------------------------------------------------------- water: layered waves + foam scallops
  {
    const c = S.water;
    const parts: FxPart[] = N(c.layers).map((i) => {
      const g = new THREE.Group();
      const W = c.width_m, H = c.layer_h_m, n = c.scallops;
      // wave strip: flat bottom, scalloped top
      const pts: [number, number][] = [[-W / 2, 0], [W / 2, 0]];
      for (let k = n; k >= 0; k--) { const x = -W / 2 + (W * k) / n; pts.push([x, H + (k % 2 ? 0.06 : 0)]); }
      const strip = kit.extrude(polygon(pts), 0.01, c.colors[i % c.colors.length]);
      g.add(strip);
      for (let k = 0; k < n; k += 2) {
        const f = kit.extrude(ellipse(0.12, 0.035), 0.004, c.foam);
        f.position.set(-W / 2 + (W * k) / n, H + 0.05, 0.012);
        g.add(f);
      }
      return { mesh: g, base: [i, r()] };
    });
    systems.push({ id: "water", parts, step: (ts, w, m, focus, cam) => {
      show(parts, w > 0 ? 1 : 0);
      const { v, side } = axes(focus, cam);
      const yaw = Math.atan2(-v.x, -v.z);
      for (const p of parts) {
        const [i, a] = p.base;
        const k = c.layers > 1 ? i / (c.layers - 1) : 0;
        const ph = TAU * (ts / c.period_s + a + i * 0.27);
        // nearer layers bob higher and slide further; the mood's wind stirs the swell
        const amp = c.amp_m * (0.6 + 0.8 * (1 - k)) * Math.max(0.4, m.motion.wind_mul);
        p.mesh.position.copy(focus).addScaledVector(v, -lerp(c.z_from_focus_m, 1 - k)).addScaledVector(side, Math.sin(ph) * c.slide_m * (i % 2 ? 1 : -1)).setY(c.y_m + amp * (1 + Math.sin(ph * 1.3)) - c.layer_h_m * 0.5 * k);
        p.mesh.rotation.set(0, yaw, 0);
      }
    } });
  }
  // ---------------------------------------------------------------- fire: tongues that swap shape per step + practical
  {
    const c = S.fire;
    const root = new THREE.Group();
    const tongues = N(c.tongues).map((i) => {
      const h = lerp(c.height_m, ((i * 7) % c.tongues) / Math.max(1, c.tongues - 1));
      const wdt = 0.09 + 0.05 * ((i * 3) % 4) / 3;
      const m = kit.extrude(polygon([[-wdt, 0], [wdt, 0], [wdt * 0.5, h * 0.55], [wdt * 0.15, h], [-wdt * 0.35, h * 0.6]]), 0.006, c.colors[i % c.colors.length], { emissive: c.colors[i % c.colors.length], emissiveIntensity: c.glow });
      const a = (i / c.tongues) * TAU;
      m.position.set(Math.cos(a) * c.radius_m * 0.5, 0.05, Math.sin(a) * c.radius_m * 0.5);
      root.add(m);
      return m;
    });
    for (let k = 0; k < 3; k++) {
      const log = kit.extrude(polygon([[-c.radius_m, -0.04], [c.radius_m, -0.04], [c.radius_m, 0.04], [-c.radius_m, 0.04]]), 0.08, c.logs);
      log.rotation.y = (k / 3) * Math.PI;
      root.add(log);
    }
    const light = new THREE.PointLight(c.light.color, 0, c.light.distance, c.light.decay);
    light.position.y = c.height_m[1] * 0.7;
    tagRole(light, "practical");
    root.add(light);
    const parts: FxPart[] = [{ mesh: root, base: [] }];
    systems.push({ id: "fire", parts, step: (ts, w, m, focus, cam) => {
      root.visible = w > 0.01;
      placeRel(root, focus, cam, c.offset_from_focus_m);
      const step = Math.round(ts * fps);
      tongues.forEach((t, i) => {
        const fl = c.flicker[(step + i * 2) % c.flicker.length];
        t.scale.set(1 + 0.15 * (fl - 1), fl * Math.max(0.3, w), 1);
        faceYaw(t, cam);
      });
      const breathe = c.flicker[step % c.flicker.length];
      light.intensity = c.light.intensity * w * breathe * (0.6 + 0.4 * m.motion.flicker_mul);
    } });
  }
  // ---------------------------------------------------------------- flock: birds wheeling, wings on the steps
  {
    const c = S.flock;
    const parts: FxPart[] = N(c.birds).map((i) => {
      const g = new THREE.Group();
      const s = c.span_m / 2;
      const wingL = kit.extrude(polygon([[0, 0], [-s, s * 0.35], [-s * 0.55, -s * 0.05]]), 0.002, c.color);
      const wingR = kit.extrude(polygon([[0, 0], [s, s * 0.35], [s * 0.55, -s * 0.05]]), 0.002, c.color);
      const body = kit.extrude(ellipse(s * 0.3, s * 0.08), 0.004, c.color);
      g.add(body, wingL, wingR);
      return { mesh: g, base: [i, r(), r(), r()] };
    });
    systems.push({ id: "flock", parts, step: (ts, w, _m, focus, cam) => {
      show(parts, w);
      const { v, side } = axes(focus, cam);
      const yaw = Math.atan2(side.x, side.z);
      for (const p of parts) {
        const [i, a, b] = p.base;
        // loose V crossing the view behind the focus; rank 0 leads, the rest trail on alternate sides; wraps round
        const rank = Math.ceil(i / 2);
        const lead = fract(ts / c.cross_s) * c.path_m - c.path_m / 2;
        const x = ((lead - rank * c.spread_m * 1.6 + c.path_m * 1.5) % c.path_m) - c.path_m / 2;
        const depth = c.depth_behind_focus_m + (i % 2 ? 1 : -1) * rank * c.spread_m;
        p.mesh.position.copy(focus).addScaledVector(v, depth).addScaledVector(side, x).setY(focus.y + lerp(c.height_above_focus_m, a) + 0.12 * Math.sin(TAU * (ts * 0.4 + b)));
        p.mesh.rotation.set(0, yaw, 0);
        const flap = (Math.round(ts * fps) + i) % c.flap_steps;
        const up = [0.7, 0.2, -0.5, 0.2][flap % 4];
        (p.mesh.children[1] as THREE.Object3D).rotation.z = up;
        (p.mesh.children[2] as THREE.Object3D).rotation.z = -up;
      }
    } });
  }
  // ---------------------------------------------------------------- vortex: strips spiralling around a centre
  {
    const c = S.vortex;
    const root = new THREE.Group();
    const parts: FxPart[] = N(c.strips).map((i) => {
      const m = kit.extrude(polygon([[-c.strip_m[0] / 2, -c.strip_m[1] / 2], [c.strip_m[0] / 2, -c.strip_m[1] / 2], [c.strip_m[0] / 2, c.strip_m[1] / 2], [-c.strip_m[0] / 2, c.strip_m[1] / 2]]), 0.002, c.colors[i % c.colors.length]);
      root.add(m);
      return { mesh: m, base: [i / c.strips, r()] };
    });
    const centre = kit.extrude(circle(0.06), 0.004, c.colors[c.colors.length - 1]);
    root.add(centre);
    systems.push({ id: "vortex", parts: [{ mesh: root, base: [] }], step: (ts, w, m, focus, cam) => {
      root.visible = w > 0.01;
      placeRel(root, focus, cam, c.offset_from_focus_m);
      show(parts, w);
      for (const p of parts) {
        const [u, a] = p.base;
        // inner strips turn faster (a whirl, not a carousel) and climb; spin follows the mood's wind
        const k = fract(u + ts / (c.turn_s * 3));
        const rad = lerp(c.radius_m, k);
        const ang = TAU * (u * 3 + (ts / c.turn_s) * (c.radius_m[1] / rad) * 0.5 * Math.max(0.5, m.motion.wind_mul)) + a;
        p.mesh.position.set(rad * Math.cos(ang), c.height_m * (1 - k) * 0.9 + 0.05, rad * Math.sin(ang));
        p.mesh.rotation.set(0.4, -ang, 0.3 * Math.sin(ang * 2));
      }
    } });
  }
  // ---------------------------------------------------------------- wind: curled streaks sweeping across
  {
    const c = S.wind;
    const parts: FxPart[] = N(c.streaks).map((i) => {
      const len = lerp(c.len_m, r());
      const pts: [number, number][] = [];
      for (let k = 0; k <= 8; k++) pts.push([(k / 8) * len, c.curl * 0.2 * Math.sin((k / 8) * Math.PI * 1.6)]);
      for (let k = 8; k >= 0; k--) pts.push([(k / 8) * len, c.curl * 0.2 * Math.sin((k / 8) * Math.PI * 1.6) + 0.018]);
      const mat = new THREE.MeshBasicMaterial({ color: c.color, transparent: true, opacity: c.opacity, depthWrite: false, side: THREE.DoubleSide });
      owned.push(mat);
      const geo = new THREE.ShapeGeometry(polygon(pts));
      owned.push(geo);
      return { mesh: new THREE.Mesh(geo, mat), base: [r() * c.box_m[1], r() * c.box_m[2] - c.box_m[2] / 2, r(), i] };
    });
    systems.push({ id: "wind", parts, step: (ts, w, m, focus, cam) => {
      show(parts, w * Math.min(1, 0.5 + 0.5 * m.motion.wind_mul));
      const { v, side } = axes(focus, cam);
      for (const p of parts) {
        const [y, z, ph] = p.base;
        const u = fract(ph + (ts * c.speed_m_s * Math.max(0.3, m.motion.wind_mul)) / c.box_m[0]);
        p.mesh.position.copy(focus).addScaledVector(side, (u - 0.5) * c.box_m[0]).addScaledVector(v, z).setY(0.4 + y);
        faceYaw(p.mesh, cam);
      }
    } });
  }
  // stop-motion: a system is re-posed only when the stepped clock moves (the camera glides every frame, the paper
  // does not), so nothing slides inside a held drawing
  for (const sys of systems) {
    const inner = sys.step;
    let last = NaN, lastW = NaN;
    sys.step = (ts, w, m, focus, cam) => { if (ts === last && w === lastW) return; last = ts; lastW = w; inner(ts, w, m, focus, cam); };
  }
  return { systems, owned };
}
