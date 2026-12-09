// Declarative Episode Runtime Engine (`src/core/DeclarativeWorld.ts`).
// Executes a compiled `DeclarativeEpisodeSpec` inside `StoryWorld`, handling:
//  - Topological `THREE.Box3` `on-top-of` prop Y snapping
//  - Zero-duplication `makeHero` + per-speaker `lipSyncAt` isolation (`L119`)
//  - Shot-scoped visibility isolation (`visibleShots`, `visibleGroupIds` / `L090`)
//  - Interior/wall `Box3` camera anti-enclosure safety clamp
//  - Weather/mood synthesis (`synthesizeMoodRecipe`, `createMoodAtmosphere`, `applyPBRShotLighting`)
import * as THREE from "three";
import type { LoadedAssets } from "./assets";
import { createMoodAtmosphere } from "./atmosphere";
import { Cam, FPS, Kick, ShotSpec, V3, evalKicks } from "./camera";
import {
  Actor,
  ActorPlace,
  Fx,
  Pool,
  blinkAt,
  cardLightAngle,
  heroOutfitPreset,
  idleBreath,
  lipSyncAt,
  stageScene,
} from "./cast";
import { createPBRRoomKit } from "./dressing";
import {
  DeclarativeEpisodeSpec,
  PrimitiveMaterialDecl,
  PrimitivePartSpec,
  PropDecl,
  SignaturePropDecl,
  computeShotRanges,
  topoSortProps,
} from "./episodeSchema";
import { placeCC0Model } from "./glbRegistry";
import { defineHeroProp } from "./heroProps";
import { NOINK } from "./ink";
import { LightKey } from "./lights";
import { makePBRMat } from "./pbr";
import { createPBRSignPost } from "./pbrProps";
import { makeToonMat } from "./props";
import { synthesizeMoodRecipe } from "./sceneBlueprint";
import type { StoryWorld } from "./ShortComposition";
import type { WordTiming } from "./Subtitles";
import { clockFaceTexAt, signBoardTex, wallArtworkTex } from "./textures";
import { ArmPose, Expr, MouthK, Outfit, Pen, bodyBack, bodyFront, bodySide, poseAtBeat } from "./toon";
import { applyPBRShotLighting, createSkyRig } from "./worldHelpers";

export interface DeclarativeRuntimeDeps {
  root: THREE.Group;
  assets: LoadedAssets;
  words: WordTiming[];
  shots: ShotSpec[];
  shotBeats: Record<number, number>;
  kicks?: Kick[];
  cameraFor: (shotId: number, f: number) => Cam;
  /** Optional objects already constructed by `world.ts` for static gate visibility (indexed by id/name). */
  prebuiltObjects?: Record<string, THREE.Object3D>;
  /** Optional wall/structure enclosure groups to guard against camera-inside-wall glitches. */
  enclosureObjects?: THREE.Object3D[];
  /** Optional additional per-frame hook for episode-specific mechanical animations (e.g. fans, Steam, pages). */
  onFrame?: (ctx: {
    shotId: number;
    f: number;
    t: number;
    shotLenSec: number;
    objects: Record<string, THREE.Object3D>;
    actors: ActorPlace[];
  }) => void;
}

function noinkObj(obj: THREE.Object3D): void {
  obj.traverse((c) => {
    const m = c as THREE.Mesh;
    if (m.isMesh) m.layers.set(NOINK);
  });
}

