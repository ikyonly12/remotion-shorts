// Declarative Episode Schema & Validation Contract (`src/core/episodeSchema.ts`).
// Single source of truth used by `scripts/compile_episode.mjs` and `src/core/DeclarativeWorld.ts`
// to compile concise narrative/staging specs into complete, multi-gate verified Remotion + Three.js episodes.
import type { Cam, V3 } from "./camera";
import type { HorizonBiome } from "./horizon";
import type { KeepOutZone } from "./keepOut";
import type { LightKey } from "./lights";
import type { PBRRoomKitOpts } from "./dressing";
import type { PlacedPropSpec, HazardCorridor, SurfaceZone } from "./propContract";
import type {
  CharacterStateTransition,
  HorizonRequirement,
  MaterialSwatch,
  MoodInput,
  MoodParticleSpec,
  PropChronologySpec,
  WorldContextManifest,
} from "./sceneBlueprint";
import type { SignStyle, WallArtTheme } from "./textures";
import type { ArmPose, Expr, HeldProp, Outfit } from "./toon";
import type { StreetPaletteSpec } from "./architecture";
import type { FarFieldOpts } from "./farField";

export interface CastOutfitDecl {
  /** Either an inline Outfit literal (explicit `gender` required) or a preset name from `HERO_OUTFIT_PRESETS`. */
  preset?: string;
  outfit?: Outfit;
  overrides?: Partial<Outfit>;
  role?: string;
  defaultLook?: number;
}

export interface LocationDecl {
  id: string;
  name: string;
  horizon: HorizonRequirement;
  worldClockTime?: string;
  surfaces: SurfaceZone[];
  baseMaterialPalette: MaterialSwatch[];
  hazardWatchlist: string[];
  hazardCorridors?: HazardCorridor[];
  /** Group/prop IDs visible ONLY when the active shot's beat belongs to this location (prevents L090 collapse). */
  visibleGroupIds?: string[];
}

export interface BespokeStreetDecl extends StreetPaletteSpec {
  id: string;
  description: string;
}

export interface StreetDecl {
  key: string;
  offset?: V3;
  useSitePlan?: boolean;
  archetype?: string;
  seed?: number;
  lengthM?: number;
  alleyWidthM?: number;
  layout?: "straight" | "bend" | "t_junction" | "plaza" | "dead_end" | "variable_width";
  sideDetail?: "none" | "hero_lot" | "all";
  withDrainGutter?: boolean;
  heroLotWidthM?: number;
  customPalette?: BespokeStreetDecl;
}

export interface HorizonDecl {
  key: string;
  biome: HorizonBiome;
  setting: string;
  center?: V3;
  baseY?: number;
  innerClearR?: number;
  outerRadius?: number;
  groundColor?: string;
  ridgeColor?: string;
  foliageColor?: string;
  corridorHalfW?: number;
  warmCityLights?: boolean;
  keepOut?: Array<Pick<KeepOutZone, "xMin" | "xMax" | "zMin" | "zMax"> & Partial<KeepOutZone>>;
  farField?: FarFieldOpts;
}

export interface SignaturePropDecl {
  /** Matches `sig_<id>` in SITE_PLAN.signatures (`id` without the `sig_` prefix). */
  id: string;
  pos: V3;
  rotY?: number;
  kind?: "bale_bambu" | "pos_ronda" | "bench" | "sign" | "primitives" | "cc0";
  glbKey?: string;
  targetHeight?: number;
  labelLines?: string[];
  signStyle?: SignStyle;
  parts?: PrimitivePartSpec[];
}

export interface LightPairDecl {
  warmName: string;
  warmPositions: V3[];
  cordLen?: number;
  coolName: string;
  coolPos?: V3;
  coolColor?: string;
}

export type PrimitiveMaterialDecl =
  | { kind: "toon"; color: string }
  | { kind: "pbr"; color: string; pbrKey?: string; roughness?: number; metalness?: number; repeat?: [number, number] }
  | { kind: "standard"; color: string; roughness?: number; metalness?: number; opacity?: number; transparent?: boolean; emissive?: string }
  | { kind: "basic"; color: string; opacity?: number; transparent?: boolean }
  | { kind: "sign"; lines: string[]; signStyle: SignStyle; bg?: string; textCol?: string; fontSize?: number; w?: number; h?: number }
  | { kind: "artwork"; theme: WallArtTheme }
  | { kind: "clock"; worldClockTime?: string };

export interface PrimitivePartSpec {
  shape: "box" | "cylinder" | "sphere" | "plane";
  size: [number, number, number];
  pos: V3;
  rot?: V3;
  mat: PrimitiveMaterialDecl;
  segments?: number;
  noInk?: boolean;
  castShadow?: boolean;
  receiveShadow?: boolean;
}

