// Build a queue job from an episode folder + channel config.
import fs from "node:fs";
import path from "node:path";
import { sha256File } from "./util.mjs";
import { probe, validateMedia } from "./media.mjs";
import { nextSlot, zonedToUtcMs } from "./schedule.mjs";
import { buildForPlatform } from "./captions.mjs";

/** "2026-12-06 18:30" (channel tz) or any ISO string -> ISO UTC. */
export function parseWhen(at, tz) {
  const m = /^(\d{4}-\d{2}-\d{2})[ T](\d{2}:\d{2})$/.exec(at);
  if (m) return new Date(zonedToUtcMs(m[1], m[2], tz)).toISOString();
  const t = Date.parse(at);
  if (!Number.isFinite(t)) throw new Error(`cannot parse --at "${at}" (use "YYYY-MM-DD HH:MM" in ${tz} or ISO)`);
  return new Date(t).toISOString();
}

export function defaultsFromEpisode(root, slug) {
  const dir = path.join(root, "src", "series", slug);
  let title = slug.replace(/-/g, " "), hook = "";
  try {
    const md = fs.readFileSync(path.join(dir, "SCRIPT.md"), "utf8");
    const h = /^#\s+(.+)$/m.exec(md);
    if (h) title = h[1].replace(/\s*\(`?[^)]*`?\)\s*$/, "").replace(/[`*]/g, "").trim();
  } catch { /* optional */ }
  try {
    const lines = JSON.parse(fs.readFileSync(path.join(dir, "voice", "lines.json"), "utf8")).lines;
    hook = lines[0]?.text ?? "";
  } catch { /* optional */ }
  const mp4 = path.join(root, "out", "final", slug, `${slug}-1080p.mp4`);
  return { title, hook, file: fs.existsSync(mp4) ? mp4 : null };
}

export async function buildJob({ root, queue, channels, opts, nowMs = Date.now() }) {
  const channel = channels.find((c) => c.id === opts.channel);
  if (!channel) throw new Error(`unknown channel "${opts.channel}" (known: ${channels.map((c) => c.id).join(", ")})`);
  const d = opts.slug ? defaultsFromEpisode(root, opts.slug) : { title: "", hook: "", file: null };
  const file = opts.file ? path.resolve(opts.file) : d.file;
  if (!file || !fs.existsSync(file)) throw new Error(`video not found (${file ?? "no --file and no out/final/<slug>/<slug>-1080p.mp4"})`);
  const title = opts.title ?? d.title;
  if (!title) throw new Error("--title required");
  const wanted = opts.platforms ? opts.platforms.split(",").map((s) => s.trim()) : channel.publish.platforms.map((p) => p.platform);
  const targets = wanted.map((pl) => {
    const p = channel.publish.platforms.find((x) => x.platform === pl);
    if (!p) throw new Error(`${channel.id} has no ${pl} account in config/channels.json`);
    return { platform: pl, account_ref: p.account_ref, status: "pending", attempts: 0 };
  });
  const media = probe(file);
  media.sha256 = await sha256File(file);
  for (const t of targets) {
    const probs = validateMedia(media, t.platform);
    if (probs.length) throw new Error(`[MEDIA_INVALID] ${t.platform}: ${probs.join("; ")}`);
  }
  const taken = queue.load().jobs.filter((j) => j.channel === channel.id && j.status !== "cancelled").map((j) => j.scheduledAt);
  const scheduledAt = opts.at ? parseWhen(opts.at, channel.publish.timezone) : nextSlot(channel.publish, taken, nowMs);
  buildForPlatform(targets[0].platform, channel, { title, hook: opts.hook ?? d.hook }); // throws on a bad template early
  return {
    slug: opts.slug ?? null, channel: channel.id, title, hook: opts.hook ?? d.hook, extraTags: opts.tags ? opts.tags.split(",") : [],
    scheduledAt, sha256: media.sha256, media, targets,
    options: { privacy: channel.publish.privacy, made_for_kids: channel.publish.made_for_kids, ai_disclosure: channel.publish.ai_disclosure, language: channel.language },
  };
}
