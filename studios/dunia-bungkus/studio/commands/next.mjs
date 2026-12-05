// `node studio.mjs next [--holder <name>]`: prints exactly ONE next step.
//  - you hold a claim  -> the next unfinished stage of THAT episode
//  - you hold nothing  -> the episode to claim (earliest due), or what blocks the day
// Stages live in studio/lib/ops.mjs; an episode stage is done when its marker file exists.
import path from "node:path";
import { rel } from "../lib/paths.mjs";
import { parseArgs, holderOf } from "../lib/args.mjs";
import { claimsOf, stageOf, pickUnit, frontier, unitOf, fmtDue } from "../lib/ops.mjs";
import { episodesOf } from "../lib/content.mjs";

export function nextStep(holder = null) {
  const mine = holder ? claimsOf(holder) : [];
  if (mine.length) {
    const c = mine[0];
    const ep = episodesOf(c.arc).find((e) => e.number === c.episode);
    const stage = ep ? stageOf(ep.dir) : null;
    if (!ep) return { title: `${c.arc} ep ${c.episode}: folder missing; re-run the claim`, command: `node studio.mjs claim --holder ${holder} --arc ${c.arc} --episode ${c.episode}`, edit: [] };
    if (!stage) return { title: `${c.arc} ep ${c.episode} is finished`, command: "node studio.mjs board", edit: [] };
    return {
      title: `${c.arc} ep ${c.episode}: ${stage.title}`,
      command: stage.command,
      edit: stage.edit.map((f) => rel(path.join(ep.dir, f))),
      stage: stage.id,
      unit: { arc: c.arc, n: c.episode },
      read: rel(path.join(ep.dir, "BRIEF.md")),
    };
  }
  const u = pickUnit();
  if (u) {
    return {
      title: `claim ${u.arc} episode ${u.n}/${u.days} (lane ${u.slot}, due ${u.due ? fmtDue(u.due) : "?"})`,
      command: `node studio.mjs claim --holder ${holder ?? "<your-model-name>"}`,
      edit: [],
    };
  }
  const waiting = frontier().filter((x) => x.state === "needs_votes");
  if (waiting.length) {
    const x = waiting[0];
    return { title: `${x.arc} ep ${x.n} waits for the votes of ep ${x.n - 1}`, command: `node studio.mjs vote --arc ${x.arc} --comments <comments-file>   (or --none for the default)`, edit: [] };
  }
  const claimed = frontier().filter((x) => x.state === "claimed");
  if (claimed.length) return { title: `all open episodes are held: ${claimed.map((x) => `${x.arc} ep ${x.n} by ${x.claim.holder}`).join("; ")}`, command: "node studio.mjs board", edit: [] };
  return { title: "nothing to produce: create the next cohort (3 new arcs) or wait for the calendar", command: "node studio.mjs board", edit: [] };
}

export function next(argv = []) {
  const args = parseArgs(argv);
  const holder = holderOf(args);
  const n = nextStep(holder);
  console.log(`NEXT STEP: ${n.title}`);
  console.log(`  run: ${n.command}`);
  if (n.read) console.log(`  read: ${n.read}`);
  if (n.edit.length) console.log(`  you may edit ONLY: ${n.edit.join(", ")}`);
  else console.log("  you may edit: nothing by hand in this step (the command writes the files)");
  if (n.stage) console.log(`  rules for this step: node studio.mjs explain ${n.stage}`);
  console.log("  after it succeeds: node studio.mjs next");
  if (!holder) console.log("  (tip: set STUDIO_HOLDER=<your-model-name> or pass --holder so `next` follows YOUR claim)");
  return true;
}

export { unitOf };
