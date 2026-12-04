// Channel chrome overlay: frame (rounded border / letterbox / scanlines), progress bar, channel badge,
// intro sting and outro call-to-action. Pure 2D Remotion overlay — no WebGL, safe for any episode.
// Keeps every element OUT of the caption band (captions live at `bottomPx` ~ 380-470 from the bottom) and
// inside platform UI safe areas (top 120 px, sides 48 px).
import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import type { ChannelStyle, ChromeSpec } from "./channels";

const W = 1080;
const H = 1920;

/** SVG path: full-frame rectangle with a rounded-rect hole (evenodd) = a border of `t` px with rounded inner corners. */
export const borderPath = (t: number, r: number): string => {
  const x0 = t, y0 = t, x1 = W - t, y1 = H - t;
  return (
    `M0 0H${W}V${H}H0Z ` +
    `M${x0 + r} ${y0}H${x1 - r}Q${x1} ${y0} ${x1} ${y0 + r}V${y1 - r}Q${x1} ${y1} ${x1 - r} ${y1}` +
    `H${x0 + r}Q${x0} ${y1} ${x0} ${y1 - r}V${y0 + r}Q${x0} ${y0} ${x0 + r} ${y0}Z`
  );
};

const FrameLayer: React.FC<{ frame: ChromeSpec["frame"]; accent: string }> = ({ frame, accent }) => {
  const f = useCurrentFrame();
  if (frame === "rounded_border") {
    return (
      <AbsoluteFill style={{ pointerEvents: "none" }}>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
          <path d={borderPath(18, 54)} fill={accent} fillRule="evenodd" />
        </svg>
      </AbsoluteFill>
    );
  }
  if (frame === "letterbox") {
    const bar: React.CSSProperties = { position: "absolute", left: 0, right: 0, height: 150, background: "#000" };
    return (
      <AbsoluteFill style={{ pointerEvents: "none" }}>
        <div style={{ ...bar, top: 0 }} />
        <div style={{ ...bar, bottom: 0 }} />
      </AbsoluteFill>
    );
  }
  if (frame === "scanlines") {
    const roll = (f * 3) % H;
    return (
      <AbsoluteFill style={{ pointerEvents: "none" }}>
        <div
          style={{
            position: "absolute", inset: 0, opacity: 0.1, mixBlendMode: "multiply",
            background: "repeating-linear-gradient(0deg, rgba(0,0,0,0.9) 0px, rgba(0,0,0,0.9) 2px, transparent 2px, transparent 5px)",
          }}
        />
        <div
          style={{
            position: "absolute", left: 0, right: 0, top: roll - 160, height: 160, opacity: 0.07,
            background: `linear-gradient(180deg, transparent, ${accent}, transparent)`,
          }}
        />
      </AbsoluteFill>
    );
  }
  return null;
};

const ProgressBar: React.FC<{ spec: NonNullable<ChromeSpec["progress"]> }> = ({ spec }) => {
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const pct = Math.min(1, Math.max(0, f / Math.max(1, durationInFrames - 1)));
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute", left: 0, width: `${pct * 100}%`, height: spec.height_px, background: spec.color,
          ...(spec.position === "top" ? { top: 0 } : { bottom: 0 }),
          boxShadow: `0 0 18px ${spec.color}`,
        }}
      />
    </AbsoluteFill>
  );
};

const Badge: React.FC<{ spec: NonNullable<ChromeSpec["badge"]>; fontFamily: string }> = ({ spec, fontFamily }) => {
  const pos: React.CSSProperties =
    spec.position === "top_left" ? { left: 48 } : spec.position === "top_right" ? { right: 48 } : { left: 0, right: 0, textAlign: "center" };
  const inner: React.CSSProperties = {
    display: "inline-block", background: spec.bg, color: spec.fg, fontFamily, fontWeight: 900, fontSize: 26,
    letterSpacing: "0.14em", padding: "8px 18px", borderRadius: 8,
  };
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{ position: "absolute", top: 120, ...pos }}>
        <span style={inner}>{spec.text}</span>
      </div>
    </AbsoluteFill>
  );
};

const Intro: React.FC<{ seconds: number; channel: ChannelStyle }> = ({ seconds, channel }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const end = seconds * fps;
  if (f >= end) return null;
  const enter = spring({ frame: f, fps, config: { damping: 16, stiffness: 200, mass: 0.6 } });
  const out = interpolate(f, [end - 8, end], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const accent = channel.chrome.badge?.bg ?? channel.subtitle.highlight_color;
  return (
    <AbsoluteFill style={{ pointerEvents: "none", alignItems: "center" }}>
      <div
        style={{
          position: "absolute", top: 300, opacity: out, transform: `translateY(${(1 - enter) * -60}px) scale(${0.9 + enter * 0.1})`,
          background: "rgba(0,0,0,0.55)", borderLeft: `10px solid ${accent}`, borderRadius: 10, padding: "14px 28px",
          color: "#fff", fontFamily: channel.subtitle.font_family, fontWeight: 900, fontSize: 40, letterSpacing: "0.06em",
        }}
      >
        {channel.display_name}
      </div>
    </AbsoluteFill>
  );
};

const Outro: React.FC<{ seconds: number; text: string; channel: ChannelStyle }> = ({ seconds, text, channel }) => {
  const f = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const start = durationInFrames - seconds * fps;
  if (f < start || !text) return null;
  const k = spring({ frame: f - start, fps, config: { damping: 15, stiffness: 190, mass: 0.6 } });
  const accent = channel.chrome.badge?.bg ?? channel.subtitle.highlight_color;
  const fg = channel.chrome.badge?.fg ?? "#101010";
  return (
    <AbsoluteFill style={{ pointerEvents: "none", alignItems: "center" }}>
      <div
        style={{
          position: "absolute", top: 1180, opacity: k, transform: `scale(${0.85 + 0.15 * k})`, background: accent, color: fg,
          fontFamily: channel.subtitle.font_family, fontWeight: 900, fontSize: 38, padding: "16px 34px", borderRadius: 999,
          boxShadow: "0 8px 28px rgba(0,0,0,0.35)",
        }}
      >
        {text}
      </div>
    </AbsoluteFill>
  );
};

export const ChannelChrome: React.FC<{ channel: ChannelStyle }> = ({ channel }) => {
  const c = channel.chrome;
  const accent = c.badge?.bg ?? c.progress?.color ?? channel.subtitle.highlight_color;
  return (
    <>
      <FrameLayer frame={c.frame} accent={accent} />
      {c.progress ? <ProgressBar spec={c.progress} /> : null}
      {c.badge ? <Badge spec={c.badge} fontFamily={channel.subtitle.font_family} /> : null}
      {c.intro_s > 0 ? <Intro seconds={c.intro_s} channel={channel} /> : null}
      {c.outro_s > 0 ? <Outro seconds={c.outro_s} text={c.outro_text} channel={channel} /> : null}
    </>
  );
};
