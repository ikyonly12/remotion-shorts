import fs from "node:fs";
import path from "node:path";
import { rel } from "./paths.mjs";

/** Read JSON; on a syntax error report the line and column instead of a stack trace. */
export function readJson(file) {
  const text = fs.readFileSync(file, "utf8").replace(/^﻿/, "");
  try {
    return { ok: true, data: JSON.parse(text) };
  } catch (err) {
    const m = /position (\d+)/.exec(String(err.message));
    let where = "";
    if (m) {
      const pos = Number(m[1]);
      const before = text.slice(0, pos).split("\n");
      where = ` (line ${before.length}, column ${before[before.length - 1].length + 1})`;
    }
    return {
      ok: false,
      error: `invalid JSON${where}: ${String(err.message).split("\n")[0]}`,
    };
  }
}

export function readJsonOrNull(file) {
  if (!fs.existsSync(file)) return null;
  const r = readJson(file);
  return r.ok ? r.data : null;
}

/** Stable, pretty JSON with a trailing newline (diff-friendly for every tool). */
export function writeJson(file, data) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(data, null, 2) + "\n", "utf8");
}

export function readJsonl(file) {
  if (!fs.existsSync(file)) return [];
  const out = [];
  fs.readFileSync(file, "utf8")
    .split("\n")
    .forEach((line, i) => {
      if (!line.trim()) return;
      try {
        out.push(JSON.parse(line));
      } catch {
        throw new Error(`${rel(file)} line ${i + 1} is not valid JSON`);
      }
    });
  return out;
}

export function appendJsonl(file, obj) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.appendFileSync(file, JSON.stringify(obj) + "\n", "utf8");
}

export function listDirs(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .filter((e) => e.isDirectory())
    .map((e) => e.name)
    .sort();
}

export function walkFiles(dir, exts, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === "node_modules" || e.name.startsWith(".")) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walkFiles(p, exts, out);
    else if (!exts || exts.includes(path.extname(e.name))) out.push(p);
  }
  return out;
}
