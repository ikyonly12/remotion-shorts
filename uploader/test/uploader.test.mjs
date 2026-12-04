import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import http from "node:http";
import { zonedToUtcMs, nextSlot, tzOffsetMs } from "../lib/schedule.mjs";
import { buildForPlatform, LIMITS } from "../lib/captions.mjs";
import { planChunks } from "../lib/http.mjs";
import { Queue } from "../lib/queue.mjs";
import { runDue, recoverInterrupted } from "../lib/worker.mjs";
import { startServer } from "../server.mjs";
import { buildAuthUrl, pkce } from "../lib/auth_youtube.mjs";
import { makeLogger } from "../lib/util.mjs";

const channelsAll = JSON.parse(fs.readFileSync(new URL("../../config/channels.json", import.meta.url), "utf8")).channels;
const ch = (id) => channelsAll.find((c) => c.id === id);
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), "uploader-"));
const mkVideo = (dir, mb) => { const f = path.join(dir, "v.mp4"); fs.writeFileSync(f, Buffer.alloc(Math.round(mb * 1024 * 1024), 7)); return f; };
const noSleep = async () => {};

/** Mock fetch: routes[] = [matcher(url, init) -> Response | undefined]; records every call. */
function mockFetch(routes) {
  const calls = [];
  const f = async (url, init = {}) => {
    calls.push({ url: String(url), init });
    for (const r of routes) { const res = await r(String(url), init, calls); if (res) return res; }
    return new Response("no route " + url, { status: 599 });
  };
  f.calls = calls;
  return f;
}
const json = (o, status = 200, headers = {}) => new Response(JSON.stringify(o), { status, headers: { "Content-Type": "application/json", ...headers } });

function jobFor(channelId, platforms, file, extra = {}) {
  const c = ch(channelId);
  const size = fs.statSync(file).size;
  return {
    slug: "t", channel: channelId, title: "Kenapa gorengan naik", hook: "Gorengan naik lima ratus.", extraTags: [],
    scheduledAt: new Date(Date.now() - 1000).toISOString(), sha256: Math.random().toString(16).slice(2),
    media: { file, size, width: null, height: null, durationS: null, probed: false },
    targets: platforms.map((p) => ({ platform: p, account_ref: c.publish.platforms.find((x) => x.platform === p).account_ref, status: "pending", attempts: 0 })),
    options: { privacy: "private", made_for_kids: c.publish.made_for_kids, ai_disclosure: true, language: "id" }, ...extra,
  };
}
const ENV = {
  CERITA_KAMPUNG_YT_CLIENT_ID: "cid-123456", CERITA_KAMPUNG_YT_CLIENT_SECRET: "csecret-123456", CERITA_KAMPUNG_YT_REFRESH_TOKEN: "rtoken-123456",
  CERITA_KAMPUNG_TT_ACCESS_TOKEN: "tt-access-123456", CERITA_KAMPUNG_IG_USER_ID: "1789", CERITA_KAMPUNG_IG_ACCESS_TOKEN: "ig-token-123456",
  CERITA_KAMPUNG_FB_PAGE_ID: "555", CERITA_KAMPUNG_FB_PAGE_TOKEN: "fb-token-123456",
  DUNIA_MINI_YT_CLIENT_ID: "cid-654321", DUNIA_MINI_YT_CLIENT_SECRET: "csecret-654321", DUNIA_MINI_YT_REFRESH_TOKEN: "rtoken-654321",
};