export type PropVisualDecl =
  | { type: "cc0"; glbKey: string; targetHeight: number; rotY?: number; tintHex?: string; species?: string; potted?: boolean; snapToFloor?: boolean }
  | { type: "primitives"; parts: PrimitivePartSpec[] }
  | { type: "sign_post"; lines: string[]; signStyle: SignStyle; width?: number; height?: number; postHeight?: number; bg?: string; textCol?: string }
  | { type: "composite"; parts: PrimitivePartSpec[]; glbs?: Array<{ glbKey: string; pos: V3; targetHeight: number; rotY?: number; species?: string; potted?: boolean }> };

export interface PropDecl extends Omit<PlacedPropSpec, "x" | "y" | "z" | "explicitColor"> {
  locationId: string;
  pos: V3;
  rotY?: number;
  height: number;
  explicitColor: string;
  /** Registers `defineHeroProp(id, ...)` automatically when present (or defaults for `role === "hero"`). */
  heroMeta?: { shape: string; colorHex?: string; heightM?: number; widthM?: number };
  /** Auto-snap `y` on top of breakdown surface zone when `support` is absent. */
  surfaceSnap?: boolean;
  /** Optional list of shot IDs where this prop is visible; omitted = always visible (subject to location visibility). */
  visibleShots?: number[];
  /** Optional explicit visual builder spec for `DeclarativeWorld`. */
  visual?: PropVisualDecl;
  /** Tag name prefix override; never hides real hero props behind exempt prefixes. */
  objectName?: string;
}

export interface RoomDecl {
  id: string;
  locationId: string;
  pos?: V3;
  rotY?: number;
  kit: Omit<PBRRoomKitOpts, "key" | "assets">;
}

export type CameraDecl =
  | { kind: "static"; pos: V3; look: V3; fov: number; roll?: number; swayAmp?: number; clampEnclosure?: boolean }
  | { kind: "glide"; fromPos: V3; toPos: V3; fromLook?: V3; toLook?: V3; look?: V3; fromFov?: number; toFov?: number; fov?: number; roll?: number; swayAmp?: number; clampEnclosure?: boolean }
  | { kind: "crash_zoom"; target: V3; fromPos: V3; fromFov?: number; toFov?: number; pullFraction?: number; snapEndU?: number; rollDeg?: number; clampEnclosure?: boolean }
  | { kind: "orbit"; center: V3; radius: number; height?: number; startDeg: number; endDeg: number; fov?: number; lookYOffset?: number; clampEnclosure?: boolean }
  | { kind: "follow"; targetPos: V3; moveToPos?: V3; offset?: V3; lookOffset?: V3; fov?: number; rollDeg?: number; swayAmp?: number; clampEnclosure?: boolean }
  | { kind: "parallax"; subject: V3; startPos: V3; endPos: V3; fov?: number; lookDrift?: V3; clampEnclosure?: boolean }
  | { kind: "establish"; origin: V3; look: V3; pushDistance?: number; fov?: number; swayT?: boolean; clampEnclosure?: boolean }
  | { kind: "low_reveal"; subject: V3; camOffset?: V3; height?: number; fov?: number; rollDeg?: number; clampEnclosure?: boolean }
  | { kind: "speaker_mcu"; speakerBase: V3; headHeight?: number; sideOffset?: number; dist?: number; fov?: number; push?: number; clampEnclosure?: boolean }
  | { kind: "two_shot"; leftChar: V3; rightChar: V3; fov?: number; minDist?: number; heightOffset?: number; clampEnclosure?: boolean }
  | { kind: "dutch_reaction"; subjectHead: V3; sideOffset?: number; dist?: number; heightOffset?: number; fov?: number; rollDeg?: number; clampEnclosure?: boolean };

export interface ActorStepDecl {
  /** Fraction [0..1] of shot duration where this pose step triggers (compiled to `sw(frac)`). Default 0. */
  fracSec?: number;
  /** Fixed seconds from shot start (overrides `fracSec` if set). Must stay <= 2.2s for active poses. */
  afterSec?: number;
  pose: ArmPose;
  expr: Expr;
}

export interface ActorStagingDecl {
  actorId: string;
  /** Static XZ/XYZ base position or linear walk/ride travel trajectory across shot `u = [0..1]`. */
  pos: V3 | { from: V3; to: V3 };
  mode?: "stand" | "sit" | "crouch" | "walk" | "run" | "kneel" | "ride_moto" | "ride_bike" | "sleep_desk";
  /** Seat lift in metres when `mode === "sit"` (defaults to `0.2` for headHeight 1.24). Set `0` to disable lift. */
  seatLift?: number;
  facing?: "front" | "side" | "back";
  /** Optional frame threshold inside shot where facing flips (e.g. `{ atU: 0.5, from: "back", to: "front" }`). */
  flipFacing?: { atU: number; from: "front" | "side" | "back"; to: "front" | "side" | "back" };
  mirror?: boolean;
  look?: number;
  steps: ActorStepDecl[];
  prop?: HeldProp | null;
  /** Defaults true ONLY when `shot.speaker === actorId` (`L119` non-speaker mouths stay closed). */
  lipSync?: boolean;
  groundY?: number;
  scale?: number;
  legKick?: number;
  wave?: number;
}

