// Production state machine shared by every command. The state of the whole studio is
// DERIVED from files (schedule, progress, votes, claims, episode folders), never stored
// in a second place that could drift. Two models reading the same git commit always
// compute the same board.
import fs from "node:fs";
import path from "node:path";
import { P } from "./paths.mjs";
import { readJsonOrNull, appendJsonl, writeJson } from "./json.mjs";
import {
  loadArc, loadBible, loadPlan, loadProgress, loadSchedule, loadClaim, loadVote, claimIsLive, episodesOf, loadEpisode,
  ledgerFile, claimFile, allClaims,
} from "./content.mjs";

export const TZ_OFFSET_H = 7; // WIB; the studio publishes on Western Indonesia Time
export const CLAIM_TTL_MIN = 180;
export const loadFormat = (id) => readJsonOrNull(path.join(P.library, "formats", `${id}.json`));

/** Ordered production stages of ONE episode. A stage is done when its marker file exists. */
export const STAGES = [
  { id: "script", file: "episode.json", title: "write episode.json (hook, lines, ending, canon_updates)", command: "node studio.mjs explain script", edit: ["episode.json"] },
  { id: "voice", file: "voice/words.json", title: "generate the voices (ElevenLabs) and word timings", command: "node studio.mjs voice", edit: [] },
  { id: "shots", file: "qa/shots.ok", title: "write storyboard.json (shots) and pass the previz QA once", command: "node studio.mjs shots", edit: ["storyboard.json"] },
  { id: "compile", file: "build/timeline.json", title: "compile the timeline (shots x voice timing)", command: "node studio.mjs compile", edit: [] },
  { id: "mix", file: "audio/master.m4a", title: "mix and master the audio (-14 LUFS)", command: "node studio.mjs mix", edit: [] },
  { id: "render", file: "qa/render.ok", title: "cloud render, download and check the MP4", command: "node studio.mjs render", edit: [] },
  { id: "close", file: "qa/closed.ok", title: "close the episode (canon, progress, ledger, release the claim)", command: "node studio.mjs close", edit: [] },
];

// ---------------------------------------------------------------- time
export const wibDate = (d = new Date()) => new Date(d.getTime() + TZ_OFFSET_H * 3600e3).toISOString().slice(0, 10);
const dayDiff = (a, b) => Math.round((Date.parse(`${a}T00:00:00Z`) - Date.parse(`${b}T00:00:00Z`)) / 86400e3);

/** The instant day `day` of a cohort is published in `slotId` (WIB). */
export function dueAt(cohort, slotId, day, sched = loadSchedule()) {
  const slot = sched.slots.find((s) => s.id === slotId);
  const hhmm = slot?.time ?? "12:00";
  return new Date(Date.parse(`${cohort.start}T${hhmm}:00+0${TZ_OFFSET_H}:00`) + (day - 1) * 86400e3);
}

export const fmtDue = (d) => new Date(d.getTime() + TZ_OFFSET_H * 3600e3).toISOString().slice(5, 16).replace("T", " ") + " WIB";

// ---------------------------------------------------------------- lanes
export function laneOf(arcId, sched = loadSchedule()) {
  for (const c of sched.cohorts) for (const [slot, id] of Object.entries(c.lanes)) if (id === arcId) return { cohort: c, slot };
  return null;
}

/** Where a cohort is on the calendar: day 0 = not started, 1..N = running, N+1 = over. */
export function cohortDay(cohort, now = new Date(), sched = loadSchedule()) {
  const d = dayDiff(wibDate(now), cohort.start) + 1;
  return Math.max(0, Math.min(d, sched.arc_days + 1));
}

// ---------------------------------------------------------------- one unit = one episode of one arc
export function stageOf(epDir) {
  for (const s of STAGES) if (!fs.existsSync(path.join(epDir, s.file))) return s;
  return null;
}

