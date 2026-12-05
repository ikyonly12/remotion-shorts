// `node studio.mjs selftest`: proves the production machine works end to end WITHOUT touching
// your real data. It copies the studio (no node_modules) to a temp folder and drives the real
// CLI through a whole arc: three models claim three lanes at once, an episode cannot start
// before its votes, votes decide the branch, close applies canon, day 7 completes the arc.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { spawnSync } from "node:child_process";
import { P } from "../lib/paths.mjs";
import { readJsonOrNull, writeJson } from "../lib/json.mjs";

const COPY = ["AGENTS.md", "CLAUDE.md", "GEMINI.md", ".cursorrules", "canon", "content", "library", "studio", "previz", "studio.mjs", "package.json"];

function copyDir(src, dst) {
  fs.mkdirSync(dst, { recursive: true });
  for (const e of fs.readdirSync(src, { withFileTypes: true })) {
    if (e.name === "node_modules" || e.name === "__pycache__" || e.name === "renders") continue;
    const s = path.join(src, e.name);
    const d = path.join(dst, e.name);
    if (e.isDirectory()) copyDir(s, d);
    else fs.copyFileSync(s, d);
  }
}

export function selftest() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "dbk-selftest-"));
  for (const item of COPY) {
    const s = path.join(P.root, item);
    if (!fs.existsSync(s)) continue;
    if (fs.statSync(s).isDirectory()) copyDir(s, path.join(tmp, item));
    else fs.copyFileSync(s, path.join(tmp, item));
  }
  // a clean slate: no episodes, no claims, no votes, no ledger, progress reset
  for (const d of ["content/episodes", "canon/claims", "canon/votes", "canon/ledger"]) {
    fs.rmSync(path.join(tmp, d), { recursive: true, force: true });
    fs.mkdirSync(path.join(tmp, d), { recursive: true });
  }
  const run = (...a) => spawnSync("node", ["studio.mjs", ...a], { cwd: tmp, encoding: "utf8" });
  let pass = 0;
  const fails = [];
  const check = (name, cond, info = "") => {
    if (cond) pass++;
    else fails.push(`${name}${info ? ` — ${info}` : ""}`);
  };
  const out = (r) => (r.stdout || "") + (r.stderr || "");

  const sched = readJsonOrNull(path.join(tmp, "canon", "schedule.json"));
  const lanes = Object.values(sched.cohorts[0].lanes);
  for (const id of lanes) {
    const a = readJsonOrNull(path.join(tmp, "content/arcs", id, "arc.json"));
    const pg = readJsonOrNull(path.join(tmp, "content/characters", a.lead, "progress.json"));
    pg.last_episode = 0;
    pg.decisions = [];
    pg.milestones.forEach((m) => ((m.status = "pending"), (m.episode = null)));
    writeJson(path.join(tmp, "content/characters", a.lead, "progress.json"), pg);
  }

  // 1. three models, three different lanes at the same time
  const holders = ["model-a", "model-b", "model-c"];
  const taken = holders.map((h) => out(run("claim", "--holder", h)));
  const arcsTaken = taken.map((t) => /CLAIMED (\S+) episode 1/.exec(t)?.[1]);
  check("three models claim three different lanes", new Set(arcsTaken).size === 3, JSON.stringify(arcsTaken));
  check("a fourth model finds nothing to claim", /NOTHING_TO_CLAIM/.test(out(run("claim", "--holder", "model-d"))));
  check("an episode held by someone else cannot be claimed", /CLAIMED\]/.test(out(run("claim", "--holder", "model-d", "--arc", lanes[0], "--episode", "1"))));

  // 2. walk one arc (lane 1) through 7 days; the other two stay claimed on day 1
  const arcId = arcsTaken[0];
  const holder = "model-a";
  const arc = readJsonOrNull(path.join(tmp, "content/arcs", arcId, "arc.json"));
  const plan = readJsonOrNull(path.join(tmp, "content/arcs", arcId, "plan.json"));
  for (let n = 1; n <= 7; n++) {
    if (n > 1) {
      const blocked = out(run("claim", "--holder", holder, "--arc", arcId, "--episode", String(n)));
      check(`day ${n} is locked until the previous vote`, /NOT_READY|needs_votes/.test(blocked), blocked.split("\n")[0]);
      // vote: day n-1 had comments favouring the non-default option (B) on odd days, A on even days
      const prevDay = plan.spine[n - 2];
      const want = n % 2 === 0 ? "B" : "A";
      const comments = [];
      for (let i = 0; i < 3; i++) comments.push({ author: `u${i}`, text: want });
      comments.push({ author: "u0", text: want === "A" ? "B" : "A" }); // a repeat voter must be ignored
      comments.push({ author: "spam", text: "kerennn banget videonya" });
      fs.writeFileSync(path.join(tmp, "comments.json"), JSON.stringify(comments));
      const v = out(run("vote", "--arc", arcId, "--comments", "comments.json"));
      check(`day ${n - 1} vote counts one vote per account`, new RegExp(`${want} "`).test(v) && /A 3|B 3/.test(v), v.split("\n")[0]);
      const label = prevDay.decision.options.find((o) => o.key === want).label;
      check(`vote picks the winner's label (${want})`, v.includes(label), v.split("\n")[0]);
      const c = out(run("claim", "--holder", holder, "--arc", arcId, "--episode", String(n)));
      check(`day ${n} unlocks after the vote`, /CLAIMED/.test(c), c.split("\n")[0]);
    }
    const epDir = path.join(tmp, "content/episodes", arcId, `${String(n).padStart(2, "0")}-${plan.spine[n - 1].slug}`);
    check(`day ${n} folder has BRIEF.md and a draft`, fs.existsSync(path.join(epDir, "BRIEF.md")) && fs.existsSync(path.join(epDir, "episode.draft.json")));
    if (n > 1) {
      const brief = fs.readFileSync(path.join(epDir, "BRIEF.md"), "utf8");
      const want = n % 2 === 0 ? "B" : "A";
      check(`day ${n} BRIEF states what viewers chose`, brief.includes(`viewers chose ${want}`), brief.split("\n").find((l) => l.includes("viewers chose")) ?? "missing");
    }
    // write episode.json from the draft: replace every TODO
    const draft = readJsonOrNull(path.join(epDir, "episode.draft.json"));
    const text = JSON.stringify(draft).replace(/"TODO[^"]*"/g, '"isi selftest"');
    const ep = JSON.parse(text);
    ep.hook = { action: ep.hook.action.length >= 5 ? ep.hook.action : "adegan pembuka selftest", card: "Kartu uji" };
    ep.beats = [1, 2, 3].map((i) => ({ speaker: arc.lead, line: `baris uji ${i}`, emotion: "calm" }));
    ep.canon_updates.summary = `Hari ${n} selesai dalam uji mesin otomatis`;
    ep.canon_updates.situation = "kondisi akhir hari uji";
    if (ep.ending.type === "finale") ep.ending.finale.choices_recap = "ringkasan pilihan penonton selama enam hari";
    writeJson(path.join(epDir, "episode.json"), ep);
    const g = out(run("gate", "schema", "story-format", "plan"));
    check(`day ${n} episode.json passes the gates`, /ALL GATES PASS/.test(g), g.split("\n").filter((l) => l.includes("✗")).slice(0, 2).join(" | "));
    const closeEarly = out(run("close", "--holder", holder, "--arc", arcId, "--episode", String(n)));
    check(`day ${n} cannot close before voice/shots/mix/compile/render`, /CLOSE_STAGE_MISSING/.test(closeEarly), closeEarly.split("\n")[0]);
    for (const f of ["voice/words.json", "qa/shots.ok", "audio/master.m4a", "build/timeline.json", "qa/render.ok"]) {
      fs.mkdirSync(path.join(epDir, path.dirname(f)), { recursive: true });
      fs.writeFileSync(path.join(epDir, f), "{}");
    }
    const nx = out(run("next", "--holder", holder));
    check(`day ${n} next points at close`, /close/.test(nx), nx.split("\n")[0]);
    const cl = out(run("close", "--holder", holder, "--arc", arcId, "--episode", String(n)));
    check(`day ${n} closes`, /closed .* ep \d\/7/.test(cl), cl.split("\n")[0]);
  }
  const done = readJsonOrNull(path.join(tmp, "content/arcs", arcId, "arc.json"));
  check("arc is completed after day 7", done.status === "completed");
  const pg = readJsonOrNull(path.join(tmp, "content/characters", arc.lead, "progress.json"));
  check("every milestone is done after day 7", pg.milestones.every((m) => m.status === "done"), JSON.stringify(pg.milestones.map((m) => m.status)));
  check("six viewer decisions are recorded", pg.decisions.length === 6, String(pg.decisions.length));
  check("the finished arc yields no more work", /ARC FINISHED/.test(out(run("board"))));
  const gates = out(run("gates"));
  check("all gates pass on the finished arc", /ALL GATES PASS/.test(gates) || !/ ✗ /.test(gates.replace(/PROP_NOT_DRAWN|CONTAINER_NOT_DRAWN/g, "")), gates.split("\n").filter((l) => l.includes("✗")).slice(0, 3).join(" | "));
  // one tempo per story: the same storyboard that is fine for a funny arc must fail for a sad one, and the reverse
  const probe = `
    import { checkTempo } from ${JSON.stringify(pathToFileURL(path.join(tmp, "studio/lib/tempo.mjs")).href)};
    const ep = { beats: [{ speaker: "narrator", line: "a", emotion: "sad" }, { speaker: "x", line: "b", emotion: "sad" }] };
    const words = { beats: [{ start: 0, end: 3.2 }, { start: 3.4, end: 6.6 }] };
    const mk = (extra, mood) => ({ audio: { mood }, shots: [{ title: "s", lines: [0], items: [], ...extra }, { title: "t", lines: [1], items: [{ type: "actor", who: "x", expr: "happy" }] }] });
    const codes = (genre, extra, mood) => checkTempo({ genre }, ep, mk(extra, mood), words).map((p) => p.code).join(",");
    const fastCam = { camera: { zoom: 1, center: [540, 960] }, camera_to: { zoom: 1.4, center: [540, 960], ease: "linear" } };
    console.log(JSON.stringify({ sadFast: codes("haru", fastCam, "sad"), funnyFast: codes("konyol", fastCam, "happy"), sadMusic: codes("haru", {}, "excited"), funnyMusic: codes("konyol", {}, "sad") }));`;
  const pr = spawnSync(process.execPath, ["--input-type=module", "-e", probe], { encoding: "utf8" });
  let tp = {};
  try { tp = JSON.parse(pr.stdout.trim().split("\n").pop()); } catch { /* reported below */ }
  check("tempo: a fast whip-zoom with a linear ease fails a sad story", /T_CAM_ZOOM_FAST/.test(tp.sadFast ?? "") && /T_EASE/.test(tp.sadFast ?? ""), pr.stderr.slice(0, 200) || tp.sadFast);
  check("tempo: the same camera move passes the zoom-speed rule in a silly story", !/T_CAM_ZOOM_FAST/.test(tp.funnyFast ?? "T_CAM_ZOOM_FAST"), tp.funnyFast);
  check("tempo: a sad story refuses upbeat music, a silly one refuses sad music", /T_MUSIC_MOOD/.test(tp.sadMusic ?? "") && /T_MUSIC_MOOD/.test(tp.funnyMusic ?? ""), `${tp.sadMusic} | ${tp.funnyMusic}`);
  check("tempo: a happy face on a sad line fails", /T_EXPR_AGAINST/.test(tp.sadFast ?? ""), tp.sadFast);
  fs.rmSync(tmp, { recursive: true, force: true });

  console.log(`\nselftest: ${pass} checks passed, ${fails.length} failed`);
  for (const f of fails) console.log(`  ✗ ${f}`);
  return fails.length === 0;
}