test("schedule: Jakarta wall clock -> UTC, offset +7, slot skipping", () => {
  assert.equal(tzOffsetMs("Asia/Jakarta", Date.UTC(2026, 11, 6, 0, 0)), 7 * 3600e3);
  assert.equal(new Date(zonedToUtcMs("2026-12-06", "18:30", "Asia/Jakarta")).toISOString(), "2026-12-06T11:30:00.000Z");
  const c = ch("cerita.kampung").publish; // 12:15, 18:30
  const now = Date.UTC(2026, 11, 6, 0, 0); // 07:00 Jakarta
  assert.equal(nextSlot(c, [], now), "2026-12-06T05:15:00.000Z");
  assert.equal(nextSlot(c, ["2026-12-06T05:15:00.000Z"], now), "2026-12-06T11:30:00.000Z"); // first slot taken
  assert.equal(nextSlot(c, [], Date.UTC(2026, 11, 6, 11, 25)), "2026-12-07T05:15:00.000Z"); // 18:25 local: 18:30 is inside the 10-min lead
});

test("captions: limits, #shorts, hashtags cap", () => {
  const long = "x".repeat(300);
  const yt = buildForPlatform("youtube_shorts", ch("kota.neon"), { title: long, hook: "h" });
  assert.ok(yt.title.length <= LIMITS.youtube_shorts.title);
  assert.ok(yt.caption.includes("#shorts"));
  const tt = buildForPlatform("tiktok", ch("duit.santai"), { title: "T", hook: "Hook", extraTags: Array.from({ length: 50 }, (_, i) => `t${i}`) });
  assert.ok(tt.caption.split(/\s+/).filter((w) => w.startsWith("#")).length <= LIMITS.tiktok.hashtags);
  assert.ok(buildForPlatform("facebook_reels", ch("misteri.pelan"), { title: "T", hook: "Hook" }).caption.includes("Hook"));
});

test("chunk planning (tail merge for TikTok)", () => {
  assert.deepEqual(planChunks(10, 20), [[0, 10]]);
  assert.deepEqual(planChunks(50, 20), [[0, 20], [20, 40], [40, 50]]);
  assert.deepEqual(planChunks(50, 20, { mergeTail: true }), [[0, 20], [20, 50]]);
});

test("youtube: token -> resumable init (kids/synthetic flags) -> 2 chunks with Content-Range", async () => {
  const dir = tmp(); const file = mkVideo(dir, 20);
  const q = new Queue(path.join(dir, "state"));
  q.add(jobFor("dunia.mini", ["youtube_shorts"], file));
  let put = 0;
  const f = mockFetch([
    (u) => u.startsWith("https://oauth2.googleapis.com/token") ? json({ access_token: "acc-tok-999999" }) : undefined,
    (u) => u.includes("upload/youtube/v3/videos?uploadType=resumable") ? new Response("", { status: 200, headers: { location: "https://upload.example/session1" } }) : undefined,
    (u) => { if (u !== "https://upload.example/session1") return; put++; return put === 1 ? new Response("", { status: 308 }) : json({ id: "VID123" }); },
  ]);
  const res = await runDue({ queue: q, channels: channelsAll, env: ENV, fetch: f, sleep: noSleep, dryRun: false });
  assert.deepEqual(res, [[q.load().jobs[0].id, "youtube_shorts", "published"]]);
  const init = f.calls[1];
  const meta = JSON.parse(init.init.body);
  assert.equal(meta.status.selfDeclaredMadeForKids, true);
  assert.equal(meta.status.containsSyntheticMedia, true);
  assert.equal(meta.status.privacyStatus, "private");
  assert.equal(init.init.headers["X-Upload-Content-Length"], String(file && fs.statSync(file).size));
  const ranges = f.calls.filter((c) => c.url === "https://upload.example/session1").map((c) => c.init.headers["Content-Range"]);
  const size = fs.statSync(file).size;
  assert.deepEqual(ranges, [`bytes 0-${16 * 1024 * 1024 - 1}/${size}`, `bytes ${16 * 1024 * 1024}-${size - 1}/${size}`]);
  const job = q.load().jobs[0];
  assert.equal(job.status, "done");
  assert.equal(job.targets[0].url, "https://www.youtube.com/shorts/VID123");
});

