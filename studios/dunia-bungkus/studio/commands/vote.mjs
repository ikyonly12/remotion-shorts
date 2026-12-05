// `vote` records the viewers' A/B decision of an episode and UNLOCKS the next one.
//   node studio.mjs vote --arc <id> --comments <file.json|.txt> [--episode N]
//   node studio.mjs vote --arc <id> --none [--episode N]        (no comments: the episode's default wins)
// One vote per account (its first clear A/B), only A vs B counts, a tie or no votes uses the
// default declared BEFORE publishing. Read-only for YouTube: you export the comments, it counts.
import fs from "node:fs";
import path from "node:path";
import { P } from "../lib/paths.mjs";
import { writeJson } from "../lib/json.mjs";
import { parseArgs } from "../lib/args.mjs";
import { die } from "../lib/report.mjs";
import { loadArc, loadProgress, loadEpisode, episodesOf, loadVote, voteFile } from "../lib/content.mjs";
import { logEvent } from "../lib/ops.mjs";
import { winner } from "../gates/story-format.mjs";
import { voteOf, readComments } from "./tally.mjs";
import { board } from "./board.mjs";

export function countVotes(comments) {
  const seen = new Set();
  const votes = { A: 0, B: 0 };
  let ignored = 0;
  for (const c of comments) {
    const v = voteOf(c.text);
    if (!v || seen.has(c.author)) {
      ignored++;
      continue;
    }
    seen.add(c.author);
    votes[v]++;
  }
  return { votes, ignored };
}

export function vote(argv) {
  const args = parseArgs(argv, ["none"]);
  const arcId = args.arc;
  if (typeof arcId !== "string") die("VOTE_ARC", "which arc?", "node studio.mjs vote --arc <id> --comments <file>");
  const arc = loadArc(arcId);
  if (!arc) die("VOTE_ARC", `unknown arc "${arcId}"`, "see `node studio.mjs board`");
  const prog = loadProgress(arc.lead);
  const n = args.episode ? Number(args.episode) : prog?.last_episode ?? 0;
  if (n < 1) die("VOTE_EPISODE", "no episode has been closed yet", "produce episode 1 first");
  if (n > (prog?.last_episode ?? 0)) die("VOTE_EPISODE", `episode ${n} is not closed yet`, "close it first (`node studio.mjs close`)");
  const ep = episodesOf(arcId).find((e) => e.number === n);
  const json = ep && loadEpisode(ep);
  const dec = json?.ending?.decision;
  if (!dec) die("VOTE_NO_DECISION", `episode ${n} ends on no choice (it is the finale)`, "nothing to count");
  if (loadVote(arcId, n) && !args.force) die("VOTE_EXISTS", `episode ${n} already has a recorded vote`, "votes are final; use --force only to correct a counting mistake");

  let votes = { A: 0, B: 0 };
  let ignored = 0;
  if (args.none) {
    /* no comments: both zero -> default */
  } else {
    const file = args.comments;
    if (typeof file !== "string" || !fs.existsSync(file)) die("VOTE_FILE", "comments file not found", "--comments <file.json|.txt> (JSON array of {author,text} or strings, or TAB/line text), or --none");
    ({ votes, ignored } = countVotes(readComments(file)));
  }
  const w = winner(votes, dec.default);
  const label = dec.options.find((o) => o.key === w.chosen).label;
  const rec = { arc: arcId, episode: n, chosen: w.chosen, label, votes, source: w.source, recorded_at: new Date().toISOString() };
  writeJson(voteFile(arcId, n), rec);

  prog.decisions = (prog.decisions ?? []).filter((d) => d.episode !== n);
  prog.decisions.push({ episode: n, question: dec.question, chosen: w.chosen, label, votes, source: w.source });
  prog.decisions.sort((a, b) => a.episode - b.episode);
  writeJson(path.join(P.characters, arc.lead, "progress.json"), prog);

  logEvent(arcId, "vote", { episode: n, chosen: w.chosen, votes, source: w.source });
  console.log(`✓ episode ${n} of ${arcId}: A ${votes.A} · B ${votes.B}${ignored ? ` · ignored ${ignored}` : ""} → ${w.chosen} "${label}"${w.source === "default" ? " (tie/no votes → default)" : ""}`);
  console.log(`  episode ${n + 1} is unlocked: node studio.mjs claim --holder <your-model-name>`);
  board({ write: true, quiet: true });
  return true;
}
