// Shared Remotion + Three.js imperative-composer composition wrapper (1080x1920, 30 fps).
// Handles: InkPass -> LensBlur pre/main -> Bloom -> Neutral ToneMap -> GradeEffect -> optional Grain,
// cross-dissolve shot layers, optional flash frames, dynamic Word-Highlighted Subtitles, Callouts, and Audio.
import React, { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { AbsoluteFill, Audio, getInputProps, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useFrame, useThree } from "@react-three/fiber";
import { BlendFunction, BloomEffect, Effect, EffectComposer, EffectPass, RenderPass, ToneMappingEffect, ToneMappingMode } from "postprocessing";
import { InkPass, noInkFallback } from "./ink";
import { LensBlur, GrainEffect } from "./lensblur";
import { GradeEffect, GRADES, GRADE_STRENGTH, gradeFor } from "./grade";
import { ShotSpec, V3, evalDof, layersAt, DofStop } from "./camera";
import { CalloutItem, CalloutOverlay, Subtitles, WordTiming } from "./Subtitles";

export interface StoryWorld {
  root: THREE.Group;
  update: (shotId: number, frame: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) => V3;
  dispose?: () => void;
}

type PostToggles = { ink: boolean; lens: boolean; pre: boolean; bloom: boolean; grade: boolean; grain: boolean };
const getToggles = (): PostToggles => ({
  ink: true, lens: true, pre: true, bloom: true, grade: true, grain: false,
  ...((getInputProps() as { post?: Partial<PostToggles> }).post ?? {}),
});
const dprOverride = () => (getInputProps() as { post?: { dpr?: number } }).post?.dpr;

const makeBloom = () => {
  const b = new BloomEffect({
    blendFunction: BlendFunction.ADD,
    intensity: 0.48,
    luminanceThreshold: 1.0,
    luminanceSmoothing: 0.2,
    mipmapBlur: true,
    levels: 6,
    radius: 0.6,
  });
  const mip = b.mipmapBlurPass;
  const setSize = mip.setSize.bind(mip);
  mip.setSize = (w: number, h: number) => setSize(Math.round((1920 * w) / Math.max(h, 1)), 1920);
  return b;
};

const fwd = new THREE.Vector3(), fpt = new THREE.Vector3(), tgt = new THREE.Vector3();

const InnerScene: React.FC<{
  shotId: number;
  shots: ShotSpec[];
  dofStops: DofStop[];
  createWorld: () => StoryWorld;
}> = ({ shotId, shots, dofStops, createWorld }) => {
  const f = useCurrentFrame();
  const { camera, scene, gl } = useThree();
  const world = useMemo(() => createWorld(), [createWorld]);
  const on = useMemo(getToggles, []);

  const fx = useMemo(() => ({
    ink: new InkPass(scene, camera as THREE.PerspectiveCamera),
    lens: new LensBlur({ maxCoC: 24, nearScale: 1.2 }),
    bloom: makeBloom(),
    tone: new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }),
    grade: new GradeEffect(GRADES.day, GRADE_STRENGTH.day),
    grain: new GrainEffect({ amount: 0.02, cellPx: 1.5 }),
  }), [camera, scene]);

  useEffect(() => () => { fx.ink.dispose(); world.dispose?.(); }, [fx, world]);

  const composer = useMemo(() => {
    const c = new EffectComposer(gl, { multisampling: 4 });
    c.addPass(new RenderPass(scene, camera as THREE.PerspectiveCamera));
    if (on.ink) c.addPass(fx.ink);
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
  const look = world.update(shotId, f, cam, scene);
  tgt.set(look[0], look[1], look[2]);
  noInkFallback(world.root);

  const d = evalDof(dofStops, f);
  cam.getWorldDirection(fwd);
  if (d.focus) fpt.set(...d.focus(f)); else fpt.copy(tgt);
  fx.lens.focus = Math.max(0.3, fpt.sub(cam.position).dot(fwd));
  fx.lens.cInf = d.cInf;

  const shot = shots.find((s) => s.id === shotId) ?? shots[0];
  gradeFor(fx.grade, shot.light);
  fx.grain.seed = f;

  return <primitive object={world.root} dispose={null} />;
};

const ShotCanvas: React.FC<{
  shotId: number;
  alpha: number;
  shots: ShotSpec[];
  dofStops: DofStop[];
  createWorld: () => StoryWorld;
}> = ({ shotId, alpha, shots, dofStops, createWorld }) => (
  <AbsoluteFill style={{ opacity: alpha }}>
    <ThreeCanvas
      width={1080}
      height={1920}
      {...(dprOverride() ? { dpr: dprOverride() } : {})}
      shadows="percentage"
      gl={{ antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.0 }}
      onCreated={({ gl }) => {
        gl.shadowMap.enabled = true;
        gl.shadowMap.type = THREE.PCFShadowMap;
      }}
      camera={{ fov: 40, near: 0.2, far: 1500 }}
    >
      <InnerScene shotId={shotId} shots={shots} dofStops={dofStops} createWorld={createWorld} />
    </ThreeCanvas>
  </AbsoluteFill>
);

export const ShortComposition: React.FC<{
  shots: ShotSpec[];
  dofStops: DofStop[];
  createWorld: () => StoryWorld;
  words?: WordTiming[];
  callouts?: CalloutItem[];
  flashAt?: number;
  audioSrc?: string;
  bgColor?: string;
  subtitleBottomPx?: number;
  watermark?: string;
}> = ({
  shots,
  dofStops,
  createWorld,
  words,
  callouts,
  flashAt = -1,
  audioSrc,
  bgColor = "#cfe3f2",
  subtitleBottomPx = 420,
  watermark,
}) => {
  const f = useCurrentFrame();
  const flash = flashAt >= 0 && f >= flashAt && f < flashAt + 4 ? [1, 0.75, 0.45, 0.2][f - flashAt] : 0;

  return (
    <AbsoluteFill style={{ background: bgColor }}>
      {layersAt(shots, f).map((l, i) => (
        <ShotCanvas
          key={i ? "over" : "base"}
          shotId={l.id}
          alpha={l.alpha}
          shots={shots}
          dofStops={dofStops}
          createWorld={createWorld}
        />
      ))}
      {flash > 0 ? <AbsoluteFill style={{ background: "#ffffff", opacity: flash }} /> : null}
      {callouts && callouts.length > 0 ? <CalloutOverlay items={callouts} /> : null}
      {words && words.length > 0 ? (
        <Subtitles words={words} bottomPx={subtitleBottomPx} watermark={watermark} />
      ) : null}
      {audioSrc ? <Audio src={audioSrc} /> : null}
    </AbsoluteFill>
  );
};
