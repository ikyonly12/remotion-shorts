// Registry of every gate. `node studio.mjs gates` runs them all in this order;
// `node studio.mjs gate <name>` runs one. Add new gates here and nowhere else.
import * as schema from "./schema.mjs";
import * as isolation from "./isolation.mjs";
import * as noHardcode from "./no-hardcode.mjs";
import * as storyFormat from "./story-format.mjs";
import * as schedule from "./schedule.mjs";
import * as plan from "./plan.mjs";
import * as arcVariety from "./arc-variety.mjs";
import * as libraryRef from "./library-ref.mjs";
import * as agentFiles from "./agent-files.mjs";
import * as narratorGate from "./narrator.mjs";
import * as previzQa from "./previz-qa.mjs";
import * as tempoGate from "./tempo.mjs";

export const GATES = {
  schema: { run: schema.run, about: "every JSON in content/ and canon/ matches its schema; ids equal folder names" },
  isolation: { run: isolation.run, about: "no import or write leaves studios/dunia-bungkus/; no local render command" },
  "story-format": { run: storyFormat.run, about: "arcs follow their format: 7 days, A/B viewer choice each day, the vote decides, day 7 finale" },
  schedule: { run: schedule.run, about: "3 lanes per day, 7-day arcs, cohorts without overlap, claims and votes agree with progress" },
  plan: { run: plan.run, about: "every arc has a complete 7-day spine with both branches; episodes keep to it; no TODO in live arcs" },
  "arc-variety": { run: arcVariety.run, about: "the 3 videos of a day differ: lead, container, voice, plan shape; containers rotate between cohorts" },
  "library-ref": { run: libraryRef.run, about: "worlds use only containers, props and set kinds that exist in library/ and are drawn by the painter" },
  "agent-files": { run: agentFiles.run, about: "AGENTS.md / CLAUDE.md / GEMINI.md / .cursorrules match the generator (source: studio/explain/workflow.md)" },
  narrator: { run: narratorGate.run, about: "narrator follows the lead's gender and the story genre; one per arc, none shared in a cohort; delivery table complete" },
  tempo: { run: tempoGate.run, about: "one tempo per story: narrator, camera, characters, cuts, transitions and music all follow the genre x emotion pace; nothing pulls against it" },
  "previz-qa": { run: previzQa.run, about: "painter QA codes (focus, exposure, text-on-paper...) exist, are documented and have a regression fixture; fps is 24 everywhere" },
  "no-hardcode": { run: noHardcode.run, about: "engine/, library/, studio/ contain no story names, ids, colours or episode paths" },
};

/** Run gates by name (all when names is empty). Returns true when all pass. */
export async function runGates(names = []) {
  const list = names.length ? names : Object.keys(GATES);
  let ok = true;
  for (const n of list) {
    const g = GATES[n];
    if (!g) {
      console.log(`✗ [UNKNOWN_GATE] "${n}"`);
      console.log(`  FIX: use one of: ${Object.keys(GATES).join(", ")}`);
      ok = false;
      continue;
    }
    const report = await g.run();
    ok = report.print() && ok;
  }
  console.log(ok ? "\nALL GATES PASS" : "\nGATES FAILED: fix every ✗ line above, then run the same command again.");
  return ok;
}
