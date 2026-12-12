# SKELETON Ep1 kardus-pertama-di-teras (teras sore, kardus pertama)

Status 2026-12-12 15:3x WIB: lock `ep1-kardus-pertama` dipegang muse.
Menunggu: naskah ep01 final, cast suara Laras/Emak/Hendra/narator,
world rumah Emak + kontrak relasi core (`core-relasi-rumah-emak` lock
aktif: relasiKarakterObjek.ts + rumahEmakWorld.ts). Angka di
`relations.ts` adalah usulan terhitung dari rig riil — rekonsiliasi
dengan kontrak core begitu mendarat, jangan dua sumber kebenaran.

## Relasi wajib (user: NOL BUG karakter-objek)
- Emak duduk kursi teras: seatY 0,56 (lantai 0,18 + 0,38), sole di
  dingklik 0,478, torsoBot = seat top, kaki menapak dingklik,
  hips tidak tembus. Waiver PEN_GROUND beralasan dingklik.
- Mukena di pangkuan Emak: HeldProp custom both-hands sit, dasar
  bundle di hipY/pangkuan, tidak tembus badan.
- Laras ambang pintu lubang riil 0,85–1,85: sole lantai teras,
  clearance kusen 0,206 m, nampan obat two_hand_hold grip riil,
  botol/gelas dasarnya di permukaan nampan.
- Hendra masuk bawa kardus+lakban HeldProp two_hand_hold; kardus
  diletakkan 3D di lantai teras dasar 0,18 di (0,1,-1,05), luar
  corridor wajah Emak/Laras; lakban dasar = atas kardus.
- Tiang teras x ±2,95: corridor wajah >= 1,60 m (> 0,35).
- Jarak aktor >= 1,53 m (> 0,45).

## Kamera / caption / edit
- FRAME_SUBJECT kepala x 0,25–0,75 y 0,18–0,62, creep 3–4%/dtk,
  shake 0 (sway root mati, KICKS=[]).
- Caption 1–3 kata maxChars 16, nol tulisan 0–3 dtk.
- Dissolve 8f default / 11f calm, angleDeg + padFrames:6 tiap shot
  (tipe lokal Ep1Shot — ShotSpec core belum punya field ini, temuan Ep2).
- lighting_intent per beat di breakdown: front sore teras, cone
  terbuka celah atap ke lantai, opacity 0,06–0,14.

## Gate blocking fail-closed sebelum voice/render
qa_penetration, qa_story_v6 (CONTRIBUTION_GAPS >=3, carrier
sementara "character" — CARRIERS belum kenal laras/emak/hendra),
qa_material_map, qa_pose_implemented, qa_scene_physics slug riil,
qa_camera_grammar, qa_caption_chunks, qa_asset_manifest,
qa_edit_list, shake/light enforce. Gate hilang = FAIL.
Voice v3 take-1 hanya setelah naskah+cast final. Render hanya
setelah semua gate PASS + relasi dicek angka; lapor koordinator.

> SUPERSEDED 2026-12-12: dingklik/seatY 0,56 dibatalkan. Final sit_chair seat 0,45 kaki lantai groundY 0, relations.ts kanonik.
