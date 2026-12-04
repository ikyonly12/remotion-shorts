// TikTok via the official Content Posting API (Direct Post, FILE_UPLOAD). Official API only.
// Env per account_ref: <REF>_ACCESS_TOKEN  (+ optional <REF>_CLIENT_KEY, <REF>_CLIENT_SECRET, <REF>_REFRESH_TOKEN to auto-refresh).
// NOTE: an UNAUDITED TikTok client can only publish SELF_ONLY (private) posts until the app passes TikTok's audit.
import { call, HttpError } from "../util.mjs";
import { planChunks, uploadRanges } from "../http.mjs";

export const id = "tiktok";
export const requiredEnv = (ref) => [`${ref}_ACCESS_TOKEN`];
const API = "https://open.tiktokapis.com";
const MIN_CHUNK = 5 * 1024 * 1024, MAX_CHUNK = 64 * 1024 * 1024;

export const privacyFor = (wanted, options) => {
  const map = { public: "PUBLIC_TO_EVERYONE", unlisted: "MUTUAL_FOLLOW_FRIENDS", private: "SELF_ONLY" };
  const want = map[wanted] ?? "SELF_ONLY";
  return options.includes(want) ? want : options.includes("SELF_ONLY") ? "SELF_ONLY" : options[0];
};

async function getToken({ fetch, env, ref, tokens }) {
  const stored = tokens?.get(`${ref}_TT`);
  if (env[`${ref}_REFRESH_TOKEN`] || stored?.refresh_token) {
    if (env[`${ref}_CLIENT_KEY`] && env[`${ref}_CLIENT_SECRET`]) {
      const body = new URLSearchParams({ client_key: env[`${ref}_CLIENT_KEY`], client_secret: env[`${ref}_CLIENT_SECRET`], grant_type: "refresh_token", refresh_token: stored?.refresh_token ?? env[`${ref}_REFRESH_TOKEN`] });
      const r = await call(fetch, `${API}/v2/oauth/token/`, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body }, "tiktok refresh");
      const j = await r.json();
      if (j.access_token) { tokens?.set(`${ref}_TT`, { access_token: j.access_token, refresh_token: j.refresh_token ?? stored?.refresh_token }); return j.access_token; }
    }
  }
  const t = stored?.access_token ?? env[`${ref}_ACCESS_TOKEN`];
  if (!t) throw new HttpError("tiktok: no access token", { retryable: false });
  return t;
}

export async function publish({ job, target, media, fetch, env, log, post, sleep, tokens }) {
  const ref = target.account_ref;
  const token = await getToken({ fetch, env, ref, tokens });
  const H = { Authorization: `Bearer ${token}`, "Content-Type": "application/json; charset=UTF-8" };
  const ci = await (await call(fetch, `${API}/v2/post/publish/creator_info/query/`, { method: "POST", headers: H, body: "{}" }, "tiktok creator_info")).json();
  const options = ci?.data?.privacy_level_options ?? ["SELF_ONLY"];
  const maxDur = ci?.data?.max_video_post_duration_sec;
  if (maxDur && media.durationS && media.durationS > maxDur) throw new HttpError(`tiktok: video ${media.durationS}s exceeds creator limit ${maxDur}s`, { retryable: false });
  const privacy = privacyFor(job.options.privacy, options);
  if (privacy === "SELF_ONLY" && job.options.privacy === "public") log("tiktok: account/app only offers SELF_ONLY — posting privately (audit required for public)");

  // chunking per the Media Transfer Guide: whole file when < 5 MB / small, else 5..64 MB chunks, tail merged into the last chunk
  const chunkSize = media.size <= MAX_CHUNK ? media.size : 32 * 1024 * 1024;
  const ranges = planChunks(media.size, Math.max(MIN_CHUNK, chunkSize), { mergeTail: media.size > MAX_CHUNK });
  const initBody = {
    post_info: { title: post.caption.slice(0, 2200), privacy_level: privacy, disable_duet: false, disable_comment: false, disable_stitch: false, video_cover_timestamp_ms: 1000, is_aigc: Boolean(job.options.ai_disclosure) },
    source_info: { source: "FILE_UPLOAD", video_size: media.size, chunk_size: ranges[0][1] - ranges[0][0], total_chunk_count: ranges.length },
  };
  const init = await (await call(fetch, `${API}/v2/post/publish/video/init/`, { method: "POST", headers: H, body: JSON.stringify(initBody) }, "tiktok init")).json();
  if (init?.error?.code && init.error.code !== "ok") throw new HttpError(`tiktok init: ${init.error.code} ${init.error.message ?? ""}`, { retryable: false });
  const { publish_id, upload_url } = init.data ?? {};
  if (!publish_id || !upload_url) throw new HttpError("tiktok init: missing publish_id/upload_url", { retryable: false });
  log(`tiktok: publish_id ${publish_id}, ${ranges.length} chunk(s), privacy ${privacy}`);
  await uploadRanges({ fetch, url: upload_url, file: media.file, size: media.size, ranges, method: "PUT", label: "tiktok upload",
    headersFor: (s, e, size) => ({ "Content-Type": "video/mp4", "Content-Range": `bytes ${s}-${e - 1}/${size}` }) });

  for (let i = 0; i < 24; i++) {
    const st = await (await call(fetch, `${API}/v2/post/publish/status/fetch/`, { method: "POST", headers: H, body: JSON.stringify({ publish_id }) }, "tiktok status")).json();
    const s = st?.data?.status;
    if (s === "PUBLISH_COMPLETE") return { remoteId: String(st.data.publicaly_available_post_id?.[0] ?? publish_id), url: null };
    if (s === "SEND_TO_USER_INBOX") return { remoteId: publish_id, url: null, note: "sent to the creator's TikTok inbox for manual publish" };
    if (s === "FAILED") throw new HttpError(`tiktok: publish failed (${st.data.fail_reason ?? "unknown"})`, { retryable: false });
    await sleep(5000);
  }
  throw new HttpError("tiktok: status still PROCESSING after 2 min", { retryable: true });
}
