// One-time YouTube OAuth (installed-app loopback flow with PKCE). Prints a URL to open; stores the refresh token in
// uploader/.env.uploader as <REF>_REFRESH_TOKEN. Requires <REF>_CLIENT_ID / <REF>_CLIENT_SECRET (Google Cloud "Desktop app" client).
import http from "node:http";
import fs from "node:fs";
import crypto from "node:crypto";

export function buildAuthUrl({ clientId, redirectUri, state, challenge }) {
  const q = new URLSearchParams({
    client_id: clientId, redirect_uri: redirectUri, response_type: "code", scope: "https://www.googleapis.com/auth/youtube.upload",
    access_type: "offline", prompt: "consent", state, code_challenge: challenge, code_challenge_method: "S256",
  });
  return `https://accounts.google.com/o/oauth2/v2/auth?${q}`;
}
export const pkce = () => {
  const verifier = crypto.randomBytes(32).toString("base64url");
  return { verifier, challenge: crypto.createHash("sha256").update(verifier).digest("base64url") };
};

/** CLI passes envFile (token appended there); the desktop app passes openUrl and stores the returned token in its encrypted vault. */
export async function authYoutube({ ref, env, envFile, fetchImpl = fetch, log = console.log, port = 0, openUrl }) {
  const clientId = env[`${ref}_CLIENT_ID`], clientSecret = env[`${ref}_CLIENT_SECRET`];
  if (!clientId || !clientSecret) throw new Error(`set ${ref}_CLIENT_ID and ${ref}_CLIENT_SECRET first${envFile ? ` in ${envFile}` : ""}`);
  const { verifier, challenge } = pkce();
  const state = crypto.randomBytes(12).toString("hex");
  const code = await new Promise((resolve, reject) => {
    let boundRedirect = ""; // captured at listen time: srv.address() is null once the server is closed
    const srv = http.createServer((req, res) => {
      const u = new URL(req.url, "http://127.0.0.1");
      if (u.searchParams.get("state") !== state) { res.writeHead(400).end("bad state"); return; }
      res.writeHead(200, { "Content-Type": "text/plain" }).end("Authorized. You can close this tab.");
      srv.close();
      u.searchParams.get("code") ? resolve({ code: u.searchParams.get("code"), redirectUri: boundRedirect }) : reject(new Error(u.searchParams.get("error") ?? "no code"));
    });
    srv.listen(port, "127.0.0.1", () => {
      const redirectUri = boundRedirect = `http://127.0.0.1:${srv.address().port}`;
      const url = buildAuthUrl({ clientId, redirectUri, state, challenge });
      log(`Open this URL in the browser signed in to the YouTube channel for ${ref}:\n\n${url}\n`);
      if (openUrl) Promise.resolve(openUrl(url)).catch((e) => { srv.close(); reject(e); });
    });
    setTimeout(() => { srv.close(); reject(new Error("timed out after 5 min")); }, 5 * 60e3).unref();
  });
  const body = new URLSearchParams({ client_id: clientId, client_secret: clientSecret, code: code.code, code_verifier: verifier, grant_type: "authorization_code", redirect_uri: code.redirectUri });
  const r = await fetchImpl("https://oauth2.googleapis.com/token", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body });
  const j = await r.json();
  if (!j.refresh_token) throw new Error(`no refresh_token returned (${j.error_description ?? j.error ?? r.status}); revoke the app at myaccount.google.com/permissions and retry`);
  if (envFile) {
    fs.appendFileSync(envFile, `\n${ref}_REFRESH_TOKEN=${j.refresh_token}\n`);
    log(`saved ${ref}_REFRESH_TOKEN to ${envFile}`);
  }
  return j.refresh_token;
}
