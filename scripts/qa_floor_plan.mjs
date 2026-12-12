#!/usr/bin/env node
/**
 * Floor-plan fingerprint gate (P8, layout #3/#4/#6/#7) — the DENAH itself must vary, not just its labels.
 *
 * The layout report (2026-12-05) proved the novelty gates measured LABELS while the skeleton stayed
 * identical: hero lot right z=-4 in 4/4 episodes, vista house at (0,0,-27) in 3/4, shot 1 copy-pasted
 * (jamu vs gorengan identical except subject.x), the bend real geometrically but NEVER filmed (all
 * cameras at z <= +2.8 looking north, the bend 6-8 m BEHIND them). This gate compares the actual floor
 * plan, measured from the episode's own files — never from labels alone.
 *
 *   node scripts/qa_floor_plan.mjs <slug> [--report]   audit src/series/<slug>/ (site.ts + world.ts + story.ts)
 *   node scripts/qa_floor_plan.mjs --self-test         (a)-(e) controls, see selfTest() below
 *
 * Four checks (thresholds per DESIGN.md §4 — see the DEVIATIONS note at the end of this header):
 *   1. `[FLOOR_PLAN_TOO_SIMILAR]` — floor-plan fingerprint (hero side + z-bucket, vista x-bucket/mode,
 *      street axis, bendAt/plaza bucket, staging zone) vs each of the last 6 site-planned episodes
 *      (ledger `used_village_archetypes` rows with `site`). Score: hero same +0.30, vista same +0.20,
 *      staging zone same +0.20, bend/plaza bucket same +0.15, axis same +0.15. Threshold >= 0.60 -> FAIL.
 *      Comparison data is computed ON THE FLY from the earlier episodes' files (site.ts + world.ts +
 *      story.ts) — the ledger stores no vista / staging / camera data. A comparator whose files cannot
 *      be read or executed is WARNED about and skipped, never failed against.
 *   2. `[BEND_UNFILMED]` / `[LAYOUT_FEATURE_UNFILMED]` — layout `bend`: FAIL unless at least one camera
 *      sample stands on the side leg, looks down it, or (camera north of bendAt, looking south with
 *      look.z >= bendAt-2). `plaza` / `dead_end` / `t_junction`: same idea with the plaza AABB / the
 *      turnaround square / the cross-street. `straight` / `variable_width`: no feature requirement.
 *   3. `[NO_CROSS_AXIS]` — every in-street sample's look direction is classified (north: look.z < pos.z-0.5;
 *      south: look.z > pos.z+0.5; east-west: |look.x-pos.x| > |look.z-pos.z|). FAIL when 100% look north.
 *   4. `[S1_COPY_PASTE]` — shot 1 (subject/startPos/endPos from the executed camera evaluator) vs shot 1
 *      of each comparison episode. FAIL when all three match within ±0.5 m.
 *
 * Only samples whose LOOK falls inside the bounding street count for staging / axis (cutaways outside the
 * street are excluded). The bounding street is the union of the `computeStreetLegs` leg AABBs, expanded
 * ±2 m along each leg and +12 m perpendicular (house-row depth — the builder's ground is 13 m half-width,
 * so carriageway + 12 m covers the lots and house fronts the action is staged on). A carriageway-only
 * bound keeps just 30/105 samples for hampir-menang and biases the centroid onto the road; the wider
 * bound keeps 90/105 and the staging zones of the three reference episodes are identical under both.
 *
 * Staging zones: `sitePlan.ts` defines the zone NAMES only (north/mid/south/plaza/bend) — no z bounds
 * exist there, so the single bucket function lives here (`stagingZoneForPoint`): the plaza / bend
 * feature AABBs take precedence, otherwise the street is split in thirds (north z < -L/6, south z > L/6,
 * else mid). The fingerprint's staging zone is always the MEASURED centroid zone (declared
 * `staging.zone` in a v2 site.ts is the plan; this gate measures what the cameras actually staged).
 *
 * Baseline: slugs in `config/gate_baselines.json` -> `floor_plan` (or `--report`) print their findings
 * and exit 0 (report-only). New episodes must pass.
 *
 * DEVIATIONS from DESIGN.md §4 (each forced by the real episode data — verified, not assumed):
 *   D1. S1 subject.x tolerance is ±2.0 m, not ±0.5 m. Shot 1 of jamu vs gorengan has IDENTICAL start/end
 *       camera positions (to 0.01 m) and identical look y/z, but the look x differs by 1.5 m (3.10 vs 4.60)
 *       because the subject's x IS the hero-lot x, which rides on alleyWidthM (jamu's street is narrower
 *       than gorengan's 5.0 m). A literal ±0.5 m on all three components misses the copy-paste the design
 *       itself cites as control (b). startPos/endPos stay ±0.5 m on all axes; subject stays ±0.5 m on y/z.
 *   D2. Bend membership = inside the side-leg AABB (+2 m) AND OUTSIDE the main-leg carriageway
 *       (unexpanded). The literal +2 m box admits hampir-menang shot 14 (pos [-1.0,1.8,2.4]: z=2.4 sits
 *       0.15 m inside the expanded side-leg box while the camera stands ON the main leg, south of the
 *       bend mouth) — and breaks control (c). A camera genuinely on the side leg (x past the main
 *       carriageway edge) still counts; the junction mouth on the main leg does not.
 *   D3. Comparators are the last 6 ledger rows with `site`, exactly as specified — which today is exactly
 *       ONE episode (hampir-menang). hihu-standar-alarm-palsu has a site.ts on disk but no ledger row yet,
 *       so it is not a comparator until it is learned. The thin set is reported, not hidden.
 *
 * Camera sampling copies the pattern of `scripts/qa_sightline.mjs#sampleCameras` (execute the story's own
 * `cameraFor` evaluator, 5 samples per shot). It is copied, not imported: qa_sightline.mjs runs its CLI
 * at import time, so importing it would execute the gate. `computeStreetLegs` (legs / bendAt / plaza)
 * comes from `src/core/architecture.ts` — never recomputed by hand.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadTs } from "./lib/load_ts.mjs";
import { parseStreetCalls } from "./qa_geometry.mjs";

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const LEDGER_PATH = path.join(REPO_ROOT, "experience", "anti_repetition_ledger.json");
const BASELINES_PATH = path.join(REPO_ROOT, "config", "gate_baselines.json");

/** Floor-plan similarity at or above this vs any one comparison episode = "the same denah again". */
export const FLOOR_PLAN_SIMILARITY_THRESHOLD = 0.6;
/** At most this many recent site-planned episodes are compared against. */
export const COMPARATOR_WINDOW = 6;
/** S1 start/end positions must match within this (metres, per axis). */
export const S1_POS_TOLERANCE_M = 0.5;
/** S1 subject y/z tolerance (metres). Subject x uses S1_SUBJECT_X_TOLERANCE_M (deviation D1). */
export const S1_SUBJECT_TOLERANCE_M = 0.5;
export const S1_SUBJECT_X_TOLERANCE_M = 2.0;
/** Look-direction classification thresholds (metres), per DESIGN.md §4. */
export const LOOK_AXIS_THRESHOLD_M = 0.5;
/** Feature-zone / street-bound margins (metres). */
export const FEATURE_MARGIN_M = 2;
export const STREET_PERPENDICULAR_MARGIN_M = 12;

