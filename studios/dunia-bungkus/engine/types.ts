// Shared engine types. The engine knows shapes, never story content.

export type Look = {
  id: string;
  description: string;
  background: string;
  paper_edge: string;
  ink: string;
  shadow: string;
  light: { key: string; fill: string; key_intensity: number; fill_intensity: number; ambient: number };
  post: { bloom: number; bloom_threshold: number; vignette: number; saturation: number; contrast: number; warmth: number };
  grade_targets: Record<string, [number, number]>;
};

/** One compiled episode, written into engine/generated/registry.ts by the compiler. */
export type EpisodeEntry = {
  compositionId: string;
  durationInFrames: number;
  /** Compiled timeline (JSON-serialisable); produced from content/episodes/<arc>/<NN-slug>/episode.json. */
  timeline: Record<string, unknown>;
};

export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;
