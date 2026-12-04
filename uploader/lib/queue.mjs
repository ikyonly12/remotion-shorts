// JSON-file job queue with atomic writes, single-worker lock and idempotent per-platform targets.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { readJson, writeJsonAtomic } from "./util.mjs";

export const STALE_LOCK_MS = 30 * 60e3;

export class Queue {
  constructor(dir) {
    this.dir = dir;
    this.file = path.join(dir, "queue.json");
    this.lockFile = path.join(dir, "queue.lock");
  }
  load() { return readJson(this.file, { version: 1, jobs: [] }); }
  save(q) { writeJsonAtomic(this.file, q); }
  mutate(fn) { const q = this.load(); const r = fn(q); this.save(q); return r; }

  add(job) {
    return this.mutate((q) => {
      const dupe = q.jobs.find((j) => j.sha256 === job.sha256 && j.channel === job.channel && !["cancelled"].includes(j.status));
      if (dupe) throw new Error(`[DUPLICATE_VIDEO] same file already queued for ${job.channel} as job ${dupe.id} (${dupe.status})`);
      const full = { id: crypto.randomBytes(4).toString("hex"), createdAt: new Date().toISOString(), status: "queued", ...job };
      q.jobs.push(full);
      return full;
    });
  }
  get(id) { return this.load().jobs.find((j) => j.id === id); }
  update(id, fn) { return this.mutate((q) => { const j = q.jobs.find((x) => x.id === id); if (!j) throw new Error(`no job ${id}`); fn(j); return j; }); }

  /** Jobs that have at least one target due (pending / retry-eligible) and whose slot has arrived. */
  due(nowMs = Date.now()) {
    return this.load().jobs.filter((j) =>
      ["queued", "partial", "running"].includes(j.status) && Date.parse(j.scheduledAt) <= nowMs &&
      j.targets.some((t) => ["pending", "failed_retry"].includes(t.status) && (!t.nextAttemptAt || Date.parse(t.nextAttemptAt) <= nowMs)));
  }

  /** Cooperative single-worker lock. Throws when another live worker holds it. */
  acquire(nowMs = Date.now()) {
    fs.mkdirSync(this.dir, { recursive: true });
    if (fs.existsSync(this.lockFile)) {
      const l = readJson(this.lockFile, {});
      if (nowMs - (l.at ?? 0) < STALE_LOCK_MS) throw new Error(`[WORKER_LOCKED] another worker (pid ${l.pid}) is active; stale after ${STALE_LOCK_MS / 60e3} min`);
    }
    fs.writeFileSync(this.lockFile, JSON.stringify({ pid: process.pid, at: nowMs }));
  }
  heartbeat(nowMs = Date.now()) { fs.writeFileSync(this.lockFile, JSON.stringify({ pid: process.pid, at: nowMs })); }
  release() { try { fs.unlinkSync(this.lockFile); } catch { /* already gone */ } }
}

export function summarize(job) {
  const t = job.targets;
  if (t.every((x) => x.status === "published")) return "done";
  if (t.every((x) => ["published", "failed", "skipped"].includes(x.status))) return t.some((x) => x.status === "published") ? "partial_failed" : "failed";
  if (t.some((x) => x.status === "published")) return "partial";
  return "queued";
}
