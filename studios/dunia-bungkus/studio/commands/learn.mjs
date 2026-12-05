// `node studio.mjs learn --code <CODE> --what "<what went wrong>" --fix "<the rule>" --gate <gate-name> --change <file-or-commit>`
// `node studio.mjs learn --audit`
// experience/lessons.json is the studio's memory across models. A lesson is only real when a
// gate enforces it: name the gate that now catches it and the file/commit that implemented it.
// Without both it is stored as UNENFORCED and `learn --audit` fails until someone wires it.
import path from "node:path";
import { P } from "../lib/paths.mjs";
import { parseArgs, holderOf } from "../lib/args.mjs";
import { die } from "../lib/report.mjs";
import { readJsonOrNull, writeJson } from "../lib/json.mjs";
import { GATES } from "../gates/index.mjs";

const FILE = path.join(P.experience, "lessons.json");
const load = () => readJsonOrNull(FILE) ?? { version: 1, lessons: [] };

export function learn(argv) {
  const a = parseArgs(argv, ["audit"]);
  const db = load();
  if (a.audit) {
    const bad = db.lessons.filter((l) => l.status !== "enforced");
    console.log(`lessons: ${db.lessons.length}, enforced: ${db.lessons.length - bad.length}`);
    for (const l of bad) console.log(`  ✗ [${l.status.toUpperCase()}] ${l.id} ${l.code}: ${l.what}\n    FIX: wire a gate (studio/gates/) that catches it, then \`node studio.mjs learn --id ${l.id} --gate <name> --change <file>\``);
    return bad.length === 0;
  }
  if (typeof a.id === "string") { // upgrade an existing lesson
    const l = db.lessons.find((x) => x.id === a.id);
    if (!l) die("LEARN_ID", `no lesson "${a.id}"`, "node studio.mjs learn --audit");
    if (!GATES[a.gate]) die("LEARN_GATE", `gate "${a.gate ?? ""}" does not exist`, `one of: ${Object.keys(GATES).join(", ")}`);
    if (typeof a.change !== "string") die("LEARN_CHANGE", "--change <file or commit> is required", "name the file/commit that implemented the check");
    Object.assign(l, { gate: a.gate, gate_change: a.change, status: "enforced" });
    writeJson(FILE, db);
    console.log(`✓ ${l.id} is now enforced by gate ${a.gate}`);
    return true;
  }
  for (const k of ["code", "what", "fix"]) if (typeof a[k] !== "string") die("LEARN_ARGS", `--${k} is required`, 'node studio.mjs learn --code <CODE> --what "..." --fix "..." [--gate <name> --change <file>]');
  const enforced = typeof a.gate === "string" && GATES[a.gate] && typeof a.change === "string";
  if (typeof a.gate === "string" && !GATES[a.gate]) die("LEARN_GATE", `gate "${a.gate}" does not exist`, `one of: ${Object.keys(GATES).join(", ")}`);
  const l = {
    id: `L${String(db.lessons.length + 1).padStart(3, "0")}`, ts: new Date().toISOString(), by: holderOf(a) ?? "unknown",
    code: a.code, what: a.what, fix: a.fix, gate: typeof a.gate === "string" ? a.gate : null, gate_change: typeof a.change === "string" ? a.change : null,
    status: enforced ? "enforced" : "unenforced",
  };
  db.lessons.push(l);
  writeJson(FILE, db);
  console.log(`✓ ${l.id} recorded (${l.status})${enforced ? "" : "\n  ! no gate enforces it yet: a human note is not a gate. Wire one, then `learn --id " + l.id + " --gate <name> --change <file>`"}`);
  return true;
}
