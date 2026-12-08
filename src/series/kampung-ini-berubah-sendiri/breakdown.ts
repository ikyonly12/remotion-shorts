// Kampung Ini Berubah Sendiri (Ramadan Transition Opener) — StoryBreakdown (v3.3).
// World + shot plan only. NO final frame timing here: `audioCueFrame` /
// `visualCueFrame` live in `story.ts`, whose shot table is RETIMED to the
// REAL `voice/words.json` (164 aligner words, retimed total 2070f =
// 69.01 s @ 30fps; 2.45 w/s; shot starts are round(word.s * 30), split
// lines cut at the phrase boundary — see story.ts header). NOTE: the
// voice track carries a 2.0 s leading silence (visual-only hook S1,
// f0-60, no words) — words.json + voice.wav were both shifted +2.0 s
// after TTS so subtitles, mix and story stay in sync (see SCRIPT.md).
//
// kampung_pesantren_masjid + kampung_sawah_pematang (SitePlan v2, seed
// 366353, tag kampung-ini-berubah-sendiri, fingerprint computed by
// qa_floor_plan) x morning mist -> night -> rewind mornings -> night:
// jalan lurus 50 m di tepi pondok & masjid — layout "straight", hero lot
// RIGHT z=-16 (rumah Pak RT, pagar + lampion ketupat, front faces WEST
// toward the street), staging north, vista house (8, 0, -30)
// (off-centre), light pair warm "lampu minyak di serambi masjid" / cool
// "cahaya bulan di kubah" — the cool source is built as a VISIBLE MOON
// DISC + cool spill (light_cool_bulan), NOT a second warm lamp.
// Far field theme "kampung", landmarks pohon_rimbun / minaret / kelapa.
// NO edu beat, NO cutaway rig, NO moral line (user order 2026-12-08).
//
// GEOMETRY — VERIFIED 2026-12-08 (Fase 2) against the REAL
// `createVillageStreet` replay (seed 366353, straight, tembok|houses):
// hero lot RIGHT pos [5.55, 0, -16.0] rotY -PI/2 (front faces WEST),
// lot terrace x 3.45..7.65, z -19.1..-12.9 (street surfaces). The street
// builder leaves the hero lot EMPTY — NO house is built on it (the old
// comment claiming "built by the street builder" was wrong); world.ts
// builds the house with createModularBuilding kind "house_limasan"
// (seed 366353: w 5.01, merged box x 4.02..10.89, y 0..5.78, z
// -18.83..-13.17 — front wall x 5.55, roof eave to 4.02, body to ~10.4,
// centre [7.46, -16.0], height 5.78). The breakdown's declared circle
// [5.3, -16.0] r 2.0 is the CLEARANCE CORE (warung precedent: r 1.4 for
// a ~5 m saung): west edge 3.3 stays clear of the carriageway (needs
// >= 2.65) and the circle fits the lot terrace (x 2.2..8.4) so
// [DECK_OVERHANG] stays green; the REAL footprint is documented here
// and every prop was placed against it — the Fase 1 pot [6.0, -13.5]
// and trash can [7.8, -18.0] stood INSIDE the real house body and were
// moved to [4.5, -14.0] / [3.6, -18.8] (west of the front wall).
// Pondok wall (tembok edge): east face x -3.74, height 2.92, z -25..25,
// with a barred gate gap at z -7.25..-4.05 (gateZ -5.65) and pilasters
// every 4.2 m. Utility poles at x -2.62, z -20 / -6 / 8 (height 6.4) —
// the z -20 pole stood INSIDE the Fase 1 tent footprint, so the tent
// moved 1.6 m south to z -18.4 (pole now 0.4 m clear of its south edge).
// Gerbang pondok [-2.8, -24.5] is the pondok's NORTH gate, at the
// street's north end (on the road), joined to the tembok's north end by
// a 0.5 m return stub; filmed in the S5/S21 wides (NOT in S8 — the
// Fase 1 claim was wrong). [FIX 2026-12-08 preflight #2: was
// [-2.8, -26.0], 1 m past the street end — no real ground there, so
// qa_world_audit failed [NO_SURFACE].]
// Tempat wudu [-3.3, -22.0] sits EAST of the wall face (the Fase 1
// [-3.8, -23.5] was INSIDE the wall, x -4.26..-3.74); its water is a
// registered SurfaceZone kind "water" (air_wudu) and the ground is
// split around it (L064). [FIX 2026-12-08 preflight #2: was
// [-3.3, -23.5] — moved 1.5 m south with the gerbang move.] Road
// |x| <= 2.2, z -25..25; road plane x -3.1..3.1. Vista house (8, 0, -30).
// Pos ronda + bedug [4.0, -24.0] + post [6.2, -24.6] on open east
// ground north of the lot (no street house stands north of z -12.4 on
// the east side); tenda takjil [-3.2, -18.4] against the pondok wall
// (west side); gerbang pondok [-2.8, -24.5] at the street's north end.
// Time: S1-S10 morning mist -> S11-S16 night (timeJump S11, "Maka malam
// itu") -> S17-S19 rewind mornings, three days earlier (timeJump S17,
// "tiga hari sebelumnya") -> S20-S22 night, present (timeJump S20,
// "dalam semalam"). All time steps are FORWARD except S17, which is a
// marked backward rewind.
import { LocationBible, StoryBeat, StoryBreakdown } from "../../core/sceneBlueprint";
import { V3 } from "../../core/camera";