test("tiktok: creator_info -> init (SELF_ONLY fallback) -> upload -> status poll", async () => {
  const dir = tmp(); const file = mkVideo(dir, 6);
  const q = new Queue(path.join(dir, "state"));
  q.add(jobFor("cerita.kampung", ["tiktok"], file, { options: { privacy: "public", made_for_kids: false, ai_disclosure: true, language: "id" } }));
  let polls = 0;
  const f = mockFetch([
    (u) => u.endsWith("/creator_info/query/") ? json({ data: { privacy_level_options: ["SELF_ONLY"], max_video_post_duration_sec: 600 }, error: { code: "ok" } }) : undefined,
    (u) => u.endsWith("/video/init/") ? json({ data: { publish_id: "pub1", upload_url: "https://tt.example/up" }, error: { code: "ok" } }) : undefined,
    (u) => u === "https://tt.example/up" ? new Response("", { status: 201 }) : undefined,
    (u) => u.endsWith("/status/fetch/") ? json({ data: { status: ++polls < 2 ? "PROCESSING_UPLOAD" : "PUBLISH_COMPLETE", publicaly_available_post_id: ["777"] } }) : undefined,
  ]);
  await runDue({ queue: q, channels: channelsAll, env: ENV, fetch: f, sleep: noSleep, dryRun: false });
  const init = JSON.parse(f.calls.find((c) => c.url.endsWith("/video/init/")).init.body);
  assert.equal(init.post_info.privacy_level, "SELF_ONLY");
  assert.equal(init.post_info.is_aigc, true);
  assert.deepEqual([init.source_info.total_chunk_count, init.source_info.chunk_size, init.source_info.video_size], [1, fs.statSync(file).size, fs.statSync(file).size]);
  assert.equal(f.calls.find((c) => c.url === "https://tt.example/up").init.headers["Content-Range"], `bytes 0-${fs.statSync(file).size - 1}/${fs.statSync(file).size}`);
  const t = q.load().jobs[0].targets[0];
  assert.equal(t.status, "published"); assert.equal(t.remoteId, "777"); assert.equal(polls, 2);
});

test("instagram: container(resumable REELS) -> rupload w/ headers -> FINISHED -> media_publish", async () => {
  const dir = tmp(); const file = mkVideo(dir, 1);
  const q = new Queue(path.join(dir, "state"));
  q.add(jobFor("cerita.kampung", ["instagram_reels"], file));
  let s = 0;
  const f = mockFetch([
    (u, i) => u.endsWith("/1789/media") && i.method === "POST" ? json({ id: "C1", uri: "https://rupload.facebook.com/ig-api-upload/v25.0/C1" }) : undefined,
    (u) => u.startsWith("https://rupload.facebook.com/") ? json({ success: true }) : undefined,
    (u) => u.includes("/C1?fields=status_code") ? json({ status_code: ++s < 2 ? "IN_PROGRESS" : "FINISHED" }) : undefined,
    (u) => u.endsWith("/1789/media_publish") ? json({ id: "M1" }) : undefined,
    (u) => u.includes("/M1?fields=permalink") ? json({ permalink: "https://instagram.com/reel/abc" }) : undefined,
  ]);
  await runDue({ queue: q, channels: channelsAll, env: ENV, fetch: f, sleep: noSleep, dryRun: false });
  const c = f.calls[0]; assert.match(String(c.init.body), /media_type=REELS/); assert.match(String(c.init.body), /upload_type=resumable/);
  const up = f.calls.find((x) => x.url.startsWith("https://rupload"));
  assert.equal(up.init.headers.Authorization, "OAuth ig-token-123456"); assert.equal(up.init.headers.offset, "0"); assert.equal(up.init.headers.file_size, String(fs.statSync(file).size));
  assert.equal(q.load().jobs[0].targets[0].url, "https://instagram.com/reel/abc");
});

