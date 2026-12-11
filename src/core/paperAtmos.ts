// Paper-world ATMOSPHERE kit: the air of the diorama, made of the same paper as the set (never realistic VFX).
// Every system lives in a box around the shot's focus, moves STEPPED at look.motion.fps (stop-motion, like the set),
// is deterministic (seeded, no Math.random) and is switched/thinned by the current mood's `atmos` weights
// (config/paper_moods.json) — so the mood alone decides whether it drizzles, fireflies blink or embers rise.
//   dust_motes  paper flecks drifting in the light          leaves   falling leaves, tumbling
//   petals      kamboja (frangipani) petals, slow spirals   fireflies punched-hole lights, wandering + blinking
//   mist_low    vellum strips sliding along the ground       embers   orange flecks rising and wiggling
//   smoke       grey paper curls rising and growing          rain / rain_light  paper strips on the wind + splash rings
//   lightning   a cut-paper bolt in the sky + cold flash     kelir    wayang screen glowing behind the cast (blencong flicker)
//   rays        cut-paper god-rays fanning from behind       confetti coloured paper raining + fluttering
//   water / fire / flock / vortex / wind  phase 7 FX, numbers in config/paper_fx.json (src/core/paperFx.ts)
// plus haze (vellum layers between the cast and the far set, density/colour from mood.haze) and impact bursts.
import * as THREE from "three";
import { circle, ellipse, polygon, ring, rng, star, type PaperKit, type PaperLook } from "./paperWorld";
import { stepped } from "./paperMotion";
import { lightningAt, type AtmosKind, type PaperMood } from "./paperMood";
import { PAL } from "./paperStylePack";
import { buildPaperFx } from "./paperFx";
import { tagRole } from "./paperFrameProbe";
const ATM = PAL.atmos;

export type Impact = { t: number; pos: [number, number, number]; kind?: "debris" | "confetti"; strength?: number };
export type AtmosFrame = { flash: number; flashColor: string; kelir: number };
export type Atmosphere = {
  group: THREE.Group;
  /** t = scene seconds (unstepped), focus = the shot's look target */
  update: (t: number, mood: PaperMood, cam: THREE.Camera, focus: THREE.Vector3) => AtmosFrame;
  /** counts of visible pieces per system at the last update (for the gates) */
  visible: () => Record<string, number>;
  dispose: () => void;
};

type P = { mesh: THREE.Object3D; base: number[] };
export const KELIR_BEHIND_M = 1.4;
const TAU = Math.PI * 2;
const fract = (x: number) => x - Math.floor(x);

