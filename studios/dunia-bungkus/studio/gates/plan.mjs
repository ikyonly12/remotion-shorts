// GATE plan: every arc has a complete story spine BEFORE its first episode, and every written
// episode keeps to it.
//  - plan.json covers days 1..N; days 1..N-1 carry an A/B decision with a default and a
//    concrete consequence per option; day N carries the finale; days 2..N say how they open per option
//  - every progress milestone is reached on exactly one planned day; the goal lands on day N
//  - episode.json options/labels/default equal the plan; no unfinished TODO survives in a live arc
import fs from "node:fs";
import path from "node:path";
import { P, rel } from "../lib/paths.mjs";
import { Report } from "../lib/report.mjs";
import { walkFiles, readJsonOrNull } from "../lib/json.mjs";
import { arcs, loadPlan, loadProgress, episodesOf, loadEpisode, loadBible } from "../lib/content.mjs";
import { loadFormat } from "../lib/ops.mjs";
import { checkFile } from "./schema.mjs";

const TODO_RE = /\bTODO\b/;

export function run() {
  const top = new Report("plan");
  for (const arc of arcs()) {
    // a draft arc is work in progress: its problems are hints until it is activated
    const r = arc.status === "draft" ? new Report("plan") : top;
    try {
    const where = `content/arcs/${arc.id}/plan.json`;
    const file = path.join(P.arcs, arc.id, "plan.json");
    if (!fs.existsSync(file)) {
      r.fail("PLAN_MISSING", where, "no story spine", "write plan.json: `node studio.mjs explain plan`");
      continue;
    }
    const plan = checkFile(r, file, "plan");
    if (!plan || !plan.spine) continue;
    const fmt = loadFormat(arc.format);
    const N = fmt?.days ?? arc.episodes_planned;
    if (plan.arc !== arc.id) r.fail("PLAN_ARC", where, `plan.arc "${plan.arc}" but folder is "${arc.id}"`, `set "arc": "${arc.id}"`);
    if (plan.spine.length !== N) r.fail("PLAN_DAYS", where, `${plan.spine.length} days planned, the arc has ${N}`, `plan exactly ${N} days`);
    plan.spine.forEach((d, i) => {
      const w = `${where} day ${d.day}`;
      if (d.day !== i + 1) r.fail("PLAN_ORDER", w, `day ${d.day} at position ${i + 1}`, "days are 1..N in order");
      const last = d.day === N;
      if (!last) {
        const dec = d.decision;
        if (!dec) {
          r.fail("PLAN_NO_DECISION", w, "no A/B decision", "every day but the last ends on a choice");
        } else {
          const keys = dec.options.map((o) => o.key).join();
          if (keys !== "A,B") r.fail("PLAN_KEYS", w, `option keys ${keys}`, 'exactly "A" then "B"');
          const [a, b] = dec.options;
          if (a.label.trim().toLowerCase() === b.label.trim().toLowerCase()) r.fail("PLAN_SAME_OPTION", w, "both options have the same label", "two different actions");
          if (a.consequence.trim().toLowerCase() === b.consequence.trim().toLowerCase()) r.fail("PLAN_SAME_CONSEQUENCE", w, "both options lead to the same next episode", "each option must open tomorrow differently");
        }
        if (d.finale) r.fail("PLAN_FINALE_EARLY", w, "finale on a choice day", "only day N is the finale");
      } else {
        if (!d.finale) r.fail("PLAN_NO_FINALE", w, "last day has no finale", "add finale {goal_image, next_teaser}");
        if (d.decision) r.fail("PLAN_FINALE_CHOICE", w, "the finale asks a choice", "remove decision");
      }
      if (d.day >= 2 && !d.opening_if) r.fail("PLAN_NO_OPENING", w, "no opening_if", "say how the episode opens for A and for B");
      if (d.day === 1 && d.opening_if) r.fail("PLAN_OPENING_D1", w, "day 1 has no previous choice", "remove opening_if");
    });
    const prog = loadProgress(arc.lead);
    if (prog) {
      const planned = plan.spine.map((d) => d.milestone).filter(Boolean);
      for (const m of prog.milestones) {
        const n = planned.filter((x) => x === m.id).length;
        if (n !== 1) r.fail("PLAN_MILESTONE", where, `milestone ${m.id} is reached on ${n} planned days`, "each milestone belongs to exactly one day");
      }
      for (const id of planned) if (!prog.milestones.some((m) => m.id === id)) r.fail("PLAN_MILESTONE_UNKNOWN", where, `plan names milestone ${id} that progress.json lacks`, "add it to the character progress.json");
      const lastDay = plan.spine[plan.spine.length - 1];
      if (prog.milestones.length && lastDay && lastDay.milestone !== prog.milestones[prog.milestones.length - 1].id) r.fail("PLAN_GOAL_DAY", where, "the last milestone (the goal) is not reached on the finale day", "the goal is reached on day N");
    }
    // ---- written episodes must follow the plan
    for (const ep of episodesOf(arc.id)) {
      const e = loadEpisode(ep);
      if (!e) continue;
      const d = plan.spine.find((x) => x.day === ep.number);
      const w = rel(path.join(ep.dir, "episode.json"));
      if (!d) continue;
      const dec = e.ending?.decision;
      if (d.decision && dec) {
        d.decision.options.forEach((po, i) => {
          const eo = dec.options?.[i];
          if (!eo || eo.key !== po.key || eo.label !== po.label) r.fail("EPISODE_OFF_PLAN", w, `option ${po.key} must be "${po.label}"`, "use the plan's labels exactly (changing the story needs the owner)");
        });
        if (dec.default !== d.decision.default) r.fail("EPISODE_OFF_PLAN", w, `default must be ${d.decision.default}`, "use the plan's default");
      }
      if (d.milestone && !(e.canon_updates?.milestones_reached ?? []).includes(d.milestone)) {
        r.fail("EPISODE_MILESTONE", w, `plan reaches milestone ${d.milestone} today`, `add "${d.milestone}" to canon_updates.milestones_reached`);
      }
    }
    } finally {
      if (r !== top) for (const e of r.errors) top.warn(e.code, e.where, `(draft) ${e.what}`, e.fix);
    }
  }
  // ---- unfinished placeholders in anything live
  for (const arc of arcs().filter((a) => a.status !== "draft")) {
    const files = [path.join(P.arcs, arc.id), path.join(P.worlds, arc.world), path.join(P.characters, arc.lead), ...arc.supporting.map((s) => path.join(P.characters, s)), path.join(P.episodes, arc.id)];
    for (const dir of files) {
      for (const f of walkFiles(dir, [".json"])) {
        if (f.endsWith(".draft.json")) continue;
        if (TODO_RE.test(fs.readFileSync(f, "utf8"))) top.fail("TODO_LEFT", rel(f), "an unfinished TODO placeholder is left", "replace every TODO, or set the arc back to draft");
      }
    }
    const names = [arc.lead, ...arc.supporting].map((id) => loadBible(id)).filter(Boolean);
    if (names.length !== 1 + arc.supporting.length) top.fail("CAST_MISSING", `content/arcs/${arc.id}/arc.json`, "a character in lead/supporting has no bible.json", "create it under content/characters/<id>/");
  }
  return top;
}
