// `node studio.mjs board`: THE real-time record. Derived from files on every call, so it is
// always true for the commit you have checked out: which character, which episode,
// who holds it, what is blocking it, when it is due. Run `node studio.mjs sync` first
// so you see what other models pushed.
import fs from "node:fs";
import { P } from "../lib/paths.mjs";
import { parseArgs } from "../lib/args.mjs";
import { loadArc, loadSchedule, loadProgress, ledger } from "../lib/content.mjs";
import { frontier, cohortDay, fmtDue, wibDate, bibleName } from "../lib/ops.mjs";

const STATE_TEXT = {
  ready: "READY to produce",
  claimed: "IN PRODUCTION",
  needs_votes: "WAITING FOR VOTES",
  closed: "closed",
  arc_done: "ARC FINISHED",
  not_active: "arc not active",
  no_arc: "arc folder missing",
};

const pad = (s, n) => String(s).padEnd(n);

export function boardText(now = new Date()) {
  const sched = loadSchedule();
  const rows = frontier(now);
  const L = [];
  L.push(`=== BOARD · ${new Date(now.getTime() + 7 * 3600e3).toISOString().slice(0, 16).replace("T", " ")} WIB · ${sched.videos_per_day} videos/day · ${sched.arc_days}-day arcs ===`);
  if (!sched.cohorts.length) {
    L.push("no cohort scheduled. Create 3 arcs (`node studio.mjs new-arc`) and add them to canon/schedule.json.");
    return L.join("\n");
  }
  for (const c of sched.cohorts) {
    const day = cohortDay(c, now, sched);
    const when = day === 0 ? `starts ${c.start}` : day > sched.arc_days ? "finished on the calendar" : `calendar day ${day}/${sched.arc_days}`;
    L.push("");
    L.push(`cohort ${c.id} · ${when}`);
    L.push(`  ${pad("slot", 13)}${pad("arc / lead", 36)}${pad("ep", 6)}${pad("state", 22)}${pad("held by", 16)}due`);
    for (const slot of sched.slots) {
      const u = rows.find((r) => r.cohort.id === c.id && r.slot === slot.id);
      if (!u) continue;
      const arc = loadArc(u.arc);
      const lead = arc ? bibleName(arc) : "?";
      const held = u.claim ? `${u.claim.holder}${u.stale ? " (expired)" : ""}` : "-";
      const stage = u.state === "claimed" || (u.state === "ready" && u.ep) ? ` [${u.stage?.id ?? "done"}]` : "";
      const epTxt = u.state === "arc_done" ? `${u.days}/${u.days}` : `${u.n}/${u.days}`;
      L.push(`  ${pad(`${slot.id} ${slot.time}`, 13)}${pad(`${u.arc} · ${lead}`, 36)}${pad(epTxt, 6)}${pad((STATE_TEXT[u.state] ?? u.state) + stage, 22)}${pad(held, 16)}${u.state === "arc_done" || !u.due ? "" : fmtDue(u.due)}`);
    }
  }
  const todo = rows.filter((u) => u.state === "ready");
  const votes = rows.filter((u) => u.state === "needs_votes");
  const late = rows.filter((u) => (u.state === "ready" || u.state === "claimed" || u.state === "needs_votes") && u.due && u.due < now);
  L.push("");
  if (votes.length) {
    L.push("WAITING FOR VOTES (count the comments of the PREVIOUS episode, then it unlocks):");
    for (const u of votes) L.push(`  node studio.mjs vote --arc ${u.arc} --comments <comments-file-of-ep-${u.n - 1}>   (no comments yet? add --none for the default)`);
  }
  if (todo.length) {
    L.push("READY NOW (a model takes the first free one with):");
    L.push("  node studio.mjs claim --holder <your-model-name>");
  }
  if (late.length) L.push(`LATE: ${late.map((u) => `${u.arc} ep ${u.n}`).join(", ")}`);
  if (!todo.length && !votes.length && !rows.some((u) => u.state === "claimed")) L.push("Nothing to do now: everything for today is produced or finished.");
  const recent = ledger().slice(-6);
  if (recent.length) {
    L.push("");
    L.push("recent activity:");
    for (const e of recent) L.push(`  ${e.ts.slice(5, 16).replace("T", " ")}Z ${e.event} ${e.arc}${e.episode ? ` ep ${e.episode}` : ""}${e.holder ? ` by ${e.holder}` : ""}${e.summary ? ` — ${e.summary}` : ""}`);
  }
  return L.join("\n");
}

export function board(opts = {}) {
  const args = Array.isArray(opts) ? parseArgs(opts, ["write", "quiet"]) : opts;
  const text = boardText();
  if (!args.quiet) console.log(text);
  if (args.write) {
    fs.mkdirSync(P.canon, { recursive: true });
    fs.writeFileSync(P.board, "# BOARD (generated, not committed: run `node studio.mjs board` for the live one)\n\n```\n" + text + "\n```\n", "utf8");
  }
  return true;
}

/** Characters of finished arcs, for cameos and for the weekly count. */
export function weeklyCount() {
  const sched = loadSchedule();
  return sched.cohorts.map((c) => ({
    cohort: c.id,
    arcs: Object.values(c.lanes).map((id) => ({ id, last: loadProgress(loadArc(id)?.lead)?.last_episode ?? 0 })),
    today: wibDate(),
  }));
}