// ---------------------------------------------------------------------------
// Shared world landmarks (single source of truth — world.ts imports these).
// kampung_pesantren_masjid + kampung_sawah_pematang (SitePlan v2): 4.4 m
// alley (|x| <= 2.2), straight 50 m, edgeLeft tembok, edgeRight houses,
// hero lot right x 2.2..8.4, z -19.1..-12.9, lot centre [5.3, 0, -16.0]
// (front faces WEST), vista house (8, 0, -30).
// Pak RT stands at the GATE [3.0, -16.0] for the hook — 0.5 m east of
// the lampion [2.5, -16.0], so the S3 lampion close-up (NOT a macro —
// the shot wants Pak RT + lampion together) and the S7 bedug macro
// (target 0.85 m from the nearest hero base PAK_RT_RONDA) both clear
// the 0.5 m G9 macro clearance. Speakers stand on the CUSTOMER side
// (road east edge / lot edge), never behind a table or tent.
// ---------------------------------------------------------------------------
export const PAK_RT_BASE: V3 = [3.0, 0, -16.0];
export const PAK_RT_JALAN: V3 = [0.8, 0, -18.0]; // street spot for the S5 wide + S11 ronda walk start
export const PAK_RT_RONDA: V3 = [3.4, 0, -23.4]; // night stakeout spot, crouched BEHIND the becak (east of it)
export const BECAK_POS: V3 = [2.6, 0, -22.6]; // becak parked on the east shoulder, clear of the carriageway (|x| <= 2.2); 1.98 m from the bedug (clearance needs 1.82)
export const BEDUG_POS: V3 = [4.0, 0, -24.0]; // bedug at the pos ronda, faces WEST toward the road
export const POS_RONDA_POS: V3 = [6.2, 0, -24.6]; // ronda post EAST of the bedug (2.28 m — clearance needs 2.12; and east, not on the south-west cameras' bedug ray, so the two never merge in silhouette)
export const TENDA_TAKJIL_POS: V3 = [-3.2, 0, -18.4]; // takjil tent, lean-to against the pondok wall (wall face x -3.74; real footprint x -3.74..-2.2, z -19.6..-17.2) — MOVED 1.6 m south from the Fase 1 [-3.2, -20.0]: the street's utility pole at [-2.62, -20.0] stood inside the old footprint and pierced the canopy; the pole is now 0.4 m clear of the tent's south edge. Faces EAST (open to the road) + SOUTH (TAKJIL board).
export const LAMPION_PAGAR_POS: V3 = [2.5, 1.7, -16.4]; // ketupat lampion on Pak RT's gate — 0.3 m inside the lot edge (x 2.5 - r 0.25 = 2.25 >= 2.2, no deck overhang, clear of the carriageway). [FIX 2026-12-08 preflight S2: was z -16.0 — the tassel sat dead on the S2 face-edge ray; the whole lampion moved 0.4 m north, 0.4 m off the south gate post]
export const GERBANG_PONDOK_POS: V3 = [-2.8, 0, -24.5]; // pondok NORTH gate (SitePlan signature) — freestanding arched gate at the street's north end (ON the road, 0.5 m inside z -25), joined to the tembok's north end by a 0.5 m return stub; 2.8 m from the road centre (HAZARD_ZONE needs >= halfWidth 2.2 + radius*0.5 = 2.7). [FIX 2026-12-08 preflight #2: was [-2.8, -26.0], 1 m past the street end — the real street has no ground there, so qa_world_audit failed [NO_SURFACE] for the gate + lamp.] Filmed in the S5/S21 wides, NOT in S8 (corrected Fase 1).
export const TEMPAT_WUDU_POS: V3 = [-3.3, 0, -22.0]; // outdoor ablution place EAST of the pondok wall face (x -3.74) — MOVED from the Fase 1 [-3.8, -23.5], which sat INSIDE the wall (x -4.26..-3.74); 3.6 m from the tent (clearance needs 2.52). [FIX 2026-12-08 preflight #2: was [-3.3, -23.5] — moved 1.5 m south so the gerbang (moved onto the road at -24.5) still clears it by 2.55 m (needs 2.02).]
export const JEMUR_GABAH_POS: V3 = [6.2, 0, -22.0]; // grain drying in the neighbour yard (SitePlan signature)
export const LAMPU_MINYAK_POS: V3 = [-2.8, 1.8, -24.5]; // warm oil lamp at the pondok gate (warm half of the light pair) — [FIX 2026-12-08 preflight #2: was z -26.0, moved with the gate onto the road.]
export const VISTA_HOUSE_POS: V3 = [8, 0, -30]; // vista house closing the north end (off-centre by design)
// The S5/S6 wide cameras stand south (z -11..-14) looking north; the
// crowd stays NORTH of z=-17 and WEST of the camera->Pak RT ray, so no
// villager ever covers Pak RT (L045). The S20 cross-axis camera stands
// north (z=-26) looking south — the same crowd reads as foreground
// backs, 1.2+ m clear of the ray.
export const CROWD_POS: V3[] = [
  [-0.2, 0, -18.5], // [FIX 2026-12-08 pre-viz S5: was [-0.8, -17.5] — sat at 0.96 NDC in S5, half-cut at the left edge]
  [0.6, 0, -19.5],
  [-1.4, 0, -22.0],
  [-0.6, 0, -20.0], // [FIX 2026-12-08 pre-viz S5: was [-1.6, -17.0] — out of frame in S5 throughout (21.8 deg off-axis) and in S21 except at the parallax start]
];

