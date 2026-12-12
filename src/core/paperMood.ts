// Paper-world MOOD engine. A story declares a mood per shot (config/paper_moods.json); the mood drives light, haze,
// grade, how hard the paper world moves, which atmosphere lives in it (paperAtmos.ts), the camera's pace and the
// sound bed (paperSound.ts) — all from ONE number set, so picture and sound cannot disagree.
// Moods are RELATIVE to the locked look: *_mul scale the look, colours replace, tint adds to the grade.
// Light direction is relative to the shot's view (az 0 = from the camera side, 180 = from behind the subject), fixed
// per shot from the camera's START position so shadows do not swim while the camera moves.
// Gate: scripts/qa_paper_mood.mjs ([PAPER_MOOD_*] — curve shape, unknown ids, time mismatch, whiplash cuts).
import * as THREE from "three";
import moodsJson from "../../config/paper_moods.json";
import type { PaperLook, PaperLights } from "./paperWorld";
import { PAL } from "./paperStylePack";

export type AtmosKind = "dust_motes" | "leaves" | "petals" | "fireflies" | "mist_low" | "embers" | "smoke" | "rain" | "rain_light" | "lightning" | "kelir" | "rays" | "confetti"
  // phase 7 FX (src/core/paperFx.ts, config/paper_fx.json)
  | "water" | "fire" | "flock" | "vortex" | "wind";
export type PaperMood = {
  label: string;
  /** the cast reads as silhouettes against a glowing screen (wayang); gate [PAPER_SILHOUETTE_WEAK] replaces [PAPER_FACE_DARK] */
  silhouette?: boolean;
  energy: number;
  valence: number;
  time: ("day" | "night")[];
  key: { color: string; mul: number; az_deg: number; el_deg: number };
  fill: { sky: string; ground: string; mul: number };
  back: { color: string; intensity: number };
  haze: { color: string; density: number };
  /** lift_mul scales the look's black lift (grade.lift): 0 = true blacks, 1 = the look's milky paper floor (default) */
  grade: { exposure_mul: number; sat_mul: number; tint: number[]; contrast: number; vignette: number; lift_mul?: number };
  practical_mul: number;
  motion: { wind_mul: number; idle_mul: number; flicker_mul: number };
  atmos: Partial<Record<AtmosKind, number>>;
  camera: { speed_mul: number; shake: number };
  /** bed[0] leads, the rest sit 6 dB under it; enter = stinger when the story enters this mood */
  sound: { bed: string[]; bed_db: number; enter?: string };
};
type MoodFile = { version: string; blend_s: number; moods: Record<string, PaperMood> };
export const MOODS = moodsJson as unknown as MoodFile;
export const MOOD_IDS = Object.keys(MOODS.moods);

export function getMood(id: string): PaperMood {
  const m = MOODS.moods[id];
  if (!m) throw new Error(`[PAPER_MOOD_UNKNOWN] mood "${id}" is not in config/paper_moods.json — FIX: use one of ${MOOD_IDS.join(", ")}`);
  return m;
}

