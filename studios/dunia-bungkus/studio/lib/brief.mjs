// BRIEF.md: everything a model needs to write ONE episode, assembled from canon so the
// model never has to remember or invent the story. Written next to episode.json when an
// episode is claimed. It is derived data: regenerate it any time with `node studio.mjs brief`.
import { loadArc, loadBible, loadVoice, loadPlan, loadProgress, loadVote, loadWorld, ledgerOf, episodesOf, loadEpisode } from "./content.mjs";
import { loadFormat } from "./ops.mjs";

const list = (a) => (a && a.length ? a.map((x) => `- ${x}`).join("\n") : "- (none)");

export function buildBrief(arcId, n) {
  const arc = loadArc(arcId);
  const plan = loadPlan(arcId);
  const fmt = loadFormat(arc.format);
  const lead = loadBible(arc.lead);
  const leadVoice = loadVoice(arc.lead);
  const world = loadWorld(arc.world);
  const prog = loadProgress(arc.lead);
  const day = plan?.spine.find((d) => d.day === n);
  const last = n === fmt.days;
  const prevVote = n > 1 ? loadVote(arcId, n - 1) : null;
  const prevDay = n > 1 ? plan?.spine.find((d) => d.day === n - 1) : null;
  const prevEp = n > 1 ? episodesOf(arcId).find((e) => e.number === n - 1) : null;
  const prevJson = prevEp ? loadEpisode(prevEp) : null;
  const L = [];
  L.push(`# BRIEF: ${arc.title} — episode ${n} of ${fmt.days}${last ? " (FINALE)" : ""}`);
  L.push(`arc \`${arcId}\` · lead **${lead.display_name}** (${lead.gender}, ${lead.age_group}) · world \`${arc.world}\` · container \`${world?.container?.type}\` · language ${arc.language}`);
  L.push(`goal of the arc: ${arc.goal}`);
  L.push("");
  L.push("## 1. What happens today (planned, do not change the destination)");
  if (!day) L.push("!! plan.json has no entry for this day: stop and tell the owner.");
  else {
    L.push(`**${day.title}** — ${day.situation}`);
    L.push(`mood at the end of the day: ${day.mood_end}${day.milestone ? ` · milestone reached today: ${day.milestone}` : ""}`);
    if (day.honest_shadow) L.push(`honest shadow beat (the style's signature): ${day.honest_shadow}`);
  }
  L.push("");
  if (n > 1) {
    L.push("## 2. How the episode OPENS: viewers chose yesterday");
    if (!prevVote) L.push("!! no vote recorded for the previous episode: run `node studio.mjs vote` first.");
    else {
      const picked = prevDay?.decision?.options.find((o) => o.key === prevVote.chosen);
      L.push(`yesterday's question: "${prevDay?.decision?.question}"`);
      L.push(`**viewers chose ${prevVote.chosen}: "${prevVote.label}"** (votes A ${prevVote.votes.A} · B ${prevVote.votes.B}${prevVote.source === "default" ? " — tie or no votes, so the default" : ""})`);
      L.push(`consequence to show: ${picked?.consequence}`);
      L.push(`first 2 seconds (hook.action): ${day?.opening_if?.[prevVote.chosen]}`);
      L.push(`then one recap line, e.g. "Kemarin kalian pilih ${prevVote.chosen}: ${prevVote.label}." (put the exact numbers in previous_decision)`);
      L.push("");
      L.push("`previous_decision` for episode.json (copy exactly):");
      L.push("```json");
      L.push(JSON.stringify({ previous_decision: { episode: n - 1, chosen: prevVote.chosen, votes: prevVote.votes, source: prevVote.source, recap_line: `Kemarin kalian pilih ${prevVote.chosen}: ${prevVote.label}.` } }, null, 2));
      L.push("```");
    }
    L.push("");
  }
  L.push(`## ${n > 1 ? 3 : 2}. How the episode ENDS`);
  if (last) {
    L.push(`FINALE (no choice). Last picture: ${day?.finale?.goal_image}`);
    L.push(`One beat must recap what the viewers chose on days 1..${fmt.days - 1} (see "choices so far" below). Then tease the next character: ${day?.finale?.next_teaser}`);
  } else if (day?.decision) {
    const d = day.decision;
    L.push(`question: "${d.question}" · default if tie/no votes: **${d.default}** (${d.default_reason})`);
    for (const o of d.options) L.push(`- **${o.key}** "${o.label}" → tomorrow opens on: ${o.consequence}`);
    L.push(`ending.decision in episode.json must use exactly these labels and consequences. card = "A atau B? Tulis di komentar" (max ${fmt.decision.card_max_words} words).`);
  }
  L.push("");
  L.push("## Choices so far");
  L.push(prog?.decisions?.length ? prog.decisions.map((d) => `- ep ${d.episode}: "${d.question}" → ${d.chosen} "${d.label}" (${d.votes.A}/${d.votes.B}, ${d.source})`).join("\n") : "- (none yet)");
  L.push("");
  L.push("## Canon you must never contradict");
  L.push(`mood now: ${prog?.state?.mood}; situation: ${prog?.state?.situation}`);
  L.push(list((prog?.facts ?? []).map((f) => `${f.subject}.${f.attribute} = ${f.value} (since ep ${f.since_episode})`)));
  const open = (prog?.promises ?? []).filter((p) => p.status === "open");
  L.push("open promises to viewers (keep by the due episode, then list their id in canon_updates.promises_kept):");
  L.push(list(open.map((p) => `${p.id} "${p.text}" — due by ep ${p.due_by_episode}`)));
  const done = (prog?.milestones ?? []).map((m) => `[${m.status === "done" ? "x" : " "}] ${m.id} ${m.description}`);
  L.push("milestones:");
  L.push(list(done));
  L.push("");
  L.push("## Story so far");
  L.push(list(ledgerOf(arcId).filter((e) => e.event === "closed").map((e) => `ep ${e.episode}: ${e.summary}`)));
  if (prevJson) {
    L.push(`last episode's final lines: ${prevJson.beats.slice(-2).map((b) => `${b.speaker}: "${b.line}"`).join(" / ")}`);
  }
  L.push("");
  L.push("## The cast");
  L.push(`**${lead.display_name}** — ${lead.personality.join(", ")}. Speech: ${lead.speech_style}`);
  L.push(`NEVER: ${lead.never.join("; ")}`);
  L.push(`voice: ElevenLabs \`${leadVoice?.voice_id}\` (locked, never change)`);
  for (const sid of arc.supporting) {
    const b = loadBible(sid);
    if (b) L.push(`**${b.display_name}** (${b.gender}, ${b.age_group}) — ${b.personality.join(", ")}. Speech: ${b.speech_style}. NEVER: ${b.never.join("; ")}`);
  }
  L.push("");
  L.push("## Plan notes");
  L.push(`tone: ${plan?.tone}`);
  L.push(`how both branches converge: ${plan?.convergence}`);
  L.push("");
  L.push("## Episode shape (format " + fmt.id + ")");
  L.push(list(fmt.episode_beats));
  L.push(`duration ${fmt.duration_s[0]}–${fmt.duration_s[1]} s. Lines are spoken: short, one idea each, no line over 200 chars, ${fmt.beats[0]}–${fmt.beats[1]} beats, ${fmt.spoken_words[0]}–${fmt.spoken_words[1]} spoken words. The episode opens on the character's world in its container (the camera dives into it), then introduces the lead.`);
  L.push("");
  L.push("## Rules for this step");
  L.push("- You may edit ONLY files inside this episode folder. Never touch canon/, other arcs, other episodes, engine/, previz/, library/.");
  L.push("- Write `episode.json` (rules + fields: `node studio.mjs explain episode`). It needs `canon_updates` (what changes in the story) because `close` applies it.");
  L.push("- After `episode.json`: `node studio.mjs gate schema story-format plan` must PASS, then `node studio.mjs next`.");
  return L.join("\n") + "\n";
}

