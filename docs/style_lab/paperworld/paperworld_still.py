"""Paper-world style clone: 2.5D layered-paper compositor (no WebGL).

Each element is a cut-paper layer with: fibre texture, inner edge darkening,
lit rim, visible cut-edge thickness, and a height-dependent soft cast shadow.
Post: shallow DoF on the set, bloom, warm filmic grade, vignette, grain.
"""
import sys
import numpy as np
import cv2
from PIL import Image, ImageDraw, ImageFont

W, H = 1080, 1920
SS = 2  # mask supersampling
rng = np.random.default_rng(7)
OUT = sys.argv[1]


def hexc(h):
    h = h.lstrip('#')
    return np.array([int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)], np.float32)


# ---------- paper fibre texture ----------
def make_texture():
    t = np.zeros((H * 2, W * 2), np.float32)
    n = rng.standard_normal((H * 2, W * 2)).astype(np.float32)
    t += cv2.GaussianBlur(n, (0, 0), 0.8) * 0.9
    t += cv2.GaussianBlur(rng.standard_normal((H * 2, W * 2)).astype(np.float32), (0, 0), 6) * 6
    for ang in (12, 100):
        k = np.zeros((31, 31), np.float32)
        c = 15
        dx, dy = np.cos(np.radians(ang)), np.sin(np.radians(ang))
        for s in np.linspace(-14, 14, 60):
            k[int(round(c + s * dy)), int(round(c + s * dx))] = 1
        k /= k.sum()
        f = cv2.filter2D(rng.standard_normal((H * 2, W * 2)).astype(np.float32), -1, k)
        t += f * 1.6
    t = (t - t.mean()) / t.std()
    return t


TEX = make_texture()


def tex(seed):
    r = np.random.default_rng(seed)
    oy, ox = r.integers(0, H), r.integers(0, W)
    return TEX[oy:oy + H, ox:ox + W]


# ---------- mask drawing ----------
class M:
    def __init__(self):
        self.im = Image.new('L', (W * SS, H * SS), 0)
        self.d = ImageDraw.Draw(self.im)

    def s(self, pts):
        return [(x * SS, y * SS) for x, y in pts]

    def poly(self, pts, v=255):
        self.d.polygon(self.s(pts), fill=v); return self

    def ell(self, cx, cy, rx, ry, v=255):
        self.d.ellipse([(cx - rx) * SS, (cy - ry) * SS, (cx + rx) * SS, (cy + ry) * SS], fill=v); return self

    def rr(self, x0, y0, x1, y1, r, v=255):
        self.d.rounded_rectangle([x0 * SS, y0 * SS, x1 * SS, y1 * SS], r * SS, fill=v); return self

    def arch(self, x0, y0, x1, y1, v=255):
        r = (x1 - x0) / 2
        self.ell((x0 + x1) / 2, y0 + r, r, r, v)
        self.d.rectangle([x0 * SS, (y0 + r) * SS, x1 * SS, y1 * SS], fill=v); return self

    def cap(self, p0, p1, r, v=255):
        self.d.line(self.s([p0, p1]), fill=v, width=int(2 * r * SS))
        self.ell(p0[0], p0[1], r, r, v); self.ell(p1[0], p1[1], r, r, v); return self

    def line(self, pts, w, v=255):
        self.d.line(self.s(pts), fill=v, width=int(w * SS), joint='curve'); return self

    def get(self):
        a = np.asarray(self.im, np.float32) / 255
        return cv2.resize(a, (W, H), interpolation=cv2.INTER_AREA)


def shift(a, dx, dy):
    m = np.float32([[1, 0, dx], [0, 1, dy]])
    return cv2.warpAffine(a, m, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT)


def blur(a, s):
    return cv2.GaussianBlur(a, (0, 0), s) if s > 0 else a


CREAM = hexc('#f1ead6')
SHADOW = hexc('#4a3a2a')
LIGHT = np.array([-0.55, 0.85])  # shadow direction (light from upper right)