// ---------------------------------------------------------------- blending
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const ca = new THREE.Color(), cb = new THREE.Color();
const lerpHex = (a: string, b: string, k: number) => "#" + ca.set(a).lerp(cb.set(b), k).getHexString();
/** Smooth mix of two moods (k 0 = a, 1 = b). Atmosphere weights cross-fade; the sound bed switches at k 0.5 (the mixer cross-fades it). */
export function blendMood(a: PaperMood, b: PaperMood, k: number): PaperMood {
  if (k <= 0) return a;
  if (k >= 1) return b;
  const atmos: PaperMood["atmos"] = {};
  for (const id of new Set([...Object.keys(a.atmos), ...Object.keys(b.atmos)]) as Set<AtmosKind>) atmos[id] = lerp(a.atmos[id] ?? 0, b.atmos[id] ?? 0, k);
  // light direction: blend the az the short way round
  let daz = b.key.az_deg - a.key.az_deg;
  daz = ((daz + 540) % 360) - 180;
  return {
    label: k < 0.5 ? a.label : b.label, energy: lerp(a.energy, b.energy, k), valence: lerp(a.valence, b.valence, k), time: b.time,
    key: { color: lerpHex(a.key.color, b.key.color, k), mul: lerp(a.key.mul, b.key.mul, k), az_deg: a.key.az_deg + daz * k, el_deg: lerp(a.key.el_deg, b.key.el_deg, k) },
    fill: { sky: lerpHex(a.fill.sky, b.fill.sky, k), ground: lerpHex(a.fill.ground, b.fill.ground, k), mul: lerp(a.fill.mul, b.fill.mul, k) },
    back: { color: lerpHex(a.back.color, b.back.color, k), intensity: lerp(a.back.intensity, b.back.intensity, k) },
    haze: { color: lerpHex(a.haze.color, b.haze.color, k), density: lerp(a.haze.density, b.haze.density, k) },
    grade: {
      exposure_mul: lerp(a.grade.exposure_mul, b.grade.exposure_mul, k), sat_mul: lerp(a.grade.sat_mul, b.grade.sat_mul, k),
      tint: a.grade.tint.map((v, i) => lerp(v, b.grade.tint[i], k)), contrast: lerp(a.grade.contrast, b.grade.contrast, k), vignette: lerp(a.grade.vignette, b.grade.vignette, k),
      lift_mul: lerp(a.grade.lift_mul ?? 1, b.grade.lift_mul ?? 1, k),
    },
    practical_mul: lerp(a.practical_mul, b.practical_mul, k),
    motion: { wind_mul: lerp(a.motion.wind_mul, b.motion.wind_mul, k), idle_mul: lerp(a.motion.idle_mul, b.motion.idle_mul, k), flicker_mul: lerp(a.motion.flicker_mul, b.motion.flicker_mul, k) },
    atmos,
    camera: { speed_mul: lerp(a.camera.speed_mul, b.camera.speed_mul, k), shake: lerp(a.camera.shake, b.camera.shake, k) },
    sound: k < 0.5 ? a.sound : b.sound,
  };
}

export type MoodKey = { frame: number; mood: string; snap?: boolean };
const smooth = (x: number) => x * x * (3 - 2 * x);
/** The mood at a frame: the latest key, eased in from the one before over blend_s (snap = a deliberate hard change, e.g. lightning or a scare). */
export function moodAtFrame(keys: MoodKey[], frame: number, fps: number, blend_s = MOODS.blend_s): PaperMood {
  let i = -1;
  for (let j = 0; j < keys.length; j++) if (keys[j].frame <= frame) i = j;
  if (i < 0) return getMood(keys[0].mood);
  const cur = getMood(keys[i].mood);
  if (i === 0 || keys[i].snap || keys[i - 1].mood === keys[i].mood) return cur;
  const k = Math.min(1, (frame - keys[i].frame) / Math.max(1, blend_s * fps));
  return blendMood(getMood(keys[i - 1].mood), cur, smooth(k));
}

/** The look with the mood's motion and camera scales applied (feed this to applyPaperMotion / puppet idle). */
export function moodLook(look: PaperLook, m: PaperMood): PaperLook {
  return {
    ...look,
    motion: { ...look.motion, wind_deg: look.motion.wind_deg * m.motion.wind_mul, idle_deg: look.motion.idle_deg * m.motion.idle_mul, flicker: Math.min(0.9, look.motion.flicker * m.motion.flicker_mul) },
    camera: { ...look.camera, speed_scale: look.camera.speed_scale * m.camera.speed_mul },
  };
}

