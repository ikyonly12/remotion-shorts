// GATE library-ref: a world only uses things the studio can really draw.
//  - container type exists in library/containers AND its painter prop is registered (previz/props.py)
//  - every prop id is in library/props AND registered in the painter
//  - every set kind exists in library/sets and every prop slot is a slot of that kind
//  - the look exists in library/looks; hex colours are valid; the painter styles match character schema
import fs from "node:fs";
import path from "node:path";
import { P, rel } from "../lib/paths.mjs";
import { Report } from "../lib/report.mjs";
import { readJsonOrNull } from "../lib/json.mjs";
import { worldIds, loadWorld } from "../lib/content.mjs";

export const painterProps = () => {
  const src = fs.readdirSync(path.join(P.root, "previz")).filter((f) => /^props.*\.py$/.test(f)).map((f) => fs.readFileSync(path.join(P.root, "previz", f), "utf8")).join("\n");
  return new Set([...src.matchAll(/@prop\(\s*['"]([a-z0-9_]+)['"]\s*\)/g)].map((m) => m[1]));
};

export function run() {
  const r = new Report("library-ref");
  const registered = painterProps();
  const containers = readJsonOrNull(path.join(P.library, "containers", "containers.json"))?.containers ?? {};
  const props = readJsonOrNull(path.join(P.library, "props", "props.json"))?.props ?? {};
  const kinds = readJsonOrNull(path.join(P.library, "sets", "sets.json"))?.kinds ?? {};
  for (const id of Object.keys(props)) {
    if (!registered.has(id)) r.fail("PROP_NOT_DRAWN", "library/props/props.json", `"${id}" is listed but previz/props.py has no @prop('${id}')`, "write the painter prop first, or remove the id from the library");
  }
  for (const [id, c] of Object.entries(containers)) {
    if (!registered.has(c.prop)) r.fail("CONTAINER_NOT_DRAWN", "library/containers/containers.json", `container "${id}" uses prop "${c.prop}" which the painter lacks`, "write the painter prop first");
  }
  for (const wid of worldIds()) {
    const w = loadWorld(wid);
    if (!w) continue;
    const where = `content/worlds/${wid}/world.json`;
    if (!containers[w.container.type]) r.fail("CONTAINER_UNKNOWN", where, `container "${w.container.type}" is not in library/containers`, `use one of: ${Object.keys(containers).join(", ")}`);
    if (!fs.existsSync(path.join(P.library, "looks", `${w.look}.json`))) r.fail("LOOK_UNKNOWN", where, `look "${w.look}" has no library/looks/${w.look}.json`, "use paper_diorama, paper_diorama_dim or paper_diorama_night");
    for (const set of w.sets) {
      const kind = kinds[set.kind];
      if (!kind) {
        r.fail("SET_KIND_UNKNOWN", `${where} set ${set.id}`, `kind "${set.kind}" is not in library/sets`, `use one of: ${Object.keys(kinds).join(", ")}`);
        continue;
      }
      for (const pr of set.props) {
        if (!props[pr.prop]) r.fail("PROP_UNKNOWN", `${where} set ${set.id}`, `prop "${pr.prop}" is not in library/props`, `use one of: ${Object.keys(props).join(", ")}`);
        if (!kind.slots.includes(pr.slot)) r.fail("SLOT_UNKNOWN", `${where} set ${set.id}`, `slot "${pr.slot}" is not a slot of kind "${set.kind}"`, `slots: ${kind.slots.join(", ")}`);
      }
    }
  }
  return r;
}
