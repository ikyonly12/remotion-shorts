// GATE story-format: every arc follows its episode format (library/formats/<id>.json).
// tujuh_hari: exactly `days` daily episodes; days 1..days-1 end on an A/B viewer choice
// with a declared default; the next episode follows the option with MORE A/B VOTES
// (tie / no votes -> that default); the last day is a finale without a choice.
// Comment volume never decides the story: only the A-vs-B count does.
import fs from "node:fs";
import path from "node:path";
import { P, rel } from "../lib/paths.mjs";
import { readJsonOrNull } from "../lib/json.mjs";
import { Report } from "../lib/report.mjs";
import { arcIds, loadArc, episodesOf } from "../lib/content.mjs";

export const loadFormat = (id) => readJsonOrNull(path.join(P.library, "formats", `${id}.json`));

/** Which option wins, by the format rule. */
export function winner(votes, fallback) {
  if (votes.A === votes.B) return { chosen: fallback, source: "default" };
  return { chosen: votes.A > votes.B ? "A" : "B", source: "comments" };
}

export function run() {
  const r = new Report("story-format");
  for (const arcId of arcIds()) {
    const arc = loadArc(arcId);
    if (!arc) continue;
    const where = `content/arcs/${arcId}`;
    const fmt = arc.format ? loadFormat(arc.format) : null;
    if (!fmt) {
      r.fail("FORMAT_UNKNOWN", where, `format "${arc.format}" has no library/formats/${arc.format}.json`, "set \"format\": \"tujuh_hari\"");
      continue;
    }
    if (arc.episodes_planned !== fmt.days) {
      r.fail("FORMAT_LENGTH", where, `episodes_planned ${arc.episodes_planned}, format ${fmt.id} is ${fmt.days} days`, `set "episodes_planned": ${fmt.days}`);
    }
    const eps = episodesOf(arcId);
    let prev = null;
    eps.forEach((ep, i) => {
      const w = rel(path.join(ep.dir, "episode.json"));
      const f = path.join(ep.dir, "episode.json");
      if (ep.number !== i + 1) r.fail("EPISODE_GAP", w, `episode ${ep.number} but expected ${i + 1}`, "episodes are numbered 01, 02, ... without gaps");
      if (ep.number > fmt.days) r.fail("FORMAT_OVERRUN", w, `day ${ep.number} > ${fmt.days}`, `the arc ends on day ${fmt.days}; start a new arc for the next character`);
      const e = fs.existsSync(f) ? readJsonOrNull(f) : null;
      if (!e) {
        prev = null;
        return;
      }
      if (e.arc !== arcId) r.fail("EPISODE_ARC", w, `arc "${e.arc}" but folder is "${arcId}"`, `set "arc": "${arcId}"`);
      if (e.number !== ep.number || e.day !== ep.number) r.fail("EPISODE_DAY", w, `number ${e.number} / day ${e.day}, folder says ${ep.number}`, `set "number" and "day" to ${ep.number}`);
      const last = ep.number === fmt.days;
      const end = e.ending || {};
      if (!last) {
        const d = end.decision;
        if (end.type !== "choice" || !d) {
          r.fail("CHOICE_MISSING", w, `day ${ep.number} must end on an A/B choice for the viewers`, "ending: {type: \"choice\", decision: {question, options:[A,B], default, card}}");
        } else {
          const keys = (d.options || []).map((o) => o.key);
          if (keys.join() !== "A,B") r.fail("CHOICE_KEYS", w, `options are ${JSON.stringify(keys)}`, "exactly two options, keys \"A\" then \"B\"");
          const labels = (d.options || []).map((o) => (o.label || "").trim().toLowerCase());
          if (labels[0] && labels[0] === labels[1]) r.fail("CHOICE_SAME", w, "both options have the same label", "two different actions");
          if ((d.card || "").split(/\s+/).filter(Boolean).length > fmt.decision.card_max_words) {
            r.fail("CHOICE_CARD_LONG", w, `card has more than ${fmt.decision.card_max_words} words`, "e.g. \"A atau B? Tulis di komentar\"");
          }
          if (end.finale) r.fail("CHOICE_AND_FINALE", w, "a choice day has a finale block", "remove ending.finale");
        }
      } else {
        if (end.type !== "finale" || !end.finale) r.fail("FINALE_MISSING", w, `day ${fmt.days} is the finale`, "ending: {type: \"finale\", finale: {goal_reached: true, choices_recap, next_teaser}}");
        if (end.decision) r.fail("FINALE_HAS_CHOICE", w, "the finale asks a choice", "remove ending.decision; tease the next character instead");
      }
      if (ep.number === 1) {
        if (e.previous_decision) r.fail("DECISION_ON_DAY1", w, "day 1 has no previous decision", "remove previous_decision");
      } else {
        const pd = e.previous_decision;
        const pdec = prev?.ending?.decision;
        if (!pd) {
          r.fail("DECISION_NOT_APPLIED", w, `day ${ep.number} does not say what viewers chose on day ${ep.number - 1}`,
            "count the votes: `node studio.mjs tally <comments file> --default <A|B>` and paste the printed previous_decision");
        } else if (pdec) {
          const want = winner(pd.votes, pdec.default);
          if (pd.episode !== ep.number - 1) r.fail("DECISION_EPISODE", w, `previous_decision.episode ${pd.episode}`, `set it to ${ep.number - 1}`);
          if (pd.chosen !== want.chosen || pd.source !== want.source) {
            r.fail("DECISION_NOT_VOTED", w, `chosen ${pd.chosen}/${pd.source} but votes A ${pd.votes.A} vs B ${pd.votes.B} (default ${pdec.default}) give ${want.chosen}/${want.source}`,
              "the story follows the A/B vote count, never the author's preference");
          }
        }
      }
      prev = e;
    });
    if (arc.status === "completed") {
      const lastEp = eps[eps.length - 1];
      if (eps.length !== fmt.days || !lastEp || readJsonOrNull(path.join(lastEp.dir, "episode.json"))?.ending?.type !== "finale") {
        r.fail("ARC_NOT_FINISHED", where, `completed with ${eps.length}/${fmt.days} episodes`, `finish day ${fmt.days} (finale) first`);
      }
    }
  }
  return r;
}
