"""On-screen paper cards. Drawn AFTER grading in screen space, so lights and glows can
never wash them out. Every card is auto-fitted and must sit inside the Shorts safe zone."""
import numpy as np
import cv2
from PIL import Image, ImageDraw
from paper import M, font, K, SS, W, H, hexc, reset_xf, shift

# Shorts UI covers the bottom (title, channel, music) and the right edge (buttons).
SAFE = {'top': 140, 'bottom': 1400, 'left': 60, 'right': 930}
MAX_CARD_W = SAFE['right'] - (1080 - SAFE['right'])  # centred cards stay clear of the button rail
STYLES = {
    'bold': ('sans_bold', 'ink'), 'italic': ('serif_italic', 'ink'), 'accent_bold': ('sans_bold', 'accent'),
    'accent_italic': ('serif_italic', 'accent'), 'hand': ('hand', 'ink'),
}


def _measure(parts):
    probe = ImageDraw.Draw(Image.new('L', (8, 8)))
    return [probe.textlength(t, font=font(STYLES[st][0], size * K * SS)) / (K * SS) for t, st, size in parts]


def draw_card(S, card, look):
    reset_xf()
    parts = [tuple(p) for p in card['parts']]
    for t, st, size in parts:
        if st not in STYLES:
            raise SystemExit(f'[UI_STYLE] "{st}" FIX: one of {list(STYLES)}')
    pad, h = card.get('pad', 46), card.get('h', 150)
    widths = _measure(parts)
    total = sum(widths) + pad * 2
    shrunk = 1.0
    if total > MAX_CARD_W:
        f = shrunk = (MAX_CARD_W - pad * 2) / sum(widths)
        parts = [(t, st, size * f) for t, st, size in parts]
        widths = [w * f for w in widths]
        h = max(96, h * (0.6 + 0.4 * f))
        total = sum(widths) + pad * 2
    y, rot = card['y'], card.get('rot', -2.5)
    x0 = 540 - total / 2
    rect = (x0, y, x0 + total, y + h)
    rotm = cv2.getRotationMatrix2D((540 * K, (y + h / 2) * K), -rot, 1)
    R = lambda a: cv2.warpAffine(a, rotm, (W, H), flags=cv2.INTER_LINEAR)
    cm = R(M().rr(x0, y, x0 + total, y + h, 10).get())
    ui = look['ui']
    S.paper(cm, ui['card'], h=18, thick=3.5)
    S.ink(np.clip(cm - shift(cm, 0, 9), 0, 1), ui['accent'])
    xc = x0 + pad
    for (t, st, size), w in zip(parts, widths):
        fam, role = STYLES[st]
        m = R(M().text(xc, y + h * 0.68, t, fam, size).get())
        tot = float(m.sum())
        if tot > 1e-3:
            S.notes.append({'kind': 'text_overflow', 'label': t.strip(), 'over': 1 - float((m * cm).sum()) / tot})
        S.ink(m * cm, ui[role])
        S.texts.append((m * cm, 'ui', t.strip()))
        xc += w
    S.notes.append({'kind': 'ui_card', 'rect': rect, 'mask': cm, 'text': ''.join(p[0] for p in parts), 'shrunk': shrunk})
