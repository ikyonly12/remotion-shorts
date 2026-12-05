"""Paper canvas: cut-paper layers, camera transform, tracking for QA, auto-graded post.

Coordinates are authored on a 1080x1920 world canvas. A transform stack maps world
-> screen (camera zoom/pan, container interiors). Every length (shadow height, edge
thickness, blur) follows the current zoom, so a close-up looks like a real close-up.
"""
import os
import json
import numpy as np
import cv2
from PIL import Image, ImageDraw, ImageFont

K = float(os.environ.get('PW_SCALE', '0.5'))
W, H = int(1080 * K), int(1920 * K)
SS = 2
FRAME_W, FRAME_H = 1080, 1920

FONT_CANDIDATES = {
    'sans_bold': ['C:/Windows/Fonts/arialbd.ttf', '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', '/Library/Fonts/Arial Bold.ttf'],
    'serif_italic': ['C:/Windows/Fonts/georgiai.ttf', '/usr/share/fonts/truetype/dejavu/DejaVuSerif-Italic.ttf', '/Library/Fonts/Georgia Italic.ttf'],
    'hand': ['C:/Windows/Fonts/segoesc.ttf', 'C:/Windows/Fonts/Inkfree.ttf', '/usr/share/fonts/truetype/dejavu/DejaVuSerif-Italic.ttf', '/Library/Fonts/Bradley Hand Bold.ttf'],
}
_font_cache = {}


def font(alias, size_px):
    """size_px is in screen pixels (already scaled)."""
    key = (alias, int(size_px))
    if key not in _font_cache:
        for f in FONT_CANDIDATES[alias]:
            if os.path.exists(f):
                _font_cache[key] = ImageFont.truetype(f, max(1, int(size_px)))
                break
        else:
            raise SystemExit(f'[FONT_MISSING] no font for "{alias}". FIX: install one of {FONT_CANDIDATES[alias]}')
    return _font_cache[key]


_probe = ImageDraw.Draw(Image.new('L', (8, 8)))


def text_w(alias, size, txt):
    """Width of `txt` in WORLD units at font size `size` (world). Zoom independent."""
    for f in FONT_CANDIDATES[alias]:
        if os.path.exists(f):
            return _probe.textlength(txt, font=ImageFont.truetype(f, 200)) / 200.0 * size
    raise SystemExit(f'[FONT_MISSING] no font for "{alias}". FIX: install one of {FONT_CANDIDATES[alias]}')


def fit_text(alias, txt, size, max_w, min_size=10):
    """Largest size <= `size` at which `txt` is at most `max_w` wide (world units)."""
    w = text_w(alias, size, txt)
    return size if w <= max_w else max(min_size, size * max_w / w)


def wrap_text(alias, txt, size, max_w):
    """Greedy word wrap. A single word wider than max_w stays on its own line (fit_text shrinks it)."""
    out, cur = [], ''
    for word in txt.split(' '):
        trial = (cur + ' ' + word).strip()
        if cur and text_w(alias, size, trial) > max_w:
            out.append(cur)
            cur = word
        else:
            cur = trial
    out.append(cur)
    return out


def hexc(h):
    h = h.lstrip('#')
    return np.array([int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)], np.float32)


# ------------------------------------------------------------ transform stack
_XF = [(1.0, 0.0, 0.0)]


def push(scale=1.0, tx=0.0, ty=0.0):
    s0, x0, y0 = _XF[-1]
    _XF.append((s0 * scale, s0 * tx + x0, s0 * ty + y0))


def pop():
    _XF.pop()


def reset_xf():
    del _XF[1:]


def zoom():
    return _XF[-1][0]


def to_screen(x, y):
    s, tx, ty = _XF[-1]
    return x * s + tx, y * s + ty


def LZ(v):
    """World length -> screen pixels."""
    return v * zoom() * K


SY, SX = np.mgrid[0:H, 0:W].astype(np.float32)
SX /= K
SY /= K


def world_grid():
    s, tx, ty = _XF[-1]
    return (SX - tx) / s, (SY - ty) / s


# ------------------------------------------------------------ texture
GRAIN_SEED = [7]  # anim.py sets this per frame so a frame is identical on every machine