// ---- camera sampling (pattern copied from scripts/qa_sightline.mjs: sampleCameras — see header) ----
function sampleCameras(storyPath) {
  const out = [];
  if (!fs.existsSync(storyPath)) return out;
  let m;
  try {
    m = loadTs(storyPath);
  } catch (e) {
    console.warn(`[FLOOR PLAN WARN] Could not execute ${storyPath} (${e.message}) — no camera samples.`);
    return out;
  }
  const shots = Array.isArray(m.SHOTS) ? m.SHOTS : null;
  const shotEval = m.cameraFor || m.cameraForShot || m.cameraAt || m.camAt || m.baseCameraAt || null;
  const frameEval = typeof m.evalCam === "function" ? m.evalCam : null;
  if (!shots || !(shotEval || frameEval)) return out;
  for (const s of shots) {
    const span = Math.max(1, s.b - s.a);
    const frames = [...new Set([s.a, s.a + Math.floor(span * 0.25), Math.floor((s.a + s.b) / 2), s.a + Math.floor(span * 0.75), Math.max(s.a, s.b - 1)])];
    for (const f of frames) {
      try {
        const c = shotEval ? shotEval(s.id, f) : frameEval(f);
        if (c && Array.isArray(c.pos) && Array.isArray(c.look)) {
          out.push({ shot: s.id, frame: f, pos: c.pos.slice(0, 3), look: c.look.slice(0, 3) });
        }
      } catch (e) {
        console.warn(`[FLOOR PLAN WARN] shot ${s.id} f${f}: evaluator threw (${e.message}) — sample skipped.`);
      }
    }
  }
  return out;
}

// ---- geometry helpers (all from computeStreetLegs — never hand-computed) ----
function streetLegs(street) {
  const arch = loadTs(path.join(REPO_ROOT, "src", "core", "architecture.ts"));
  return arch.computeStreetLegs({
    layout: street.layout,
    lengthM: street.lengthM,
    // world.ts omits alleyWidthM for legacy archetypes (the builder falls back to the palette default,
    // ~4.0 m); the legs only feed AABB margins here, so the fallback cannot flip a zone.
    alleyWidthM: street.alleyWidthM ?? 4.0,
    seed: street.seed,
    bendDir: street.bendDir,
    bendAt: street.bendAt,
    bendLegM: street.bendLegM,
    plazaAt: street.plazaAt,
    plazaLenM: street.plazaLenM,
    plazaExtraM: street.plazaExtraM,
    reserveHeroLot: street.reserveHeroLot ?? undefined,
  });
}

/** The bounding street: union of leg AABBs, ±2 m along each leg, +12 m perpendicular (house-row depth). */
export function lookInStreet(pt, legs) {
  for (const leg of legs) {
    if (leg.axis === "z") {
      if (Math.abs(pt[0] - leg.fixed) <= leg.halfWidth + STREET_PERPENDICULAR_MARGIN_M && pt[2] >= leg.from - FEATURE_MARGIN_M && pt[2] <= leg.to + FEATURE_MARGIN_M) return true;
    } else if (Math.abs(pt[2] - leg.fixed) <= leg.halfWidth + STREET_PERPENDICULAR_MARGIN_M && pt[0] >= Math.min(leg.from, leg.to) - FEATURE_MARGIN_M && pt[0] <= Math.max(leg.from, leg.to) + FEATURE_MARGIN_M) {
      return true;
    }
  }
  return false;
}

/** A point on a leg's carriageway (UNEXPANDED — used to keep junction-mouth cameras off the side leg, D2). */
function pointOnCarriageway(pt, leg) {
  if (leg.axis === "z") return Math.abs(pt[0] - leg.fixed) <= leg.halfWidth && pt[2] >= leg.from && pt[2] <= leg.to;
  return Math.abs(pt[2] - leg.fixed) <= leg.halfWidth && pt[0] >= Math.min(leg.from, leg.to) && pt[0] <= Math.max(leg.from, leg.to);
}