class Scene:
    def __init__(self):
        self.img = np.zeros((H, W, 3), np.float32)
        self.seed = 1

    def paper(self, mask, color, h=2.0, grain=0.035, thick=2.2, shadow=0.55, gloss=None, flat=False):
        """Composite one cut-paper layer (work is done on the mask's bbox only)."""
        color = hexc(color) if isinstance(color, str) else color
        self.seed += 1
        a_full = np.clip(mask, 0, 1)
        ys, xs = np.nonzero(a_full > 0.002)
        if len(ys) == 0:
            return
        pad = int(abs(h) * 2.6 + 3 * (1.2 + h * 0.9) + thick * 2 + 12)
        y0, y1 = max(ys.min() - pad, 0), min(ys.max() + pad + 1, H)
        x0, x1 = max(xs.min() - pad, 0), min(xs.max() + pad + 1, W)
        a = a_full[y0:y1, x0:x1]
        hh, ww = a.shape
        img = self.img[y0:y1, x0:x1]

        def sh_(arr, dx, dy):
            m = np.float32([[1, 0, dx], [0, 1, dy]])
            return cv2.warpAffine(arr, m, (ww, hh), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT)

        if h > 0 and shadow > 0:
            sh = blur(sh_(a, LIGHT[0] * h * 2.4, LIGHT[1] * h * 2.4), 1.0 + h * 0.8)
            k = (sh * shadow)[..., None]
            img = img * (1 - k) + img * SHADOW * 1.25 * k
        if thick > 0:
            side = np.clip(sh_(a, -thick * 0.35, thick) - a, 0, 1)[..., None]
            sc = color * 0.6 + CREAM * 0.4
            img = img * (1 - side) + (sc * 0.82) * side
        t = tex(self.seed)[y0:y1, x0:x1]
        col = np.ones((hh, ww, 3), np.float32) * color
        col *= (1 + grain * t)[..., None]
        if not flat:
            inner = np.clip(1 - blur(a, 6) / np.maximum(a, 1e-3), 0, 1)
            col *= (1 - 0.22 * inner)[..., None]
            rim = np.clip(a - sh_(a, -1.6, 1.6), 0, 1)
            col = col + (1 - col) * (0.25 * rim)[..., None]
        if gloss is not None:
            g = gloss[y0:y1, x0:x1]
            col = col * (1 - g[..., None]) + np.array([1, .97, .9], np.float32) * g[..., None]
        aa = a[..., None]
        self.img[y0:y1, x0:x1] = img * (1 - aa) + col * aa

    def ground_shadow(self, mask, foot_y, amt=0.42, shear=-0.9, squash=0.32, s=7):
        """Project an upright cut-out onto the floor (long low-sun shadow)."""
        m = np.float32([[1, -shear, shear * foot_y], [0, squash, foot_y * (1 - squash)]])
        sh = cv2.warpAffine(mask, m, (W, H), flags=cv2.INTER_LINEAR)
        sh = blur(sh, s)
        fade = np.clip(1 - (foot_y - np.arange(H)) / 900, 0.35, 1)[:, None]
        k = (sh * amt * fade)[..., None]
        self.img = self.img * (1 - k) + self.img * SHADOW * 1.5 * k


S = Scene()
VPX, VPY = 560, 1180   # vanishing point
FLOOR_Y = 1360

# ---------- wall ----------
S.paper(np.ones((H, W), np.float32), '#ece4cc', h=0, thick=0, grain=0.03, flat=True)
for i, x in enumerate(range(-20, W + 60, 118)):
    m = M().rr(x, -40, x + 46, 1030, 6).get()
    S.paper(m, '#a8cdb6', h=1.2, thick=1.2, shadow=0.28)
S.paper(M().rr(-20, 990, W + 20, 1060, 0).get(), '#d9cdb0', h=2, thick=2.5)
S.paper(M().rr(-20, 1050, W + 20, FLOOR_Y + 20, 0).get(), '#7fae98', h=1.5, thick=2)
S.paper(M().rr(-20, 1050, W + 20, 1068, 0).get(), '#5e8f7c', h=1, thick=1)

# framed paper picture on the wall
S.paper(M().rr(70, 330, 330, 640, 10).get(), '#3e6d62', h=4)
S.paper(M().rr(92, 352, 308, 618, 6).get(), '#efe5c9', h=1.5)
S.paper(M().poly([(110, 600), (190, 450), (260, 600)]).get(), '#d8a54a', h=1.5)
S.paper(M().ell(250, 430, 30, 30).get(), '#c8613a', h=1.5)