/** The draft episode.json: every field that is already decided by canon and plan. */
export function draftEpisode(arcId, n) {
  const arc = loadArc(arcId);
  const plan = loadPlan(arcId);
  const fmt = loadFormat(arc.format);
  const day = plan?.spine.find((d) => d.day === n);
  const vote = n > 1 ? loadVote(arcId, n - 1) : null;
  const draft = { arc: arcId, number: n, day: n, title: day?.title ?? "TODO" };
  if (vote) draft.previous_decision = { episode: n - 1, chosen: vote.chosen, votes: vote.votes, source: vote.source, recap_line: `Kemarin kalian pilih ${vote.chosen}: ${vote.label}.` };
  draft.hook = { action: (vote && day?.opening_if?.[vote.chosen]) || "TODO what moves on screen in frame 0", card: "TODO max 5 words" };
  draft.beats = [{ speaker: arc.lead, line: "TODO", emotion: "calm" }];
  if (n === fmt.days) {
    draft.ending = { type: "finale", finale: { goal_reached: true, choices_recap: "TODO one beat crediting the viewers' choices", next_teaser: day?.finale?.next_teaser ?? "TODO" } };
  } else {
    const d = day?.decision;
    draft.ending = {
      type: "choice",
      decision: { question: d?.question ?? "TODO", options: d?.options ?? [], default: d?.default ?? "A", card: "A atau B? Tulis di komentar" },
    };
  }
  draft.canon_updates = { summary: "TODO one factual sentence of what happened", milestones_reached: day?.milestone ? [day.milestone] : [], mood: day?.mood_end ?? "calm", situation: "TODO where the lead stands at the end of the day" };
  return draft;
}
