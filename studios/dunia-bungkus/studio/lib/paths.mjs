// Every path the studio uses is derived from this file's location, never from
// process.cwd(), so commands behave the same from any working directory.
import path from "node:path";
import { fileURLToPath } from "node:url";

export const STUDIO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");

export const P = {
  root: STUDIO_ROOT,
  content: path.join(STUDIO_ROOT, "content"),
  characters: path.join(STUDIO_ROOT, "content", "characters"),
  worlds: path.join(STUDIO_ROOT, "content", "worlds"),
  arcs: path.join(STUDIO_ROOT, "content", "arcs"),
  episodes: path.join(STUDIO_ROOT, "content", "episodes"),
  canon: path.join(STUDIO_ROOT, "canon"),
  ledgerDir: path.join(STUDIO_ROOT, "canon", "ledger"),
  claims: path.join(STUDIO_ROOT, "canon", "claims"),
  votes: path.join(STUDIO_ROOT, "canon", "votes"),
  schedule: path.join(STUDIO_ROOT, "canon", "schedule.json"),
  board: path.join(STUDIO_ROOT, "canon", "BOARD.md"),
  schemas: path.join(STUDIO_ROOT, "studio", "schemas"),
  explain: path.join(STUDIO_ROOT, "studio", "explain"),
  templates: path.join(STUDIO_ROOT, "studio", "templates"),
  library: path.join(STUDIO_ROOT, "library"),
  engine: path.join(STUDIO_ROOT, "engine"),
  generated: path.join(STUDIO_ROOT, "engine", "generated"),
  experience: path.join(STUDIO_ROOT, "experience"),
  out: path.join(STUDIO_ROOT, "out"),
  repoRoot: path.resolve(STUDIO_ROOT, "..", ".."),
};

/** Path relative to the studio root, with forward slashes (stable in messages). */
export const rel = (p) => path.relative(STUDIO_ROOT, p).split(path.sep).join("/");
