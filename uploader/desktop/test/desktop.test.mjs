import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { Vault } from "../lib/vault.mjs";
import { createService, FIELDS } from "../lib/service.mjs";
import { fileURLToPath } from "node:url";
import { PLATFORMS } from "../../lib/platforms/index.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const channelsJson = JSON.parse(fs.readFileSync(path.join(ROOT, "config", "channels.json"), "utf8")).channels;

// Fake "DPAPI": reversible but NOT plaintext, so a test can prove secrets never hit disk in the clear.
const enc = (s) => Buffer.from(Buffer.from(s, "utf8").reverse().toString("base64"), "utf8");
const dec = (b) => Buffer.from(Buffer.from(b.toString("utf8"), "base64")).reverse().toString("utf8");
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), "uploader-desktop-"));
// Text bytes: ffprobe rejects them, so the media check falls back to size-only (like the existing uploader tests).
let vidN = 0;
const mkVideo = (dir, name = "v.mp4") => { const f = path.join(dir, name); fs.writeFileSync(f, `not-a-real-video ${++vidN} `.repeat(20_000)); return f; };

function mk(extra = {}) {
  const dir = tmp();
  const vault = new Vault({ file: path.join(dir, "vault.bin"), encrypt: enc, decrypt: dec });
  const opened = [];
  const svc = createService({ root: ROOT, userDir: dir, vault, channels: channelsJson, openExternal: async (u) => opened.push(u), ...extra });
  return { dir, vault, svc, opened };
}

test("field specs cover every credential each adapter requires", () => {
  for (const c of channelsJson) for (const p of c.publish.platforms) {
    const have = new Set(FIELDS[p.platform].map((f) => `${p.account_ref}_${f.suffix}`));
    for (const k of PLATFORMS[p.platform].requiredEnv(p.account_ref)) assert.ok(have.has(k), `${p.platform}: ${k} has no input field`);
  }
});

test("vault: encrypted on disk, round-trips, refuses to overwrite an unreadable file", () => {
  const { dir, vault } = mk();
  vault.set("X_TOKEN", "super-secret-value-123");
  const raw = fs.readFileSync(path.join(dir, "vault.bin"), "latin1");
  assert.ok(!raw.includes("super-secret-value-123") && !raw.includes("X_TOKEN"), "vault file must not contain plaintext");
  const again = new Vault({ file: path.join(dir, "vault.bin"), encrypt: enc, decrypt: dec });
  assert.equal(again.get("X_TOKEN"), "super-secret-value-123");

  const broken = new Vault({ file: path.join(dir, "vault.bin"), encrypt: enc, decrypt: () => { throw new Error("wrong user"); } });
  assert.equal(broken.status().ok, false);
  assert.throws(() => broken.set("A", "b"), /VAULT_UNREADABLE/);
  assert.equal(again.get("X_TOKEN"), "super-secret-value-123");
  const stillThere = new Vault({ file: path.join(dir, "vault.bin"), encrypt: enc, decrypt: dec });
  assert.equal(stillThere.get("X_TOKEN"), "super-secret-value-123", "file untouched after failed load/save");
});

test("state never exposes secret values; non-secret ids are shown; unknown/managed fields rejected", () => {
  const { svc } = mk();
  const ref = channelsJson[0].publish.platforms.find((p) => p.platform === "youtube_shorts").account_ref;
  svc.setCredentials({ [`${ref}_CLIENT_ID`]: "client-id-visible.apps.googleusercontent.com", [`${ref}_CLIENT_SECRET`]: "GOCSPX-very-secret-1234" });
  const json = JSON.stringify(svc.getState());
  assert.ok(!json.includes("GOCSPX-very-secret-1234"), "secret leaked to renderer state");
  assert.ok(json.includes("client-id-visible"));
  const yt = svc.getState().channels[0].accounts.find((a) => a.platform === "youtube_shorts");
  assert.equal(yt.ready, false);
  assert.deepEqual(yt.missing, ["REFRESH_TOKEN"]);
  assert.throws(() => svc.setCredentials({ ANYTHING_ELSE: "x" }), /UNKNOWN_FIELD/);
  assert.throws(() => svc.setCredentials({ [`${ref}_REFRESH_TOKEN`]: "x" }), /MANAGED_FIELD/);
  assert.throws(() => svc.setCredentials({ [`${ref}_CLIENT_ID`]: 5 }), /BAD_VALUE/);
  svc.clearAccount(ref);
  assert.equal(svc.getState().channels[0].accounts.find((a) => a.platform === "youtube_shorts").fields.every((f) => !f.set), true);
});

test("YouTube connect: opens only the Google consent URL and stores the refresh token in the vault", async () => {
  const ref = channelsJson[0].publish.platforms.find((p) => p.platform === "youtube_shorts").account_ref;
  const calls = [];
  const fakeFetch = async (url, init) => {
    calls.push(String(url));
    return { ok: true, status: 200, json: async () => ({ refresh_token: "1//refresh-token-from-google", access_token: "at" }) };
  };
  const { svc, vault, opened } = mk({ fetchImpl: fakeFetch });
  svc.setCredentials({ [`${ref}_CLIENT_ID`]: "cid", [`${ref}_CLIENT_SECRET`]: "csecret-value" });
  // the "browser": follow the consent URL by hitting the loopback redirect with the right state
  const p = svc.connectYoutube(ref);
  for (let i = 0; i < 50 && !opened.length; i++) await new Promise((r) => setTimeout(r, 20));
  assert.equal(opened.length, 1);
  const u = new URL(opened[0]);
  assert.equal(u.origin + u.pathname, "https://accounts.google.com/o/oauth2/v2/auth");
  assert.equal(u.searchParams.get("code_challenge_method"), "S256");
  assert.equal(u.searchParams.get("scope"), "https://www.googleapis.com/auth/youtube.upload");
  const cb = new URL(u.searchParams.get("redirect_uri"));
  cb.searchParams.set("code", "auth-code"); cb.searchParams.set("state", u.searchParams.get("state"));
  await fetch(cb);
  await p;
  assert.equal(vault.get(`${ref}_REFRESH_TOKEN`), "1//refresh-token-from-google");
  assert.ok(calls.some((c) => c.startsWith("https://oauth2.googleapis.com/token")));
  assert.equal(svc.getState().channels[0].accounts.find((a) => a.platform === "youtube_shorts").ready, true);
  await assert.rejects(svc.connectYoutube("NOT_AN_ACCOUNT"), /UNKNOWN_ACCOUNT/);
});

