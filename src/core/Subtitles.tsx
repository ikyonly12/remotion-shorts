// Dynamic lower-third phrase subtitles with active-word gold highlight + optional 2D callout overlays.
// 1-3 word rhythmic chunks (max 16 chars by default), white bold sans with dark outline,
// currently spoken word highlighted in #FACC15, safely above mobile UI margins.
// Caption timing discipline (P0-2, stikman-parts/3-caption-voice-audio.md C1+C2):
// break after commas, hold through gaps < 0.6s (no flicker), 0.35s minimum display floor.
// Zero text in seconds 0-3 stays an episode-level rule (WORDS_SUB filter w.s >= 3 before
// passing words in); chunkWords never moves a caption earlier than its first word minus lead.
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
  /** First word start (speech time). */
  start: number;
  /** Last word end (speech time). */
  end: number;
  /** When the caption appears: start - lead, delayed only if the previous chunk's
   *  0.35s display floor has not elapsed yet (bounded lag, gated by qa_caption_chunks). */
  displayStart: number;
  /** When the caption leaves: held through a following gap < 0.6s until the next chunk,
   *  otherwise end + tail; never before displayStart + 0.35s. */
  displayEnd: number;
};

/** Caption appears this long before its first word. */
export const CAPTION_LEAD_S = 0.04;
/** Caption lingers this long after its last word when the next gap is not held. */
export const CAPTION_TAIL_S = 0.14;
/** Hold the caption through a following silence shorter than this (no flicker). */
export const CAPTION_HOLD_GAP_S = 0.6;
/** Minimum on-screen time per chunk; borrowed from the following gap first. */
export const CAPTION_MIN_DISPLAY_S = 0.35;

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

/**
 * Groups word timings into 1-3 word rhythmic chunks (default max 16 chars incl. spaces),
 * breaking after punctuation (incl. commas) or pauses >= 0.22s. A single word longer
 * than maxChars stays its own chunk (never split mid-word).
 * Display windows: hold through gaps < CAPTION_HOLD_GAP_S, floor CAPTION_MIN_DISPLAY_S.
 * The floor borrows the following gap; if the next chunk still starts too soon, the
 * next caption is delayed by the shortfall (observed <= ~0.09s on real episodes)
 * instead of crossing a comma or flickering an unreadable chunk.
 */
export const chunkWords = (words: WordTiming[], maxWords = 3, maxChars = 16): PhraseChunk[] => {
  const raw: { words: WordTiming[]; start: number; end: number }[] = [];
  let cur: WordTiming[] = [];
  const flush = () => {
    if (!cur.length) return;
    raw.push({ words: cur, start: cur[0].s, end: cur[cur.length - 1].e });
    cur = [];
  };
  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    const clean = w.word.trim();
    if (!clean) continue;
    if (cur.length > 0) {
      const prev = cur[cur.length - 1];
      const gap = w.s - prev.e;
      const prevEndsClause = /[.!?…,;:—]$/.test(prev.word.trim());
      const nextLen = cur.map((x) => x.word.trim()).join(" ").length + 1 + clean.length;
      if (gap >= 0.22 || prevEndsClause || cur.length >= maxWords || nextLen > maxChars) {
        flush();
      }
    }
    cur.push({ ...w, word: clean });
  }
  flush();

  const chunks: PhraseChunk[] = [];
  for (let i = 0; i < raw.length; i++) {
    const c = raw[i];
    const next = raw[i + 1];
    const prevDisplayEnd = chunks.length ? chunks[chunks.length - 1].displayEnd : -Infinity;
    // Zero-text guard: a word at/after 3.0s (the WORDS_SUB boundary) must not
    // leak its caption into 0-3s via the lead. Words before 3s are untouched —
    // suppressing those stays the episode's WORDS_SUB filter, not core policy.
    const leadStart = c.start >= 3 ? Math.max(c.start - CAPTION_LEAD_S, 3) : c.start - CAPTION_LEAD_S;
    const displayStart = Math.max(leadStart, prevDisplayEnd);
    let displayEnd: number;
    if (next && next.start - c.end < CAPTION_HOLD_GAP_S) {
      displayEnd = next.start - CAPTION_LEAD_S;
    } else {
      displayEnd = c.end + CAPTION_TAIL_S;
    }
    displayEnd = Math.max(displayEnd, displayStart + CAPTION_MIN_DISPLAY_S);
    chunks.push({ ...c, displayStart, displayEnd });
  }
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
  /** Characters per chunk when no channel captionStyle is given (default 16). */
  maxChars?: number;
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
  maxChars,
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
    // Explicit channel max_chars (config/channels.json) always wins; only the
    // no-channel default tightened 22 -> 16 (P0-2). Changing a channel's own
    // value is a config decision, not a silent side effect of this default.
    const effMaxChars = captionStyle ? captionStyle.max_chars : maxChars ?? 16;
    const effHighlight = captionStyle ? captionStyle.highlight_color : highlightColor;
    const resolvedFontSize = fontSize ?? custom?.font_size ?? preset.fontSize;
    const anim = custom?.anim ?? "pop";
    const frame = useCurrentFrame();
    const { fps } = useVideoConfig();
    const t = frame / fps;

    const chunks = useMemo(() => chunkWords(words, effMaxWords, effMaxChars), [words, effMaxWords, effMaxChars]);
    const active = chunks.find((c) => t >= c.displayStart && t < c.displayEnd);

    if (!active && !watermark) return null;

    const chunkStartFrame = active ? Math.round(active.displayStart * fps) : frame;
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
              // Sticky gold highlight: the last word that has started stays gold
              // through intra-chunk gaps and the hold/floor tail, until the next
              // word (or chunk) takes over. A floor-delayed chunk therefore still
              // opens with its first word gold instead of never highlighting it.
              const isCurrent =
                t >= w.s - 0.03 &&
                (idx === active.words.length - 1 || t < active.words[idx + 1].s - 0.03);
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
