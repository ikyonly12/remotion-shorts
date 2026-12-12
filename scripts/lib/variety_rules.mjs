// Story-variety rules shared by the gate (qa_story_variety.mjs) and the planner (plan_episode.mjs).
// Pure functions over data; `buildHistory` is the only part that touches the file system.
import fs from "node:fs";
import path from "node:path";
import { isNarratorKey, jaccard, measureEpisode, readJson, templateSimilarity } from "./episode_metrics.mjs";

export function loadConfig(root) {
  return {
    channels: readJson(path.join(root, "config", "channels.json")).channels,
    formatsCfg: readJson(path.join(root, "config", "story_formats.json")),
    looks: readJson(path.join(root, "config", "looks.json")).looks,
  };
}

/**
 * Chronological history of every episode (legacy first, in the order listed in config/story_formats.json,
 * then FORMAT.json episodes by `date`, ties by slug). Each entry carries declared meta (FORMAT.json or the
 * legacy classification) and measured metrics when story.ts + voice/lines.json exist.
 */
export function buildHistory(root, cfg, { excludeSlug } = {}) {
  const series = path.join(root, "src", "series");
  const legacy = cfg.formatsCfg.legacy;
  const entries = [];
  legacy.episodes.forEach((slug, i) => {
    if (slug === excludeSlug || !fs.existsSync(path.join(series, slug))) return;
    const meta = legacy.meta[slug] ?? {};
    const m = measureEpisode(series, slug);
    entries.push({
      slug, channel: legacy.default_channel, order: i, legacy: true, date: "0000-00-00",
      format: meta.format ?? null, hook: meta.hook ?? null, ending: meta.ending ?? null,
      look: meta.look ?? null, world: meta.world ?? null,
      narratorVoice: m?.narratorVoice ?? null, roles: m?.roles ?? [], roleVoices: m?.roleVoices ?? [], recurringRoles: [], metrics: m, seriesId: null, seriesPart: null,
    });
  });
  const fresh = [];
  if (fs.existsSync(series)) {
    for (const slug of fs.readdirSync(series)) {
      if (slug === excludeSlug || slug.startsWith("scratch") || legacy.episodes.includes(slug)) continue;
      const fp = path.join(series, slug, "FORMAT.json");
      if (!fs.existsSync(fp)) continue;
      const f = readJson(fp);
      if (!f) continue;
      const m = measureEpisode(series, slug);
      fresh.push({
        slug, channel: f.channel, legacy: false, date: f.date ?? "9999-99-99",
        format: f.format, hook: f.hook_type, ending: f.ending_type, look: f.look, world: f.world_domain,
        narratorVoice: f.narrator_voice ?? m?.narratorVoice ?? null, roles: m?.roles ?? [], roleVoices: m?.roleVoices ?? [],
        recurringRoles: f.recurring_roles ?? [], metrics: m, seriesId: f.series_id ?? null, seriesPart: f.series_part ?? null,
      });
    }
  }
  fresh.sort((a, b) => (a.date === b.date ? a.slug.localeCompare(b.slug) : a.date < b.date ? -1 : 1));
  return [...entries, ...fresh];
}

const lastN = (hist, channel, n) => hist.filter((h) => h.channel === channel).slice(-n);

/** What a NEW episode on `channelId` is allowed to pick right now. Used by the planner and by tests. */
export function allowedChoices(cfg, channelId, history) {
  const ch = cfg.channels.find((c) => c.id === channelId);
  if (!ch) throw new Error(`[CHANNEL_UNKNOWN] ${channelId}`);
  const R = cfg.formatsCfg.rules;
  const fmtById = Object.fromEntries(cfg.formatsCfg.formats.map((f) => [f.id, f]));
  const mine = history.filter((h) => h.channel === channelId);
  const recent = (n) => mine.slice(-n);
  const prev = mine[mine.length - 1];

  const formats = ch.formats.filter((fid) => {
    const f = fmtById[fid];
    const w = f.legacy ? R.legacy_format_window : R.format_window;
    return !recent(w).some((h) => h.format === fid);
  });
  const looks = ch.looks.allowed.filter((l) => !recent(R.look_window).some((h) => h.look === l));
  const worlds = ch.world_domains.filter((w) => !(prev && prev.world === w));
  const narrators = ch.voice.narrator_pool.filter((v) => !(prev && prev.narratorVoice === v));
  const roleWin = recent(R.recurring_role_max_in_last.window);
  const roleCount = {};
  for (const h of roleWin) for (const r of new Set(h.roles)) roleCount[r] = (roleCount[r] || 0) + 1;
  const bannedRoles = Object.entries(roleCount).filter(([, n]) => n >= R.recurring_role_max_in_last.max).map(([r]) => r).sort();
  const lastHook = recent(R.hook_window).map((h) => h.hook).filter(Boolean);
  const lastEnd = recent(R.ending_window).map((h) => h.ending).filter(Boolean);
  const perFormat = {};
  for (const fid of formats) {
    const f = fmtById[fid];
    perFormat[fid] = {
      hooks: f.hook_types.filter((h) => !lastHook.includes(h)),
      endings: f.ending_types.filter((e) => !lastEnd.includes(e)),
      worlds: f.world_domains.filter((w) => worlds.includes(w)),
    };
  }
  return { channel: ch, formats: formats.filter((f) => perFormat[f].hooks.length && perFormat[f].endings.length && perFormat[f].worlds.length), looks, worlds, narrators, bannedRoles, perFormat, previous: prev?.slug ?? null };
}

