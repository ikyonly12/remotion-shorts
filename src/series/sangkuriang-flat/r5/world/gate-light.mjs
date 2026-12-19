// R5 gate cahaya numerik murni (Bagian 2.4) — no rendering.
// Run: node src/series/sangkuriang-flat/r5/world/gate-light.mjs [--json]
// Exit 1 on any failure. Self-tests feed broken rigs to the validator and
// require them to fail (fail-closed proof the gate is wired).
import {
  SHOT_LIGHT_RIGS,
  celestialScreenPos,
  expectedShadowScreenAngleDeg,
  keyDirection,
  practicalIlluminance,
  rigForShot,
  shadowAzimuthDeg,
  shadowFallsTowardCamera,
  shadowLength,
  shadowTip,
  validateRig,
} from "./light-rig.ts";
import { LOCATIONS, groundHeightAt, groundNormalAt, locationById } from "./terrain.ts";

const failures = [];
const check = (name, ok, detail = "") => {
  if (!ok) failures.push(`${name} ${detail}`.trim());
  return ok;
};
const near = (a, b, tol) => Math.abs(a - b) <= tol;

// ---- 1. every rig validates; shadow math vs independent ray-plane hit ----
const rows = [];
for (const rig of SHOT_LIGHT_RIGS) {
  const problems = validateRig(rig);
  check(`rig ${rig.shotId}`, problems.length === 0, JSON.stringify(problems));

  // independent check: cast ray from pole top along light travel dir,
  // intersect y=0 plane, compare with shadowTip()
  const d = keyDirection(rig.key);
  const top = [0, 1.7, 0];
  const t = top[1] / d[1]; // travel dir = -d, so hit = top - d*t... y: 1.7 - d.y*t = 0
  const hit = [top[0] - d[0] * t, 0, top[2] - d[2] * t];
  const tip = shadowTip(rig.key, [0, 0, 0], 1.7);
  check(
    `shadow-ray ${rig.shotId}`,
    near(hit[0], tip[0], 1e-9) && near(hit[2], tip[2], 1e-9),
    `ray ${hit} vs tip ${tip}`,
  );
  check(
    `shadow-len ${rig.shotId}`,
    near(Math.hypot(tip[0], tip[2]), shadowLength(rig.key, 1.7), 1e-9),
  );
  check(
    `shadow-az ${rig.shotId}`,
    near(shadowAzimuthDeg(rig.key), (rig.key.azimuthDeg + 180) % 360, 1e-9),
  );

  const cel = rig.celestialVisible ? celestialScreenPos(rig) : null;
  rows.push({
    shot: rig.shotId,
    loc: rig.locationId,
    keyAz: rig.key.azimuthDeg,
    keyEl: rig.key.elevationDeg,
    shadowAz: shadowAzimuthDeg(rig.key),
    shadowLen17: +shadowLength(rig.key, 1.7).toFixed(2),
    shadowScreenDeg: +expectedShadowScreenAngleDeg(rig, [0, 0, 0]).toFixed(1),
    celestial: rig.celestialVisible
      ? `${rig.celestial}@${Math.round(cel.x)},${Math.round(cel.y)}`
      : rig.secondaryDisc
        ? `${rig.secondaryDisc.kind}(2nd)`
        : "-",
    practicals: rig.practicals.length,
    backlight: rig.backlight,
  });
}

// ---- 2. backlight contract (Bagian 2.2) ----
for (const rig of SHOT_LIGHT_RIGS.filter((r) => r.backlight)) {
  check(`backlight-shadow ${rig.shotId}`, shadowFallsTowardCamera(rig, [0, 0, 0]));
  check(`backlight-rim ${rig.shotId}`, rig.rim.intensity >= 0.25, `rim ${rig.rim.intensity}`);
  check(`backlight-front ${rig.shotId}`, rig.fill.intensity < rig.key.intensity);
}
// fajar buatan must NOT have a sun disc (that's the story information)
check("7B-no-sun-disc", rigForShot("7B").celestial === "none");
check("7C-no-sun-disc", rigForShot("7C").celestial === "none");

// ---- 3. practicals: inverse-square falloff + radial shadow direction ----
for (const rig of SHOT_LIGHT_RIGS) {
  for (const p of rig.practicals) {
    const i1 = practicalIlluminance(p, 2);
    const i2 = practicalIlluminance(p, 4);
    check(`falloff ${rig.shotId}`, near(i2 / i1, 0.25, 1e-9), `ratio ${i2 / i1}`);
    check(`practical-pool ${rig.shotId}`, practicalIlluminance(p, 2) > 0.5,
      `illuminance@2m ${practicalIlluminance(p, 2).toFixed(2)}`);
  }
}
// two torches in 6A must throw shadows in measurably different directions
{
  const rig = rigForShot("6A");
  const [a, b] = rig.practicals;
  const dirFrom = (p) => Math.atan2(-(0 - p.pos[2]), 0 - p.pos[0]);
  const diff = Math.abs(dirFrom(a) - dirFrom(b)) * (180 / Math.PI);
  check("6A-two-shadow-dirs", diff > 30, `diff ${diff.toFixed(1)}deg`);
}

// ---- 4. sun/moon continuity across the night arc ----
{
  const el = (id) => rigForShot(id).key.elevationDeg;
  check("moon-sets 6A>6B", el("6A") > el("6B"), `${el("6A")} -> ${el("6B")}`);
  check("sun-sets 4A>4B>4C>5A", el("4A") > el("4B") && el("4B") > el("4C") && el("4C") > el("5A"));
  check("dawn-rises 8A<8B<9A", el("8A") < el("8B") && el("8B") < el("9A"));
}

