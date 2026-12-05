// Sosmed Uploader — Windows desktop app (Electron). Local only: no server, no cloud, no LLM.
// Credentials live in an encrypted vault (Windows DPAPI via Electron safeStorage) in %APPDATA%.
import { app, BrowserWindow, ipcMain, dialog, shell, safeStorage, Tray, Menu, nativeImage, session } from "electron";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { Vault } from "./lib/vault.mjs";
import { createService } from "./lib/service.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SMOKE = process.env.SOSMED_UPLOADER_SMOKE === "1";
const HIDDEN = process.argv.includes("--hidden");
const INDEX = path.join(HERE, "renderer", "index.html");
const INDEX_URL = pathToFileURL(INDEX).href;

if (SMOKE && process.env.SOSMED_UPLOADER_DATA) app.setPath("userData", process.env.SOSMED_UPLOADER_DATA);
app.setName("Sosmed Uploader");

if (!app.requestSingleInstanceLock()) { app.quit(); process.exit(0); }

// Repo layout: uploader/desktop/../../config. Packaged layout: <app>/desktop/../config.
const CONFIG_DIR = [path.join(HERE, "..", "..", "config"), path.join(HERE, "..", "config")].find((d) => fs.existsSync(path.join(d, "channels.json")));
const ROOT = path.resolve(CONFIG_DIR ?? HERE, "..");

let win = null, tray = null, quitting = false, service = null;

function loadChannels(userDir) {
  const override = path.join(userDir, "channels.json"); // optional per-user override (same schema as config/channels.json)
  const file = fs.existsSync(override) ? override : path.join(CONFIG_DIR ?? "", "channels.json");
  if (!fs.existsSync(file)) throw new Error(`channels.json tidak ditemukan (dicari di ${CONFIG_DIR ?? "config/"} dan ${override})`);
  return JSON.parse(fs.readFileSync(file, "utf8")).channels;
}

function showWindow() {
  if (!win) return;
  if (win.isMinimized()) win.restore();
  win.show();
  win.focus();
}

function createWindow() {
  win = new BrowserWindow({
    width: 1120, height: 780, minWidth: 900, minHeight: 600, show: false, backgroundColor: "#12141a", title: "Sosmed Uploader",
    icon: path.join(HERE, "assets", "icon.png"),
    webPreferences: { preload: path.join(HERE, "preload.cjs"), contextIsolation: true, sandbox: true, nodeIntegration: false, webSecurity: true },
  });
  win.webContents.setWindowOpenHandler(() => ({ action: "deny" }));
  win.webContents.on("will-navigate", (e, url) => { if (url !== INDEX_URL && !url.startsWith(`${INDEX_URL}#`)) e.preventDefault(); });
  win.on("close", (e) => { if (!quitting) { e.preventDefault(); win.hide(); } });
  win.once("ready-to-show", () => { if (!HIDDEN && !SMOKE) win.show(); });
  return win.loadFile(INDEX);
}

function createTray() {
  const icon = nativeImage.createFromPath(path.join(HERE, "assets", "icon.png")).resize({ width: 16, height: 16 });
  tray = new Tray(icon);
  tray.setToolTip("Sosmed Uploader — berjalan di latar belakang");
  tray.setContextMenu(Menu.buildFromTemplate([
    { label: "Buka Sosmed Uploader", click: showWindow },
    { label: "Cek antrian sekarang", click: () => service.tick({ force: true }) },
    { type: "separator" },
    { label: "Keluar (hentikan unggahan otomatis)", click: () => { quitting = true; app.quit(); } },
  ]));
  tray.on("click", showWindow);
}

function applyAutostart(enabled) {
  if (app.isPackaged) app.setLoginItemSettings({ openAtLogin: enabled, args: ["--hidden"] });
}

function register() {
  // ok()/fail() keep error messages intact across IPC (Electron otherwise wraps them in noise)
  const handle = (channel, fn) => ipcMain.handle(channel, async (e, ...args) => {
    if (!e.senderFrame?.url?.startsWith(INDEX_URL)) return { ok: false, error: "sender tidak dikenal" };
    try { return { ok: true, data: await fn(...args) }; } catch (err) { return { ok: false, error: err.message }; }
  });
  handle("state", () => service.getState());
  handle("jobs", () => service.listJobs());
  handle("log", () => service.getLog());
  handle("cred:save", (values) => service.setCredentials(values));
  handle("cred:clear", (ref) => service.clearAccount(String(ref)));
  handle("yt:connect", (ref) => service.connectYoutube(String(ref)));
  handle("job:enqueue", (job) => service.enqueue(job));
  handle("job:cancel", (id) => service.cancel(String(id)));
  handle("job:retry", (id, platform) => service.retry(String(id), platform ? String(platform) : undefined));
  handle("settings:set", (patch) => { const st = service.setSettings(patch); if ("autostart" in patch) applyAutostart(st.settings.autostart); return st; });
  handle("run:now", () => service.tick({ force: true }));
  handle("open:url", (url) => {
    const u = new URL(String(url));
    if (u.protocol !== "https:" || !job_url_ok(u)) throw new Error("link tidak diizinkan");
    return shell.openExternal(u.href);
  });
  handle("pick:video", async () => {
    const r = await dialog.showOpenDialog(win, { title: "Pilih video", properties: ["openFile"], filters: [{ name: "Video", extensions: ["mp4", "mov", "m4v"] }] });
    return r.canceled ? null : r.filePaths[0];
  });
}

// Only platform pages we ourselves produce links to (published video URLs).
const job_url_ok = (u) => /(^|\.)(youtube\.com|youtu\.be|tiktok\.com|instagram\.com|facebook\.com)$/.test(u.hostname);

