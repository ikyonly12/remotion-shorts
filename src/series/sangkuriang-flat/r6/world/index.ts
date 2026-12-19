// R6 WORLD API — permukaan untuk SCENE/CHAR (worker WORLD+LIGHT).
//
// CAHAYA (light-rig.ts): SHOT_LIGHT_RIGS, rigForShot(id), rigAtProgress(rig,u),
//   keyDirection/lightTravelDirection, shadowTip/shadowLength/shadowAzimuthDeg,
//   celestialScreenPos, validateRig, torchFlicker, particleTotal.
//   Rig = sumber kebenaran: cakram proyeksi key (>=15/21, F7 tanpa cakram,
//   boeh rarang putih = practical cloth-glow), fillRatio<=0.40 (malam<=0.22),
//   shaft/partikel/grade/fog per fase look bible.
// SET (World.tsx): LocationSet {locationId, rig, frame, progress?, shadowExtent?,
//   segments?, hideBoat?, hideMountain?, atmosphere?, seed?} — langit, cakram,
//   lampu, terrain, air, atmosfer fase, awan, scatter, aset hero lokasi.
//   SkyDome, CelestialDisc, RigLights, TerrainMesh (+HorizonRidges
//   3 lapis siluet horizon), WaterSurface, Mountain
//   (pelana dua kawah dalam, MOUNTAIN_RATIO 4.2), GiantBoat (24m dugout sabit,
//   TANPA cadik) + HullPlanking, PondokJolopong (kolong 0.50, lantai 0.57),
//   Dam (batu susun), BambooFence, Torch (obor tanah), GedoganFrame +
//   GEDOGAN_SOCKETS, Lesung, Stump, ContactShadow.
// FLORA (flora.tsx): SpeciesTree/ForestTree/ArenPalm/Beringin/BambooClump/
//   BananaPlant (hero), TreeCluster ter-instancing (latar), Tree (kompat).
// SCATTER (scatter.tsx): GrassInstances/GrassField, ShrubInstances,
//   StoneInstances — semua instancing satu draw call per jenis.
// ATMOSFER (atmosphere.tsx): PhaseAtmosphere, ShaftBeams (dari apertures
//   celah nyata), DustInShaft, Fireflies (kedip per titik), Embers,
//   PollenField, LeafDrift, DustBurst, MistLayers/MistBand, SmokeColumn,
//   CloudLobes/CloudPuffs, RippleRings, GlowSprite, PointsLayer.
// PETA (map.tsx): MapRelief {variant, frame, duration}, MAP_LABELS.
// TEKSTUR (textures.ts): pigmentMaterial/pigmentTexture (bump objek),
//   foliageMaterial/foliageTexture (kartu alpha + depth bayangan), mulberry32.
// TERRAIN (terrain.ts): groundHeightAt (satu sumber tanah), LOCATIONS.
// BUKTI (proof-light.tsx): PROOF_SCENES F4/F6/F7, proofExpectation.
// Gate: node world/gate-world.mjs (fail-closed + self-test rig rusak).
export * from "./light-rig";
export * from "./terrain";
export * from "./textures";
export * from "./atmosphere";
export * from "./flora";
export * from "./scatter";
export * from "./map";
export * from "./World";
export * from "./proof-light";