# ---------- wooden plank floor (perspective) ----------
fl = M().poly([(-40, FLOOR_Y), (W + 40, FLOOR_Y), (W + 40, H + 40), (-40, H + 40)]).get()
S.paper(fl, '#c28b5f', h=0, thick=0, grain=0.05)
for i in range(-12, 13):
    xb = VPX + i * 170
    t0 = (FLOOR_Y - VPY) / (H + 40 - VPY)
    xt = VPX + (xb - VPX) * t0
    seam = M().line([(xt, FLOOR_Y), (xb, H + 40)], 3.2).get()
    S.paper(seam * 0.55, '#7a4f30', h=0, thick=0, flat=True)
    if i % 2 == 0:
        xb2 = VPX + (i + 1) * 170
        xt2 = VPX + (xb2 - VPX) * t0
        S.paper(M().poly([(xt, FLOOR_Y), (xt2, FLOOR_Y), (xb2, H + 40), (xb, H + 40)]).get() * 0.35,
                '#b07548', h=0, thick=0, flat=True)
# contact shadow wall/floor
ao = np.zeros((H, W), np.float32); ao[FLOOR_Y:FLOOR_Y + 40] = np.linspace(0.5, 0, 40)[:, None]
S.img *= (1 - 0.45 * ao)[..., None]

# ---------- stage-set hills ----------
def hill(pts, c, h):
    S.paper(M().poly(pts).get(), c, h=h)

xs = np.linspace(-40, W + 40, 60)
hill([(x, 1180 - 120 * np.sin(x / 210 + 0.6) ** 2) for x in xs] + [(W + 40, FLOOR_Y + 10), (-40, FLOOR_Y + 10)], '#6f9c8a', 5)
hill([(x, 1250 - 110 * np.sin(x / 170 + 2.1) ** 2) for x in xs] + [(W + 40, FLOOR_Y + 10), (-40, FLOOR_Y + 10)], '#3e6d62', 6)
# little paper house on hill
S.paper(M().rr(820, 1110, 890, 1175, 3).get(), '#d9a640', h=4)
S.paper(M().poly([(810, 1115), (855, 1070), (900, 1115)]).get(), '#b8532c', h=4)
S.paper(M().rr(842, 1130, 862, 1150, 2).get(), '#fff1b8', h=1, flat=True)

# ---------- glowing arched doorway ----------
S.paper(M().arch(640, 760, 980, 1400).get(), '#2d4987', h=10, thick=4)
S.paper(M().arch(668, 788, 952, 1400).get(), '#e7dcc0', h=3, thick=2.5)
door = M().arch(694, 814, 926, 1400).get()
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
glow_col = np.clip(1 - np.hypot((xx - 810) / 260, (yy - 1130) / 420), 0, 1)
dc = np.stack([np.ones_like(glow_col), 0.80 + 0.17 * glow_col, 0.42 + 0.5 * glow_col], -1)
S.img = S.img * (1 - door[..., None]) + dc * 1.05 * door[..., None]
# light spill on floor
spill = M().poly([(694, 1400), (926, 1400), (1120, 1920), (430, 1920)]).get()
spill = blur(spill, 30) * 0.30
S.img = S.img + (np.array([1, .78, .42], np.float32) - S.img * 0.5) * spill[..., None] * 0.9

# ---------- warung stall (left) ----------
S.paper(M().rr(70, 960, 92, 1440, 4).get(), '#8c6b51', h=10)
S.paper(M().rr(400, 960, 422, 1440, 4).get(), '#8c6b51', h=10)
for k in range(6):
    x0 = 40 + k * 70
    S.paper(M().poly([(x0, 900), (x0 + 70, 900), (x0 + 70, 975), (x0, 975)]).get(),
            '#bc5e2c' if k % 2 == 0 else '#efe3c6', h=12, thick=2.5)
for k in range(6):
    S.paper(M().ell(75 + k * 70, 975, 35, 26).get(), '#bc5e2c' if k % 2 == 0 else '#efe3c6', h=12, thick=2.5)
