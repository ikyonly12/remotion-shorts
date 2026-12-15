#!/usr/bin/env node
/**
 * [COMPOSITION_REGISTRY] — Root.tsx composition registry gate.
 *
 * Why this gate exists: commit `4e247bf` (remake v2 world build) registered
 * `RombonganGelapSubuhV2` AFTER the closing `};` of `RemotionRoot`, so the
 * `<Composition>` was dead code. Unified preflight passed 28/28 GREEN and
 * `tsc` passed (a JSX expression statement is syntactically valid), and the
 * failure only surfaced at cloud stills dispatch: 6/6 runs failed with
 * "Could not find composition RombonganGelapSubuhV2" (~10 min wall + a
 * re-dispatch). No gate ever asked Remotion's composition list whether the
 * composition actually existed. This gate asks — from code, without rendering.
 *
 * What it checks (static only, no render, no Remotion bundle):
 *   1. Every `<Composition>` in `src/Root.tsx` must sit INSIDE the
 *      `return (...)` of `RemotionRoot`. One outside it is dead code:
 *      FAIL `[COMPOSITION_DEAD]`.
 *   2. Every episode component (`src/series/<slug>/*.tsx`, top level) must
 *      have a LIVE `<Composition>` registration. A folder with a component
 *      and no live registration: FAIL `[COMPOSITION_UNREGISTERED]`.
 *   3. Duplicate composition `id`s: WARN `[COMPOSITION_DUPLICATE_ID]`
 *      (warn-only: Remotion would reject at runtime, but the id is still
 *      registered, so this is not the dead-code class this gate hunts).
 *
 * Exemptions (lab/scratch fixtures, never episodes):
 *   - Component names in `ALLOWLIST_NOT_AN_EPISODE` below.
 *   - A component whose import in Root.tsx (or its own file header) carries
 *     the marker comment `// NOT an episode`.
 *   - A sub-component EMBEDDED in a live-registered episode: imported by
 *     that episode's component file and rendered as JSX inside it (e.g. a
 *     studio intro segment inside the episode composition). It is part of
 *     that episode, not a standalone episode needing its own registration.
 *     Embedding inside an UNregistered component does not exempt.
 *
 * Usage:
 *   node scripts/qa_composition_registry.mjs                       # check the repo
 *   node scripts/qa_composition_registry.mjs --root <Root.tsx> --series-dir <dir>
 *   node scripts/qa_composition_registry.mjs --self-test
 *
 * Exit code: 0 = registry consistent (warnings allowed), 1 = any FAIL.
 * Exported `runCli(argv)` is what `scripts/preflight_unified.mjs` calls.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const ts = require("typescript");

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DEFAULT_ROOT = path.join(REPO_ROOT, "src", "Root.tsx");
const DEFAULT_SERIES_DIR = path.join(REPO_ROOT, "src", "series");

// Lab / scratch fixtures that live under src/series/ but are NEVER episodes,
// so they do not need a live <Composition> registration.
const ALLOWLIST_NOT_AN_EPISODE = new Set([
  "ScratchStage1",
  "ScratchStage2",
  "ScratchStage3",
  "ScratchStage4",
  "ScratchStage5",
  "ScratchSiteLab",
  "PaperLabFixture",
  "PaperLabFixtureB",
  "PaperLabFixtureC",
  "PaperLabTravel",
  "SwallowPreview",
]);

const NOT_AN_EPISODE_MARKER = "NOT an episode";

function jsxAttr(node, sf, name) {
  for (const prop of node.attributes.properties) {
    if (ts.isJsxAttribute(prop) && prop.name.getText(sf) === name) return prop;
  }
  return null;
}

function attrText(attr, sf) {
  if (!attr || !attr.initializer) return null;
  if (ts.isStringLiteral(attr.initializer)) return attr.initializer.text;
  if (ts.isJsxExpression(attr.initializer) && attr.initializer.expression) {
    return attr.initializer.expression.getText(sf);
  }
  return null;
}

function isCompositionTag(node, sf) {
  const tag = node.tagName.getText(sf);
  return tag === "Composition";
}

// Collect every <Composition ... /> (or <Composition>...</Composition>) in the
// file, and decide LIVE vs DEAD by whether the node sits inside a `return`
// expression of `RemotionRoot`.
function analyzeRoot(rootPath) {
  const text = fs.readFileSync(rootPath, "utf8");
  const sf = ts.createSourceFile(
    path.basename(rootPath),
    text,
    ts.ScriptTarget.Latest,
    /* setParentNodes */ true,
    ts.ScriptKind.TSX,
  );

  const compositions = []; // { id, component, line, live }
  const returnRanges = []; // { pos, end } of every return expression in RemotionRoot

  function collectCompositions(node) {
    if ((ts.isJsxSelfClosingElement(node) || ts.isJsxElement(node)) && isCompositionTag(node, sf)) {
      const id = attrText(jsxAttr(node, sf, "id"), sf);
      const component = attrText(jsxAttr(node, sf, "component"), sf);
      const { line } = sf.getLineAndCharacterOfPosition(node.getStart(sf));
      compositions.push({ id, component, line: line + 1, node });
    }
    ts.forEachChild(node, collectCompositions);
  }

  function findRemotionRoot(node) {
    const name =
      (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name) && node.name.text) ||
      (ts.isFunctionDeclaration(node) && node.name && node.name.text) ||
      null;
    if (name === "RemotionRoot") {
      const body = ts.isVariableDeclaration(node)
        ? node.initializer
        : node.body;
      if (body) {
        if (
          (ts.isArrowFunction(body) || ts.isFunctionExpression(body)) &&
          !ts.isBlock(body.body)
        ) {
          // Concise-body arrow: `() => (<>...</>)` — the body IS the return.
          returnRanges.push({ pos: body.body.getStart(sf), end: body.body.getEnd() });
        }
        const visitBody = (n) => {
          if (ts.isReturnStatement(n) && n.expression) {
            returnRanges.push({ pos: n.expression.getStart(sf), end: n.expression.getEnd() });
          }
          ts.forEachChild(n, visitBody);
        };
        visitBody(body);
      }
      return; // found it; do not descend further looking for another
    }
    ts.forEachChild(node, findRemotionRoot);
  }

  findRemotionRoot(sf);
  collectCompositions(sf);

  for (const c of compositions) {
    const start = c.node.getStart(sf);
    c.live = returnRanges.some((r) => start >= r.pos && start <= r.end);
    delete c.node;
  }
  return { compositions, returnRanges: returnRanges.length, text, sf };
}

