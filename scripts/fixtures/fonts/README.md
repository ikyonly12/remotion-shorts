# Inter fixtures for the [TEXT_READABLE] gate

Files (SIL Open Font License 1.1 — see `OFL.txt`):

- `Inter-400.woff` — Inter Regular (weight 400), static WOFF1
- `Inter-700.woff` — Inter Bold (weight 700), static WOFF1
- `Inter-900.woff` — Inter Black (weight 900), static WOFF1
- `OFL.txt` — SIL Open Font License 1.1 (covers all three files)

Source: `@fontsource/inter@5.3.1` files
(`inter-latin-<weight>-normal.woff`), fetched via jsDelivr
2026-12-10 — the Inter Project Authors, https://github.com/rsms/inter.
The variable font is also available upstream
(`google/fonts` `ofl/inter/Inter[opsz,wght].ttf`), but the static
weights are what the gate measures: the repo draws canvas text at
weights 700/800/900 (`src/core/textures.ts`, `src/core/assets.ts`),
and the gate maps 800 -> the 900 file (closest static weight).

Why WOFF1: it is zlib-compressed sfnt — Node's built-in `zlib` inflates
it, and the gate's minimal parser reads `head` / `hhea` / `maxp` /
`OS/2` / `hmtx` / `cmap` directly. No new dependency (`opentype.js` /
`fontkit` are not installed in this repo — see the gate header).

Do NOT replace these with a variable font without updating the gate:
the parser reads the default instance only (no `fvar`/`gvar` handling).
