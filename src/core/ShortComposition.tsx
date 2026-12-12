// Shared Remotion + Three.js imperative-composer composition wrapper (1080x1920, 30 fps).
// Supports dual renderMode:
// - "toon_ink" (legacy): InkPass -> LensBlur -> Bloom -> Neutral ToneMap -> GradeEffect
// - "cinematic_pbr": WorldNormalPass (layer 0) + SSAO -> LensBlur -> Soft Bloom -> AgX/ACES ToneMap -> GradeEffect (+ film grain)
// Includes async asset preloading via Remotion delayRender/continueRender, cross-dissolves, flash frames, Subtitles, Callouts, Audio.
import React, { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { AbsoluteFill, Audio, continueRender, delayRender, getInputProps, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useFrame, useThree } from "@react-three/fiber";
import {
  BlendFunction,
  BloomEffect,
  Effect,
  EffectComposer,
  EffectPass,
  NormalPass,
  RenderPass,
  SSAOEffect,
  ToneMappingEffect,
  ToneMappingMode,
} from "postprocessing";
import { InkPass, NOINK, noInkFallback } from "./ink";
import { LensBlur, GrainEffect } from "./lensblur";
import { GradeEffect, GRADES, GRADE_STRENGTH, gradeFor } from "./grade";
import { PbrProfileId, PbrQualityProfile, resolvePbrProfile } from "./qualityProfile";
import { ShotSpec, V3, computeAutoDofCInf, evalDof, layersAt, resolveShotTransitions, DofStop } from "./camera";
import { CalloutItem, CalloutOverlay, Subtitles, WatermarkPlacement, WordTiming } from "./Subtitles";
import { ChannelChrome } from "./ChannelChrome";
import { getChannel } from "./channels";
import { LookSpec, applyLook, resolveLook } from "./looks";

export type RenderMode = "toon_ink" | "cinematic_pbr";
export type ToneMode = "neutral" | "aces" | "agx";

export interface StoryWorld {
  root: THREE.Group;
  update: (shotId: number, frame: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene, gl?: THREE.WebGLRenderer) => V3;
  dispose?: () => void;
}

class WorldNormalPass extends NormalPass {
  private wCam: THREE.Camera;
  constructor(scene: THREE.Scene, camera: THREE.Camera) {
    super(scene, camera);
    this.wCam = camera;
  }
  override render(
    renderer: THREE.WebGLRenderer,
    inputBuffer: THREE.WebGLRenderTarget | null,
    outputBuffer: THREE.WebGLRenderTarget | null,
    deltaTime?: number,
    stencilTest?: boolean,
  ) {
    const mask = this.wCam.layers.mask;
    this.wCam.layers.disable(NOINK);
    super.render(renderer, inputBuffer, outputBuffer, deltaTime, stencilTest);
    this.wCam.layers.mask = mask;
  }
}

type PostToggles = {
  ink: boolean;
  ao: boolean;
  lens: boolean;
  pre: boolean;
  bloom: boolean;
  grade: boolean;
  grain: boolean;
  msaa: boolean;
  draft: boolean;
  simpleDissolve: boolean;
};
const getToggles = (mode: RenderMode): PostToggles => {
  const post = (getInputProps() as { post?: Partial<PostToggles> }).post ?? {};
  const draft = Boolean(post.draft);
  (globalThis as { __STORY_DRAFT_MODE?: boolean }).__STORY_DRAFT_MODE = draft;
  return {
    ink: mode === "toon_ink",
    ao: !draft && mode === "cinematic_pbr",
    lens: !draft,
    pre: !draft,
    bloom: true,
    grade: true,
    // v3.0 Lean Encoding: disable temporal per-frame GrainEffect in cinematic_pbr (saves ~10-11 Mbps / 100 MB of random noise!)
    grain: false,
    msaa: !draft,
    draft,
    simpleDissolve: draft,
    ...post,
  };
};
const dprOverride = () => (getInputProps() as { post?: { dpr?: number } }).post?.dpr;

const makeBloom = (mode: RenderMode) => {
  const isPBR = mode === "cinematic_pbr";
  const b = new BloomEffect({
    blendFunction: BlendFunction.ADD,
    intensity: isPBR ? 0.24 : 0.48,
    luminanceThreshold: isPBR ? 0.94 : 1.0,
    luminanceSmoothing: isPBR ? 0.3 : 0.2,
    mipmapBlur: true,
    levels: 6,
    radius: isPBR ? 0.55 : 0.6,
  });
  const mip = b.mipmapBlurPass;
  const setSize = mip.setSize.bind(mip);
  mip.setSize = (w: number, h: number) => setSize(Math.round((1920 * w) / Math.max(h, 1)), 1920);
  return b;
};

const toneEnumOf = (tm: ToneMode) =>
  tm === "agx" ? ToneMappingMode.AGX : tm === "aces" ? ToneMappingMode.ACES_FILMIC : ToneMappingMode.NEUTRAL;

const fwd = new THREE.Vector3(), fpt = new THREE.Vector3(), tgt = new THREE.Vector3();

const InnerScene: React.FC<{
  shotId: number;
  shots: ShotSpec[];
  dofStops: DofStop[];
  createWorld: () => StoryWorld;
  renderMode: RenderMode;
  toneMapping: ToneMode;
  exposure: number;
  pbrProfile?: PbrProfileId;
  resolveShotProfile?: (shotId: number) => PbrQualityProfile | undefined;
  lookSpec?: LookSpec;
}> = ({ shotId, shots, dofStops, createWorld, renderMode, toneMapping, exposure, pbrProfile, resolveShotProfile, lookSpec }) => {
  const f = useCurrentFrame();
  const { camera, scene, gl } = useThree();
  const world = useMemo(() => createWorld(), [createWorld]);
  const on = useMemo(() => getToggles(renderMode), [renderMode]);

  useEffect(() => {
    gl.toneMappingExposure = exposure;
  }, [gl, exposure]);

  const fx = useMemo(() => {
    const cam = camera as THREE.PerspectiveCamera;
    const normalPass = new WorldNormalPass(scene, cam);
    const ssao = new SSAOEffect(cam, normalPass.texture, {
      blendFunction: BlendFunction.MULTIPLY,
      samples: 11,
      rings: 7,
      luminanceInfluence: 0.72,
      radius: 0.065,
      intensity: 1.35,
      minRadiusScale: 0.14,
      bias: 0.025,
      fade: 0.015,
      color: new THREE.Color("#2b211b"),
    });
    return {
      ink: new InkPass(scene, cam),
      normalPass,
      ssao,
      lens: new LensBlur({ maxCoC: 28, nearScale: 1.35 }),
      bloom: makeBloom(renderMode),
      tone: new ToneMappingEffect({ mode: toneEnumOf(toneMapping) }),
      grade: new GradeEffect(GRADES.day, GRADE_STRENGTH.day),
      grain: new GrainEffect({ amount: renderMode === "cinematic_pbr" ? 0.008 : 0.016, cellPx: 2.0 }),
    };
  }, [camera, scene, renderMode, toneMapping]);

  useEffect(() => () => { fx.ink.dispose(); fx.normalPass.dispose(); world.dispose?.(); }, [fx, world]);

  const composer = useMemo(() => {
    const c = new EffectComposer(gl, { multisampling: on.msaa ? 4 : 0 });
    c.addPass(new RenderPass(scene, camera as THREE.PerspectiveCamera));
    if (on.ink) c.addPass(fx.ink);
    if (on.ao) {
      c.addPass(fx.normalPass);
      c.addPass(new EffectPass(camera, fx.ssao));
    }
    if (on.lens && on.pre) c.addPass(new EffectPass(camera, fx.lens.pre));
    const tail: Effect[] = [];
    if (on.lens) tail.push(fx.lens.main);
    if (on.bloom) tail.push(fx.bloom);
    tail.push(fx.tone);
    if (on.grade) tail.push(fx.grade);
    if (on.grain) tail.push(fx.grain);
    if (tail.length) c.addPass(new EffectPass(camera, ...tail));
    const s = new THREE.Vector2();
    gl.getSize(s);
    c.setSize(s.x, s.y);
    return c;
  }, [gl, scene, camera, fx, on]);

  useEffect(() => () => composer.dispose(), [composer]);

  const applied = useRef({ w: -1, h: -1, pr: -1 });
  useFrame((_, delta) => {
    const s = new THREE.Vector2();
    gl.getSize(s);
    const pr = gl.getPixelRatio();
    const a = applied.current;
    if (s.x !== a.w || s.y !== a.h || pr !== a.pr) {
      composer.setSize(s.x, s.y);
      a.w = s.x; a.h = s.y; a.pr = pr;
    }
    composer.render(delta);
  }, 1);

  const cam = camera as THREE.PerspectiveCamera;
  const look = world.update(shotId, f, cam, scene, gl);
  tgt.set(look[0], look[1], look[2]);
  noInkFallback(world.root);

  const d = evalDof(dofStops, f);
  cam.getWorldDirection(fwd);
  if (d.focus) fpt.set(...d.focus(f)); else fpt.copy(tgt);
  const focusDist = Math.max(0.3, fpt.sub(cam.position).dot(fwd));
  fx.lens.focus = focusDist;

  const shot = shots.find((s) => s.id === shotId) ?? shots[0];
  if (renderMode === "cinematic_pbr") {
    const baseProf = resolveShotProfile?.(shotId) ?? resolvePbrProfile(shot.light, pbrProfile);
    // Look Bible (config/looks.json): re-colours the resolved profile. undefined / golden_warm = identity.
    const prof = lookSpec ? applyLook(baseProf, lookSpec) : baseProf;
    // Use explicit DofStop cInf if strong enough, else auto-derive thin-lens portrait bokeh from profile
    const autoCInf = computeAutoDofCInf(focusDist, cam.fov, prof.post.defaultDofCInf);
    fx.lens.cInf = d.cInf > 0.01 ? Math.max(d.cInf, autoCInf * 0.65) : autoCInf;
    const pg = prof.grade;
    const tag = fx.grade as unknown as { _pbrKey?: string };
    const gradeKey = `${prof.id}:${pg.params.tintS.join(",")}:${pg.params.tintM.join(",")}:${pg.params.tintH.join(",")}:${pg.params.sat.join(",")}:${pg.params.vig.join(",")}:${pg.params.ky.join(",")}`;
    if (tag._pbrKey !== gradeKey) {
      fx.grade.set(pg.params);
      tag._pbrKey = gradeKey;
    }
    fx.grade.amount = pg.amount;
    fx.bloom.intensity = prof.post.bloomIntensity;
    fx.bloom.luminanceMaterial.threshold = prof.post.bloomThreshold;
    fx.grain.amount = Math.min(0.012, prof.post.grainOpacity);
    gl.toneMappingExposure = prof.post.exposure;
  } else {
    fx.lens.cInf = d.cInf;
    gradeFor(fx.grade, shot.light);
  }
  fx.grain.seed = f;

  return <primitive object={world.root} dispose={null} />;
};

const ShotCanvas: React.FC<{
  shotId: number;
  alpha: number;
  shots: ShotSpec[];
  dofStops: DofStop[];
  createWorld: () => StoryWorld;
  renderMode: RenderMode;
  toneMapping: ToneMode;
  exposure: number;
  pbrProfile?: PbrProfileId;
  resolveShotProfile?: (shotId: number) => PbrQualityProfile | undefined;
  lookSpec?: LookSpec;
}> = ({ shotId, alpha, shots, dofStops, createWorld, renderMode, toneMapping, exposure, pbrProfile, resolveShotProfile, lookSpec }) => (
  <AbsoluteFill style={{ opacity: alpha }}>
    {/* camera far 1500->200 (audit C11): near/far 7500 starved depth precision,
        mm decal offsets z-fought at 10-30m. Sky/sun/cloud rig distances in
        worldHelpers are rescaled inside 200; far-field ring ends at 150m. */}
    <ThreeCanvas
      width={1080}
      height={1920}
      {...(dprOverride() ? { dpr: dprOverride() } : {})}
      shadows="percentage"
      gl={{ antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: exposure }}
      onCreated={({ gl }) => {
        gl.shadowMap.enabled = true;
        gl.shadowMap.type = THREE.PCFShadowMap;
      }}
      camera={{ fov: 40, near: 0.2, far: 200 }}
    >
      <InnerScene
        shotId={shotId}
        shots={shots}
        dofStops={dofStops}
        createWorld={createWorld}
        renderMode={renderMode}
        toneMapping={toneMapping}
        exposure={exposure}
        pbrProfile={pbrProfile}
        resolveShotProfile={resolveShotProfile}
        lookSpec={lookSpec}
      />
    </ThreeCanvas>
  </AbsoluteFill>
);

export const ShortComposition: React.FC<{
  shots: ShotSpec[];
  dofStops: DofStop[];
  createWorld: () => StoryWorld;
  waitForAssets?: () => Promise<unknown>;
  renderMode?: RenderMode;
  toneMapping?: ToneMode;
  exposure?: number;
  pbrProfile?: PbrProfileId;
  resolveShotProfile?: (shotId: number) => PbrQualityProfile | undefined;
  words?: WordTiming[];
  callouts?: CalloutItem[];
  flashAt?: number;
  audioSrc?: string;
  bgColor?: string;
  subtitleBottomPx?: number;
  subtitleStyle?: "bold" | "editorial";
  watermark?: string;
  watermarkPlacement?: WatermarkPlacement;
  watermarkBottomPx?: number;
  /**
   * Rule B (user 2026-12-03 22:44 WIB): `"rule-b"` resolves each shot's
   * declared `transition` (`"dissolve"` on location/subject change,
   * `"cut"` + camera movement on same-subject size/angle change) into the
   * `xfade` crossfade `layersAt` already renders. Omitted (default) =
   * legacy behaviour: `shots` are used exactly as declared, so shipped
   * episodes render identically.
   */
  transitionRule?: "rule-b";
  /**
   * Channel Style id from config/channels.json (e.g. "kota.neon"). Supplies the caption design, chrome
   * (frame / progress / badge / intro / outro), default Look and watermark handle. Explicit props below
   * still win. Omitted = legacy behaviour, shipped episodes render identically.
   */
  channel?: string;
  /** Look Bible id (config/looks.json). Overrides the channel's default look. "golden_warm" = identity. */
  look?: string;
}> = ({
  shots,
  dofStops,
  createWorld,
  waitForAssets,
  renderMode = "toon_ink",
  toneMapping = renderMode === "cinematic_pbr" ? "agx" : "neutral",
  exposure = 1.0,
  pbrProfile,
  resolveShotProfile,
  words,
  callouts,
  flashAt = -1,
  audioSrc,
  bgColor = "#cfe3f2",
  subtitleBottomPx,
  subtitleStyle = renderMode === "cinematic_pbr" ? "editorial" : "bold",
  watermark,
  watermarkPlacement,
  watermarkBottomPx,
  transitionRule,
  channel,
  look,
}) => {
    const f = useCurrentFrame();
    const channelStyle = useMemo(() => (channel ? getChannel(channel) : undefined), [channel]);
    const lookSpec = useMemo(
      () => (look || channelStyle ? resolveLook(look ?? channelStyle?.looks.default) : undefined),
      [look, channelStyle],
    );
    const [assetsReady, setAssetsReady] = useState(!waitForAssets);
    const [delayHandle] = useState(() => (waitForAssets ? delayRender("ShortComposition assets") : null));

    // Rule B opt-in: resolve declared transitions once per shot list.
    // Default (no transitionRule) uses `shots` verbatim — legacy rendering.
    const effShots = useMemo(
      () => (transitionRule === "rule-b" ? resolveShotTransitions(shots) : shots),
      [shots, transitionRule],
    );

    useEffect(() => {
      if (!waitForAssets || assetsReady) return;
      let cancelled = false;
      waitForAssets()
        .then(() => {
          if (cancelled) return;
          setAssetsReady(true);
          if (delayHandle !== null) continueRender(delayHandle);
        })
        .catch((err) => {
          console.error("Failed loading composition assets:", err);
          if (delayHandle !== null) continueRender(delayHandle);
        });
      return () => {
        cancelled = true;
      };
    }, [waitForAssets, assetsReady, delayHandle]);

    if (!assetsReady) return <AbsoluteFill style={{ background: bgColor }} />;

    const flash = flashAt >= 0 && f >= flashAt && f < flashAt + 4 ? [1, 0.75, 0.45, 0.2][f - flashAt] : 0;
    const rawLayers = layersAt(effShots, f);
    const activeLayers =
      getToggles(renderMode).simpleDissolve && rawLayers.length > 1
        ? [{ ...rawLayers.reduce((best, cur) => (cur.alpha >= best.alpha ? cur : best), rawLayers[0]), alpha: 1 }]
        : rawLayers;

    return (
      <AbsoluteFill style={{ background: bgColor }}>
        {activeLayers.map((l, i) => (
          <ShotCanvas
            key={i ? "over" : "base"}
            shotId={l.id}
            alpha={l.alpha}
            shots={effShots}
            dofStops={dofStops}
            createWorld={createWorld}
            renderMode={renderMode}
            toneMapping={toneMapping}
            exposure={exposure}
            pbrProfile={pbrProfile}
            resolveShotProfile={resolveShotProfile}
            lookSpec={lookSpec}
          />
        ))}
        {flash > 0 ? <AbsoluteFill style={{ background: "#ffffff", opacity: flash }} /> : null}
        {callouts && callouts.length > 0 ? <CalloutOverlay items={callouts} /> : null}
        {channelStyle ? <ChannelChrome channel={channelStyle} /> : null}
        {words && words.length > 0 ? (
          <Subtitles
            words={words}
            bottomPx={subtitleBottomPx ?? channelStyle?.subtitle.bottom_px ?? 420}
            watermark={watermark ?? channelStyle?.handle}
            subtitleStyle={subtitleStyle}
            watermarkPlacement={watermarkPlacement}
            watermarkBottomPx={watermarkBottomPx}
            captionStyle={channelStyle?.subtitle}
          />
        ) : null}
        {audioSrc ? <Audio src={audioSrc} /> : null}
      </AbsoluteFill>
    );
  };
