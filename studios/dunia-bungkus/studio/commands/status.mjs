// `node studio.mjs status`: the board + the story canon of every running arc + the next step.
// Every model runs this first (after `node studio.mjs sync`). It reads only; it never writes.
import { arcs, episodesOf, ledgerOf, loadProgress, loadBible, loadPlan } from "../lib/content.mjs";
import { frontier } from "../lib/ops.mjs";
import { boardText } from "./board.mjs";
import { nextStep } from "./next.mjs";
import { parseArgs, holderOf } from "../lib/args.mjs";

export function status(argv = []) {
  const args = parseArgs(argv);
  console.log(boardText());
  const running = frontier().filter((u) => u.state !== "arc_done" && u.state !== "no_arc");
  const seen = new Set();
  for (const u of running) {
    if (seen.has(u.arc)) continue;
    seen.add(u.arc);
    const arc = arcs().find((a) => a.id === u.arc);
    if (!arc) continue;
    const prog = loadProgress(arc.lead);
    const bible = loadBible(arc.lead);
    const plan = loadPlan(arc.id);
    console.log(`\n--- ${arc.id} ("${arc.title}") · lead ${bible?.display_name ?? arc.lead} · world ${arc.world} ---`);
    console.log(`goal: ${arc.goal}`);
    console.log(`episodes on disk: ${episodesOf(arc.id).length}; last closed: ${prog?.last_episode ?? 0}/${arc.episodes_planned}`);
    if (prog) {
      const done = prog.milestones.filter((m) => m.status === "done").length;
      console.log(`milestones: ${done}/${prog.milestones.length}`);
      for (const m of prog.milestones) console.log(`  [${m.status === "done" ? "x" : " "}] ${m.id} ${m.description}${m.episode ? ` (ep ${m.episode})` : ""}`);
      console.log(`mood now: ${prog.state.mood}; situation: ${prog.state.situation}`);
      for (const d of prog.decisions ?? []) console.log(`  viewers chose ep ${d.episode}: ${d.chosen} "${d.label}" (${d.votes.A}/${d.votes.B}${d.source === "default" ? ", default" : ""})`);
      if (prog.facts.length) {
        console.log("locked facts (never contradict):");
        for (const f of prog.facts) console.log(`  - ${f.subject}.${f.attribute} = ${f.value} (since ep ${f.since_episode})`);
      }
      const open = prog.promises.filter((p) => p.status === "open");
      if (open.length) {
        console.log("open promises (must be kept by the due episode):");
        for (const p of open) console.log(`  - ${p.id} "${p.text}" due by ep ${p.due_by_episode}`);
      }
    }
    for (const e of ledgerOf(arc.id).filter((x) => x.event === "closed").slice(-4)) console.log(`  story: ep ${e.episode}: ${e.summary}`);
    if (plan) console.log(`  plan: ${plan.spine.length} days planned`);
  }
  const n = nextStep(holderOf(args));
  console.log(`\nNEXT: ${n.title}`);
  console.log(`  run: ${n.command}`);
  return true;
}
