// Shared hero-actor factory (L-MUS-043) — the CORRECT makeHero.
//
// Every episode used to copy-paste its own `makeHero` into `world.ts`
// (18 copies). All of them share the same defect: `phase` is forwarded
// to `bodyBack` ONLY, so front/side walks render with `phase = 0` and
// the feet freeze while the body glides ("langkah kaki hilang",
// evaluasi ep 4 kurma-di-pintu-pak-rt §1). Their Pool keys also carry
// no phase bucket, so even a wired phase would only redraw the card
// when breath (6 Hz) / lip / blink change the key.
//
// This factory is the single fixed pattern — new episodes (starting
// with ep 5 rombongan-gelap-subuh Fase 2) should use it instead of
// copy-pasting makeHero:
//
//   import { createMakeHero } from "../../core/hero";
//   const makeHero = createMakeHero({ t, shotStartSec, fps: FPS, lightAngle });
//   actors.push(makeHero("pak_rt", walk.x, walk.z, OUTFIT_PAK_RT, {
//     steps: [...], prop: null, mode: "walk", phase: walk.phase, groundY: 0.02,
//   }));
//
// Fixes vs the copy-pasted version (both enforced by
// `node scripts/qa_walk_cycle.mjs <slug>`):
//   1. `phase: opts.phase ?? 0` is passed to bodyFront AND bodySide,
//      not just bodyBack ([WALK_PHASE_DROPPED]).
//   2. The Pool key carries a phase bucket `_p${qPh}` (crowd pattern
//      in cast.ts: `qPh = Math.round(phase * 12)` for walk/run, 0
//      otherwise), so the card redraws as the gait advances instead of
//      sampling it at the 6 Hz breath rate ([WALK_PHASE_KEY]).
//
// Everything else mirrors the ep 4 makeHero semantics exactly
// (seed formula, blink/breath/lip wiring, per-facing mode maps,
// editorial cards). It is purely additive: no existing call site is
// touched, and old per-episode makeHero copies keep working until
// their episodes migrate.
import { ActorPlace, blinkAt, idleBreath, lipSyncAt } from "./cast";
import {
  ArmPose,
  Expr,
  HeldProp,
  MouthK,
  Outfit,
  Pen,
  bodyBack,
  bodyFront,
  bodySide,
  poseAtBeat,
} from "./toon";

export type HeroLip = ReturnType<typeof lipSyncAt>;

export type HeroMode =
  | "walk"
  | "run"
  | "stand"
  | "sit"
  | "sit_chair"
  | "crouch"
  | "kneel"
  | "ride_moto"
  | "sleep_lying"
  | "sleep_desk";

export interface HeroOpts {
  steps: Array<{ afterSec: number; pose: ArmPose; expr: Expr }>;
  prop: HeldProp | null;
  lip?: HeroLip | null;
  facing?: "front" | "side" | "back";
  mirror?: boolean;
  look?: number;
  mode?: HeroMode;
  y?: number;
  groundY?: number;
  phase?: number;
  scale?: number;
  propHand?: "right" | "left" | "both";
  zzz?: boolean;
}

/** Per-frame context the factory closes over (same values the old inline makeHero read). */
export interface HeroCtx {
  t: number;
  shotStartSec: number;
  fps: number;
  /** Card light angle in radians (cardLightAngle() in cast.ts), NOT a LightKey. */
  lightAngle: number;
}

export function createMakeHero(ctx: HeroCtx) {
  const { t, shotStartSec, fps, lightAngle } = ctx;
  return (
    id: string,
    x: number,
    z: number,
    outfit: Outfit,
    opts: HeroOpts,
  ): ActorPlace => {
    const seed = id.charCodeAt(0) * 19 + id.length * 7;
    const blink = blinkAt(t, seed, fps);
    const breath = idleBreath(t, seed);
    const act = poseAtBeat(t, shotStartSec, opts.steps, "idle");
    const expr: Expr = act.expr ?? opts.steps[0].expr;
    const facing = opts.facing ?? "front";
    const propKey = opts.prop ? opts.prop.kind : "n";
    const lipKey = opts.lip ? opts.lip.key : "0";
    const sqBucket = Math.round((act.squash ?? 0) * 10);
    const mouth: MouthK | undefined = opts.lip ? opts.lip.mouth : undefined;
    const headTilt = opts.lip ? opts.lip.cue.headNodDeg : breath.headTilt;
    const y = opts.y ?? 0;
    const groundY = opts.groundY ?? 0;
    // L-MUS-043 / P1.4: the Pool key MUST include the resolved phase
    // bucket — a phase missing from the key never visibly animates
    // (same rule as the lip mouth, L034). Crowd precedent in cast.ts.
    // Bucketed (12 per gait cycle) so standing actors do not thrash
    // the card pool; only locomotion modes pay the redraws.
    const isLoco = opts.mode === "walk" || opts.mode === "run";
    const qPh = isLoco ? Math.round((opts.phase ?? 0) * 12) : 0;
    // L034/L036: the Pool key MUST include the resolved expr AND the
    // lip mouth (lip.key) — a mouth missing from the key never
    // visibly moves.
    const key = `${id}_${facing}_${opts.mode ?? "stand"}_${expr}_lip${lipKey}_${act.pose}_${propKey}_b${blink}_s${sqBucket}_r${breath.keyBucket}_p${qPh}`;
    return {
      key,
      x,
      y,
      z,
      scale: opts.scale ?? 1.0,
      mirror: opts.mirror ?? false,
      groundY,
      shadow: true,
      draw: (p: Pen) => {
        if (facing === "back") {
          const backArm: "idle" | "ride" | "point" | "megaphone_up" | "arms_up" =
            act.pose === "point" ? "point" : "idle";
          bodyBack(p, outfit, {
            mode:
              opts.mode === "kneel" || opts.mode === "sleep_lying" || opts.mode === "sleep_desk" || opts.mode === "crouch"
                ? "stand"
                : opts.mode === "sit_chair" ? "sit" : (opts.mode ?? "stand"),
            phase: opts.phase ?? 0,
            armPose: backArm,
            prop: opts.prop ?? undefined,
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
            mode:
              opts.mode === "kneel" || opts.mode === "sit" || opts.mode === "sit_chair" || opts.mode === "sleep_lying" || opts.mode === "sleep_desk" || opts.mode === "crouch"
                ? "stand"
                : (opts.mode ?? "walk"),
            // L-MUS-043: side walks MUST receive phase (was dropped).
            phase: opts.phase ?? 0,
            prop: opts.prop ?? undefined,
            tilt: breath.tilt,
            light: lightAngle,
            seed,
            editorial: true,
          });
        } else {
          bodyFront(p, outfit, {
            expr,
            armPose: act.pose,
            blink,
            mouthOverride: mouth,
            prop: opts.prop ?? undefined,
            propHand: opts.propHand ?? "right",
            look: opts.look ?? 0,
            squash: act.squash,
            tilt: breath.tilt,
            headTilt,
            breath: t,
            light: lightAngle,
            seed,
            editorial: true,
            mode: opts.mode ?? "stand",
            // L-MUS-043: front walks MUST receive phase (was dropped).
            phase: opts.phase ?? 0,
            zzz: opts.zzz ?? false,
          });
        }
      },
    };
  };
}
