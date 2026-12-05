// `claim` / `release` / `brief`: take ownership of ONE episode so two models never work on
// the same one, and get the brief that makes the episode writable without guessing.
//   node studio.mjs claim --holder <name> [--lane pagi|siang|malam] [--arc <id>] [--slug <s>] [--renew]
//   node studio.mjs release [--arc <id> --episode <N>]
//   node studio.mjs brief   [--arc <id> --episode <N>]
import fs from "node:fs";
import path from "node:path";
import { P, rel } from "../lib/paths.mjs";
import { writeJson } from "../lib/json.mjs";
import { parseArgs, holderOf } from "../lib/args.mjs";
import { die } from "../lib/report.mjs";
import { episodeDirName, loadArc, loadClaim, loadPlan } from "../lib/content.mjs";
import { pickUnit, unitOf, writeClaim, dropClaim, logEvent, resolveUnit, fmtDue, CLAIM_TTL_MIN } from "../lib/ops.mjs";
import { buildBrief, draftEpisode } from "../lib/brief.mjs";
import { board } from "./board.mjs";

function scaffold(arcId, n, slugArg) {
  const plan = loadPlan(arcId);
  const day = plan?.spine.find((d) => d.day === n);
  const slug = slugArg || day?.slug;
  if (!slug) die("CLAIM_SLUG", `no slug for ${arcId} day ${n}`, "pass --slug <short-slug> or add `slug` to plan.json spine");
  const dir = path.join(P.episodes, arcId, episodeDirName(n, slug));
  fs.mkdirSync(path.join(dir, "qa"), { recursive: true });
  const draft = path.join(dir, "episode.draft.json");
  if (!fs.existsSync(path.join(dir, "episode.json")) && !fs.existsSync(draft)) writeJson(draft, draftEpisode(arcId, n));
  fs.writeFileSync(path.join(dir, "BRIEF.md"), buildBrief(arcId, n), "utf8");
  return dir;
}

export function claim(argv) {
  const args = parseArgs(argv, ["renew"]);
  const holder = holderOf(args);
  if (!holder) die("CLAIM_HOLDER", "who are you?", "node studio.mjs claim --holder <your-model-name>   (or set STUDIO_HOLDER once)");

  if (args.renew) {
    const r = resolveUnit(args, holder);
    if (r.error) die("RENEW_NONE", r.error, r.fix);
    const c = loadClaim(r.arc, r.n);
    if (!c || c.holder !== holder) die("RENEW_NOT_YOURS", `${r.arc} ep ${r.n} is not claimed by ${holder}`, "claim it first");
    const nc = writeClaim(r.arc, r.n, holder);
    console.log(`✓ claim renewed until ${nc.expires} (${CLAIM_TTL_MIN} min)`);
    return true;
  }

  let target;
  if (typeof args.arc === "string" && args.episode) target = unitOf(args.arc, Number(args.episode));
  else target = pickUnit({ lane: typeof args.lane === "string" ? args.lane : undefined, arc: typeof args.arc === "string" ? args.arc : undefined });
  if (!target) {
    console.log("✗ [NOTHING_TO_CLAIM] no episode is ready to produce right now");
    console.log("  FIX: run `node studio.mjs board` — an episode waiting on votes needs `node studio.mjs vote`; otherwise the day is finished");
    return false;
  }
  if (target.state === "claimed") {
    const c = target.claim;
    if (c.holder === holder) {
      writeClaim(target.arc, target.n, holder);
      console.log(`✓ you already hold ${target.arc} ep ${target.n}; renewed`);
    } else {
      console.log(`✗ [CLAIMED] ${target.arc} ep ${target.n} is held by ${c.holder} until ${c.expires}`);
      console.log("  FIX: take another lane (`node studio.mjs claim --holder " + holder + "`), or wait until the claim expires");
      return false;
    }
  } else if (target.state !== "ready") {
    console.log(`✗ [NOT_READY] ${target.arc} ep ${target.n} is "${target.state}"`);
    console.log(target.state === "needs_votes" ? "  FIX: node studio.mjs vote --arc " + target.arc + " --episode " + (target.n - 1) + " --comments <file>   (or --none)" : "  FIX: node studio.mjs board");
    return false;
  } else {
    if (target.stale) console.log(`! taking over an expired claim of ${target.claim.holder}`);
    writeClaim(target.arc, target.n, holder);
    logEvent(target.arc, "claimed", { episode: target.n, holder });
  }
  const dir = scaffold(target.arc, target.n, typeof args.slug === "string" ? args.slug : undefined);
  const arc = loadArc(target.arc);
  console.log(`\n✓ CLAIMED ${target.arc} episode ${target.n}/${target.days} · lane ${target.lane?.slot} · due ${target.due ? fmtDue(target.due) : "?"}`);
  console.log(`  folder: ${rel(dir)}`);
  console.log(`  READ:   ${rel(path.join(dir, "BRIEF.md"))}   (everything you need about the story)`);
  console.log(`  DRAFT:  ${rel(path.join(dir, "episode.draft.json"))}   (already filled from canon; copy to episode.json, replace every TODO)`);
  console.log(`  lead: ${arc.lead}. Claim lasts ${CLAIM_TTL_MIN} min: \`node studio.mjs claim --renew\` while you work.`);
  console.log("  next: node studio.mjs next");
  board({ write: true, quiet: true });
  return true;
}

export function release(argv) {
  const args = parseArgs(argv);
  const holder = holderOf(args);
  const r = resolveUnit(args, holder);
  if (r.error) die("RELEASE_NONE", r.error, r.fix);
  const c = loadClaim(r.arc, r.n);
  if (!c) die("RELEASE_NO_CLAIM", `${r.arc} ep ${r.n} has no claim`, "nothing to release");
  if (holder && c.holder !== holder && !args.force) die("RELEASE_NOT_YOURS", `held by ${c.holder}`, "only the holder releases; use --force only for an expired claim of a vanished model");
  dropClaim(r.arc, r.n);
  logEvent(r.arc, "released", { episode: r.n, holder: c.holder });
  console.log(`✓ released ${r.arc} ep ${r.n}`);
  board({ write: true, quiet: true });
  return true;
}

export function brief(argv) {
  const args = parseArgs(argv);
  const r = resolveUnit(args, holderOf(args));
  if (r.error) die("BRIEF_NONE", r.error, r.fix);
  const dir = scaffold(r.arc, r.n);
  console.log(`✓ regenerated ${rel(path.join(dir, "BRIEF.md"))}`);
  return true;
}