/**
 * Parse the per-episode [CHANNEL_RUNTIME] waiver from a story.ts source text.
 *
 * Follows the [ACTING_WPS] precedent (scripts/qa_voice_acting.py, commit 85fcda4,
 * SHOT_CONTRAST_WAIVERS L-MUS-017): the declaration lives in the episode's own file,
 * not in a shared config, so no episode slug ever leaks into scripts/. The gate never
 * executes story.ts, it only regex-matches the const. Returns the reason string, ""
 * when the const is declared without a reason (not auditable — the caller must ignore
 * it and still fail), or null when there is no declaration at all. Fail-closed: any
 * parse problem means "no waiver".
 */
const RUNTIME_WAIVER_RE = /export\s+const\s+CHANNEL_RUNTIME_WAIVER\s*=\s*\{\s*reason\s*:\s*(?:"([^"\\]*)"|'([^'\\]*)')/;
const RUNTIME_WAIVER_DECL_RE = /export\s+const\s+CHANNEL_RUNTIME_WAIVER\s*=/;
export function parseRuntimeWaiver(text) {
  if (typeof text !== "string") return null;
  if (!RUNTIME_WAIVER_DECL_RE.test(text)) return null;
  const m = RUNTIME_WAIVER_RE.exec(text);
  if (!m) return "";
  return (m[1] ?? m[2] ?? "").trim();
}

/**
 * Parse the per-episode [CHANNEL_PACING] waiver from a story.ts source text.
 *
 * Same pattern as parseRuntimeWaiver above ([ACTING_WPS] precedent, commit 85fcda4,
 * SHOT_CONTRAST_WAIVERS L-MUS-017): the declaration lives in the episode's own file,
 * the gate only regex-matches the const, never executes story.ts. Returns the reason
 * string, "" when declared without a reason (not auditable — the caller must ignore
 * it and still fail), or null when there is no declaration at all.
 */
const PACING_WAIVER_RE = /export\s+const\s+CHANNEL_PACING_WAIVER\s*=\s*\{\s*reason\s*:\s*(?:"([^"\\]*)"|'([^'\\]*)')/;
const PACING_WAIVER_DECL_RE = /export\s+const\s+CHANNEL_PACING_WAIVER\s*=/;
export function parsePacingWaiver(text) {
  if (typeof text !== "string") return null;
  if (!PACING_WAIVER_DECL_RE.test(text)) return null;
  const m = PACING_WAIVER_RE.exec(text);
  if (!m) return "";
  return (m[1] ?? m[2] ?? "").trim();
}

/**
 * Evaluate one candidate. `candidate` = FORMAT.json fields + `slug`; `measured` = measureEpisode() or null
 * (pre-production). `waivers` = { runtime: parseRuntimeWaiver(story.ts), pacing: parsePacingWaiver(story.ts) }
 * — null/undefined when the episode declares no waiver. Returns { errors, warnings } with stable [TAGS].
 */