test("facebook: start -> upload -> finish(PUBLISHED) -> ready", async () => {
  const dir = tmp(); const file = mkVideo(dir, 1);
  const q = new Queue(path.join(dir, "state"));
  q.add(jobFor("cerita.kampung", ["facebook_reels"], file));
  const f = mockFetch([
    (u, i) => u.endsWith("/555/video_reels") && String(i.body).includes("upload_phase=start") ? json({ video_id: "V9", upload_url: "https://rupload.facebook.com/video-upload/V9" }) : undefined,
    (u) => u === "https://rupload.facebook.com/video-upload/V9" ? json({ success: true }) : undefined,
    (u, i) => u.endsWith("/555/video_reels") && String(i.body).includes("upload_phase=finish") ? json({ success: true }) : undefined,
    (u) => u.includes("/V9?fields=status") ? json({ status: { video_status: "ready" } }) : undefined,
  ]);
  await runDue({ queue: q, channels: channelsAll, env: ENV, fetch: f, sleep: noSleep, dryRun: false });
  const fin = f.calls.find((c) => String(c.init.body ?? "").includes("upload_phase=finish"));
  assert.match(String(fin.init.body), /video_state=PUBLISHED/); assert.match(String(fin.init.body), /video_id=V9/);
  assert.equal(q.load().jobs[0].targets[0].status, "published");
});

test("worker: dry-run touches no network and leaves targets pending", async () => {
  const dir = tmp(); const file = mkVideo(dir, 1);
  const q = new Queue(path.join(dir, "state")); q.add(jobFor("cerita.kampung", ["youtube_shorts", "tiktok"], file));
  const f = mockFetch([]);
  const res = await runDue({ queue: q, channels: channelsAll, env: ENV, fetch: f, sleep: noSleep, dryRun: true });
  assert.equal(f.calls.length, 0);
  assert.deepEqual(res.map((r) => r[2]), ["dry-run", "dry-run"]);
  assert.ok(q.load().jobs[0].targets.every((t) => t.status === "pending"));
});

test("worker: missing credentials fail fast with no network", async () => {
  const dir = tmp(); const file = mkVideo(dir, 1);
  const q = new Queue(path.join(dir, "state")); q.add(jobFor("kota.neon", ["youtube_shorts"], file));
  const f = mockFetch([]);
  await runDue({ queue: q, channels: channelsAll, env: {}, fetch: f, sleep: noSleep, dryRun: false });
  assert.equal(f.calls.length, 0);
  const t = q.load().jobs[0].targets[0];
  assert.equal(t.status, "failed"); assert.match(t.error, /MISSING_CREDENTIALS.*KOTA_NEON_YT_CLIENT_ID/);
});

test("worker: 503 retries with backoff; 400 fails; published target is never re-uploaded", async () => {
  const dir = tmp(); const file = mkVideo(dir, 1);
  const q = new Queue(path.join(dir, "state")); q.add(jobFor("cerita.kampung", ["facebook_reels", "tiktok"], file));
  const f = mockFetch([
    (u) => u.includes("graph.facebook.com") ? new Response("upstream down", { status: 503 }) : undefined,
    (u) => u.endsWith("/creator_info/query/") ? json({ data: { privacy_level_options: ["SELF_ONLY"] } }) : undefined,
    (u) => u.endsWith("/video/init/") ? new Response("bad scope fb-token-123456", { status: 400 }) : undefined,
  ]);
  const now = Date.now();
  await runDue({ queue: q, channels: channelsAll, env: ENV, fetch: f, sleep: noSleep, dryRun: false, nowMs: now });
  let ts = q.load().jobs[0].targets;
  assert.equal(ts[0].status, "failed_retry"); assert.ok(Date.parse(ts[0].nextAttemptAt) >= now + 2 * 60e3 - 5);
  assert.equal(ts[1].status, "failed");
  // retry not due yet -> nothing happens
  const before = f.calls.length;
  await runDue({ queue: q, channels: channelsAll, env: ENV, fetch: f, sleep: noSleep, dryRun: false, nowMs: now + 1000 });
  assert.equal(f.calls.length, before);
  // mark first as published; a later run must not touch it
  q.update(q.load().jobs[0].id, (j) => { j.targets[0].status = "published"; });
  await runDue({ queue: q, channels: channelsAll, env: ENV, fetch: f, sleep: noSleep, dryRun: false, nowMs: now + 7 * 3600e3 });
  assert.equal(f.calls.length, before);
});