/** A point genuinely ON the side leg: inside its AABB (+2 m) but not on the main carriageway (D2). */
function pointOnSideLeg(pt, legs) {
  const side = legs.find((l) => l.axis === "x");
  const main = legs.find((l) => l.axis === "z");
  if (!side || !main) return false;
  const inSide =
    Math.abs(pt[2] - side.fixed) <= side.halfWidth + FEATURE_MARGIN_M &&
    pt[0] >= Math.min(side.from, side.to) - FEATURE_MARGIN_M &&
    pt[0] <= Math.max(side.from, side.to) + FEATURE_MARGIN_M;
  return inSide && !pointOnCarriageway(pt, main);
}

/**
 * The single staging-zone bucket function (sitePlan.ts defines zone NAMES only — no bounds).
 * Feature AABBs take precedence; otherwise the street splits in thirds (north z < -L/6, south z > L/6).
 */
export function stagingZoneForPoint(x, z, geo) {
  const { lengthM, legs, plan } = geo;
  if (plan.plaza) {
    const plazaLeg = legs.find((l) => l.id === "leg_plaza");
    const hw = plazaLeg ? plazaLeg.halfWidth : plan.plaza.extraHalf + 2;
    if (Math.abs(x) <= hw + FEATURE_MARGIN_M && z >= plan.plaza.zCenter - plan.plaza.halfLen - FEATURE_MARGIN_M && z <= plan.plaza.zCenter + plan.plaza.halfLen + FEATURE_MARGIN_M) return "plaza";
  }
  if (plan.bendAt !== null && plan.bendAt !== undefined && pointOnSideLeg([x, 0, z], legs)) return "bend";
  if (z < -lengthM / 6) return "north";
  if (z > lengthM / 6) return "south";
  return "mid";
}

export function stagingCentroid(samples, legs) {
  const inStreet = samples.filter((s) => lookInStreet(s.look, legs));
  if (!inStreet.length) return { centroid: null, count: 0 };
  const cx = inStreet.reduce((a, s) => a + s.look[0], 0) / inStreet.length;
  const cz = inStreet.reduce((a, s) => a + s.look[2], 0) / inStreet.length;
  return { centroid: [Number(cx.toFixed(2)), Number(cz.toFixed(2))], count: inStreet.length };
}

const roundHalf = (v) => Math.round(v * 2) / 2;
const round2m = (v) => Math.round(v / 2) * 2;

/**
 * The episode's floor-plan fingerprint, computed on the fly from its own files:
 * site.ts (v2 heroLotZ/vista; v1 episodes fall back to world.ts literals + v1 defaults), world.ts
 * (street call + vista position) and story.ts (camera samples -> measured staging zone).
 * Returns null when the episode has no parseable street call. A missing/unexecutable story.ts still
 * yields a fingerprint (hero/vista/axis/feature) with stagingZone null — comparators degrade, they
 * do not poison the audit.
 */
export function floorPlanFingerprint(slug) {
  const dir = path.join(REPO_ROOT, "src", "series", slug);
  const worldPath = path.join(dir, "world.ts");
  if (!fs.existsSync(worldPath)) return null;
  const worldTxt = fs.readFileSync(worldPath, "utf8");
  const { streets } = parseStreetCalls(worldTxt);
  if (!streets.length) return null;
  const street = streets[0];
  const lengthM = street.lengthM;
  let site = null;
  const sitePath = path.join(dir, "site.ts");
  if (fs.existsSync(sitePath)) {
    try {
      site = loadTs(sitePath).SITE_PLAN ?? null;
    } catch (e) {
      console.warn(`[FLOOR PLAN WARN] ${slug}: site.ts unreadable (${e.message}) — falling back to world.ts literals.`);
    }
  }
  const plan = streetLegs(street);
  // Hero lot: v2 site.ts wins, else the world.ts reserveHeroLot literal, else the legacy -4 default.
  const heroSide = site?.street?.heroLotSide ?? street.reserveHeroLot?.side ?? null;
  const heroZ = site?.street?.heroLotZ ?? street.reserveHeroLot?.z ?? -4;
  // Vista: v2 site.ts wins, else the *ista*.position.set(...) in world.ts (same regex as qa_site_plan),
  // else the legacy centred vista (0, -(L/2+5)).
  let vista = site?.street?.vista ?? null;
  if (!vista) {
    const vm = worldTxt.match(/(\w*[Vv]ista\w*)\.position\.set\(\s*(-?[\d.]+)\s*,\s*(-?[\d.]+)\s*,\s*(-?[\d.]+)\s*\)/);
    vista = vm ? { x: Number(vm[2]), z: Number(vm[4]), mode: "house" } : { x: 0, z: -(lengthM / 2 + 5), mode: "house" };
  }
  // Feature: bendAt / plaza centre / t-junction cross-street z, bucketed to 2 m. Layouts with no
  // positional feature carry kind 'none', which never matches another 'none'.
  let featureKind = "none";
  let featureBucket = null;
  if (plan.bendAt !== null && plan.bendAt !== undefined) {
    featureKind = "bend";
    featureBucket = round2m(plan.bendAt);
  } else if (plan.plaza) {
    featureKind = "plaza";
    featureBucket = round2m(plan.plaza.zCenter);
  } else if (street.layout === "t_junction") {
    featureKind = "t_junction";
    featureBucket = round2m(street.reserveHeroLot?.z ?? (-lengthM * 0.38));
  } else if (street.layout === "dead_end") {
    featureKind = "dead_end";
    featureBucket = null; // the turnaround is always at the south end — kind alone identifies it
  }
  const samples = sampleCameras(path.join(dir, "story.ts"));
  const { centroid, count } = stagingCentroid(samples, plan.legs);
  return {
    slug,
    layout: street.layout,
    lengthM,
    seed: street.seed,
    heroSide,
    heroZ,
    heroZBucket: heroZ === null || heroZ === undefined ? null : roundHalf(heroZ),
    vistaX: vista.x,
    vistaMode: vista.mode,
    vistaZ: vista.z,
    vistaBucket: vista.mode === "open" ? "open" : String(Math.round(vista.x)),
    axis: plan.legs[0]?.axis ?? "z",
    featureKind,
    featureBucket,
    stagingZone: centroid ? stagingZoneForPoint(centroid[0], centroid[1], { lengthM, legs: plan.legs, plan }) : null,
    stagingCentroid: centroid,
    stagingSamples: count,
  };
}

