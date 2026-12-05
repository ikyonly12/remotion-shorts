// GATE schedule: the production calendar is consistent.
//  - videos_per_day lanes (slots); every cohort fills EVERY lane with a different arc
//  - arc length equals schedule.arc_days; cohorts do not overlap on the calendar
//  - a character/world/arc appears in one cohort only
//  - claims and votes on disk point at real units and agree with progress.json
import fs from "node:fs";
import path from "node:path";
import { P, rel } from "../lib/paths.mjs";
import { Report } from "../lib/report.mjs";
import { readJsonOrNull } from "../lib/json.mjs";
import { loadSchedule, loadArc, loadProgress, arcs, loadEpisode, episodesOf, allClaims, claimIsLive } from "../lib/content.mjs";
import { loadFormat, wibDate } from "../lib/ops.mjs";
import { checkFile } from "./schema.mjs";

export function run() {
  const r = new Report("schedule");
  if (!fs.existsSync(P.schedule)) {
    r.fail("SCHEDULE_MISSING", "canon/schedule.json", "no production calendar", "create it: `node studio.mjs explain schedule`");
    return r;
  }
  checkFile(r, P.schedule, "schedule");
  const s = loadSchedule();
  if (s.slots.length !== s.videos_per_day) r.fail("SLOTS_COUNT", "canon/schedule.json", `${s.slots.length} slots but videos_per_day is ${s.videos_per_day}`, "one slot per daily video");
  const slotIds = s.slots.map((x) => x.id);
  if (new Set(slotIds).size !== slotIds.length) r.fail("SLOT_DUP", "canon/schedule.json", "duplicate slot id", "slot ids must be unique");
  const seenArc = new Map();
  const seenLead = new Map();
  let prevEnd = null;
  for (const c of s.cohorts) {
    const where = `canon/schedule.json cohort ${c.id}`;
    for (const sl of slotIds) if (!c.lanes[sl]) (c.start > wibDate() ? r.warn : r.fail).call(r, "LANE_EMPTY", where, `slot "${sl}" has no arc${c.start > wibDate() ? " (cohort not started yet: fill it before " + c.start + ")" : ""}`, `every cohort fills all ${s.videos_per_day} lanes: add "${sl}": "<arc-id>"`);
    for (const [sl, id] of Object.entries(c.lanes)) {
      if (!slotIds.includes(sl)) r.fail("LANE_UNKNOWN", where, `lane "${sl}" is not a slot`, `use: ${slotIds.join(", ")}`);
      const arc = loadArc(id);
      if (!arc) {
        r.fail("LANE_ARC_MISSING", where, `arc "${id}" has no content/arcs/${id}/arc.json`, "create it with `node studio.mjs new-arc`");
        continue;
      }
      if (seenArc.has(id)) r.fail("ARC_TWICE", where, `arc "${id}" is also in cohort ${seenArc.get(id)}`, "one arc = one character = one run");
      seenArc.set(id, c.id);
      if (seenLead.has(arc.lead)) r.fail("LEAD_TWICE", where, `lead "${arc.lead}" already leads another arc`, "every cohort brings NEW characters");
      seenLead.set(arc.lead, id);
      const f = loadFormat(arc.format);
      if (f && f.days !== s.arc_days) r.fail("ARC_DAYS", where, `format ${f.id} is ${f.days} days, schedule says ${s.arc_days}`, "keep both equal");
    }
    if (prevEnd && Date.parse(c.start) < prevEnd) r.fail("COHORT_OVERLAP", where, `starts ${c.start} before the previous cohort ends`, `start on or after ${new Date(prevEnd).toISOString().slice(0, 10)}`);
    prevEnd = Date.parse(c.start) + s.arc_days * 86400e3;
  }
  for (const a of arcs()) if (!seenArc.has(a.id)) r.warn("ARC_UNSCHEDULED", `content/arcs/${a.id}`, "arc is in no cohort", "add it to a cohort lane in canon/schedule.json, or delete the draft");

  for (const c of allClaims()) {
    const where = `canon/claims/${c.arc}__${String(c.episode).padStart(2, "0")}.json`;
    const arc = loadArc(c.arc);
    if (!arc) {
      r.fail("CLAIM_ORPHAN", where, `arc "${c.arc}" does not exist`, "delete the claim file");
      continue;
    }
    const last = loadProgress(arc.lead)?.last_episode ?? 0;
    if (c.episode <= last) r.warn("CLAIM_STALE", where, `episode ${c.episode} is already closed`, "delete the claim file");
    else if (!claimIsLive(c)) r.warn("CLAIM_EXPIRED", where, `expired ${c.expires} (${c.holder})`, "anyone may take over with `node studio.mjs claim`");
  }
  const votesDir = P.votes;
  if (fs.existsSync(votesDir)) {
    for (const f of fs.readdirSync(votesDir).filter((x) => x.endsWith(".json"))) {
      const v = readJsonOrNull(path.join(votesDir, f));
      const where = rel(path.join(votesDir, f));
      if (!v) continue;
      checkFile(r, path.join(votesDir, f), "vote");
      const arc = loadArc(v.arc);
      const prog = arc && loadProgress(arc.lead);
      if (!arc) {
        r.fail("VOTE_ORPHAN", where, `arc "${v.arc}" does not exist`, "delete the file");
        continue;
      }
      if (v.episode > (prog?.last_episode ?? 0)) r.fail("VOTE_EARLY", where, `vote for episode ${v.episode} but it is not closed`, "close the episode first");
      const d = prog?.decisions?.find((x) => x.episode === v.episode);
      if (!d || d.chosen !== v.chosen) r.fail("VOTE_PROGRESS_DRIFT", where, `progress.json decisions disagree with this vote`, "re-run `node studio.mjs vote --force` for this episode");
      const ep = episodesOf(v.arc).find((e) => e.number === v.episode);
      const dec = ep && loadEpisode(ep)?.ending?.decision;
      if (dec && v.source === "default" && (v.votes.A !== v.votes.B)) r.fail("VOTE_SOURCE", where, "source is default but A and B differ", "source is 'comments' when one option has more votes");
    }
  }
  return r;
}
