# render — cloud only

`node studio.mjs render` checks: timeline + master.m4a exist and the audio is newer than the timeline; the workflow
file is committed; the episode folder is pushed (`sync push --yes`); no other render is running. Then it dispatches
`studio-dunia-bungkus-render.yml` (16 shards, each `previz/video.py --first A --last B`, parts joined with the audio).
`render --status` shows the run; when it succeeded `render --fetch` downloads it to `out/<arc>/` and checks:
1080x1920, 24 fps, duration = timeline ±0.25 s, audio 48 kHz, <= 55 MB, <= 7 Mbps. Only then `qa/render.ok` is written.
Look: the painter draws 12 unique frames/s at 24 fps, each shown twice (filmed miniature). A render takes about 5-10 minutes.
Never run `video.py` for a whole episode on your machine; 1-3 test frames with `--png-dir` are fine.