// ---- 5. terrain: finite, staging datum, water below banks, normals sane ----
for (const loc of LOCATIONS) {
  let finite = true;
  let maxSlope = 0;
  for (let x = -loc.extentM; x <= loc.extentM; x += loc.extentM / 16) {
    for (let z = -loc.extentM; z <= loc.extentM; z += loc.extentM / 16) {
      const h = groundHeightAt(x, z, loc.id);
      if (!Number.isFinite(h)) finite = false;
      const n = groundNormalAt(x, z, loc.id);
      maxSlope = Math.max(maxSlope, Math.acos(Math.min(1, n[1])) * (180 / Math.PI));
    }
  }
  check(`terrain-finite ${loc.id}`, finite);
  check(`terrain-slope ${loc.id}`, maxSlope < 75, `max slope ${maxSlope.toFixed(1)}deg`);
  if (loc.id !== "gunung" && loc.id !== "aerial-gunung") {
    const h0 = groundHeightAt(0, 0, loc.id);
    check(`staging-datum ${loc.id}`, Math.abs(h0) < 0.35, `h(0,0)=${h0.toFixed(2)}`);
  }
  if (loc.waterLevelM !== null) {
    // somewhere the bed must be below water, and staging bank above it
    let bedBelow = false;
    for (let x = -loc.extentM; x <= loc.extentM && !bedBelow; x += 2)
      for (let z = -loc.extentM; z <= loc.extentM; z += 2)
        if (groundHeightAt(x, z, loc.id) < loc.waterLevelM - 0.2) bedBelow = true;
    check(`water-bed ${loc.id}`, bedBelow);
    // staging must be dry: either above water, or a ridge/dam between
    // staging and the basin holds the water back (bendungan-danau)
    let ridge = -Infinity;
    for (let z = 0; z >= -24; z -= 0.5) ridge = Math.max(ridge, groundHeightAt(0, z, loc.id));
    check(
      `water-bank ${loc.id}`,
      groundHeightAt(0, 0, loc.id) > loc.waterLevelM || ridge > loc.waterLevelM + 0.5,
      `bank ${groundHeightAt(0, 0, loc.id).toFixed(2)} ridge ${ridge.toFixed(2)} vs water ${loc.waterLevelM}`,
    );
  }
  // every rig location exists
  check(`loc-known ${loc.id}`, locationById(loc.id).id === loc.id);
}
for (const rig of SHOT_LIGHT_RIGS) {
  check(`rig-loc ${rig.shotId}`, LOCATIONS.some((l) => l.id === rig.locationId), rig.locationId);
}

// ---- 6. self-tests: broken rigs MUST fail ----
const broken = [
  ["sun below horizon visible", { ...rigForShot("3A"), key: { ...rigForShot("3A").key, elevationDeg: -5 } }],
  ["backlight without rim", { ...rigForShot("3A"), rim: { color: "#000000", intensity: 0 } }],
  ["backlight front brighter than key", { ...rigForShot("3A"), fill: { color: "#FFFFFF", intensity: 9 } }],
  ["backlight shadow away from camera", {
    ...rigForShot("3A"),
    key: { ...rigForShot("3A").key, azimuthDeg: 262 }, // sun in the south, behind camera
    celestialVisible: false, celestialTargetPx: null,
  }],
  ["celestial target off by >5%", { ...rigForShot("3A"), celestialTargetPx: [200, 470] }],
  ["practical radius zero", {
    ...rigForShot("6A"),
    practicals: [{ pos: [1, 1.7, 1], color: "#E8912D", intensity: 50, radius: 0, kind: "torch" }],
  }],
  ["practical intensity zero", {
    ...rigForShot("6A"),
    practicals: [{ pos: [1, 1.7, 1], color: "#E8912D", intensity: 0, radius: 10, kind: "torch" }],
  }],
];
let selfTestPass = 0;
for (const [name, rig] of broken) {
  const problems = validateRig(rig);
  if (check(`self-test ${name}`, problems.length > 0, "validator accepted broken rig")) selfTestPass++;
}

// ---- report ----
if (process.argv.includes("--json")) {
  console.log(JSON.stringify({ rows, failures, selfTest: `${selfTestPass}/${broken.length}` }, null, 1));
} else {
  console.log("shot loc                 keyAz keyEl shadowAz len(1.7m) screenDeg celestial        prac back");
  for (const r of rows) {
    console.log(
      `${r.shot.padEnd(4)} ${r.loc.padEnd(19)} ${String(r.keyAz).padStart(5)} ${String(r.keyEl).padStart(5)} ` +
      `${String(r.shadowAz).padStart(8)} ${String(r.shadowLen17).padStart(9)} ${String(r.shadowScreenDeg).padStart(9)} ` +
      `${r.celestial.padEnd(16)} ${String(r.practicals).padStart(4)} ${r.backlight ? "YES" : ""}`,
    );
  }
  console.log(`\nself-test broken rigs rejected: ${selfTestPass}/${broken.length}`);
  if (failures.length) {
    console.log(`\nGATE-LIGHT FAIL (${failures.length}):`);
    for (const f of failures) console.log("  -", f);
  } else {
    console.log("GATE-LIGHT PASS");
  }
}
process.exit(failures.length ? 1 : 0);