export interface BeatDecl {
  id: number;
  label: string;
  locationId: string;
  mood: MoodInput;
  beatIntent: string;
  camera?: Cam;
  speakingActor?: { id: string; pos: V3; isDialogue?: boolean; headHeight?: number };
  passiveActors?: Array<{ id: string; pos: V3; headHeight?: number }>;
  requiredInFrameProps?: string[];
  characterStates?: Record<string, string>;
  maxSinglePoseSec?: number;
  xfade?: number;
  transition?: "dissolve" | "cut";
  timeJump?: boolean;
}

export interface ShotDofDecl {
  target: V3;
  cInf?: number;
  rackTo?: { target: V3; startFrac?: number; endFrac?: number; cInf?: number };
}

export interface ShotDecl {
  id: number;
  /** Explicit frame span `[a, b]` OR shot length in seconds (compiled contiguously from f=0). */
  a?: number;
  b?: number;
  durationSec?: number;
  beatId: number;
  light: LightKey;
  scene: string;
  subject: string;
  transition: "cut" | "dissolve";
  dissolveFrames?: number;
  timeJump?: boolean;
  mode?: "ride_moto" | "ride_bike";
  speaker: string;
  spokenSummary?: string;
  actionSummary: string;
  mouthsClosedRule?: string;
  camera: CameraDecl;
  dof?: ShotDofDecl;
  staging: ActorStagingDecl[];
  /** Shot-level lighting override synced cleanly onto `ProfileOverride` / `winMat`. */
  sunAz?: number;
  sunEl?: number;
}

export interface DeclarativeEpisodeSpec {
  slug: string;
  compName: string;
  title: string;
  channel?: string;
  look?: string;
  fps?: number;
  assets?: {
    hdris?: Record<string, string>;
    pbr?: string[];
    glbs?: Record<string, string>;
  };
  worldContext: WorldContextManifest;
  cast: Record<string, CastOutfitDecl>;
  locations: LocationDecl[];
  horizon: HorizonDecl;
  street?: StreetDecl;
  signatures?: SignaturePropDecl[];
  lightPair?: LightPairDecl;
  rooms?: RoomDecl[];
  props: PropDecl[];
  beats: BeatDecl[];
  shots: ShotDecl[];
  kicks?: Array<{ t: number; amp?: number; dur?: number }>;
  waivers?: Array<{ from: number; to: number; reason: string }>;
  stateTransitions?: CharacterStateTransition[];
  propTimelines?: PropChronologySpec[];
  atmosphereBounds?: { x: [number, number]; y: [number, number]; z: [number, number] };
  extraParticles?: MoodParticleSpec[];
}

export interface ComputedShotSpan {
  id: number;
  a: number;
  b: number;
}

/** Computes contiguous 30fps `[a, b]` frame spans and `totalFrames` from declarative shots. */
export function computeShotRanges(shots: readonly ShotDecl[], fps = 30): { spans: ComputedShotSpan[]; total: number } {
  const spans: ComputedShotSpan[] = [];
  let cursor = 0;
  for (const s of shots) {
    if (typeof s.a === "number" && typeof s.b === "number") {
      spans.push({ id: s.id, a: s.a, b: s.b });
      cursor = Math.max(cursor, s.b);
    } else {
      const lenF = Math.max(12, Math.round((s.durationSec ?? 2.6) * fps));
      const a = cursor;
      const b = a + lenF;
      spans.push({ id: s.id, a, b });
      cursor = b;
    }
  }
  return { spans, total: cursor };
}

/** Infers seated/crouched head height when not explicitly provided (`SEAT_LIFT=0.20` -> `1.24`). */
export function inferHeadHeight(actor: ActorStagingDecl): number {
  const mode = actor.mode ?? "stand";
  if (mode === "sit") return (actor.seatLift ?? 0.2) >= 0.15 ? 1.24 : 1.04;
  if (mode === "sleep_desk" || mode === "crouch" || mode === "kneel") return 1.04;
  return 1.48;
}

