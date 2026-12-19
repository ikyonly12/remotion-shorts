# Sangkuriang (flat-story explainer, ronde 4)

Komposisi `SangkuriangR4` — portrait 1080×1920, 30fps, 1800 frame (60 dtk),
21 shot / 9 beat. Bukan episode kampung: ini proyek style flat-illustration
explainer yang asalnya lokal di `~/workspace/flat-story/sangkuriang/`
(skill `flat_story_explainer`), diintegrasikan ke repo ini khusus untuk
render cloud atas perintah user 2026-12-19 10:27 WIB ("render dlu deh
videonya mau lihat secara motion keseluruhan. camera maupun pergerakan
karakter" → "pake github action ajaa yang ada di repo" → "40 shard
sekaligus buat video ini"). Aturan lokal-saja proyek flat-story diangkat
user khusus render ini; cap 20 shard/video di-override khusus video ini.

Struktur mempertahankan layout proyek asal supaya import relatif utuh:
`r4/` (komposisi + scenes a/b/c), `r3/` (karakter/env/fx yang dipakai r4),
`design/`, `components/Subtitle.tsx`, `timing.ts`, `fonts.ts`, `style.ts`.
Yang TIDAK disalin: entry proof/stills (`proof-*`, `stills-*`), gate
`.mjs`, dan dokumen API — tidak dibutuhkan komposisi. Font serif lokal di
`public/fonts/*.woff2` (Playfair Display + EB Garamond, OFL), audio mix
ronde 4 di `public/audio/mix-r4.wav` (staticFile) dan salinannya
`audio/mix.wav` untuk mux stitch.

Render ulang (jalur sah non-kampung, 40 shard khusus video ini):

```bash
export AGENT_ID=muse
RENDER_MAX_SHARDS=40 python scripts/check_and_render.py \
  --stage paper-render --slug sangkuriang-flat --comp SangkuriangR4 \
  --frame-end 1799 --shards 40 \
  --audio-path src/series/sangkuriang-flat/audio/mix.wav \
  --user-override "<kutip perintah user>"
```