export function unitOf(arcId, n, now = new Date()) {
  const arc = loadArc(arcId);
  const sched = loadSchedule();
  const lane = laneOf(arcId, sched);
  const fmt = arc ? loadFormat(arc.format) : null;
  const days = fmt?.days ?? sched.arc_days;
  const prog = arc ? loadProgress(arc.lead) : null;
  const last = prog?.last_episode ?? 0;
  const ep = episodesOf(arcId).find((e) => e.number === n) ?? null;
  const claim = loadClaim(arcId, n);
  const u = { arc: arcId, n, days, lane, ep, claim, due: lane ? dueAt(lane.cohort, lane.slot, n, sched) : null, state: "", stage: null, stale: false };
  if (!arc) return { ...u, state: "no_arc" };
  if (n > days) return { ...u, state: "arc_done" };
  if (n <= last) return { ...u, state: "closed" };
  if (arc.status !== "active") return { ...u, state: "not_active" };
  if (n > 1 && !loadVote(arcId, n - 1)) return { ...u, state: "needs_votes" };
  if (claim && claimIsLive(claim, now)) u.state = "claimed";
  else {
    u.state = "ready";
    u.stale = Boolean(claim); // an expired claim: the previous holder vanished, anyone may take over
  }
  u.stage = ep ? stageOf(ep.dir) : STAGES[0];
  return u;
}

/** The next unit of every lane of every cohort, in calendar order. */
export function frontier(now = new Date()) {
  const sched = loadSchedule();
  const out = [];
  for (const cohort of sched.cohorts) {
    for (const slot of sched.slots) {
      const arcId = cohort.lanes[slot.id];
      if (!arcId) continue;
      const arc = loadArc(arcId);
      const last = arc ? loadProgress(arc.lead)?.last_episode ?? 0 : 0;
      out.push({ cohort, slot: slot.id, ...unitOf(arcId, last + 1, now) });
    }
  }
  return out.sort((a, b) => (a.due?.getTime() ?? Infinity) - (b.due?.getTime() ?? Infinity));
}

/** Choose what a model should claim: earliest due, ready, optionally filtered by lane or arc. */
export function pickUnit({ lane, arc } = {}, now = new Date()) {
  return frontier(now).find((u) => u.state === "ready" && (!lane || u.slot === lane) && (!arc || u.arc === arc)) ?? null;
}

/** Live claims held by a model. */
export const claimsOf = (holder, now = new Date()) => allClaims().filter((c) => c.holder === holder && claimIsLive(c, now));

/** Resolve "which unit am I working on" from --arc/--episode or from the holder's claim. */
export function resolveUnit(args, holder) {
  if (typeof args.arc === "string" && args.episode) return { arc: args.arc, n: Number(args.episode) };
  const mine = holder ? claimsOf(holder) : [];
  if (mine.length === 1) return { arc: mine[0].arc, n: mine[0].episode };
  if (mine.length > 1) return { error: `you hold ${mine.length} claims: ${mine.map((c) => `${c.arc} ep ${c.episode}`).join(", ")}`, fix: "add --arc <id> --episode <N>" };
  return { error: "no unit given and no live claim for you", fix: "node studio.mjs claim --holder <your-model-name>   (or pass --arc <id> --episode <N>)" };
}

// ---------------------------------------------------------------- writes (every one logs to the arc ledger)
export function logEvent(arcId, event, fields = {}) {
  appendJsonl(ledgerFile(arcId), { ts: new Date().toISOString(), event, arc: arcId, ...fields });
}

export function writeClaim(arcId, n, holder, ttlMin = CLAIM_TTL_MIN, now = new Date()) {
  const lane = laneOf(arcId);
  const c = { arc: arcId, episode: n, lane: lane?.slot ?? "none", holder, since: now.toISOString(), expires: new Date(now.getTime() + ttlMin * 60e3).toISOString() };
  writeJson(claimFile(arcId, n), c);
  return c;
}

export const dropClaim = (arcId, n) => {
  const f = claimFile(arcId, n);
  if (fs.existsSync(f)) fs.unlinkSync(f);
};

export const bibleName = (arc) => loadBible(arc.lead)?.display_name ?? arc.lead;
export { loadPlan, loadEpisode };
