# remotion-shorts

Cartoon 3D story shorts (three.js + Remotion), built on the
[`cartoon-3d-short` skill](https://github.com/mromidev/claude-animated-shorts)
(MIT). The first short is **"The Bridge That Fell for a Song"** — 67 s, 2025 frames,
1080x1920, 30 fps (`BridgeShort` in `src/videos/bridge/`).

## Render locally

```console
npm ci
node scripts/render-still.mjs out/x_ 400 0.5   # one still, for look checks
node scripts/render-ci.mjs                    # full render (env: FRAME_START, FRAME_END, SCALE, CRF, OUT)
```

Stills/rendering use the Playwright Chromium on this machine (or
`npx remotion browser ensure` elsewhere) with SwiftShader
software GL. `REMOTION_TMP` defaults to `./remotion-tmp`.

## Render on GitHub Actions (free, fully automatic)

The workflow `.github/workflows/render.yml` runs on `ubuntu-latest` (2 vCPUs, no
GPU, SwiftShader). Trigger it from the repo's **Actions → Render short → Run
workflow** and set the frame range, scale and CRF. The mp4 lands in the run's
artifacts (kept 7 days).

Free-tier math: private repos get 2,000 Actions minutes/month; public repos get
unlimited minutes. A full 2,025-frame render is too big for one 6-hour job, so
split it into shards (e.g. 20 runs of ~100 frames), then stitch:

```console
ffmpeg -f concat -safe 0 -i <(for f in part-*.mp4; do echo "file '$f'"; done) -c copy bridge-full.mp4
```

## Render sharded (fastest free way)

The workflow `.github/workflows/render-sharded.yml` does the split + stitch for
you: one matrix job per shard (each renders its own frame slice with one
Chromium tab per CPU core), then a stitch job concatenates the mp4s with
ffmpeg (`-c copy`, no re-encoding). Trigger it from **Actions → Render short
(sharded)** and set the frame range, scale, CRF and shard count.

- **Workers:** the Free plan runs **20 jobs at once**, so up to 20 shards run
  in parallel (the default is 20). Sharding does not cost extra render minutes
  (total CPU work is the same); each extra job only adds ~2 min of setup.
- **Public = 2x CPU per job:** this repo is public, so its standard runner is
  4 vCPU/16 GB (vs 2 vCPU/8 GB on a private repo) — plus unlimited minutes.
- **Per-job tuning:** `scripts/render-ci.mjs` opens one browser tab per *two*
  CPU cores (SwiftShader already multithreads inside one tab, so two tabs on a
  2-core runner starve each other past Remotion's 33 s page timeout — the
  first sharded run failed exactly this way) and raises the page-render
  timeout to 120 s. It also passes `--disable-dev-shm-usage` so parallel
  Chromium tabs don't crash on the runner's small shared memory.
- **Artifact storage:** free tier gives 500 MB. The stitch job deletes shard
  artifacts right after downloading them; the stitched video is kept 7 days.

Audio (voice + SFX + music) is mixed separately per the skill and muxed in with
ffmpeg afterwards; the Actions render is video-only for now.

## Notes

- **Composer fix:** the skill's `@react-three/postprocessing` `<EffectComposer>`
  wrapper builds its composer in `useEffect`, but `@remotion/three` renders
  stills with a single `advance()` tick that runs before that effect, so stills
  came out blank. `src/videos/bridge/Bridge.tsx` builds the composer
  imperatively in `useMemo` instead (same pass order, MSAA 4). The skill copy
  itself was not changed.
- **Kenney assets:** the Nature Kit `.glb` files (CC0, 15 of 26 models) are
  committed under `public/bridge/kenney/` so CI renders work out of the box.
  11 dressing props are not in the current Kenney kits and the loader skips
  them.
