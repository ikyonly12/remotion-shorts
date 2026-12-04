// Instagram Reels via the Instagram Graph API resumable upload (no public video URL needed).
// Env per account_ref: <REF>_USER_ID (IG professional account id), <REF>_ACCESS_TOKEN. Optional GRAPH_VERSION (default v25.0).
import { call, HttpError } from "../util.mjs";
import { readRange } from "../http.mjs";

export const id = "instagram_reels";
export const requiredEnv = (ref) => [`${ref}_USER_ID`, `${ref}_ACCESS_TOKEN`];

export async function publish({ job, target, media, fetch, env, log, post, sleep }) {
  const ref = target.account_ref;
  const v = env.GRAPH_VERSION || "v25.0";
  const user = env[`${ref}_USER_ID`], token = env[`${ref}_ACCESS_TOKEN`];
  const form = (o) => ({ method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ ...o, access_token: token }) });

  const c = await (await call(fetch, `https://graph.facebook.com/${v}/${user}/media`, form({ media_type: "REELS", upload_type: "resumable", caption: post.caption, share_to_feed: "true" }), "instagram container")).json();
  if (!c.id || !c.uri) throw new HttpError("instagram container: missing id/uri", { retryable: false });
  log(`instagram: container ${c.id}, uploading ${(media.size / 1e6).toFixed(1)} MB`);
  const body = await readRange(media.file, 0, media.size);
  const up = await (await call(fetch, c.uri, { method: "POST", headers: { Authorization: `OAuth ${token}`, offset: "0", file_size: String(media.size) }, body }, "instagram upload")).json().catch(() => ({}));
  if (up.success === false) throw new HttpError("instagram upload: success=false", { retryable: true });

  let finished = false;
  for (let i = 0; i < 30; i++) {
    const s = await (await call(fetch, `https://graph.facebook.com/${v}/${c.id}?fields=status_code,status&access_token=${encodeURIComponent(token)}`, {}, "instagram status")).json();
    if (s.status_code === "FINISHED") { finished = true; break; }
    if (s.status_code === "ERROR" || s.status_code === "EXPIRED") throw new HttpError(`instagram: container ${s.status_code} ${s.status ?? ""}`, { retryable: false });
    await sleep(5000);
  }
  if (!finished) throw new HttpError("instagram: container not FINISHED after 2.5 min", { retryable: true });
  const pub = await (await call(fetch, `https://graph.facebook.com/${v}/${user}/media_publish`, form({ creation_id: c.id }), "instagram publish")).json();
  if (!pub.id) throw new HttpError("instagram publish: no media id", { retryable: true });
  let url = null;
  try { url = (await (await call(fetch, `https://graph.facebook.com/${v}/${pub.id}?fields=permalink&access_token=${encodeURIComponent(token)}`, {}, "instagram permalink")).json()).permalink ?? null; } catch { /* permalink is cosmetic */ }
  return { remoteId: pub.id, url };
}