export function evaluate(cfg, history, candidate, measured, waivers = {}) {
  const errors = [], warnings = [];
  const E = (tag, msg) => errors.push(`[${tag}] ${msg}`);
  const W = (tag, msg) => warnings.push(`[${tag}] ${msg}`);
  const R = cfg.formatsCfg.rules;
  const ch = cfg.channels.find((c) => c.id === candidate.channel);
  if (!ch) { E("CHANNEL_UNKNOWN", `channel "${candidate.channel}" not in config/channels.json`); return { errors, warnings }; }
  const fmt = cfg.formatsCfg.formats.find((f) => f.id === candidate.format);
  if (!fmt) { E("FORMAT_UNKNOWN", `format "${candidate.format}" not in config/story_formats.json`); return { errors, warnings }; }
  if (!ch.formats.includes(fmt.id)) E("FORMAT_NOT_FOR_CHANNEL", `${ch.id} does not run format ${fmt.id} (allowed: ${ch.formats.join(", ")})`);

  const candSeriesId = typeof candidate.series_id === "string" && candidate.series_id ? candidate.series_id : null;
  const candPart = Number(candidate.series_part);
  const mine = history.filter((h) => h.channel === ch.id
    && !(candSeriesId && h.seriesId === candSeriesId && Number.isFinite(candPart) && Number(h.seriesPart) >= candPart));
  const recent = (n) => mine.slice(-n);
  const prev = mine[mine.length - 1];
  const isSeriesPart = Number(candidate.series_part) >= 1 && !!candidate.series_id && fmt.allows_recurring_cast;

  // (D) REMAKE exemption (2026-12-10, rombongan-gelap-subuh-v2): an episode that
  // re-tells an earlier episode declares `remake_of: "<slug>"` in FORMAT.json.
  // Its hook type, look and narrator voice are DELIBERATE continuity with the
  // episode it remakes (same story told again, story-locked night look, same
  // narrator voice) — repeating those against THAT episode only is exempted,
  // reported as REMAKE-EXEMPT warnings, never as silent PASS. The same repeat
  // against ANY OTHER episode still FAILs, and FORMAT/ENDING/WORLD/ROLE are
  // already covered by `series_part` (isSeriesPart above), not by this.
  const remakeOf = typeof candidate.remake_of === "string" && candidate.remake_of ? candidate.remake_of : null;
  const isRemakeSource = (h) => remakeOf !== null && h.slug === remakeOf;
  // SERIAL season (2026-12-12, Rumah Emak): episodes declaring the same
  // `series_id` in FORMAT.json are one serial — same narrator voice,
  // hook type, look family and episode shape are deliberate continuity,
  // not template repetition. Repeats against a SAME-series episode are
  // reported as SERIES-EXEMPT warnings (never silent); repeats against
  // any episode outside the series still FAIL exactly as before. A
  // candidate without series_id gets no exemption.
  const seriesId = typeof candidate.series_id === "string" && candidate.series_id ? candidate.series_id : null;
  // Season premiere (part 1 of a declared series): hook/look/narrator
  // identity repeats against the PREVIOUS season's last episode are the
  // new season's deliberate identity, reported SERIES-EXEMPT. Template
  // similarity against other series still FAILs below.
  const isSeasonPremiere = seriesId !== null && Number(candidate.series_part) === 1;
  const isSameSeries = (h) => seriesId !== null && h.seriesId === seriesId;

  // 1. format window
  const win = fmt.legacy ? R.legacy_format_window : R.format_window;
  const clash = recent(win).find((h) => h.format === fmt.id);
  if (clash && !isSeriesPart) E("FORMAT_REPEAT", `format ${fmt.id} already used by ${clash.slug} inside the last ${win} episodes of ${ch.id}`);

  // 2. hook / ending validity + windows
  if (!fmt.hook_types.includes(candidate.hook_type)) E("FORMAT_HOOK_MISMATCH", `hook "${candidate.hook_type}" is not valid for ${fmt.id} (${fmt.hook_types.join(", ")})`);
  if (!fmt.ending_types.includes(candidate.ending_type)) E("FORMAT_ENDING_MISMATCH", `ending "${candidate.ending_type}" is not valid for ${fmt.id} (${fmt.ending_types.join(", ")})`);
  const hookClash = recent(R.hook_window).find((h) => h.hook === candidate.hook_type);
  if (hookClash && isRemakeSource(hookClash)) warnings.push(`[HOOK_REPEAT REMAKE-EXEMPT] hook type ${candidate.hook_type} repeats the remade episode ${hookClash.slug} — deliberate continuity, not repetition`);
  else if (hookClash && (isSameSeries(hookClash) || isSeasonPremiere)) warnings.push(`[HOOK_REPEAT SERIES-EXEMPT] hook type ${candidate.hook_type} repeats same-series episode ${hookClash.slug} (${seriesId}) — serial continuity, reported not silent`);
  else if (hookClash) E("HOOK_REPEAT", `hook type ${candidate.hook_type} already opened ${hookClash.slug}`);
  const endClash = recent(R.ending_window).find((h) => h.ending === candidate.ending_type);
  if (endClash && !isSeriesPart) E("ENDING_REPEAT", `ending type ${candidate.ending_type} already closed ${endClash.slug} (last ${R.ending_window})`);

  // 3. look
  if (!ch.looks.allowed.includes(candidate.look)) E("LOOK_NOT_FOR_CHANNEL", `look ${candidate.look} not allowed on ${ch.id} (${ch.looks.allowed.join(", ")})`);
  const lookClash = recent(R.look_window).find((h) => h.look === candidate.look);
  if (lookClash && isRemakeSource(lookClash)) warnings.push(`[LOOK_REPEAT REMAKE-EXEMPT] look ${candidate.look} repeats the remade episode ${lookClash.slug} — story-locked night look, deliberate continuity`);
  else if (lookClash && (isSameSeries(lookClash) || isSeasonPremiere)) warnings.push(`[LOOK_REPEAT SERIES-EXEMPT] look ${candidate.look} repeats same-series episode ${lookClash.slug} (${seriesId}) — one house, one colour script per time of day, reported not silent`);
  else if (lookClash) E("LOOK_REPEAT", `look ${candidate.look} already used by ${lookClash.slug} inside the last ${R.look_window} episodes — the colour script must change`);

  // 4. world domain
  if (!ch.world_domains.includes(candidate.world_domain)) E("WORLD_NOT_FOR_CHANNEL", `world ${candidate.world_domain} not allowed on ${ch.id}`);
  if (!fmt.world_domains.includes(candidate.world_domain)) E("WORLD_NOT_FOR_FORMAT", `world ${candidate.world_domain} does not suit ${fmt.id} (${fmt.world_domains.join(", ")})`);
  if (prev && prev.world === candidate.world_domain && !isSeriesPart) E("WORLD_REPEAT", `world domain ${candidate.world_domain} was also the previous episode's (${prev.slug})`);

  // 5. narrator voice
  const narrated = fmt.narration === "narrator_vo";
  if (narrated) {
    if (!ch.voice.narrator_pool.includes(candidate.narrator_voice)) E("NARRATOR_NOT_IN_POOL", `narrator ${candidate.narrator_voice} is not in ${ch.id}'s pool (${ch.voice.narrator_pool.join(", ")})`);
    if (prev && prev.narratorVoice && prev.narratorVoice === candidate.narrator_voice && isRemakeSource(prev)) warnings.push(`[NARRATOR_VOICE_REPEAT REMAKE-EXEMPT] narrator ${candidate.narrator_voice} repeats the remade episode ${prev.slug} — same story, same voice, deliberate continuity`);
    else if (prev && prev.narratorVoice && prev.narratorVoice === candidate.narrator_voice && (isSameSeries(prev) || isSeasonPremiere)) warnings.push(`[NARRATOR_VOICE_REPEAT SERIES-EXEMPT] narrator ${candidate.narrator_voice} also narrated same-series ${prev.slug} (${seriesId}) — serial narrator continuity, reported not silent`);
    else if (prev && prev.narratorVoice && prev.narratorVoice === candidate.narrator_voice) E("NARRATOR_VOICE_REPEAT", `narrator ${candidate.narrator_voice} also narrated ${prev.slug}`);
  }

  // 6. recurring roles
  const recurring = candidate.recurring_roles ?? [];
  if (recurring.length > 1) E("RECURRING_ROLES_TOO_MANY", `at most ONE deliberate series regular, got ${recurring.length} (${recurring.join(", ")})`);
  if (measured) {
    const roleWin = recent(R.recurring_role_max_in_last.window);
    for (const r of measured.roles) {
      const n = roleWin.filter((h) => h.roles.includes(r)).length;
      if (n >= R.recurring_role_max_in_last.max && !recurring.includes(r) && !isSeriesPart) {
        E("ROLE_OVERUSED", `role "${r}" already appears in ${n} of the last ${roleWin.length} ${ch.id} episodes; invent a new character or declare it in FORMAT.json recurring_roles (max 1)`);
      }
    }
    for (const r of recurring) if (!measured.roles.includes(r)) W("RECURRING_ROLE_ABSENT", `declared recurring role "${r}" has no lines in voice/lines.json`);

    // 7. measured structure vs format + channel
    const within = (v, [lo, hi], tol = 0) => v >= lo - tol && v <= hi + tol;
    if (!within(measured.beats, fmt.beats, 1)) E("STRUCTURE_BEATS", `${measured.beats} voice lines; ${fmt.id} wants ${fmt.beats.join("-")}`);
    if (measured.shots && !within(measured.shots, fmt.shots, 1)) E("STRUCTURE_SHOTS", `${measured.shots} shots; ${fmt.id} wants ${fmt.shots.join("-")}`);
    if (measured.durationS != null) {
      if (!within(measured.durationS, fmt.runtime_s, 3)) E("STRUCTURE_RUNTIME", `${measured.durationS}s; ${fmt.id} wants ${fmt.runtime_s.join("-")}s`);
      // [CHANNEL_RUNTIME] waiver (per-episode, SHOT_CONTRAST_WAIVERS precedent, commit 85fcda4):
      // an episode may declare `export const CHANNEL_RUNTIME_WAIVER = { reason: "..." }` in its
      // own story.ts. A valid waiver excuses ONLY the short side (runtime below the channel
      // band); a runtime above the band still FAILs, a waiver without a reason is ignored,
      // and a waiver on an already-passing runtime warns as unused. The channel band itself
      // is never changed by a waiver.
      const rtWaiver = typeof waivers?.runtime === "string" ? waivers.runtime : null;
      const rtDeclared = rtWaiver !== null;
      if (!within(measured.durationS, ch.pacing.runtime_s, 3)) {
        const shortSide = measured.durationS < ch.pacing.runtime_s[0] - 3;
        if (shortSide && rtWaiver) {
          warnings.push(`[CHANNEL_RUNTIME WAIVED] ${measured.durationS}s; ${ch.id} runs ${ch.pacing.runtime_s.join("-")}s — ${rtWaiver}`);
        } else {
          if (rtDeclared && !rtWaiver) warnings.push("[CHANNEL_RUNTIME] CHANNEL_RUNTIME_WAIVER declared in story.ts without a reason — ignored (a waiver without a reason is not auditable)");
          else if (rtWaiver && !shortSide) warnings.push(`[CHANNEL_RUNTIME] waiver declared in story.ts but runtime ${measured.durationS}s is ABOVE the ${ch.pacing.runtime_s.join("-")}s band — a runtime waiver excuses only the short side`);
          E("CHANNEL_RUNTIME", `${measured.durationS}s; ${ch.id} runs ${ch.pacing.runtime_s.join("-")}s`);
        }
      } else if (rtWaiver) {
        warnings.push(`[CHANNEL_RUNTIME] waiver declared in story.ts but runtime ${measured.durationS}s already passes the ${ch.pacing.runtime_s.join("-")}s band — waiver unused`);
      }
    }
    // [CHANNEL_PACING] waiver (per-episode, same [CHANNEL_RUNTIME] / [ACTING_WPS] precedent):
    // an episode may declare `export const CHANNEL_PACING_WAIVER = { reason: "..." }` in its
    // own story.ts. A valid waiver excuses ONLY the fast side (mean shot below the channel
    // band — e.g. real voice ran faster than the Fase 1 estimate with the same shot count);
    // a mean shot above the band still FAILs, a waiver without a reason is ignored, and a
    // waiver on an already-passing mean shot warns as unused. The channel band itself is
    // never changed by a waiver.
    if (measured.meanShotS != null) {
      const pcWaiver = typeof waivers?.pacing === "string" ? waivers.pacing : null;
      const pcDeclared = pcWaiver !== null;
      if (!within(measured.meanShotS, ch.pacing.mean_shot_s, 0.2)) {
        const fastSide = measured.meanShotS < ch.pacing.mean_shot_s[0] - 0.2;
        if (fastSide && pcWaiver) {
          warnings.push(`[CHANNEL_PACING WAIVED] mean shot ${measured.meanShotS}s; ${ch.id} cuts every ${ch.pacing.mean_shot_s.join("-")}s — ${pcWaiver}`);
        } else {
          if (pcDeclared && !pcWaiver) warnings.push("[CHANNEL_PACING] CHANNEL_PACING_WAIVER declared in story.ts without a reason — ignored (a waiver without a reason is not auditable)");
          else if (pcWaiver && !fastSide) warnings.push(`[CHANNEL_PACING] waiver declared in story.ts but mean shot ${measured.meanShotS}s is ABOVE the ${ch.pacing.mean_shot_s.join("-")}s band — a pacing waiver excuses only the fast side`);
          E("CHANNEL_PACING", `mean shot ${measured.meanShotS}s; ${ch.id} cuts every ${ch.pacing.mean_shot_s.join("-")}s`);
        }
      } else if (pcWaiver) {
        warnings.push(`[CHANNEL_PACING] waiver declared in story.ts but mean shot ${measured.meanShotS}s already passes the ${ch.pacing.mean_shot_s.join("-")}s band — waiver unused`);
      }
    }
    if (measured.wordsPerS != null && !within(measured.wordsPerS, ch.pacing.words_per_s, 0.35)) W("CHANNEL_WPS", `${measured.wordsPerS} words/s; ${ch.id} speaks ${ch.pacing.words_per_s.join("-")}`);
    if (measured.shots) {
      if (!within(measured.locations, fmt.locations)) E("STRUCTURE_LOCATIONS", `${measured.locations} distinct locations; ${fmt.id} wants ${fmt.locations.join("-")}`);
      const cut = fmt.cutaway;
      if (!within(measured.cutawayBlocks, cut.count)) E("STRUCTURE_CUTAWAY", `${measured.cutawayBlocks} cutaway block(s); ${fmt.id} wants ${cut.count.join("-")} (${cut.policy})`);
      if (cut.policy === "single_mid" && measured.cutawayStart != null && !within(measured.cutawayStart, cut.start_at, 0.05)) W("STRUCTURE_CUTAWAY_POS", `cutaway starts at ${measured.cutawayStart}; ${fmt.id} wants ${cut.start_at.join("-")}`);
    }
    if (!within(measured.roles.length + (measured.hasNarrator ? 1 : 0), [fmt.cast[0], fmt.cast[1] + 1])) W("STRUCTURE_CAST", `${measured.roles.length} speaking roles; ${fmt.id} suggests ${fmt.cast.join("-")}`);
    if (fmt.narration === "dialogue_only" && measured.hasNarrator) E("STRUCTURE_NARRATOR", `${fmt.id} is dialogue_only but voice/lines.json has a narrator line`);
    if (fmt.narration === "narrator_vo" && !measured.hasNarrator) E("STRUCTURE_NARRATOR", `${fmt.id} needs a narrator voice line`);
    if (narrated && measured.narratorVoice && measured.narratorVoice !== candidate.narrator_voice) E("NARRATOR_MISMATCH", `FORMAT.json says ${candidate.narrator_voice} but voice/lines.json narrator is ${measured.narratorVoice}`);

    // 8. template similarity vs the last 3 of this channel + the last 6 overall (channels must feel different)
    const cmp = (list, failAt, warnAt, scope) => {
      for (const h of list) {
        if (!h.metrics || !measured.shots || !h.metrics.shots) continue;
        const s = templateSimilarity(measured, h.metrics);
        if (s.score >= failAt && isSameSeries(h)) W("TEMPLATE_SIMILAR", `${scope}: ${s.score.toFixed(2)} vs same-series ${h.slug} (${seriesId}) — serial shape continuity, reported not silent; world/layout/novelty gates still block a templated set`);
        else if (s.score >= failAt) E("TEMPLATE_TOO_SIMILAR", `${scope}: ${s.score.toFixed(2)} vs ${h.slug} (>= ${failAt}) — same template, different topic`);
        else if (s.score >= warnAt) W("TEMPLATE_SIMILAR", `${scope}: ${s.score.toFixed(2)} vs ${h.slug}`);
      }
    };
    cmp(recent(R.similarity_compare_last), R.template_similarity_fail, R.template_similarity_warn, `${ch.id} history`);
    cmp(history.filter((h) => h.channel !== ch.id).slice(-6), R.template_similarity_fail + 0.1, R.template_similarity_fail, "cross-channel");
    // identical voice casting block
    if (prev?.roleVoices?.length >= 3 && measured.roleVoices.length >= 3 && jaccard(prev.roleVoices, measured.roleVoices) === 1) {
      W("CAST_VOICE_BLOCK_REPEAT", `speaking-role voices are identical to ${prev.slug}`);
    }
  }
  return { errors, warnings };
}

/** Declaration-only validity of a FORMAT.json object. */
export function validateDeclaration(f) {
  const miss = ["slug", "channel", "date", "format", "hook_type", "ending_type", "look", "world_domain"].filter((k) => !f?.[k]);
  return miss.map((k) => `[FORMAT_FIELD_MISSING] FORMAT.json lacks "${k}"`);
}

export { isNarratorKey };