function resolveMaterial(
  id: string,
  decl: PrimitiveMaterialDecl,
  assets: LoadedAssets,
  matCache: Map<string, THREE.Material>,
  defaultClock = "08:00",
): THREE.Material {
  const cacheKey = `${id}_${JSON.stringify(decl)}`;
  const existing = matCache.get(cacheKey);
  if (existing) return existing;

  let mat: THREE.Material;
  if (decl.kind === "toon") {
    mat = makeToonMat(decl.color);
  } else if (decl.kind === "pbr") {
    const trip = decl.pbrKey ? assets.pbr[decl.pbrKey] : null;
    mat = makePBRMat({
      key: `decl_pbr_${id}`,
      color: decl.color,
      triplet: trip ?? null,
      roughness: decl.roughness ?? 0.85,
      metalness: decl.metalness ?? 0.04,
    });
  } else if (decl.kind === "standard") {
    mat = new THREE.MeshStandardMaterial({
      color: decl.color,
      roughness: decl.roughness ?? 0.78,
      metalness: decl.metalness ?? 0.05,
      transparent: decl.transparent ?? (decl.opacity !== undefined && decl.opacity < 1),
      opacity: decl.opacity ?? 1,
      emissive: decl.emissive ? new THREE.Color(decl.emissive) : new THREE.Color("#000000"),
    });
  } else if (decl.kind === "basic") {
    mat = new THREE.MeshBasicMaterial({
      color: decl.color,
      transparent: decl.transparent ?? (decl.opacity !== undefined && decl.opacity < 1),
      opacity: decl.opacity ?? 1,
    });
  } else if (decl.kind === "sign") {
    const tex = signBoardTex(`decl_sign_${id}`, decl.lines, {
      w: decl.w ?? 512,
      h: decl.h ?? 256,
      style: decl.signStyle,
      bg: decl.bg,
      textCol: decl.textCol,
      fontSize: decl.fontSize ?? 48,
      weathered: true,
    });
    tex.repeat.x = 1;
    mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.82 });
  } else if (decl.kind === "artwork") {
    const tex = wallArtworkTex(`decl_art_${id}`, decl.theme);
    mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8 });
  } else {
    const tex = clockFaceTexAt(`decl_clk_${id}`, decl.worldClockTime ?? defaultClock);
    mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.65 });
  }
  matCache.set(cacheKey, mat);
  return mat;
}

function buildPrimitivePart(
  id: string,
  idx: number,
  part: PrimitivePartSpec,
  assets: LoadedAssets,
  matCache: Map<string, THREE.Material>,
  defaultClock = "08:00",
): THREE.Mesh {
  const mat = resolveMaterial(`${id}_p${idx}`, part.mat, assets, matCache, defaultClock);
  const [sx, sy, sz] = part.size;
  let geo: THREE.BufferGeometry;
  if (part.shape === "cylinder") {
    geo = new THREE.CylinderGeometry(sx, sz || sx, sy, part.segments ?? 12);
  } else if (part.shape === "sphere") {
    geo = new THREE.SphereGeometry(sx, part.segments ?? 12, Math.max(8, Math.round((part.segments ?? 12) * 0.75)));
  } else if (part.shape === "plane") {
    geo = new THREE.PlaneGeometry(sx, sy);
  } else {
    geo = new THREE.BoxGeometry(sx, sy, sz);
  }
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(part.pos[0], part.pos[1], part.pos[2]);
  if (part.rot) mesh.rotation.set(part.rot[0], part.rot[1], part.rot[2]);
  mesh.castShadow = part.castShadow ?? (part.shape !== "plane");
  mesh.receiveShadow = part.receiveShadow ?? true;
  if (part.noInk || part.mat.kind === "sign" || part.mat.kind === "artwork" || part.mat.kind === "clock") {
    noinkObj(mesh);
  }
  return mesh;
}

