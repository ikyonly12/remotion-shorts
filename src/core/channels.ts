// Channel Style registry (typed view of config/channels.json — the single source of truth also read by
// scripts/plan_episode.mjs, scripts/qa_story_variety.mjs and uploader/). A channel is a brand: caption
// design, chrome (frame/progress/badge/bumpers), Look Bible default, pacing, voice pool, formats, worlds
// and publishing targets. Nothing here knows about any episode.
import channelsJson from "../../config/channels.json";

export type CaptionAnim = "pop" | "bounce" | "slide_up" | "typewriter" | "fade" | "none";

export interface CaptionStyle {
  /** "bold" | "editorial" reuse the legacy SUBTITLE_PRESETS; "custom" uses every field below. */
  preset: "bold" | "editorial" | "custom";
  font_family: string;
  font_size: number;
  font_weight: number;
  uppercase: boolean;
  letter_spacing_em: number;
  text_color: string;
  highlight_color: string;
  stroke_px: number;
  stroke_color: string;
  box: { bg: string; radius_px: number; pad_x: number; pad_y: number } | null;
  max_words: number;
  max_chars: number;
  anim: CaptionAnim;
  bottom_px: number;
}

export type ChromeFrame = "none" | "rounded_border" | "letterbox" | "scanlines";
export type BadgePosition = "top_left" | "top_right" | "top_center";

export interface ChromeSpec {
  frame: ChromeFrame;
  progress: { position: "top" | "bottom"; color: string; height_px: number } | null;
  badge: { text: string; bg: string; fg: string; position: BadgePosition } | null;
  intro_s: number;
  outro_s: number;
  outro_text: string;
}

export type PublishPlatform = "youtube_shorts" | "tiktok" | "instagram_reels" | "facebook_reels";

export interface ChannelStyle {
  id: string;
  display_name: string;
  handle: string;
  status: "live" | "new";
  niche: string;
  language: "id" | "en";
  looks: { default: string; allowed: string[] };
  formats: string[];
  world_domains: string[];
  pacing: { runtime_s: [number, number]; mean_shot_s: [number, number]; words_per_s: [number, number] };
  voice: { narrator_pool: string[]; speed: [number, number] };
  subtitle: CaptionStyle;
  chrome: ChromeSpec;
  audio: { music_mood: string; sfx_tags: string[]; duck_db: number };
  publish: {
    timezone: string;
    slots: string[];
    title_template: string;
    caption_template: string;
    hashtags: string[];
    /** "private" until you flip it per channel; unaudited YouTube/TikTok API clients are forced private anyway. */
    privacy: "private" | "public" | "unlisted";
    made_for_kids: boolean;
    ai_disclosure: boolean;
    platforms: { platform: PublishPlatform; account_ref: string }[];
  };
}

export const CHANNELS: readonly ChannelStyle[] = (channelsJson as unknown as { channels: ChannelStyle[] }).channels;
export const CHANNEL_IDS: readonly string[] = CHANNELS.map((c) => c.id);
export const DEFAULT_CHANNEL_ID = "cerita.kampung";

export function getChannel(id: string | undefined): ChannelStyle {
  const ch = CHANNELS.find((c) => c.id === (id ?? DEFAULT_CHANNEL_ID));
  if (!ch) throw new Error(`[CHANNEL_UNKNOWN] "${id}" is not in config/channels.json (known: ${CHANNEL_IDS.join(", ")})`);
  return ch;
}
