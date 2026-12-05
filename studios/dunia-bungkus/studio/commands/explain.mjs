// `node studio.mjs explain <topic>`: small, on-demand rule pages so a model with a
// short context window reads only what the current step needs.
// A topic is either studio/explain/<topic>.md or a schema name (printed as a field list).
import fs from "node:fs";
import path from "node:path";
import { P } from "../lib/paths.mjs";

function describe(schema, defs, indent = "") {
  const lines = [];
  const req = new Set(schema.required || []);
  for (const [key, s0] of Object.entries(schema.properties || {})) {
    const s = s0.$ref ? defs[s0.$ref.split("/").pop()] || s0 : s0;
    let type = s.type || (s.enum ? "enum" : "any");
    if (s.enum) type = `one of ${s.enum.map((v) => JSON.stringify(v)).join(" | ")}`;
    if (s.const !== undefined) type = `must be ${JSON.stringify(s.const)}`;
    const bounds = [];
    if (s.minItems !== undefined) bounds.push(`min ${s.minItems} items`);
    if (s.maxItems !== undefined) bounds.push(`max ${s.maxItems} items`);
    if (s.minimum !== undefined) bounds.push(`>= ${s.minimum}`);
    if (s.maximum !== undefined) bounds.push(`<= ${s.maximum}`);
    if (s.maxLength !== undefined) bounds.push(`<= ${s.maxLength} chars`);
    if (s.pattern) bounds.push(`pattern ${s.pattern}`);
    lines.push(`${indent}- ${key}${req.has(key) ? " (required)" : ""}: ${type}${bounds.length ? ` [${bounds.join(", ")}]` : ""}${s.description ? ` — ${s.description}` : ""}`);
    if (s.type === "object" && s.properties) lines.push(...describe(s, defs, indent + "    "));
    if (s.type === "array" && s.items) {
      const it = s.items.$ref ? defs[s.items.$ref.split("/").pop()] || s.items : s.items;
      if (it.properties) lines.push(...describe(it, defs, indent + "    "));
    }
  }
  return lines;
}

export function explain(topic) {
  const topics = fs.existsSync(P.explain) ? fs.readdirSync(P.explain).filter((f) => f.endsWith(".md")).map((f) => f.slice(0, -3)) : [];
  const schemas = fs.existsSync(P.schemas) ? fs.readdirSync(P.schemas).map((f) => f.replace(".schema.json", "")) : [];
  if (!topic) {
    console.log("explain topics:", topics.join(", ") || "(none)");
    console.log("schemas:", schemas.join(", "));
    return true;
  }
  const md = path.join(P.explain, `${topic}.md`);
  if (fs.existsSync(md)) console.log(fs.readFileSync(md, "utf8"));
  const sf = path.join(P.schemas, `${topic}.schema.json`);
  if (fs.existsSync(sf)) {
    const s = JSON.parse(fs.readFileSync(sf, "utf8"));
    console.log(`\n## Fields of ${topic}.json — ${s.title || ""}`);
    console.log(describe(s, s.$defs || {}).join("\n"));
    const tpl = path.join(P.templates, `${topic}.json`);
    if (fs.existsSync(tpl)) console.log(`\nTemplate to copy: ${path.relative(P.root, tpl).split(path.sep).join("/")}`);
  }
  if (!fs.existsSync(md) && !fs.existsSync(sf)) {
    console.log(`✗ [UNKNOWN_TOPIC] "${topic}"`);
    console.log(`  FIX: use one of: ${[...topics, ...schemas].join(", ")}`);
    return false;
  }
  return true;
}