/** Builds a declarative `sig_<id>` group matching SITE_PLAN signatures cleanly. */
export function buildSignatureObject(
  sig: SignaturePropDecl,
  assets: LoadedAssets,
  matCache: Map<string, THREE.Material>,
): THREE.Group {
  const g = new THREE.Group();
  g.name = sig.id.startsWith("sig_") ? sig.id : `sig_${sig.id}`;
  g.position.set(sig.pos[0], sig.pos[1], sig.pos[2]);
  if (sig.rotY) g.rotation.y = sig.rotY;

  if (sig.kind === "cc0" && sig.glbKey && assets.glbs[sig.glbKey]) {
    g.add(placeCC0Model(assets.glbs[sig.glbKey], { pos: [0, 0, 0], targetHeight: sig.targetHeight ?? 1.2 }));
    return g;
  }
  if (sig.parts?.length) {
    sig.parts.forEach((p, idx) => g.add(buildPrimitivePart(g.name, idx, p, assets, matCache)));
    return g;
  }
  if (sig.kind === "sign") {
    const sign = createPBRSignPost(g.name, sig.labelLines?.length ? sig.labelLines : [sig.id.replace(/_/g, " ").toUpperCase()], {
      w: 1.1,
      h: 0.45,
      postH: 1.4,
    });
    g.add(sign);
    return g;
  }
  const bambooCol = makeToonMat("#c9a86a");
  const bambooDark = makeToonMat("#8a6a45");
  if (sig.kind === "pos_ronda") {
    for (const [lx, lz] of [[-0.9, -0.7], [0.9, -0.7], [-0.9, 0.7], [0.9, 0.7]] as const) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.2, 0.1), bambooDark);
      post.position.set(lx, 1.1, lz);
      post.castShadow = post.receiveShadow = true;
      g.add(post);
    }
    const deck = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.06, 1.5), bambooCol);
    deck.position.set(0, 0.45, 0);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.06, 1.9), makeToonMat("#6a4a28"));
    roof.position.set(0, 2.35, 0);
    roof.rotation.x = 0.15;
    deck.castShadow = roof.castShadow = true;
    g.add(deck, roof);
  } else {
    const top = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.08, 1.4), bambooCol);
    top.position.set(0, 0.42, 0);
    top.castShadow = top.receiveShadow = true;
    g.add(top);
    for (const [lx, lz] of [[-0.85, -0.58], [0.85, -0.58], [-0.85, 0.58], [0.85, 0.58]] as const) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.42, 0.09), bambooDark);
      leg.position.set(lx, 0.21, lz);
      leg.castShadow = true;
      g.add(leg);
    }
  }
  return g;
}

function buildDeclarativeProp(
  prop: PropDecl,
  assets: LoadedAssets,
  matCache: Map<string, THREE.Material>,
  clockTime: string,
): THREE.Group {
  const g = new THREE.Group();
  g.name = prop.objectName ?? prop.id;
  g.position.set(prop.pos[0], prop.pos[1], prop.pos[2]);
  if (prop.rotY) g.rotation.y = prop.rotY;

  const v = prop.visual;
  if (v?.type === "cc0") {
    const model = placeCC0Model(assets.glbs[v.glbKey], {
      pos: [0, 0, 0],
      targetHeight: v.targetHeight,
      rotY: v.rotY ?? 0,
      tintHex: v.tintHex,
      species: v.species,
      potted: v.potted,
      snapToFloor: v.snapToFloor ?? true,
      label: prop.id,
      onWater: prop.onWater,
    });
    g.add(model);
  } else if (v?.type === "sign_post") {
    const sign = createPBRSignPost(prop.id, v.lines, {
      w: v.width ?? 1.4,
      h: v.height ?? 0.72,
      postH: v.postHeight ?? 1.35,
      bg: v.bg,
      textCol: v.textCol,
    });
    g.add(sign);
  } else if (v?.type === "composite") {
    v.parts.forEach((p, idx) => g.add(buildPrimitivePart(prop.id, idx, p, assets, matCache, clockTime)));
    for (const sub of v.glbs ?? []) {
      const model = placeCC0Model(assets.glbs[sub.glbKey], {
        pos: sub.pos,
        targetHeight: sub.targetHeight,
        rotY: sub.rotY ?? 0,
        species: sub.species,
        potted: sub.potted,
        label: prop.id,
      });
      g.add(model);
    }
  } else if (v?.type === "primitives") {
    v.parts.forEach((p, idx) => g.add(buildPrimitivePart(prop.id, idx, p, assets, matCache, clockTime)));
  } else {
    // Fallback solid silhouette matching declared dimensions so nothing silently vanishes
    const r = Math.max(0.06, prop.radius);
    const h = Math.max(0.04, prop.height);
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(r * 1.8, h, r * 1.4), makeToonMat(prop.explicitColor));
    mesh.position.set(0, h * 0.5, 0);
    mesh.castShadow = mesh.receiveShadow = true;
    g.add(mesh);
  }
  return g;
}

