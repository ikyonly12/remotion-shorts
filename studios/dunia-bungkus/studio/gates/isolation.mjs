// GATE isolation: the studio is a self-contained package.
//  - no import/require resolves outside studios/dunia-bungkus/
//  - bare imports must be declared in the studio package.json (or node: builtins)
//  - the repo root path is used only by the agent-file generator
//  - package.json has no local render command (rendering is cloud-only)
import fs from "node:fs";
import path from "node:path";
import { builtinModules } from "node:module";
import { P, rel } from "../lib/paths.mjs";
import { walkFiles } from "../lib/json.mjs";
import { Report } from "../lib/report.mjs";

const CODE_EXT = [".ts", ".tsx", ".mjs", ".js", ".cjs"];
const IMPORT_RE = /(?:import|export)\s[^'"]*?from\s*['"]([^'"]+)['"]|import\s*\(\s*['"]([^'"]+)['"]\s*\)|require\s*\(\s*['"]([^'"]+)['"]\s*\)|^\s*import\s+['"]([^'"]+)['"]/gm;
const REPO_ROOT_ALLOWED = new Set(["studio/lib/paths.mjs", "studio/gates/isolation.mjs", "studio/commands/gen-agent-files.mjs", "studio/gates/agent-files.mjs"]);
const LOCAL_RENDER_RE = /remotion\s+(studio|render|still|preview|benchmark)|render-still|render-ci/;

export function run() {
  const r = new Report("isolation");
  const pkg = JSON.parse(fs.readFileSync(path.join(P.root, "package.json"), "utf8"));
  const declared = new Set([...Object.keys(pkg.dependencies || {}), ...Object.keys(pkg.devDependencies || {})]);
  const builtins = new Set(builtinModules);

  const files = ["engine", "library", "studio", "scripts"].flatMap((d) => walkFiles(path.join(P.root, d), CODE_EXT));
  files.push(path.join(P.root, "studio.mjs"), path.join(P.root, "remotion.config.ts"));

  for (const file of files) {
    if (!fs.existsSync(file)) continue;
    const src = fs.readFileSync(file, "utf8");
    const where = rel(file);
    for (const m of src.matchAll(IMPORT_RE)) {
      const spec = m[1] || m[2] || m[3] || m[4];
      if (!spec) continue;
      if (spec.startsWith(".")) {
        const target = path.resolve(path.dirname(file), spec);
        if (!target.startsWith(P.root + path.sep)) {
          r.fail("IMPORT_OUTSIDE_STUDIO", where, `import "${spec}" leaves the studio folder`, "copy the needed code into the studio (engine/ or library/) instead of importing it");
        }
      } else if (!spec.startsWith("node:") && !builtins.has(spec)) {
        const name = spec.startsWith("@") ? spec.split("/").slice(0, 2).join("/") : spec.split("/")[0];
        if (!declared.has(name)) {
          r.fail("UNDECLARED_PACKAGE", where, `package "${name}" is not in studios/dunia-bungkus/package.json`, `add it to package.json dependencies or remove the import`);
        }
      }
    }
    if (/P\.repoRoot/.test(src) && !REPO_ROOT_ALLOWED.has(where)) {
      r.fail("REPO_ROOT_ACCESS", where, "uses P.repoRoot (the repository outside the studio)", "only the agent-file generator may write outside the studio");
    }
  }

  for (const [name, cmd] of Object.entries(pkg.scripts || {})) {
    if (LOCAL_RENDER_RE.test(cmd)) {
      r.fail("LOCAL_RENDER_SCRIPT", `package.json scripts.${name}`, `"${cmd}" would render on this machine`, "rendering is cloud-only: use `node studio.mjs stills` / `node studio.mjs render`");
    }
  }
  return r;
}
