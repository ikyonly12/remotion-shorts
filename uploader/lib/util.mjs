// Small shared helpers: secrets-safe logger, hashing, atomic JSON writes, env loading.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export async function sha256File(file) {
  const h = crypto.createHash("sha256");
  await new Promise((res, rej) => fs.createReadStream(file).on("data", (d) => h.update(d)).on("end", res).on("error", rej));
  return h.digest("hex");
}

/** Write JSON atomically (tmp + rename) so a crash never leaves a half-written queue. */
export function writeJsonAtomic(file, data) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const tmp = `${file}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2));
  fs.renameSync(tmp, file);
}

export function readJson(file, fallback) {
  try { return JSON.parse(fs.readFileSync(file, "utf8")); } catch { return fallback; }
}

/** Parse KEY=VALUE lines (no interpolation). Quotes optional. Never throws on a missing file. */
export function loadEnvFile(file, into = process.env) {
  if (!fs.existsSync(file)) return 0;
  let n = 0;
  for (const raw of fs.readFileSync(file, "utf8").split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const i = line.indexOf("=");
    if (i < 1) continue;
    const k = line.slice(0, i).trim();
    const v = line.slice(i + 1).trim().replace(/^["']|["']$/g, "");
    if (v && into[k] === undefined) { into[k] = v; n++; }
  }
  return n;
}

/** Logger that masks every known secret value (>= 6 chars) before printing or storing. */
export function makeLogger(secretValues = [], sink = (l) => console.log(l)) {
  const secrets = [...new Set(secretValues.filter((s) => typeof s === "string" && s.length >= 6))];
  const redact = (s) => secrets.reduce((acc, sec) => acc.split(sec).join("***"), String(s));
  const lines = [];
  const log = (...a) => {
    const line = redact(a.map((x) => (typeof x === "string" ? x : JSON.stringify(x))).join(" "));
    lines.push(line);
    sink(line);
  };
  log.redact = redact;
  log.lines = lines;
  return log;
}

export class HttpError extends Error {
  constructor(message, { status = 0, body = "", retryable = false } = {}) {
    super(message);
    this.name = "HttpError";
    this.status = status;
    this.body = body;
    this.retryable = retryable;
  }
}

export const isRetryableStatus = (s) => s === 408 || s === 425 || s === 429 || s >= 500;

/** fetch wrapper: throws HttpError (retryable for 408/425/429/5xx + network errors). Returns the Response. */
export async function call(fetchImpl, url, init = {}, label = "request") {
  let res;
  try {
    res = await fetchImpl(url, init);
  } catch (e) {
    throw new HttpError(`${label}: network error ${e.message}`, { retryable: true });
  }
  if (!res.ok && res.status !== 308) {
    const body = await res.text().catch(() => "");
    throw new HttpError(`${label}: HTTP ${res.status} ${body.slice(0, 400)}`, { status: res.status, body, retryable: isRetryableStatus(res.status) });
  }
  return res;
}
