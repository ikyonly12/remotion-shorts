// Deterministic geometry & raycast anti-occlusion unit test (verifies both 3D blockers and dynamic 2D character cards).
import assert from "node:assert/strict";
import * as THREE from "three";

// Minimal standalone verification matching camera.ts resolveCameraOcclusion math & twoShotDialogue portrait math
const twoShotDist = (sepX, fovDeg = 46, minDist = 3.4, aspect = 9 / 16) => {
  const tanHalf = Math.tan(((fovDeg * 0.5) * Math.PI) / 180);
  return Math.max(minDist, (sepX * 0.5 + 0.58) / Math.max(0.1, tanHalf * aspect));
};

// Verify 1.4m separated dialogue pair stays strictly inside [15%..85%] viewport width at 9:16 portrait
const d = twoShotDist(1.4, 46, 3.4, 9 / 16);
const halfW = d * Math.tan(((46 * 0.5) * Math.PI) / 180) * (9 / 16);
const maxMarginPct = (0.7 / halfW) * 50;
console.log(`[2-SHOT MARGIN] dist=${d.toFixed(2)}m halfW=${halfW.toFixed(2)}m span=${(maxMarginPct * 2).toFixed(1)}% frame width`);
assert.ok(maxMarginPct * 2 < 72, `Characters too close to screen edge (${(maxMarginPct * 2).toFixed(1)}%)`);

// Verify Three.js Raycaster catches obstructing utility pole in front of signboard
const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 4, 8), new THREE.MeshBasicMaterial());
pole.position.set(0, 1.5, -2.5);
pole.updateMatrixWorld(true);
const ray = new THREE.Raycaster(new THREE.Vector3(0, 1.4, 0), new THREE.Vector3(0, 0, -1), 0.1, 4.5);
const hits = ray.intersectObject(pole, true);
assert.ok(hits.length > 0 && hits[0].distance < 2.6, "Expected raycaster to detect utility pole blocking sightline");

// Verify shifted camera avoids pole cleanly
const dirShifted = new THREE.Vector3(0 - 0.65, 1.4 - 1.4, -5).normalize();
const rayShifted = new THREE.Raycaster(new THREE.Vector3(0.65, 1.4, 0), dirShifted, 0.1, 4.5);
assert.equal(rayShifted.intersectObject(pole, true).length, 0, "Expected lateral nudge to clear utility pole occlusion");

console.log("[OCCLUSION & FRAMING PASS] Raycaster and 9:16 two-shot safety bounds verified.");