def _texture():
    r = np.random.default_rng(7)
    t = cv2.GaussianBlur(r.standard_normal((H * 2, W * 2)).astype(np.float32), (0, 0), 0.8) * 0.9
    t += cv2.GaussianBlur(r.standard_normal((H * 2, W * 2)).astype(np.float32), (0, 0), 6 * K) * 6
    for ang in (12, 100):
        k = np.zeros((31, 31), np.float32)
        dx, dy = np.cos(np.radians(ang)), np.sin(np.radians(ang))
        for s in np.linspace(-14, 14, 60):
            k[int(round(15 + s * dy)), int(round(15 + s * dx))] = 1
        t += cv2.filter2D(r.standard_normal((H * 2, W * 2)).astype(np.float32), -1, k / k.sum()) * 1.6
    return (t - t.mean()) / t.std()


TEX = _texture()


# ------------------------------------------------------------ masks
class M:
    """Mask painter in world units (current transform applied)."""

    def __init__(self):
        self.im = Image.new('L', (W * SS, H * SS), 0)
        self.d = ImageDraw.Draw(self.im)

    @staticmethod
    def p(x, y):
        sx, sy = to_screen(x, y)
        return sx * K * SS, sy * K * SS

    @staticmethod
    def l(v):
        return v * zoom() * K * SS

    def poly(self, pts, v=255):
        self.d.polygon([self.p(x, y) for x, y in pts], fill=v); return self

    def ell(self, cx, cy, rx, ry, v=255):
        x, y = self.p(cx, cy)
        self.d.ellipse([x - self.l(rx), y - self.l(ry), x + self.l(rx), y + self.l(ry)], fill=v); return self

    def oval(self, cx, cy, rx, ry, ang_deg=0.0, v=255, n=48):
        a = np.radians(ang_deg)
        t = np.linspace(0, 2 * np.pi, n, endpoint=False)
        xs, ys = rx * np.cos(t), ry * np.sin(t)
        return self.poly([(cx + x * np.cos(a) - y * np.sin(a), cy + x * np.sin(a) + y * np.cos(a)) for x, y in zip(xs, ys)], v)

    def rr(self, x0, y0, x1, y1, r=0, v=255):
        a, b = self.p(x0, y0)
        c, d = self.p(x1, y1)
        self.d.rounded_rectangle([min(a, c), min(b, d), max(a, c), max(b, d)], max(0, self.l(r)), fill=v); return self

    def arch(self, x0, y0, x1, y1, v=255):
        r = (x1 - x0) / 2
        self.ell((x0 + x1) / 2, y0 + r, r, r, v)
        return self.rr(x0, y0 + r, x1, y1, 0, v)

    def cap(self, p0, p1, r, v=255):
        self.d.line([self.p(*p0), self.p(*p1)], fill=v, width=max(1, int(self.l(2 * r))))
        self.ell(p0[0], p0[1], r, r, v); self.ell(p1[0], p1[1], r, r, v); return self

    def line(self, pts, w, v=255):
        self.d.line([self.p(x, y) for x, y in pts], fill=v, width=max(1, int(self.l(w))), joint='curve'); return self

    def arc(self, cx, cy, rx, ry, a0, a1, w, v=255):
        x, y = self.p(cx, cy)
        self.d.arc([x - self.l(rx), y - self.l(ry), x + self.l(rx), y + self.l(ry)], a0, a1, fill=v, width=max(1, int(self.l(w)))); return self

    def ring(self, cx, cy, rx, ry, w, v=255):
        return self.arc(cx, cy, rx, ry, 0, 360, w, v)

    def text(self, x, y, txt, alias, size, anchor='ls', v=255):
        self.d.text(self.p(x, y), txt, font=font(alias, self.l(size)), fill=v, anchor=anchor); return self

    def get(self):
        # Only the drawn region is converted/downsampled (2x2 block average, identical to a full resize).
        out = np.zeros((H, W), np.float32)
        bb = self.im.getbbox()
        if bb is None:
            return out
        x0, y0 = (bb[0] // SS) * SS, (bb[1] // SS) * SS
        x1, y1 = -(-bb[2] // SS) * SS, -(-bb[3] // SS) * SS
        x1, y1 = min(x1, W * SS), min(y1, H * SS)
        crop = np.asarray(self.im.crop((x0, y0, x1, y1)), np.float32) / 255
        small = cv2.resize(crop, ((x1 - x0) // SS, (y1 - y0) // SS), interpolation=cv2.INTER_AREA)
        out[y0 // SS:y1 // SS, x0 // SS:x1 // SS] = small
        return out


def blur(a, s):
    """Blur by a world length s (follows zoom)."""
    sig = LZ(s)
    return cv2.GaussianBlur(a, (0, 0), sig) if sig > 0.05 else a


def shift(a, dx, dy):
    m = np.float32([[1, 0, LZ(dx)], [0, 1, LZ(dy)]])
    return cv2.warpAffine(a, m, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT)


def rotate_about(a, cx, cy, deg):
    x, y = to_screen(cx, cy)
    m = cv2.getRotationMatrix2D((x * K, y * K), -deg, 1)
    return cv2.warpAffine(a, m, (W, H), flags=cv2.INTER_LINEAR)


def scale_about(a, cx, cy, sx, sy=None):
    sy = sx if sy is None else sy
    x, y = to_screen(cx, cy)
    x, y = x * K, y * K
    m = np.float32([[sx, 0, x - sx * x], [0, sy, y - sy * y]])
    return cv2.warpAffine(a, m, (W, H), flags=cv2.INTER_LINEAR)


CREAM = hexc('#f1ead6')
SHADOW = hexc('#4a3a2a')


# ------------------------------------------------------------ scene
class Scene:
    def __init__(self, base='#ece4cc', light=(-0.55, 0.85)):
        self.img = np.ones((H, W, 3), np.float32) * hexc(base)
        self.seed = 1
        self.light = np.array(light, np.float32)
        self.glows = []
        self.readable = np.zeros((H, W), np.float32)   # areas glow must not wash out
        self.tracked = {}       # name -> {'mask', 'cover', 'kind', 'meta'}
        self.captures = []      # stack of capture buffers (coverage of a group of layers)
        self.texts = []         # (mask, kind, label) for legibility QA
        self.notes = []         # QA facts registered by components
        self.blur_sig = {}      # tracked name -> cumulative blur sigma (screen px) it received from depth of field

    # ---- QA hooks
    def track(self, name, mask, kind, **meta):
        self.tracked[name] = {'mask': mask.copy(), 'cover': np.zeros((H, W), np.float32), 'kind': kind, 'meta': meta}
        if kind == 'face':   # lights never wash a face out: the face is what the viewer reads first
            np.maximum(self.readable, np.clip(mask, 0, 1) * 0.9, out=self.readable)

    def begin_capture(self):
        self.captures.append(np.zeros((H, W), np.float32))

    def end_capture(self):
        return self.captures.pop()

    def _coverage(self, a):
        for t in self.tracked.values():
            np.maximum(t['cover'], a, out=t['cover'])
        for c in self.captures:
            np.maximum(c, a, out=c)

    # ---- layers
    def paper(self, mask, color, h=2.0, grain=0.035, thick=2.2, shadow=0.55, flat=False, alpha=1.0, shadow_clip=None):
        color = hexc(color) if isinstance(color, str) else np.asarray(color, np.float32)
        self.seed += 1
        a_full = np.clip(mask, 0, 1) * alpha
        ys, xs = np.nonzero(a_full > 0.002)
        if len(ys) == 0:
            return
        self._coverage(a_full)
        hk, tk = LZ(h * getattr(self, 'hmul', 1.0)), LZ(thick)
        pad = int(abs(hk) * 2.6 + 3 * (1.2 + hk * 0.9) + tk * 2 + 12)
        y0, y1 = max(ys.min() - pad, 0), min(ys.max() + pad + 1, H)
        x0, x1 = max(xs.min() - pad, 0), min(xs.max() + pad + 1, W)
        a = a_full[y0:y1, x0:x1]
        hh, ww = a.shape
        img = self.img[y0:y1, x0:x1]

        def sh_(arr, dx, dy):
            m = np.float32([[1, 0, dx], [0, 1, dy]])
            return cv2.warpAffine(arr, m, (ww, hh), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT)

        if hk > 0.05 and shadow > 0:
            sh = cv2.GaussianBlur(sh_(a, self.light[0] * hk * 2.4, self.light[1] * hk * 2.4), (0, 0), 1.0 + hk * 0.8)
            if shadow_clip is not None:   # e.g. the face: hair and hats never cast a shadow onto it
                sh = sh * (1 - np.clip(shadow_clip[y0:y1, x0:x1], 0, 1))
            k = (sh * shadow)[..., None]
            img = img * (1 - k) + img * SHADOW * 1.25 * k
        if tk > 0.05:
            side = np.clip(sh_(a, -tk * 0.35, tk) - a, 0, 1)[..., None]
            img = img * (1 - side) + ((color * 0.6 + CREAM * 0.4) * 0.82) * side
        r = np.random.default_rng(self.seed)
        oy, ox = r.integers(0, H), r.integers(0, W)
        t = TEX[oy + y0:oy + y1, ox + x0:ox + x1]
        col = np.ones((hh, ww, 3), np.float32) * color
        col *= (1 + grain * t)[..., None]
        if not flat:
            inner = np.clip(1 - cv2.GaussianBlur(a, (0, 0), max(0.5, LZ(6))) / np.maximum(a, 1e-3), 0, 1)
            col *= (1 - 0.22 * inner)[..., None]
            rim = np.clip(a - sh_(a, -max(0.6, LZ(1.6)), max(0.6, LZ(1.6))), 0, 1)
            col = col + (np.array([1.0, 0.93, 0.78], np.float32) - col) * (0.5 * rim)[..., None]
        aa = a[..., None]
        self.img[y0:y1, x0:x1] = img * (1 - aa) + col * aa

    def ink(self, mask, color, alpha=1.0):
        self.paper(mask, color, h=0, thick=0, flat=True, alpha=alpha, grain=0.02)

    def text_ink(self, mask, color, label, kind='world', alpha=1.0, within=None):
        """In-world text: registered for legibility QA and protected from glow wash.
        `within` = the mask of the surface the text is written on (paper, card, sign). Text that
        would cross its edge is measured (QA TEXT_OVERFLOW) and clipped, so it can never be drawn
        outside its paper; props fit the text first so the clip normally removes nothing."""
        if within is not None:
            tot = float(mask.sum())
            if tot > 1e-3:
                self.notes.append({'kind': 'text_overflow', 'label': label, 'over': 1 - float((mask * np.clip(within, 0, 1)).sum()) / tot})
            mask = mask * np.clip(within, 0, 1)
        self.ink(mask, color, alpha)
        self.texts.append((mask.copy(), kind, label))
        if kind == 'world':
            self.track(f'text:{len(self.texts)}:{label}', mask, 'text')

    def glass(self, mask, tint='#cfe3dc', amount=0.32, spec=True):
        m = np.clip(mask, 0, 1)
        self._coverage(m * 0.5)
        refr = cv2.GaussianBlur(self.img, (0, 0), max(0.5, LZ(3)))
        mm = m[..., None]
        self.img = self.img * (1 - mm) + (refr * 0.78 + hexc(tint) * amount) * mm
        if spec:
            self.img += (np.clip(m - shift(m, 6, 0), 0, 1) * 0.55)[..., None]

    def darken(self, mask, amt, color=None):
        c = SHADOW * 1.4 if color is None else hexc(color)
        k = (np.clip(mask, 0, 1) * amt)[..., None]
        self.img = self.img * (1 - k) + self.img * c * k

    def ground_shadow(self, mask, foot_y, amt=0.42, shear=-0.9, squash=0.32, s=7):
        _, fy = to_screen(0, foot_y)
        fy *= K
        m = np.float32([[1, -shear, shear * fy], [0, squash, fy * (1 - squash)]])
        sh = blur(cv2.warpAffine(mask, m, (W, H), flags=cv2.INTER_LINEAR), s)
        fade = np.clip(1 - (fy / K - SY[:, :1]) / (900 * zoom()), 0.35, 1)
        self.darken(sh * fade, amt)

    def contact(self, cx, y, rx, ry=14, amt=0.5):
        self.darken(blur(M().ell(cx, y, rx, ry).get(), 9), amt)

    def dof(self, sigma_world):
        """Blur everything drawn so far (the layers BEHIND the focus plane)."""
        s = LZ(sigma_world) * 2
        if s > 0.1:
            self.img = cv2.GaussianBlur(self.img, (0, 0), s)
            for n in self.tracked:
                self.blur_sig[n] = float(np.hypot(self.blur_sig.get(n, 0.0), s))

    def blur_since(self, before, sigma_world, names_before):
        """Blur what was drawn since `before` (a layer IN FRONT of the focus plane): its pixels and its shadow."""
        s = LZ(sigma_world) * 2
        if s <= 0.1:
            return
        d = np.abs(self.img - before).max(-1)
        m = np.clip(cv2.GaussianBlur(np.clip(d * 40, 0, 1), (0, 0), s * 0.7) * 1.4, 0, 1)[..., None]
        self.img = self.img * (1 - m) + cv2.GaussianBlur(self.img, (0, 0), s) * m
        for n in self.tracked:
            if n not in names_before:
                self.blur_sig[n] = float(np.hypot(self.blur_sig.get(n, 0.0), s))

    def glow(self, x, y, rx, ry, strength=0.6, color='#ffc56a'):
        sx, sy = to_screen(x, y)
        self.glows.append((sx, sy, rx * zoom(), ry * zoom(), strength, color))

    def mark_readable(self, mask):
        np.maximum(self.readable, mask, out=self.readable)


# ------------------------------------------------------------ look + grade
LOOK_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'library', 'looks')


def load_look(look_id):
    path = os.path.join(LOOK_DIR, f'{look_id}.json')
    if not os.path.exists(path):
        raise SystemExit(f'[LOOK_MISSING] {look_id}. FIX: use a look from library/looks/: {sorted(f[:-5] for f in os.listdir(LOOK_DIR))}')
    with open(path, encoding='utf8') as f:
        return json.load(f)


def _tonemap(lin, exposure, pv):
    a, b, c, d, e = 2.51, 0.03, 2.43, 0.59, 0.14
    x = lin * exposure
    img = np.clip((x * (a * x + b)) / (x * (c * x + d) + e), 0, 1) ** (1 / 2.2)
    img = np.clip((img - 0.5) * pv['contrast'] + 0.5, 0, 1)
    img = pv['black'] + img * (pv['white'] - pv['black'])
    g = img @ np.array([.299, .587, .114], np.float32)
    img = g[..., None] + (img - g[..., None]) * pv['sat']
    img *= np.array(pv['tint'], np.float32)
    vig = 1 - pv['vignette'] * np.clip(np.hypot((SX - 540) / (1080 * 0.75), (SY - 960) / (1920 * 0.72)), 0, 1) ** 2
    return np.clip(img * vig[..., None], 0, 1)


def luma(img):
    return (img @ np.array([.299, .587, .114], np.float32)) * 255


CLIP_MAX = 0.010      # share of the frame that may be burnt out (all channels ~white) before the glows are pulled back
FACE_MAX = 212        # mean luma (0..255) a face may reach before the glows are pulled back


def exposure_report(S, img):
    """Burnt-out share of the frame and the brightest face. Used by grade() (auto-fix) and qa.py (gate)."""
    L = luma(img)
    burnt = (img.min(-1) >= 0.97) & (L >= 244)
    faces = {}
    for n, t in S.tracked.items():
        if t['kind'] == 'face':
            m = t['mask'] > 0.5
            if m.sum() > 20:
                faces[n] = {'mean': float(L[m].mean()), 'burnt': float(burnt[m].mean())}
    return {'clip': float(burnt.mean()), 'faces': faces,
            'face_max': max([f['mean'] for f in faces.values()], default=0.0)}


GLOW_CAP = 2.4       # most a pile of glows may add to the light on any pixel (gain, not exposure)
HAZE_LEVEL = 0.9     # gain above which a pixel counts as "inside a light wash"
HAZE_MAX = 0.40       # share of the frame that may sit inside a wash before the glows are pulled back


def _lit(S, pv, key, gs):
    """Returns (linear light, haze share). Glows are summed and SOFT-CAPPED (GLOW_CAP): two lamps on one spot can
    no longer multiply into a burnt blob, and a big glow reaches a tint, not a flood."""
    lin = np.clip(S.img, 0, 4) ** 2.2
    kt = np.clip(1 - np.hypot((SX - key[0]) / 1500, (SY - key[1]) / 2100), 0, 1)
    kl = 0.27 + 1.0 * kt
    # warm where the key light lands, cool in the fall-off: the light has a SIDE, the picture has atmosphere
    warm, cool = np.array(pv['key_tint'], np.float32), np.array(pv.get('fill_tint', [0.86, 0.94, 1.1]), np.float32)
    lin *= kl[..., None] * (cool + (warm - cool) * np.clip(kt * 1.3, 0, 1)[..., None])
    lin += np.array(pv['ambient'], np.float32)
    protect = 1 - 0.85 * cv2.GaussianBlur(S.readable, (0, 0), 4 * K)
    gain = np.zeros_like(lin)
    rays = float(pv.get('rays', 0.0)) * float(getattr(S, 'rays_mul', 1.0))
    if rays > 0:   # soft light shafts fanning out from the key; never over faces, letters or calendars
        th = np.arctan2(SY - key[1], SX - key[0])
        dist = np.hypot(SX - key[0], SY - key[1])
        band = np.clip(np.sin(th * 5.0 + 0.6) * 0.6 + np.sin(th * 11.0 + 2.1) * 0.4, 0, 1) ** 1.2
        shaft = band * np.exp(-dist / 2200.0) * np.clip(dist / 120.0, 0, 1) * protect
        gain += (rays * shaft)[..., None] * np.array([1.0, 0.82, 0.5], np.float32)
    flat = np.zeros_like(lin)
    shrink = 0.75 + 0.25 * min(gs, 1.0)
    for (x, y, rx, ry, st, c) in S.glows:
        g = np.exp(-(((SX - x) / (rx * shrink)) ** 2 + ((SY - y) / (ry * shrink)) ** 2)) * protect
        col = hexc(c) ** 2.2
        gain += (st * gs * 1.6) * g[..., None] * col
        flat += g[..., None] * col * (st * gs * 0.25)
    gain = GLOW_CAP * (1 - np.exp(-gain / GLOW_CAP))
    flat = GLOW_CAP * 0.5 * (1 - np.exp(-flat / (GLOW_CAP * 0.5)))
    lin = lin * (1 + gain) + flat
    haze = float((gain.max(-1) > HAZE_LEVEL).mean())
    lum = lin @ np.array([.2126, .7152, .0722], np.float32)
    bright = lin * (np.clip((lum - 0.75) / 0.4, 0, 1) * protect)[..., None]
    # bloom spreads from bright neighbours onto readable surfaces too: protect it there as well
    bloom = (cv2.GaussianBlur(bright, (0, 0), 14 * K) * 0.45 + cv2.GaussianBlur(bright, (0, 0), 52 * K) * 0.6) * np.array([1, .82, .55], np.float32) * gs
    return lin + bloom * protect[..., None], haze


def _expose(lin, look, pv):
    lo, hi = look['grade_targets']['luma_p50']
    target = (lo + hi) / 2
    exposure = pv.get('exposure', 1.05)
    for _ in range(5):
        img = _tonemap(lin, exposure, pv)
        p50 = float(np.percentile(luma(img), 50))
        if lo + 4 <= p50 <= hi - 4:
            break
        exposure *= float(np.clip((target / max(p50, 1)) ** 1.8, 0.6, 1.8))
        exposure = float(np.clip(exposure, 0.35, 4.0))
    # auto black point: lifted blacks read as fog over the whole frame
    b_lo, b_hi = look['grade_targets'].get('luma_p1', (0, 255))
    p1 = float(np.percentile(luma(img), 1))
    if p1 > b_hi - 2:
        want = (b_lo + b_hi) / 2 / 255
        cur = p1 / 255
        p50n = float(np.percentile(luma(img), 50)) / 255
        k = (p50n - want) / max(p50n - cur, 1e-3)
        Ln = luma(img) / 255
        img = np.clip(img + (np.clip((Ln - cur) * k + want, 0, 1) - Ln)[..., None], 0, 1)
    return img, exposure


def grade(S, look, key=(980, 300)):
    """Linear lighting + glows + bloom, then tonemap with AUTO EXPOSURE to the look's luma_p50 window.
    Messy / burnt light is corrected here, not in the episode: faces are protected from glow and bloom,
    and when the frame still burns out (more than CLIP_MAX white) or a face goes brighter than FACE_MAX the
    glows and bloom are pulled back step by step. qa.py then gates whatever survives (LOOK_OVEREXPOSED)."""
    pv = look['previz']
    gs = 1.0
    for _ in range(6):
        lin, haze = _lit(S, pv, key, gs)
        img, exposure = _expose(lin, look, pv)
        rep = exposure_report(S, img)
        if (rep['clip'] <= CLIP_MAX and rep['face_max'] <= FACE_MAX and haze <= HAZE_MAX) or not S.glows or gs <= 0.3:
            break
        gs *= 0.85
    S.exposure_used = exposure
    S.glow_scale = gs
    S.haze = haze
    return img


def finish(S, img, out=None):
    """Add grain and write the PNG. Overlays (UI cards) are drawn before this call."""
    img = img + np.random.default_rng(GRAIN_SEED[0]).normal(0, 0.012, (H, W, 1)).astype(np.float32)
    img = np.clip(img, 0, 1)
    if out:
        cv2.imwrite(out, cv2.cvtColor((img * 255 + 0.5).astype(np.uint8), cv2.COLOR_RGB2BGR))
    return img
