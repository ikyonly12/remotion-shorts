// `node studio.mjs new-arc --id <slug> --lead <character-id> [--title "..."] [--world <id>] [--supporting a,b,c]`
// `node studio.mjs activate-arc --id <slug> --cohort <id> --lane pagi|siang|malam [--start YYYY-MM-DD]`
// new-arc scaffolds a DRAFT arc from studio/templates/*.json (everything you must write is a TODO);
// activate-arc runs the story gates on it, flips it to active and places it in a cohort lane.
import fs from "node:fs";
import path from "node:path";
import { P, rel } from "../lib/paths.mjs";
import { parseArgs } from "../lib/args.mjs";
import { die } from "../lib/report.mjs";
import { readJson, readJsonOrNull, writeJson } from "../lib/json.mjs";
import { loadArc, loadSchedule } from "../lib/content.mjs";
import { GATES } from "../gates/index.mjs";
import { GENRES, pickNarrator, narratorOf, leadGender } from "../lib/narrators.mjs";

const tpl = (name) => readJsonOrNull(path.join(P.templates, `${name}.json`));
const fill = (obj, map) => JSON.parse(JSON.stringify(obj).replace(/<([a-z-]+)>/g, (m, k) => (map[k] ?? m)));
const ID = /^[a-z][a-z0-9-]{2,40}$/;

export function newArc(argv) {
  const a = parseArgs(argv);
  const id = a.id;
  const lead = a.lead;
  if (typeof id !== "string" || !ID.test(id)) die("NEWARC_ID", `--id "${id ?? ""}" is missing or not a slug`, "lowercase letters, digits and hyphens, 3-41 chars");
  if (typeof lead !== "string" || !ID.test(lead)) die("NEWARC_LEAD", `--lead "${lead ?? ""}" is missing or not a slug`, "the lead character id (a slug)");
  if (fs.existsSync(path.join(P.arcs, id))) die("NEWARC_EXISTS", `arc "${id}" already exists`, "choose another id");
  const world = typeof a.world === "string" ? a.world : `dunia-${id}`.slice(0, 40);
  const supporting = typeof a.supporting === "string" ? a.supporting.split(",").map((s) => s.trim()).filter(Boolean) : ["TODO-penolong"];
  const map = { "arc-id": id, "lead-id": lead, "world-id": world, "character-id": lead };
  const made = [];
  const put = (file, data) => { writeJson(file, data); made.push(rel(file)); };

  const arc = fill(tpl("arc"), map);
  arc.supporting = supporting.map((s) => (ID.test(s) ? s : "penolong-baru"));
  if (typeof a.title === "string") arc.title = a.title;
  put(path.join(P.arcs, id, "arc.json"), arc);
  put(path.join(P.arcs, id, "plan.json"), fill(tpl("plan"), map));
  for (const [cid, isLead] of [[lead, true], ...arc.supporting.map((s) => [s, false])]) {
    const dir = path.join(P.characters, cid);
    if (fs.existsSync(path.join(dir, "bible.json"))) continue;
    const m = { ...map, "character-id": cid };
    const bible = fill(tpl("bible"), m);
    bible.role = isLead ? "lead" : "support";
    put(path.join(dir, "bible.json"), bible);
    put(path.join(dir, "voice.json"), fill(tpl("voice"), m));
    if (isLead) {
      put(path.join(dir, "progress.json"), {
        character: cid, arc: id, goal: "TODO sama dengan arc.goal",
        milestones: [1, 2, 3, 4].map((n) => ({ id: `m${n}`, description: `TODO tonggak ${n}: kejadian terlihat yang membawa tokoh lebih dekat ke tujuan`, status: "pending", episode: null })),
        state: { mood: "calm", situation: "TODO kondisi tokoh sebelum hari 1" }, facts: [], promises: [], last_episode: 0, decisions: [],
      });
    }
  }
  if (!fs.existsSync(path.join(P.worlds, world))) put(path.join(P.worlds, world, "world.json"), fill(tpl("world"), map));
  console.log(`✓ draft arc "${id}" scaffolded:\n${made.map((m) => `  + ${m}`).join("\n")}`);
  console.log("\nNEXT: replace every TODO (`grep -r TODO content/arcs/" + id + "`), choose a voice_id (explain voice), then");
  console.log(`  node studio.mjs gates   ->   node studio.mjs activate-arc --id ${id} --cohort <id> --lane <pagi|siang|malam>`);
  console.log("  read `node studio.mjs explain arc` for what makes a good 7-day arc.");
  return true;
}

export async function activateArc(argv) {
  const a = parseArgs(argv);
  const arc = typeof a.id === "string" ? loadArc(a.id) : null;
  if (!arc) die("ACTIVATE_ARC", `arc "${a.id ?? ""}" not found`, "node studio.mjs activate-arc --id <slug> --cohort <id> --lane <slot>");
  const sched = loadSchedule();
  const cohortId = typeof a.cohort === "string" ? a.cohort : null;
  const lane = typeof a.lane === "string" ? a.lane : null;
  if (!cohortId || !sched.slots.some((s) => s.id === lane)) die("ACTIVATE_LANE", "need --cohort <id> and --lane <slot>", `slots: ${sched.slots.map((s) => s.id).join(", ")}`);
  let cohort = sched.cohorts.find((c) => c.id === cohortId);
  if (!cohort) {
    if (typeof a.start !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(a.start)) die("ACTIVATE_START", `cohort "${cohortId}" does not exist yet`, "create it with --start YYYY-MM-DD (the day 1 of its 7 days)");
    cohort = { id: cohortId, start: a.start, lanes: {} };
    sched.cohorts.push(cohort);
  }
  if (cohort.lanes[lane] && cohort.lanes[lane] !== arc.id) die("ACTIVATE_TAKEN", `lane ${lane} of ${cohortId} already holds ${cohort.lanes[lane]}`, "choose a free lane");
  cohort.lanes[lane] = arc.id;
  // dry-run the gates on the would-be state
  const before = fs.readFileSync(path.join(P.arcs, arc.id, "arc.json"), "utf8");
  const live = { ...arc, status: "active" };
  const schedBefore = fs.readFileSync(P.schedule, "utf8");
  writeJson(path.join(P.arcs, arc.id, "arc.json"), live);
  writeJson(P.schedule, sched);
  // the narrator follows the lead's gender; the cohort is now known, so pick a free voice of that gender
  if (GENRES.includes(live.genre) && !(narratorOf(live) && narratorOf(live).gender === leadGender(live))) {
    const pick = pickNarrator(live);
    if (pick) { live.narrator = pick.id; writeJson(path.join(P.arcs, arc.id, "arc.json"), live); console.log(`narrator: lead ${leadGender(live)} -> ${pick.id} (${pick.name})`); }
  }
  let ok = true;
  for (const g of ["schema", "story-format", "schedule", "plan", "arc-variety", "library-ref", "no-hardcode", "narrator"]) ok = GATES[g].run().print() && ok;
  if (!ok) {
    fs.writeFileSync(path.join(P.arcs, arc.id, "arc.json"), before);
    fs.writeFileSync(P.schedule, schedBefore);
    console.log("\n✗ not activated (nothing changed). Fix the ✗ lines above and run activate-arc again.");
    return false;
  }
  console.log(`\n✓ arc "${arc.id}" is ACTIVE in cohort ${cohortId}, lane ${lane}. See it: node studio.mjs board`);
  return true;
}