S.paper(M().rr(60, 1180, 440, 1460, 8).get(), '#2d4987', h=13, thick=3.5)
S.paper(M().rr(78, 1198, 422, 1250, 5).get(), '#efe3c6', h=2)
fnt = ImageFont.truetype('C:/Windows/Fonts/arialbd.ttf', 40)
tm = Image.new('L', (W, H), 0); ImageDraw.Draw(tm).text((250, 1224), 'W A R U N G', font=fnt, fill=255, anchor='mm')
S.paper(np.asarray(tm, np.float32) / 255, '#b8352a', h=0, thick=0, flat=True)
for x0, c in ((90, '#d9a640'), (210, '#7fae98'), (330, '#d9a640')):
    S.paper(M().rr(x0, 1290, x0 + 80, 1420, 8).get(), c, h=2)
# krupuk jars on the counter
for cx in (130, 240):
    S.paper(M().rr(cx - 46, 1060, cx + 46, 1182, 14).get(), '#c9dcd6', h=7, thick=2)
    S.paper(M().rr(cx - 52, 1046, cx + 52, 1068, 6).get(), '#b8352a', h=3)
    for j in range(5):
        S.paper(M().ell(cx - 26 + (j % 3) * 26, 1100 + (j // 3) * 38, 20, 14).get(), '#f2d48a', h=1, thick=1)
# tray of gorengan
S.paper(M().ell(355, 1172, 72, 16).get(), '#d9cdb0', h=5)
for j, (gx, gy) in enumerate(((320, 1150), (360, 1142), (395, 1152), (342, 1128), (380, 1124))):
    S.paper(M().ell(gx, gy, 26, 16).get(), '#b8742e' if j % 2 else '#c98a3a', h=2, thick=1.5)

# ---------- hanging paper lanterns ----------
for lx, ly, c in ((130, 200, '#b8352a'), (960, 480, '#d9a640'), (600, 650, '#bc5e2c')):
    S.paper(M().line([(lx, -10), (lx, ly - 62)], 2.2).get(), '#5a4a36', h=14, thick=0, shadow=0.2)
    S.paper(M().rr(lx - 20, ly - 72, lx + 20, ly - 56, 4).get(), '#3a2a1a', h=14)
    S.paper(M().ell(lx, ly, 52, 62).get(), c, h=16, thick=3)
    for dx in (-26, 0, 26):
        S.paper(M().line([(lx + dx, ly - 56), (lx + dx * 1.2, ly + 56)], 2.2).get() * 0.6, '#7a2a18', h=0, thick=0, flat=True)
    S.paper(M().rr(lx - 20, ly + 56, lx + 20, ly + 70, 4).get(), '#3a2a1a', h=16)

# ---------- DoF: soften the set before the hero is placed ----------
S.img = cv2.GaussianBlur(S.img, (0, 0), 1.7)

# ---------- hero: paper-doll kid with peci holding a bakwan ----------
CX, FOOT = 470, 1760
parts = []

def part(mask, c, h, **kw):
    parts.append(mask)
    S.paper(mask, c, h=h, **kw)

sil = np.zeros((H, W), np.float32)
def acc(m):
    global sil
    sil = np.maximum(sil, m); return m

legs = acc(M().rr(CX - 62, 1560, CX - 18, FOOT - 22, 12).rr(CX + 18, 1560, CX + 62, FOOT - 22, 12).get())
shoes = acc(M().ell(CX - 46, FOOT - 18, 40, 20).ell(CX + 46, FOOT - 18, 40, 20).get())
body = acc(M().poly([(CX - 118, 1236), (CX + 118, 1236), (CX + 140, 1560), (CX - 140, 1560)]).get())
armL = acc(M().cap((CX - 132, 1282), (CX - 156, 1488), 30).get())
armR = acc(M().cap((CX + 124, 1282), (CX + 226, 1118), 30).get())
neck = acc(M().rr(CX - 34, 1170, CX + 34, 1262, 10).get())
head = acc(M().ell(CX, 1050, 168, 160).get())
S.ground_shadow(sil, FOOT, amt=0.5)
contact = blur(M().ell(CX, FOOT - 4, 120, 16).get(), 9) * 0.55
S.img *= 1 - contact[..., None] * (1 - SHADOW * 1.2)

S.paper(legs, '#2d4987', h=3)
S.paper(shoes, '#5a3a22', h=3)
S.paper(M().poly([(CX - 132, 1470), (CX + 132, 1470), (CX + 142, 1590), (CX - 142, 1590)]).get(), '#8c6b51', h=3)
S.paper(neck, '#e2b48a', h=2)
S.paper(armL, '#3e8e7e', h=3.5)
S.paper(M().ell(CX - 158, 1520, 28, 28).get(), '#f0c49a', h=2.5)
S.paper(body, '#3e8e7e', h=4)
S.paper(M().poly([(CX - 70, 1250), (CX, 1330), (CX + 70, 1250)]).get(), '#efe3c6', h=2)
for by in (1360, 1410, 1460):
    S.paper(M().ell(CX, by, 11, 11).get(), '#d9a640', h=1.5, thick=1.5)
S.paper(M().rr(CX - 100, 1385, CX - 40, 1440, 6).get(), '#357a6c', h=1.5)
S.paper(armR, '#3e8e7e', h=4)
# the bakwan: jagged fritter, held above the hand
bk_c = (CX + 252, 1040)
ang = np.linspace(0, 2 * np.pi, 34, endpoint=False)
rad = 64 + np.random.default_rng(3).uniform(-13, 9, ang.size)
pts = [(bk_c[0] + r * np.cos(t), bk_c[1] + 0.72 * r * np.sin(t)) for r, t in zip(rad, ang)]
S.paper(M().poly(pts).get(), '#b06a26', h=5, thick=3.5)
S.paper(M().poly([(bk_c[0] + 0.78 * (x - bk_c[0]), bk_c[1] + 0.78 * (y - bk_c[1])) for x, y in pts]).get(), '#c98636', h=1.5, thick=1)
r3 = np.random.default_rng(11)
for _ in range(9):
    gx, gy = bk_c[0] + r3.uniform(-40, 40), bk_c[1] + r3.uniform(-24, 24)
    S.paper(M().ell(gx, gy, r3.uniform(5, 10), r3.uniform(3, 6)).get(), '#7a3f14', h=0.8, thick=0.8)
for gx, gy in ((bk_c[0] - 18, bk_c[1] - 6), (bk_c[0] + 22, bk_c[1] + 10)):
    S.paper(M().line([(gx, gy), (gx + 16, gy - 9)], 5).get(), '#5f9a4a', h=0.8, thick=0.8)
S.paper(M().ell(CX + 230, 1112, 30, 30).get(), '#f0c49a', h=3)

S.paper(head, '#f0c9a0', h=5, thick=3)
# hair: bob cap + straight fringe
hair = M().ell(CX, 1010, 176, 150).get() * (1 - M().rr(CX - 150, 1000, CX + 150, 1300, 70).get())
hair = np.maximum(hair, M().rr(CX - 176, 1000, CX - 128, 1150, 22).rr(CX + 128, 1000, CX + 176, 1150, 22).get())
S.paper(hair, '#401b04', h=3, thick=2.5)
# peci
S.paper(M().poly([(CX - 120, 888), (CX + 120, 888), (CX + 102, 790), (CX - 102, 790)]).get(), '#1d1a1c', h=4, thick=3)
S.paper(M().rr(CX - 122, 874, CX + 122, 892, 4).get(), '#2f2a2c', h=1)
# face
for ex in (-62, 62):
    S.paper(M().ell(CX + ex, 1082, 20, 24).get(), '#1a120c', h=1, thick=0.8)
    S.paper(M().ell(CX + ex + 7, 1074, 6.5, 6.5).get(), '#fbf6ea', h=0, thick=0, flat=True)
    S.paper(M().ell(CX + ex * 1.55, 1138, 30, 16).get() * 0.75, '#e2876a', h=0, thick=0, flat=True)
S.paper(M().ell(CX, 1150, 13, 16).get(), '#7a2a1e', h=0.8, thick=0.8)
S.paper(M().line([(CX - 88, 1040), (CX - 62, 1030), (CX - 38, 1038)], 7)
        .line([(CX + 38, 1038), (CX + 62, 1030), (CX + 88, 1040)], 7).get(), '#401b04', h=0.6, thick=0)

# ---------- paper title card ----------
card = np.zeros((H, W), np.float32)
cw, ch = 640, 150
ci = Image.new('L', (cw * SS, ch * SS), 0); ImageDraw.Draw(ci).rounded_rectangle([0, 0, cw * SS - 1, ch * SS - 1], 10 * SS, fill=255)
ti = Image.new('L', (cw * SS, ch * SS), 0); td = ImageDraw.Draw(ti)
f1 = ImageFont.truetype('C:/Windows/Fonts/arialbd.ttf', 42 * SS)
f2 = ImageFont.truetype('C:/Windows/Fonts/georgiai.ttf', 92 * SS)
txt1 = 'SATU GORENGAN '
w1 = td.textlength(txt1, font=f1); w2 = td.textlength('lagi', font=f2)
x0 = (cw * SS - w1 - w2) / 2
td.text((x0, 98 * SS), txt1, font=f1, fill=255, anchor='ls')
ri = Image.new('L', (cw * SS, ch * SS), 0)
ImageDraw.Draw(ri).text((x0 + w1, 104 * SS), 'lagi', font=f2, fill=255, anchor='ls')
def place(img):
    a = np.asarray(img.rotate(-2.5, resample=Image.BICUBIC, expand=True), np.float32) / 255
    a = cv2.resize(a, (a.shape[1] // SS, a.shape[0] // SS), interpolation=cv2.INTER_AREA)
    out = np.zeros((H, W), np.float32)
    oy, ox = 170, (W - a.shape[1]) // 2
    out[oy:oy + a.shape[0], ox:ox + a.shape[1]] = a
    return out
cm = place(ci)
S.paper(cm, '#f6f0e2', h=18, thick=3.5)
S.paper(place(Image.new('L', (cw * SS, ch * SS), 0)) + np.clip(cm - shift(cm, 0, 7), 0, 1) * 0, '#f6f0e2', h=0, thick=0)
top = cm * (1 - shift(cm, 0, -9))  # red top lip
S.paper(np.clip(cm - shift(cm, 0, 9), 0, 1), '#b8352a', h=0, thick=0, flat=True)
S.paper(place(ti), '#2a2622', h=0, thick=0, flat=True)
S.paper(place(ri), '#b8352a', h=0, thick=0, flat=True)

# ---------- post: bloom, flare, grade, vignette, grain ----------
lin = np.clip(S.img, 0, 4) ** 2.2                    # to linear light
# key light: warm low sun from upper right, falling off toward lower left
key = 0.42 + 0.78 * np.clip(1 - np.hypot((xx - 980) / 1500, (yy - 300) / 2100), 0, 1)
lin *= key[..., None] * np.array([1.0, 0.93, 0.80], np.float32)
lin += np.array([0.010, 0.012, 0.018], np.float32)  # cool fill in the shadows
door_l = np.exp(-(((xx - 810) / 230) ** 2 + ((yy - 1180) / 380) ** 2))
lin *= (1 + 0.45 * door_l)[..., None] * np.array([1.0, 0.97, 0.9], np.float32) ** door_l[..., None]
lum = lin @ np.array([.2126, .7152, .0722], np.float32)
bright = lin * np.clip((lum - 0.75) / 0.4, 0, 1)[..., None]
bloom = blur(bright, 14) * 0.45 + blur(bright, 52) * 0.6
lin = lin + bloom * np.array([1, .82, .55], np.float32)
fl_ = np.exp(-(((xx - 902) / 22) ** 2 + ((yy - 905) / 22) ** 2))
lin = lin + fl_[..., None] * np.array([1.6, 1.3, .9], np.float32)

def aces(x):
    a, b, c, d, e = 2.51, 0.03, 2.43, 0.59, 0.14
    return np.clip((x * (a * x + b)) / (x * (c * x + d) + e), 0, 1)
img = aces(lin * 1.05) ** (1 / 2.2)                   # tonemap, back to display
img = np.clip((img - 0.5) * 1.18 + 0.5, 0, 1)        # filmic contrast
img = 0.075 + img * (0.93 - 0.075)                   # lifted blacks (~luma 20-30), held whites (~237)
g = img @ np.array([.299, .587, .114], np.float32)
img = g[..., None] + (img - g[..., None]) * 1.32
img *= np.array([1.03, 1.0, 0.92], np.float32)       # warm sepia cast
vig = 1 - 0.22 * np.clip(np.hypot((xx - W / 2) / (W * 0.75), (yy - H / 2) / (H * 0.72)), 0, 1) ** 2
img *= vig[..., None]
img += rng.normal(0, 0.012, (H, W, 1)).astype(np.float32)
img = np.clip(img, 0, 1)
cv2.imwrite(OUT, cv2.cvtColor((img * 255 + 0.5).astype(np.uint8), cv2.COLOR_RGB2BGR))
print('wrote', OUT)
