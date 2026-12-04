// Dynamic lower-third phrase subtitles with active-word gold highlight + optional 2D callout overlays.
// Modeled after the reference standard: 2-4 word rhythmic chunks, white bold sans with dark outline,
// currently spoken word highlighted in #FACC15, safely above mobile UI margins.
import React, { useMemo } from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import type { CaptionStyle } from "./channels";

export type WordTiming = {
  word: string;
  s: number;
  e: number;
  speaker?: string;
  mood?: string;
};

export type PhraseChunk = {
  words: WordTiming[];
  start: number;
  end: number;
};

export type CalloutItem = {
  id: string;
  startSec: number;
  endSec: number;
  title: string;
  subtitle?: string;
  xPct?: number;
  yPct?: number;
  accent?: string;
};

/** Groups word timings into clean 2-4 word rhythmic chunks, breaking on punctuation or pauses >= 0.22s. */
export const chunkWords = (words: WordTiming[], maxWords = 3, maxChars = 22): PhraseChunk[] => {
  const chunks: PhraseChunk[] = [];
  let cur: WordTiming[] = [];
  const flush = () => {
    if (!cur.length) return;
    chunks.push({ words: cur, start: cur[0].s, end: cur[cur.length - 1].e });
    cur = [];
  };
  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    const clean = w.word.trim();
    if (!clean) continue;
    if (cur.length > 0) {
      const prev = cur[cur.length - 1];
      const gap = w.s - prev.e;
      const prevEndsSentence = /[.!?…,;:—]$/.test(prev.word.trim());
      const nextLen = cur.map((x) => x.word.trim()).join(" ").length + 1 + clean.length;
      if (gap >= 0.22 || prevEndsSentence || cur.length >= maxWords || nextLen > maxChars) {
        flush();
      }
    }
    cur.push({ ...w, word: clean });
  }
  flush();
  return chunks;
};

const SUBTITLE_PRESETS = {
  bold: {
    fontSize: 58,
    fontWeight: 900,
    gap: "14px 26px",
    WebkitTextStroke: "11px #0d1016",
    textShadow: "0 5px 16px rgba(0,0,0,0.82), 0 0 18px rgba(0,0,0,0.55)",
    wmFontSize: 24,
    wmGap: 88,
  },
  editorial: {
    fontSize: 46,
    fontWeight: 800,
    gap: "10px 20px",
    WebkitTextStroke: "6px #0d1016",
    textShadow: "0 4px 12px rgba(0,0,0,0.85), 0 0 14px rgba(0,0,0,0.52)",
    wmFontSize: 20,
    wmGap: 84,
  },
} as const;

export type WatermarkPlacement = "below" | "bottom_safe" | "top_left" | "top_right" | "top_center";

export function resolveWatermarkPosition(opts: {
  bottomPx: number;
  wmFontSize: number;
  wmGap: number;
  placement?: WatermarkPlacement;
  watermarkBottomPx?: number;
}): {
  mode: "bottom" | "top";
  bottomPx?: number;
  topPx?: number;
  leftPx: number;
  rightPx: number;
  textAlign: "left" | "center" | "right";
} {
  const { bottomPx, wmFontSize, wmGap, placement = "below", watermarkBottomPx } = opts;
  const wmBoxH = Math.ceil(wmFontSize * 1.35);

  if (placement === "top_left") {
    return { mode: "top", topPx: 72, leftPx: 48, rightPx: 48, textAlign: "left" };
  }
  if (placement === "top_right") {
    return { mode: "top", topPx: 72, leftPx: 48, rightPx: 48, textAlign: "right" };
  }
  if (placement === "top_center") {
    return { mode: "top", topPx: 72, leftPx: 0, rightPx: 0, textAlign: "center" };
  }
  if (placement === "bottom_safe") {
    const safeBot = watermarkBottomPx ?? 56;
    if (bottomPx - (safeBot + wmBoxH) >= wmGap) {
      return { mode: "bottom", bottomPx: safeBot, leftPx: 0, rightPx: 0, textAlign: "center" };
    }
    return { mode: "top", topPx: 72, leftPx: 48, rightPx: 48, textAlign: "right" };
  }

  // Default `"below"`: always enforce generous clearance (`>= wmGap`) below the bottom subtitle line;
  // if `bottomPx` sits too low in frame for safe clearance below, automatically relocate to top-right safe area!
  const targetBot = watermarkBottomPx ?? bottomPx - wmBoxH - wmGap;
  if (targetBot >= 56 && bottomPx - (targetBot + wmBoxH) >= wmGap) {
    return { mode: "bottom", bottomPx: targetBot, leftPx: 0, rightPx: 0, textAlign: "center" };
  }
  return { mode: "top", topPx: 72, leftPx: 48, rightPx: 48, textAlign: "right" };
}

