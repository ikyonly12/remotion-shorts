// Minimal headless TypeScript loader for QA scripts: transpiles a .ts/.tsx file (and its relative .ts/.tsx/.json
// imports) to CommonJS in-process and returns its exports. No bundler, no rendering. `three` / node builtins resolve
// through the normal require. Same approach as qa_world_audit.mjs, extracted so new gates need no side effects.
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const ts = require("typescript");
const cache = new Map();

export function loadTs(file) {
  const abs = path.resolve(file);
  if (cache.has(abs)) return cache.get(abs);
  const src = fs.readFileSync(abs, "utf8");
  const { outputText } = ts.transpileModule(src, {
    fileName: abs,
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true, jsx: ts.JsxEmit.ReactJSX },
  });
  const mod = { exports: {} };
  cache.set(abs, mod.exports);
  const localRequire = (spec) => {
    if (spec.startsWith(".")) {
      const target = path.resolve(path.dirname(abs), spec);
      for (const ext of [".ts", ".tsx"]) if (fs.existsSync(target + ext)) return loadTs(target + ext);
      if (fs.existsSync(target) && target.endsWith(".json")) return JSON.parse(fs.readFileSync(target, "utf8"));
    }
    return require(spec);
  };
  const fn = new vm.Script(`(function(exports, require, module, __filename, __dirname) {\n${outputText}\n})`, { filename: abs }).runInThisContext();
  fn(mod.exports, localRequire, mod, abs, path.dirname(abs));
  cache.set(abs, mod.exports);
  return mod.exports;
}
