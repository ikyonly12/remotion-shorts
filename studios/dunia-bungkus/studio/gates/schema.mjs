// GATE schema: every JSON document in content/ and canon/ matches its schema,
// and every id equals its folder name.
import fs from "node:fs";
import path from "node:path";
import { P, rel } from "../lib/paths.mjs";
import { readJson, listDirs } from "../lib/json.mjs";
import { validate } from "../lib/schema.mjs";
import { Report } from "../lib/report.mjs";
import { episodesOf, arcIds } from "../lib/content.mjs";

const schemaCache = new Map();
export function loadSchema(name) {
  if (!schemaCache.has(name)) {
    const file = path.join(P.schemas, `${name}.schema.json`);
    schemaCache.set(name, fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : null);
  }
  return schemaCache.get(name);
}

/** Validate one file; push problems into the report. Returns parsed data or null. */
export function checkFile(r, file, schemaName, expectedId) {
  if (!fs.existsSync(file)) {
    r.fail("FILE_MISSING", rel(file), "file does not exist", `create it from \`node studio.mjs explain ${schemaName}\``);
    return null;
  }
  const parsed = readJson(file);
  if (!parsed.ok) {
    r.fail("JSON_SYNTAX", rel(file), parsed.error, "fix the JSON syntax (quotes, commas, brackets)");
    return null;
  }
  const schema = loadSchema(schemaName);
  if (!schema) return parsed.data;
  for (const e of validate(schema, parsed.data)) {
    r.fail("SCHEMA", `${rel(file)} ${e.path}`, e.what, e.fix || `see \`node studio.mjs explain ${schemaName}\``);
  }
  if (expectedId && parsed.data && parsed.data.id !== undefined && parsed.data.id !== expectedId) {
    r.fail("ID_FOLDER_MISMATCH", rel(file), `id "${parsed.data.id}" but folder is "${expectedId}"`, `set "id": "${expectedId}"`);
  }
  return parsed.data;
}

export function run() {
  const r = new Report("schema");
  for (const id of listDirs(P.characters)) {
    const dir = path.join(P.characters, id);
    checkFile(r, path.join(dir, "bible.json"), "character", id);
    checkFile(r, path.join(dir, "voice.json"), "voice");
    if (fs.existsSync(path.join(dir, "progress.json"))) checkFile(r, path.join(dir, "progress.json"), "progress");
  }
  for (const id of listDirs(P.worlds)) checkFile(r, path.join(P.worlds, id, "world.json"), "world", id);
  for (const id of listDirs(P.arcs)) checkFile(r, path.join(P.arcs, id, "arc.json"), "arc", id);
  if (fs.existsSync(P.claims)) {
    for (const f of fs.readdirSync(P.claims).filter((x) => x.endsWith(".json"))) checkFile(r, path.join(P.claims, f), "lock");
  }
  for (const arc of arcIds()) {
    for (const ep of episodesOf(arc)) {
      const f = path.join(ep.dir, "episode.json");
      if (fs.existsSync(f)) checkFile(r, f, "episode");
    }
  }
  return r;
}
