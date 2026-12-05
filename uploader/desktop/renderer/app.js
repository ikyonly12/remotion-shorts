"use strict";
// UI for Sosmed Uploader. All text from jobs/files/accounts is inserted with textContent (never innerHTML).
const $ = (s, r = document) => r.querySelector(s);
const OPEN_FIELD_PROPS = new Set(["value", "checked", "disabled", "selected"]);

function h(tag, attrs, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs ?? {})) {
    if (v == null || v === false) continue;
    if (k === "class") el.className = v;
    else if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
    else if (OPEN_FIELD_PROPS.has(k)) el[k] = v;
    else el.setAttribute(k, v === true ? "" : v);
  }
  for (const kid of kids.flat()) {
    if (kid == null || kid === false) continue;
    el.append(kid.nodeType ? kid : document.createTextNode(String(kid)));
  }
  return el;
}

let S = null;                       // last state from main process
let page = "queue";
const draft = { channel: null, file: null, title: "", hook: "", tags: "", platforms: null, auto: true, at: "", privacy: null };
const openAccounts = new Set();

const STATUS_ID = { pending: "menunggu", uploading: "mengunggah", published: "tayang", failed: "gagal", failed_retry: "coba lagi", skipped: "dilewati" };
const JOB_ID = { queued: "terjadwal", running: "berjalan", done: "selesai", partial: "sebagian", partial_failed: "sebagian gagal", failed: "gagal", cancelled: "dibatalkan" };
const fmtDate = (iso) => new Date(iso).toLocaleString("id-ID", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
const baseName = (p) => String(p).split(/[\\/]/).pop();

let toastTimer = null;
function toast(msg, kind = "") {
  const t = $("#toast");
  t.textContent = msg;
  t.className = `show ${kind}`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.className = ""; }, kind === "bad" ? 7000 : 3500);
}
async function act(fn, okMsg) {
  try { const r = await fn(); if (okMsg) toast(okMsg, "good"); return r; } catch (e) { toast(e.message, "bad"); return undefined; }
}

async function loadState() {
  S = await window.api.state();
  const m = $("#side-mode");
  m.className = `side-mode ${S.settings.publish ? "live" : "dry"}`;
  m.textContent = S.settings.publish ? "MODE LIVE — unggahan sungguhan aktif" : "Mode uji (dry-run) — tidak ada yang diunggah";
  return S;
}

// ───────────────────────────── Antrian ─────────────────────────────
function modeBanner() {
  const live = S.settings.publish;
  return h("div", { id: "mode-banner", class: `banner ${live ? "live" : "dry"}` },
    h("div", null,
      h("b", null, live ? "MODE LIVE" : "Mode uji (dry-run)"),
      live ? "Video yang sudah jatuh tempo akan diunggah sungguhan ke akun yang terhubung. Privasi mengikuti pilihan per video (bawaan: private)."
        : "Aplikasi hanya memeriksa video & caption. TIDAK ada yang diunggah sampai Anda mengaktifkan mode LIVE."),
    h("button", { class: `btn ${live ? "" : "primary"}`, onclick: () => setPublish(!live) }, live ? "Kembali ke dry-run" : "Aktifkan mode LIVE"));
}
async function setPublish(on) {
  if (on && !confirm("Aktifkan mode LIVE?\n\nVideo yang sudah jatuh tempo akan benar-benar diunggah ke akun yang terhubung. Pastikan akun, jadwal, dan privasi sudah benar.")) return;
  await act(() => window.api.setSettings({ publish: on }), on ? "Mode LIVE aktif" : "Kembali ke dry-run");
  await loadState();
  render();
}

