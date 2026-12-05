// GATE agent-files: AGENTS.md / CLAUDE.md / GEMINI.md / .cursorrules equal what the generator renders from workflow.md.
import fs from "node:fs";
import path from "node:path";
import { P } from "../lib/paths.mjs";
import { Report } from "../lib/report.mjs";
import { TARGETS, render } from "../commands/gen-agent-files.mjs";

export function run() {
  const r = new Report("agent-files");
  for (const [file, title] of TARGETS) {
    const f = path.join(P.root, file);
    if (!fs.existsSync(f)) r.fail("AGENT_FILE_MISSING", file, "missing", "node studio.mjs agent-files");
    else if (fs.readFileSync(f, "utf8").replace(/\r\n/g, "\n") !== render(title)) r.fail("AGENT_FILE_DRIFT", file, "differs from studio/explain/workflow.md", "node studio.mjs agent-files   (edit workflow.md, never the generated file)");
  }
  return r;
}
