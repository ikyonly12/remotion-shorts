// Look Bible runtime — applies a colour-script LOOK (config/looks.json) on top of a resolved
// PbrQualityProfile. Pure, story-agnostic and side-effect free: `applyLook(profile, look)` returns a
// NEW profile, never mutates `PBR_PROFILES`. `golden_warm` is the identity (shipped episodes unchanged).
//
//   const profile = applyLook(synthesizeMoodRecipe(beat.mood).profile, resolveLook("neon_nocturne"));
//
// Why this exists: every episode used the same warm golden haze (L020 + AGENTS.md applied it to ALL
// stories), so palette stopped carrying mood. Looks are chosen per channel / episode and enforced by
// scripts/qa_story_variety.mjs (`look_window`).
import type { PbrQualityProfile } from "./qualityProfile";
import looksJson from "../../config/looks.json";

export interface LookSpec {
  id: string;
  name: string;
  summary: string;
  best_for: string[];
  sat: [number, number, number];
  contrast: number;
  black_lift: number;
  tint_add: { s: [number, number]; m: [number, number]; h: [number, number] };
  vig_add: [number, number];
  grade_amount: number | null;
  fog: { color: string | null; mix: number; density_scale: number };
  sky: { c: [string, string, string, string, string] | null; cloud: string | null; mix: number };
  sun: { color: string | null; mix: number; intensity_scale: number };
  hemi: { sky: string | null; ground: string | null; mix: number; intensity_scale: number };
  env_scale: number;
  bloom: { intensity_scale: number; threshold_delta: number };
  exposure_delta: number;
  card_light: { tint: string; shade: string; rim: string; rim_strength: number } | null;
  palette: string[];
}

export const LOOKS: readonly LookSpec[] = (looksJson as unknown as { looks: LookSpec[] }).looks;
export const LOOK_IDS: readonly string[] = LOOKS.map((l) => l.id);
export const DEFAULT_LOOK_ID = "golden_warm";

export function resolveLook(id: string | undefined): LookSpec {
  const look = LOOKS.find((l) => l.id === (id ?? DEFAULT_LOOK_ID));
  if (!look) throw new Error(`[LOOK_UNKNOWN] "${id}" is not in config/looks.json (known: ${LOOK_IDS.join(", ")})`);
  return look;
}

