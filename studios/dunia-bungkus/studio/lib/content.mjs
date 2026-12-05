// Read-only access to story content and canon. No module outside studio/ and
// engine/compile reads content/ directly, so every rule lives in one place.
import fs from "node:fs";
import path from "node:path";
import { P } from "./paths.mjs";
import { listDirs, readJsonOrNull, readJsonl } from "./json.mjs";

export const arcIds = () => listDirs(P.arcs);
export const characterIds = () => listDirs(P.characters);
export const worldIds = () => listDirs(P.worlds);

export const loadArc = (id) => readJsonOrNull(path.join(P.arcs, id, "arc.json"));
export const loadPlan = (id) => readJsonOrNull(path.join(P.arcs, id, "plan.json"));
export const loadBible = (id) => readJsonOrNull(path.join(P.characters, id, "bible.json"));
export const loadVoice = (id) => readJsonOrNull(path.join(P.characters, id, "voice.json"));
export const loadProgress = (id) => readJsonOrNull(path.join(P.characters, id, "progress.json"));
export const loadWorld = (id) => readJsonOrNull(path.join(P.worlds, id, "world.json"));

export const arcs = () => arcIds().map(loadArc).filter(Boolean);
export const activeArcs = () => arcs().filter((a) => a.status === "active");

/** Episode folders are content/episodes/<arc>/<NN>-<slug>; NN is the episode number. */
export const EPISODE_DIR_RE = /^(\d{2,3})-([a-z0-9-]+)$/;

export function episodesOf(arcId) {
  const dir = path.join(P.episodes, arcId);
  return listDirs(dir)
    .map((name) => {
      const m = EPISODE_DIR_RE.exec(name);
      if (!m) return null;
      return { arc: arcId, number: Number(m[1]), slug: m[2], name, dir: path.join(dir, name) };
    })
    .filter(Boolean)
    .sort((a, b) => a.number - b.number);
}

export const episodeDirName = (n, slug) => `${String(n).padStart(2, "0")}-${slug}`;
export const compositionId = (arcId, n) =>
  `E${String(n).padStart(2, "0")}-${arcId}`.replace(/[^A-Za-z0-9-]/g, "-");

export const loadEpisode = (ep) => readJsonOrNull(path.join(ep.dir, "episode.json"));

// ---- canon: schedule, claims, votes, ledger (all per arc / per unit, so two models
// working on different lanes never touch the same file and never conflict in git)
export const DEFAULT_SCHEDULE = { videos_per_day: 3, arc_days: 7, slots: [], cohorts: [] };
export const loadSchedule = () => readJsonOrNull(P.schedule) ?? DEFAULT_SCHEDULE;

export const unitKey = (arcId, n) => `${arcId}__${String(n).padStart(2, "0")}`;
export const claimFile = (arcId, n) => path.join(P.claims, `${unitKey(arcId, n)}.json`);
export const voteFile = (arcId, n) => path.join(P.votes, `${unitKey(arcId, n)}.json`);
export const loadClaim = (arcId, n) => readJsonOrNull(claimFile(arcId, n));
export const loadVote = (arcId, n) => readJsonOrNull(voteFile(arcId, n));
export const allClaims = () =>
  fs.existsSync(P.claims) ? fs.readdirSync(P.claims).filter((f) => f.endsWith(".json")).map((f) => readJsonOrNull(path.join(P.claims, f))).filter(Boolean) : [];

export const ledgerFile = (arcId) => path.join(P.ledgerDir, `${arcId}.jsonl`);
export const ledgerOf = (arcId) => readJsonl(ledgerFile(arcId));
export const ledger = () => arcIds().flatMap(ledgerOf).sort((a, b) => String(a.ts).localeCompare(String(b.ts)));

export function claimIsLive(c, now = new Date()) {
  return Boolean(c && new Date(c.expires) > now);
}

export const exists = (p) => fs.existsSync(p);
