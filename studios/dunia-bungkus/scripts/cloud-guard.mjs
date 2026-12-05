// Rendering is cloud-only. These scripts refuse to run anywhere but GitHub Actions.
export function requireCloud(name) {
  if (process.env.GITHUB_ACTIONS !== "true") {
    console.error(`✗ [LOCAL_RENDER_BLOCKED] ${name} only runs inside GitHub Actions.`);
    console.error("  FIX: use `node studio.mjs stills` or `node studio.mjs render` to dispatch the cloud workflow.");
    process.exit(1);
  }
}
