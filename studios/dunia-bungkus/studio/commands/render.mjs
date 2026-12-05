// `node studio.mjs render [--arc <id> --episode <N>]`        dispatch the cloud render
// `node studio.mjs render --fetch [<run-id>]`                 download, verify, write qa/render.ok
// `node studio.mjs render --status`                           where is the run
// Rendering is CLOUD ONLY (GitHub Actions, 16 shards). Nothing is rendered on this machine.
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { P } from "../lib/paths.mjs";
import { parseArgs, holderOf } from "../lib/args.mjs";
import { die } from "../lib/report.mjs";
import { writeJson, readJsonOrNull } from "../lib/json.mjs";
import { resolveUnit } from "../lib/ops.mjs";
import { epFiles, findEpisode } from "../lib/storyboard.mjs";

const WORKFLOW = "studio-dunia-bungkus-render.yml";
const run = (cmd, a, opts = {}) => spawnSync(cmd, a, { encoding: "utf8", cwd: P.root, ...opts });
const gh = (a) => run("gh", a);

function ffprobe(file) {
  const r = spawnSync("ffprobe", ["-v", "error", "-print_format", "json", "-show_streams", "-show_format", file], { encoding: "utf8" });
  return r.status === 0 ? JSON.parse(r.stdout) : null;
}