async function smokeTest() {
  const probe = await win.webContents.executeJavaScript(`new Promise(async (resolve) => {
    await new Promise((r) => setTimeout(r, 600));
    const out = { api: typeof window.api, nodeLeak: typeof require + "/" + typeof process, nav: document.querySelectorAll("nav button").length,
      banner: document.querySelector("#mode-banner")?.textContent ?? null, rows: document.querySelectorAll("#queue-body tr").length, title: document.title };
    try { const st = await window.api.state(); out.channels = st.channels.length; out.vaultOk = st.vault.ok; out.publish = st.settings.publish; } catch (e) { out.stateError = e.message; }
    resolve(out);
  })`);
  console.log("SMOKE " + JSON.stringify(probe));
  if (process.env.SOSMED_UPLOADER_SMOKE_OUT) fs.writeFileSync(process.env.SOSMED_UPLOADER_SMOKE_OUT, JSON.stringify(probe, null, 2)); // Windows GUI apps do not reliably print to a pipe
  if (process.env.SOSMED_UPLOADER_SHOTS) await captureShots(process.env.SOSMED_UPLOADER_SHOTS, process.env.SOSMED_UPLOADER_SHOT_VIDEO);
  quitting = true;
  app.quit();
}

// Dev aid (env-gated): enqueue a sample video through the real IPC path and save a PNG of each page.
async function captureShots(dir, video) {
  fs.mkdirSync(dir, { recursive: true });
  const run = (js) => win.webContents.executeJavaScript(js);
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const consoleLines = [];
  win.webContents.on("console-message", (e) => consoleLines.push(`${e.level}: ${e.message}`));
  if (video) {
    const r = await run(`window.api.enqueue(${JSON.stringify({ channel: "cerita.kampung", file: video, title: "Contoh: Gorengan Lima Ratus", hook: "Harga gorengan naik lagi.", platforms: ["youtube_shorts", "tiktok"], privacy: "private", at: "2030-01-01 19:00" })}).then((j) => j.id, (e) => "ERR " + e.message)`);
    console.log("ENQUEUE " + r);
    fs.writeFileSync(path.join(dir, "enqueue.txt"), String(r));
  }
  win.setSize(1120, 780);
  for (const pg of ["queue", "upload", "accounts", "settings"]) {
    await run(`document.querySelector('nav button[data-page="${pg}"]').click()`);
    if (pg === "accounts") await run(`document.querySelector(".acct-head .btn")?.click()`);
    await sleep(700);
    fs.writeFileSync(path.join(dir, `${pg}.png`), (await win.webContents.capturePage()).toPNG());
  }
  const diag = await run(`refreshQueue().then(() => "refreshQueue ok", (e) => "refreshQueue ERR " + e.stack)`);
  fs.writeFileSync(path.join(dir, "diag.txt"), String(diag));
  // Real DPAPI check: a fake token must be saved encrypted and never come back through the state API.
  const SECRET = "FAKE-TOKEN-do-not-use-9f8e7d6c5b4a";
  const st = await run(`window.api.saveCredentials({ CERITA_KAMPUNG_IG_USER_ID: "17841400000000000", CERITA_KAMPUNG_IG_ACCESS_TOKEN: "${SECRET}" }).then((s) => JSON.stringify(s), (e) => "ERR " + e.message)`);
  const onDisk = fs.readFileSync(path.join(app.getPath("userData"), "vault.bin")).toString("latin1");
  fs.writeFileSync(path.join(dir, "vault-check.json"), JSON.stringify({ stateLeaksSecret: String(st).includes(SECRET), diskHasPlaintext: onDisk.includes(SECRET) || onDisk.includes("ACCESS_TOKEN"), diskBytes: onDisk.length, igReady: JSON.parse(st).channels[0].accounts.find((a) => a.platform === "instagram_reels").ready }));
  fs.writeFileSync(path.join(dir, "console.txt"), consoleLines.join(String.fromCharCode(10)));
}

app.on("second-instance", showWindow);
app.on("before-quit", () => { quitting = true; service?.stop(); });
app.on("window-all-closed", () => {}); // keep running in the tray so scheduled uploads still happen

// NOTE: do not top-level-await ready — with an ESM main Electron only emits `ready` after this module finishes evaluating (deadlock).
app.whenReady().then(async () => {
  session.defaultSession.setPermissionRequestHandler((_wc, _perm, cb) => cb(false));
  Menu.setApplicationMenu(Menu.buildFromTemplate([{ label: "Edit", submenu: [{ role: "undo" }, { role: "redo" }, { type: "separator" }, { role: "cut" }, { role: "copy" }, { role: "paste" }, { role: "selectAll" }] }]));

  const userDir = app.getPath("userData");
  const vault = new Vault({
    file: path.join(userDir, "vault.bin"),
    encrypt: (s) => {
      if (!safeStorage.isEncryptionAvailable()) throw new Error("[VAULT_UNAVAILABLE] Windows tidak menyediakan enkripsi (DPAPI) untuk akun ini; kredensial tidak akan disimpan tanpa enkripsi.");
      return safeStorage.encryptString(s);
    },
    decrypt: (buf) => safeStorage.decryptString(buf),
  });
  service = createService({ root: ROOT, userDir, vault, channels: loadChannels(userDir), openExternal: (url) => shell.openExternal(url) });
  register();
  await createWindow();
  createTray();
  if (SMOKE) await smokeTest();
  else service.start(60_000);
}).catch((e) => { dialog.showErrorBox("Sosmed Uploader gagal start", String(e.message ?? e)); app.exit(1); });
