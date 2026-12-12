// Headless CC0 template stub for QA gates that build a real episode world
// in Node (root fix 2026-12-12, audit C5).
//
// placeCC0Model now THROWS [CC0_TEMPLATE_MISSING] on an undefined
// template — in a real render that is a preload bug and must fail loudly
// instead of silently rendering an empty wrapper at the origin. But
// episode builders take no assets argument (module-level loadedPack,
// null headless), so every headless world build passes
// `assets.glbs.<key> === undefined` for every CC0 prop (sandals first).
// Without a stub, qa_face_probe / qa_penetration / qa_prop_readability /
// qa_wide_readability / qa_text_readable all die at build time.
//
// The only seam is placeCC0Model itself: wrap the cached CJS export
// (load_ts transpiles to CommonJS, imports are live property lookups)
// so an undefined template becomes an empty stub Group, and RESTORE the
// original when done so other gates in the same preflight process keep
// the strict behaviour.
//
// Honest limit: stub templates have empty Box3s, so CC0 props are
// invisible to geometry gates headless — same as before this fix (they
// were empty wrappers), just no longer at the origin and no longer
// silent in real renders.
//
// Usage:
//   import { installHeadlessCC0Stub } from "./lib/headless_cc0_stub.mjs";
//   const restore = installHeadlessCC0Stub();
//   try { world = builder(); } finally { restore(); }
import * as THREE from "three";
import { loadTs } from "./load_ts.mjs";

export function installHeadlessCC0Stub() {
  const glb = loadTs("src/core/glbRegistry.ts");
  const orig = glb.placeCC0Model;
  if (typeof orig !== "function" || orig.__qaStubbed) return () => {};
  const stub = new THREE.Group();
  stub.name = "qa_headless_glb_stub";
  const wrapped = (template, opts) => orig(template ?? stub, opts);
  wrapped.__qaStubbed = true;
  glb.placeCC0Model = wrapped;
  return () => {
    glb.placeCC0Model = orig;
  };
}
