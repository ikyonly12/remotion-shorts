// Paper-world TRAVEL look-dev FIXTURE (not an episode): composition PaperLabTravel. Renders scene_travel.json: the
// paper-plane flight over the Nusantara map from the fixture world state, the cloud wipe and the landing set.
// Lens: the vendored papercraft PaperPost (tilt-shift DOF, AO, grade, haze, vignette, grain; src/core/paperCraft3d.ts)
// driven per frame from the mood (moodToLens). Remotion time only (frame / fps), never a wall clock. Cloud render only.
import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useFrame, useThree } from "@react-three/fiber";
import { LENS_DEFAULTS, PaperPost } from "../../core/paperCraft3d";
import { type DeepPartial, type PaperLook, resolvePaperLook } from "../../core/paperWorld";
import { type TitleCardSpec, type TravelPlan, type TravelSpec, TRAVEL, createTravelPlan, createTravelWorld, moodToLens } from "../../core/paperTravel";
import type { LonLat } from "../../core/paperMap";
import { type Beat, expandBeats } from "../../core/paperBeats";
import type { Pace } from "../../core/paperShot";
import QUALITY from "../../../config/paper_quality.json";
import REF_BENCH from "../../../docs/style_lab/paperworld/travel/ref_bench_odyssey.json";
import sceneTravel from "./scene_travel.json";
import worldStateFixture from "./world_state_fixture.json";
import worldStateReal from "../../../config/paper_world_state.json";

export type TravelScene = {
  fps: number; world_state: string;
  travel: Omit<TravelSpec, "from" | "visited"> & { from: string | LonLat };
  shots: { id: number; kind: "travel" | "land"; place: string; from?: string; to?: string; transition?: string }[];
  probes: { probe: string; t: number | "reveal" | "cut" | "ta_cut" }[];
  /** phase 8 beat sheet (src/core/paperBeats.ts): arc roles, events, one ShotSpec per shot on the plan's timeline */
  beats?: Beat[];
  title_card?: unknown;
};
export type WorldState = { last_region: string | null; last_pos: LonLat; visited: string[]; episodes: { slug: string; from: string | LonLat; to: string }[] };
export const TRAVEL_SCENE = sceneTravel as unknown as TravelScene;
export const TRAVEL_WORLD_STATE = worldStateFixture as unknown as WorldState;
/** The channel's real running position (config/paper_world_state.json): a sheet naming it flies from there;
 * a lab sheet naming the fixture flies from the fixture. The sheet's world_state field decides (Timun Mas is
 * episode 1, so its journey starts over the Java Sea, not at the fixture's pretend Timun Mas landing). */
export const REAL_WORLD_STATE = worldStateReal as unknown as WorldState;
export const worldStateFor = (scene: { world_state?: string }): WorldState =>
  scene.world_state === "config/paper_world_state.json" ? REAL_WORLD_STATE : TRAVEL_WORLD_STATE;

const CLIP = (QUALITY as unknown as { clip: Record<string, { min_ratio?: number; max_ratio?: number }> }).clip;
const BENCH = REF_BENCH as unknown as { motion?: { camera_tex_pct_w_s?: number; camera_pct_w_s?: number } };
/** the pace every shot moves at and is judged against: the reference's textured-pixel flow (M3) and the clip band */
export const PACE: Pace = {
  ref_pct_w_s: BENCH.motion?.camera_tex_pct_w_s ?? BENCH.motion?.camera_pct_w_s ?? 0,
  ratio: [CLIP.PAPER_CAMERA_SPEED?.min_ratio ?? 0.7, CLIP.PAPER_CAMERA_SPEED?.max_ratio ?? 1.3],
};
/** the beat sheet's shots as timed specs (seconds of the whole travel): the set stage's lens runs them */
export function landShotsOf(scene: TravelScene): TravelSpec["land_shots"] {
  if (!scene.beats?.length) return undefined;
  const ex = expandBeats({ beats: scene.beats }, TRAVEL.fps);
  return ex.shots.map((s) => ({ spec: s, t0: s.f0 / TRAVEL.fps, t1: s.f1 / TRAVEL.fps }));
}

