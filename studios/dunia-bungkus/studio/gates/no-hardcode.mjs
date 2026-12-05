// GATE no-hardcode: engine/, library/ and studio/ contain no story content.
//  - no character / world / arc id or name from content/ appears in code or library data
//  - no colour literal in engine code (colours come from library looks or content)
//  - no path to a specific episode
// engine/generated/ is excluded: it is regenerated from content by `node studio.mjs compile`.
import fs from "node:fs";
import path from "node:path";
import { P, rel } from "../lib/paths.mjs";
import { walkFiles } from "../lib/json.mjs";
import { Report } from "../lib/report.mjs";
import { arcs, characterIds, loadBible, worldIds, loadWorld } from "../lib/content.mjs";

const SCAN_DIRS = ["engine", "library", "studio", "previz"];
const SCAN_EXT = [".ts", ".tsx", ".mjs", ".js", ".json", ".md", ".py"];
const SKIP = [path.join(P.engine, "generated"), P.schemas];
const COLOR_RE = /(?<![\w&])#[0-9a-fA-F]{6}\b|\b0x[0-9a-fA-F]{6}\b/g;
const EPISODE_PATH_RE = /content\/episodes\/[a-z0-9-]+\/\d{2}/;

/** Every identity string a story owns. Short generic words are skipped to avoid noise. */
export function contentTokens() {
  const tokens = new Map();
  const add = (s, owner) => {
    if (typeof s !== "string") return;
    const t = s.trim().toLowerCase();
    if (t.length >= 4 && !t.startsWith("todo")) tokens.set(t, owner);
  };
  for (const id of characterIds()) {
    add(id, `character ${id}`);
    add(loadBible(id)?.display_name, `character ${id}`);
  }
  for (const id of worldIds()) {
    add(id, `world ${id}`);
    add(loadWorld(id)?.name, `world ${id}`);
  }
  for (const a of arcs()) {
    add(a.id, `arc ${a.id}`);
    add(a.title, `arc ${a.id}`);
  }
  return tokens;
}

export function run() {
  const r = new Report("no-hardcode");
  const tokens = contentTokens();
  const files = SCAN_DIRS.flatMap((d) => walkFiles(path.join(P.root, d), SCAN_EXT)).filter((f) => !SKIP.some((s) => f.startsWith(s)));

  for (const file of files) {
    const src = fs.readFileSync(file, "utf8");
    const lower = src.toLowerCase();
    const where = rel(file);
    for (const [tok, owner] of tokens) {
      const re = new RegExp(`(^|[^a-z0-9])${tok.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}([^a-z0-9]|$)`);
      if (re.test(lower)) {
        r.fail("CONTENT_IN_CODE", where, `contains "${tok}" which belongs to ${owner}`, "read it from content/ through the episode data instead of writing it in code");
      }
    }
    const isEngineCode = file.startsWith(P.engine) && /\.(ts|tsx)$/.test(file);
    if (isEngineCode) {
      const colors = src.match(COLOR_RE);
      if (colors) {
        r.fail("COLOR_IN_ENGINE", where, `colour literal(s) ${[...new Set(colors)].slice(0, 4).join(", ")}`, "move colours to library/looks/*.json or content palettes and pass them in");
      }
    }
    if (EPISODE_PATH_RE.test(src) && !file.startsWith(path.join(P.root, "studio"))) {
      r.fail("EPISODE_PATH_IN_CODE", where, "references a specific episode folder", "episodes are discovered from content/ at compile time");
    }
  }
  return r;
}