export const LOCATIONS: LocationBible[] = [
  {
    // TWO exterior stagings on the ONE rolled street (L090): the house
    // gate, the road, the pos ronda and the pondok wall are adjacent
    // areas of a single kampung_pesantren_masjid street, not two distinct
    // settings — so there is ONE LocationBible here (a second bible
    // would fail [EXTERIOR_LOCATION_COLLAPSE] on overlapping XZ).
    // story.ts stages the street as three scene labels (rumah_pak_rt,
    // jalan_kampung, pos_ronda) plus the rewind + closing on the same
    // street (jalan_kampung) — ini-pernah-terjadi OPSI A / fakta-unik
    // OPSI A precedent (2-3 scene labels inside one rolled site). The
    // rewind (S17-S19) is the SAME street three mornings earlier —
    // timeJump, NOT a new location. NO cutaway bible: this episode has
    // no edu cutaway (user order 2026-12-08).
    id: "jalan_kampung_ramadan",
    name: "Jalan Kampung di Tepi Pondok & Masjid — Menjelang Ramadan",
    horizon: { biome: "forest_valley", terrainRadiusM: 200, center: [0, 0, -16] },
    worldClockTime: "05:45",
    surfaces: [
      { id: "jalan_utama", kind: "ground", topY: 0, xMin: -2.2, xMax: 2.2, zMin: -25, zMax: 25 },
      // tanah_barat is SPLIT around the wudu water zone (L064 — a ground
      // blanket must never swallow water): the trough water rect
      // x -3.65..-2.95, z -22.7..-21.3 is cut out of the ground, so the
      // water zone (air_wudu) is the only surface under the trough.
      // [FIX 2026-12-08 preflight #2: the water rect was z -24.2..-22.8
      // (trough at -23.5); the trough moved 1.5 m south to -22.0 with
      // the gerbang move, so the split follows it.]
      { id: "tanah_barat_selatan", kind: "ground", topY: 0, xMin: -13, xMax: -2.2, zMin: -25, zMax: -22.7 },
      { id: "tanah_barat_utara", kind: "ground", topY: 0, xMin: -13, xMax: -2.2, zMin: -21.3, zMax: 25 },
      { id: "tanah_barat_barat_air", kind: "ground", topY: 0, xMin: -13, xMax: -3.65, zMin: -22.7, zMax: -21.3 },
      { id: "tanah_barat_timur_air", kind: "ground", topY: 0, xMin: -2.95, xMax: -2.2, zMin: -22.7, zMax: -21.3 },
      { id: "air_wudu", kind: "water", topY: 0.55, xMin: -3.65, xMax: -2.95, zMin: -22.7, zMax: -21.3 },
      { id: "tanah_timur", kind: "ground", topY: 0, xMin: 2.2, xMax: 13, zMin: -25, zMax: 25 },
      { id: "tanah_utara", kind: "ground", topY: 0, xMin: -13, xMax: 13, zMin: -32, zMax: -25 },
      { id: "tanah_selatan", kind: "ground", topY: 0, xMin: -13, xMax: 13, zMin: 25, zMax: 32 },
      { id: "lot_rumah_pak_rt", kind: "terrace", topY: 0, xMin: 2.2, xMax: 8.4, zMin: -19.1, zMax: -12.9 },
    ],
    heroProps: [
      // Rumah Pak RT (SitePlan hero lot): limasan roof, plaster wall,
      // open terrace facade (house DNA from SITE_PLAN.md). Front faces
      // WEST toward the street; the gate + lampion ketupat sit on the
      // lot's west edge. The house is built by world.ts with
      // createModularBuilding kind "house_limasan" (seed 366353) on the
      // lot anchor [5.55, 0, -16.0] rotY -PI/2 — MEASURED 2026-12-08:
      // merged box x 4.02..10.89, y 0..5.78, z -18.83..-13.17 (front
      // wall x 5.55, roof eave to 4.02, body to ~10.4, centre
      // [7.46, -16.0], height 5.78). The declared circle [5.3, -16.0]
      // r 2.0 is the CLEARANCE CORE (warung precedent: r 1.4 for a ~5 m
      // saung): its west edge 3.3 stays clear of the carriageway (needs
      // >= 2.65) and the circle fits the lot terrace so [DECK_OVERHANG]
      // stays green — the real footprint is what the occlusion /
      // sightline gates replay, and every prop was placed against it.
      { id: "rumah_pak_rt", role: "hero", kind: "house", x: 5.3, y: 0, z: -16.0, radius: 2.0, height: 5.8, explicitColor: "#d8cbb2" },
      // Lampion ketupat on the gate: a woven ketupat lantern (readable
      // weave + tassel, NOT a plain ball — L-MUS-012 prop readability).
      // Hangs on the gate at the lot's west edge, 0.8 m west of Pak RT.
      { id: "lampion_pagar", role: "hero", kind: "lantern", x: LAMPION_PAGAR_POS[0], y: 1.7, z: LAMPION_PAGAR_POS[2], radius: 0.25, height: 0.5, explicitColor: "#c98a2e" },
      // Bedug: big drum with skin + stand at the pos ronda, faces WEST.
      // The interrogation subject (S15-S16); the S7 macro target.
      { id: "bedug_ronda", role: "hero", kind: "drum", x: BEDUG_POS[0], y: 0, z: BEDUG_POS[2], radius: 0.7, height: 1.3, explicitColor: "#7a4a28" },
      // Tenda takjil (SitePlan-adjacent hero set piece): lean-to tent +
      // table + "TAKJIL" label boards against the pondok wall (wall face
      // x -3.74; real footprint x -3.74..-2.2, z -19.6..-17.2), faces
      // EAST + SOUTH. The Fase 1 centre [-3.2, -20.0] put the street's
      // utility pole [-2.62, -20.0] inside the canopy — moved to
      // [-3.2, -18.4] in Fase 2 (pole 0.4 m clear of the south edge).
      { id: "tenda_takjil", role: "hero", kind: "tent", x: TENDA_TAKJIL_POS[0], y: 0, z: TENDA_TAKJIL_POS[2], radius: 1.5, height: 2.6, explicitColor: "#2e6b4f" },
      // Pos ronda: small guard post behind the bedug (SitePlan-adjacent;
      // the bedug is the hero, the post is its shelter).
      { id: "pos_ronda", role: "hero", kind: "guard_post", x: POS_RONDA_POS[0], y: 0, z: POS_RONDA_POS[2], radius: 1.2, height: 2.6, explicitColor: "#8a6a45" },
      // Gerbang pondok (SitePlan signature gerbang_pondok_lengkung):
      // arched north gate 1 m past the street's north end (z -25),
      // joined to the tembok's north end by a 1 m return stub — NOT in
      // the wall line (the wall ends at z -25) and NOT road-spanning
      // (it sits on tanah_utara, north of the road), so it is kind
      // "gate", not "barrier" — the carriageway stays clear. Filmed in
      // the S5/S21 wides.
      { id: "gerbang_pondok", role: "hero", kind: "gate", x: GERBANG_PONDOK_POS[0], y: 0, z: GERBANG_PONDOK_POS[2], radius: 1.0, height: 3.0, explicitColor: "#3c677d" },
    ],
    ambientProps: [
      // Becak (parked vehicle, east shoulder — clear of the carriageway).
      // Pak RT hides BEHIND it (S12-S14): the becak is a deliberate
      // foreground occluder for his lower body, never for his face — the
      // S12 centre ray passes it at y 1.09 and the S12/S13 face rays at
      // y 1.28-1.35, so the becak is built LOW (top 1.0 m, not 1.1).
      { id: "becak_ronda", role: "ambient", kind: "vehicle", x: BECAK_POS[0], y: 0, z: BECAK_POS[2], radius: 0.9, height: 1.0, explicitColor: "#3e627a" },
      // Tempat wudu luar (SitePlan signature): ablution trough + taps
      // against the pondok wall (wall face x -3.74; trough x -3.7..-2.9).
      // The water inside the basin is a registered SurfaceZone kind
      // "water" (air_wudu, topY 0.55) in the location surfaces AND in
      // the world.ts placement registry — the trough is the water
      // feature itself, so it declares `onWater: true` (keramba_ikan
      // precedent, harbolnas) instead of tripping [WATER_CLIP] on its
      // own basin. No staging position or camera stands in it.
      { id: "tempat_wudu_luar", role: "ambient", kind: "prop", x: TEMPAT_WUDU_POS[0], y: 0, z: TEMPAT_WUDU_POS[2], radius: 0.8, height: 0.9, explicitColor: "#7d9aa5", onWater: true },
      // Jemur gabah (SitePlan signature): drying grain on mats in the
      // neighbour yard, east side north of the hero lot.
      { id: "jemur_gabah", role: "ambient", kind: "prop", x: JEMUR_GABAH_POS[0], y: 0, z: JEMUR_GABAH_POS[2], radius: 1.0, height: 0.25, explicitColor: "#c9a44a" },
      // Warm oil lamp at the pondok gate (warm half of the SitePlan
      // light pair). The cool half (moon disc + cool spill) is a sky
      // object, declared in worldContext, not a ground prop. The lamp
      // HANGS on the gate (attached-to, L066) — exempt from [CLEARANCE]
      // against its carrier.
      { id: "lampu_minyak_masjid", role: "ambient", kind: "lantern", x: LAMPU_MINYAK_POS[0], y: 1.8, z: LAMPU_MINYAK_POS[2], radius: 0.15, height: 0.4, explicitColor: "#b08a3e", support: { relation: "attached-to", targetId: "gerbang_pondok" } },
      // [LIVED_IN_DENSITY]: 3 more real pieces so the episode clears
      // the >= 6 ambient floor — all on the lot terrace west of the
      // house front wall (x 5.55), north/south of the gate, never on a
      // sightline. The Fase 1 pot [6.0, -13.5] and trash can [7.8, -18.0]
      // stood INSIDE the real house body (x 5.55..~10.4, z -18.83..-13.17)
      // and were moved here in Fase 2 (measured 2026-12-08). [FIX
      // 2026-12-08 preflight #2: the pot at [4.5, -14.0] was 2.15 m from
      // the house centre — under the 2.42 m clearance (r 2.0 + r 0.2 +
      // 0.22 minClearance) — moved west to [3.6, -14.0] (2.62 m).]
      { id: "pot_anthurium_rumah", role: "ambient", kind: "potted_plant", x: 3.6, y: 0, z: -14.0, radius: 0.2, height: 0.68, explicitColor: "#4d6646" },
      { id: "tong_sampah_rumah", role: "ambient", kind: "trash_can", x: 3.6, y: 0, z: -18.8, radius: 0.2, height: 0.72, explicitColor: "#505a64" },
      { id: "kursi_kayu_rumah", role: "ambient", kind: "chair", x: 4.6, y: 0, z: -13.2, radius: 0.3, height: 0.9, explicitColor: "#7a5a38" },
    ],
    baseMaterialPalette: [
      { id: "aspal_kampung", albedoHex: "#6e6e6a", roughness: 0.86 },
      { id: "plaster_limasan", albedoHex: "#d8cbb2", roughness: 0.85 },
      { id: "kayu_pondok", albedoHex: "#7a5838", roughness: 0.88 },
      { id: "genteng_limasan", albedoHex: "#9e593d", roughness: 0.82 },
    ],
    hazardWatchlist: [
      "Pondok wall (tembok) runs the whole west edge — a bare plaster side filling the frame is a defect (L033). The S8 tenda camera looks at the tent + wall WITH its pilasters (every 4.2 m) + cap + the trees above the wall dressing it — the gerbang pondok (z -24.5) is OUTSIDE the S8 frame (21 deg off-axis); the tempat wudu's south end (z -21.2) reads at the frame's left edge (12 deg, in frame — a bonus signature glimpse, not a defect); both read fully in the S5/S21 wides instead. The east houses face WEST (detailed fronts toward the road).",
      "Hero lot (rumah Pak RT) x 2.2..8.4, z -19.1..-12.9 — the house, gate and lampion sit on it, never in the 4.4 m carriageway (|x| <= 2.2). Speakers stand at the lot edge [3.0, -16.0], never behind the gate. The real house (createModularBuilding house_limasan, seed 366353) spans x 4.02..10.89, z -18.83..-13.17 — the pot [4.5, -14.0] and trash can [3.6, -18.8] sit WEST of the front wall (x 5.55), clear of the body.",
      "Becak [2.6, -22.6] sits on the east SHOULDER (x > 2.2), clear of the carriageway; Pak RT crouches BEHIND it [3.4, -23.4] — 1.13 m east-north of it, on the S12 camera's ray through the becak (the becak sits dead-centre between the S12 camera [0.6, -20.6] and Pak RT). The becak is built LOW (top 1.0 m, not 1.1): the S12 centre ray passes it at y 1.09 and the S12/S13 face rays at y 1.28-1.35, so the becak occludes his lower body only, never his face.",
      "Pos ronda [6.2, -24.6] stands EAST of the bedug [4.0, -24.0] (2.28 m apart) — east, not on the south-west cameras' bedug ray, so the two never merge in silhouette (the old [4.8, -24.8] sat dead on the bedug's 45-degree ray from the S12-S14 cameras).",
      "Tenda takjil [-3.2, -18.4] is a lean-to against the pondok wall (wall face x -3.74; footprint x -3.74..-2.2, z -19.6..-17.2) — clear of the carriageway (east edge -2.2); no guy ropes (a lean-to needs none). The street's utility pole [-2.62, -20.0] stands 0.4 m clear of its south edge.",
      "Tempat wudu [-3.3, -22.0] holds a shallow water trough (water top y 0.55) — registered as a SurfaceZone kind 'water' (air_wudu) in the location surfaces AND the world.ts placement registry; the ground is split around it (L064). No staging position or camera stands in it. The Fase 1 spot [-3.8, -23.5] was INSIDE the pondok wall (x -4.26..-3.74). [FIX 2026-12-08 preflight #2: was [-3.3, -23.5], moved 1.5 m south with the gerbang move.]",
      "S7 macro camera [0.5, 1.15, -24.0] stands 5.7 m west of the pos ronda [6.2, -24.6] — clear of the post (radius 1.2). [FIX 2026-12-08 pre-viz: was [4.0, 1.5, -26.5] due south — the skin faces west, so the macro showed a featureless blur. FIX 2026-12-08 preflight: the SW camera [2.0, 1.5, -25.5] aimed at the drum's centre (inside its AABB) and failed the occlusion gate — the macro is now due west, target 0.4 m west of the skin.]",
      "S20 cross-axis camera (0.5, 1.8, -26.0) looks south down the whole street — the gerbang pondok [-2.8, -26.0] is 3.3 m west of the camera, the vista house (8, 0, -30) is behind the camera; the crowd at z -17..-22 reads as foreground backs, 1.2+ m clear of the camera->Pak RT ray.",
      "Night shoot: the warm oil lamp [-2.8, -24.5] + lampion glow are the warm practicals; the cool moonlight (light_cool_bulan) is a sky disc + ground wash, never a second lamp post that could be mistaken for the warm one.",
      "Pak RT walks from the street spot [0.8, -18.0] to the becak [3.4, -23.4] during S11 (follow-track, on screen) — the remaining 3.4 m are covered off-screen during the S11->S12 cut (fakta-unik precedent: repositioning off-screen between shots, never a visible teleport mid-shot).",
    ],
    hazardCorridors: [{ id: "aspal_carriageway", axis: "x", centerCoord: 0, halfWidth: 2.2 }],
  },
];