test("worker: secrets are redacted from stored errors/logs", async () => {
  const dir = tmp(); const file = mkVideo(dir, 1);
  const q = new Queue(path.join(dir, "state")); q.add(jobFor("cerita.kampung", ["tiktok"], file));
  const f = mockFetch([(u) => u.endsWith("/creator_info/query/") ? new Response("token tt-access-123456 rejected", { status: 401 }) : undefined]);
  await runDue({ queue: q, channels: channelsAll, env: ENV, fetch: f, sleep: noSleep, dryRun: false });
  const blob = JSON.stringify(q.load());
  assert.ok(!blob.includes("tt-access-123456"), "secret leaked into queue.json");
  const lg = makeLogger(["supersecret1"], () => {}); lg("x supersecret1 y"); assert.equal(lg.lines[0], "x *** y");
});

test("queue: duplicate file per channel rejected; interrupted uploads are not auto-retried; lock is exclusive", () => {
  const dir = tmp(); const file = mkVideo(dir, 1);
  const q = new Queue(path.join(dir, "state"));
  const j = jobFor("cerita.kampung", ["tiktok"], file, { sha256: "abc" });
  q.add(j);
  assert.throws(() => q.add({ ...j }), /DUPLICATE_VIDEO/);
  q.add({ ...j, channel: "kota.neon", targets: jobFor("kota.neon", ["tiktok"], file).targets }); // same file, different channel is fine
  const id = q.load().jobs[0].id;
  q.update(id, (x) => { x.targets[0].status = "uploading"; x.targets[0].startedAt = new Date(Date.now() - 3600e3).toISOString(); });
  assert.equal(recoverInterrupted(q), 1);
  const t = q.get(id).targets[0];
  assert.equal(t.status, "failed"); assert.match(t.error, /INTERRUPTED/);
  q.acquire(); assert.throws(() => q.acquire(), /WORKER_LOCKED/); q.release(); q.acquire(); q.release();
});

test("dashboard: cancel needs the token and only works from loopback host", async () => {
  const dir = tmp(); const file = mkVideo(dir, 1);
  const q = new Queue(path.join(dir, "state")); const job = q.add(jobFor("cerita.kampung", ["tiktok"], file));
  const { srv, token, port } = await startServer({ queue: q, port: 0, log: () => {} });
  const req = (method, p, headers = {}) => new Promise((res, rej) => { const r = http.request({ host: "127.0.0.1", port, path: p, method, headers }, (x) => { let b = ""; x.on("data", (d) => (b += d)); x.on("end", () => res({ status: x.statusCode, body: b })); }); r.on("error", rej); r.end(); });
  assert.equal((await req("POST", `/api/cancel/${job.id}`)).status, 401);
  assert.equal((await req("POST", `/api/cancel/${job.id}`, { "x-token": token })).status, 200);
  assert.equal(q.get(job.id).status, "cancelled");
  assert.equal((await req("GET", "/api/queue", { Host: "evil.example" })).status, 403);
  const body = JSON.parse((await req("GET", "/api/queue")).body);
  assert.ok(!JSON.stringify(body).includes(dir), "local paths must not be exposed");
  srv.close();
});

test("youtube auth URL: offline + consent + PKCE S256 + upload scope only", () => {
  const { challenge } = pkce();
  const u = new URL(buildAuthUrl({ clientId: "cid", redirectUri: "http://127.0.0.1:1", state: "s", challenge }));
  assert.equal(u.searchParams.get("scope"), "https://www.googleapis.com/auth/youtube.upload");
  assert.equal(u.searchParams.get("access_type"), "offline"); assert.equal(u.searchParams.get("code_challenge_method"), "S256");
});