const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
const hexToRgb = (h: string): [number, number, number] => {
  const s = h.replace("#", "");
  const n = parseInt(s.length === 3 ? s.split("").map((c) => c + c).join("") : s, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const rgbToHex = (c: [number, number, number]) =>
  "#" + c.map((v) => clamp(Math.round(v), 0, 255).toString(16).padStart(2, "0")).join("");

/** Linear sRGB-space mix of two hex colours (`t` = weight of `b`). */
export const mixHex = (a: string, b: string, t: number): string => {
  const A = hexToRgb(a), B = hexToRgb(b);
  return rgbToHex([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t]);
};

/** Hue (0..360) of a hex colour, or -1 when achromatic. Used by the look QA to prove looks differ. */
export function hueOf(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((v) => v / 255);
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
  if (d < 1e-4) return -1;
  let h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  h *= 60;
  return h < 0 ? h + 360 : h;
}

/** Spread the grade curve around its mid-grey point, keep it monotone and inside [0,1]. */
export function reshapeCurve(ky: number[], contrast: number, blackLift: number): number[] {
  const mid = ky[3];
  const out = ky.map((y, i) => {
    let v = mid + (y - mid) * contrast;
    if (i <= 1) v += blackLift * (i === 0 ? 1 : 0.6);
    return clamp(v, 0, 1);
  });
  for (let i = 1; i < out.length; i++) out[i] = Math.max(out[i], out[i - 1] + 0.004);
  out[out.length - 1] = Math.min(1, out[out.length - 1]);
  for (let i = out.length - 2; i >= 0; i--) out[i] = Math.min(out[i], out[i + 1] - 0.004);
  return out;
}

const mixOpt = (base: string, to: string | null, t: number) => (to && t > 0 ? mixHex(base, to, t) : base);

export function applyLook(profile: PbrQualityProfile, look: LookSpec): PbrQualityProfile {
  const p: PbrQualityProfile = JSON.parse(JSON.stringify(profile));
  if (look.id === DEFAULT_LOOK_ID) return p;

  // Grade (saturation / contrast / tint / vignette)
  const g = p.grade.params;
  g.sat = [g.sat[0] * look.sat[0], g.sat[1] * look.sat[1], g.sat[2] * look.sat[2]];
  g.ky = reshapeCurve(g.ky, look.contrast, look.black_lift);
  g.tintS = [g.tintS[0] + look.tint_add.s[0], g.tintS[1] + look.tint_add.s[1]];
  g.tintM = [g.tintM[0] + look.tint_add.m[0], g.tintM[1] + look.tint_add.m[1]];
  g.tintH = [g.tintH[0] + look.tint_add.h[0], g.tintH[1] + look.tint_add.h[1]];
  g.vig = [clamp(g.vig[0] + look.vig_add[0], 0, 0.8), clamp(g.vig[1] + look.vig_add[1], 0.1, 0.9)];
  if (look.grade_amount !== null) p.grade.amount = look.grade_amount;

  // Atmosphere
  p.fog.color = mixOpt(p.fog.color, look.fog.color, look.fog.mix);
  p.fog.density *= look.fog.density_scale;
  if (look.sky.c && look.sky.mix > 0) {
    p.sky.c = p.sky.c.map((c, i) => mixHex(c, look.sky.c![i], look.sky.mix)) as PbrQualityProfile["sky"]["c"];
  }
  p.sky.cloudColor = mixOpt(p.sky.cloudColor, look.sky.cloud, look.sky.mix);

  // Light
  p.sun.color = mixOpt(p.sun.color, look.sun.color, look.sun.mix);
  p.sun.intensity *= look.sun.intensity_scale;
  p.scatter.sunGlowCol = mixOpt(p.scatter.sunGlowCol, look.sun.color, look.sun.mix);
  p.hemi.skyColor = mixOpt(p.hemi.skyColor, look.hemi.sky, look.hemi.mix);
  p.hemi.groundColor = mixOpt(p.hemi.groundColor, look.hemi.ground, look.hemi.mix);
  p.hemi.intensity *= look.hemi.intensity_scale;
  p.envIntensity *= look.env_scale;

  // Post
  p.post.bloomIntensity *= look.bloom.intensity_scale;
  p.post.bloomThreshold = clamp(p.post.bloomThreshold + look.bloom.threshold_delta, 0.3, 1.2);
  p.post.exposure = clamp(p.post.exposure + look.exposure_delta, 0.6, 1.5);

  // 2D characters sit inside the scene light
  if (look.card_light) {
    p.cardLight = {
      tint: look.card_light.tint,
      shade: look.card_light.shade,
      rimColor: look.card_light.rim,
      rimStrength: look.card_light.rim_strength,
    };
  }
  return p;
}

/**
 * Wrap an episode's `resolveShotProfile` so the whole episode renders in a Look. Shots keep their own
 * mood recipe (time of day / weather); the look re-colours it. Usage in <Episode>.tsx:
 *   resolveShotProfile={withLook(resolveMyShotProfile, "teal_orange_cinema")}
 */
export function withLook<A extends unknown[]>(
  resolve: (shotId: number, ...rest: A) => PbrQualityProfile | undefined,
  lookId: string | undefined,
): (shotId: number, ...rest: A) => PbrQualityProfile | undefined {
  const look = resolveLook(lookId);
  if (look.id === DEFAULT_LOOK_ID) return resolve;
  return (shotId, ...rest) => {
    const prof = resolve(shotId, ...rest);
    return prof ? applyLook(prof, look) : prof;
  };
}
