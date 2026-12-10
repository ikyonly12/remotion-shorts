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
  projectNdc,
  validateAndSnapProps,
} from "./propContract";
import { findGroundWaterOverlaps } from "./surfaceRegistry";

export type TimeOfDay = "dawn" | "morning" | "midday" | "golden" | "dusk" | "night";
export type WeatherKind = "clear" | "mist" | "overcast" | "rain" | "storm" | "breeze";
export type NarrativeTone = "hopeful" | "melancholy" | "tense" | "warm" | "mystery" | "cozy";
export type ParticleKind = "sunlit_dust" | "ground_mist" | "rain_streaks" | "rain_splashes" | "steam" | "embers" | "fireflies";

export interface HorizonRequirement {
  biome: "forest_valley" | "urban_district" | "suburban_rail" | "coastal_bay" | "indoor_enclosed";
  /** Minimum rendered surrounding ground/environment radius in meters (>= 140m for any non-enclosed exterior). */
  terrainRadiusM: number;
  /** World-space origin [x, y, z] of the horizon ring when the location is staged away from [0, 0, 0]. */
  center?: V3;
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
  /** Real-world safety exclusion corridors (e.g., active rail track or vehicle road carriageway setback). */
  hazardCorridors?: HazardCorridor[];
  /** Synchronized world clock time (HH:MM, e.g. "05:30") shared across ALL wall & alarm clocks in this location. */
  worldClockTime?: string;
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

export interface BeatActorMotion {
  id: string;
  mode: "walk" | "run" | "stand" | "sit" | "crouch" | "ride_bike" | "ride_moto";
  from: V3;
  to: V3;
  durationSec: number;
}

export interface BeatDoorClearance {
  actorId: string;
  actorPos: V3;
  doorHinge: V3;
  doorWidth?: number;
}

export interface BeatActionAssetReq {
  actionKeyword: string;
  assetKind: string;
  propId?: string;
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
  /** Active speaking character metadata (enforces MCU/MS speaker framing on dialogue beats). */
  speakingActor?: { id: string; pos: V3; isDialogue?: boolean; headHeight?: number };
  /** Audio onset frame vs visual cut/reveal frame for tight <= 3f lead-in sync validation. */
  audioCueFrame?: number;
  visualCueFrame?: number;
  /** Actor locomotion trajectories checked against stationary walk/pedal-in-place bugs. */
  actorMotions?: BeatActorMotion[];
  /** Door swing clearance checks preventing actors from intersecting opening door panels. */
  doorClearances?: BeatDoorClearance[];
  /** Explicit vehicle/tool actions requiring a concrete 3D/2D asset (blocks empty-handed substitution). */
  requiredCoreAssets?: BeatActionAssetReq[];
  /** Optional crossfade duration (frames); MUST be 0 on hard location changes to prevent 2D actor ghosting! */
  xfade?: number;
  /** Rule B declared shot transition (L040): "dissolve" exempts a declared cross-location xfade from [TRANSITION_GHOSTING]. */
  transition?: "dissolve" | "cut";
  /** Explicit chronological time jump flag (L105: allows backward lighting shifts like night -> golden when spoken). */
  timeJump?: boolean;
  /** Non-speaking visible actors checked against awkward half-face viewport edge cropping (`[EDGE_CROP_ACTOR]`). */
  passiveActors?: Array<{ id: string; pos: V3; headHeight?: number }>;
  /** Narrative character states in this beat (e.g. `{ mbah: "sleeping" }`) checked against premature background resets! */
  characterStates?: Record<string, string>;
  /** Longest continuous unchanged acting pose hold in this beat (seconds); speaking characters MUST stay <= 2.4s! */
  maxSinglePoseSec?: number;
  /**
   * P2 Clue 2 reframe declaration (qa_mystery.mjs [CLUE_2_REFRAMES]): the
   * beat where Clue 1's prop is shown AGAIN with a different camera family
   * than its debut shot. The gate verifies (a) clue1_prop is the subject
   * of `shot`, (b) that shot's camera family differs from Clue 1's debut.
   * Declaring this replaces the gate's derivation (earliest first-subject
   * clue prop + search in the 33–60% Clue 2 window).
   */
  reframes?: { clue1_prop: string; shot: number };
}

export interface CharacterStateTransition {
  actorId: string;
  fromState: string;
  toState: string;
  /** Beat ID where the trigger happens (actor MUST remain in `fromState` for beats strictly prior to this!). */
  triggerBeatId: number;
}

export interface PropChronologySpec {
  propId: string;
  statesByBeat: Record<number, "absent" | "arriving" | "parked" | "departing">;
}

/** Script-first World Context Manifest (v3.2 Anti-LLM-Laziness & Reality Contract). */
export interface WorldContextManifest {
  /** Narrative setting type derived strictly from SCRIPT.md (e.g., "bengkel_pinggir_jalan", "pasar_subuh", "gang_padat_kota"). */
  settingType: string;
  /** Regional architecture archetype chosen (must not repeat last 2 episodes in anti_repetition_ledger.json). */
  villageArchetype: string;
  /** Primary lighting/weather mood (e.g., "golden_afternoon", "morning_mist", "overcast_breeze"). */
  primaryTimeMood: string;
  /** Contextual buildings/structures tailored specifically to this script (zero generic box copy-paste). */
  contextualStructures: string[];
  /** CC0 Poly Haven / AmbientCG glTF models & decals actively placed in this episode. */
  cc0AssetsUsed: string[];
  /** Newly acquired CC0 assets or newly sculpted src/core/ builders introduced by this episode. */
  newAssetsAdded: string[];
  /** Creative Playbook surprise devices used (must include >= 1 cutaway/visual surprise). */
  surpriseDevices: string[];
  /** Explicit SignStyle variants used across episode signage (blocks identical green-white clones!). */
  signStylesUsed?: string[];
  /** Confirms street locations enforce Road Right-of-Way zoning (buildings sit on roadside lots, never mid-carriageway). */
  roadZoningApplied?: boolean;
}

export interface StoryBreakdown {
  title: string;
  locations: LocationBible[];
  beats: StoryBeat[];
  /** Mandatory on all v3.1+ episodes: enforces script-to-world context fit, anti-repetition & novelty quota. */
  worldContext?: WorldContextManifest;
  /** Optional v3.2 character state continuity transitions (prevents sleeping actors waking early in background!). */
  stateTransitions?: CharacterStateTransition[];
  /** Optional v3.2 vehicle/prop chronological timelines (prevents vehicle teleportation across beats!). */
  propTimelines?: PropChronologySpec[];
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

