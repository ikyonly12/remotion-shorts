// Universal L1 Scene Blueprint: Orthogonal Axis A (LocationBible) × Axis B (MoodRecipe) + Mandatory StoryBreakdown Validator.
// Zero story-specific names, cities, or captions hardcoded here. Any narrative beat maps dynamically to [Location × Mood].
import { Cam, V3 } from "./camera";
import { LightKey } from "./lights";
import { PBR_PROFILES, PbrProfileId, PbrQualityProfile } from "./qualityProfile";
import {
  HazardCorridor,
  PlacedPropSpec,
  SurfaceZone,
  extractHeroVisibilityTargets,
  isPointInCameraFrustum,
  validateAndSnapProps,
} from "./propContract";

export type TimeOfDay = "dawn" | "morning" | "midday" | "golden" | "dusk" | "night";
export type WeatherKind = "clear" | "mist" | "overcast" | "rain" | "storm" | "breeze";
export type NarrativeTone = "hopeful" | "melancholy" | "tense" | "warm" | "mystery" | "cozy";
export type ParticleKind = "sunlit_dust" | "ground_mist" | "rain_streaks" | "rain_splashes" | "steam" | "embers" | "fireflies";

export interface HorizonRequirement {
  biome: "forest_valley" | "urban_district" | "suburban_rail" | "coastal_bay" | "indoor_enclosed";
  /** Minimum rendered surrounding ground/environment radius in meters (>= 140m for any non-enclosed exterior). */
  terrainRadiusM: number;
}

export interface MaterialSwatch {
  id: string;
  albedoHex: string;
  roughness: number;
  metalness?: number;
}

/** Axis A: Pure physical architecture, support surfaces, & props — zero baked time-of-day or weather. */
export interface LocationBible {
  id: string;
  name: string;
  horizon: HorizonRequirement;
  surfaces: SurfaceZone[];
  heroProps: PlacedPropSpec[];
  ambientProps: PlacedPropSpec[];
  baseMaterialPalette: MaterialSwatch[];
  /** Physical occlusion / boundary / overhang risks explicit to this location. */
  hazardWatchlist: string[];
  /** Real-world safety exclusion corridors (e.g., active rail track setback). */
  hazardCorridors?: HazardCorridor[];
}

export interface MoodParticleSpec {
  kind: ParticleKind;
  count: number;
  color: string;
  opacity: number;
  size?: number;
  speed?: number;
  minY?: number;
  maxY?: number;
}

export interface MoodInput {
  timeOfDay: TimeOfDay;
  weather: WeatherKind;
  tone: NarrativeTone;
  indoor?: boolean;
  underwater?: boolean;
  /** True when the scene/location contains an active warm fire/lamp/stall source at dusk/night. */
  hasWarmSource?: boolean;
  /** Optional location steam cue (e.g., hot kettle/stall) blended cleanly if weather allows. */
  hasSteamCue?: boolean;
}

/** Axis B: Pure visual lighting, sky, haze, grade, atmospheric particles & audio recipe synthesized from MoodInput. */
export interface MoodRecipe {
  id: string;
  input: MoodInput;
  lightKey: LightKey;
  profile: PbrQualityProfile;
  particles: MoodParticleSpec[];
  audioHint: {
    ambienceTag: string;
    bgmDensity: "sparse" | "steady" | "lush";
    suggestedBpm: number;
  };
}

export interface StoryBeat {
  id: number;
  label: string;
  locationId: string;
  mood: MoodInput;
  camera: Cam;
  /** Optional explicit subtitle/voice cue summary for breakdown traceability. */
  beatIntent?: string;
  /** Prop IDs mentioned/cued by narration/caption that MUST be visible inside this shot's frustum. */
  requiredInFrameProps?: string[];
}

export interface StoryBreakdown {
  title: string;
  locations: LocationBible[];
  beats: StoryBeat[];
}

export interface BreakdownAuditResult {
  valid: boolean;
  violations: string[];
  synthesizedMoods: Record<number, MoodRecipe>;
  heroTargetsByBeat: Record<number, V3[]>;
}

