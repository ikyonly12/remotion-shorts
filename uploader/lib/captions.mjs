// Per-channel caption/title rendering + per-platform limits.
export const LIMITS = {
  youtube_shorts: { title: 100, caption: 5000, hashtags: 15 },
  tiktok: { title: 2200, caption: 2200, hashtags: 30 },
  instagram_reels: { title: 2200, caption: 2200, hashtags: 30 },
  facebook_reels: { title: 255, caption: 2200, hashtags: 30 },
};

const clip = (s, n) => (s.length <= n ? s : s.slice(0, n - 1).trimEnd() + "…");
const uniq = (a) => [...new Set(a)];
const fill = (tpl, vars) => tpl.replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? ""));

/** Returns { title, caption } for one platform. Hashtags are trimmed to the platform limit; YouTube always gets #shorts. */
export function buildForPlatform(platform, channel, { title, hook, extraTags = [] }) {
  const L = LIMITS[platform];
  if (!L) throw new Error(`unknown platform ${platform}`);
  let tags = uniq([...channel.publish.hashtags, ...extraTags].map((t) => (t.startsWith("#") ? t : `#${t}`)));
  if (platform === "youtube_shorts" && !tags.includes("#shorts")) tags.push("#shorts");
  tags = tags.slice(0, L.hashtags);
  const hashtags = tags.join(" ");
  const vars = { title, hook: hook || title, hashtags, handle: channel.handle, channel: channel.display_name };
  let renderedTitle = fill(channel.publish.title_template, vars).replace(/\s+/g, " ").trim();
  if (platform === "youtube_shorts" && renderedTitle.length > L.title) {
    // keep the suffix tags, shorten the human part
    const tail = renderedTitle.slice(title.length);
    renderedTitle = clip(title, Math.max(10, L.title - tail.length)) + tail;
  }
  renderedTitle = clip(renderedTitle, L.title);
  let caption = fill(channel.publish.caption_template, vars).replace(/\n{3,}/g, "\n\n").trim();
  if (caption.length > L.caption) {
    const room = L.caption - hashtags.length - 2;
    caption = clip(vars.hook, Math.max(20, room)) + "\n\n" + hashtags;
  }
  return { title: renderedTitle, caption };
}
