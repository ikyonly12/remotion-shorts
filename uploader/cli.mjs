#!/usr/bin/env node
// Auto-uploader CLI. Official platform APIs only (YouTube Data API, TikTok Content Posting API, Instagram Graph API,
// Facebook Page Reels API). DRY-RUN by default: nothing leaves the machine unless you pass --publish.
//
//   node uploader/cli.mjs channels
//   node uploader/cli.mjs enqueue --channel kota.neon --slug my-episode [--at "2026-12-07 19:30"] [--platforms youtube_shorts,tiktok] [--title ..] [--hook ..]
//   node uploader/cli.mjs list | status <id> | cancel <id> | retry <id> [platform]
//   node uploader/cli.mjs doctor                 # which accounts have credentials, ffprobe present, etc.
//   node uploader/cli.mjs run [--publish] [--watch [--every 60]]
//   node uploader/cli.mjs serve [--port 8787]    # local dashboard
//   node uploader/cli.mjs auth-youtube <ACCOUNT_REF>
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { Queue } from "./lib/queue.mjs";
import { buildJob } from "./lib/enqueue.mjs";
import { runDue, missingEnv } from "./lib/worker.mjs";
import { loadEnvFile, readJson, sleep, writeJsonAtomic } from "./lib/util.mjs";
import { PLATFORMS } from "./lib/platforms/index.mjs";
import { startServer } from "./server.mjs";
import { authYoutube } from "./lib/auth_youtube.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const STATE = path.join(HERE, "state");
const ENV_FILE = path.join(HERE, ".env.uploader");
loadEnvFile(ENV_FILE); // NOTE: deliberately does NOT read the repo-root .env (that holds the ElevenLabs key)
const channels = readJson(path.join(ROOT, "config", "channels.json"), { channels: [] }).channels;
const queue = new Queue(STATE);

const argv = process.argv.slice(2);
const cmd = argv[0];
const opt = (n) => { const i = argv.indexOf(`--${n}`); return i >= 0 ? argv[i + 1] : undefined; };
const flag = (n) => argv.includes(`--${n}`);

const tokenFile = path.join(STATE, "tokens.json");
const tokens = { data: readJson(tokenFile, {}), get(k) { return this.data[k]; }, set(k, v) { this.data[k] = v; writeJsonAtomic(tokenFile, this.data); } };

async function main() {
  switch (cmd) {
    case "channels":
      for (const c of channels) console.log(`${c.id.padEnd(16)} ${c.handle.padEnd(16)} ${c.publish.platforms.map((p) => p.platform).join(", ")}  slots ${c.publish.slots.join("/")} ${c.publish.timezone}  privacy=${c.publish.privacy}`);
      return;
    case "doctor": {
      const ff = spawnSync("ffprobe", ["-version"], { encoding: "utf8" });
      console.log(`ffprobe: ${ff.status === 0 ? "ok" : "MISSING (media will only get the size check)"}`);
      console.log(`env file: ${fs.existsSync(ENV_FILE) ? ENV_FILE : "none yet (copy uploader/.env.example)"}`);
      for (const c of channels) for (const p of c.publish.platforms) {
        const miss = missingEnv(p.platform, p.account_ref, process.env);
        console.log(`${miss.length ? "✗" : "✓"} ${c.id.padEnd(15)} ${p.platform.padEnd(16)} ${miss.length ? "missing " + miss.join(", ") : "credentials present"}`);
      }
      return;
    }
    case "enqueue": {
      const job = await buildJob({ root: ROOT, queue, channels, opts: { channel: opt("channel"), slug: opt("slug"), file: opt("file"), title: opt("title"), hook: opt("hook"), at: opt("at"), platforms: opt("platforms"), tags: opt("tags") } });
      const saved = queue.add(job);
      console.log(`queued ${saved.id}: [${saved.channel}] "${saved.title}" at ${saved.scheduledAt} → ${saved.targets.map((t) => t.platform).join(", ")}`);
      return;
    }
    case "list":
      for (const j of queue.load().jobs) console.log(`${j.id}  ${j.status.padEnd(14)} ${j.scheduledAt.slice(0, 16)}Z  ${j.channel.padEnd(15)} ${j.title.slice(0, 50)}  [${j.targets.map((t) => `${t.platform}:${t.status}`).join(" ")}]`);
      return;
    case "status": {
      const j = queue.get(argv[1]);
      if (!j) throw new Error("no such job");
      console.log(JSON.stringify({ ...j, media: { ...j.media, file: path.basename(j.media.file) } }, null, 2));
      return;
    }
    case "cancel":
      queue.update(argv[1], (j) => { j.status = "cancelled"; j.targets.forEach((t) => { if (["pending", "failed_retry"].includes(t.status)) t.status = "skipped"; }); });
      console.log("cancelled");
      return;
    case "retry":
      queue.update(argv[1], (j) => {
        for (const t of j.targets) if ((!argv[2] || t.platform === argv[2]) && ["failed", "skipped"].includes(t.status)) { t.status = "pending"; t.attempts = 0; t.nextAttemptAt = null; t.error = null; }
        j.status = "queued";
      });
      console.log("re-queued (verify on the platform first if the failure was [INTERRUPTED])");
      return;
    case "run": {
      const dryRun = !flag("publish");
      queue.acquire();
      try {
        const once = async () => {
          queue.heartbeat();
          const res = await runDue({ queue, channels, env: process.env, fetch, sleep, dryRun, tokens, sink: (l) => console.log("  " + l) });
          console.log(`[${new Date().toISOString()}] ${dryRun ? "DRY-RUN (pass --publish to really upload) " : ""}processed ${res.length} target(s)`);
        };
        if (flag("watch")) { const every = Number(opt("every") ?? 60); for (;;) { await once(); await sleep(every * 1000); } }
        else await once();
      } finally { queue.release(); }
      return;
    }
    case "serve": {
      await startServer({ queue, port: Number(opt("port") ?? 8787) });
      return new Promise(() => {});
    }
    case "auth-youtube": {
      const ref = argv[1];
      if (!ref) throw new Error("usage: auth-youtube <ACCOUNT_REF e.g. KOTA_NEON_YT>");
      await authYoutube({ ref, env: process.env, envFile: ENV_FILE });
      return;
    }
    default:
      console.log(fs.readFileSync(fileURLToPath(import.meta.url), "utf8").split("\n").slice(1, 14).join("\n").replace(/^\/\/ ?/gm, ""));
  }
}
main().catch((e) => { console.error(`error: ${e.message}`); process.exit(1); });
export { PLATFORMS };
