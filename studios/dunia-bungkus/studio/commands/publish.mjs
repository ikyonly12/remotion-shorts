// `publish` records that a closed episode went live (URL + time) in the arc ledger.
// It never uploads anything: the owner (or the desktop uploader) publishes, this only notes it
// so the board can show what is live and so the vote step knows where the comments are.
//   node studio.mjs publish --arc <id> [--episode N] --url <video url> [--at <ISO time>]
import { parseArgs } from "../lib/args.mjs";
import { die } from "../lib/report.mjs";
import { loadArc, loadProgress, ledgerOf } from "../lib/content.mjs";
import { logEvent } from "../lib/ops.mjs";

export function publish(argv) {
  const a = parseArgs(argv);
  if (typeof a.arc !== "string" || typeof a.url !== "string") die("PUBLISH_ARGS", "arc and url are required", "node studio.mjs publish --arc <id> --url <video-url>");
  const arc = loadArc(a.arc);
  if (!arc) die("PUBLISH_ARC", `unknown arc "${a.arc}"`, "see `node studio.mjs board`");
  const last = loadProgress(arc.lead)?.last_episode ?? 0;
  const n = a.episode ? Number(a.episode) : last;
  if (n < 1 || n > last) die("PUBLISH_NOT_CLOSED", `episode ${n} is not closed (last closed: ${last})`, "close it first");
  if (!/^https?:\/\//.test(a.url)) die("PUBLISH_URL", `"${a.url}" is not a URL`, "pass the full https:// link");
  const prev = ledgerOf(a.arc).find((e) => e.event === "published" && e.episode === n);
  if (prev && !a.force) die("PUBLISH_EXISTS", `episode ${n} is already recorded as published (${prev.url})`, "use --force to replace");
  logEvent(a.arc, "published", { episode: n, url: a.url, at: typeof a.at === "string" ? a.at : new Date().toISOString() });
  console.log(`✓ recorded: ${a.arc} ep ${n} is live at ${a.url}`);
  console.log(`  after the comments come in: node studio.mjs vote --arc ${a.arc} --comments <file>`);
  return true;
}
