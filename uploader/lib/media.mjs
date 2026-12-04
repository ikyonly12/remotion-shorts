// Media probing + validation. Uses ffprobe when present (the repo already requires ffmpeg); never decodes frames.
import fs from "node:fs";
import { spawnSync } from "node:child_process";

export const PLATFORM_MEDIA_LIMITS = {
  // seconds / bytes. Conservative; platforms change these — verify against current docs before raising.
  youtube_shorts: { maxSeconds: 180, maxBytes: 256 * 1024 ** 3 },
  tiktok: { maxSeconds: 600, maxBytes: 4 * 1024 ** 3 },
  instagram_reels: { maxSeconds: 180, maxBytes: 300 * 1024 ** 2 },
  facebook_reels: { maxSeconds: 90, maxBytes: 1024 ** 3 },
};

export function probe(file) {
  const st = fs.statSync(file);
  const out = { file, size: st.size, width: null, height: null, durationS: null, probed: false };
  const r = spawnSync("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height:format=duration", "-of", "json", file], { encoding: "utf8" });
  if (r.status === 0) {
    try {
      const j = JSON.parse(r.stdout);
      out.width = j.streams?.[0]?.width ?? null;
      out.height = j.streams?.[0]?.height ?? null;
      out.durationS = j.format?.duration ? Number(j.format.duration) : null;
      out.probed = true;
    } catch { /* leave unprobed */ }
  }
  return out;
}

/** Returns an array of problem strings (empty = OK). Unprobed media only gets the size check. */
export function validateMedia(media, platform) {
  const lim = PLATFORM_MEDIA_LIMITS[platform];
  const problems = [];
  if (!media.size) problems.push("file is empty");
  if (lim && media.size > lim.maxBytes) problems.push(`${(media.size / 1e6).toFixed(0)} MB exceeds ${platform} limit`);
  if (media.probed) {
    if (!(media.height >= media.width * 1.7)) problems.push(`not vertical 9:16 (${media.width}x${media.height})`);
    if (lim && media.durationS > lim.maxSeconds) problems.push(`${media.durationS.toFixed(1)}s exceeds ${platform} max ${lim.maxSeconds}s`);
    if (media.durationS < 3) problems.push("shorter than 3 s");
  }
  return problems;
}
