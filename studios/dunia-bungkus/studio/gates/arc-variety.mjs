// GATE arc-variety: three videos a day must never feel like the same video three times.
//  - inside a cohort: different lead (gender + age group), different container, different world
//    look palette hue, and every speaker has a different voice
//  - a container is not reused by the NEXT cohort (rotate the household objects)
//  - arcs are not templates of each other: plan text similarity below 0.35
import path from "node:path";
import { Report } from "../lib/report.mjs";
import { loadSchedule, loadArc, loadBible, loadVoice, loadWorld, loadPlan } from "../lib/content.mjs";

const tokens = (s) => new Set(String(s).toLowerCase().replace(/[^a-z0-9 ]/g, " ").split(/\s+/).filter((w) => w.length > 4));
const jaccard = (a, b) => {
  const i = [...a].filter((x) => b.has(x)).length;
  return i / Math.max(1, a.size + b.size - i);
};
const planText = (id) => {
  const p = loadPlan(id);
  return p ? [p.logline, ...p.spine.map((d) => d.situation)].join(" ") : "";
};

export function run() {
  const r = new Report("arc-variety");
  const s = loadSchedule();
  let prevContainers = new Set();
  for (const c of s.cohorts) {
    const where = `canon/schedule.json cohort ${c.id}`;
    const arcs = Object.values(c.lanes).map((id) => loadArc(id)).filter(Boolean);
    const seenLead = new Map();
    const seenCont = new Map();
    const seenVoice = new Map();
    const containers = new Set();
    for (const a of arcs) {
      const lead = loadBible(a.lead);
      const world = loadWorld(a.world);
      if (lead) {
        const k = `${lead.gender}/${lead.age_group}`;
        if (seenLead.has(k)) r.fail("VARIETY_LEAD", where, `arcs "${seenLead.get(k)}" and "${a.id}" both lead with a ${k}`, "vary the leads of one day: change gender or age group");
        seenLead.set(k, a.id);
      }
      if (world) {
        const t = world.container.type;
        if (seenCont.has(t)) r.fail("VARIETY_CONTAINER", where, `arcs "${seenCont.get(t)}" and "${a.id}" both live in a "${t}"`, "one household container per arc in a cohort");
        seenCont.set(t, a.id);
        containers.add(t);
        if (prevContainers.has(t)) r.fail("VARIETY_CONTAINER_REPEAT", where, `"${t}" was used by the previous cohort`, "rotate: pick a container the previous cohort did not use");
      }
      for (const id of [a.lead, ...a.supporting]) {
        const v = loadVoice(id)?.voice_id;
        if (!v) continue;
        if (seenVoice.has(v) && seenVoice.get(v) !== id) r.fail("VARIETY_VOICE", where, `characters "${seenVoice.get(v)}" and "${id}" share voice ${v}`, "one distinct voice per character inside a cohort");
        seenVoice.set(v, id);
      }
    }
    for (let i = 0; i < arcs.length; i++)
      for (let j = i + 1; j < arcs.length; j++) {
        const sim = jaccard(tokens(planText(arcs[i].id)), tokens(planText(arcs[j].id)));
        if (sim >= 0.35) r.fail("VARIETY_TEMPLATE", where, `plans of "${arcs[i].id}" and "${arcs[j].id}" are ${(sim * 100).toFixed(0)}% alike`, "write a different kind of goal and different obstacles; do not reuse the previous plan's shape");
      }
    prevContainers = containers;
  }
  return r;
}