test("enqueue validates input, honours privacy, rejects duplicates; cancel + retry work", async () => {
  const { svc, dir } = mk();
  const f = mkVideo(dir);
  const ch = channelsJson[0].id;
  await assert.rejects(svc.enqueue({ channel: ch, file: path.join(dir, "x.txt"), title: "t" }), /file video/);
  await assert.rejects(svc.enqueue({ channel: ch, file: f, title: "  " }), /judul/);
  await assert.rejects(svc.enqueue({ channel: ch, file: f, title: "t", privacy: "everyone" }), /privasi/);
  await assert.rejects(svc.enqueue({ channel: "nope", file: f, title: "t" }), /pilih channel/);
  const job = await svc.enqueue({ channel: ch, file: f, title: "Judul Tes", at: "2030-01-01 10:00", platforms: ["tiktok"], privacy: "unlisted" });
  assert.equal(job.privacy, "unlisted");
  assert.deepEqual(job.targets.map((t) => t.platform), ["tiktok"]);
  await assert.rejects(svc.enqueue({ channel: ch, file: f, title: "Judul Tes 2" }), /DUPLICATE_VIDEO/);
  assert.equal(svc.cancel(job.id)[0].status, "cancelled");
  assert.equal(svc.cancel(job.id)[0].targets[0].status, "skipped");
  assert.equal(svc.retry(job.id)[0].targets[0].status, "pending");
});

test("worker tick: default is dry-run (no network), quiet after first pass, LIVE only when switched on", async () => {
  let network = 0;
  const fakeFetch = async () => { network++; return { ok: true, status: 200, json: async () => ({}), headers: new Map() }; };
  const { svc, dir } = mk({ fetchImpl: fakeFetch });
  const f = mkVideo(dir);
  const ch = channelsJson[0].id;
  await svc.enqueue({ channel: ch, file: f, title: "Dry run tes", at: "2020-01-01 10:00", platforms: ["tiktok"] });
  assert.equal(svc.getState().settings.publish, false);
  const r1 = await svc.tick();
  assert.equal(r1.processed, 1);
  assert.equal(network, 0, "dry-run must not touch the network");
  assert.ok(svc.getLog().some((l) => l.includes("DRY-RUN")));
  assert.equal((await svc.tick()).processed, 0, "second automatic pass is quiet");
  assert.equal((await svc.tick({ force: true })).processed, 1, "manual run repeats the dry-run");
  assert.equal(svc.listJobs()[0].targets[0].status, "pending", "dry-run leaves the target pending");

  // LIVE without credentials: fails cleanly with MISSING_CREDENTIALS, still no network
  svc.setSettings({ publish: true });
  const r2 = await svc.tick();
  assert.equal(r2.processed, 1);
  assert.equal(network, 0);
  const t = svc.listJobs()[0].targets[0];
  assert.equal(t.status, "failed");
  assert.match(t.error, /MISSING_CREDENTIALS/);
  assert.throws(() => svc.setSettings({ publish: "yes" }), /BAD_SETTING/);
  assert.throws(() => svc.setSettings({ nuke: true }), /BAD_SETTING/);
});

test("secrets are redacted from the visible log and stored errors", async () => {
  const secret = "TT-ACCESS-TOKEN-abcdef123456";
  const fakeFetch = async () => { throw new Error(`boom with ${secret} inside`); };
  const { svc, dir } = mk({ fetchImpl: fakeFetch });
  const ttRef = channelsJson[0].publish.platforms.find((p) => p.platform === "tiktok").account_ref;
  svc.setCredentials({ [`${ttRef}_ACCESS_TOKEN`]: secret });
  await svc.enqueue({ channel: channelsJson[0].id, file: mkVideo(dir), title: "Redact tes", at: "2020-01-01 10:00", platforms: ["tiktok"] });
  svc.setSettings({ publish: true });
  await svc.tick();
  const all = JSON.stringify(svc.listJobs()) + svc.getLog().join("\n") + JSON.stringify(svc.getState());
  assert.ok(!all.includes(secret), "secret visible in jobs/log/state");
});

test("a vault that cannot be decrypted blocks saving and the worker, but the app still reports state", async () => {
  const dir = tmp();
  fs.writeFileSync(path.join(dir, "vault.bin"), "garbage");
  const vault = new Vault({ file: path.join(dir, "vault.bin"), encrypt: enc, decrypt: () => { throw new Error("bad key"); } });
  const svc = createService({ root: ROOT, userDir: dir, vault, channels: channelsJson });
  const st = svc.getState();
  assert.equal(st.vault.ok, false);
  assert.match(st.vault.error, /VAULT_UNREADABLE/);
  assert.throws(() => svc.setCredentials({ [`${channelsJson[0].publish.platforms[0].account_ref}_CLIENT_ID`]: "x" }), /VAULT_UNREADABLE/);
  assert.deepEqual(await svc.tick(), { skipped: "vault" });
  assert.equal(fs.readFileSync(path.join(dir, "vault.bin"), "utf8"), "garbage");
});