// ---------------------------------------------------------------- light rig
export type MoodRig = { group: THREE.Group; back: THREE.DirectionalLight };
export function createMoodRig(): MoodRig {
  const group = new THREE.Group();
  const back = new THREE.DirectionalLight(PAL.lights.back, 0);
  back.castShadow = false;
  group.add(back, back.target);
  return { group, back };
}
/**
 * Re-light after lights.set(centre, night): key colour/intensity/direction, fill, and the back (rim) light.
 * viewFrom/viewAt = the shot camera's START position and look target.
 */
/** worldSunAzDeg: a place whose sun stands still in the WORLD (T-C tales: the sun does not turn with the lens); the
 * mood's own az_deg is camera-relative and is used only when it is omitted */
export function applyMoodLight(lights: PaperLights, rig: MoodRig, look: PaperLook, m: PaperMood, night: boolean, centre: THREE.Vector3, viewFrom: THREE.Vector3, viewAt: THREE.Vector3, worldSunAzDeg?: number) {
  const L = look.light;
  const v = new THREE.Vector3().subVectors(viewFrom, viewAt).setY(0);
  if (v.lengthSq() < 1e-6) v.set(0, 0, 1);
  v.normalize();
  const camAz = Math.atan2(v.x, v.z);
  const az = worldSunAzDeg !== undefined ? THREE.MathUtils.degToRad(worldSunAzDeg) : camAz + THREE.MathUtils.degToRad(m.key.az_deg), el = THREE.MathUtils.degToRad(m.key.el_deg);
  const dir = new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
  lights.key.position.copy(centre).addScaledVector(dir, 25);
  lights.key.target.position.copy(centre);
  lights.key.target.updateMatrixWorld();
  lights.key.color.set(m.key.color);
  lights.key.intensity = (night ? L.night.key_intensity : L.key.intensity) * m.key.mul;
  lights.fill.color.set(m.fill.sky);
  lights.fill.groundColor.set(m.fill.ground);
  lights.fill.intensity = (night ? L.night.fill_intensity : L.fill.intensity) * m.fill.mul;
  // rim: from behind the subject, a little above, opposite the camera
  const bdir = new THREE.Vector3(-v.x, 0.45, -v.z).normalize();
  rig.back.position.copy(viewAt).addScaledVector(bdir, 20);
  rig.back.target.position.copy(viewAt);
  rig.back.target.updateMatrixWorld();
  rig.back.color.set(m.back.color);
  rig.back.intensity = m.back.intensity;
}

/** Grade numbers for PaperGradeEffect.applyMood (paperWorld.ts). */
export type MoodGrade = PaperMood["grade"];

// ---------------------------------------------------------------- lightning (deterministic)
const hash = (n: number) => {
  const x = Math.sin(n * 91.7 + 17.3) * 43758.5453;
  return x - Math.floor(x);
};
/** 0..1 flash at scene time t for a storm of `rate` strikes per second: a double flicker, then a silhouette hold. */
export function lightningAt(t: number, rate: number, seed = 7): number {
  if (rate <= 0) return 0;
  const B = 0.5;
  for (let back = 0; back < 3; back++) {
    const b = Math.floor(t / B) - back;
    if (hash(b * 13 + seed) < rate * B) {
      const dt = t - b * B - hash(b + seed) * 0.2;
      if (dt < 0) continue;
      if (dt < 0.07) return 1;
      if (dt < 0.13) return 0.25;
      if (dt < 0.2) return 0.8;
      if (dt < 0.9) return 0.35 * (1 - (dt - 0.2) / 0.7);
    }
  }
  return 0;
}
/** Strike times in [t0, t1) (for the sound cue sheet: thunder follows each flash). */
export function lightningStrikes(t0: number, t1: number, rate: number, fps: number, seed = 7): number[] {
  const out: number[] = [];
  let prev = 0;
  for (let f = Math.floor(t0 * fps); f < t1 * fps; f++) {
    const v = lightningAt(f / fps, rate, seed);
    if (v >= 1 && prev < 1) out.push(f / fps);
    prev = v;
  }
  return out;
}