function cloneProfile(p: PbrQualityProfile): PbrQualityProfile {
  return {
    ...p,
    sun: { ...p.sun },
    hemi: { ...p.hemi },
    fog: { ...p.fog },
    sky: { ...p.sky, c: [...p.sky.c] as [string, string, string, string, string], e: [...p.sky.e] as [number, number, number, number, number] },
    grade: {
      amount: p.grade.amount,
      params: {
        ky: [...p.grade.params.ky],
        sat: [...p.grade.params.sat] as [number, number, number],
        tintS: [...p.grade.params.tintS] as [number, number],
        tintM: [...p.grade.params.tintM] as [number, number],
        tintH: [...p.grade.params.tintH] as [number, number],
        vig: [...p.grade.params.vig] as [number, number],
      },
    },
    post: { ...p.post },
    cardLight: { ...p.cardLight },
    scatter: { ...p.scatter },
  };
}

function chooseBaseProfileId(input: MoodInput): { baseId: PbrProfileId; lightKey: LightKey } {
  if (input.underwater) return { baseId: "underwater", lightKey: "moody" };
  if (input.indoor && (input.weather === "rain" || input.weather === "storm")) {
    return { baseId: "overcast_soft", lightKey: "moody" };
  }
  if (input.indoor) return { baseId: "interior_warm", lightKey: "moody" };
  if (input.timeOfDay === "night") return { baseId: "night_rain", lightKey: "night" };
  if (input.timeOfDay === "dusk") {
    return input.weather === "storm" || input.weather === "rain"
      ? { baseId: "night_rain", lightKey: "night" }
      : { baseId: "golden_hour", lightKey: "golden" };
  }
  if (input.weather === "rain" || input.weather === "storm" || input.weather === "overcast") {
    return { baseId: "overcast_soft", lightKey: "moody" };
  }
  if (input.timeOfDay === "dawn" || input.timeOfDay === "golden") {
    return { baseId: "golden_hour", lightKey: "golden" };
  }
  return { baseId: "midday_clear", lightKey: "day" };
}

/**
 * Orthogonally synthesizes a complete MoodRecipe from `{ timeOfDay, weather, tone, indoor, ... }`
 * so lighting, volumetric haze, color grade, particles, and audio cues adapt dynamically to any story beat.
 */
