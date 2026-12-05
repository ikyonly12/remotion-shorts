// Upload worker: processes due jobs, one platform target at a time, idempotently.
//  - a target already `published` is NEVER uploaded again
//  - network failures / 429 / 5xx retry with backoff (max 5); auth/validation errors fail immediately
//  - a target left `uploading` by a crash is marked failed [INTERRUPTED] (never auto-retried: it may already be live)
//  - dry-run (default) validates + renders captions and touches NO network
import { PLATFORMS } from "./platforms/index.mjs";
import { buildForPlatform } from "./captions.mjs";
import { validateMedia } from "./media.mjs";
import { makeLogger, HttpError } from "./util.mjs";
import { summarize } from "./queue.mjs";

export const BACKOFF_MS = [2 * 60e3, 10 * 60e3, 60 * 60e3, 6 * 3600e3];
export const MAX_ATTEMPTS = 5;

export function missingEnv(platform, ref, env) {
  return PLATFORMS[platform].requiredEnv(ref).filter((k) => !env[k]);
}

export function recoverInterrupted(queue, nowMs = Date.now(), staleMs = 10 * 60e3) {
  let n = 0;
  queue.mutate((q) => {
    for (const j of q.jobs) for (const t of j.targets) {
      if (t.status === "uploading" && nowMs - Date.parse(t.startedAt ?? 0) > staleMs) {
        t.status = "failed"; t.error = "[INTERRUPTED] worker stopped mid-upload — check the platform for a live post, then `retry`"; n++;
      }
    }
    for (const j of q.jobs) if (j.status !== "cancelled") j.status = summarize(j) === "queued" ? j.status : summarize(j);
  });
  return n;
}

export async function runDue({ queue, channels, env, fetch, sleep, nowMs = Date.now(), dryRun = true, tokens, sink }) {
  const results = [];
  recoverInterrupted(queue, nowMs);
  for (const due of queue.due(nowMs)) {
    const channel = channels.find((c) => c.id === due.channel);
    queue.update(due.id, (j) => { j.status = "running"; });
    for (const t0 of due.targets) {
      const cur = () => queue.get(due.id).targets.find((x) => x.platform === t0.platform && x.account_ref === t0.account_ref);
      const t = cur();
      if (!["pending", "failed_retry"].includes(t.status)) continue;
      if (t.nextAttemptAt && Date.parse(t.nextAttemptAt) > nowMs) continue;
      const adapter = PLATFORMS[t.platform];
      const secretVals = adapter.requiredEnv(t.account_ref).map((k) => env[k]).filter(Boolean);
      const log = makeLogger(secretVals, sink ?? (() => {}));
      const setT = (fn) => queue.update(due.id, (j) => { fn(j.targets.find((x) => x.platform === t.platform && x.account_ref === t.account_ref)); });
      const finish = (patch) => { setT((x) => Object.assign(x, patch, { log: log.lines.slice(-20) })); queue.update(due.id, (j) => { j.status = summarize(j); }); };

      const miss = missingEnv(t.platform, t.account_ref, env);
      if (miss.length && dryRun) { log(`DRY-RUN ${t.platform}/${t.account_ref}: WOULD FAIL [MISSING_CREDENTIALS] ${miss.join(", ")} — target stays pending`); setT((x) => { x.lastDryRun = new Date(nowMs).toISOString(); }); results.push([due.id, t.platform, "dry-run"]); continue; }
      if (miss.length) { log(`[MISSING_CREDENTIALS] set ${miss.join(", ")}`); finish({ status: "failed", error: `[MISSING_CREDENTIALS] ${miss.join(", ")}` }); results.push([due.id, t.platform, "failed"]); continue; }
      const problems = validateMedia(due.media, t.platform);
      if (problems.length && dryRun) { log(`DRY-RUN ${t.platform}/${t.account_ref}: WOULD FAIL [MEDIA_INVALID] ${problems.join("; ")} — target stays pending`); setT((x) => { x.lastDryRun = new Date(nowMs).toISOString(); }); results.push([due.id, t.platform, "dry-run"]); continue; }
      if (problems.length) { log(`[MEDIA_INVALID] ${problems.join("; ")}`); finish({ status: "failed", error: `[MEDIA_INVALID] ${problems.join("; ")}` }); results.push([due.id, t.platform, "failed"]); continue; }

      const post = buildForPlatform(t.platform, channel, { title: due.title, hook: due.hook, extraTags: due.extraTags ?? [] });
      if (dryRun) {
        log(`DRY-RUN ${t.platform}/${t.account_ref}: "${post.title}" — ${post.caption.length} chars caption, ${(due.media.size / 1e6).toFixed(1)} MB (no network)`);
        setT((x) => { x.lastDryRun = new Date(nowMs).toISOString(); });
        results.push([due.id, t.platform, "dry-run"]);
        continue;
      }
      setT((x) => { x.status = "uploading"; x.startedAt = new Date(nowMs).toISOString(); x.attempts = (x.attempts ?? 0) + 1; });
      try {
        const r = await adapter.publish({ job: due, target: t, media: due.media, fetch, env, log, post, sleep, tokens });
        log(`published ${t.platform}: ${r.url ?? r.remoteId}${r.note ? ` (${r.note})` : ""}`);
        finish({ status: "published", remoteId: r.remoteId, url: r.url ?? null, publishedAt: new Date().toISOString(), error: null });
        results.push([due.id, t.platform, "published"]);
      } catch (e) {
        const attempts = cur().attempts;
        const retry = e instanceof HttpError && e.retryable && attempts < MAX_ATTEMPTS;
        const msg = log.redact(e.message);
        log(`FAILED ${t.platform}: ${msg}${retry ? ` — retry #${attempts} scheduled` : ""}`);
        finish({ status: retry ? "failed_retry" : "failed", error: msg, nextAttemptAt: retry ? new Date(nowMs + BACKOFF_MS[Math.min(attempts - 1, BACKOFF_MS.length - 1)]).toISOString() : null });
        results.push([due.id, t.platform, retry ? "retry" : "failed"]);
      }
    }
    queue.update(due.id, (j) => { if (j.status === "running") j.status = summarize(j); });
  }
  return results;
}