export const Subtitles: React.FC<{
  words: WordTiming[];
  maxWords?: number;
  bottomPx?: number;
  fontSize?: number;
  highlightColor?: string;
  watermark?: string;
  subtitleStyle?: "bold" | "editorial";
  watermarkPlacement?: WatermarkPlacement;
  watermarkBottomPx?: number;
  /**
   * Channel caption design (config/channels.json). `preset: "bold" | "editorial"` keeps the legacy look
   * (only chunking + highlight come from the channel); `preset: "custom"` drives font, case, stroke, box
   * and entrance animation. Omitted = byte-identical legacy behaviour.
   */
  captionStyle?: CaptionStyle;
}> = ({
  words,
  maxWords = 3,
  bottomPx = 420,
  fontSize,
  highlightColor = "#FACC15",
  watermark,
  subtitleStyle = "bold",
  watermarkPlacement = "below",
  watermarkBottomPx,
  captionStyle,
}) => {
    const custom = captionStyle && captionStyle.preset === "custom" ? captionStyle : null;
    const styleKey: "bold" | "editorial" =
      captionStyle && captionStyle.preset !== "custom" ? captionStyle.preset : subtitleStyle;
    const isEd = styleKey === "editorial";
    const preset = SUBTITLE_PRESETS[styleKey];
    const effMaxWords = captionStyle ? captionStyle.max_words : maxWords;
    const effMaxChars = captionStyle ? captionStyle.max_chars : 22;
    const effHighlight = captionStyle ? captionStyle.highlight_color : highlightColor;
    const resolvedFontSize = fontSize ?? custom?.font_size ?? preset.fontSize;
    const anim = custom?.anim ?? "pop";
    const frame = useCurrentFrame();
    const { fps } = useVideoConfig();
    const t = frame / fps;

    const chunks = useMemo(() => chunkWords(words, effMaxWords, effMaxChars), [words, effMaxWords, effMaxChars]);
    const active = chunks.find((c) => t >= c.start - 0.04 && t <= c.end + 0.14);

    if (!active && !watermark) return null;

    const chunkStartFrame = active ? Math.round(active.start * fps) : frame;
    const pop = spring({
      frame: Math.max(0, frame - chunkStartFrame),
      fps,
      config:
        anim === "bounce"
          ? { damping: 9, stiffness: 240, mass: 0.6 }
          : { damping: 18, stiffness: 260, mass: 0.5 },
    });
    const popClamped = Math.min(1, Math.max(0, pop));
    let enter: React.CSSProperties;
    if (anim === "none" || anim === "typewriter") enter = { transform: "scale(1)" };
    else if (anim === "slide_up") enter = { transform: `translateY(${(1 - popClamped) * 44}px)`, opacity: Math.min(1, popClamped * 1.5) };
    else if (anim === "fade") enter = { transform: "scale(1)", opacity: popClamped };
    else if (anim === "bounce") enter = { transform: `scale(${interpolate(pop, [0, 1], [0.62, 1.0])})` };
    else enter = { transform: `scale(${interpolate(pop, [0, 1], [0.92, 1.0])})` };

    const wmPos = resolveWatermarkPosition({
      bottomPx,
      wmFontSize: preset.wmFontSize,
      wmGap: preset.wmGap,
      placement: watermarkPlacement,
      watermarkBottomPx,
    });

    const wordStroke = custom
      ? custom.stroke_px > 0 ? `${custom.stroke_px}px ${custom.stroke_color}` : undefined
      : preset.WebkitTextStroke;
    const wordShadow = custom
      ? custom.box ? "none" : custom.stroke_px > 0 ? preset.textShadow : "0 3px 10px rgba(0,0,0,0.55)"
      : preset.textShadow;
    const baseText = custom?.text_color ?? "#FFFFFF";

    return (
      <AbsoluteFill style={{ pointerEvents: "none", justifyContent: "flex-end", alignItems: "center", paddingBottom: bottomPx }}>
        {active ? (
          <div
            style={{
              ...enter,
              transformOrigin: "center bottom",
              maxWidth: 900,
              padding: custom?.box ? `${custom.box.pad_y}px ${custom.box.pad_x}px` : "0 44px",
              ...(custom?.box ? { background: custom.box.bg, borderRadius: custom.box.radius_px } : {}),
              textAlign: "center",
              fontFamily: custom?.font_family ?? "'Inter', 'Plus Jakarta Sans', 'Segoe UI', system-ui, sans-serif",
              fontWeight: custom?.font_weight ?? preset.fontWeight,
              fontSize: resolvedFontSize,
              lineHeight: 1.18,
              letterSpacing: custom ? `${custom.letter_spacing_em}em` : "0.01em",
              textTransform: custom?.uppercase ? "uppercase" : "none",
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "center",
              gap: preset.gap,
            }}
          >
            {active.words.map((w, idx) => {
              const isCurrent = t >= w.s - 0.03 && t <= w.e + 0.05;
              const wordColor = isCurrent ? effHighlight : baseText;
              const hidden = anim === "typewriter" && t < w.s - 0.02;
              return (
                <span
                  key={`${idx}-${w.s}`}
                  style={{
                    color: wordColor,
                    transform: isCurrent ? "scale(1.06)" : "scale(1)",
                    display: "inline-block",
                    padding: isCurrent ? "0 4px" : "0 1px",
                    WebkitTextStroke: wordStroke,
                    paintOrder: "stroke fill",
                    textShadow: wordShadow,
                    visibility: hidden ? "hidden" : "visible",
                  }}
                >
                  {w.word}
                </span>
              );
            })}
          </div>
        ) : null}
        {watermark ? (
          <div
            style={{
              position: "absolute",
              ...(wmPos.mode === "bottom" ? { bottom: wmPos.bottomPx } : { top: wmPos.topPx }),
              left: wmPos.leftPx,
              right: wmPos.rightPx,
              textAlign: wmPos.textAlign,
              fontFamily: "'Inter', system-ui, sans-serif",
              fontWeight: 700,
              fontSize: preset.wmFontSize,
              color: isEd ? "rgba(255,255,255,0.62)" : "rgba(255,255,255,0.72)",
              WebkitTextStroke: isEd ? "3px rgba(15,18,24,0.72)" : "4px rgba(15,18,24,0.8)",
              paintOrder: "stroke fill",
            }}
          >
            {watermark}
          </div>
        ) : null}
      </AbsoluteFill>
    );
  };

