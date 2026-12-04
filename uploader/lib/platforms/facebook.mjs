// Facebook Page Reels via the Graph API video_reels edge (start -> upload -> finish).
// Env per account_ref: <REF>_PAGE_ID, <REF>_PAGE_TOKEN. Optional GRAPH_VERSION (default v25.0).
import { call, HttpError } from "../util.mjs";
import { readRange } from "../http.mjs";

export const id = "facebook_reels";
export const requiredEnv = (ref) => [`${ref}_PAGE_ID`, `${ref}_PAGE_TOKEN`];

export async function publish({ job, target, media, fetch, env, log, post, sleep }) {
  const ref = target.account_ref;
  const v = env.GRAPH_VERSION || "v25.0";
  const page = env[`${ref}_PAGE_ID`], token = env[`${ref}_PAGE_TOKEN`];
  const form = (o) => ({ method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ ...o, access_token: token }) });
  const edge = `https://graph.facebook.com/${v}/${page}/video_reels`;

  const start = await (await call(fetch, edge, form({ upload_phase: "start" }), "facebook start")).json();
  if (!start.video_id || !start.upload_url) throw new HttpError("facebook start: missing video_id/upload_url", { retryable: false });
  log(`facebook: video ${start.video_id}, uploading ${(media.size / 1e6).toFixed(1)} MB`);
  const body = await readRange(media.file, 0, media.size);
  await call(fetch, start.upload_url, { method: "POST", headers: { Authorization: `OAuth ${token}`, offset: "0", file_size: String(media.size) }, body }, "facebook upload");
  const fin = await (await call(fetch, edge, form({ upload_phase: "finish", video_id: start.video_id, video_state: "PUBLISHED", description: post.caption }), "facebook finish")).json();
  if (fin.success === false) throw new HttpError("facebook finish: success=false", { retryable: true });

  for (let i = 0; i < 30; i++) {
    const s = await (await call(fetch, `https://graph.facebook.com/${v}/${start.video_id}?fields=status&access_token=${encodeURIComponent(token)}`, {}, "facebook status")).json();
    const vs = s?.status?.video_status;
    if (vs === "ready" || vs === "published") return { remoteId: start.video_id, url: `https://www.facebook.com/reel/${start.video_id}` };
    if (vs === "error") throw new HttpError(`facebook: processing error ${JSON.stringify(s.status).slice(0, 200)}`, { retryable: false });
    await sleep(5000);
  }
  throw new HttpError("facebook: video not ready after 2.5 min", { retryable: true });
}
