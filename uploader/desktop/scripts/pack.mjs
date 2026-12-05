// Builds a double-clickable Windows app: out/uploader-app/SosmedUploader-win32-x64/SosmedUploader.exe
//   npm run pack          (from uploader/desktop)
// Stages exactly what the app needs (desktop/, uploader lib/, config/channels.json) then runs @electron/packager.
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const DESKTOP = path.resolve(HERE, "..");
const UPLOADER = path.resolve(DESKTOP, "..");
const ROOT = path.resolve(UPLOADER, "..");
const STAGE = path.join(ROOT, "out", "uploader-stage");
const OUT = path.join(ROOT, "out", "uploader-app");

fs.rmSync(STAGE, { recursive: true, force: true });
const copy = (from, to) => fs.cpSync(from, to, { recursive: true });
for (const f of ["main.mjs", "preload.cjs"]) copy(path.join(DESKTOP, f), path.join(STAGE, "desktop", f));
for (const d of ["lib", "renderer", "assets"]) copy(path.join(DESKTOP, d), path.join(STAGE, "desktop", d));
copy(path.join(UPLOADER, "lib"), path.join(STAGE, "lib"));
copy(path.join(ROOT, "config", "channels.json"), path.join(STAGE, "config", "channels.json"));
const pkg = JSON.parse(fs.readFileSync(path.join(DESKTOP, "package.json"), "utf8"));
fs.writeFileSync(path.join(STAGE, "package.json"), JSON.stringify({ name: pkg.name, productName: "Sosmed Uploader", version: pkg.version, author: "local", description: pkg.description, main: "desktop/main.mjs", type: "module" }, null, 2));

const electronVersion = JSON.parse(fs.readFileSync(path.join(DESKTOP, "node_modules", "electron", "package.json"), "utf8")).version;
const q = (x) => `"${x}"`; // paths contain spaces; the shell is needed to run npx.cmd on Windows
const cmd = ["npx --yes @electron/packager", q(STAGE), "SosmedUploader", "--platform=win32", "--arch=x64", `--electron-version=${electronVersion}`,
  `--out=${q(OUT)}`, "--overwrite", `--icon=${q(path.join(DESKTOP, "assets", "icon.ico"))}`, "--prune=false"].join(" ");
const r = spawnSync(cmd, { stdio: "inherit", shell: true });
process.exit(r.status ?? 1);
