// Desktop-app service layer: everything the UI can do, with no Electron imports so it is unit-testable.
// The renderer never receives a secret value — getState() only says whether a field is set.
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { Queue } from "../../lib/queue.mjs";
import { buildJob } from "../../lib/enqueue.mjs";
import { runDue, recoverInterrupted, missingEnv } from "../../lib/worker.mjs";
import { authYoutube } from "../../lib/auth_youtube.mjs";
import { PLATFORMS } from "../../lib/platforms/index.mjs";
import { readJson, writeJsonAtomic, sleep } from "../../lib/util.mjs";

export const PLATFORM_LABEL = { youtube_shorts: "YouTube Shorts", tiktok: "TikTok", instagram_reels: "Instagram Reels", facebook_reels: "Facebook Reels" };

/** Credential fields per platform: env key = `${account_ref}_${suffix}`. `managed` = filled by the Connect button, not typed. */
export const FIELDS = {
  youtube_shorts: [
    { suffix: "CLIENT_ID", label: "Client ID (Google Cloud, tipe Desktop app)", secret: false },
    { suffix: "CLIENT_SECRET", label: "Client secret", secret: true },
    { suffix: "REFRESH_TOKEN", label: "Refresh token", secret: true, managed: true },
  ],
  tiktok: [
    { suffix: "ACCESS_TOKEN", label: "Access token (scope video.publish)", secret: true },
    { suffix: "CLIENT_KEY", label: "Client key (opsional, untuk auto-refresh)", secret: false, optional: true },
    { suffix: "CLIENT_SECRET", label: "Client secret (opsional)", secret: true, optional: true },
    { suffix: "REFRESH_TOKEN", label: "Refresh token (opsional)", secret: true, optional: true },
  ],
  instagram_reels: [
    { suffix: "USER_ID", label: "Instagram user ID (akun Professional)", secret: false },
    { suffix: "ACCESS_TOKEN", label: "Access token (instagram_content_publish)", secret: true },
  ],
  facebook_reels: [
    { suffix: "PAGE_ID", label: "Page ID", secret: false },
    { suffix: "PAGE_TOKEN", label: "Page access token (pages_manage_posts)", secret: true },
  ],
};

const VIDEO_EXT = new Set([".mp4", ".mov", ".m4v"]);
const PRIVACY = new Set(["private", "unlisted", "public"]);
const DEFAULT_SETTINGS = { publish: false, autostart: false };