/** Topological order for props using `support.relation === "on-top-of"` / `"attached-to"` / `"inside"`. */
export function topoSortProps(props: readonly PropDecl[]): PropDecl[] {
  const byId = new Map(props.map((p) => [p.id, p]));
  const visited = new Set<string>();
  const visiting = new Set<string>();
  const ordered: PropDecl[] = [];

  const visit = (p: PropDecl) => {
    if (visited.has(p.id)) return;
    if (visiting.has(p.id)) {
      throw new Error(`[SCHEMA_SUPPORT_CYCLE] Prop '${p.id}' forms a circular support dependency.`);
    }
    visiting.add(p.id);
    if (p.support?.targetId) {
      const target = byId.get(p.support.targetId);
      if (!target) {
        throw new Error(`[SCHEMA_MISSING_TARGET] Prop '${p.id}' depends on unknown support targetId '${p.support.targetId}'.`);
      }
      visit(target);
    }
    visiting.delete(p.id);
    visited.add(p.id);
    ordered.push(p);
  };

  for (const p of props) visit(p);
  return ordered;
}

/** Validates structural invariants of a `DeclarativeEpisodeSpec` before compilation or runtime execution. */
export function validateDeclarativeSpec(spec: DeclarativeEpisodeSpec): { ok: boolean; errors: string[] } {
  const errors: string[] = [];
  if (!spec.slug || !/^[a-z0-9-]+$/.test(spec.slug)) {
    errors.push(`[SCHEMA_SLUG] Invalid slug '${spec.slug}' (must be kebab-case ASCII).`);
  }
  if (!spec.compName || !/^[A-Z][A-Za-z0-9]+$/.test(spec.compName)) {
    errors.push(`[SCHEMA_COMP] Invalid compName '${spec.compName}' (must be PascalCase identifier).`);
  }
  const locIds = new Set(spec.locations.map((l) => l.id));
  if (locIds.size !== spec.locations.length || locIds.size === 0) {
    errors.push("[SCHEMA_LOCATIONS] Locations must be non-empty with unique IDs.");
  }
  const beatIds = new Set<number>();
  for (const b of spec.beats) {
    if (beatIds.has(b.id)) errors.push(`[SCHEMA_BEAT_DUP] Duplicate beat id ${b.id}.`);
    beatIds.add(b.id);
    if (!locIds.has(b.locationId)) {
      errors.push(`[SCHEMA_BEAT_LOC] Beat ${b.id} references unknown locationId '${b.locationId}'.`);
    }
  }
  if (spec.shots.length < 8) {
    errors.push(`[SCHEMA_SHOTS_MIN] Story has only ${spec.shots.length} shot(s); minimum 8 required.`);
  }
  for (let i = 0; i < spec.shots.length; i++) {
    const s = spec.shots[i];
    if (s.id !== i + 1) errors.push(`[SCHEMA_SHOT_ID] Shot index ${i} must have contiguous id=${i + 1}, got ${s.id}.`);
    if (!beatIds.has(s.beatId)) errors.push(`[SCHEMA_SHOT_BEAT] Shot ${s.id} references unknown beatId=${s.beatId}.`);
    if (i > 0) {
      const prev = spec.shots[i - 1];
      const changed = prev.scene !== s.scene || prev.subject !== s.subject;
      if (changed && s.transition !== "dissolve") {
        errors.push(`[SCHEMA_RULE_B] Shot ${s.id} changes scene/subject ('${prev.scene}/${prev.subject}' -> '${s.scene}/${s.subject}') and must use transition: "dissolve".`);
      }
    }
    for (const st of s.staging) {
      if (!spec.cast[st.actorId] && !st.actorId.startsWith("warga")) {
        errors.push(`[SCHEMA_STAGING_ACTOR] Shot ${s.id} stages undeclared actor '${st.actorId}'.`);
      }
      if (st.steps.length === 0) errors.push(`[SCHEMA_STAGING_STEPS] Shot ${s.id} actor '${st.actorId}' needs >= 1 pose step.`);
    }
  }
  try {
    topoSortProps(spec.props);
  } catch (err) {
    errors.push(err instanceof Error ? err.message : String(err));
  }
  for (const p of spec.props) {
    if (!locIds.has(p.locationId)) errors.push(`[SCHEMA_PROP_LOC] Prop '${p.id}' references unknown locationId '${p.locationId}'.`);
    const v = p.visual;
    if (v?.type === "sign_post") {
      if (!v.lines.length || v.lines.some((ln) => !ln.trim())) errors.push(`[SIGN_EMPTY_TEXT] Sign prop '${p.id}' has empty lines.`);
      if (v.lines.some((ln) => /\b(lorem|todo|xxx|text here)\b/i.test(ln))) {
        errors.push(`[SIGN_PLACEHOLDER_TEXT] Sign prop '${p.id}' contains placeholder text.`);
      }
    }
  }
  for (const [spId, c] of Object.entries(spec.cast)) {
    const g = c.outfit?.gender ?? c.overrides?.gender;
    if (!c.preset && !g) {
      errors.push(`[SCHEMA_CAST_GENDER] Cast member '${spId}' without a preset must declare explicit gender ("female"|"male").`);
    }
  }
  return { ok: errors.length === 0, errors };
}