const MORNING_MIST = { timeOfDay: "morning" as const, weather: "mist" as const, tone: "warm" as const, hasWarmSource: true };
const NIGHT = { timeOfDay: "night" as const, weather: "clear" as const, tone: "warm" as const, hasWarmSource: true };

export const STORY_BEATS: StoryBeat[] = [
  {
    id: 1, label: "Hook — Satu Lampion di Pagar", locationId: "jalan_kampung_ramadan", mood: MORNING_MIST,
    camera: { pos: [0.6, 1.5, -13.2], look: [2.5, 1.6, -16.0], fov: 46, roll: 0 },
    beatIntent: "Hook visual_only: 2 s WITHOUT voice (S1, f0-60) — Pak RT opens the door in the morning mist, ONE ketupat lampion hangs on his gate, he blinks. Then the narrator (S2): 'Pagi itu, Pak RT membuka pintu — dan menemukan satu lampion ketupat tergantung di pagarnya.' The gate + lampion + house front whole in frame; the pondok wall is NOT the subject.",
    speakingActor: { id: "pak_rt", pos: PAK_RT_BASE, isDialogue: false },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "buka_pintu_heran" },
  },
  {
    id: 2, label: "Loh, Kemarin Pagar Masih Kosong", locationId: "jalan_kampung_ramadan", mood: MORNING_MIST,
    camera: { pos: [1.0, 1.5, -13.5], look: [3.0, 1.45, -16.0], fov: 36, roll: 0 },
    beatIntent: "Pak RT gasps, pointing at the gate: '[gasps] Loh... kemarin pagar saya masih kosong!' — crash-zoom shock (S4); the lampion swings gently on the gate behind him.",
    speakingActor: { id: "pak_rt", pos: PAK_RT_BASE, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "kaget_pagar" },
  },
  {
    id: 3, label: "Jalan Sudah Bukan Jalan Kemarin", locationId: "jalan_kampung_ramadan", mood: MORNING_MIST,
    camera: { pos: [-1.6, 1.6, -11.0], look: [1.0, 1.3, -19.0], fov: 50, roll: 0 },
    beatIntent: "Narrator VO 'Dia berkedip. Lalu menoleh ke jalan — dan jalan itu sudah bukan jalan kemarin.' — parallax wide down the street: lampions everywhere, the pondok gate, the pos ronda, the crowd hanging decorations. Pak RT at the gate, right of frame.",
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "menoleh_jalan" },
  },
  {
    id: 4, label: "Bukti: Lampion, Bedug, Tenda Takjil", locationId: "jalan_kampung_ramadan", mood: MORNING_MIST,
    camera: { pos: [-1.8, 1.9, -14.0], look: [0, 1.8, -20.0], fov: 52, roll: 0 },
    beatIntent: "Narrator VO counts the evidence in three shots — 'Lampion di mana-mana.' (S6 orbit wide of the lantern street) — 'Bedug di pos ronda.' (S7 macro close on the bedug) — 'Tenda takjil berdiri di ujung gang.' (S8 the lean-to tent against the pondok wall: pilasters + cap + trees above the wall dress it; the gerbang/wudu are NOT in the S8 frame — they read in the S5/S21 wides).",
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "hitung_bukti" },
  },
  {
    id: 5, label: "Semalam! Pasti Semalam!", locationId: "jalan_kampung_ramadan", mood: MORNING_MIST,
    camera: { pos: [0.8, 1.5, -13.0], look: [3.0, 1.45, -16.0], fov: 36, roll: 0 },
    beatIntent: "Pak RT's conspiracy theory, Dutch-tilted (S9): '[excited] Semalam! Pasti semalam! Kampung ini berubah diam-diam dalam semalam!' — then the tight CU (S10), both arms up, pointing down the lantern street.",
    speakingActor: { id: "pak_rt", pos: PAK_RT_BASE, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "teori_semalam" },
  },
  {
    id: 6, label: "Ronda Menangkap Perubahan", locationId: "jalan_kampung_ramadan", mood: NIGHT,
    camera: { pos: [2.4, 1.4, -15.4], look: [0.8, 1.15, -18.3], fov: 46, roll: 0 },
    beatIntent: "TimeJump to NIGHT ('Maka malam itu, Pak RT ronda. Bukan ronda biasa — ronda untuk menangkap perubahan itu.') — S11 follow-track: Pak RT walks north along the road east edge with his sarung over his shoulder; S12 he arrives at the becak and crouches behind it. Night: lampion glow + oil lamp warm, moon cool.",
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "ronda_malam" },
  },
  {
    id: 7, label: "Tangkap Basah dari Balik Becak", locationId: "jalan_kampung_ramadan", mood: NIGHT,
    camera: { pos: [1.4, 1.35, -21.2], look: [3.4, 1.35, -23.4], fov: 36, roll: 0 },
    beatIntent: "Tight CU behind the becak, whispering: '[whispers] Malam ini, saya tangkap basah siapa yang mengubah kampung saya.' — the becak's top edge sits at the bottom of the frame; his face is whole above it, sarung over his head like a night-vision hood.",
    speakingActor: { id: "pak_rt", pos: PAK_RT_RONDA, isDialogue: true, headHeight: 1.3 }, // L-MUS-019: crouched head centre (standing 1.45 - crouch drop ~0.15), NOT the 1.48 default — the S13 CU frames the crouched head
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "ngumpet_becak" },
  },
  {
    id: 8, label: "Sarung Jadi Teropong Malam", locationId: "jalan_kampung_ramadan", mood: NIGHT,
    camera: { pos: [0.2, 1.5, -20.8], look: [3.4, 1.3, -23.4], fov: 44, roll: 0 },
    beatIntent: "Narrator VO, deadpan: 'Dia mengendap di balik becak. Memakai sarung seperti teropong malam.' — orbit around Pak RT: he holds the rolled sarung to his eye like a telescope, scanning the street; the becak + bedug in frame.",
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "sarung_teropong" },
  },
  {
    id: 9, label: "Interogasi Bedug", locationId: "jalan_kampung_ramadan", mood: NIGHT,
    camera: { pos: [1.8, 1.4, -21.6], look: [4.0, 1.2, -24.0], fov: 42, roll: 0 },
    beatIntent: "Pak RT interrogates the bedug like a suspect: '[curious] Bedug... kamu dari kapan di sini? Ngaku!' — he leans in close, finger pointed; the bedug sits silent on its stand, the pos ronda behind it.",
    speakingActor: { id: "pak_rt", pos: PAK_RT_RONDA, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "interogasi_bedug" },
  },
  {
    id: 10, label: "Bedug Tidak Menjawab — Tiga Hari Sebelumnya", locationId: "jalan_kampung_ramadan", mood: NIGHT,
    camera: { pos: [2.2, 1.6, -21.8], look: [3.7, 1.2, -23.8], fov: 48, roll: 0 },
    beatIntent: "Narrator VO: 'Tapi bedug itu tidak menjawab. Karena jawabannya ada tiga hari sebelumnya.' — Pak RT waits, ear to the bedug; the bedug says nothing. The rewind cue: the next shot jumps three days back (timeJump on S17).",
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "tunggu_bedug" },
  },
  {
    id: 11, label: "Rewind — Tiga Hari Berturut-turut", locationId: "jalan_kampung_ramadan", mood: MORNING_MIST,
    camera: { pos: [-1.0, 1.6, -12.5], look: [2.5, 1.6, -16.0], fov: 46, roll: 0 },
    beatIntent: "Rewind montage, three mornings (timeJump S17): 'Hari pertama, satu lampion.' (S17 — ONE lampion on the gate, Pak RT walks past without noticing) — 'Hari kedua, dua lampion dan satu tenda.' (S18 parallax — the tent rises) — 'Hari ketiga, bedug datang diangkut becak.' (S19 follow-track — the becak carries the bedug up the street). Same street, three days earlier.",
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "lewat_tanpa_lihat" },
  },
  {
    id: 12, label: "Twist — Yang Berubah Hanya Perhatian", locationId: "jalan_kampung_ramadan", mood: NIGHT,
    camera: { pos: [0.5, 1.8, -26.0], look: [2.6, 1.2, -16.0], fov: 50, roll: 0 },
    beatIntent: "TimeJump back to the PRESENT night (S20, cross-axis, camera north looking south): 'Tidak ada yang berubah dalam semalam. Yang berubah hanya satu hal — perhatian Pak RT.' — the whole lantern street behind him; Pak RT lowers his sarung-telescope, realization dawning.",
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "sadar_perhatian" },
  },
  {
    id: 13, label: "Penutup — Enam Puluh Dua Hari Lagi", locationId: "jalan_kampung_ramadan", mood: NIGHT,
    camera: { pos: [-1.8, 1.8, -12.0], look: [0, 1.6, -19.0], fov: 52, roll: 0 },
    beatIntent: "Warm closing wide (S21, parallax): 'Enam puluh dua hari lagi, Ramadan tiba. Dan kampung ini... sudah mulai menyambutnya.' — the lantern street glows, the minaret in the far field, villagers hanging the last lampions. An invitation, not a lecture.",
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "sambut_ramadan" },
  },
  {
    id: 14, label: "Biar Genap — Pak RT Pasang Lampion", locationId: "jalan_kampung_ramadan", mood: NIGHT,
    camera: { pos: [2.5, 1.7, -12.5], look: [2.8, 1.4, -16.0], fov: 50, roll: 0 },
    beatIntent: "Final pull-back (S22, glide): '[chuckles] Kalau begitu... saya pasang satu lampion lagi. Biar genap.' — Pak RT hangs one more ketupat lampion on his gate, chuckling; the camera pulls back to the whole lantern street. Last frame = the street, NO fade.",
    speakingActor: { id: "pak_rt", pos: PAK_RT_BASE, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "pasang_lampion" },
  },
];

