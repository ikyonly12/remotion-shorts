#!/usr/bin/env python3
"""Build labeled multi-column contact sheets from rendered 9:16 keyframe stills.

Usage:
  python scripts/build_contact_sheet.py out/stills out/qa/sheet.jpg --cols 5 --labels "Alley Wide,Gutter OTS,Interior Wide,Interior CU,Rain Street,Rain Dutch,UW Wide,UW Macro,2-Char Dial,Midday Reveal"
"""
import argparse
import glob
import math
import os
import re
from PIL import Image, ImageDraw, ImageFont


def frame_num(path: str) -> int:
    m = re.search(r"(\d+)\.jpg$", os.path.basename(path))
    return int(m.group(1)) if m else 0


def load_font(size: int) -> ImageFont.FreeTypeFont | ImageFont.ImageFont:
    for p in (
        "C:/Windows/Fonts/segoeui.ttf",
        "C:/Windows/Fonts/arial.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
    ):
        if os.path.exists(p):
            try:
                return ImageFont.truetype(p, size)
            except OSError:
                pass
    return ImageFont.load_default()


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("stills_dir")
    ap.add_argument("out_jpg")
    ap.add_argument("--cols", type=int, default=5)
    ap.add_argument("--tile-h", type=int, default=540)
    ap.add_argument("--labels", default="")
    args = ap.parse_args()

    files = sorted(glob.glob(os.path.join(args.stills_dir, "*.jpg")), key=frame_num)
    if not files:
        raise SystemExit(f"No .jpg stills found in {args.stills_dir}")

    custom_labels = [s.strip() for s in args.labels.split(",") if s.strip()] if args.labels else []
    sample = Image.open(files[0])
    tile_h = args.tile_h
    tile_w = round(sample.width * tile_h / sample.height)
    pad = 8
    cols = max(1, min(args.cols, len(files)))
    rows = math.ceil(len(files) / cols)

    W = cols * tile_w + (cols + 1) * pad
    H = rows * tile_h + (rows + 1) * pad
    sheet = Image.new("RGB", (W, H), "#16181d")
    draw = ImageDraw.Draw(sheet)
    font = load_font(15)

    for idx, f in enumerate(files):
        im = Image.open(f).convert("RGB").resize((tile_w, tile_h), Image.LANCZOS)
        r = idx // cols
        c = idx % cols
        x0 = pad + c * (tile_w + pad)
        y0 = pad + r * (tile_h + pad)
        sheet.paste(im, (x0, y0))

        fn = frame_num(f)
        sec = fn / 30.0
        tag = f"#{idx + 1:02d} f={fn} ({sec:.1f}s)"
        if idx < len(custom_labels):
            tag += f" | {custom_labels[idx]}"
        bbox = draw.textbbox((0, 0), tag, font=font)
        tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
        draw.rectangle([x0 + 6, y0 + 6, x0 + 16 + tw, y0 + 14 + th], fill="#0d0f14")
        draw.text((x0 + 11, y0 + 9), tag, fill="#facc15", font=font)

    os.makedirs(os.path.dirname(os.path.abspath(args.out_jpg)), exist_ok=True)
    sheet.save(args.out_jpg, quality=90)
    print(f"[CONTACT SHEET] Saved {args.out_jpg} ({sheet.size[0]}x{sheet.size[1]}, {len(files)} stills)")


if __name__ == "__main__":
    main()