export function synthesizeMoodRecipe(input: MoodInput): MoodRecipe {
  const { baseId, lightKey } = chooseBaseProfileId(input);
  const prof = cloneProfile(PBR_PROFILES[baseId]);
  const particles: MoodParticleSpec[] = [];

  // 1. Time-of-day modulation
  if (input.timeOfDay === "dawn") {
    prof.sun.color = "#ffd099";
    prof.sun.defaultEl = 14;
    prof.sun.intensity = input.weather === "mist" ? 3.15 : 3.45;
    prof.hemi.skyColor = "#9cc0db";
    prof.hemi.groundColor = "#424f3c";
    prof.hemi.intensity = 0.54;
    prof.fog.type = "exp2";
    prof.fog.color = "#c8d4d4";
    prof.fog.density = input.weather === "mist" ? 0.015 : 0.012;
    prof.sky.c = ["#e0cbb4", "#98b8cf", "#5b86ab", "#33587d", "#1d3552"];
    prof.sky.cloudColor = "#f5dcc4";
    prof.scatter.sunGlowCol = "#ffd9a8";
    prof.scatter.horizonWarm = 0.36;
    prof.cardLight = { tint: "#fcead6", shade: "#4d5e59", rimColor: "#ffcf96", rimStrength: 0.36 };
  } else if (input.timeOfDay === "dusk") {
    prof.sun.color = input.weather === "storm" ? "#d6b88e" : "#e8926a";
    prof.sun.defaultEl = 12;
    prof.sun.intensity = input.weather === "storm" ? 2.15 : 2.6;
    prof.hemi.skyColor = input.weather === "storm" ? "#607080" : "#7078a8";
    prof.hemi.groundColor = "#383430";
    prof.hemi.intensity = 0.50;
    prof.fog.type = "exp2";
    prof.fog.color = input.weather === "storm" ? "#464f59" : "#6c6378";
    prof.fog.density = input.weather === "storm" ? 0.024 : 0.018;
    prof.sky.c = input.weather === "storm"
      ? ["#525c69", "#424d5c", "#323c4a", "#232c38", "#171d26"]
      : ["#df8966", "#8c6980", "#4f4b6e", "#2d3052", "#181d38"];
    prof.sky.cloudColor = input.weather === "storm" ? "#636b78" : "#c78377";
    prof.sky.cloudOpacity = input.weather === "storm" ? 0.85 : 0.72;
    prof.scatter.stars = input.weather === "storm" ? 0.0 : 0.28;
    if (input.weather === "storm") {
      prof.grade.params.tintS = [-0.002, -0.002];
      prof.cardLight = { tint: "#e3e8ed", shade: "#3f4650", rimColor: "#9eb8d6", rimStrength: 0.36 };
    }
  } else if (input.timeOfDay === "night") {
    prof.envIntensity = input.hasWarmSource ? 0.30 : 0.24;
    prof.sun.intensity = input.weather === "clear" ? 1.65 : 1.35;
    prof.hemi.intensity = input.hasWarmSource ? 0.55 : 0.45;
    prof.fog.density = input.weather === "clear" ? 0.022 : 0.034;
    prof.scatter.stars = input.weather === "clear" || input.weather === "breeze" ? 0.85 : 0.05;
    prof.sky.cloudOpacity = input.weather === "clear" ? 0.24 : prof.sky.cloudOpacity;
    prof.scatter.wetness = input.weather === "clear" ? 0.08 : prof.scatter.wetness;
    if (input.hasWarmSource) {
      prof.cardLight = { tint: "#ffe0bd", shade: "#2c3852", rimColor: "#ffb86c", rimStrength: 0.38 };
      prof.grade.params.tintM = [0.008, 0.005];
      prof.grade.params.tintH = [0.004, 0.007];
    }
  } else if (input.timeOfDay === "golden" && !input.indoor) {
    prof.sky.c = ["#e8be8c", "#98b8d6", "#5085ba", "#2e5a92", "#1b3a66"];
    prof.sky.cloudColor = "#ffe2ba";
    prof.sky.cloudOpacity = 0.76;
    prof.fog.type = "exp2";
    prof.fog.density = Math.max(0.011, prof.fog.density);
  }

  // 2. Indoor + Weather coupling (rain visible from classroom/house window, soft wet glass mood)
  if (input.indoor) {
    prof.envIntensity = input.weather === "rain" || input.weather === "overcast" ? 0.36 : 0.42;
    prof.sun.intensity = input.weather === "rain" || input.weather === "storm" ? 1.85 : 2.65;
    prof.sun.color = input.weather === "rain" ? "#b8cee3" : "#ffd6a3";
    prof.hemi.skyColor = input.weather === "rain" ? "#7d96b0" : "#b89f86";
    prof.hemi.groundColor = "#3a2e25";
    prof.hemi.intensity = input.weather === "rain" ? 0.58 : 0.48;
    prof.fog.type = "exp2";
    prof.fog.color = input.weather === "rain" ? "#5f7082" : "#382c24";
    prof.fog.density = input.weather === "rain" ? 0.020 : 0.016;
    prof.cardLight = input.weather === "rain"
      ? { tint: "#e3ecf5", shade: "#424f63", rimColor: "#a8c7e8", rimStrength: 0.32 }
      : { tint: "#ffebd4", shade: "#4f3f36", rimColor: "#ffd099", rimStrength: 0.34 };
    prof.scatter.wetness = input.weather === "rain" ? 0.25 : 0.0;
  }

  // 3. Weather modulation & rich layered particle emission
  if (input.weather === "mist") {
    prof.fog.type = "exp2";
    prof.fog.density = Math.min(prof.fog.density, 0.0155);
    particles.push({
      kind: "ground_mist",
      count: 34,
      color: input.timeOfDay === "dawn" ? "#ebe5dc" : "#cfdbe0",
      opacity: 0.24,
      size: 2.8,
      speed: 0.16,
      minY: 0.08,
      maxY: 0.72,
    });
    particles.push({
      kind: "sunlit_dust",
      count: 110,
      color: "#ffe4ad",
      opacity: 0.62,
      size: 0.085,
      speed: 0.26,
      minY: 0.4,
      maxY: 3.6,
    });
  } else if (input.weather === "rain" || input.weather === "storm") {
    prof.scatter.wetness = input.weather === "storm" ? 0.9 : 0.75;
    prof.sky.cloudOpacity = 0.86;
    particles.push({
      kind: "rain_streaks",
      count: input.weather === "storm" ? 180 : 120,
      color: "#d4e6fa",
      opacity: input.indoor ? 0.48 : 0.56,
      size: 0.018,
      speed: input.weather === "storm" ? 12.0 : 9.0,
      minY: 0.15,
      maxY: 8.0,
    });
    if (!input.indoor) {
      particles.push({
        kind: "rain_splashes",
        count: input.weather === "storm" ? 65 : 40,
        color: "#c8dff5",
        opacity: 0.48,
        size: 0.18,
        speed: 3.2,
        minY: 0.02,
        maxY: 0.18,
      });
    }
  } else if (input.weather === "breeze" || input.weather === "clear") {
    if (input.timeOfDay !== "night") {
      particles.push({
        kind: "sunlit_dust",
        count: 95,
        color: input.timeOfDay === "golden" || input.timeOfDay === "dawn" ? "#ffe0a3" : "#fff6e5",
        opacity: 0.54,
        size: 0.075,
        speed: input.weather === "breeze" ? 0.42 : 0.22,
        minY: 0.4,
        maxY: 3.8,
      });
    }
  }

  if (input.hasWarmSource && input.timeOfDay === "night") {
    particles.push({
      kind: "embers",
      count: 52,
      color: "#ff9436",
      opacity: 0.86,
      size: 0.068,
      speed: 0.92,
      minY: 0.15,
      maxY: 3.0,
    });
    particles.push({
      kind: "fireflies",
      count: 42,
      color: "#c8ff68",
      opacity: 0.78,
      size: 0.09,
      speed: 0.48,
      minY: 0.35,
      maxY: 2.6,
    });
  }

  if (input.hasSteamCue) {
    particles.push({
      kind: "steam",
      count: 10,
      color: "#f7f1e6",
      opacity: 0.16,
      size: 0.16,
      speed: 0.52,
      minY: 0.82,
      maxY: 1.48,
    });
  }

  // 4. Narrative Tone grading modulation (keeps luminance safe while giving unmistakable emotional flavor)
  const toneVig: Record<NarrativeTone, [number, number]> = {
    hopeful: [0.18, 0.52],
    warm: [0.22, 0.48],
    cozy: [0.26, 0.46],
    melancholy: [0.34, 0.44],
    mystery: [0.40, 0.42],
    tense: [0.46, 0.40],
  };
  prof.grade.params.vig = toneVig[input.tone];
  if (input.tone === "melancholy") {
    prof.grade.params.sat = [
      Math.max(0.75, prof.grade.params.sat[0] * 0.92),
      Math.max(0.82, prof.grade.params.sat[1] * 0.90),
      Math.max(0.84, prof.grade.params.sat[2] * 0.92),
    ];
    prof.grade.params.tintS = [0.008, -0.004];
  } else if (input.tone === "tense") {
    prof.grade.params.tintS = [0.007, -0.006];
    prof.grade.params.tintH = [-0.003, 0.003];
    prof.sun.intensity *= 0.92;
  } else if (input.tone === "warm" || input.tone === "cozy") {
    prof.grade.params.tintM = [0.006, 0.006];
    prof.grade.params.tintH = [0.003, 0.006];
  } else if (input.tone === "hopeful") {
    prof.grade.params.sat = [
      Math.min(1.16, prof.grade.params.sat[0] * 1.04),
      Math.min(1.18, prof.grade.params.sat[1] * 1.05),
      Math.min(1.14, prof.grade.params.sat[2] * 1.03),
    ];
  }

  // Strictly keep paper bloom clamp safe so white paper faces & matte plaques never radioactive-bloom
  prof.post.bloomThreshold = Math.max(1.25, prof.post.bloomThreshold);

  const ambienceTag = [
    input.indoor ? "interior" : "exterior",
    input.timeOfDay,
    input.weather,
    input.tone,
  ].join("_");
  const bgmDensity =
    input.tone === "tense" || input.tone === "hopeful" ? "lush" : input.tone === "mystery" || input.tone === "melancholy" ? "sparse" : "steady";
  const suggestedBpm =
    input.tone === "tense" ? 112 : input.tone === "hopeful" ? 104 : input.tone === "warm" || input.tone === "cozy" ? 92 : 78;

  return {
    id: `${input.timeOfDay}_${input.weather}_${input.tone}${input.indoor ? "_in" : ""}`,
    input,
    lightKey,
    profile: prof,
    particles,
    audioHint: { ambienceTag, bgmDensity, suggestedBpm },
  };
}