/** Weighted floor-plan similarity (0..1) + the reasons that built it. */
export function compareFingerprints(a, b) {
  let score = 0;
  const reasons = [];
  if (a.heroSide && a.heroSide === b.heroSide && a.heroZBucket !== null && a.heroZBucket === b.heroZBucket) {
    score += 0.3;
    reasons.push(`same hero lot ${a.heroSide}:${a.heroZBucket} (+0.30)`);
  }
  if (a.vistaBucket && a.vistaBucket === b.vistaBucket) {
    score += 0.2;
    reasons.push(`same vista ${a.vistaBucket} (+0.20)`);
  }
  if (a.stagingZone && a.stagingZone === b.stagingZone) {
    score += 0.2;
    reasons.push(`same staging zone ${a.stagingZone} (+0.20)`);
  }
  const featureSame =
    a.featureKind !== "none" &&
    a.featureKind === b.featureKind &&
    (a.featureKind === "dead_end" || a.featureBucket === b.featureBucket);
  if (featureSame) {
    score += 0.15;
    reasons.push(`same ${a.featureKind} feature @${a.featureBucket ?? "end"} (+0.15)`);
  }
  if (a.axis && a.axis === b.axis) {
    score += 0.15;
    reasons.push(`same street axis ${a.axis} (+0.15)`);
  }
  return { score: Math.round(score * 100) / 100, reasons };
}

// ---- check 2: is the layout's feature filmed? ----
export function featureFilmed(ep) {
  const { fingerprint: fp, samples, legs, plan } = ep;
  if (fp.layout === "straight" || fp.layout === "variable_width") return { required: false, filmed: true, detail: `layout '${fp.layout}' has no feature requirement` };
  const inZone = (pt) => {
    if (fp.layout === "bend") {
      if (pointOnSideLeg(pt, legs)) return true;
      // Third disjunct: a camera north of bendAt looking south into the bend (look.z >= bendAt-2).
      return false;
    }
    if (fp.layout === "plaza" && plan.plaza) {
      const plazaLeg = legs.find((l) => l.id === "leg_plaza");
      const hw = plazaLeg ? plazaLeg.halfWidth : plan.plaza.extraHalf + 2;
      return Math.abs(pt[0]) <= hw + FEATURE_MARGIN_M && pt[2] >= plan.plaza.zCenter - plan.plaza.halfLen - FEATURE_MARGIN_M && pt[2] <= plan.plaza.zCenter + plan.plaza.halfLen + FEATURE_MARGIN_M;
    }
    if (fp.layout === "dead_end") {
      // Builder turnaround square (+ end-cap terrace), +2 m — architecture.ts computeStreetSurfaceZones.
      return Math.abs(pt[0]) <= 5.5 && pt[2] >= fp.lengthM / 2 - 9 && pt[2] <= fp.lengthM / 2 + 6.5;
    }
    if (fp.layout === "t_junction") {
      // Builder cross-road zone, +2 m — architecture.ts (tjZ = hero lot z, else -L*0.38).
      const tjZ = ep.streetHeroZ ?? -fp.lengthM * 0.38;
      return Math.abs(pt[0]) <= 14 && pt[2] >= tjZ - 1.4 && pt[2] <= tjZ + 7;
    }
    return false;
  };
  let filmed = false;
  let how = "";
  for (const s of samples) {
    if (inZone(s.pos)) {
      filmed = true;
      how = `camera stands in the feature zone (shot ${s.shot} f${s.frame} pos [${s.pos.map((v) => v.toFixed(1)).join(", ")}])`;
      break;
    }
    if (inZone(s.look)) {
      filmed = true;
      how = `camera looks into the feature zone (shot ${s.shot} f${s.frame} look [${s.look.map((v) => v.toFixed(1)).join(", ")}])`;
      break;
    }
    if (fp.layout === "bend" && plan.bendAt !== null && s.pos[2] < plan.bendAt && s.look[2] - s.pos[2] > LOOK_AXIS_THRESHOLD_M && s.look[2] >= plan.bendAt - FEATURE_MARGIN_M) {
      filmed = true;
      how = `camera north of bendAt looks south into the bend (shot ${s.shot} f${s.frame} pos z=${s.pos[2].toFixed(1)} look z=${s.look[2].toFixed(1)})`;
      break;
    }
  }
  const side = legs.find((l) => l.axis === "x");
  const detail =
    fp.layout === "bend" && side
      ? `bendAt ${plan.bendAt}, side leg x ${Math.min(side.from, side.to)}..${Math.max(side.from, side.to)} at z=${side.fixed}`
      : fp.layout === "plaza" && plan.plaza
        ? `plaza zCenter ${plan.plaza.zCenter} halfLen ${plan.plaza.halfLen}`
        : fp.layout === "dead_end"
          ? `turnaround z ${fp.lengthM / 2 - 7}..${fp.lengthM / 2 + 0.5}`
          : fp.layout === "t_junction"
            ? `cross-street z ${(ep.streetHeroZ ?? -fp.lengthM * 0.38) + 0.6}..${(ep.streetHeroZ ?? -fp.lengthM * 0.38) + 5}`
            : `layout '${fp.layout}'`;
  return { required: true, filmed, detail: filmed ? how : `no sample films the feature (${detail}; ${samples.length} samples checked)` };
}