/**
 * Resolves `THREE.Box3` vertical stacking for `support.relation === "on-top-of"` props
 * cleanly in topological order (parent before child), falling back to declared coordinates
 * when running in mocked headless mode without GLB bounds.
 */
export function snapDeclarativePropsOnSupport(
  props: readonly PropDecl[],
  objects: Record<string, THREE.Object3D>,
): void {
  const declById = new Map(props.map((p) => [p.id, p]));
  const ordered = topoSortProps(props);
  const box = new THREE.Box3();
  const childBox = new THREE.Box3();

  for (const prop of ordered) {
    const obj = objects[prop.id];
    if (!obj || prop.support?.relation !== "on-top-of") continue;
    const parentDecl = declById.get(prop.support.targetId);
    const parentObj = objects[prop.support.targetId];
    let targetTopY = parentDecl ? parentDecl.pos[1] + parentDecl.height : prop.pos[1];
    if (parentObj) {
      parentObj.updateMatrixWorld(true);
      box.setFromObject(parentObj);
      if (!box.isEmpty() && Number.isFinite(box.max.y)) {
        targetTopY = Math.max(targetTopY, box.max.y);
      }
    }
    obj.updateMatrixWorld(true);
    childBox.setFromObject(obj);
    const bottomOffset = !childBox.isEmpty() && Number.isFinite(childBox.min.y) ? childBox.min.y - obj.position.y : 0;
    obj.position.y = targetTopY - Math.min(0, bottomOffset);
  }
}

function resolveCastOutfits(spec: DeclarativeEpisodeSpec): Record<string, Outfit> {
  const out: Record<string, Outfit> = {};
  for (const [id, decl] of Object.entries(spec.cast)) {
    const base = decl.preset ? heroOutfitPreset(decl.preset) : decl.outfit;
    if (!base) {
      throw new Error(`[DECLARATIVE_CAST] Missing outfit or preset for cast member '${id}'.`);
    }
    out[id] = decl.overrides ? { ...base, ...decl.overrides } : { ...base };
  }
  return out;
}

/**
 * Instantiates the declarative 3D runtime (`StoryWorld`) from a validated `DeclarativeEpisodeSpec`
 * and pre-constructed static gates objects (`street`, `horizon`, `cc0` props, etc.).
 */
