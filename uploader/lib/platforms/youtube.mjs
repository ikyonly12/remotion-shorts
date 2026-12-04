// YouTube Shorts via YouTube Data API v3 videos.insert (resumable). Official API only.
// Env per account_ref: <REF>_CLIENT_ID, <REF>_CLIENT_SECRET, <REF>_REFRESH_TOKEN.
// NOTE: videos uploaded by an UNAUDITED API project are locked to private by YouTube until the project passes the audit.
import { call, HttpError } from "../util.mjs";
import { planChunks, uploadRanges } from "../http.mjs";

export const id = "youtube_shorts";
export const requiredEnv = (ref) => [`${ref}_CLIENT_ID`, `${ref}_CLIENT_SECRET`, `${ref}_REFRESH_TOKEN`];
const CHUNK = 16 * 1024 * 1024; // multiple of 256 KiB, as the resumable protocol requires

export async function accessToken({ fetch, env, ref }) {
  const body = new URLSearchParams({ client_id: env[`${ref}_CLIENT_ID`], client_secret: env[`${ref}_CLIENT_SECRET`], refresh_token: env[`${ref}_REFRESH_TOKEN`], grant_type: "refresh_token" });
  const r = await call(fetch, "https://oauth2.googleapis.com/token", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body }, "youtube token");
  const j = await r.json();
  if (!j.access_token) throw new HttpError("youtube token: no access_token in response", { retryable: false });
  return j.access_token;
}

export async function publish({ job, target, media, fetch, env, log, post }) {
  const ref = target.account_ref;
  const token = await accessToken({ fetch, env, ref });
  const meta = {
    snippet: { title: post.title, description: post.caption, categoryId: "22", defaultLanguage: job.options.language },
    status: {
      privacyStatus: job.options.privacy === "unlisted" ? "unlisted" : job.options.privacy === "public" ? "public" : "private",
      selfDeclaredMadeForKids: Boolean(job.options.made_for_kids),
      containsSyntheticMedia: Boolean(job.options.ai_disclosure),
    },
  };
  const init = await call(fetch, "https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status", {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json; charset=UTF-8", "X-Upload-Content-Length": String(media.size), "X-Upload-Content-Type": "video/mp4" },
    body: JSON.stringify(meta),
  }, "youtube init");
  const location = init.headers.get("location");
  if (!location) throw new HttpError("youtube init: no resumable Location header", { retryable: false });
  log(`youtube: session opened, uploading ${(media.size / 1e6).toFixed(1)} MB in ${planChunks(media.size, CHUNK).length} chunk(s)`);
  const res = await uploadRanges({
    fetch, url: location, file: media.file, size: media.size, ranges: planChunks(media.size, CHUNK), method: "PUT", label: "youtube upload",
    headersFor: (s, e, size) => ({ "Content-Type": "video/mp4", "Content-Range": `bytes ${s}-${e - 1}/${size}` }),
  });
  const j = await res.json().catch(() => ({}));
  if (!j.id) throw new HttpError("youtube upload: final response has no video id", { retryable: true });
  return { remoteId: j.id, url: `https://www.youtube.com/shorts/${j.id}` };
}
