#!/usr/bin/env python3
"""paper_character_sheet.py — rasterise the cast variant sheet (MASTER_PLAN phase 6) from the flat vector projection
that scripts/qa_paper_character.mjs --sheet writes. One PNG per character: the proposed variants side by side, each
labelled with its id and its axis labels (config/paper_characters.json). A preview of shapes, colours and the printed
face, NOT a lit still: the lit 3D variant sheet is a T1 still (lab frame), rendered once stills are available.

  node scripts/qa_paper_character.mjs --sheet out/paper_cast/sheet.json
  python3 scripts/paper_character_sheet.py out/paper_cast/sheet.json out/paper_cast/

Colours come from the polygons themselves (the style pack via the engine); the page / label colours are read from
config/paper_style_nusantara.json, so this file holds no palette of its own.
"""
import json
import os
import sys

from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SS = 2  # supersampling


def style_colours():
    with open(os.path.join(ROOT, "config", "paper_style_nusantara.json"), encoding="utf8") as f:
        st = json.load(f)
    pal = st.get("palette", st)
    paper = pal.get("paper", {})
    ink = pal.get("ink", {})
    page = paper.get("stock") or paper.get("white") or next(iter(paper.values()))
    text = ink.get("title") or ink.get("eye") or next(iter(ink.values()))
    return page, text


def font(px):
    for p in ("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", "/usr/share/fonts/dejavu/DejaVuSans.ttf"):
        if os.path.exists(p):
            return ImageFont.truetype(p, px)
    return ImageFont.load_default()


def wrap(draw, text, f, width):
    words, lines, cur = text.split(), [], ""
    for w in words:
        t = (cur + " " + w).strip()
        if draw.textlength(t, font=f) <= width:
            cur = t
        else:
            lines.append(cur)
            cur = w
    if cur:
        lines.append(cur)
    return lines


def panel_image(panel, w, h, page):
    im = Image.new("RGB", (w * SS, h * SS), page)
    d = ImageDraw.Draw(im)
    for p in panel["polys"]:
        pts = [(x * SS, y * SS) for x, y in p["pts"]]
        if len(pts) < 2:
            continue
        if p.get("fill") and len(pts) >= 3:
            d.polygon(pts, fill=p["fill"])
        if p.get("stroke"):
            d.line(pts + ([pts[0]] if p.get("fill") else []), fill=p["stroke"], width=max(1, int(round(p.get("width", 1) * SS))), joint="curve")
    return im.resize((w, h), Image.LANCZOS)


def main():
    src, out_dir = sys.argv[1], sys.argv[2]
    with open(src, encoding="utf8") as f:
        sheet = json.load(f)
    page, text = style_colours()
    W, H = sheet["w"], sheet["h"]
    pw, ph = W // 2, H // 2   # each panel at half the preview frame
    label_h = int(H * sheet["label_h"])
    os.makedirs(out_dir, exist_ok=True)
    written = []
    for cid, panels in sheet["chars"].items():
        n = len(panels)
        im = Image.new("RGB", (pw * n, ph + label_h), page)
        d = ImageDraw.Draw(im)
        ft, fs = font(int(label_h * 0.2)), font(int(label_h * 0.12))
        for i, p in enumerate(panels):
            im.paste(panel_image(p, W, H, page).resize((pw, ph), Image.LANCZOS), (i * pw, 0))
            x0, y = i * pw + 16, ph + 8
            d.text((x0, y), p["id"], fill=text, font=ft)
            y += int(label_h * 0.26)
            for lab in p["labels"]:
                for ln in wrap(d, "- " + lab, fs, pw - 32):
                    d.text((x0, y), ln, fill=text, font=fs)
                    y += int(label_h * 0.14)
            if i:
                d.line([(i * pw, 0), (i * pw, ph + label_h)], fill=text, width=1)
        path = os.path.join(out_dir, f"sheet_{cid}.png")
        im.save(path)
        written.append(path)
    print("\n".join(written))


if __name__ == "__main__":
    main()