export function createDeclarativeWorld(spec: DeclarativeEpisodeSpec, deps: DeclarativeRuntimeDeps): StoryWorld {
  const { root, assets, words, shots, shotBeats, kicks = [], cameraFor, prebuiltObjects = {}, enclosureObjects = [], onFrame } = deps;
  const fps = spec.fps ?? FPS;
  const { spans } = computeShotRanges(spec.shots, fps);
  const spanMap = new Map(spans.map((s) => [s.id, s]));
  const shotDeclMap = new Map(spec.shots.map((s) => [s.id, s]));
  const beatDeclMap = new Map(spec.beats.map((b) => [b.id, b]));
  const locMap = new Map(spec.locations.map((l) => [l.id, l]));

  const pool = new Pool();
  const actorsPool: Actor[] = [];
  const fxsPool: Fx[] = [];
  const matCache = new Map<string, THREE.Material>();
  const outfits = resolveCastOutfits(spec);

  const sky = createSkyRig(root, { shadowRange: 28, withClouds: true });
  const initMood = spec.beats[0]?.mood ?? { timeOfDay: "morning", weather: "clear", tone: "warm", hasWarmSource: true };
  const initParticles = [...synthesizeMoodRecipe(initMood).particles, ...(spec.extraParticles ?? [])];
  const atmoBounds = spec.atmosphereBounds ?? { x: [-12, 12], y: [0.2, 4.5], z: [-18, 18] };
  const atmo = createMoodAtmosphere(root, atmoBounds, initParticles, { minCamDist: 1.7 });

  const objects: Record<string, THREE.Object3D> = { ...prebuiltObjects };

  // Build declared rooms unless already built in `world.ts`
  for (const room of spec.rooms ?? []) {
    if (objects[room.id]) continue;
    const locClock = locMap.get(room.locationId)?.worldClockTime ?? "08:00";
    const kit = createPBRRoomKit({
      key: room.id,
      assets,
      clockTime: room.kit.clockTime ?? locClock,
      ...room.kit,
    });
    if (room.pos) kit.position.set(room.pos[0], room.pos[1], room.pos[2]);
    if (room.rotY) kit.rotation.y = room.rotY;
    kit.name = room.id;
    root.add(kit);
    objects[room.id] = kit;
  }

  // Register hero props cleanly + build any props not supplied by `world.ts`
  for (const p of spec.props) {
    if (p.role === "hero" || p.heroMeta) {
      defineHeroProp(p.id, {
        kind: p.kind,
        shape: p.heroMeta?.shape ?? `${p.kind} prop`,
        colorHex: p.heroMeta?.colorHex ?? p.explicitColor,
        heightM: p.heroMeta?.heightM ?? p.height,
        widthM: p.heroMeta?.widthM ?? p.radius * 2,
      });
    }
    if (!objects[p.id]) {
      const locClock = locMap.get(p.locationId)?.worldClockTime ?? "08:00";
      const obj = buildDeclarativeProp(p, assets, matCache, locClock);
      root.add(obj);
      objects[p.id] = obj;
    }
  }

  // Build declared signatures unless already supplied in `world.ts`
  for (const sig of spec.signatures ?? []) {
    const key = sig.id.startsWith("sig_") ? sig.id : `sig_${sig.id}`;
    if (!objects[key]) {
      const obj = buildSignatureObject(sig, assets, matCache);
      root.add(obj);
      objects[key] = obj;
    }
  }

  // Topological `Box3` snapping for all `on-top-of` props
  snapDeclarativePropsOnSupport(spec.props, objects);

  // Collect enclosure AABBs for optional camera anti-enclosure safety clamp
  const enclosureBoxes: THREE.Box3[] = [];
  for (const eo of enclosureObjects) {
    eo.traverse((c) => {
      const m = c as THREE.Mesh;
      if (!m.isMesh || !m.geometry) return;
      const b = new THREE.Box3().setFromObject(m);
      if (!b.isEmpty()) enclosureBoxes.push(b);
    });
  }

  const speakingIds = Object.keys(spec.cast).filter((id) => id !== "narrator" && !/^warga/.test(id));
  const hdriKey = Object.keys(spec.assets?.hdris ?? assets.hdris)[0] ?? "morning";
  const _camRight = new THREE.Vector3();
  const _pTmp = new THREE.Vector3();

  const update = (shotId: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene, gl?: THREE.WebGLRenderer): V3 => {
    const t = f / fps;
    const [kx, ky] = evalKicks(kicks, f, fps);
    const shotSpec = shots.find((s) => s.id === shotId) ?? shots[0];
    const shotDecl = shotDeclMap.get(shotId);
    const beatId = shotBeats[shotId] ?? shotDecl?.beatId ?? 1;
    const beat = beatDeclMap.get(beatId) ?? spec.beats[0];
    const span = spanMap.get(shotId) ?? { id: shotId, a: shotSpec.a, b: shotSpec.b };
    const shotStartSec = span.a / fps;
    const shotLenSec = Math.max(0.4, (span.b - span.a) / fps);
    const u = Math.max(0, Math.min(1, (f - span.a) / Math.max(1, span.b - span.a)));

    const rawCam = cameraFor(shotId, f);
    let camPos: V3 = [rawCam.pos[0] + kx, rawCam.pos[1] + ky, rawCam.pos[2]];
    const camDecl = shotDecl?.camera;
    if (camDecl && "clampEnclosure" in camDecl && camDecl.clampEnclosure && enclosureBoxes.length > 0) {
      const dx = rawCam.look[0] - camPos[0];
      const dy = rawCam.look[1] - camPos[1];
      const dz = rawCam.look[2] - camPos[2];
      const dLen = Math.hypot(dx, dy, dz) || 1;
      for (let step = 0; step < 6; step++) {
        _pTmp.set(camPos[0], camPos[1], camPos[2]);
        const blocked = enclosureBoxes.some((b) => b.containsPoint(_pTmp));
        if (!blocked) break;
        camPos = [camPos[0] + (dx / dLen) * 0.22, camPos[1] + (dy / dLen) * 0.22, camPos[2] + (dz / dLen) * 0.22];
      }
    }

    const camSpec: Cam = { pos: camPos, look: rawCam.look, fov: rawCam.fov, roll: rawCam.roll };
    const light: LightKey = shotSpec.light;
    const mood = synthesizeMoodRecipe(beat.mood);
    const sunDir = applyPBRShotLighting(sky, shotId, light, camSpec, cam, scene, {
      gl,
      hdriKey,
      hdriTex: assets.hdris[hdriKey],
      profileOverride: mood.profile,
      sunMode: "world",
      godRaysAnchor: "world",
      sunAz: shotDecl?.sunAz ?? 48,
      sunEl: shotDecl?.sunEl ?? 22,
      godRaysTime: t,
    });

    atmo.update(t, cam.position);
    _camRight.setFromMatrixColumn(cam.matrixWorld, 0).normalize();
    const lightAngle = cardLightAngle(sunDir, _camRight);

    // Location & per-shot visibility isolation (`L090`)
    const activeLocId = beat.locationId;
    for (const loc of spec.locations) {
      if (!loc.visibleGroupIds?.length) continue;
      const on = loc.id === activeLocId;
      for (const gid of loc.visibleGroupIds) {
        if (objects[gid]) objects[gid].visible = on;
      }
    }
    for (const p of spec.props) {
      if (p.visibleShots && objects[p.id]) {
        objects[p.id].visible = p.visibleShots.includes(shotId);
      }
    }

    // Per-speaker isolated lip-sync (`L119`)
    type Lip = ReturnType<typeof lipSyncAt>;
    const lips: Record<string, Lip> = {};
    for (const spId of speakingIds) {
      lips[spId] = lipSyncAt(t, words, spId);
    }

    const sw = (frac = 0.55): number => shotLenSec * frac;
    const actors: ActorPlace[] = [];
    for (const st of shotDecl?.staging ?? []) {
      const outfit = outfits[st.actorId];
      if (!outfit) continue;
      const seed = st.actorId.charCodeAt(0) * 19 + st.actorId.length * 7;
      const blink = blinkAt(t, seed, fps);
      const breath = idleBreath(t, seed);
      const resolvedSteps = st.steps.map((s) => ({
        afterSec: s.afterSec ?? sw(s.fracSec ?? 0),
        pose: s.pose as ArmPose,
        expr: s.expr as Expr,
      }));
      const act = poseAtBeat(t, shotStartSec, resolvedSteps, "idle");
      const expr: Expr = act.expr ?? resolvedSteps[0].expr;
      const facing = st.flipFacing
        ? (u < st.flipFacing.atU ? st.flipFacing.from : st.flipFacing.to)
        : (st.facing ?? "front");
      const allowLip = st.lipSync ?? (shotDecl?.speaker === st.actorId);
      const activeLip = allowLip ? (lips[st.actorId] ?? null) : null;
      const propKey = st.prop ? st.prop.kind : "n";
      const lipKey = activeLip ? activeLip.key : "0";
      const sqBucket = Math.round((act.squash ?? 0) * 10);
      const mouth: MouthK | undefined = activeLip ? activeLip.mouth : undefined;
      const headTilt = activeLip ? activeLip.cue.headNodDeg : breath.headTilt;

      const basePos: V3 = Array.isArray(st.pos)
        ? st.pos
        : [
            st.pos.from[0] + (st.pos.to[0] - st.pos.from[0]) * u,
            st.pos.from[1] + (st.pos.to[1] - st.pos.from[1]) * u,
            st.pos.from[2] + (st.pos.to[2] - st.pos.from[2]) * u,
          ];
      const seatLift = (st.mode ?? "stand") === "sit" ? (st.seatLift ?? 0.2) : 0;
      const y = basePos[1] + seatLift;
      // Walk/run phase bucket (L-MUS-043): the Pool only redraws a card
      // when its key changes — without a phase bucket the walk pose never
      // advances (same wagon-wheel aliasing as the per-episode makeHero
      // keys had). Mirrors the crowd key in src/core/cast.ts.
      const qPh = st.mode === "walk" || st.mode === "run" ? Math.round(u * 12) : 0;
      const key = `${st.actorId}_${facing}_${expr}_lip${lipKey}_${act.pose}_${propKey}_b${blink}_s${sqBucket}_r${breath.keyBucket}_p${qPh}`;

      actors.push({
        key,
        x: basePos[0],
        y,
        z: basePos[2],
        scale: st.scale ?? 1.0,
        mirror: st.mirror ?? false,
        groundY: st.groundY ?? 0,
        shadow: true,
        draw: (p: Pen) => {
          if (facing === "back") {
            const backArm: "idle" | "ride" | "point" | "megaphone_up" | "arms_up" =
              act.pose === "point" ? "point" : "idle";
            const backMode =
              st.mode === "kneel" || st.mode === "sleep_desk" || st.mode === "crouch"
                ? "sit"
                : (st.mode ?? "stand");
            bodyBack(p, outfit, {
              mode: backMode,
              phase: u,
              armPose: backArm,
              prop: st.prop ?? undefined,
              tilt: breath.tilt,
              breath: t,
              light: lightAngle,
              seed,
              editorial: true,
            });
          } else if (facing === "side") {
            bodySide(p, outfit, {
              expr,
              blink,
              mouthOverride: mouth,
              prop: st.prop ?? undefined,
              tilt: breath.tilt,
              light: lightAngle,
              seed,
              editorial: true,
              mode: st.mode === "ride_bike" || st.mode === "ride_moto" || st.mode === "run" || st.mode === "walk" ? st.mode : "stand",
              phase: u,
              legKick: st.legKick,
              wave: st.wave,
            });
          } else {
            bodyFront(p, outfit, {
              expr,
              armPose: act.pose,
              blink,
              mouthOverride: mouth,
              prop: st.prop ?? undefined,
              look: st.look ?? spec.cast[st.actorId]?.defaultLook ?? 0,
              squash: act.squash,
              tilt: breath.tilt,
              headTilt,
              breath: t,
              light: lightAngle,
              seed,
              editorial: true,
              mode: st.mode ?? "stand",
              // L-MUS-043: the front branch dropped `phase` (back/side pass
              // `phase: u`) so front-facing walks never lifted a foot.
              phase: u,
            });
          }
        },
      });
    }

    onFrame?.({ shotId, f, t, shotLenSec, objects, actors });
    stageScene(root, pool, actorsPool, fxsPool, cam, light, actors, []);
    return [sunDir.x, sunDir.y, sunDir.z];
  };

  return { root, update };
}