export const CalloutOverlay: React.FC<{ items: CalloutItem[] }> = ({ items }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {items.map((item) => {
        if (t < item.startSec || t > item.endSec) return null;
        const enter = spring({
          frame: Math.max(0, frame - Math.round(item.startSec * fps)),
          fps,
          config: { damping: 16, stiffness: 220, mass: 0.6 },
        });
        const fadeOut = interpolate(t, [item.endSec - 0.18, item.endSec], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        return (
          <div
            key={item.id}
            style={{
              position: "absolute",
              left: `${item.xPct ?? 50}%`,
              top: `${item.yPct ?? 20}%`,
              transform: `translate(-50%, -50%) scale(${interpolate(enter, [0, 1], [0.82, 1])})`,
              opacity: enter * fadeOut,
              background: "rgba(255, 253, 247, 0.96)",
              border: "5px solid #1f1b24",
              borderRadius: 18,
              padding: "14px 26px",
              boxShadow: "0 10px 24px rgba(0,0,0,0.32)",
              textAlign: "center",
              fontFamily: "'Inter', system-ui, sans-serif",
            }}
          >
            <div style={{ fontSize: 32, fontWeight: 900, color: "#1f1b24", letterSpacing: "0.02em" }}>{item.title}</div>
            {item.subtitle ? (
              <div style={{ fontSize: 24, fontWeight: 800, color: item.accent ?? "#dc2626", marginTop: 2 }}>{item.subtitle}</div>
            ) : null}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