export function render(argv) {
  const args = parseArgs(argv, ["fetch", "status", "force"]);
  const r = resolveUnit(args, holderOf(args));
  if (r.error) die("RENDER_NONE", r.error, r.fix);
  const ep = findEpisode(r.arc, r.n);
  if (!ep) die("RENDER_NO_EPISODE", `${r.arc} ep ${r.n} has no folder`, "claim it first");
  const f = epFiles(ep);
  const epRel = path.relative(P.root, f.dir).split(path.sep).join("/");
  const runFile = path.join(f.dir, "build", "render_run.json");

  if (args.fetch || args.status) {
    const saved = readJsonOrNull(runFile);
    const id = typeof args.fetch === "string" ? args.fetch : typeof args.status === "string" ? args.status : saved?.run_id;
    if (!id) die("RENDER_NO_RUN", "no render run recorded for this episode", "dispatch first: node studio.mjs render");
    const v = gh(["run", "view", String(id), "--json", "status,conclusion,url"]);
    if (v.status !== 0) die("RENDER_GH", v.stderr.trim() || "gh run view failed", "is `gh` installed and logged in? `gh auth status`");
    const info = JSON.parse(v.stdout);
    console.log(`run ${id}: ${info.status}${info.conclusion ? ` / ${info.conclusion}` : ""}  ${info.url}`);
    if (args.status) return true;
    if (info.status !== "completed") die("RENDER_NOT_DONE", "the run has not finished", `wait, then re-run: node studio.mjs render --fetch ${id}   (watch: gh run watch ${id})`);
    if (info.conclusion !== "success") die("RENDER_FAILED", `run concluded "${info.conclusion}"`, `read the log: gh run view ${id} --log-failed   (fix the cause, then dispatch again)`);
    const tmp = path.join(P.out, `.fetch-${id}`);
    fs.rmSync(tmp, { recursive: true, force: true });
    fs.mkdirSync(tmp, { recursive: true });
    const d = gh(["run", "download", String(id), "-n", "dbk-final", "-D", tmp]);
    if (d.status !== 0) die("RENDER_DOWNLOAD", d.stderr.trim(), "the artifact expires after 7 days; dispatch again if it is gone");
    const got = fs.readdirSync(tmp).find((x) => x.endsWith(".mp4"));
    if (!got) die("RENDER_NO_MP4", "the artifact has no mp4", "re-dispatch");
    fs.mkdirSync(path.dirname(f.mp4), { recursive: true });
    fs.copyFileSync(path.join(tmp, got), f.mp4);
    fs.rmSync(tmp, { recursive: true, force: true });
    return verify(f, ep, id);
  }

  // ---------------------------------------------------------------- dispatch
  if (!fs.existsSync(f.timeline)) die("RENDER_NO_TIMELINE", "build/timeline.json is missing", "node studio.mjs compile");
  if (!fs.existsSync(f.master)) die("RENDER_NO_AUDIO", "audio/master.m4a is missing", "node studio.mjs mix");
  if (fs.statSync(f.master).mtimeMs < fs.statSync(f.timeline).mtimeMs) die("RENDER_STALE_AUDIO", "the timeline is newer than the audio (it changed after the mix)", "node studio.mjs mix");
  const tracked = run("git", ["ls-files", "--error-unmatch", "--", `:/.github/workflows/${WORKFLOW}`]);
  if (tracked.status !== 0) die("RENDER_WORKFLOW_NOT_COMMITTED", `.github/workflows/${WORKFLOW} is not committed`, "commit and push the workflow files (repo root .github/) once; `sync push` only carries the studio folder");
  const dirty = run("git", ["status", "--porcelain", "--", f.dir]).stdout.trim();
  if (dirty) die("RENDER_NOT_PUSHED", "the episode folder has uncommitted changes; the cloud only sees what is pushed", "node studio.mjs sync push --yes");
  const branch = run("git", ["rev-parse", "--abbrev-ref", "HEAD"]).stdout.trim();
  const ahead = run("git", ["rev-list", "--count", `origin/${branch}..HEAD`]);
  if (ahead.status !== 0 || Number(ahead.stdout.trim()) > 0) die("RENDER_NOT_PUSHED", `local commits are not on origin/${branch}`, "node studio.mjs sync push --yes");

  const recent = gh(["run", "list", "--limit", "20", "--json", "databaseId,status,workflowName,displayTitle"]);
  if (recent.status !== 0) die("RENDER_GH", recent.stderr.trim() || "gh run list failed", "is `gh` installed and logged in? `gh auth status`");
  const busy = JSON.parse(recent.stdout).filter((x) => (x.status === "in_progress" || x.status === "queued") && /render/i.test(x.workflowName));
  if (busy.length && !args.force) die("RENDER_BUSY", `a render is already running: ${busy.map((b) => `${b.workflowName} #${b.databaseId}`).join(", ")}`, "wait for it (renders queue anyway, but never stack heavy renders on a peer's run); `--force` overrides");

  const outName = `${r.arc}-${String(r.n).padStart(2, "0")}.mp4`;
  const d = gh(["workflow", "run", WORKFLOW, "--ref", branch, "-f", `episode_dir=${epRel}`, "-f", "shards=16", "-f", `out_name=${outName}`]);
  if (d.status !== 0) die("RENDER_DISPATCH", d.stderr.trim(), `the workflow must exist on branch ${branch} at GitHub`);
  let id = null;
  for (let i = 0; i < 6 && !id; i++) {
    spawnSync(process.platform === "win32" ? "powershell" : "sleep", process.platform === "win32" ? ["-NoProfile", "-Command", "Start-Sleep 3"] : ["3"]);
    const l = gh(["run", "list", "--workflow", WORKFLOW, "--limit", "1", "--json", "databaseId,createdAt,status"]);
    const j = l.status === 0 ? JSON.parse(l.stdout)[0] : null;
    if (j && Date.now() - Date.parse(j.createdAt) < 90e3) id = j.databaseId;
  }
  writeJson(runFile, { run_id: id, dispatched: new Date().toISOString(), out_name: outName });
  console.log(`✓ render dispatched${id ? ` (run ${id})` : " (run id not found yet: `gh run list --workflow " + WORKFLOW + "`)"}`);
  console.log(`  watch:  gh run watch ${id ?? "<id>"}`);
  console.log(`  then:   node studio.mjs render --fetch${id ? "" : " <run-id>"}`);
  return true;
}

function verify(f, ep, id) {
  const tl = readJsonOrNull(f.timeline);
  const p = ffprobe(f.mp4);
  const bad = [];
  if (!p) die("RENDER_PROBE", "ffprobe could not read the downloaded mp4", "install ffmpeg: node studio.mjs doctor");
  const v = p.streams.find((s) => s.codec_type === "video");
  const a = p.streams.find((s) => s.codec_type === "audio");
  const dur = Number(p.format.duration);
  const size = Number(p.format.size);
  if (!v || v.width !== 1080 || v.height !== 1920) bad.push(`size ${v?.width}x${v?.height}, need 1080x1920`);
  const [n, d] = (v?.r_frame_rate ?? "0/1").split("/").map(Number);
  if (Math.abs(n / d - 24) > 0.01) bad.push(`fps ${(n / d).toFixed(2)}, need 24`);
  if (Math.abs(dur - tl.duration_s) > 0.25) bad.push(`duration ${dur.toFixed(2)} s, timeline says ${tl.duration_s} s (a shard is missing or cut short)`);
  if (!a) bad.push("no audio stream");
  else if (Number(a.sample_rate) !== 48000) bad.push(`audio ${a.sample_rate} Hz, need 48000`);
  if (size > 55 * 1024 * 1024) bad.push(`file ${(size / 1048576).toFixed(1)} MB, limit 55 MB`);
  if ((size * 8) / dur > 7.0e6) bad.push(`bitrate ${((size * 8) / dur / 1e6).toFixed(1)} Mbps, limit 7.0`);
  if (bad.length) {
    console.log(`✗ the rendered mp4 failed the delivery check (${bad.length}):`);
    for (const b of bad) console.log(`  ✗ [RENDER_CHECK] ${b}`);
    console.log("  FIX: find the cause in the run log (gh run view --log-failed), fix it in the system, dispatch again");
    return false;
  }
  fs.mkdirSync(path.dirname(f.renderOk), { recursive: true });
  writeJson(f.renderOk, { run_id: id, mp4: path.relative(P.root, f.mp4).split(path.sep).join("/"), duration_s: +dur.toFixed(2), size_mb: +(size / 1048576).toFixed(1), checked: new Date().toISOString() });
  console.log(`✓ render OK: ${path.relative(P.root, f.mp4)}  ${dur.toFixed(1)} s, ${(size / 1048576).toFixed(1)} MB, 1080x1920 24 fps, audio 48 kHz`);
  console.log("  open the mp4 and watch it once, then: node studio.mjs close");
  return true;
}