export function createAtmosphere(kit: PaperKit, look: PaperLook, opts: { seed?: number; impacts?: Impact[] } = {}): Atmosphere {
  const r = rng(opts.seed ?? 4242);
  const group = new THREE.Group();
  group.name = "atmosphere";
  // the air is alive: probes count its moving pieces as fx ([PAPER_DEAD_WORLD] needs movers in frame)
  tagRole(group, "fx");
  const owned: { dispose: () => void }[] = [];
  const systems: Record<string, { root: THREE.Group; parts: P[]; step: (ts: number, w: number, m: PaperMood, focus: THREE.Vector3, cam: THREE.Camera) => void }> = {};
  const add = (id: string, parts: P[], step: (typeof systems)[string]["step"]) => {
    const root = new THREE.Group();
    root.name = `atmos:${id}`;
    for (const p of parts) { p.mesh.traverse((o) => { o.castShadow = false; o.receiveShadow = false; }); root.add(p.mesh); }
    group.add(root);
    systems[id] = { root, parts, step };
  };
  const flat = (w: number, h: number) => { const g = new THREE.PlaneGeometry(w, h); owned.push(g); return g; };
  const unlit = (color: string, opacity = 1, map = true) => {
    const m = new THREE.MeshBasicMaterial({ color, transparent: opacity < 1, opacity, depthWrite: opacity >= 1, side: THREE.DoubleSide, map: map ? (kit.face(color).map ?? null) : null });
    owned.push(m);
    return m;
  };
  const glow = (color: string) => kit.face(color, { emissive: color, emissiveIntensity: 2.2, side: THREE.DoubleSide });
  const N = (base: number) => Array.from({ length: base }, (_, i) => i);
  const show = (parts: P[], w: number) => { const n = Math.round(parts.length * Math.max(0, Math.min(1, w))); parts.forEach((p, i) => (p.mesh.visible = i < n)); };
  const wind = (m: PaperMood) => m.motion.wind_mul;

  // ---------------------------------------------------------------- dust motes: drifting flecks, catch the light
  {
    const g = flat(0.035, 0.035), mat = kit.face(ATM.dust_mote, { emissive: ATM.dust_mote, emissiveIntensity: 0.6, side: THREE.DoubleSide });
    const parts = N(40).map(() => ({ mesh: new THREE.Mesh(g, mat), base: [r() * 6 - 3, r() * 2.6 + 0.2, r() * 3 - 1.5, r(), r()] }));
    add("dust_motes", parts, (ts, w, m, f) => {
      show(parts, w);
      for (const p of parts) {
        const [x, y, z, a, b] = p.base;
        p.mesh.position.set(f.x + x + 0.25 * Math.sin(TAU * (ts * 0.07 + a)) + 0.3 * wind(m) * Math.sin(TAU * (ts * 0.05 + b)), f.y - 0.8 + y + 0.15 * Math.sin(TAU * (ts * 0.11 + b)), f.z + z);
        p.mesh.rotation.set(ts * 1.3 + a * 6, ts * 0.9 + b * 6, 0);
      }
    });
  }
  // ---------------------------------------------------------------- falling things: leaves, petals, confetti
  const faller = (id: string, n: number, make: (i: number) => THREE.Object3D, box: [number, number, number], speed: number, tumble: number) => {
    const parts = N(n).map((i) => ({ mesh: make(i), base: [r() * box[0] - box[0] / 2, r(), r() * box[2] - box[2] / 2, r(), r()] }));
    add(id, parts, (ts, w, m, f) => {
      show(parts, w);
      for (const p of parts) {
        const [x, ph, z, a, b] = p.base;
        const y = box[1] * (1 - fract(ph + (ts * speed) / box[1]));
        const sx = 0.35 * Math.sin(TAU * (ts * 0.4 + a)) + 0.4 * wind(m) * (1 - y / box[1]);
        p.mesh.position.set(f.x + x + sx, f.y - 0.9 + y, f.z + z + 0.2 * Math.cos(TAU * (ts * 0.3 + b)));
        p.mesh.rotation.set(tumble * Math.sin(TAU * (ts * 0.5 + a)), TAU * (ts * 0.2 + b), tumble * Math.cos(TAU * (ts * 0.45 + b)));
      }
    });
  };
  const LEAF = ATM.leaves;
  faller("leaves", 14, (i) => kit.extrude(ellipse(0.07, 0.035), 0.004, LEAF[i % 4]), [8, 5, 5], 0.55, 1.4);
  faller("petals", 16, (i) => {
    const gq = new THREE.Group();
    gq.add(kit.extrude(star(5, 0.06, 0.03), 0.003, ATM.petals[i % 3 ? 1 : 0]));
    const c = kit.extrude(circle(0.018), 0.004, ATM.coin);
    c.position.z = 0.003;
    gq.add(c);
    return gq;
  }, [7, 4.5, 5], 0.32, 0.9);
  const CONF = ATM.confetti;
  faller("confetti", 60, (i) => kit.extrude(polygon([[-0.03, -0.018], [0.03, -0.018], [0.03, 0.018], [-0.03, 0.018]]), 0.002, CONF[i % CONF.length]), [6, 4, 4], 0.9, 2.6);

  // ---------------------------------------------------------------- fireflies: punched holes of light, wandering, blinking
  {
    const g = flat(0.04, 0.04), mat = glow(ATM.firefly);
    const parts = N(24).map(() => ({ mesh: new THREE.Mesh(g, mat), base: [r() * 7 - 3.5, r() * 2.2 + 0.2, r() * 4 - 2, r(), r(), r()] }));
    add("fireflies", parts, (ts, w, _m, f, cam) => {
      show(parts, w);
      for (const p of parts) {
        const [x, y, z, a, b, c] = p.base;
        p.mesh.position.set(f.x + x + 0.5 * Math.sin(TAU * (ts * 0.13 + a)), f.y - 0.6 + y + 0.25 * Math.sin(TAU * (ts * 0.21 + b)), f.z + z + 0.4 * Math.cos(TAU * (ts * 0.17 + c)));
        p.mesh.quaternion.copy(cam.quaternion);
        // blink: on most of the time, off for a step or two, each on its own clock
        const on = fract(ts * (0.35 + 0.3 * a) + c) < 0.78;
        p.mesh.scale.setScalar(on ? 1 : 0.001);
      }
    });
  }
  // ---------------------------------------------------------------- low mist: vellum strips sliding along the floor
  {
    const parts = N(4).map((i) => ({ mesh: new THREE.Mesh(flat(9, 0.55), unlit(ATM.mist, 0.32)), base: [i, r()] }));
    add("mist_low", parts, (ts, w, m, f, cam) => {
      show(parts, w > 0 ? 1 : 0);
      for (const p of parts) {
        const [i, a] = p.base;
        const mat = (p.mesh as THREE.Mesh).material as THREE.MeshBasicMaterial;
        mat.color.set(m.haze.color);
        mat.opacity = 0.26 * w;
        p.mesh.position.set(f.x + 0.6 * Math.sin(TAU * (ts / 9 + a)) * (i % 2 ? 1 : -1), 0.12 + i * 0.1, f.z - 0.6 - i * 1.1);
        p.mesh.quaternion.copy(cam.quaternion);
      }
    });
  }
  // ---------------------------------------------------------------- embers: rising orange flecks
  {
    const g = flat(0.03, 0.03), mats = ATM.embers.map((c) => glow(c));
    const parts = N(30).map((i) => ({ mesh: new THREE.Mesh(g, mats[i % 3]), base: [r() * 5 - 2.5, r(), r() * 3 - 1.5, r()] }));
    add("embers", parts, (ts, w, m, f, cam) => {
      show(parts, w);
      for (const p of parts) {
        const [x, ph, z, a] = p.base;
        const u = fract(ph + ts * 0.28);
        p.mesh.position.set(f.x + x + 0.25 * Math.sin(TAU * (ts * 0.9 + a)) + 0.6 * u * wind(m), f.y - 0.9 + u * 3.6, f.z + z);
        p.mesh.quaternion.copy(cam.quaternion);
        p.mesh.rotateZ(TAU * a + ts * 3);
        p.mesh.scale.setScalar(Math.max(0.001, 1 - u));
      }
    });
  }
  // ---------------------------------------------------------------- smoke: grey paper curls rising and growing
  {
    const parts = N(8).map(() => ({ mesh: kit.extrude(ring(0.12, 0.19), 0.004, ATM.smoke), base: [r() * 3 - 1.5, r(), r() * 2 - 2, r()] }));
    add("smoke", parts, (ts, w, m, f, cam) => {
      show(parts, w);
      for (const p of parts) {
        const [x, ph, z, a] = p.base;
        const u = fract(ph + ts * 0.12);
        p.mesh.position.set(f.x + x + u * 0.9 * wind(m), f.y - 0.3 + u * 3, f.z + z);
        p.mesh.quaternion.copy(cam.quaternion);
        p.mesh.rotateZ(TAU * (a + u * 0.3));
        p.mesh.scale.setScalar(Math.max(0.001, 0.6 + u * 1.6) * (u > 0.85 ? (1 - u) / 0.15 : 1));
      }
    });
  }
  // ---------------------------------------------------------------- rain: paper strips on the wind, splash rings on the floor
  const rainSystem = (id: string, n: number, len: number, speed: number) => {
    const g = flat(0.012, len), mat = unlit(ATM.rain, 0.75, false);
    const parts = N(n).map(() => ({ mesh: new THREE.Mesh(g, mat), base: [r() * 7 - 3.5, r(), r() * 5 - 2.5] }));
    const rg = new THREE.RingGeometry(0.03, 0.05, 16);
    owned.push(rg);
    const rmat = unlit(ATM.splash, 0.6, false);
    const splash = N(Math.round(n / 8)).map(() => ({ mesh: new THREE.Mesh(rg, rmat), base: [r() * 5 - 2.5, r() * 3 - 1.5, r()] }));
    add(id, [...parts, ...splash], (ts, w, m, f, cam) => {
      show(parts, w);
      show(splash, w);
      const H = 4.5, slant = 0.18 * wind(m);
      for (const p of parts) {
        const [x, ph, z] = p.base;
        const u = fract(ph + (ts * speed) / H);
        p.mesh.position.set(f.x + x + slant * (1 - u) * H, H * (1 - u), f.z + z);
        p.mesh.quaternion.copy(cam.quaternion);
        p.mesh.rotateZ(-Math.atan(slant));
      }
      for (const p of splash) {
        const [x, z, a] = p.base;
        const u = fract(a + ts * 1.7);
        p.mesh.position.set(f.x + x, 0.012, f.z + z);
        p.mesh.rotation.set(-Math.PI / 2, 0, 0);
        p.mesh.scale.setScalar(0.4 + u * 1.8);
      }
    });
  };
  rainSystem("rain", 140, 0.32, 9);
  rainSystem("rain_light", 50, 0.2, 5);

  // ---------------------------------------------------------------- lightning bolt (cut paper) in the sky
  {
    const bolt = kit.extrude(polygon([[0, 0], [0.35, -0.9], [0.12, -0.9], [0.5, -2], [-0.05, -0.8], [0.15, -0.8], [-0.2, 0]]), 0.01, ATM.bolt, { emissive: ATM.bolt_glow, emissiveIntensity: 3 });
    const parts = [{ mesh: bolt, base: [] as number[] }];
    add("lightning", parts, () => undefined);
  }
  // ---------------------------------------------------------------- kelir: the wayang screen behind the cast
  {
    const scr = new THREE.Mesh(flat(14, 9), kit.face(ATM.kelir, { emissive: ATM.kelir_glow, emissiveIntensity: 1.6, side: THREE.DoubleSide }));
    // a gunungan-free plain screen with a dark wooden frame bar along the bottom (the gedebog banana-trunk rail)
    const rail = kit.extrude(polygon([[-7, 0], [7, 0], [7, 0.35], [-7, 0.35]]), 0.2, ATM.kelir_rail);
    rail.position.y = -4.5;
    const kel = new THREE.Group();
    kel.add(scr, rail);
    const parts = [{ mesh: kel, base: [] as number[] }];
    add("kelir", parts, () => undefined);
  }
  // ---------------------------------------------------------------- god-rays: cut-paper strips fanning down from behind
  {
    const parts = N(7).map((i) => {
      const m = new THREE.Mesh(new THREE.ShapeGeometry(polygon([[-0.05, 0], [0.05, 0], [0.45, -7], [-0.45, -7]])), unlit(ATM.god_ray, 0.22));
      owned.push(m.geometry);
      return { mesh: m, base: [i] };
    });
    add("rays", parts, (ts, w, m, f, cam) => {
      show(parts, w > 0 ? 1 : 0);
      const v = new THREE.Vector3().subVectors(f, cam.position).setY(0).normalize();
      const side = new THREE.Vector3(-v.z, 0, v.x);
      for (const p of parts) {
        const i = p.base[0];
        ((p.mesh as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = 0.2 * w;
        (((p.mesh as THREE.Mesh).material as THREE.MeshBasicMaterial).color).set(m.back.color);
        p.mesh.position.copy(f).addScaledVector(v, 3).addScaledVector(side, (i - 3) * 0.55).setY(f.y + 5.5);
        p.mesh.quaternion.copy(cam.quaternion);
        p.mesh.rotateZ((i - 3) * 0.12 + 0.05 * Math.sin(TAU * (ts / 5 + i * 0.13)));
      }
    });
  }
  // ---------------------------------------------------------------- haze: vellum layers between the cast and the far set
  const haze = [4, 8, 14].map((d, i) => {
    const m = new THREE.Mesh(flat(60, 30), unlit(ATM.haze, 0.1, false));
    m.renderOrder = -1 - i;
    group.add(m);
    return { m, d, k: [0.1, 0.18, 0.28][i] };
  });
  // ---------------------------------------------------------------- impact bursts (debris / confetti) at scripted times
  const bursts = (opts.impacts ?? []).map((imp, bi) => {
    const cols = imp.kind === "confetti" ? CONF : ATM.debris;
    const pieces = N(Math.round(22 * (imp.strength ?? 1))).map((i) => {
      const s = 0.03 + r() * 0.05;
      const mesh = kit.extrude(polygon([[-s, -s * 0.6], [s, -s * 0.2], [s * 0.3, s]]), 0.003, cols[i % cols.length]);
      const a = r() * TAU, el = 0.3 + r() * 1.1, sp = 2 + r() * 3;
      return { mesh, base: [Math.cos(a) * Math.cos(el) * sp, Math.sin(el) * sp, Math.sin(a) * Math.cos(el) * sp, r() * 10] };
    });
    add(`burst_${bi}`, pieces, (ts) => {
      const dt = ts - imp.t;
      const on = dt >= 0 && dt < 1.4;
      for (const p of pieces) {
        p.mesh.visible = on;
        if (!on) continue;
        const [vx, vy, vz, sp] = p.base;
        p.mesh.position.set(imp.pos[0] + vx * dt, Math.max(0.01, imp.pos[1] + vy * dt - 4.9 * dt * dt), imp.pos[2] + vz * dt);
        p.mesh.rotation.set(sp * dt * 3, sp * dt * 2, sp * dt);
      }
    });
    return imp;
  });
  // ---------------------------------------------------------------- phase 7 FX (built after the bursts so their seeded layout is unchanged)
  {
    const fx = buildPaperFx(kit, r, look.motion.fps);
    for (const s of fx.systems) add(s.id, s.parts, s.step);
    owned.push(...fx.owned);
  }

  let lastVisible: Record<string, number> = {};
  const update: Atmosphere["update"] = (t, mood, cam, focus) => {
    const ts = stepped(t, look.motion.fps);
    const w = (k: AtmosKind) => mood.atmos[k] ?? 0;
    for (const [id, s] of Object.entries(systems)) {
      const weight = id.startsWith("burst_") ? 1 : w(id as AtmosKind);
      s.root.visible = weight > 0.01 || id.startsWith("burst_");
      if (s.root.visible) s.step(ts, weight, mood, focus, cam);
    }
    // haze layers face the camera behind the focus
    const v = new THREE.Vector3().subVectors(focus, cam.position).normalize();
    for (const h of haze) {
      const mat = h.m.material as THREE.MeshBasicMaterial;
      mat.color.set(mood.haze.color);
      mat.opacity = h.k * mood.haze.density;
      h.m.visible = mood.haze.density > 0.02;
      h.m.position.copy(focus).addScaledVector(v, h.d);
      h.m.quaternion.copy(cam.quaternion);
    }
    // lightning: bolt high behind the focus while the flash is up
    const fl = lightningAt(t, w("lightning"));
    const bolt = systems.lightning.parts[0].mesh;
    bolt.visible = fl > 0.7;
    bolt.position.copy(focus).addScaledVector(v, 10).setY(focus.y + 6);
    bolt.quaternion.copy(cam.quaternion);
    bolt.scale.setScalar(2.2);
    // kelir: KELIR_BEHIND_M behind the focus (just behind the cast, IN FRONT of the set: at 3.2 m it fell behind the
    // pasar-malam backdrop -> [PAPER_SILHOUETTE_WEAK]); facing the camera; the blencong oil lamp flickers it (stepped)
    const kw = w("kelir");
    const kel = systems.kelir.parts[0].mesh;
    kel.position.copy(focus).addScaledVector(v, KELIR_BEHIND_M).setY(focus.y + 1.6);
    kel.quaternion.copy(cam.quaternion);
    const scr = (kel.children[0] as THREE.Mesh).material as THREE.MeshStandardMaterial;
    const flick = 1 - 0.22 * fract(Math.sin(Math.round(ts * look.motion.fps) * 12.9898) * 43758.5453) * mood.motion.flicker_mul;
    scr.emissiveIntensity = 1.6 * kw * flick;
    lastVisible = Object.fromEntries(Object.entries(systems).map(([id, s]) => [id, s.root.visible ? s.parts.filter((p) => p.mesh.visible).length : 0]));
    void bursts;
    return { flash: fl * 0.85, flashColor: ATM.flash, kelir: kw * flick };
  };
  return {
    group, update,
    visible: () => lastVisible,
    dispose: () => owned.forEach((o) => o.dispose()),
  };
}
