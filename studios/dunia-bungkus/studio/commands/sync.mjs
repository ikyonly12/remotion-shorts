// `sync`: the hand-over channel between models. State lives in git, so "real time" means:
// pull before you look, push after every finished stage.
//   node studio.mjs sync                 fetch and show what other models pushed (read-only)
//   node studio.mjs sync pull            fast-forward to it (refuses when you have local changes)
//   node studio.mjs sync push --yes [-m "msg"]   commit ONLY this studio's folder and push (fast-forward only)
// Pushing is outward-facing, so it needs --yes. It never force-pushes and never commits anything
// outside studios/dunia-bungkus.
import { spawnSync } from "node:child_process";
import { P } from "../lib/paths.mjs";
import { parseArgs, holderOf } from "../lib/args.mjs";
import { die } from "../lib/report.mjs";

const git = (args, opt = {}) => spawnSync("git", args, { cwd: P.root, encoding: "utf8", ...opt });
const out = (r) => (r.stdout || "").trim();

function branchInfo() {
  const branch = out(git(["rev-parse", "--abbrev-ref", "HEAD"]));
  const up = git(["rev-parse", "--abbrev-ref", "--symbolic-full-name", "@{u}"]);
  return { branch, upstream: up.status === 0 ? out(up) : `origin/${branch}` };
}

const dirty = () => out(git(["status", "--porcelain", "--", "."]));

export function sync(argv) {
  const a = parseArgs(argv, ["yes"]);
  const mode = a._[0] ?? "status";
  const { branch, upstream } = branchInfo();
  const f = git(["fetch", "origin"]);
  if (f.status !== 0) {
    console.log(`! could not reach origin (${(f.stderr || "").trim().split("\n")[0]}); working offline`);
  }
  const behind = out(git(["log", "--oneline", `HEAD..${upstream}`, "--", "."])).split("\n").filter(Boolean);
  const aheadAll = out(git(["rev-list", "--count", `${upstream}..HEAD`]));
  if (mode === "status") {
    console.log(`branch ${branch} vs ${upstream}: ${aheadAll || 0} local commit(s) not pushed`);
    if (behind.length) {
      console.log(`${behind.length} commit(s) from other models touch this studio:`);
      for (const l of behind.slice(0, 15)) console.log(`  ${l}`);
      console.log("  FIX: node studio.mjs sync pull");
    } else console.log("no unseen commits touch this studio");
    const d = dirty();
    console.log(d ? `uncommitted changes in the studio:\n${d.split("\n").slice(0, 12).map((x) => "  " + x).join("\n")}` : "studio working tree is clean");
    return true;
  }
  if (mode === "pull") {
    if (dirty()) die("SYNC_DIRTY", "you have uncommitted changes in the studio", "finish the stage and `node studio.mjs sync push --yes`, or ask the owner; never discard another model's files");
    const r = git(["pull", "--ff-only", "origin", branch]);
    console.log(out(r) || (r.stderr || "").trim());
    if (r.status !== 0) die("SYNC_PULL", "cannot fast-forward", "someone pushed a diverging history: ask the owner to resolve it, do NOT force");
    console.log("✓ up to date. Run `node studio.mjs board`.");
    return true;
  }
  if (mode === "push") {
    if (!a.yes) die("SYNC_NEEDS_YES", "pushing publishes your work to the shared repository", "re-run with --yes once the owner has allowed pushing from this machine");
    const holder = holderOf(a) ?? "model";
    git(["add", "--", "."]);
    const staged = out(git(["diff", "--cached", "--name-only"])).split("\n").filter(Boolean);
    const prefix = out(git(["rev-parse", "--show-prefix"]));
    const outside = staged.filter((p) => !p.startsWith(prefix));
    if (outside.length) {
      git(["reset", "-q"]);
      die("SYNC_OUTSIDE", `staged files outside the studio: ${outside.slice(0, 3).join(", ")}`, "unstage them: this command only ever commits studios/dunia-bungkus");
    }
    if (!staged.length && !Number(aheadAll)) {
      console.log("nothing to commit or push");
      return true;
    }
    if (staged.length) {
      const msg = typeof a.m === "string" ? a.m : `studio(${holder}): stage update`;
      const c = git(["commit", "-m", msg]);
      if (c.status !== 0) die("SYNC_COMMIT", (c.stderr || c.stdout || "").trim().split("\n")[0], "fix the problem git reports and retry");
      console.log(`✓ committed ${staged.length} file(s): ${msg}`);
    }
    const p1 = git(["pull", "--ff-only", "origin", branch]);
    if (p1.status !== 0) die("SYNC_DIVERGED", "origin has new commits that do not fast-forward", "`node studio.mjs sync pull` after committing, or ask the owner; never force-push");
    const p = git(["push", "origin", `HEAD:${branch}`]);
    if (p.status !== 0) die("SYNC_PUSH", (p.stderr || "").trim().split("\n").slice(-1)[0], "retry `node studio.mjs sync pull` then push again");
    console.log("✓ pushed. Other models see it after `node studio.mjs sync pull`.");
    return true;
  }
  die("SYNC_MODE", `unknown mode "${mode}"`, "use: sync | sync pull | sync push --yes");
}
