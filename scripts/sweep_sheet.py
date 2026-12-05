"""Contact sheet for a style-lab probe/sweep job (L142). One row per variant, one column per frame; optional first
row = the paired reference frames (docs/style_lab/<style>/ref_frames/NN_<kind>.png, in probe order).

  python scripts/sweep_sheet.py <stills_dir> <out.jpg> [--ref-dir DIR] [--cell-w 270]

Files: <prefix><variant>_f<frame>.jpg (sweep) or <prefix><frame>.jpg (single variant, row id "-").
Exit 1 when a variant lacks a frame another variant has ([SWEEP_INCOMPLETE]) so a half sheet is never read as a result.
"""
import argparse
import glob
import os
import re
import sys

from PIL import Image, ImageDraw, ImageFont


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("stills_dir")
    ap.add_argument("out")
    ap.add_argument("--ref-dir", default=None)
    ap.add_argument("--cell-w", type=int, default=270)
    a = ap.parse_args()
    cells: dict[str, dict[int, str]] = {}
    for p in glob.glob(os.path.join(a.stills_dir, "*.jpg")):
        name = re.sub(r"^s_", "", os.path.basename(p))
        m = re.match(r"^(.+)_f(\d+)\.jpg$", name)
        m2 = re.match(r"^(\d+)\.jpg$", name)
        if m:
            var, fr = m.group(1), int(m.group(2))
        elif m2:
            var, fr = "-", int(m2.group(1))
        else:
            continue
        cells.setdefault(var, {})[fr] = p
    if not cells:
        print(f"[SWEEP_EMPTY] no stills in {a.stills_dir}")
        return 1
    frames = sorted({f for v in cells.values() for f in v})
    missing = [(v, f) for v in cells for f in frames if f not in cells[v]]
    if missing:
        print(f"[SWEEP_INCOMPLETE] missing stills: {missing[:10]} FIX: re-run the sweep job; never read a half sheet")
        return 1
    refs = sorted(glob.glob(os.path.join(a.ref_dir, "*.png"))) if a.ref_dir else []
    cw = a.cell_w
    ch = int(cw * 16 / 9)
    lab = 150
    rows = (["ref"] if refs else []) + sorted(cells)
    sheet = Image.new("RGB", (lab + cw * len(frames), ch * len(rows) + 28), "#1b1b1b")
    d = ImageDraw.Draw(sheet)
    try:
        font = ImageFont.truetype("DejaVuSans.ttf", 16)
    except OSError:
        font = ImageFont.load_default()
    for j, f in enumerate(frames):
        d.text((lab + j * cw + 6, 6), f"f{f}", fill="#ddd", font=font)
    for i, r in enumerate(rows):
        y = 28 + i * ch
        d.text((6, y + 6), r, fill="#ffd27a" if r == "ref" else "#ddd", font=font)
        for j, f in enumerate(frames):
            src = (refs[j] if j < len(refs) else None) if r == "ref" else cells[r][f]
            if not src:
                continue
            im = Image.open(src).convert("RGB")
            im.thumbnail((cw, ch))
            sheet.paste(im, (lab + j * cw + (cw - im.width) // 2, y + (ch - im.height) // 2))
    os.makedirs(os.path.dirname(os.path.abspath(a.out)), exist_ok=True)
    sheet.save(a.out, quality=90)
    print(f"[SWEEP_SHEET] {a.out}: {len(rows)} rows x {len(frames)} frames")
    return 0


if __name__ == "__main__":
    sys.exit(main())
