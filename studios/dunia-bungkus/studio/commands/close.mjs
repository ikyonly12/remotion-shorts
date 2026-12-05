// `close`: the ONLY command that finishes an episode. It checks every stage is done, applies
// the episode's `canon_updates` to the character's progress.json (mood, milestones, facts,
// promises), writes the ledger line, releases the claim and, on the finale, completes the arc.
//   node studio.mjs close [--arc <id> --episode <N>]
import fs from "node:fs";
import path from "node:path";
import { P, rel } from "../lib/paths.mjs";
import { writeJson } from "../lib/json.mjs";
import { parseArgs, holderOf } from "../lib/args.mjs";
import { die } from "../lib/report.mjs";
import { loadArc, loadProgress, loadEpisode, episodesOf, loadClaim } from "../lib/content.mjs";
import { STAGES, resolveUnit, logEvent, dropClaim, loadFormat } from "../lib/ops.mjs";
import { board } from "./board.mjs";

export function close(argv) {
  const args = parseArgs(argv);
  const holder = holderOf(args);
  const r = resolveUnit(args, holder);
  if (r.error) die("CLOSE_NONE", r.error, r.fix);
  const arc = loadArc(r.arc);
  const fmt = loadFormat(arc.format);
  const prog = loadProgress(arc.lead);
  const ep = episodesOf(r.arc).find((e) => e.number === r.n);
  if (!ep) die("CLOSE_NO_EPISODE", `${r.arc} ep ${r.n} has no folder`, "claim it first");
  if (r.n !== (prog.last_episode ?? 0) + 1) die("CLOSE_ORDER", `last closed is ${prog.last_episode}, this is ${r.n}`, "episodes close strictly in order");
  const c = loadClaim(r.arc, r.n);
  if (c && holder && c.holder !== holder) die("CLOSE_NOT_YOURS", `held by ${c.holder}`, "only the holder closes");

  for (const s of STAGES.filter((x) => x.id !== "close")) {
    if (!fs.existsSync(path.join(ep.dir, s.file))) die("CLOSE_STAGE_MISSING", `stage "${s.id}" is not done (${s.file} missing)`, `${s.command}   (see \`node studio.mjs next\`)`);
  }
  const json = loadEpisode(ep);
  const cu = json?.canon_updates;
  if (!cu) die("CLOSE_NO_CANON", "episode.json has no canon_updates", "add canon_updates {summary, mood, situation, ...}: `node studio.mjs explain episode`");

  // ---- milestones
  for (const id of cu.milestones_reached ?? []) {
    const m = prog.milestones.find((x) => x.id === id);
    if (!m) die("CLOSE_MILESTONE", `milestone "${id}" does not exist in progress.json`, `use one of: ${prog.milestones.map((x) => x.id).join(", ")}`);
    if (m.status === "done") die("CLOSE_MILESTONE", `milestone "${id}" was already reached in ep ${m.episode}`, "remove it from canon_updates.milestones_reached");
    m.status = "done";
    m.episode = r.n;
  }
  // ---- promises
  for (const id of cu.promises_kept ?? []) {
    const p = prog.promises.find((x) => x.id === id && x.status === "open");
    if (!p) die("CLOSE_PROMISE", `promise "${id}" is not open`, `open ones: ${prog.promises.filter((x) => x.status === "open").map((x) => x.id).join(", ") || "none"}`);
    p.status = "kept";
    p.kept_in_episode = r.n;
  }
  let nextId = prog.promises.reduce((m, p) => Math.max(m, Number(p.id.slice(1))), 0);
  for (const p of cu.promises_made ?? []) {
    if (p.due_by_episode <= r.n) die("CLOSE_PROMISE", `new promise "${p.text}" is due by ep ${p.due_by_episode}, not after today`, `due_by_episode must be > ${r.n}`);
    if (p.due_by_episode > fmt.days) die("CLOSE_PROMISE", `promise due by ep ${p.due_by_episode} but the arc ends at ${fmt.days}`, `due_by_episode <= ${fmt.days}`);
    prog.promises.push({ id: `p${++nextId}`, text: p.text, made_in_episode: r.n, due_by_episode: p.due_by_episode, status: "open", kept_in_episode: null });
  }
  const overdue = prog.promises.filter((p) => p.status === "open" && p.due_by_episode <= r.n);
  if (overdue.length) die("CLOSE_PROMISE_OVERDUE", `promises due by now and not kept: ${overdue.map((p) => `${p.id} "${p.text}"`).join("; ")}`, "show them in this episode and list the ids in canon_updates.promises_kept");
  // ---- facts
  for (const f of cu.facts ?? []) {
    const old = prog.facts.find((x) => x.subject === f.subject && x.attribute === f.attribute);
    if (old) {
      old.value = f.value;
      old.since_episode = r.n;
    } else prog.facts.push({ subject: f.subject, attribute: f.attribute, value: f.value, since_episode: r.n });
  }
  prog.state = { mood: cu.mood, situation: cu.situation };
  prog.last_episode = r.n;

  const finale = r.n === fmt.days;
  if (finale) {
    const pending = prog.milestones.filter((m) => m.status !== "done");
    if (pending.length) die("CLOSE_FINALE_MILESTONES", `finale but milestones are pending: ${pending.map((m) => m.id).join(", ")}`, "the goal is reached only when every milestone is done: add them to canon_updates.milestones_reached");
    const open = prog.promises.filter((p) => p.status === "open");
    if (open.length) die("CLOSE_FINALE_PROMISES", `finale with open promises: ${open.map((p) => p.id).join(", ")}`, "keep them in the finale (promises_kept)");
  }

  writeJson(path.join(P.characters, arc.lead, "progress.json"), prog);
  fs.writeFileSync(path.join(ep.dir, "qa", "closed.ok"), JSON.stringify({ closed_at: new Date().toISOString(), by: holder ?? c?.holder ?? "unknown" }) + "\n", "utf8");
  logEvent(r.arc, "closed", { episode: r.n, holder: holder ?? c?.holder, summary: cu.summary });
  if (finale) {
    arc.status = "completed";
    writeJson(path.join(P.arcs, r.arc, "arc.json"), arc);
    logEvent(r.arc, "arc_completed", { episode: r.n, summary: `${arc.title} finished: ${arc.goal}` });
  }
  dropClaim(r.arc, r.n);
  console.log(`✓ closed ${r.arc} ep ${r.n}/${fmt.days}${finale ? " — ARC COMPLETED" : ""}: ${cu.summary}`);
  if (!finale) {
    console.log(`  publish it, wait for the comments, then: node studio.mjs publish --arc ${r.arc} --url <video-url>  and  node studio.mjs vote --arc ${r.arc} --comments <file>`);
  } else {
    console.log("  the lane is free: create the next cohort's arc (`node studio.mjs new-arc`) — see `node studio.mjs board`");
  }
  console.log(`  progress: ${rel(path.join(P.characters, arc.lead, "progress.json"))}`);
  board({ write: true, quiet: true });
  return true;
}
