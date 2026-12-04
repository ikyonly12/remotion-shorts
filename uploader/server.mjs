// Local dashboard: 127.0.0.1 only, mutating calls need the per-run token printed at startup (blocks CSRF from other tabs).
import http from "node:http";
import crypto from "node:crypto";
import { summarize } from "./lib/queue.mjs";

const PAGE = (token) => `<!doctype html><meta charset=utf-8><title>Uploader</title>
<style>body{font:14px system-ui;margin:24px;background:#0f1220;color:#e8ebf5}table{border-collapse:collapse;width:100%}td,th{border-bottom:1px solid #2a2f48;padding:8px;text-align:left;vertical-align:top}
.ok{color:#5be39b}.bad{color:#ff7a8a}.mid{color:#ffd166}button{background:#2a2f48;color:#e8ebf5;border:0;padding:4px 10px;border-radius:6px;cursor:pointer}code{color:#9fb4e6}</style>
<h2>Upload queue</h2><div id=app>loading…</div>
<script>const T=${JSON.stringify(token)};
const cls=s=>s==='published'||s==='done'?'ok':s.startsWith('failed')?'bad':'mid';
async function load(){const q=await (await fetch('/api/queue')).json();
document.getElementById('app').innerHTML='<table><tr><th>id</th><th>channel</th><th>title</th><th>when (UTC)</th><th>status</th><th>targets</th><th></th></tr>'+
q.jobs.map(j=>'<tr><td><code>'+j.id+'</code></td><td>'+j.channel+'</td><td>'+j.title.replace(/</g,'&lt;')+'</td><td>'+j.scheduledAt.replace('T',' ').slice(0,16)+'</td><td class='+cls(j.status)+'>'+j.status+'</td><td>'+
j.targets.map(t=>'<div class='+cls(t.status)+'>'+t.platform+': '+t.status+(t.url?' <a style=color:inherit href='+t.url+'>link</a>':'')+(t.error?' — '+t.error.replace(/</g,'&lt;'):'')+'</div>').join('')+
'</td><td>'+(['queued','partial'].includes(j.status)?'<button onclick="act(\\'cancel\\',\\''+j.id+'\\')">cancel</button>':'')+'</td></tr>').join('')+'</table>';}
async function act(a,id){await fetch('/api/'+a+'/'+id,{method:'POST',headers:{'x-token':T}});load();}
load();setInterval(load,5000);</script>`;

export function startServer({ queue, port = 8787, log = console.log }) {
  const token = crypto.randomBytes(12).toString("hex");
  const srv = http.createServer((req, res) => {
    const host = req.headers.host ?? "";
    if (!/^(127\.0\.0\.1|localhost)(:\d+)?$/.test(host)) { res.writeHead(403).end("forbidden host"); return; }
    if (req.method === "GET" && req.url === "/") { res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" }).end(PAGE(token)); return; }
    if (req.method === "GET" && req.url === "/api/queue") {
      const q = queue.load();
      // never expose local file paths beyond the name
      res.writeHead(200, { "Content-Type": "application/json" }).end(JSON.stringify({ jobs: q.jobs.map((j) => ({ ...j, media: { size: j.media?.size, durationS: j.media?.durationS } })) }));
      return;
    }
    const m = /^\/api\/cancel\/([0-9a-f]+)$/.exec(req.url ?? "");
    if (req.method === "POST" && m) {
      if (req.headers["x-token"] !== token) { res.writeHead(401).end("bad token"); return; }
      try { queue.update(m[1], (j) => { if (!["queued", "partial"].includes(j.status)) throw new Error(`cannot cancel a ${j.status} job`); j.status = "cancelled"; j.targets.forEach((t) => { if (["pending", "failed_retry"].includes(t.status)) t.status = "skipped"; }); }); res.writeHead(200).end("ok"); }
      catch (e) { res.writeHead(400).end(e.message); }
      return;
    }
    res.writeHead(404).end("not found");
  });
  return new Promise((resolve) => srv.listen(port, "127.0.0.1", () => { log(`dashboard http://127.0.0.1:${srv.address().port}/  (read-only except cancel)`); resolve({ srv, token, port: srv.address().port }); }));
}
export { summarize };
