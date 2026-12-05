#!/usr/bin/env node
// Dunia Bungkus studio CLI: the ONE entry point for every model and every human.
// Start with `node studio.mjs status`, then follow `node studio.mjs next`.
import { status } from "./studio/commands/status.mjs";
import { next } from "./studio/commands/next.mjs";
import { doctor } from "./studio/commands/doctor.mjs";
import { explain } from "./studio/commands/explain.mjs";
import { previz } from "./studio/commands/previz.mjs";
import { tally } from "./studio/commands/tally.mjs";
import { board } from "./studio/commands/board.mjs";
import { claim, release, brief } from "./studio/commands/claim.mjs";
import { vote } from "./studio/commands/vote.mjs";
import { publish } from "./studio/commands/publish.mjs";
import { close } from "./studio/commands/close.mjs";
import { sync } from "./studio/commands/sync.mjs";
import { selftest } from "./studio/commands/selftest.mjs";
import { voice } from "./studio/commands/voice.mjs";
import { shots } from "./studio/commands/shots.mjs";
import { compile } from "./studio/commands/compile.mjs";
import { mix } from "./studio/commands/mix.mjs";
import { render } from "./studio/commands/render.mjs";
import { newArc, activateArc } from "./studio/commands/newarc.mjs";
import { learn } from "./studio/commands/learn.mjs";
import { narrator } from "./studio/commands/narrator.mjs";
import { publishKit } from "./studio/commands/publishkit.mjs";
import { agentFiles } from "./studio/commands/gen-agent-files.mjs";
import { GATES, runGates } from "./studio/gates/index.mjs";

const COMMANDS = {
  sync: { about: "see/pull what other models pushed; `sync push --yes` hands your work over", run: (args) => sync(args) },
  board: { about: "THE live record: 3 lanes, which character, which episode, who holds it, what blocks it", run: (args) => board(args) },
  status: { about: "board + story canon of each running arc + next step (run this first)", run: (args) => status(args) },
  next: { about: "print exactly one next production step: next [--holder <name>]", run: (args) => next(args) },
  claim: { about: "take the next ready episode (or --lane/--arc), get its BRIEF: claim --holder <name>", run: (args) => claim(args) },
  release: { about: "give back a claim you cannot finish", run: (args) => release(args) },
  brief: { about: "regenerate BRIEF.md of your episode", run: (args) => brief(args) },
  vote: { about: "record the viewers' A/B result and unlock the next episode: vote --arc <id> --comments <file>|--none", run: (args) => vote(args) },
  publish: { about: "note that a closed episode is live: publish --arc <id> --url <url>", run: (args) => publish(args) },
  close: { about: "finish your episode: applies canon_updates, ledger, releases the claim", run: (args) => close(args) },
  voice: { about: "stage voice: ElevenLabs per beat + word timings: voice [--dry] [--force]", run: (args) => voice(args) },
  shots: { about: "stage shots: resolve storyboard.json, previz QA ONCE: shots [--check] [--rerun]", run: (args) => shots(args) },
  compile: { about: "stage compile: storyboard x word timings -> build/timeline.json", run: (args) => compile(args) },
  mix: { about: "stage mix: voice + music-box + foley, mastered to -14 LUFS -> audio/master.m4a", run: (args) => mix(args) },
  render: { about: "stage render (cloud only): render | render --fetch [run] | render --status", run: (args) => render(args) },
  "new-arc": { about: "scaffold a draft 7-day arc: new-arc --id <slug> --lead <char> [--title ..] [--supporting a,b]", run: (args) => newArc(args) },
  "activate-arc": { about: "gate + activate a draft arc and put it in a lane: --id <slug> --cohort <id> --lane <slot>", run: (args) => activateArc(args) },
  learn: { about: "record a lesson in experience/lessons.json: learn --code <CODE> --what .. --fix .. [--gate <name>]", run: (args) => learn(args) },
  "agent-files": { about: "regenerate AGENTS.md / CLAUDE.md / GEMINI.md / .cursorrules from studio/explain/workflow.md", run: (args) => agentFiles(args) },
  narrator: { about: "narrator follows the lead's gender and the story genre: narrator [show|assign|verify]", run: (args) => narrator(args) },
  "publish-kit": { about: "write publish.md: title, caption, pinned A/B comment, hashtags", run: (args) => publishKit(args) },
  doctor: { about: "check this machine has what the studio needs", run: () => doctor().print() },
  gates: { about: "run every gate", run: () => runGates([]) },
  gate: { about: "run named gates: gate <name> [name...]", run: (args) => runGates(args) },
  explain: { about: "rules for one topic or schema: explain <topic>", run: (args) => explain(args[0]) },
  previz: { about: "storyboard keyframes + QA from a storyboard JSON: previz <file> [out]", run: (args) => previz(args) },
  tally: { about: "count the viewers' A/B choice: tally <comments file> --default <A|B> [--episode N]", run: (args) => tally(args) },
  selftest: { about: "drive the whole production machine through a 7-day arc in a temp copy (touches no real data)", run: () => selftest() },
  help: { about: "this list", run: () => help() },
};

function help() {
  console.log("usage: node studio.mjs <command> [args]\n");
  for (const [k, v] of Object.entries(COMMANDS)) console.log(`  ${k.padEnd(13)} ${v.about}`);
  console.log(`\ngates: ${Object.keys(GATES).join(", ")}`);
  console.log("rendering is cloud-only; this CLI never renders on your machine.");
  return true;
}

const [cmd = "help", ...args] = process.argv.slice(2);
const c = COMMANDS[cmd];
if (!c) {
  console.log(`✗ [UNKNOWN_COMMAND] "${cmd}"`);
  console.log(`  FIX: run \`node studio.mjs help\``);
  process.exit(1);
}
const ok = await c.run(args);
process.exit(ok === false ? 1 : 0);