/** Convenience helper returning the synthesized PbrQualityProfile for any MoodInput. */
export function moodRecipeToPbrProfile(input: MoodInput): PbrQualityProfile {
  return synthesizeMoodRecipe(input).profile;
}

/**
 * Mandatory Pre-Render StoryBreakdown Gate:
 * Validates every LocationBible (surfaces, swatches, hazard list) and audits every beat's active camera
 * against Prop Placement Contract rules + shot angle diversity before scene execution or rendering.
 */
export function validateStoryBreakdown(breakdown: StoryBreakdown): BreakdownAuditResult {
  const violations: string[] = [];
  const locMap = new Map<string, LocationBible>();
  const synthesizedMoods: Record<number, MoodRecipe> = {};
  const heroTargetsByBeat: Record<number, V3[]> = {};

  if (!breakdown.locations.length) {
    violations.push("[BREAKDOWN] No LocationBible definitions supplied");
  }
  if (!breakdown.beats.length) {
    violations.push("[BREAKDOWN] No StoryBeat definitions supplied");
  }

  for (const loc of breakdown.locations) {
    if (locMap.has(loc.id)) {
      violations.push(`[BREAKDOWN] Duplicate location id '${loc.id}'`);
    }
    locMap.set(loc.id, loc);
    if (!loc.surfaces.length) violations.push(`[LOCATION:${loc.id}] Missing SurfaceZone list`);
    if (!loc.baseMaterialPalette.length) violations.push(`[LOCATION:${loc.id}] Missing baseMaterialPalette`);
    if (!loc.hazardWatchlist.length) violations.push(`[LOCATION:${loc.id}] Missing hazardWatchlist notes`);
    if (!loc.horizon) {
      violations.push(`[HORIZON_GROUNDING] Location '${loc.id}' missing horizon requirement`);
    } else if (loc.horizon.biome !== "indoor_enclosed" && loc.horizon.terrainRadiusM < 140) {
      violations.push(
        `[HORIZON_GROUNDING] Exterior '${loc.id}' terrainRadiusM=${loc.horizon.terrainRadiusM}m (< 140m minimum to prevent floating-island horizon cut)`,
      );
    }
  }

  for (let i = 0; i < breakdown.beats.length; i++) {
    const beat = breakdown.beats[i];
    const loc = locMap.get(beat.locationId);
    if (!loc) {
      violations.push(`[BEAT:${beat.id}] Unknown locationId '${beat.locationId}'`);
      continue;
    }

    synthesizedMoods[beat.id] = synthesizeMoodRecipe(beat.mood);
    const allProps = [...loc.heroProps, ...loc.ambientProps];
    const contract = validateAndSnapProps(loc.surfaces, allProps, {
      camSpec: beat.camera,
      hazardCorridors: loc.hazardCorridors,
    });
    for (const v of contract.violations) {
      violations.push(`[BEAT:${beat.id} @ ${loc.id}] ${v}`);
    }
    heroTargetsByBeat[beat.id] = extractHeroVisibilityTargets(loc.heroProps);

    // Enforce Script-to-Visual match: cues named in beat MUST be visible inside the camera frustum
    if (beat.requiredInFrameProps?.length) {
      for (const reqId of beat.requiredInFrameProps) {
        const targetProp = allProps.find((p) => p.id === reqId);
        if (!targetProp) {
          violations.push(`[SCRIPT_VISUAL_MATCH] Beat ${beat.id} requires prop '${reqId}', not defined in '${loc.id}'`);
        } else {
          const py = (targetProp.y ?? 0) + (targetProp.height ?? 1.2) * 0.5;
          if (!isPointInCameraFrustum([targetProp.x, py, targetProp.z], beat.camera, 9 / 16, 0.96)) {
            violations.push(
              `[SCRIPT_VISUAL_MATCH] Beat ${beat.id} misses scripted anchor '${reqId}' at (${targetProp.x.toFixed(1)}, ${py.toFixed(1)}, ${targetProp.z.toFixed(1)}) inside active camera frustum`,
            );
          }
        }
      }
    }

    // Prevent stagnant duplicate camera angles within the same location across consecutive beats
    if (i > 0) {
      const prev = breakdown.beats[i - 1];
      if (prev.locationId === beat.locationId) {
        const dp = Math.hypot(
          beat.camera.pos[0] - prev.camera.pos[0],
          beat.camera.pos[1] - prev.camera.pos[1],
          beat.camera.pos[2] - prev.camera.pos[2],
        );
        const df = Math.abs(beat.camera.fov - prev.camera.fov);
        if (dp < 0.35 && df < 4) {
          violations.push(
            `[CAMERA_DIVERSITY] Beat ${beat.id} repeats nearly identical camera from Beat ${prev.id} inside '${loc.id}' (dp=${dp.toFixed(2)}m, dfov=${df})`,
          );
        }
      }
    }
  }

  return {
    valid: violations.length === 0,
    violations,
    synthesizedMoods,
    heroTargetsByBeat,
  };
}