export function createService({ root, userDir, vault, channels, fetchImpl = fetch, openExternal = async () => {}, now = () => Date.now() }) {
  const stateDir = path.join(userDir, "state");
  const queue = new Queue(stateDir);
  const settingsFile = path.join(userDir, "settings.json");
  let settings = { ...DEFAULT_SETTINGS, ...readJson(settingsFile, {}) };
  const logBuf = [];
  let busy = false, connecting = false, timer = null;
  let lastRun = null;
  let ffprobeOk = null;

  const log = (line) => {
    logBuf.push(`${new Date(now()).toLocaleTimeString("id-ID", { hour12: false })}  ${line}`);
    if (logBuf.length > 300) logBuf.splice(0, logBuf.length - 300);
  };

  const accountsOf = (channel) => channel.publish.platforms.map((p) => ({ ...p, fields: FIELDS[p.platform].map((f) => ({ ...f, key: `${p.account_ref}_${f.suffix}` })) }));
  const allowedKeys = new Map();
  for (const c of channels) for (const a of accountsOf(c)) for (const f of a.fields) allowedKeys.set(f.key, f);

  function isAlive(pid) { try { process.kill(pid, 0); return true; } catch { return false; } }
  function clearStaleLock() {
    const l = readJson(queue.lockFile, null);
    if (l && l.pid !== process.pid && !isAlive(l.pid)) queue.release();
  }

  function getState() {
    const vs = vault.status();
    const env = vs.ok ? vault.env() : {};
    if (ffprobeOk === null) ffprobeOk = spawnSync("ffprobe", ["-version"]).status === 0;
    return {
      dataDir: userDir,
      vault: vs,
      ffprobe: ffprobeOk,
      settings: { ...settings },
      lastRun,
      channels: channels.map((c) => ({
        id: c.id, display_name: c.display_name, handle: c.handle, niche: c.niche, language: c.language,
        privacy: c.publish.privacy, timezone: c.publish.timezone, slots: c.publish.slots,
        accounts: accountsOf(c).map((a) => {
          const missing = missingEnv(a.platform, a.account_ref, env);
          return {
            platform: a.platform, label: PLATFORM_LABEL[a.platform], account_ref: a.account_ref, ready: missing.length === 0 && vs.ok,
            missing: missing.map((k) => k.slice(a.account_ref.length + 1)),
            fields: a.fields.map((f) => ({ key: f.key, label: f.label, secret: f.secret, optional: Boolean(f.optional), managed: Boolean(f.managed), set: Boolean(env[f.key]), value: !f.secret && env[f.key] ? env[f.key] : "" })),
          };
        }),
      })),
    };
  }

  function setCredentials(values) {
    if (!vault.status().ok) throw new Error(vault.error);
    const entries = Object.entries(values ?? {});
    for (const [k, v] of entries) {
      const f = allowedKeys.get(k);
      if (!f) throw new Error(`[UNKNOWN_FIELD] ${k}`);
      if (f.managed) throw new Error(`[MANAGED_FIELD] ${k} diisi lewat tombol Hubungkan`);
      if (typeof v !== "string" || v.length > 4096) throw new Error(`[BAD_VALUE] ${k}`);
    }
    for (const [k, v] of entries) {
      const t = v.trim();
      if (t) vault.set(k, t); // an empty box means "leave unchanged"; use clearAccount() to delete
    }
    log(`kredensial disimpan (${entries.filter(([, v]) => v.trim()).length} field)`);
    return getState();
  }

  function clearAccount(accountRef) {
    const keys = [...allowedKeys.keys()].filter((k) => k.startsWith(`${accountRef}_`) && allowedKeys.get(k));
    if (!keys.length) throw new Error(`[UNKNOWN_ACCOUNT] ${accountRef}`);
    vault.delete(keys);
    log(`kredensial ${accountRef} dihapus`);
    return getState();
  }

  async function connectYoutube(accountRef) {
    const ok = channels.some((c) => c.publish.platforms.some((p) => p.platform === "youtube_shorts" && p.account_ref === accountRef));
    if (!ok) throw new Error(`[UNKNOWN_ACCOUNT] ${accountRef}`);
    if (connecting) throw new Error("proses penghubungan YouTube lain sedang berjalan");
    connecting = true;
    try {
      log(`menghubungkan YouTube ${accountRef}: browser akan terbuka, pilih akun/channel YouTube yang benar`);
      const token = await authYoutube({
        ref: accountRef, env: vault.env(), fetchImpl,
        log: () => {},
        openUrl: (url) => { if (!url.startsWith("https://accounts.google.com/")) throw new Error("unexpected OAuth host"); return openExternal(url); },
      });
      vault.set(`${accountRef}_REFRESH_TOKEN`, token);
      log(`YouTube ${accountRef} terhubung`);
      return getState();
    } finally { connecting = false; }
  }

  async function enqueue(o) {
    const channel = channels.find((c) => c.id === o?.channel);
    if (!channel) throw new Error("pilih channel");
    if (typeof o.file !== "string" || !VIDEO_EXT.has(path.extname(o.file).toLowerCase())) throw new Error("pilih file video (.mp4 / .mov / .m4v)");
    if (!fs.existsSync(o.file)) throw new Error("file video tidak ditemukan");
    const title = String(o.title ?? "").trim();
    if (!title) throw new Error("judul wajib diisi");
    if (title.length > 100) throw new Error("judul maksimal 100 karakter");
    const platforms = Array.isArray(o.platforms) && o.platforms.length ? o.platforms : channel.publish.platforms.map((p) => p.platform);
    const privacy = o.privacy ?? channel.publish.privacy;
    if (!PRIVACY.has(privacy)) throw new Error("privasi tidak valid");
    const job = await buildJob({
      root, queue, channels, nowMs: now(),
      opts: { channel: channel.id, file: o.file, title, hook: String(o.hook ?? ""), at: o.at || undefined, platforms: platforms.join(","), tags: o.tags ? String(o.tags) : undefined },
    });
    job.options.privacy = privacy;
    const saved = queue.add(job);
    log(`antrian baru ${saved.id}: "${saved.title}" → ${saved.targets.map((t) => PLATFORM_LABEL[t.platform]).join(", ")} @ ${saved.scheduledAt}`);
    return summarizeJob(saved);
  }

  const summarizeJob = (j) => ({
    id: j.id, title: j.title, channel: j.channel, scheduledAt: j.scheduledAt, status: j.status, privacy: j.options?.privacy,
    media: { name: path.basename(j.media.file), size: j.media.size, durationS: j.media.durationS },
    targets: j.targets.map((t) => ({ platform: t.platform, label: PLATFORM_LABEL[t.platform], status: t.status, attempts: t.attempts ?? 0, error: t.error ?? null, url: t.url ?? null, nextAttemptAt: t.nextAttemptAt ?? null, dryRun: Boolean(t.lastDryRun) })),
  });
  const listJobs = () => queue.load().jobs.map(summarizeJob).sort((a, b) => b.scheduledAt.localeCompare(a.scheduledAt));

  function cancel(id) {
    queue.update(id, (j) => { j.status = "cancelled"; j.targets.forEach((t) => { if (["pending", "failed_retry"].includes(t.status)) t.status = "skipped"; }); });
    log(`antrian ${id} dibatalkan`);
    return listJobs();
  }
  function retry(id, platform) {
    queue.update(id, (j) => {
      for (const t of j.targets) if ((!platform || t.platform === platform) && ["failed", "skipped"].includes(t.status)) { t.status = "pending"; t.attempts = 0; t.nextAttemptAt = null; t.error = null; t.lastDryRun = null; }
      j.status = "queued";
    });
    log(`antrian ${id} dijadwalkan ulang — cek dulu di platform apakah unggahan sebelumnya sempat tayang`);
    return listJobs();
  }

  function setSettings(patch) {
    for (const [k, v] of Object.entries(patch ?? {})) {
      if (!(k in DEFAULT_SETTINGS) || typeof v !== "boolean") throw new Error(`[BAD_SETTING] ${k}`);
      settings[k] = v;
    }
    writeJsonAtomic(settingsFile, settings);
    if ("publish" in (patch ?? {})) log(settings.publish ? "MODE LIVE aktif — video jatuh tempo akan diunggah sungguhan" : "kembali ke mode uji (dry-run)");
    return getState();
  }

  /** One worker pass. Dry-run passes are quiet: a job is dry-run once, not every minute (use force to repeat). */
  async function tick({ force = false } = {}) {
    if (busy) return { skipped: "busy" };
    if (!vault.status().ok) return { skipped: "vault" };
    const due = queue.due(now());
    const dry = !settings.publish;
    lastRun = { at: new Date(now()).toISOString(), dryRun: dry, processed: 0, skipped: null };
    if (!due.length) return { processed: 0 };
    const pending = (j) => j.targets.filter((t) => ["pending", "failed_retry"].includes(t.status));
    if (dry && !force && due.every((j) => pending(j).every((t) => t.lastDryRun))) return { processed: 0 };
    busy = true;
    try {
      clearStaleLock();
      try { queue.acquire(now()); } catch (e) { log(e.message); lastRun.skipped = "locked"; return { skipped: "locked" }; }
      try {
        const res = await runDue({ queue, channels, env: vault.env(), fetch: fetchImpl, sleep, nowMs: now(), dryRun: dry, tokens: vault.tokenStore, sink: log });
        lastRun.processed = res.length;
        return { processed: res.length };
      } catch (e) {
        log(`ERROR ${e.message}`);
        return { error: e.message };
      } finally { queue.release(); }
    } finally { busy = false; }
  }

  function start(everyMs = 60_000) {
    clearStaleLock();
    recoverInterrupted(queue, now());
    stop();
    timer = setInterval(() => { tick().catch((e) => log(`ERROR ${e.message}`)); }, everyMs);
    timer.unref?.();
    tick().catch((e) => log(`ERROR ${e.message}`));
  }
  function stop() { if (timer) clearInterval(timer); timer = null; }

  return { getState, setCredentials, clearAccount, connectYoutube, enqueue, listJobs, cancel, retry, setSettings, tick, start, stop, getLog: () => logBuf.slice(-200), queue };
}
