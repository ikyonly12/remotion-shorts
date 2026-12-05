// Dependency-free validator for the JSON-Schema subset the studio uses.
// Errors name the exact JSON path, what was expected, and an example fix,
// because the reader may be a small model with no schema background.
//
// Supported keywords: type, enum, const, required, properties,
// additionalProperties (false only), items, minItems, maxItems, uniqueItems,
// minimum, maximum, minLength, maxLength, pattern, $ref ("#/$defs/x"),
// description (used in fix hints), examples.

const typeOf = (v) => (Array.isArray(v) ? "array" : v === null ? "null" : Number.isInteger(v) ? "integer" : typeof v);

const typeMatches = (want, v) => {
  const t = typeOf(v);
  if (want === "number") return t === "number" || t === "integer";
  return want === t;
};

export function validate(schema, data) {
  const errors = [];
  const root = schema;

  const resolve = (s) => {
    if (s && s.$ref) {
      const key = s.$ref.replace("#/$defs/", "");
      const target = root.$defs?.[key];
      if (!target) throw new Error(`schema bug: unknown $ref ${s.$ref}`);
      return target;
    }
    return s;
  };

  const hint = (s) => {
    const parts = [];
    if (s.description) parts.push(s.description);
    if (s.examples?.length) parts.push(`example: ${JSON.stringify(s.examples[0])}`);
    return parts.join(" — ");
  };

  const walk = (sch, v, p) => {
    const s = resolve(sch);
    if (!s) return;
    if (s.type) {
      const types = Array.isArray(s.type) ? s.type : [s.type];
      if (!types.some((t) => typeMatches(t, v))) {
        errors.push({ path: p, what: `must be ${types.join(" or ")}, got ${typeOf(v)}`, fix: hint(s) });
        return;
      }
    }
    if (s.const !== undefined && v !== s.const) {
      errors.push({ path: p, what: `must be exactly ${JSON.stringify(s.const)}`, fix: hint(s) });
    }
    if (s.enum && !s.enum.includes(v)) {
      errors.push({
        path: p,
        what: `${JSON.stringify(v)} is not allowed`,
        fix: `use one of: ${s.enum.map((x) => JSON.stringify(x)).join(", ")}`,
      });
    }
    if (typeof v === "string") {
      if (s.minLength !== undefined && v.length < s.minLength)
        errors.push({ path: p, what: `too short (${v.length} < ${s.minLength} chars)`, fix: hint(s) });
      if (s.maxLength !== undefined && v.length > s.maxLength)
        errors.push({ path: p, what: `too long (${v.length} > ${s.maxLength} chars)`, fix: `shorten it. ${hint(s)}` });
      if (s.pattern && !new RegExp(s.pattern).test(v))
        errors.push({ path: p, what: `"${v}" does not match pattern ${s.pattern}`, fix: hint(s) });
    }
    if (typeof v === "number") {
      if (s.minimum !== undefined && v < s.minimum) errors.push({ path: p, what: `${v} < minimum ${s.minimum}`, fix: hint(s) });
      if (s.maximum !== undefined && v > s.maximum) errors.push({ path: p, what: `${v} > maximum ${s.maximum}`, fix: hint(s) });
    }
    if (Array.isArray(v)) {
      if (s.minItems !== undefined && v.length < s.minItems)
        errors.push({ path: p, what: `needs at least ${s.minItems} items, has ${v.length}`, fix: hint(s) });
      if (s.maxItems !== undefined && v.length > s.maxItems)
        errors.push({ path: p, what: `allows at most ${s.maxItems} items, has ${v.length}`, fix: hint(s) });
      if (s.uniqueItems) {
        const seen = new Set();
        v.forEach((x, i) => {
          const k = JSON.stringify(x);
          if (seen.has(k)) errors.push({ path: `${p}[${i}]`, what: `duplicate item ${k}`, fix: "remove the duplicate" });
          seen.add(k);
        });
      }
      if (s.items) v.forEach((x, i) => walk(s.items, x, `${p}[${i}]`));
    }
    if (typeOf(v) === "object") {
      for (const k of s.required || []) {
        if (!(k in v)) {
          const ps = s.properties?.[k] ? resolve(s.properties[k]) : null;
          errors.push({ path: `${p}.${k}`, what: "is required but missing", fix: ps ? hint(ps) : "" });
        }
      }
      if (s.properties) {
        for (const [k, sub] of Object.entries(s.properties)) if (k in v) walk(sub, v[k], `${p}.${k}`);
      }
      if (s.additionalProperties && typeof s.additionalProperties === "object") {
        for (const [k, x] of Object.entries(v)) if (!s.properties || !(k in s.properties)) walk(s.additionalProperties, x, `${p}.${k}`);
      }
      if (s.additionalProperties === false && s.properties) {
        for (const k of Object.keys(v)) {
          if (!(k in s.properties))
            errors.push({
              path: `${p}.${k}`,
              what: "unknown field",
              fix: `remove it, or check spelling. Allowed: ${Object.keys(s.properties).join(", ")}`,
            });
        }
      }
    }
  };

  walk(schema, data, "$");
  return errors;
}
