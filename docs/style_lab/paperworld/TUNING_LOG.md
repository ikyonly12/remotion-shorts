# TUNING LOG: paperworld3d

Parameter file: `config/looks.json` entry `paper_diorama3d` (belum ada) · Probe set: belum dibuat · Reference frames: `ref_frames/` (belum dipilih)
Reference benchmark: `ref_bench_galeri.json` · Baseline 2,5D: `baseline_25d_bench.json`, `baseline_25d_look.json`

| id | date | dimension | hypothesis | parameter group (old -> new) | metrics before -> after | verdict | who |
|---|---|---|---|---|---|---|---|
| T000 | 2026-12-05 | baseline (2,5D, frame sampel merata, bukan probe berpasangan) | - | - | motion: flow 3,1 vs ref 29,7 %w/s (x0,11), kamera 2,0 vs 18,1; parallax 0,94 vs 0,93. look: luma_p99 231 vs 211 HIGH, contrast_std 51 vs 37 HIGH, sharpness 999 vs 180 HIGH, edge_density 0,074 vs 0,043 HIGH, vignette 0,83 vs 1,04 LOW, grain 4,2 vs 1,4 HIGH; saturasi, warmth, luma p50, depth_ratio OK | - | Claude |

Catatan:
- Baseline membandingkan frame sampel merata dari dua video berbeda isi; angka detail/grain dipengaruhi kompresi referensi (540x960, ~1 Mbps). Baseline berpasangan (probe vs frame referensi sejenis) dibuat saat set probe 3D ada.
- Urutan dimensi dari baseline: motion (9x terlalu lambat), light (vignette, kontras), tone, material, grain.