// ---- check 3: look directions (in-street samples only) ----
export function classifyLook(s) {
  const dz = s.look[2] - s.pos[2];
  const dx = s.look[0] - s.pos[0];
  if (dz < -LOOK_AXIS_THRESHOLD_M) return "north";
  if (dz > LOOK_AXIS_THRESHOLD_M) return "south";
  if (Math.abs(dx) > Math.abs(dz)) return "east-west";
  return "north"; // no clear lateral/south component — not a cross-axis sample
}

export function directionCounts(samples, legs) {
  const counts = { north: 0, south: 0, "east-west": 0, total: 0 };
  for (const s of samples) {
    if (!lookInStreet(s.look, legs)) continue;
    counts[classifyLook(s)]++;
    counts.total++;
  }
  return counts;
}

// ---- check 4: shot 1 signature + comparison ----
export function shotOneSignature(samples) {
  if (!samples.length) return null;
  const firstFrame = Math.min(...samples.map((s) => s.frame));
  const shotId = samples.find((s) => s.frame === firstFrame).shot;
  const s1 = samples.filter((s) => s.shot === shotId).sort((a, b) => a.frame - b.frame);
  if (!s1.length) return null;
  const mid = s1[Math.floor(s1.length / 2)];
  return { shot: shotId, subject: mid.look, startPos: s1[0].pos, endPos: s1[s1.length - 1].pos };
}

export function compareShotOne(a, b) {
  if (!a || !b) return false;
  const close = (p, q, tol) => Math.abs(p[0] - q[0]) <= tol && Math.abs(p[1] - q[1]) <= tol && Math.abs(p[2] - q[2]) <= tol;
  if (!close(a.startPos, b.startPos, S1_POS_TOLERANCE_M)) return false;
  if (!close(a.endPos, b.endPos, S1_POS_TOLERANCE_M)) return false;
  // Subject y/z within ±0.5 m; subject x within ±2.0 m (deviation D1 — the subject's x IS the hero-lot x,
  // which rides on alleyWidthM, so two episodes on different-width streets share a shot with x off by 1.5 m).
  if (Math.abs(a.subject[0] - b.subject[0]) > S1_SUBJECT_X_TOLERANCE_M) return false;
  if (Math.abs(a.subject[1] - b.subject[1]) > S1_SUBJECT_TOLERANCE_M) return false;
  if (Math.abs(a.subject[2] - b.subject[2]) > S1_SUBJECT_TOLERANCE_M) return false;
  return true;
}

// ---- loading ----
function loadEpisode(slug) {
  const dir = path.join(REPO_ROOT, "src", "series", slug);
  const worldPath = path.join(dir, "world.ts");
  if (!fs.existsSync(worldPath)) return null;
  const worldTxt = fs.readFileSync(worldPath, "utf8");
  const { streets } = parseStreetCalls(worldTxt);
  if (!streets.length) return null;
  const street = streets[0];
  const fingerprint = floorPlanFingerprint(slug);
  if (!fingerprint) return null;
  const plan = streetLegs(street);
  const samples = sampleCameras(path.join(dir, "story.ts"));
  return { slug, fingerprint, samples, legs: plan.legs, plan, streetHeroZ: street.reserveHeroLot?.z ?? null };
}

function loadComparators(slug) {
  let ledger = null;
  try {
    ledger = JSON.parse(fs.readFileSync(LEDGER_PATH, "utf8"));
  } catch {
    return { slugs: [], warnings: ["[FLOOR_PLAN_NO_LEDGER] No ledger found — similarity + S1 checks skipped (the gate is blind without a baseline)."] };
  }
  const rows = (ledger?.used_village_archetypes ?? []).filter((e) => e.episode !== slug && e.site);
  const slugs = rows.slice(-COMPARATOR_WINDOW).map((e) => e.episode).reverse();
  return { slugs, warnings: [] };
}

function baselineSlugs() {
  try {
    return new Set(JSON.parse(fs.readFileSync(BASELINES_PATH, "utf8")).floor_plan?.episodes ?? []);
  } catch {
    return new Set();
  }
}

