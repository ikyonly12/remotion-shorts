# Toon 3D Story Shorts (`remotion-shorts`)

Code-driven **1080x1920 @ 30fps** vertical animated story shorts engine (**Remotion + Three.js PBR + Editorial 2D Characters + Python `-14 LUFS` Audio Mastering**), paired with a self-contained, cross-LLM installable skill package at [`.agents/skills/toon-3d-story-shorts/`](.agents/skills/toon-3d-story-shorts/SKILL.md).

---

## Install & Use the Portable Skill Across Any LLM / Machine

The entire L1 engine (`src/core/`), deterministic QA gates (`scripts/`), cloud workflows (`.github/workflows/`), and visual standards live inside **`.agents/skills/toon-3d-story-shorts/`** so anyone can install and use the exact tuned pipeline in their preferred coding agent:

- **Antigravity / Gemini CLI / Codex CLI / Copilot CLI** *(native `.agents/skills/` discovery)*:
  - Clone or copy `.agents/skills/toon-3d-story-shorts/` into your workspace `.agents/skills/` (or `~/.gemini/config/skills/` / `~/.agents/skills/`), or install with `npx skills add <your-repo-url> --skill toon-3d-story-shorts`.
- **Claude Code**:
  - Copy `.agents/skills/toon-3d-story-shorts/` into `.claude/skills/toon-3d-story-shorts/` (workspace) or `~/.claude/skills/toon-3d-story-shorts/` (global).
- **Cursor / Windsurf / Generic Agent**:
  - Add `.agents/skills/toon-3d-story-shorts/SKILL.md` to project rules/skills and follow **Step 0: Bootstrap Workspace**:
    ```bash
    python .agents/skills/toon-3d-story-shorts/scripts/bootstrap_workspace.py --target .
    npm install
    ```
    This copies the full tuned L1 codebase, QA scripts, and GitHub Actions workflows into any new repository and downloads free CC0 1K **Poly Haven** HDRI/PBR assets into `public/pbr/`.

---

## Key L1 Quality Engine Architecture (`src/core/`)

- **220m Infinite-Horizon Grounding (`src/core/horizon.ts`, `worldHelpers.ts`)**: `createHorizonEnvironment()` generates 360° rolling woodland valleys, rail embankment corridors, and multi-tier urban city districts out to fog saturation (`>= 140m`, default `220m`), combined with skybox below-horizon fade so exterior scenes never float over sky clouds.
- **Orthogonal `LocationBible × MoodRecipe` (`src/core/sceneBlueprint.ts`)**: Separates physical surfaces, setback corridors, and props from `{ timeOfDay, weather, tone }` lighting, fog, particle emission, and color grading (`resolveShotProfile` in `ShortComposition.tsx`).
- **Prop Placement & Real-World Logic Gates (`src/core/propContract.ts`)**: `validateAndSnapProps` + `validateStoryBreakdown` enforce surface containment (`snapOnSurface`), active rail/road setbacks (`HazardCorridor`), script-anchor frustum presence (`requiredInFrameProps`), matte weathered signboards (`#b0a388`, `roughness: 0.9`), and canonical prop sizing (`CANONICAL_PROP_SCALE`, umbrella `>= 2.0x` head width).
- **Rich Dynamic Atmosphere (`src/core/atmosphere.ts`)**: Tapered rain streaks + ground `rain_splashes`, delicate `steam`, low `ground_mist`, bokeh `sunlit_dust`, flickering `embers`, and `fireflies` with near-camera lens culling (`minCamDist`).
- **Reusable Parametric World Kits (`src/core/dressing.ts`, `foliage.ts`, `underwater.ts`, `pbrProps.ts`)**: Indexed in [`src/core/CATALOG.md`](src/core/CATALOG.md).

---

## Verification & Cloud Rendering Workflow

Local development verifies code & contracts in seconds without local GPU rendering:

```bash
# 1. Static checks & deterministic QA gates
npx tsc --noEmit
npx eslint src/core src/calibration
node scripts/qa_contract.mjs
node scripts/qa_breakdown.mjs
node scripts/test_subtitles.mjs
python .agents/skills/toon-3d-story-shorts/scripts/sync_skill.py --check

# 2. Automated episode preflight (TTS + -14 LUFS mix + QA gates)
python -u scripts/check_and_render.py --slug <slug> --comp <CompId> --stage preflight
```

Full WebGL rendering runs cleanly on GitHub Actions (`ubuntu-latest`, SwiftShader):
1. **Cloud Stills QA (`scale=1`)**: Dispatch `.github/workflows/render-stills.yml`, run `scripts/qa_stills.py` + `scripts/build_contact_sheet.py`, and inspect stills visually against `.agents/skills/toon-3d-story-shorts/references/L1_QUALITY_CONTRACT.md`.
2. **20-Shard Production Render (`1080x1920`, 30 fps)**: Dispatch `.github/workflows/render-sharded.yml` (`20` shards × `2` tabs + `-14 LUFS` audio muxing), then validate the final MP4 with `python scripts/short_qa.py`.

## Channels, Story Formats & Auto-Uploader

Five channel brands (`config/channels.json`), 14 story formats (`config/story_formats.json`) and nine looks
(`config/looks.json`) keep episodes from converging on one template. Plan a new episode with
`npm run plan -- --channel kota.neon --slug <slug>`, then `npm run qa:variety -- <slug>` must pass before preflight.
`npm run audit:repetition` and `python scripts/audit_palette.py` measure how repetitive the back catalogue is
(findings: `docs/AUDIT_2026-12-05.md`). The uploader (`npm run upload -- doctor`) is documented in
`uploader/README.md`; it is dry-run by default and uses official platform APIs only.