/** The fixture's plan: "@world_state" = start where the last episode ended; visited regions stay inked. */
/** phase 9 (A5): the scene's in-set title card { text, sub?, t: [t0, t1] } as the plan's banner spec */
export function titleCardOf(scene: TravelScene): TitleCardSpec | undefined {
  const tc = scene.title_card as { text?: string; sub?: string; t?: [number, number] } | undefined;
  return tc?.text && tc.t ? { text: tc.text, sub: tc.sub, t0: tc.t[0], t1: tc.t[1] } : undefined;
}
export function travelFixturePlan(scene: TravelScene = TRAVEL_SCENE, ws: WorldState = TRAVEL_WORLD_STATE): TravelPlan {
  const from = scene.travel.from === "@world_state" ? ws.last_pos : scene.travel.from;
  return createTravelPlan({ ...scene.travel, from, visited: ws.visited, land_shots: landShotsOf(scene), pace: PACE, title_card: titleCardOf(scene), open_cloud: (scene as { opening?: string }).opening === "studio" });
}
export const PAPER_TRAVEL_FRAMES = Math.round((TRAVEL_SCENE.travel.duration_s + (TRAVEL_SCENE.travel.land_s ?? 0)) * TRAVEL.fps);
/** Probe frames (named), resolved against the plan: "reveal" = mid of the first high reveal, "cut" = the cloud cut. */
export function travelProbes(plan: TravelPlan, scene: TravelScene = TRAVEL_SCENE): { probe: string; frame: number }[] {
  return scene.probes.map((p) => {
    let t: number;
    if (p.t === "cut") t = plan.cutS ?? plan.mapS;
    else if (p.t === "ta_cut") t = plan.taCutS ?? plan.mapS;
    else if (p.t === "reveal") {
      const r = plan.reveals[0];
      if (!r) throw new Error("[PAPER_TRAVEL_NO_REVEAL] probe asks for a reveal but the route has no high reveal — FIX: a longer sea crossing or reveal: [{u0,u1}]");
      // the time the progress passes the middle of the reveal
      const um = (r.u0 + r.u1) / 2;
      let tt = 0;
      while (tt < plan.mapS && plan.progress(tt) < um) tt += 1 / TRAVEL.fps;
      t = tt;
    } else t = p.t;
    return { probe: p.probe, frame: Math.min(plan.frames - 1, Math.max(0, Math.round(t * TRAVEL.fps))) };
  });
}

const Inner: React.FC<{ look: PaperLook; tscene: TravelScene }> = ({ look, tscene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { camera, scene, gl } = useThree();
  const plan = useMemo(() => travelFixturePlan(tscene), [tscene]);
  const world = useMemo(() => createTravelWorld(look, plan), [look, plan]);
  const post = useMemo(() => {
    // the vendored class is untyped (@ts-nocheck): the members this lab drives
    return new PaperPost(gl, scene, camera, {}) as unknown as {
      o: Record<string, unknown>; focus: THREE.Vector3; S?: number; bandScale?: number;
      apply: () => void; setSize: (w: number, h: number) => void; render: (time: number) => void; dispose: () => void;
    };
  }, [gl, scene, camera]);
  useEffect(() => () => { post.dispose(); world.dispose(); }, [post, world]);
  const r = world.update(frame, camera as THREE.PerspectiveCamera);
  post.o = { ...LENS_DEFAULTS, ...moodToLens(r.mood, r.dist, r.ground, r.wipeCover) };
  post.apply();
  post.focus.copy(r.focus);
  useFrame(() => {
    const s = new THREE.Vector2();
    gl.getSize(s);
    if (post.S !== Math.min(s.x, s.y) * gl.getPixelRatio()) post.setSize(s.x, s.y);
    post.render(frame / fps);
  }, 1);
  return <primitive object={world.root} dispose={null} />;
};

/** scene: any travel scene (phase 9: the journey's travel segment); absent = the fixture flight scene_travel.json */
export type PaperLabTravelProps = { look?: DeepPartial<PaperLook>; scene?: TravelScene };
export const PaperLabTravel: React.FC<PaperLabTravelProps> = ({ look: override, scene: tscene = TRAVEL_SCENE }) => {
  const look = useMemo(() => resolvePaperLook(override), [override]);
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <ThreeCanvas
        width={width}
        height={height}
        shadows="percentage"
        gl={{ antialias: false, stencil: false, powerPreference: "high-performance" }}
        onCreated={({ gl }) => { gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap; }}
        camera={{ fov: TRAVEL.fov, near: 0.1, far: 2000 }}
      >
        <Inner look={look} tscene={tscene} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