  // 1. Time-of-day modulation (v3.3: luminous sunlit golden/dawn/dusk skies — never premature dark/overcast!)
  if (input.timeOfDay === "dawn") {
    prof.sun.color = "#ffd094";
    prof.sun.defaultEl = 14;
    prof.sun.defaultAzOffset = 20;
    prof.sun.intensity = input.weather === "mist" ? 3.65 : 4.05;
    prof.hemi.skyColor = "#a2c6e6";
    prof.hemi.groundColor = "#5a5642";
    prof.hemi.intensity = 0.44;
    prof.fog.type = "exp2";
    prof.fog.color = "#d6d9d4";
    prof.fog.density = input.weather === "mist" ? 0.014 : 0.011;
    prof.sky.c = ["#f6dab8", "#c2d4e8", "#74a4d2", "#3e72ac", "#224678"];
    prof.sky.cloudColor = "#ffebd2";
    prof.sky.cloudOpacity = 0.84;
    prof.scatter.sunGlowCol = "#ffd9a2";
    prof.scatter.sunGlowStr = 0.78;
    prof.scatter.horizonWarm = 0.46;
    prof.cardLight = { tint: "#fff0dc", shade: "#455b60", rimColor: "#ffd292", rimStrength: 0.50 };
  } else if (input.timeOfDay === "dusk") {
    const stormy = input.weather === "storm" || input.weather === "rain";
    prof.sun.color = stormy ? "#d6b88e" : "#ffb468";
    prof.sun.defaultEl = 14;
    prof.sun.defaultAzOffset = 18;
    prof.sun.intensity = stormy ? 2.15 : 4.35;
    prof.hemi.skyColor = stormy ? "#607080" : "#92b0e0";
    prof.hemi.groundColor = stormy ? "#383430" : "#b5744a";
    prof.hemi.intensity = stormy ? 0.50 : 0.34;
    prof.fog.type = "exp2";
    prof.fog.color = stormy ? "#464f59" : "#d8b290";
    prof.fog.density = stormy ? 0.024 : 0.0125;
    prof.sky.c = stormy
      ? ["#525c69", "#424d5c", "#323c4a", "#232c38", "#171d26"]
      : ["#ffd498", "#f0a974", "#9888b8", "#4d6ba0", "#264378"];
    prof.sky.cloudColor = stormy ? "#636b78" : "#ffdcb0";
    prof.sky.cloudOpacity = stormy ? 0.85 : 0.84;
    prof.scatter.sunGlowCol = stormy ? "#c8b090" : "#ffc278";
    prof.scatter.sunGlowStr = stormy ? 0.14 : 0.86;
    prof.scatter.horizonWarm = stormy ? 0.08 : 0.56;
    prof.scatter.stars = stormy ? 0.0 : 0.04;
    if (stormy) {
      prof.grade.params.tintS = [-0.002, -0.002];
      prof.cardLight = { tint: "#e3e8ed", shade: "#3f4650", rimColor: "#9eb8d6", rimStrength: 0.36 };
    } else {
      prof.cardLight = { tint: "#ffe0ba", shade: "#3b5268", rimColor: "#ffd694", rimStrength: 0.60 };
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
    prof.sun.intensity = 4.4;
    prof.sun.defaultEl = 17;
    prof.sun.defaultAzOffset = 18;
    prof.sky.c = ["#ffdaaa", "#e2c8b0", "#7baade", "#3e78c8", "#224e94"];
    prof.sky.cloudColor = "#ffe8c6";
    prof.sky.cloudOpacity = 0.84;
    prof.scatter.sunGlowCol = "#ffc478";
    prof.scatter.sunGlowStr = 0.85;
    prof.scatter.horizonWarm = 0.48;
    prof.cardLight = { tint: "#ffe0be", shade: "#385a6a", rimColor: "#ffdf9e", rimStrength: 0.58 };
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
  if (breakdown.worldContext) {
    const wc = breakdown.worldContext;
    if (!wc.settingType.trim()) violations.push("[WORLD_CONTEXT_FIT] Missing worldContext.settingType");
    if (!wc.contextualStructures?.length) {
      violations.push("[WORLD_CONTEXT_FIT] worldContext.contextualStructures must list >= 1 script-specific building/structure");
    }
    if ((wc.cc0AssetsUsed?.length ?? 0) < 2) {
      violations.push("[WORLD_CONTEXT_FIT] worldContext.cc0AssetsUsed must place >= 2 real CC0 Poly Haven/AmbientCG models or decals");
    }
    if (!wc.newAssetsAdded?.length) {
      violations.push("[NOVELTY_QUOTA] worldContext.newAssetsAdded must include >= 1 newly acquired CC0 asset or newly sculpted core builder");
    }
    if (!wc.surpriseDevices?.length) {
      violations.push("[SURPRISE_QUOTA] worldContext.surpriseDevices must include >= 1 creative playbook device (e.g. creative_world_cutaway)");
    }
    if (wc.signStylesUsed !== undefined) {
      const uniqSigns = new Set(wc.signStylesUsed.filter(Boolean));
      if (uniqSigns.has("plang_rt_rw") || uniqSigns.has("classic_enamel")) {
        violations.push("[SIGNAGE_VARIETY] Legacy green-white boards ('plang_rt_rw' / 'classic_enamel') are permanently removed in v3.3 — use authentic Indonesian styles (papan_kayu_cat, spanduk_warung, papan_kapur, seng_jadul, neon_box, poster_kertas, plat_nomor_rumah)");
      } else if (uniqSigns.size === 0) {
        violations.push("[SIGNAGE_VARIETY] worldContext.signStylesUsed must declare >= 1 authentic SignStyle (papan_kayu_cat, spanduk_warung, papan_kapur, seng_jadul, neon_box, poster_kertas, plat_nomor_rumah)");
      }
    }
    if (wc.roadZoningApplied) {
      for (const loc of breakdown.locations) {
        if (loc.horizon.biome !== "indoor_enclosed" && (!loc.hazardCorridors || loc.hazardCorridors.length === 0)) {
          violations.push(`[ROAD_RIGHT_OF_WAY] Exterior location '${loc.id}' enables roadZoningApplied but defines 0 hazardCorridors — attach street.zoning.roadCorridor!`);
        }
      }
    }
  }

  for (const loc of breakdown.locations) {
    if (locMap.has(loc.id)) {
      violations.push(`[BREAKDOWN] Duplicate location id '${loc.id}'`);
    }
    locMap.set(loc.id, loc);
    if (!loc.surfaces.length) violations.push(`[LOCATION:${loc.id}] Missing SurfaceZone list`);
    // S3d (L064): a `ground` zone that overlaps a `water` zone is a blanket
    // that swallows the water — `resolveSurfaceAt` prefers ground, so a
    // prop standing in the gutter resolves to "ground" and [WATER_CLIP]
    // can never fire (the gosip `street_floor` 50×60 m blanket did exactly
    // this). Split the ground around the water instead of blanketing it.
    for (const ov of findGroundWaterOverlaps(loc.surfaces)) {
      violations.push(
        `[SURFACE_OVERLAP] Location '${loc.id}': ground zone '${ov.ground.id}' overlaps water zone '${ov.water.id}' by ${ov.overlapArea.toFixed(1)} m² — a ground blanket must never swallow water; declare the water zone and split the ground around it (see L064)`,
      );
    }
    if (!loc.baseMaterialPalette.length) violations.push(`[LOCATION:${loc.id}] Missing baseMaterialPalette`);
    if (!loc.hazardWatchlist.length) violations.push(`[LOCATION:${loc.id}] Missing hazardWatchlist notes`);
    if (!loc.horizon) {
      violations.push(`[HORIZON_GROUNDING] Location '${loc.id}' missing horizon requirement`);
    } else if (loc.horizon.biome !== "indoor_enclosed") {
      if (loc.horizon.terrainRadiusM < 140) {
        violations.push(
          `[HORIZON_GROUNDING] Exterior '${loc.id}' terrainRadiusM=${loc.horizon.terrainRadiusM}m (< 140m minimum to prevent floating-island horizon cut)`,
        );
      }
      if (loc.heroProps.length > 0) {
        const hx = loc.horizon.center?.[0] ?? 0;
        const hz = loc.horizon.center?.[2] ?? 0;
        const mx = loc.heroProps.reduce((s, p) => s + p.x, 0) / loc.heroProps.length;
        const mz = loc.heroProps.reduce((s, p) => s + p.z, 0) / loc.heroProps.length;
        const hDist = Math.hypot(mx - hx, mz - hz);
        if (hDist > 32) {
          if (loc.horizon.center) {
            violations.push(
              `[HORIZON_GROUNDING] Exterior '${loc.id}' hero props centered at (${mx.toFixed(1)}, ${mz.toFixed(1)}) diverge ${hDist.toFixed(1)}m (>32m) from horizon.center (${hx}, ${hz})`,
            );
          } else {
            console.warn(
              `[HORIZON_WARN] Exterior '${loc.id}' hero props at (${mx.toFixed(1)}, ${mz.toFixed(1)}) are ${hDist.toFixed(1)}m from origin — pass horizon.center in Breakdown & createHorizonEnvironment`,
            );
          }
        }
      }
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

    // Speaker Framing Gate: when a character speaks dialogue in their own voice, frame them in MCU/MS inside safe zone
    if (beat.speakingActor?.isDialogue) {
      const sp = beat.speakingActor;
      const headPt: V3 = [sp.pos[0], sp.pos[1] + (sp.headHeight ?? 1.48), sp.pos[2]];
      const ndc = projectNdc(headPt, beat.camera, 9 / 16);
      const camDist = Math.hypot(
        beat.camera.pos[0] - headPt[0],
        beat.camera.pos[1] - headPt[1],
        beat.camera.pos[2] - headPt[2],
      );
      if (!ndc.inFront || Math.abs(ndc.x) > 0.78 || Math.abs(ndc.y) > 0.85) {
        violations.push(
          `[SPEAKER_FRAMING] Beat ${beat.id} dialogue speaker '${sp.id}' falls outside safe MCU frame (ndc=[${ndc.x.toFixed(2)}, ${ndc.y.toFixed(2)}], inFront=${ndc.inFront})`,
        );
      }
      if (camDist > 5.8 || beat.camera.fov > 54) {
        violations.push(
          `[SPEAKER_FRAMING] Beat ${beat.id} dialogue speaker '${sp.id}' framed too wide/far (dist=${camDist.toFixed(2)}m > 5.8m or fov=${beat.camera.fov} > 54) — use speakerCloseShot()`,
        );
      }
    }

    // Visual Cue Lead-In Gate: visual reveal must align within <= 3 frames (0.1s) of audio cue
    if (beat.audioCueFrame !== undefined && beat.visualCueFrame !== undefined) {
      const lag = Math.abs(beat.visualCueFrame - beat.audioCueFrame);
      if (lag > 3) {
        violations.push(
          `[VISUAL_CUE_SYNC] Beat ${beat.id} visualCueFrame (${beat.visualCueFrame}) diverges ${lag}f (>3f) from audioCueFrame (${beat.audioCueFrame})`,
        );
      }
    }

    // Locomotion Gate: walking/running/riding poses over >= 0.4s must translate >= 0.20m in XZ (no walk-in-place)
    if (beat.actorMotions?.length) {
      for (const m of beat.actorMotions) {
        if ((m.mode === "walk" || m.mode === "run" || m.mode === "ride_bike" || m.mode === "ride_moto") && m.durationSec >= 0.4) {
          const moved = Math.hypot(m.to[0] - m.from[0], m.to[2] - m.from[2]);
          if (moved < 0.2) {
            violations.push(
              `[LOCOMOTION] Beat ${beat.id} actor '${m.id}' in mode='${m.mode}' for ${m.durationSec.toFixed(2)}s moved only ${moved.toFixed(2)}m (<0.20m) — walk/pedal-in-place forbidden`,
            );
          }
        }
      }
    }

    // Door Swing Clearance Gate: actors must stand clear of door panel swing arc
    if (beat.doorClearances?.length) {
      for (const dc of beat.doorClearances) {
        const minClear = (dc.doorWidth ?? 0.95) + 0.12;
        const dist = Math.hypot(dc.actorPos[0] - dc.doorHinge[0], dc.actorPos[2] - dc.doorHinge[2]);
        if (dist < minClear) {
          violations.push(
            `[DOOR_CLEARANCE] Beat ${beat.id} actor '${dc.actorId}' stands ${dist.toFixed(2)}m from door hinge (< ${minClear.toFixed(2)}m swing clearance)`,
          );
        }
      }
    }

    // Action-to-Core-DB Gate: scripted vehicle/tool actions must reference a concrete prop in LocationBible
    if (beat.requiredCoreAssets?.length) {
      for (const req of beat.requiredCoreAssets) {
        const matched = req.propId
          ? allProps.some((p) => p.id === req.propId)
          : allProps.some((p) => p.kind === req.assetKind);
        if (!matched) {
          violations.push(
            `[ACTION_CORE_ASSET] Beat ${beat.id} action '${req.actionKeyword}' requires assetKind='${req.assetKind}'${req.propId ? ` (propId='${req.propId}')` : ""} missing in '${loc.id}' — build & promote reusable rig in src/core/`,
          );
        }
      }
    }

    // Prevent stagnant duplicate camera angles within the same location across consecutive beats
    if (i > 0) {
      const prev = breakdown.beats[i - 1];
      if (prev.locationId !== beat.locationId && (beat.xfade ?? 0) > 0 && beat.transition !== "dissolve") {
        violations.push(
          `[TRANSITION_GHOSTING] Beat ${beat.id} crosses locations ('${prev.locationId}' -> '${beat.locationId}') with UNDECLARED xfade=${beat.xfade} > 0 — declare transition: "dissolve" (Rule B, L040) or use a hard cut (xfade: 0)`,
        );
      }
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

    // Passive actor viewport edge-crop guard (v3.2 — prevents half-sliced heads on left/right screen edge)
    if (beat.passiveActors?.length) {
      for (const pa of beat.passiveActors) {
        const headPt: V3 = [pa.pos[0], pa.pos[1] + (pa.headHeight ?? 1.46), pa.pos[2]];
        const ndc = projectNdc(headPt, beat.camera, 9 / 16);
        if (ndc.inFront && Math.abs(ndc.x) > 0.84 && Math.abs(ndc.x) < 1.06 && Math.abs(ndc.y) < 0.95) {
          violations.push(
            `[EDGE_CROP_ACTOR] Beat ${beat.id} passive actor '${pa.id}' is half-sliced at viewport edge (ndcX=${ndc.x.toFixed(2)}) — step inside (|ndcX|<=0.80) or clear outside`,
          );
        }
      }
    }

    // Intra-shot single-pose freeze guard for speaking actors (v3.2 — prevents 4s frozen hands-up poses)
    if (beat.speakingActor?.isDialogue && beat.maxSinglePoseSec !== undefined && beat.maxSinglePoseSec > 2.4) {
      violations.push(
        `[POSE_FREEZE] Beat ${beat.id} dialogue actor '${beat.speakingActor.id}' holds one static pose for ${beat.maxSinglePoseSec.toFixed(2)}s (>2.4s) — transition ArmPose mid-sentence!`,
      );
    }
  }

  // Character state continuity transitions across beats (v3.2 — prevents sleeping actors waking early in background!)
  if (breakdown.stateTransitions?.length) {
    for (const tr of breakdown.stateTransitions) {
      for (const b of breakdown.beats) {
        const st = b.characterStates?.[tr.actorId];
        if (!st) continue;
        if (b.id < tr.triggerBeatId && st === tr.toState) {
          violations.push(
            `[STATE_CONTINUITY] Actor '${tr.actorId}' enters '${tr.toState}' prematurely in Beat ${b.id} (trigger is Beat ${tr.triggerBeatId}; must remain '${tr.fromState}')`,
          );
        }
      }
    }
  }

  // Vehicle / hero prop chronological timeline guard (v3.2 — prevents vehicle already parked at destination before arriving!)
  if (breakdown.propTimelines?.length) {
    for (const pt of breakdown.propTimelines) {
      const ids = Object.keys(pt.statesByBeat).map(Number).sort((a, b) => a - b);
      let seenParkedAtDest = false;
      let firstParkedId = -1;
      for (const bid of ids) {
        const st = pt.statesByBeat[bid];
        if (st === "parked" && !seenParkedAtDest) {
          seenParkedAtDest = true;
          firstParkedId = bid;
        } else if (st === "arriving" && seenParkedAtDest) {
          violations.push(
            `[PROP_CONTINUITY] Prop '${pt.propId}' is already 'parked' in Beat ${firstParkedId} BEFORE 'arriving' in Beat ${bid} (teleportation bug!)`,
          );
        }
      }
    }
  }

  // Vehicle dismount continuity guard (L120): never teleport an actor off a moving ride_moto/ride_bike into distant `stand`/`crouch`/`walk`
  for (let i = 1; i < breakdown.beats.length; i++) {
    const prev = breakdown.beats[i - 1];
    const beat = breakdown.beats[i];
    if (prev.locationId !== beat.locationId || beat.timeJump) continue;
    for (const m of beat.actorMotions ?? []) {
      if (m.mode !== "stand" && m.mode !== "crouch" && m.mode !== "walk") continue;
      const pm = (prev.actorMotions ?? []).find((x) => x.id === m.id && (x.mode === "ride_moto" || x.mode === "ride_bike"));
      if (!pm) continue;
      const jumpDist = Math.hypot(m.from[0] - pm.to[0], m.from[2] - pm.to[2]);
      if (jumpDist > 0.9) {
        violations.push(
          `[ACTOR_DISMOUNT_TELEPORT] Beat ${beat.id}: actor '${m.id}' switches from '${pm.mode}' ending at (${pm.to[0].toFixed(2)}, ${pm.to[2].toFixed(2)}) in Beat ${prev.id} to '${m.mode}' at (${m.from[0].toFixed(2)}, ${m.from[2].toFixed(2)}) — ${jumpDist.toFixed(2)}m (>0.90m) instant teleport! Keep actor next to stopped vehicle (<=0.90m) or execute action seated with legKickLeft/armPose (L120).`,
        );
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