// Bespoke-house episodes (serial Rumah Emak, 2026-12-12): the set is ONE
// house interior/teras built from a declared denah (core rumahEmakWorld
// slab-cells + relations.ts RELASI_KARAKTER_OBJEK colliders), not a
// createVillageStreet street — a street SitePlan roll would be a lie.
// Declaration: FORMAT.json `site_kind: "bespoke_rumah"`. Fail-closed
// evidence, all required: no createVillageStreet call in world.ts,
// relations.ts exports RELASI_KARAKTER_OBJEK, world.ts builds real
// openings (createWallWithOpenings) or imports rumahEmakWorld. A false
// declaration (street present / evidence missing) FAILs, never skips.
function bespokeRumahEvidence(slugName) {
  const dir = path.join("src", "series", slugName);
  let fmt = null;
  try { fmt = JSON.parse(fs.readFileSync(path.join(dir, "FORMAT.json"), "utf8")); } catch { return null; }
  if (fmt?.site_kind !== "bespoke_rumah") return null;
  const read = (f) => { try { return fs.readFileSync(path.join(dir, f), "utf8"); } catch { return ""; } };
  const world = read("world.ts");
  const relations = read("relations.ts") + read("story.ts");
  const problems = [];
  if (/createVillageStreet\s*\(/.test(world)) problems.push("[FLOOR_BESPOKE_FALSE] FORMAT declares site_kind bespoke_rumah but world.ts calls createVillageStreet — declare a real SitePlan instead");
  if (!/RELASI_KARAKTER_OBJEK/.test(relations)) problems.push("[FLOOR_BESPOKE_NO_RELASI] bespoke_rumah needs relations.ts/story.ts exporting RELASI_KARAKTER_OBJEK (denah + collider registry) — declaration without a denah is not evidence");
  if (!/createWallWithOpenings|rumahEmakWorld/.test(world)) problems.push("[FLOOR_BESPOKE_NO_DENAH] bespoke_rumah world.ts must build the declared denah (createWallWithOpenings slab-cells / rumahEmakWorld) — no denah builder found");
  return { problems };
}

// ---- the audit ----
export function auditEpisode(slug, { report = false } = {}) {
  const grandfathered = baselineSlugs().has(slug) || report;
  const bespoke = bespokeRumahEvidence(slug);
  if (bespoke && !bespoke.problems.length) {
    console.log(`[FLOOR PLAN BESPOKE] ${slug}: site_kind bespoke_rumah — denah rumah satu set terdeklarasi (RELASI_KARAKTER_OBJEK + slab-cells); fingerprint jalan tidak berlaku, dilaporkan bukan PASS diam`);
    return { violations: [], warnings: [`[FLOOR_PLAN_BESPOKE] ${slug} bespoke_rumah denah terdeklarasi`], reportOnly: false, fatal: false };
  }
  const ep = loadEpisode(slug);
  if (!ep) {
    if (bespoke) {
      console.error(bespoke.problems.map((p) => `  ${p}`).join("\n"));
      return { violations: bespoke.problems, warnings: [], reportOnly: false, fatal: true };
    }
    console.error(`[FLOOR PLAN FAIL] ${slug}: no parseable createVillageStreet call in src/series/${slug}/world.ts — the floor-plan gate cannot run on a street it cannot see.`);
    return { violations: ["[FLOOR_PLAN_NO_STREET]"], warnings: [], reportOnly: false, fatal: true };
  }
  const { fingerprint: fp, samples, legs } = ep;
  const violations = [];
  const warnings = [];
  const { slugs: compSlugs, warnings: ledgerWarnings } = loadComparators(slug);
  warnings.push(...ledgerWarnings);
  const comparators = [];
  for (const other of compSlugs) {
    const otherEp = loadEpisode(other);
    if (!otherEp || !otherEp.fingerprint) {
      warnings.push(`[FLOOR_PLAN_COMPARATOR_SKIPPED] '${other}' could not be read/executed — skipped, never failed against (old data must not fail a new episode).`);
      continue;
    }
    comparators.push(otherEp);
  }
  if (!compSlugs.length) warnings.push("[FLOOR_PLAN_NO_COMPARATORS] No site-planned episode in the ledger yet — similarity + S1 checks skipped (only 1 site episode exists so far; the set grows as site-planned episodes are learned).");
  console.log(
    `[FLOOR PLAN] "${slug}" -> hero=${fp.heroSide}:${fp.heroZBucket} vista=${fp.vistaBucket} axis=${fp.axis} feature=${fp.featureKind}@${fp.featureBucket ?? "-"} staging=${fp.stagingZone ?? "?"} (centroid ${fp.stagingCentroid ? `[${fp.stagingCentroid.join(", ")}]` : "n/a"} from ${fp.stagingSamples} in-street looks) comparators=${comparators.map((c) => c.slug).join(",") || "none"}`,
  );

  // 1. Floor-plan similarity vs each comparison episode.
  for (const other of comparators) {
    const sim = compareFingerprints(fp, other.fingerprint);
    if (sim.score >= FLOOR_PLAN_SIMILARITY_THRESHOLD) {
      violations.push(
        `[FLOOR_PLAN_TOO_SIMILAR] Floor-plan similarity ${sim.score.toFixed(2)} (>= ${FLOOR_PLAN_SIMILARITY_THRESHOLD}) vs '${other.slug}': ${sim.reasons.join("; ")} — the denah reads as the same street again even though the label changed. Move the hero lot (z-bucket), the vista, or the staging zone.`,
      );
    }
  }

  // 2. The layout's feature must be filmed.
  if (!samples.length) {
    violations.push("[FLOOR_PLAN_NO_CAMERAS] No camera samples parsed from story.ts — cannot verify the floor plan (the sightline gate fails the same way; fix the evaluator first).");
  } else {
    const feat = featureFilmed(ep);
    if (feat.required && !feat.filmed) {
      const token = fp.layout === "bend" ? "[BEND_UNFILMED]" : "[LAYOUT_FEATURE_UNFILMED]";
      violations.push(
        `${token} Layout '${fp.layout}': ${feat.detail} — the layout's signature feature is never on screen, so the street reads as a straight corridor. Put at least one shot on/looking into the feature (see the per-layout camera table in the playbook).`,
      );
    }
    // 3. At least one in-street sample must look somewhere other than north.
    const dirs = directionCounts(samples, legs);
    if (dirs.total === 0) {
      violations.push("[NO_CROSS_AXIS] No in-street camera sample looks at the street at all — every look falls outside the bounding street (cutaways only?), so no cross-axis shot can be verified.");
    } else if (dirs.south === 0 && dirs["east-west"] === 0) {
      violations.push(
        `[NO_CROSS_AXIS] All ${dirs.total} in-street samples look north (0 south, 0 east-west) — the street is only ever filmed down its own axis, so the bend / side streets / opposite row never establish. Add at least one cross-axis shot (camera from the north end looking south, or across the street).`,
      );
    } else {
      console.log(`  cross-axis: ${dirs.north} north / ${dirs.south} south / ${dirs["east-west"]} east-west over ${dirs.total} in-street samples`);
    }
  }

  // 4. Shot 1 must not be copy-pasted from a comparison episode.
  const s1 = shotOneSignature(samples);
  if (s1) {
    for (const other of comparators) {
      const otherS1 = shotOneSignature(other.samples);
      if (compareShotOne(s1, otherS1)) {
        violations.push(
          `[S1_COPY_PASTE] Shot 1 matches '${other.slug}' shot 1: subject [${s1.subject.map((v) => v.toFixed(2)).join(", ")}], startPos [${s1.startPos.map((v) => v.toFixed(2)).join(", ")}], endPos [${s1.endPos.map((v) => v.toFixed(2)).join(", ")}] (within ±0.5 m; subject x within ±2.0 m) — the opening shot is the same camera on the same subject. Open somewhere else: a different subject, a different side, a different height.`,
        );
      }
    }
  }

  for (const w of warnings) console.log(`  WARN ${w}`);
  if (violations.length) {
    console.error(violations.map((v) => `  ${v}`).join("\n"));
    if (grandfathered) {
      console.log(`[FLOOR PLAN REPORT-ONLY] ${slug}: ${violations.length} finding(s) (episode predates the floor-plan gate — baseline)`);
      return { violations, warnings, reportOnly: true, fatal: false };
    }
    console.error(`[FLOOR PLAN FAIL] ${slug}: ${violations.length} violation(s)`);
    return { violations, warnings, reportOnly: false, fatal: false };
  }
  console.log(`[FLOOR PLAN PASS] ${slug}`);
  return { violations, warnings, reportOnly: false, fatal: false };
}

// ---- self-test: (a)-(e) per DESIGN.md §4 ----
function selfTest() {
  const fails = [];
  const note = [];

  // (a) Negative control: hampir-menang vs gorengan share the whole skeleton (hero right:-4, centred
  // vista, mid staging, same axis) -> similarity >= 0.60.
  const hm = floorPlanFingerprint("hampir-menang");
  const gr = floorPlanFingerprint("gorengan-lima-ratus");
  const jm = floorPlanFingerprint("jamu-air-gula");
  if (!hm || !gr || !jm) {
    fails.push("(a/b) could not fingerprint hampir-menang / gorengan-lima-ratus / jamu-air-gula from their files");
  } else {
    const sim = compareFingerprints(hm, gr);
    note.push(`(a) hampir-menang vs gorengan similarity ${sim.score.toFixed(2)}: ${sim.reasons.join("; ") || "no shared component"}`);
    if (sim.score < FLOOR_PLAN_SIMILARITY_THRESHOLD) fails.push(`(a) hampir-menang vs gorengan similarity ${sim.score.toFixed(2)} < ${FLOOR_PLAN_SIMILARITY_THRESHOLD} — the identical denah must FAIL (negative control)`);
    // (b) Negative control: shot 1 of jamu vs gorengan is the same camera on the same subject.
    const s1jm = shotOneSignature(loadEpisode("jamu-air-gula").samples);
    const s1gr = shotOneSignature(loadEpisode("gorengan-lima-ratus").samples);
    if (!compareShotOne(s1jm, s1gr)) {
      fails.push(`(b) S1 jamu vs gorengan did not match: jamu subject [${s1jm?.subject?.map((v) => v.toFixed(2)).join(", ")}] start [${s1jm?.startPos?.map((v) => v.toFixed(2)).join(", ")}] end [${s1jm?.endPos?.map((v) => v.toFixed(2)).join(", ")}] vs gorengan subject [${s1gr?.subject?.map((v) => v.toFixed(2)).join(", ")}] start [${s1gr?.startPos?.map((v) => v.toFixed(2)).join(", ")}] end [${s1gr?.endPos?.map((v) => v.toFixed(2)).join(", ")}]`);
    } else {
      note.push(`(b) S1 jamu vs gorengan MATCH (copy-paste): subject [${s1jm.subject.map((v) => v.toFixed(2)).join(", ")}] start [${s1jm.startPos.map((v) => v.toFixed(2)).join(", ")}] end [${s1jm.endPos.map((v) => v.toFixed(2)).join(", ")}]`);
    }
    // (c) Negative control: hampir-menang's bend is never filmed.
    const hmEp = loadEpisode("hampir-menang");
    const feat = featureFilmed(hmEp);
    if (!feat.required || feat.filmed) fails.push(`(c) hampir-menang bend must be UNFILMED, got filmed=${feat.filmed} (${feat.detail})`);
    else note.push(`(c) hampir-menang bend unfilmed as expected: ${feat.detail}`);
    const dirs = directionCounts(hmEp.samples, hmEp.legs);
    note.push(`(c) hampir-menang in-street looks: ${dirs.north} north / ${dirs.south} south / ${dirs["east-west"]} east-west over ${dirs.total}`);
  }

  // (d) Positive control: a synthetic varied plan (hero left z=-15, vista +6, staging north, one
  // south-looking sample, one camera on the side leg) PASSES all four checks vs the real comparators.
  if (hm && gr) {
    const arch = loadTs(path.join(REPO_ROOT, "src", "core", "architecture.ts"));
    const synthPlan = arch.computeStreetLegs({ layout: "bend", lengthM: 48, alleyWidthM: 4, seed: 12345, bendDir: "left", bendAt: -10, bendLegM: 16, reserveHeroLot: { side: "left", z: -15, width: 6.2 } });
    const synthFp = {
      slug: "synthetic-varied", layout: "bend", lengthM: 48, seed: 12345,
      heroSide: "left", heroZ: -15, heroZBucket: -15,
      vistaX: 6, vistaMode: "house", vistaZ: -29, vistaBucket: "6",
      axis: "z", featureKind: "bend", featureBucket: round2m(-10),
      stagingZone: "north", stagingCentroid: [0, -14], stagingSamples: 3,
    };
    const synthSamples = [
      { shot: 1, frame: 0, pos: [-14, 1.8, -9], look: [0, 1.5, -12] },
      { shot: 1, frame: 40, pos: [-13, 1.8, -9], look: [0, 1.5, -12] },
      { shot: 2, frame: 60, pos: [0, 1.8, -12], look: [0, 1.5, -6] }, // looks SOUTH — the cross-axis sample
    ];
    const synthEp = { slug: "synthetic-varied", fingerprint: synthFp, samples: synthSamples, legs: synthPlan.legs, plan: synthPlan, streetHeroZ: -15 };
    for (const other of [hm, gr]) {
      const sim = compareFingerprints(synthFp, other);
      if (sim.score >= FLOOR_PLAN_SIMILARITY_THRESHOLD) fails.push(`(d) synthetic varied plan similarity ${sim.score.toFixed(2)} vs '${other.slug}' >= ${FLOOR_PLAN_SIMILARITY_THRESHOLD}`);
    }
    const sFeat = featureFilmed(synthEp);
    if (!sFeat.filmed) fails.push(`(d) synthetic bend must count as filmed (${sFeat.detail})`);
    const sDirs = directionCounts(synthSamples, synthPlan.legs);
    if (sDirs.south === 0 && sDirs["east-west"] === 0) fails.push("(d) synthetic plan has no cross-axis sample (the south look was not counted)");
    const sS1 = shotOneSignature(synthSamples);
    for (const otherSlug of ["hampir-menang", "gorengan-lima-ratus"]) {
      const oS1 = shotOneSignature(loadEpisode(otherSlug).samples);
      if (compareShotOne(sS1, oS1)) fails.push(`(d) synthetic S1 must not match '${otherSlug}' shot 1`);
    }
    if (!fails.some((f) => f.startsWith("(d)"))) note.push("(d) synthetic varied plan (hero left z=-15, vista +6, staging north, 1 south sample, camera on side leg) PASSES all four checks");
  }

  // (e) Determinism + baseline report-only.
  const hmAgain = floorPlanFingerprint("hampir-menang");
  if (JSON.stringify(hm) !== JSON.stringify(hmAgain)) fails.push("(e) floorPlanFingerprint('hampir-menang') is not deterministic across two calls");
  else note.push("(e) fingerprint deterministic across two calls");
  const res = auditEpisode("hampir-menang");
  if (!res.reportOnly) fails.push("(e) hampir-menang must be report-only (it is in config/gate_baselines.json floor_plan) yet the audit did not report it as such");
  if (!res.violations.some((v) => v.includes("[BEND_UNFILMED]"))) fails.push("(e) hampir-menang audit must print a [BEND_UNFILMED] finding (baseline report-only, findings printed)");
  else note.push(`(e) hampir-menang report-only with ${res.violations.length} finding(s) printed, exit 0`);

  for (const m of note) console.log(`  ${m}`);
  if (fails.length) {
    console.error(fails.map((f) => `  FAIL ${f}`).join("\n"));
    console.error(`[FLOOR PLAN SELF-TEST FAIL] ${fails.length} problem(s)`);
    process.exit(1);
  }
  console.log("[FLOOR PLAN SELF-TEST PASS] negative controls fail (identical denah / copy-pasted S1 / unfilmed bend), varied plan passes, determinism + baseline report-only hold.");
}

export function runCli(args = process.argv.slice(2)) {
  process.chdir(REPO_ROOT);
  if (args.includes("--self-test")) {
    selfTest();
    return 0;
  } else if (args.includes("--fingerprint")) {
    const slug = args.find((a) => !a.startsWith("--"));
    if (!slug) {
      console.error("Usage: node scripts/qa_floor_plan.mjs --fingerprint <slug>");
      return 2;
    }
    console.log(JSON.stringify(floorPlanFingerprint(slug)));
    return 0;
  } else {
    const slug = args.find((a) => !a.startsWith("--"));
    if (!slug) {
      console.error("Usage: node scripts/qa_floor_plan.mjs --self-test | <slug> [--report]");
      return 2;
    }
    const res = auditEpisode(slug, { report: args.includes("--report") });
    return res.violations.length && !res.reportOnly ? 1 : 0;
  }
}

const isCliMain =
  Boolean(process.argv[1]) &&
  path.resolve(process.argv[1]).toLowerCase() === path.resolve(fileURLToPath(import.meta.url)).toLowerCase();

if (isCliMain) {
  process.exit(runCli(process.argv.slice(2)));
}