function jobRow(j) {
  const ch = S.channels.find((c) => c.id === j.channel);
  const finished = ["done", "cancelled"].includes(j.status);
  const canRetry = j.targets.some((t) => ["failed", "skipped"].includes(t.status)) && j.status !== "cancelled";
  return h("tr", null,
    h("td", null, fmtDate(j.scheduledAt), h("div", { class: "muted" }, new Date(j.scheduledAt) > new Date() ? "belum jatuh tempo" : "jatuh tempo")),
    h("td", null, h("b", null, j.title),
      h("div", { class: "muted mono" }, `${j.media.name} · ${(j.media.size / 1e6).toFixed(1)} MB${j.media.durationS ? ` · ${j.media.durationS.toFixed(0)} dtk` : ""} · ${j.privacy ?? ""}`)),
    h("td", null, ch ? ch.display_name : j.channel, h("div", { class: "muted" }, ch?.handle ?? "")),
    h("td", null,
      j.targets.map((t) => h("div", null,
        h("span", { class: `chip ${t.status}`, title: t.dryRun && t.status === "pending" ? "sudah lulus uji dry-run" : "" }, `${t.label}: ${STATUS_ID[t.status] ?? t.status}${t.dryRun && t.status === "pending" ? " ✓uji" : ""}`),
        t.url ? h("button", { class: "btn small", onclick: () => act(() => window.api.openUrl(t.url)) }, "Buka") : null,
        t.error ? h("div", { class: "err" }, t.error) : null))),
    h("td", null,
      h("span", { class: `chip ${j.status}` }, JOB_ID[j.status] ?? j.status), h("br"),
      finished ? null : h("button", { class: "btn small danger", onclick: async () => { if (confirm(`Batalkan "${j.title}"?`)) { await act(() => window.api.cancel(j.id), "Dibatalkan"); refreshQueue(); } } }, "Batal"),
      " ",
      canRetry ? h("button", { class: "btn small", onclick: async () => { if (confirm("Jadwalkan ulang target yang gagal?\n\nJika kegagalan sebelumnya [INTERRUPTED], cek dulu di platform apakah videonya sempat tayang agar tidak dobel.")) { await act(() => window.api.retry(j.id), "Dijadwalkan ulang"); refreshQueue(); } } }, "Coba lagi") : null));
}

async function refreshQueue() {
  if (!$("#queue-body")) return;
  const jobs = await act(() => window.api.jobs());
  const body = $("#queue-body"); // re-query: the page may have been re-rendered while we awaited
  if (!jobs || !body) return;
  body.replaceChildren(...(jobs.length ? jobs.map(jobRow) : [h("tr", null, h("td", { colspan: 5, class: "empty" }, "Belum ada video di antrian. Buka “Unggah baru” untuk menambahkan.")) ]));
}

function renderQueue() {
  return h("div", null,
    h("h1", null, "Antrian unggahan"),
    h("p", { class: "sub" }, "Aplikasi memeriksa antrian tiap menit selama berjalan (juga saat jendela ditutup — ia tetap hidup di tray)."),
    modeBanner(),
    h("div", { class: "card" }, h("table", null,
      h("thead", null, h("tr", null, ["Jadwal", "Video", "Channel", "Platform", "Status"].map((t) => h("th", null, t)))),
      h("tbody", { id: "queue-body" }))));
}