export const STORY_BREAKDOWN: StoryBreakdown = {
  title: "Kampung Ini Berubah Sendiri (Ramadan Transition Opener)",
  locations: LOCATIONS,
  beats: STORY_BEATS,
  stateTransitions: [
    { actorId: "pak_rt", fromState: "buka_pintu_heran", toState: "kaget_pagar", triggerBeatId: 2 },
    { actorId: "pak_rt", fromState: "kaget_pagar", toState: "menoleh_jalan", triggerBeatId: 3 },
    { actorId: "pak_rt", fromState: "menoleh_jalan", toState: "hitung_bukti", triggerBeatId: 4 },
    { actorId: "pak_rt", fromState: "hitung_bukti", toState: "teori_semalam", triggerBeatId: 5 },
    { actorId: "pak_rt", fromState: "teori_semalam", toState: "ronda_malam", triggerBeatId: 6 },
    { actorId: "pak_rt", fromState: "ronda_malam", toState: "ngumpet_becak", triggerBeatId: 7 },
    { actorId: "pak_rt", fromState: "ngumpet_becak", toState: "sarung_teropong", triggerBeatId: 8 },
    { actorId: "pak_rt", fromState: "sarung_teropong", toState: "interogasi_bedug", triggerBeatId: 9 },
    { actorId: "pak_rt", fromState: "interogasi_bedug", toState: "tunggu_bedug", triggerBeatId: 10 },
    { actorId: "pak_rt", fromState: "tunggu_bedug", toState: "lewat_tanpa_lihat", triggerBeatId: 11 },
    { actorId: "pak_rt", fromState: "lewat_tanpa_lihat", toState: "sadar_perhatian", triggerBeatId: 12 },
    { actorId: "pak_rt", fromState: "sadar_perhatian", toState: "sambut_ramadan", triggerBeatId: 13 },
    { actorId: "pak_rt", fromState: "sambut_ramadan", toState: "pasang_lampion", triggerBeatId: 14 },
  ],
  propTimelines: [
    // All props are "parked" in every beat: the rewind (beat 11) is a
    // FLASHBACK, not a linear timeline — the bedug does not "arrive"
    // after already being parked (that trips [PROP_CONTINUITY]), and the
    // lampion growth is a staging note in the beat intent, not a prop
    // state. PropChronologySpec allows only absent/arriving/parked/
    // departing; the rewind's day-by-day growth is documented in
    // beat 11's intent + BLUEPRINT S17-S19.
    { propId: "rumah_pak_rt", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "lampion_pagar", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "bedug_ronda", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "tenda_takjil", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "pos_ronda", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "gerbang_pondok", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "becak_ronda", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
  ],
  worldContext: {
    settingType: "kampung_pesantren_masjid", // SitePlan v2 (seed 366353, tag kampung-ini-berubah-sendiri)
    villageArchetype: "kampung_pesantren_masjid",
    primaryTimeMood: "morning_mist",
    contextualStructures: [
      "kampung_pesantren_masjid straight street (4.4 m alley, 50 m; edges tembok|houses; hero lot RIGHT z -16, staging north, vista house x 8 z -30; SitePlan v2 seed 366353)",
      "Rumah Pak RT on the reserved right lot (limasan roof, plaster wall, open terrace facade; gate + ketupat lampion on the lot's west edge)",
      "Pos ronda on the east shoulder north of the lot (small guard post + big bedug drum on a stand, faces WEST)",
      "Tenda takjil against the pondok wall (west side) + gerbang pondok (arched gate in the west wall) + tempat wudu luar (ablution trough by the wall) + jemur gabah in the neighbour yard — the three SitePlan signatures",
      "Ramadan dressing: ketupat lampions along the whole street (woven, lit at night), takjil tent with 'TAKJIL' label, bedug, oil lamp at the pondok gate",
      "Night light: warm oil lamp ('lampu minyak di serambi masjid', visible fixture) + lampion glow vs cool moonlight on the kubah (light_cool_bulan — visible moon disc + cool spill, NOT a second warm lamp); morning light is misty dawn (morning_mist); far field kampung with pohon_rimbun / minaret / kelapa silhouettes",
    ],
    cc0AssetsUsed: [
      "metal_trash_can",
      "anthurium_botany_01",
      "woodenchair_01",
    ],
    newAssetsAdded: [
      "Lampion ketupat set (woven ketupat lanterns on the gate + along the street, lit at night — hero prop, defineHeroProp lampion_pagar)",
      "Bedug ronda set (big drum with skin + stand at the pos ronda — hero prop, defineHeroProp bedug_ronda)",
      "Tenda takjil set (tent + table + 'TAKJIL' label board against the pondok wall — hero prop, defineHeroProp tenda_takjil)",
      "Becak ronda (parked becak on the east shoulder — Pak RT's hiding spot)",
      "Pondok set (gerbang_pondok_lengkung arched gate + tempat_wudu_luar ablution trough + jemur_gabah drying mats — the three SitePlan signatures)",
      "Rumah Pak RT set (limasan house + gate on the hero lot)",
    ],
    surpriseDevices: ["cold_open_visual_hook", "stakeout_paranoia", "bedug_interrogation", "rewind_montage", "ramadan_invitation_close"],
    signStylesUsed: ["papan_kayu_cat", "poster_kertas", "spanduk_warung"],
    roadZoningApplied: true,
  },
};
