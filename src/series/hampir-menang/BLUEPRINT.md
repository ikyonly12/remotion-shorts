# BLUEPRINT — Hampir Menang (Shot Synchronization Matrix, L118)

Authored BEFORE `world.ts` / `story.ts` scene code. Every shot locks frame
window, active speaker/narration, physical sightline action, closed-mouth
rule (`dash`) for non-speakers, and Camera + Transition + DoF target.
Voice: REAL `voice/words.json` (165 words, 62.92 s, TOTAL 1888f, 10 lines).
Mood: golden sore (`golden`, clear, warm; sun az 18 / el 17); cutaway
chamber is `night` indoor (diorama, exempt from the time lock, L105).

Speakers: `narrator` (voice-only, no body — exempt from lip-sync),
`bagas` (id_pemuda_enerjik), `pak_rt` (id_bapak_tegas),
`neng_sari` (id_female). Every on-screen speaker is lip-synced via
`lipSyncAt(t, WORDS, speaker)`; every non-speaker on screen holds a
closed mouth (`dash`) for the whole shot (L119).

| Shot | Frames | Speaker | Subject & sightline action | Mouths closed (`dash`) | Camera / Transition / DoF |
|---|---|---|---|---|---|
| S1 | 0–47 | narrator | Bagas standing at the shelter, eyes down on his phone; shelter + parked motors behind | Bagas: closed (not speaking) | parallaxReveal along the road's west edge north of house #9, fov 54 / first shot, no incoming transition (cut) / DoF f0 [4.6,1.5,-4.0] |
| S2 | 47–128 | narrator | Bagas lifts phone slightly, glance up at the street | Bagas: closed | driftCam eye level from the street west, sightline over the shelter counter/jars, fov 32 (tightened from 38 — S1→S2 cut needs the size step) / dissolve 8f / DoF f47 Bagas head |
| S3 | 128–195 | narrator | Bagas waiting, phone in lap; crane over shelter + motors | Bagas: closed | craneSweep, fov 56 / dissolve 8f / DoF f128 shelter |
| S4 | 195–258 | narrator | Bagas MCU, phone raised to chest, eyes on screen | Bagas: closed | speakerClose, fov 40 / dissolve 8f / DoF f195 Bagas |
| S5 | 258–371 | **bagas** | Bagas thrusts phone up, jaw drops, eyes wide at camera | No other speakers on screen — Bagas speaks; everyone else absent, mouths closed (dash) | crashZoom toFov 36 / **cut** / DoF f258 Bagas |
| S6 | 371–438 | narrator | Warga_skor points at papan skor, whole board in frame; Bagas beams off-frame right | Both: closed | driftCam wide from the street south, pos [0.6,1.9,0.3] look [2.4,1.35,-6.2] fov 64 (OPSI-A: board right edge ndc ≤ 0.69, warga head ≤ 0.88) / dissolve 8f / DoF f371 warga/papan |
| S7 | 438–494 | narrator | Papan skor "HAMPIR MENANG: 47" alone, no actors | No actors on screen — nobody to move a mouth (dash N/A) | macroInsert, fov 44 / dissolve 8f / DoF f438 papan |
| S8 | 494–587 | **pak_rt** | Pak RT points at Bagas, snatches toward his phone; Bagas flinches | Bagas: closed (listener) | speakerClose, fov 36 / dissolve 8f / DoF f494 Pak RT |
| S9 | 587–675 | narrator | Bagas pleads to Neng Sari, both hands up; Neng Sari holds her phone back (she now stands south of the shelter, clear sightline) | Both: closed | driftCam two-shot from the WEST (south sightline blocked by house #6), fov 56 / dissolve 8f / DoF f587 pair [5.5,1.45,-2.3] |
| S10 | 675–741 | narrator | Bagas MCU, phone #2 raised, sly grin at camera | Bagas: closed | speakerClose, fov 40 / **cut** / DoF f675 Bagas |
| S11 | 741–933 | **neng_sari** | Neng Sari points at the phone in Bagas's hand; Bagas grins, unrepentant | Bagas: closed (listener) | speakerClose from the street south (shelter behind her, not between camera and her), fov 36 / dissolve 8f / DoF f741 Neng Sari |
| S12 | 933–1079 | narrator | Cutaway: brain slice, HAMPIR MENANG path lights up | No actors on screen — nobody to move a mouth (dash N/A) | cutawayBroll r5.5, fov 56 (plaques pulled inward so all fit) / dissolve 12f / DoF f933 brain |
| S13 | 1079–1167 | narrator | Cutaway: labels slice, both paths converge on STRIATUM + INSULA | No actors on screen — nobody to move a mouth (dash N/A) | cutawayBroll r7.5 wide whole-rig, fov 60 / dissolve 8f / DoF f1079 labels |
| S14 | 1167–1272 | narrator | Street interlude: Bagas stares at his phone as the mechanism lands | Bagas: closed | parallaxReveal, fov 50 / dissolve 12f / DoF f1167 Bagas |
| S15 | 1272–1359 | narrator | Cutaway: graph slice, desire bars step upward | No actors on screen — nobody to move a mouth (dash N/A) | orbitArc center x 1.7, fov 50 / dissolve 12f / DoF f1272 graph |
| S16 | 1359–1490 | narrator | Bagas tense at the shelter, phone down; motor idle; Pak RT points at the road | Both: closed | driftCam wide from the road's west edge north of house #9, look between Bagas + Pak RT, fov 48 / dissolve 12f / DoF f1359 Bagas |
| S17 | 1490–1552 | narrator | Bagas MCU, face tightens nervous → pained | Bagas: closed | speakerClose, fov 40 / dissolve 8f / DoF f1490 Bagas |
| S18 | 1552–1630 | narrator | Bagas jumps with phone, warga crowd the pangkalan's south strip cheering | All: closed (cheering is silent crowd) | driftCam from the west (south crane cannot see Bagas through the #9/#6 corridor; first drift sat inside #9's east bamboo fence), fov 60, crowd re-arced facing the camera / dissolve 8f / DoF f1552 celebration group [2.5,1.35,-1.6] |
| S19 | 1630–1673 | narrator | Two celebrating warga laugh, arms up | Both: closed | driftCam two-shot from the WEST (south sightline blocked by house #9), fov 60, camera/look z -0.2 — pair split 0.8 m around the axis (raya 0.4 m south, raya2 0.4 m north) / dissolve 8f / DoF f1630 warga_raya |
| S20 | 1673–1774 | narrator | Bagas stares at empty wallet, grin fading; papan skor behind him | Bagas: closed | driftCam, fov 42 / dissolve 8f / DoF f1673 Bagas |
| S21 | 1774–1888 | narrator | Drift up at Bagas, shelter roof behind, sun dropping behind the bend | Bagas: closed | driftCam from the west-southwest, tight fov 38, 32.6 deg angle step vs S20 / **cut** / DoF f1774 Bagas |

## Scene-cut DoF rule (L121)

Every `scene` switch (street ↔ cutaway) carries a `DofStop` at the new
shot's first frame: S12 f933 (street → cutaway) and S16 f1359
(cutaway → street). Both sit inside `[shot.a - 5 .. shot.a + 18]`.

## Lip-sync wiring (L036 / L119)

- `world.ts` calls `lipSyncAt(t, WORDS, "bagas" | "pak_rt" | "neng_sari")`
  once per speaker per frame, passes `mouthOverride: lip.mouth` and the
  lip `key` into the actor Pool key.
- Narrator lines never move any on-screen mouth: `speechLipAt` rejects
  untagged/foreign/narrator tokens (mouth `"dash"`).
- Non-speaking heroes staged in a dialogue shot (Bagas in S8/S11) get no
  lip call — closed mouth by construction.

## Transition rule (L040 / L103–L104)

- Location change (S12 in, S14 out, S15 in, S16 out): dissolve 12f,
  true cross-dissolve (alphas sum to 1.0). The cutaway is TWO blocks
  (S12–13 brain, S15 graph) with a street interlude (S14) between them
  — live_experiment wants 2–4 interleaved cutaway blocks.
- Same-location subject change: dissolve 8f (never > 8f same-location).
- Cut ONLY on the same subject with a size/angle change + camera movement
  inside the incoming shot: S5 (crash zoom), S10 (speaker close push),
  S21 (drift, 32.6 deg angle step + 1.79x size step vs S20).