// ───────────────────────────── Unggah baru ─────────────────────────────
function renderUpload() {
  if (!draft.channel || !S.channels.some((c) => c.id === draft.channel)) draft.channel = S.channels[0].id;
  const ch = () => S.channels.find((c) => c.id === draft.channel);
  const platformBox = h("div", { class: "checks" });
  const schedHint = h("small", null, "");
  const fileLabel = h("span", { class: draft.file ? "mono" : "muted" }, draft.file ? baseName(draft.file) : "belum ada file");
  const atInput = h("input", { type: "datetime-local", value: draft.at, disabled: draft.auto, oninput: (e) => { draft.at = e.target.value; } });
  const privSel = h("select", { onchange: (e) => { draft.privacy = e.target.value; privNote.textContent = privText(); } },
    ["private", "unlisted", "public"].map((p) => h("option", { value: p }, { private: "Private (hanya Anda)", unlisted: "Unlisted / teman", public: "Public (semua orang)" }[p])));
  const privText = () => draft.privacy === "public" ? "Public: siapa pun bisa melihat. YouTube/TikTok yang API-nya belum diaudit akan memaksa video tetap private." : "Aman: video tidak terlihat publik sampai Anda mengubahnya di platform.";
  const privNote = h("div", { class: "help" }, "");

  function drawChannelDependent() {
    const c = ch();
    if (!draft.privacy) draft.privacy = c.privacy;
    privSel.value = draft.privacy; privNote.textContent = privText();
    if (!draft.platforms || !draft.platforms.every((p) => c.accounts.some((a) => a.platform === p))) draft.platforms = c.accounts.filter((a) => a.ready).map((a) => a.platform);
    if (!draft.platforms.length) draft.platforms = c.accounts.map((a) => a.platform);
    platformBox.replaceChildren(...c.accounts.map((a) => h("label", { class: `check ${a.ready ? "" : "off"}` },
      h("input", { type: "checkbox", checked: draft.platforms.includes(a.platform), onchange: (e) => { draft.platforms = e.target.checked ? [...draft.platforms, a.platform] : draft.platforms.filter((p) => p !== a.platform); } }),
      a.label, a.ready ? null : h("small", null, "(akun belum lengkap)"))));
    schedHint.textContent = `Slot otomatis: ${c.slots.join(", ")} (${c.timezone}). Waktu manual juga dalam ${c.timezone}.`;
  }

  const channelSel = h("select", { onchange: (e) => { draft.channel = e.target.value; draft.platforms = null; draft.privacy = null; drawChannelDependent(); } },
    S.channels.map((c) => h("option", { value: c.id, selected: c.id === draft.channel }, `${c.display_name} (${c.handle})`)));

  const titleIn = h("input", { type: "text", maxlength: 100, value: draft.title, oninput: (e) => { draft.title = e.target.value; } });
  const hookIn = h("textarea", { oninput: (e) => { draft.hook = e.target.value; } }); hookIn.value = draft.hook;
  const tagsIn = h("input", { type: "text", value: draft.tags, placeholder: "contoh: kampung, lucu", oninput: (e) => { draft.tags = e.target.value; } });
  const submit = h("button", { class: "btn primary", onclick: async () => {
    submit.disabled = true;
    const r = await act(() => window.api.enqueue({ channel: draft.channel, file: draft.file, title: draft.title, hook: draft.hook, tags: draft.tags, platforms: draft.platforms, privacy: draft.privacy, at: draft.auto ? "" : draft.at.replace("T", " ") }));
    submit.disabled = false;
    if (r) { toast(`Masuk antrian: ${fmtDate(r.scheduledAt)}`, "good"); Object.assign(draft, { file: null, title: "", hook: "", tags: "", auto: true, at: "" }); go("queue"); }
  } }, "Masukkan ke antrian");

  const el = h("div", null,
    h("h1", null, "Unggah video baru"),
    h("p", { class: "sub" }, "Video masuk antrian dan diunggah otomatis pada jadwalnya (mode LIVE) atau hanya diuji (dry-run)."),
    h("div", { class: "card" },
      h("label", null, "Channel"), channelSel,
      h("label", null, "File video", h("small", null, ".mp4 / .mov, vertikal 9:16")),
      h("div", { class: "row" }, h("button", { class: "btn", onclick: async () => { const f = await act(() => window.api.pickVideo()); if (f) { draft.file = f; fileLabel.textContent = baseName(f); fileLabel.className = "mono"; if (!draft.title) { draft.title = baseName(f).replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ").replace(/\s*1080p\s*$/i, "").trim(); titleIn.value = draft.title; } } } }, "Pilih video…"), fileLabel),
      h("label", null, "Judul", h("small", null, "maks. 100 karakter")), titleIn,
      h("label", null, "Kalimat pembuka / deskripsi singkat", h("small", null, "opsional, masuk ke caption")), hookIn,
      h("label", null, "Tag tambahan", h("small", null, "opsional, pisahkan dengan koma")), tagsIn),
    h("div", { class: "card" }, h("h2", null, "Platform"), platformBox),
    h("div", { class: "card" }, h("h2", null, "Jadwal & privasi"),
      h("div", { class: "row" },
        h("label", { class: "check" }, h("input", { type: "radio", name: "sched", checked: draft.auto, onchange: () => { draft.auto = true; atInput.disabled = true; } }), "Slot berikutnya otomatis"),
        h("label", { class: "check" }, h("input", { type: "radio", name: "sched", checked: !draft.auto, onchange: () => { draft.auto = false; atInput.disabled = false; } }), "Pilih waktu"),
        atInput),
      h("div", { class: "help" }, schedHint),
      h("label", null, "Privasi"), privSel, privNote),
    submit);
  drawChannelDependent();
  return el;
}

// ───────────────────────────── Akun ─────────────────────────────
const HELP = {
  youtube_shorts: "Google Cloud Console → aktifkan YouTube Data API v3 → buat OAuth client tipe “Desktop app”. Isi Client ID & secret di sini, simpan, lalu klik “Hubungkan YouTube” dan pilih channel yang benar di browser. API yang belum diaudit Google memaksa video menjadi private.",
  tiktok: "developers.tiktok.com → buat app dengan Content Posting API (scope video.publish). App yang belum diaudit TikTok hanya bisa memposting privat (SELF_ONLY).",
  instagram_reels: "Butuh akun Instagram Professional yang tertaut ke Facebook Page. Token harus punya izin instagram_content_publish.",
  facebook_reels: "Page access token dengan izin pages_manage_posts dan pages_read_engagement.",
};

function accountRow(ch, a) {
  const wrap = h("div", { class: "acct" });
  const inputs = new Map();
  const draw = () => {
    const open = openAccounts.has(a.account_ref);
    const head = h("div", { class: "acct-head" },
      h("span", { class: "name" }, a.label),
      h("span", { class: `chip ${a.ready ? "ready" : "missing"}` }, a.ready ? "siap" : `belum lengkap: ${a.missing.join(", ")}`),
      h("button", { class: "btn small", onclick: () => { open ? openAccounts.delete(a.account_ref) : openAccounts.add(a.account_ref); draw(); } }, open ? "Tutup" : "Atur"));
    const kids = [head];
    if (open) {
      inputs.clear();
      const form = h("div", { class: "acct-form" });
      for (const f of a.fields) {
        if (f.managed) { form.append(h("label", null, f.label), h("div", null, h("span", { class: `chip ${f.set ? "ready" : "missing"}` }, f.set ? "terhubung" : "belum terhubung"))); continue; }
        const inp = h("input", { type: f.secret ? "password" : "text", autocomplete: "off", spellcheck: "false", placeholder: f.secret ? (f.set ? "tersimpan — isi hanya untuk mengganti" : "") : "", value: f.secret ? "" : f.value });
        inputs.set(f.key, inp);
        form.append(h("label", null, f.label, f.optional ? h("small", null, "opsional") : null), inp);
      }
      const ytSet = a.fields.filter((f) => !f.managed && f.set).length >= 2;
      form.append(h("div", { class: "row mt14" },
        h("button", { class: "btn primary", onclick: async () => {
          const values = {}; for (const [k, i] of inputs) if (i.value.trim()) values[k] = i.value;
          if (!Object.keys(values).length) return toast("Tidak ada yang diisi");
          const ok = await act(() => window.api.saveCredentials(values), "Tersimpan (terenkripsi)");
          if (ok) { await loadState(); render(); }
        } }, "Simpan"),
        a.platform === "youtube_shorts" ? h("button", { class: "btn", disabled: !ytSet, title: ytSet ? "" : "Simpan Client ID & secret dulu", onclick: async () => {
          toast("Browser akan terbuka — pilih channel YouTube yang benar lalu izinkan.");
          const ok = await act(() => window.api.connectYoutube(a.account_ref), "YouTube terhubung");
          if (ok) { await loadState(); render(); }
        } }, a.fields.find((f) => f.managed)?.set ? "Hubungkan ulang YouTube" : "Hubungkan YouTube") : null,
        h("button", { class: "btn danger", onclick: async () => { if (confirm(`Hapus semua kredensial ${a.label} untuk ${ch.display_name}?`)) { const ok = await act(() => window.api.clearAccount(a.account_ref), "Dihapus"); if (ok) { await loadState(); render(); } } } }, "Hapus kredensial")));
      form.append(h("div", { class: "help" }, HELP[a.platform]));
      kids.push(form);
    }
    wrap.replaceChildren(...kids);
  };
  draw();
  return wrap;
}

function renderAccounts() {
  return h("div", null,
    h("h1", null, "Akun sosial media"),
    h("p", { class: "sub" }, "Kredensial disimpan terenkripsi (Windows DPAPI) hanya di komputer ini dan tidak pernah ditampilkan kembali. Aplikasi ini hanya berbicara dengan API resmi tiap platform."),
    !S.vault.ok ? h("div", { class: "banner live" }, h("div", null, h("b", null, "Penyimpanan kredensial tidak bisa dibaca"), S.vault.error)) : null,
    S.channels.map((ch) => h("div", { class: "card" }, h("h2", null, `${ch.display_name} `, h("span", { class: "muted" }, ch.handle)), h("div", { class: "muted mb6" }, ch.niche), ch.accounts.map((a) => accountRow(ch, a)))));
}

// ───────────────────────────── Pengaturan & log ─────────────────────────────
async function refreshLog() {
  const pre = $("#log");
  if (!pre) return;
  const lines = await act(() => window.api.log());
  if (!lines || !$("#log")) return;
  const stick = pre.scrollTop + pre.clientHeight >= pre.scrollHeight - 8;
  pre.textContent = lines.length ? lines.join("\n") : "(log kosong)";
  if (stick) pre.scrollTop = pre.scrollHeight;
}

function renderSettings() {
  const sw = (title, desc, key, onChange) => h("div", { class: "switch" }, h("div", null, h("b", null, title), h("div", { class: "muted" }, desc)),
    h("input", { type: "checkbox", checked: S.settings[key], class: "big-check", onchange: (e) => onChange(e.target.checked, e.target) }));
  return h("div", null,
    h("h1", null, "Pengaturan & log"),
    h("p", { class: "sub" }, "Status aplikasi dan catatan aktivitas terbaru."),
    h("div", { class: "card" },
      sw("Mode LIVE", "Mati = dry-run (aman). Hidup = video jatuh tempo diunggah sungguhan.", "publish", async (on, box) => { box.checked = !on; await setPublish(on); }),
      sw("Mulai otomatis saat Windows menyala", "Berjalan di tray tanpa membuka jendela. Hanya berlaku pada aplikasi hasil build (.exe).", "autostart", async (on) => { await act(() => window.api.setSettings({ autostart: on }), on ? "Autostart aktif" : "Autostart mati"); await loadState(); })),
    h("div", { class: "card" }, h("h2", null, "Status"),
      h("div", null, "Penyimpanan kredensial: ", h("span", { class: `chip ${S.vault.ok ? "ready" : "missing"}` }, S.vault.ok ? "terenkripsi & terbaca" : "bermasalah")),
      h("div", { class: "mt8" }, "ffprobe (cek rasio & durasi video): ", h("span", { class: `chip ${S.ffprobe ? "ready" : "missing"}` }, S.ffprobe ? "tersedia" : "tidak ditemukan — hanya cek ukuran file")),
      h("div", { class: "mt8" }, "Pengecekan terakhir: ", S.lastRun ? `${fmtDate(S.lastRun.at)} (${S.lastRun.dryRun ? "dry-run" : "LIVE"}, ${S.lastRun.processed} target)` : "belum ada"),
      h("div", { class: "muted mono mt8" }, `Data: ${S.dataDir}`),
      h("div", { class: "row mt14" }, h("button", { class: "btn", onclick: async () => { const r = await act(() => window.api.runNow()); if (r) { toast(r.skipped ? `Dilewati: ${r.skipped}` : `Selesai: ${r.processed ?? 0} target diproses`, "good"); await loadState(); refreshLog(); } } }, "Cek antrian sekarang"))),
    h("div", { class: "card" }, h("h2", null, "Log"), h("pre", { id: "log", class: "log" }, "…")));
}

// ───────────────────────────── routing ─────────────────────────────
function render() {
  const root = $("#page");
  const view = { queue: renderQueue, upload: renderUpload, accounts: renderAccounts, settings: renderSettings }[page]();
  root.replaceChildren(view);
  document.querySelectorAll("nav button").forEach((b) => b.classList.toggle("active", b.dataset.page === page));
  if (page === "queue") refreshQueue();
  if (page === "settings") refreshLog();
}
async function go(p) { page = p; await act(loadState); render(); }

document.querySelectorAll("nav button").forEach((b) => b.addEventListener("click", () => go(b.dataset.page)));
setInterval(async () => {
  if (page === "queue") { await act(loadState); refreshQueue(); const old = $("#mode-banner"); if (old && S) old.replaceWith(modeBanner()); }
  if (page === "settings") refreshLog();
}, 4000);
go("queue");