// Component names whose import in Root.tsx (or own file header) carries the
// `// NOT an episode` marker are exempt from registration.
function notAnEpisodeComponents(rootText, sf) {
  const exempt = new Set();
  const visit = (node) => {
    if (ts.isImportDeclaration(node)) {
      const ranges = [
        ...(ts.getLeadingCommentRangesOfNode(node, sf) || []),
        ...(ts.getTrailingCommentRanges(rootText, node.getEnd()) || []),
      ];
      for (const r of ranges) {
        if (rootText.slice(r.pos, r.end).includes(NOT_AN_EPISODE_MARKER)) {
          const clause = node.importClause;
          if (clause && clause.namedBindings && ts.isNamedImports(clause.namedBindings)) {
            for (const el of clause.namedBindings.elements) {
              exempt.add(el.name.text);
            }
          }
        }
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(sf);
  return exempt;
}

function seriesComponents(seriesDir) {
  const out = []; // { folder, file, component }
  if (!fs.existsSync(seriesDir)) return out;
  for (const entry of fs.readdirSync(seriesDir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const dir = path.join(seriesDir, entry.name);
    let files = [];
    try {
      files = fs.readdirSync(dir);
    } catch {
      continue;
    }
    for (const f of files.filter((x) => x.endsWith(".tsx"))) {
      out.push({ folder: entry.name, file: f, component: f.replace(/\.tsx$/, "") });
    }
  }
  return out.sort((a, b) => a.component.localeCompare(b.component));
}

// Sub-components embedded in a live-registered episode: the registered
// episode's file imports { Sub } from a relative path ending in /Sub (or
// ./Sub) AND renders <Sub ... />. Those are segments of that episode.
function embeddedInLiveEpisode(seriesDir, liveByComponent) {
  const embedded = new Set();
  for (const { folder, component } of seriesComponents(seriesDir)) {
    if (!liveByComponent.has(component)) continue;
    let text = "";
    try {
      text = fs.readFileSync(path.join(seriesDir, folder, `${component}.tsx`), "utf8");
    } catch {
      continue;
    }
    const importRe = /import\s*\{([^}]*)\}\s*from\s*["'](\.[^"']*)["']/g;
    for (const m of text.matchAll(importRe)) {
      const names = m[1]
        .split(",")
        .map((s) => s.trim().split(/\s+as\s+/)[0].trim())
        .filter(Boolean);
      const base = path.basename(m[2]);
      for (const name of names) {
        if (name !== base) continue;
        if (new RegExp(`<${name}[\\s/>]`).test(text)) embedded.add(name);
      }
    }
  }
  return embedded;
}

export function checkRegistry(rootPath = DEFAULT_ROOT, seriesDir = DEFAULT_SERIES_DIR) {
  const { compositions, returnRanges, text, sf } = analyzeRoot(rootPath);
  const errors = [];
  const warnings = [];

  if (returnRanges === 0) {
    errors.push(
      `[COMPOSITION_DEAD] no 'return' found inside RemotionRoot in ${rootPath} — every <Composition> is dead code`,
    );
  }

  const liveByComponent = new Map();
  const seenIds = new Map();
  for (const c of compositions) {
    if (!c.live) {
      errors.push(
        `[COMPOSITION_DEAD] <Composition id="${c.id ?? "?"}" component={${c.component ?? "?"}}> at ${path.basename(rootPath)}:${c.line} is OUTSIDE the return (...) of RemotionRoot — dead code, Remotion will never see it`,
      );
      continue;
    }
    if (c.id && seenIds.has(c.id)) {
      warnings.push(
        `[COMPOSITION_DUPLICATE_ID] id="${c.id}" registered twice (${path.basename(rootPath)}:${seenIds.get(c.id)} and :${c.line})`,
      );
    } else if (c.id) {
      seenIds.set(c.id, c.line);
    }
    if (c.component) liveByComponent.set(c.component, c.id);
  }

  const exempt = notAnEpisodeComponents(text, sf);
  const embedded = embeddedInLiveEpisode(seriesDir, liveByComponent);
  for (const { folder, component } of seriesComponents(seriesDir)) {
    if (liveByComponent.has(component)) continue;
    if (ALLOWLIST_NOT_AN_EPISODE.has(component)) continue;
    if (exempt.has(component)) continue;
    if (embedded.has(component)) continue;
    const headerPath = path.join(seriesDir, folder, `${component}.tsx`);
    try {
      const header = fs.readFileSync(headerPath, "utf8").split("\n").slice(0, 10).join("\n");
      if (header.includes(NOT_AN_EPISODE_MARKER)) continue;
    } catch {
      // unreadable header: not exempt
    }
    errors.push(
      `[COMPOSITION_UNREGISTERED] src/series/${folder}/${component}.tsx has no LIVE <Composition> in RemotionRoot — the episode exists but Remotion cannot render it (register it inside the return, or mark it '// NOT an episode')`,
    );
  }

  return {
    errors,
    warnings,
    live: compositions.filter((c) => c.live).length,
    dead: compositions.filter((c) => !c.live).length,
    total: compositions.length,
  };
}

export function runCli(argv = process.argv.slice(2)) {
  if (argv.includes("--self-test")) return selfTest();

  const rootIdx = argv.indexOf("--root");
  const seriesIdx = argv.indexOf("--series-dir");
  const rootPath = rootIdx >= 0 ? path.resolve(argv[rootIdx + 1]) : DEFAULT_ROOT;
  const seriesDir = seriesIdx >= 0 ? path.resolve(argv[seriesIdx + 1]) : DEFAULT_SERIES_DIR;

  if (!fs.existsSync(rootPath)) {
    console.error(`[COMPOSITION_REGISTRY] Root.tsx not found: ${rootPath}`);
    return 1;
  }

  const result = checkRegistry(rootPath, seriesDir);
  for (const w of result.warnings) console.error(`${w}`);
  for (const e of result.errors) console.error(`${e}`);
  if (result.errors.length === 0) {
    console.log(
      `[COMPOSITION_REGISTRY] PASS: ${result.live}/${result.total} <Composition> live inside RemotionRoot return, 0 dead, 0 unregistered episode components`,
    );
    return 0;
  }
  console.error(
    `[COMPOSITION_REGISTRY] FAIL: ${result.errors.length} error(s) — ${result.live} live, ${result.dead} dead, see above`,
  );
  return 1;
}

// ---- self-test ----
function selfTest() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "qa-composition-registry-"));
  let failures = 0;
  const check = (name, cond, detail = "") => {
    console.log(`[SELF-TEST] ${cond ? "PASS" : "FAIL"} ${name}${cond ? "" : ` — ${detail}`}`);
    if (!cond) failures += 1;
  };

  const writeRoot = (name, body) => {
    const p = path.join(tmp, name);
    fs.writeFileSync(p, body);
    return p;
  };
  // Fresh series dir per case: cases must not pollute each other (an
  // unregistered folder left over from an earlier case would fail later ones).
  const writeSeries = (seriesDir, folder, component, header = "") => {
    const dir = path.join(seriesDir, folder);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, `${component}.tsx`), `${header}\nexport const ${component} = () => null;\n`);
    return seriesDir;
  };
  const rootWith = (inner, extraImports = "") =>
    `import { Composition } from "remotion";\n${extraImports}\nexport const RemotionRoot = () => {\n\treturn (\n\t\t<>\n${inner}\t\t</>\n\t);\n};\n`;

  try {
    // 1. Live registration passes.
    const liveRoot = writeRoot(
      "live.tsx",
      rootWith('\t\t\t<Composition id="EpA" component={EpA} durationInFrames={100} fps={30} width={1080} height={1920} />\n', 'import { EpA } from "./series/ep-a/EpA";\n'),
    );
    const series1 = writeSeries(path.join(tmp, "series-1"), "ep-a", "EpA");
    let r = checkRegistry(liveRoot, series1);
    check("live registration passes", r.errors.length === 0 && r.live === 1, JSON.stringify(r.errors));

    // 2. Composition after `};` is dead (the 4e247bf bug class).
    const deadRoot = writeRoot(
      "dead.tsx",
      rootWith("") +
        'import { EpA } from "./series/ep-a/EpA";\n\t\t\t<Composition id="EpA" component={EpA} durationInFrames={100} fps={30} width={1080} height={1920} />\n',
    );
    const series2 = writeSeries(path.join(tmp, "series-2"), "ep-a", "EpA");
    r = checkRegistry(deadRoot, series2);
    check(
      "dead composition after `};` fails [COMPOSITION_DEAD]",
      r.errors.some((e) => e.includes("[COMPOSITION_DEAD]")),
      JSON.stringify(r.errors),
    );

    // 3. Episode folder without any registration fails.
    const unregRoot = writeRoot("unreg.tsx", rootWith(""));
    const series3 = writeSeries(path.join(tmp, "series-3"), "ep-b", "EpB");
    r = checkRegistry(unregRoot, series3);
    check(
      "unregistered episode fails [COMPOSITION_UNREGISTERED]",
      r.errors.some((e) => e.includes("[COMPOSITION_UNREGISTERED]") && e.includes("EpB")),
      JSON.stringify(r.errors),
    );

    // 4. Duplicate id warns but does not fail.
    const dupRoot = writeRoot(
      "dup.tsx",
      rootWith(
        '\t\t\t<Composition id="EpA" component={EpA} durationInFrames={100} fps={30} width={1080} height={1920} />\n\t\t\t<Composition id="EpA" component={EpA} durationInFrames={100} fps={30} width={1080} height={1920} />\n',
        'import { EpA } from "./series/ep-a/EpA";\n',
      ),
    );
    const series4 = writeSeries(path.join(tmp, "series-4"), "ep-a", "EpA");
    r = checkRegistry(dupRoot, series4);
    check(
      "duplicate id warns only",
      r.errors.length === 0 && r.warnings.some((w) => w.includes("[COMPOSITION_DUPLICATE_ID]")),
      JSON.stringify({ errors: r.errors, warnings: r.warnings }),
    );

    // 5. Allowlisted scratch fixture without registration passes.
    const series5 = writeSeries(path.join(tmp, "series-5"), "ep-a", "EpA");
    writeSeries(series5, "scratch-swallow", "SwallowPreview");
    r = checkRegistry(liveRoot, series5);
    check(
      "allowlisted scratch (SwallowPreview) without registration passes",
      r.errors.length === 0,
      JSON.stringify(r.errors),
    );

    // 6. `// NOT an episode` marker on the import exempts.
    const markedRoot = writeRoot(
      "marked.tsx",
      `import { Composition } from "remotion";\n// NOT an episode\nimport { EpC } from "./series/ep-c/EpC";\nexport const RemotionRoot = () => {\n\treturn (\n\t\t<></>\n\t);\n};\n`,
    );
    const series6 = writeSeries(path.join(tmp, "series-6"), "ep-c", "EpC");
    r = checkRegistry(markedRoot, series6);
    check(
      "`// NOT an episode` import marker exempts",
      r.errors.length === 0,
      JSON.stringify(r.errors),
    );

    // 7. No return inside RemotionRoot at all → dead.
    const noReturnRoot = writeRoot(
      "noreturn.tsx",
      `import { Composition } from "remotion";\nexport const RemotionRoot = () => {\n\treturn null;\n};\n\t\t\t<Composition id="EpA" component={EpA} durationInFrames={100} fps={30} width={1080} height={1920} />\n`,
    );
    const series7 = writeSeries(path.join(tmp, "series-7"), "ep-a", "EpA");
    r = checkRegistry(noReturnRoot, series7);
    check(
      "no JSX return → [COMPOSITION_DEAD]",
      r.errors.some((e) => e.includes("[COMPOSITION_DEAD]")),
      JSON.stringify(r.errors),
    );
    // 8. Sub-component embedded in a live-registered episode passes
    //    (the StudioTale-in-TimunMasPaperEpisode false positive).
    const series8 = path.join(tmp, "series-8");
    fs.mkdirSync(path.join(series8, "ep-a"), { recursive: true });
    fs.writeFileSync(
      path.join(series8, "ep-a", "EpA.tsx"),
      'import { EpASegment } from "./EpASegment";\nexport const EpA = () => <EpASegment />;\n',
    );
    fs.writeFileSync(
      path.join(series8, "ep-a", "EpASegment.tsx"),
      "export const EpASegment = () => null;\n",
    );
    r = checkRegistry(liveRoot, series8);
    check(
      "sub-component embedded in live episode passes",
      r.errors.length === 0,
      JSON.stringify(r.errors),
    );

    // 9. Embedding inside an UNregistered component does NOT exempt:
    //    both the host and its segment stay unregistered.
    const series9 = path.join(tmp, "series-9");
    fs.mkdirSync(path.join(series9, "ep-b"), { recursive: true });
    fs.writeFileSync(
      path.join(series9, "ep-b", "EpB.tsx"),
      'import { EpBSegment } from "./EpBSegment";\nexport const EpB = () => <EpBSegment />;\n',
    );
    fs.writeFileSync(
      path.join(series9, "ep-b", "EpBSegment.tsx"),
      "export const EpBSegment = () => null;\n",
    );
    r = checkRegistry(unregRoot, series9);
    check(
      "embedded in unregistered host still fails",
      r.errors.filter((e) => e.includes("[COMPOSITION_UNREGISTERED]")).length === 2,
      JSON.stringify(r.errors),
    );
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }

  if (failures > 0) {
    console.error(`[SELF-TEST] FAIL: ${failures} case(s) failed`);
    return 1;
  }
  console.log("[SELF-TEST] PASS: all 9 cases green");
  return 0;
}

if (
  Boolean(process.argv[1]) &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href
) {
  process.exit(runCli(process.argv.slice(2)));
}
