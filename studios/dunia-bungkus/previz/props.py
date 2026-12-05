"""Set pieces and props. Each is `fn(S, p, ctx)`; p is the item's params (world units).
Story text (names, letters) always arrives through p; no prop knows a story.
`ANCHORS[type](p)` gives attachment points without drawing (bike seat, tin rim...).
"""
import numpy as np
import cv2
from paper import M, hexc, blur, shift, rotate_about, world_grid, push, pop, LZ, K, W, H, text_w, fit_text, wrap_text

REG = {}
ANCHORS = {}


def prop(name):
    def deco(fn):
        REG[name] = fn
        return fn
    return deco


def g(p, k, d=None):
    return p.get(k, d)


# ------------------------------------------------------------------ backgrounds
@prop('wall_room')
def wall_room(S, p, ctx):
    fy = g(p, 'floor_y', 1360)
    vp = g(p, 'vp', [560, 1180])
    S.paper(np.ones((H, W), np.float32), g(p, 'wall', '#ece4cc'), h=0, thick=0, grain=0.03, flat=True)
    if g(p, 'stripes', True):
        for x in range(-20, 1140, 118):
            S.paper(M().rr(x, -400, x + 46, fy - 330, 6).get(), g(p, 'stripe', '#a8cdb6'), h=1.2, thick=1.2, shadow=0.28)
    S.paper(M().rr(-400, fy - 370, 1500, fy - 300).get(), g(p, 'rail', '#d9cdb0'), h=2, thick=2.5)
    S.paper(M().rr(-400, fy - 310, 1500, fy + 20).get(), g(p, 'dado', '#7fae98'), h=1.5, thick=2)
    S.paper(M().poly([(-400, fy), (1500, fy), (1500, 2400), (-400, 2400)]).get(), g(p, 'floor', '#c28b5f'), h=0, thick=0, grain=0.05)
    t0 = (fy - vp[1]) / (2400 - vp[1])
    seams = M()
    for i in range(-16, 17):
        xb = vp[0] + i * 170
        seams.line([(vp[0] + (xb - vp[0]) * t0, fy), (xb, 2400)], 3.2)
    S.ink(seams.get() * 0.55, g(p, 'seam', '#7a4f30'))
    WX, WY = world_grid()
    S.darken(np.clip(1 - np.abs(WY - fy - 18) / 22, 0, 1) * (WY > fy), 0.5)


@prop('sky')
def sky(S, p, ctx):
    WX, WY = world_grid()
    t = np.clip(WY / g(p, 'horizon', 1100), 0, 1)[..., None]
    S.img = hexc(g(p, 'top', '#a9cbd2')) * (1 - t) + hexc(g(p, 'low', '#f6e2b8')) * t


@prop('sun')
def sun(S, p, ctx):
    """A cut-paper sun disc. The disc is half-protected from its own glow so it reads as a
    shape (a disc) and not as a washed white blob."""
    x, y, r = p['x'], p['y'], g(p, 'r', 90)
    disc = M().ell(x, y, r, r).get()
    S.paper(M().ell(x, y, r * 1.18, r * 1.18).get(), g(p, 'halo', '#ffd98a'), h=2, thick=1, alpha=0.55)
    S.paper(disc, g(p, 'color', '#ffc65a'), h=6, thick=2)
    S.ink(M().ell(x - r * 0.25, y - r * 0.28, r * 0.42, r * 0.3).get(), '#fff0c4', 0.55)
    S.mark_readable(disc * 0.65)
    S.glow(x, y, r * 3.3, r * 3.3, g(p, 'glow', 1.0), g(p, 'glow_color', '#ffe3b0'))


@prop('moon')
def moon(S, p, ctx):
    x, y, r = p['x'], p['y'], g(p, 'r', 70)
    S.paper(M().ell(x, y, r, r).get(), '#f6eec8', h=6)
    S.ink(M().ell(x + r * 0.3, y - r * 0.2, r * 0.18, r * 0.16).ell(x - r * 0.3, y + r * 0.25, r * 0.12, r * 0.1).get(), '#d9d0a8', 0.7)
    S.glow(x, y, r * 3, r * 3, 0.5, '#c9d6f0')
    st = M()
    rng = np.random.default_rng(int(x + y))
    for _ in range(g(p, 'stars', 14)):
        st.ell(rng.uniform(40, 1040), rng.uniform(60, g(p, 'star_floor', 900)), 4, 4)
    S.ink(st.get(), '#f6eec8', 0.9)


@prop('glow')
def glow(S, p, ctx):
    """A practical light falling into frame (lamp just off-screen, window)."""
    S.glow(p['x'], p['y'], g(p, 'rx', 300), g(p, 'ry', 300), g(p, 'strength', 0.8), g(p, 'color', '#ffbf5a'))


@prop('cloud')
def cloud(S, p, ctx):
    cx, cy, s = p['x'], p['y'], g(p, 's', 1.0)
    m = M()
    for dx, dy, r in ((-90, 10, 60), (-30, -25, 75), (45, -10, 70), (105, 15, 50), (0, 25, 80)):
        m.ell(cx + dx * s, cy + dy * s, r * s * 1.25, r * s)
    S.paper(m.get(), g(p, 'color', '#fbf4e4'), h=9, thick=2.5, shadow=0.25)


@prop('hills')
def hills(S, p, ctx):
    x0, x1 = g(p, 'x0', -400), g(p, 'x1', 1500)
    xs = np.linspace(x0, x1, 80)
    base = p['base']
    for L in p['layers']:
        y, amp, freq, ph, c, h = L
        S.paper(M().poly([(x, y - amp * np.sin(x / freq + ph) ** 2) for x in xs] + [(x1, base), (x0, base)]).get(), c, h=h)


@prop('ground')
def ground(S, p, ctx):
    y0 = p['y']
    S.paper(M().rr(-400, y0, 1500, 2400).get(), g(p, 'color', '#c9a46c'), h=0, thick=0, grain=0.05)


@prop('road')
def road(S, p, ctx):
    y0, y1 = p['y_far'], p['y_near']
    S.paper(M().poly([(-400, y0), (1500, y0 - 30), (1500, y1 + 400), (-400, y1 + 400)]).get(), g(p, 'color', '#c9a46c'), h=2, thick=2, grain=0.06)
    S.ink(M().line([(-400, (y0 + y1) / 2 + 60), (1500, (y0 + y1) / 2 + 20)], 10).get(), '#a88650', 0.6)


@prop('mist')
def mist(S, p, ctx):
    m = blur(M().rr(p['x0'], p['y0'], p['x1'], p['y1'], 50).get(), g(p, 'soft', 40))
    S.img += (m * g(p, 'amount', 0.28))[..., None]


# ------------------------------------------------------------------ architecture
@prop('house')
def house(S, p, ctx):
    x, base, w, hgt = p['x'], p['base'], p['w'], p['h']
    wall, roof, trim = g(p, 'wall', '#e9d2a0'), g(p, 'roof', '#b8532c'), g(p, 'trim', '#6e4a30')
    S.paper(M().rr(x, base - hgt, x + w, base, 4).get(), wall, h=6)
    planks = M()
    for i in range(int(w // 22)):
        planks.line([(x + 10 + i * 22, base - hgt + 8), (x + 10 + i * 22, base - 6)], 2)
    S.ink(planks.get() * 0.25, trim)
    rt = base - hgt
    S.paper(M().poly([(x - 0.14 * w, rt + 8), (x + 1.14 * w, rt + 8), (x + 0.78 * w, rt - 0.62 * hgt), (x + 0.22 * w, rt - 0.62 * hgt)]).get(), roof, h=8, thick=3)
    tiles = M()
    for j in range(1, 5):
        yy, fj = rt + 8 - j * 0.62 * hgt / 5, j / 5
        tiles.line([(x - 0.14 * w + fj * 0.36 * w, yy), (x + 1.14 * w - fj * 0.36 * w, yy)], 3)
    S.ink(tiles.get() * 0.4, '#6e2a14')
    S.paper(M().rr(x + 0.4 * w, base - 0.62 * hgt, x + 0.6 * w, base, 3).get(), g(p, 'door', '#7a4f30'), h=2)
    lit = g(p, 'lit', False)
    for wx in (x + 0.1 * w, x + 0.72 * w):
        S.paper(M().rr(wx, base - 0.62 * hgt, wx + 0.18 * w, base - 0.3 * hgt, 3).get(), trim, h=2)
        S.paper(M().rr(wx + 6, base - 0.62 * hgt + 6, wx + 0.18 * w - 6, base - 0.3 * hgt - 6, 2).get(), '#ffd88a' if lit else '#3b3027', h=0.5, flat=lit)
        if lit:
            S.glow(wx + 0.09 * w, base - 0.46 * hgt, 0.3 * w, 0.3 * hgt, 0.9)


@prop('window')
def window(S, p, ctx):
    x, y, w, h = p['x'], p['y'], p['w'], p['h']
    frame = g(p, 'frame', '#6e4a30')
    S.paper(M().rr(x - 24, y - 24, x + w + 24, y + h + 24, 6).get(), frame, h=6)
    pane = M().rr(x, y, x + w, y + h).get()
    if g(p, 'night', False):
        S.paper(pane, '#24304e', h=0, thick=0, flat=True)
        S.paper(M().ell(x + w * 0.7, y + h * 0.3, 40, 40).get(), '#f6eec8', h=2)
        st = M()
        for i in range(6):
            st.ell(x + 30 + (i * 97) % max(1, w - 40), y + 30 + (i * 61) % max(1, h - 40), 4, 4)
        S.ink(st.get(), '#f6eec8')
    else:
        S.paper(pane, g(p, 'sky', '#cfe0dc'), h=0, thick=0, flat=True)
        S.paper(M().poly([(x, y + h * 0.75), (x + w * 0.4, y + h * 0.55), (x + w, y + h * 0.7), (x + w, y + h), (x, y + h)]).get() * pane, '#6f9c8a', h=2)
        S.glow(x + w / 2, y + h / 2, w * 1.1, h * 1.1, g(p, 'glow', 0.5), '#fff0c8')
    S.paper(M().rr(x + w / 2 - 8, y, x + w / 2 + 8, y + h).rr(x, y + h / 2 - 8, x + w, y + h / 2 + 8).get(), frame, h=3)


@prop('fence')
def fence(S, p, ctx):
    x0, x1, base, hgt = p['x0'], p['x1'], p['base'], g(p, 'h', 230)
    c = g(p, 'color', '#cdb57a')
    S.paper(M().rr(x0, base - hgt * 0.72, x1, base - hgt * 0.64, 3).rr(x0, base - hgt * 0.32, x1, base - hgt * 0.24, 3).get(), '#a8905a', h=4)
    gap = g(p, 'gate', None)
    for x in np.arange(x0, x1, 34):
        if gap and gap[0] <= x <= gap[1]:
            continue
        S.paper(M().rr(x, base - hgt - (x * 7 % 23), x + 24, base, 10).get(), c, h=6, thick=2)
        S.ink(M().line([(x + 2, base - hgt * 0.5), (x + 22, base - hgt * 0.5)], 3).get() * 0.6, '#8a7444')


@prop('tree')
def tree(S, p, ctx):
    x, base, s = p['x'], p['base'], g(p, 's', 1.0)
    r = np.random.default_rng(g(p, 'seed', 5))
    leaf = g(p, 'leaf', ['#3e6d62', '#5c8f6e', '#7fae78'])
    S.paper(M().poly([(x - 26 * s, base), (x + 26 * s, base), (x + 14 * s, base - 300 * s), (x - 14 * s, base - 300 * s)])
            .cap((x, base - 230 * s), (x + 90 * s, base - 330 * s), 12 * s).cap((x, base - 260 * s), (x - 80 * s, base - 350 * s), 11 * s).get(), '#7a5236', h=6)
    for li, c in enumerate(leaf):
        m = M()
        for _ in range(7):
            m.ell(x + r.uniform(-170, 170) * s, base - (390 + r.uniform(-90, 90) - li * 25) * s, r.uniform(70, 110) * s, r.uniform(55, 85) * s)
        S.paper(m.get(), c, h=7 + li * 2, thick=2.5)
    fruit = g(p, 'fruit', None)
    if fruit:
        m = M()
        for _ in range(9):
            fx, fy = x + r.uniform(-150, 150) * s, base - r.uniform(300, 470) * s
            m.poly([(fx - 11 * s, fy - 10 * s), (fx + 11 * s, fy - 10 * s), (fx + 15 * s, fy + 14 * s), (fx - 15 * s, fy + 14 * s)])
        S.paper(m.get(), fruit, h=3, thick=1.5)


# ------------------------------------------------------------------ furniture & objects
@prop('table')
def table(S, p, ctx):
    y = p['y']
    S.paper(M().poly([(-400, y), (1500, y), (1500, 2400), (-400, 2400)]).get(), g(p, 'color', '#8c5a36'), h=4, thick=4, grain=0.05)
    gr = M()
    for i in range(18):
        gr.line([(-400, y + 40 + i * 70 + (i * 13 % 20)), (1500, y + 52 + i * 70)], 3)
    S.ink(gr.get(), '#5e3a20', 0.4)


@prop('side_table')
def side_table(S, p, ctx):
    x0, x1, top, base = p['x0'], p['x1'], p['top'], p['base']
    S.paper(M().rr(x0 + 20, top + 40, x0 + 40, base).rr(x1 - 40, top + 40, x1 - 20, base).get(), '#6e4a30', h=8)
    S.paper(M().rr(x0, top, x1, top + 40, 10).get(), g(p, 'color', '#7a4f30'), h=8)


CHAIR_STYLES = {
    'rattan': {'frame': '#8a5a2a', 'weave': '#c99a52', 'line': '#7a5a2a', 'seat': '#b98a4a', 'woven': True, 'arms': True},
    'wood': {'frame': '#6e4a30', 'weave': '#8c5a36', 'line': '#5e3a20', 'seat': '#7a4f30', 'woven': False, 'arms': False},
}


def chair_anchors(p):
    x, sy, s = p['x'], p['seat_y'], g(p, 's', 1.0)
    f = g(p, 'facing', 1)
    view = g(p, 'view', 'front')
    leg_h = g(p, 'leg_h', 266 * s)
    hip_x = x - f * 70 * s if view == 'side' else x - f * 25 * s if view == '3q' else x
    return {'seat': (hip_x, sy), 'floor': sy + leg_h, 'leg_h': leg_h}


ANCHORS['chair'] = chair_anchors


@prop('chair')
def chair(S, p, ctx):
    """A real chair: backrest frame (+ woven panel), seat, armrests, four legs.
    view front|3q|side, facing +-1. layer "back" is drawn behind the sitter, "front"
    (armrests, front rail, front legs) after the sitter; the stage does this split
    automatically for an actor with "sit_on": "@<chair id>.seat"."""
    x, sy, s = p['x'], p['seat_y'], g(p, 's', 1.0)
    f = g(p, 'facing', 1)
    view = g(p, 'view', 'front')
    st = CHAIR_STYLES[g(p, 'style', 'rattan')]
    layer = g(p, 'layer', 'both')
    a = chair_anchors(p)
    floor = a['floor']
    back, front = layer in ('back', 'both'), layer in ('front', 'both')

    def weave(mask):
        if not st['woven']:
            return
        lat = M()
        for i in range(-16, 17):
            lat.line([(x + i * 30 * s - 300 * s, sy - 460 * s), (x + i * 30 * s + 300 * s, sy + 40 * s)], 3.5 * s)
            lat.line([(x + i * 30 * s + 300 * s, sy - 460 * s), (x + i * 30 * s - 300 * s, sy + 40 * s)], 3.5 * s)
        S.ink(lat.get() * mask, st['line'], 0.55)

    if view in ('front', '3q'):
        wf = 1.0 if view == 'front' else 0.82
        sk = f * 50 * s if view == '3q' else 0          # backrest sits further back in 3q
        hw = 215 * s * wf
        if back:
            S.contact(x, floor - 4, hw * 1.15, 18 * s, 0.45)
            for lx in (x - hw * 0.88 + sk, x + hw * 0.88 + sk):
                S.paper(M().rr(lx - 12 * s, sy - 10 * s, lx + 12 * s, floor - 20 * s, 6 * s).get(), st['frame'], h=5)
            frame = M().rr(x - hw + sk, sy - 440 * s, x + hw + sk, sy + 6 * s, 50 * s).get()
            S.paper(frame, st['frame'], h=7, thick=3)
            panel = M().rr(x - hw + 26 * s + sk, sy - 414 * s, x + hw - 26 * s + sk, sy - 16 * s, 34 * s).get()
            S.paper(panel, st['weave'], h=1.5, thick=1.2)
            weave(panel)
            seat = M().poly([(x - hw * 1.05 + sk * 0.6, sy - 34 * s), (x + hw * 1.05 + sk * 0.6, sy - 34 * s), (x + hw * 1.12, sy + 26 * s), (x - hw * 1.12, sy + 26 * s)]).get()
            S.paper(seat, st['seat'], h=4)
            weave(seat)
            # front rail sits below the seat edge, behind the sitter's shins
            S.paper(M().rr(x - hw * 1.12, sy + 18 * s, x + hw * 1.12, sy + 56 * s, 10 * s).get(), st['frame'], h=5)
        if front:
            for lx in (x - hw * 1.0, x + hw * 1.0):
                S.paper(M().rr(lx - 14 * s, sy + 40 * s, lx + 14 * s, floor, 6 * s).get(), st['frame'], h=6)
            for sx_ in ((-1, 1) if g(p, 'arms', st['arms']) else ()):
                ax = x + sx_ * hw * 1.12
                S.paper(M().rr(ax - 13 * s, sy - 190 * s, ax + 13 * s, sy + 30 * s, 6 * s).get(), st['frame'], h=6)
                S.paper(M().rr(ax - 34 * s + sk * 0.3, sy - 214 * s, ax + 34 * s + sk * 0.3, sy - 180 * s, 14 * s).get(), st['frame'], h=7)
    else:  # side
        bx = x - f * 200 * s
        fx = x + f * 190 * s
        if back:
            S.contact(x, floor - 4, 230 * s, 16 * s, 0.45)
            S.paper(M().rr(min(bx, bx) - 12 * s, sy, bx + 12 * s, floor - 10 * s, 6 * s).get(), st['frame'], h=5)
            back_m = M().poly([(bx - f * 18 * s, sy + 10 * s), (bx + f * 18 * s, sy + 10 * s), (bx - f * 40 * s, sy - 440 * s), (bx - f * 80 * s, sy - 440 * s)]).get()
            S.paper(back_m, st['frame'], h=7, thick=3)
            S.paper(M().rr(min(bx, fx), sy - 26 * s, max(bx, fx), sy + 22 * s, 10 * s).get(), st['seat'], h=5)
        if front:
            S.paper(M().rr(fx - 13 * s, sy - 10 * s, fx + 13 * s, floor, 6 * s).get(), st['frame'], h=6)
            if g(p, 'arms', st['arms']):
                S.paper(M().rr(min(bx, fx - f * 10 * s), sy - 200 * s, max(bx, fx - f * 10 * s), sy - 172 * s, 12 * s).get(), st['frame'], h=7)
                S.paper(M().rr(fx - f * 10 * s - 11 * s, sy - 190 * s, fx - f * 10 * s + 11 * s, sy, 5 * s).get(), st['frame'], h=6)


@prop('rattan_chair')
def rattan_chair(S, p, ctx):
    """Alias: a rattan `chair`."""
    chair(S, {**p, 'style': 'rattan'}, ctx)


ANCHORS['rattan_chair'] = chair_anchors
LAYERED = {'chair', 'rattan_chair'}   # drawn back/front around a sitter by the stage


@prop('photo_frame')
def photo_frame(S, p, ctx):
    x, y, w, h = p['x'], p['y'], p['w'], p['h']
    S.paper(M().rr(x, y, x + w, y + h, 8).get(), '#6e4a30', h=5)
    S.paper(M().rr(x + 18, y + 18, x + w - 18, y + h - 18, 4).get(), '#e9dcbc', h=1.5)
    cx = x + w / 2
    S.paper(M().rr(cx - w * 0.32, y + h * 0.62, cx + w * 0.32, y + h - 18, 30).get(), g(p, 'shirt', '#2d4987'), h=1.5)
    S.paper(M().ell(cx, y + h * 0.45, w * 0.17, w * 0.18).get(), '#d9a27a', h=1.5)
    S.paper(M().ell(cx, y + h * 0.36, w * 0.19, w * 0.11).get(), '#2a1608', h=1)
    if g(p, 'toga', False):
        S.paper(M().poly([(cx - w * 0.26, y + h * 0.29), (cx + w * 0.26, y + h * 0.29), (cx, y + h * 0.2)]).get(), '#1d1a1c', h=1.5)


@prop('clock')
def clock(S, p, ctx):
    cx, cy, r = p['x'], p['y'], g(p, 'r', 70)
    S.paper(M().ell(cx, cy, r, r).get(), '#6e4a30', h=5)
    S.paper(M().ell(cx, cy, r - 12, r - 12).get(), '#f4ecd8', h=1)
    hh, mm = g(p, 'time', [7, 0])
    a_h, a_m = np.radians((hh % 12 + mm / 60) * 30), np.radians(mm * 6)
    S.ink(M().line([(cx, cy), (cx + np.sin(a_m) * r * 0.62, cy - np.cos(a_m) * r * 0.62)], 5)
          .line([(cx, cy), (cx + np.sin(a_h) * r * 0.42, cy - np.cos(a_h) * r * 0.42)], 7).get(), '#2a2622')
    t = M()
    for a in range(12):
        ang = a / 12 * 2 * np.pi
        t.ell(cx + np.sin(ang) * (r - 24), cy - np.cos(ang) * (r - 24), 4, 4)
    S.ink(t.get(), '#2a2622')


@prop('calendar')
def calendar(S, p, ctx):
    x, y = p['x'], p['y']
    S.paper(M().rr(x, y, x + 150, y + 190, 4).get(), '#f4ecd8', h=4)
    S.ink(M().rr(x, y, x + 150, y + 44, 4).get(), '#b8352a')
    month = str(g(p, 'month', 'DES'))
    S.text_ink(M().text(x + 75, y + 32, month, 'sans_bold', fit_text('sans_bold', month, 26, 120), anchor='ms').get(), '#f4ecd8', 'calendar', 'decor',
               within=M().rr(x + 6, y + 2, x + 144, y + 44, 3).get())
    S.mark_readable(M().rr(x, y, x + 150, y + 190, 4).get())   # a calendar is read, not lit: glows must not wash it
    gr = M()
    for i in range(20):
        gr.rr(x + 14 + (i % 5) * 26, y + 60 + (i // 5) * 30, x + 30 + (i % 5) * 26, y + 74 + (i // 5) * 30, 2)
    S.ink(gr.get(), '#8a7a62', 0.7)
    mk = g(p, 'marked', 13)
    S.ink(M().ring(x + 22 + ((mk - 1) % 5) * 26, y + 67 + ((mk - 1) // 5 % 4) * 30, 18, 15, 4).get(), '#b8352a')


@prop('radio')
def radio(S, p, ctx):
    x, y = p['x'], p['y']
    S.paper(M().rr(x, y, x + 210, y + 130, 16).get(), '#7a4f30', h=6)
    S.paper(M().ell(x + 62, y + 66, 42, 42).get(), '#d9c49a', h=1)
    gr = M()
    for i in range(5):
        gr.line([(x + 28, y + 46 + i * 10), (x + 96, y + 46 + i * 10)], 3)
    S.ink(gr.get() * M().ell(x + 62, y + 66, 40, 40).get(), '#6e4a30')
    S.paper(M().ell(x + 160, y + 50, 16, 16).ell(x + 160, y + 96, 16, 16).get(), '#d9a640', h=2)
    S.ink(M().line([(x + 150, y), (x + 210, y - 90)], 4).get(), '#5a4a36')
    if g(p, 'playing', True):
        S.ink(M().arc(x + 230, y + 10, 40, 30, 200, 300, 5).arc(x + 260, y - 30, 60, 46, 200, 300, 5).get(), '#5a4a36', 0.7)


@prop('tea_glass')
def tea_glass(S, p, ctx):
    cx, base = p['x'], p['base']
    S.paper(M().ell(cx, base - 2, 56, 12).get(), '#e9dcbc', h=2)
    S.paper(M().rr(cx - 30, base - 70, cx + 30, base - 6, 6).get(), g(p, 'drink', '#b4561e'), h=0, thick=0, alpha=0.8)
    S.glass(M().rr(cx - 34, base - 110, cx + 34, base - 2, 8).get(), '#f6efe0', 0.15)


@prop('lamp_teplok')
def lamp_teplok(S, p, ctx):
    cx, base, s = p['x'], p['base'], g(p, 's', 1.0)
    lit = g(p, 'lit', True)
    S.paper(M().ell(cx, base - 10 * s, 70 * s, 18 * s).get(), '#6b5a3a', h=4)
    S.paper(M().ell(cx, base - 80 * s, 56 * s, 62 * s).get(), '#c9a44a', h=3, alpha=0.55)
    S.glass(M().ell(cx, base - 80 * s, 62 * s, 70 * s).get(), '#9fd0b8', 0.35)
    S.paper(M().rr(cx - 32 * s, base - 170 * s, cx + 32 * s, base - 140 * s, 6).get(), '#8c7a4a', h=3)
    S.paper(M().ell(cx, base - 205 * s, 18 * s, 36 * s).get(), '#ffe3a0' if lit else '#aaaaaa', h=0, thick=0, flat=True)
    S.glass(M().rr(cx - 34 * s, base - 330 * s, cx + 34 * s, base - 160 * s, 30).get(), '#fff3d8', 0.2)
    if lit:
        S.glow(cx, base - 205 * s, 260 * s, 300 * s, g(p, 'glow', 1.3), '#ffbf5a')
        S.glow(cx, base - 205 * s, 60 * s, 80 * s, 2.0, '#fff0c0')


@prop('mailbox')
def mailbox(S, p, ctx):
    cx, base, s = p['x'], p['base'], g(p, 's', 1.0)
    S.paper(M().rr(cx - 14 * s, base - 260 * s, cx + 14 * s, base, 4).get(), '#6e4a30', h=6)
    S.paper(M().arch(cx - 80 * s, base - 420 * s, cx + 80 * s, base - 250 * s).get(), g(p, 'color', '#b8352a'), h=8, thick=3)
    S.ink(M().rr(cx - 50 * s, base - 330 * s, cx + 50 * s, base - 320 * s, 4).get(), '#3a1a12')
    flag_up = g(p, 'flag_up', False)
    if flag_up:
        S.paper(M().rr(cx + 80 * s, base - 400 * s, cx + 90 * s, base - 300 * s, 2).rr(cx + 84 * s, base - 400 * s, cx + 140 * s, base - 370 * s, 3).get(), '#d9a640', h=5)
    else:
        S.paper(M().rr(cx + 80 * s, base - 340 * s, cx + 160 * s, base - 330 * s, 2).get(), '#8a7a62', h=5)


@prop('mailbox_inside')
def mailbox_inside(S, p, ctx):
    c = g(p, 'color', '#b8352a')
    S.paper(np.ones((H, W), np.float32), '#4a1c14', h=0, thick=0, flat=True)
    S.paper(M().arch(80, 200, 1000, 1760).get(), '#2a120c', h=0, thick=0)
    S.paper(M().rr(120, 1500, 960, 1760, 30).get(), '#5a2418', h=3)
    # the mail slot: the only light inside, it tells the viewer WHERE we are
    sx0, sx1 = g(p, 'slot', [330, 750])
    S.paper(M().rr(sx0 - 20, 70, sx1 + 20, 190, 16).get(), '#7a2018', h=0, thick=0)
    S.paper(M().rr(sx0, 100, sx1, 160, 12).get(), '#fff1cc', h=0, thick=0, flat=True)
    S.mark_readable(M().rr(sx0, 100, sx1, 160, 12).get() * 0.4)
    S.paper(M().rr(0, 0, 1080, 230).get() - M().rr(sx0 - 20, 70, sx1 + 20, 190, 16).get(), c, h=12, thick=4)
    S.paper(M().rr(0, 1760, 1080, 1960).get(), c, h=10, thick=4)
    light = M().poly([(sx0, 160), (sx1, 160), (900, 1500), (180, 1500)]).get()
    S.img += (blur(light, 60) * 0.22)[..., None] * hexc('#ffe3b0')
    S.glow((sx0 + sx1) / 2, 130, (sx1 - sx0) * 0.7, 120, 0.5, '#ffe3b0')
    # anything decorating this set (web, leaf, dust) is clipped to the interior
    ctx['interior'] = np.clip(M().rr(0, 230, 1080, 1760).get(), 0, 1)


@prop('spider_web')
def spider_web(S, p, ctx):
    """Corner web. Clipped to the enclosing set's interior (ctx['interior']) so it never
    paints over the set's frame."""
    c, R = (p['x'], p['y']), g(p, 'r', 420)
    web = M()
    for a in range(0, 180, 20):
        t = np.radians(a + g(p, 'start', 90))
        web.line([c, (c[0] + np.cos(t) * R, c[1] + np.sin(t) * R)], 3)
    for rr_ in np.linspace(R * 0.2, R * 0.8, 4):
        web.arc(c[0], c[1], rr_, rr_, g(p, 'start', 90), g(p, 'start', 90) + 180, 3)
    m = web.get()
    if ctx.get('interior') is not None:
        m = m * ctx['interior']
    S.ink(m, '#e8e0d0', 0.8)


@prop('dry_leaf')
def dry_leaf(S, p, ctx):
    """A real leaf: pointed blade, stem, midrib and veins (rot in degrees)."""
    x, y, s = p['x'], p['y'], g(p, 's', 1.0)
    rot = np.radians(g(p, 'rot', -8))
    L, Wd = 200 * s, 70 * s
    t = np.linspace(0, np.pi, 24)
    upper = [(-L + 2 * L * (1 - np.cos(a)) / 2, -Wd * np.sin(a) ** 0.8) for a in t]
    lower = [(-L + 2 * L * (1 - np.cos(a)) / 2, Wd * 0.85 * np.sin(a) ** 0.8) for a in t[::-1]]
    c_, s_ = np.cos(rot), np.sin(rot)
    tr = lambda u, v: (x + u * c_ - v * s_, y + u * s_ + v * c_)
    blade = M().poly([tr(u, v) for u, v in upper + lower]).get()
    if ctx.get('interior') is not None:
        blade = blade * ctx['interior']
    S.paper(blade, g(p, 'color', '#b87a3a'), h=4, thick=2)
    vein = M().line([tr(-L * 1.25, 4 * s), tr(L * 0.95, 0)], 5 * s)
    for k in np.linspace(-0.6, 0.6, 5):
        vein.line([tr(k * L, 0), tr(k * L + 0.3 * L, -Wd * 0.6)], 2.5 * s).line([tr(k * L, 0), tr(k * L + 0.3 * L, Wd * 0.5)], 2.5 * s)
    S.ink(vein.get() * (blade + M().line([tr(-L * 1.25, 4 * s), tr(-L, 0)], 5 * s).get()), '#7a4a1e', 0.85)


@prop('bicycle')
def bicycle(S, p, ctx):
    a = bicycle_anchors(p)
    s = g(p, 's', 1.0)
    sil = M().ell(*a['rear'], 118 * s, 118 * s).ell(*a['front'], 118 * s, 118 * s).get()
    S.ground_shadow(sil, p['ground'], amt=0.3, squash=0.22)
    for w_ in (a['rear'], a['front']):
        S.paper(M().ring(*w_, 112 * s, 112 * s, 16 * s).get(), '#2a2622', h=5)
        S.ink(M().line([(w_[0] - 100 * s, w_[1]), (w_[0] + 100 * s, w_[1])], 3).line([(w_[0], w_[1] - 100 * s), (w_[0], w_[1] + 100 * s)], 3).get(), '#5a524a')
    S.paper(M().line([a['rear'], a['seat_post'], a['crank'], a['rear']], 14 * s).line([a['seat_post'], a['head'], a['crank']], 14 * s).line([a['head'], a['front']], 12 * s).get(), g(p, 'color', '#2d4987'), h=5)
    S.paper(M().rr(a['seat'][0] - 40 * s, a['seat'][1] - 10 * s, a['seat'][0] + 40 * s, a['seat'][1] + 12 * s, 8 * s).get(), '#3a2a1a', h=5)
    S.paper(M().line([a['head'], a['bar']], 10 * s).get(), '#2a2622', h=5)
    f = g(p, 'facing', 1)
    if g(p, 'basket', True):
        bx = a['head'][0] + f * 90 * s
        S.paper(M().rr(bx - 70 * s, a['head'][1] - 10 * s, bx + 70 * s, a['head'][1] + 80 * s, 8 * s).get(), '#c9a24a', h=6)
        for i in range(3):
            S.paper(M().rr(bx - 55 * s + i * 40 * s, a['head'][1] - 52 * s, bx - 20 * s + i * 40 * s, a['head'][1], 3 * s).get(), ('#f4ecd8', '#e7d6b0', '#f4ecd8')[i], h=2)
    S.paper(M().cap(a['crank'], a['pedal'], 6 * s).get(), '#2a2622', h=3)


def bicycle_anchors(p):
    x, gr, s, f = p['x'], p['ground'], g(p, 's', 1.0), g(p, 'facing', 1)
    return {
        'rear': (x - f * 180 * s, gr - 115 * s), 'front': (x + f * 190 * s, gr - 115 * s),
        'seat_post': (x - f * 50 * s, gr - 330 * s), 'seat': (x - f * 60 * s, gr - 350 * s),
        'crank': (x, gr - 120 * s), 'pedal': (x + f * 30 * s, gr - 60 * s),
        'head': (x + f * 130 * s, gr - 330 * s), 'bar': (x + f * 115 * s, gr - 400 * s),
    }


ANCHORS['bicycle'] = bicycle_anchors


# ------------------------------------------------------------------ paper goods
def _rot(p, cx, cy):
    rot = g(p, 'rot', 0)
    return (lambda a: rotate_about(a, cx, cy, rot)) if rot else (lambda a: a)


@prop('envelope')
def envelope(S, p, ctx):
    cx, cy, w, h = p['x'], p['y'], g(p, 'w', 260), g(p, 'h', 170)
    R = _rot(p, cx, cy)
    x0, y0 = cx - w / 2, cy - h / 2
    sheet = R(M().rr(x0, y0, x0 + w, y0 + h, 4).get())
    S.paper(sheet, g(p, 'paper', '#f4ecd8'), h=g(p, 'lift', 5), thick=2)
    border = np.clip(M().rr(x0 + 6, y0 + 6, x0 + w - 6, y0 + h - 6, 2).get() - M().rr(x0 + 16, y0 + 16, x0 + w - 16, y0 + h - 16, 2).get(), 0, 1)
    stripes = M()
    for i in range(-10, int(w / 26) + 10):
        stripes.poly([(x0 + i * 26, y0), (x0 + i * 26 + 13, y0), (x0 + i * 26 - 60, y0 + h), (x0 + i * 26 - 73, y0 + h)])
    st = stripes.get()
    S.ink(R(border * st), '#b8352a')
    S.ink(R(border * (1 - st)), '#2d4987', 0.9)
    if g(p, 'stamp', True):
        S.paper(R(M().rr(x0 + w - 0.27 * w, y0 + 0.14 * h, x0 + w - 0.1 * w, y0 + 0.46 * h, 2).get()), '#d9a640', h=1, thick=1)
    if g(p, 'to'):
        # text_role "read": the viewer must read it (QA: legible + uncovered); "decor": texture only
        # centred: hands grip the envelope at its edges (+-0.4 w), so the address stays clear of thumbs
        # the address is FITTED to the paper (never wider than 70% of it) and clipped to the inside of the sheet
        sz = fit_text('hand', p['to'], h * 0.17, w * 0.70, min_size=h * 0.07)
        S.text_ink(R(M().text(cx, y0 + h * 0.66, p['to'], 'hand', sz, anchor='ms').get()), '#2a2622', p['to'],
                   'world' if g(p, 'text_role', 'read') == 'read' and sz >= 34 else 'decor',  # smaller than ~34 px is texture, not something to read
                   within=R(M().rr(x0 + 9, y0 + 9, x0 + w - 9, y0 + h - 9, 2).get()))
    S.mark_readable(sheet)


@prop('letter')
def letter(S, p, ctx):
    x0, y0, x1, y1 = p['box']
    tilt = g(p, 'tilt', 2)
    sheet = M().poly([(x0, y0), (x1, y0 + tilt * 30), (x1 - tilt * 25, y1), (x0 - tilt * 15, y1 - tilt * 25)]).get()
    S.paper(sheet, g(p, 'paper', '#f4ecd8'), h=g(p, 'lift', 8), thick=3)
    lh = g(p, 'line_h', 78)
    n = int((y1 - y0 - 160) / lh)
    rule = M()
    for i in range(n):
        yy = y0 + 160 + i * lh
        rule.line([(x0 + 20, yy + 12), (x1 - 30, yy + 12 + tilt * 30 * (x1 - x0) / (x1 - x0))], 2)
    S.ink(rule.get() * sheet, '#9ab0c4', 0.6)
    # The writing is FITTED to the sheet: wrapped to the width of the paper at this tilt, shrunk (size and line
    # height together) until every line fits above the bottom margin, rotated with the ruled lines, and
    # clipped to the inside of the sheet. If it still cannot fit, qa.py fails TEXT_OVERFLOW.
    size0 = g(p, 'size', 52)
    max_w = (x1 - max(0, tilt) * 25) - (x0 + 50 + max(0, -tilt) * 15) - 34
    slope = float(np.degrees(np.arctan2(tilt * 30, x1 - x0)))
    src = [t for t in p.get('lines', [])]
    for f in np.arange(1.0, 0.5, -0.05):
        size, lh_f = size0 * f, lh * f
        rows = []
        for t in src:
            rows += wrap_text('hand', t, size, max_w) if t else ['']
        rows_max = int((y1 - 46 - (y0 + 160)) / lh_f) + 1
        if len(rows) <= rows_max and all(text_w('hand', size, r) <= max_w for r in rows):
            break
    inner = M().poly([(x0 + 14, y0 + 14), (x1 - 14, y0 + tilt * 30 + 14), (x1 - tilt * 25 - 14, y1 - 14), (x0 - tilt * 15 + 14, y1 - tilt * 25 - 14)]).get()
    for i, t in enumerate(rows):
        if t:
            yy = y0 + 160 + i * lh_f
            m = M().text(x0 + 50, yy, t, 'hand', size).get()
            S.text_ink(rotate_about(m, x0 + 50, yy, slope) if abs(slope) > 0.05 else m, '#2a2622', t, 'world', within=inner)
    if g(p, 'seal', True):
        S.paper(M().ell(x1 - 150, y1 - 180, 60, 52).get(), '#b8352a', h=3, thick=2)
    S.mark_readable(sheet)


@prop('letter_stack')
def letter_stack(S, p, ctx):
    cx, base, n, w = p['x'], p['base'], g(p, 'count', 7), g(p, 'w', 700)
    names = g(p, 'labels', [''])
    cols = ['#f4ecd8', '#e9d6b0', '#f1e2c4', '#ddd0b0']
    for i in range(n):
        envelope(S, {'x': cx + (i % 2) * 20 - 10, 'y': base - i * 105, 'w': w, 'h': 200, 'rot': (i * 7 % 5) - 2,
                     'to': names[i % len(names)], 'paper': cols[i % 4], 'stamp': i % 3 == 0, 'lift': 3,
                     'text_role': g(p, 'text_role', 'decor')}, ctx)
    S.ink(M().rr(cx - 20, base - n * 105 - 60, cx + 20, base + 100).get(), g(p, 'twine', '#b98a4a'), 0.9)


@prop('open_box')
def open_box(S, p, ctx):
    """A keepsake tin/box seen from above: outer wall, inner floor, rolled rim."""
    x0, y0, x1, y1 = p['box']
    c = g(p, 'color', '#2f5e86')
    S.darken(blur(M().rr(x0 + 30, y0 + 40, x1 + 30, y1 + 50, 40).get(), 30), 0.5)
    S.paper(M().rr(x0, y0, x1, y1, 40).get(), c, h=12, thick=5)
    S.paper(M().rr(x0 + 40, y0 + 40, x1 - 40, y1 - 40, 26).get(), '#3a3f3e', h=0, thick=0)
    S.ink(np.clip(M().rr(x0 + 6, y0 + 6, x1 - 6, y1 - 6, 36).get() - M().rr(x0 + 22, y0 + 22, x1 - 22, y1 - 22, 30).get(), 0, 1), g(p, 'metal', '#c9cfcc'), 0.9)


# ------------------------------------------------------------------ the container world (upgrade 3)
def tin_anchors(p):
    cx, rim, rx = p['x'], p['rim_y'], p['rx']
    return {'rim_center': (cx, rim), 'rx': rx, 'ry': rx * g(p, 'squash', 0.26), 'height': rx * g(p, 'depth', 0.62)}


ANCHORS['tin'] = tin_anchors


@prop('tin')
def tin(S, p, ctx):
    """An everyday household tin (biscuit tin, sewing tin) that HOLDS a world.
    Reads as metal, not glass: wide-and-short cylinder, rolled lip, embossed ridges,
    printed label band, vertical specular streaks, cylindrical shading, lid leaning
    BESIDE it (never centred above, which reads as a snow globe).
    `contents` are items authored in the tin's local frame: x in [-500, 500] across the
    rim, y = 0 on the back rim line, negative is up. They are auto-scaled to the rim."""
    a = tin_anchors(p)
    cx, rim = a['rim_center']
    rx, ry, depth = a['rx'], a['ry'], a['height']
    body_c = g(p, 'color', '#2f5e86')
    band_c = g(p, 'band', '#e9dcbc')
    motif_c = g(p, 'motif', '#b8352a')
    metal = g(p, 'metal', '#c9cfcc')
    # table contact shadow
    S.darken(blur(M().oval(cx + rx * 0.15, rim + depth + ry * 0.4, rx * 1.15, ry * 1.1).get(), 40), 0.45)
    # lid leaning beside, partly behind
    if g(p, 'lid', True):
        side = g(p, 'lid_side', 1)
        # leaning against the wall behind, turned ~50 deg: a clearly round lid, not a sliver
        lx, ly = cx + side * rx * 0.72, rim - rx * 0.42
        lr = rx * 0.82
        ax = 0.64
        lid = M().oval(lx, ly, lr * ax, lr, side * 10).get()
        S.paper(lid, body_c, h=12, thick=8)
        S.ink(np.clip(lid - M().oval(lx, ly, lr * ax * 0.9, lr * 0.9, side * 10).get(), 0, 1), metal, 0.95)
        S.ink(np.clip(M().oval(lx, ly, lr * ax * 0.8, lr * 0.8, side * 10).get() - M().oval(lx, ly, lr * ax * 0.76, lr * 0.76, side * 10).get(), 0, 1), '#ffffff', 0.35)
        fl = M()
        for k in range(10):
            t = k / 10 * 2 * np.pi
            px_, py_ = lx + np.cos(t) * lr * ax * 0.6, ly + np.sin(t) * lr * 0.6
            for j in range(5):
                u_ = j / 5 * 2 * np.pi
                fl.ell(px_ + np.cos(u_) * 11, py_ + np.sin(u_) * 11, 8, 8)
        S.ink(fl.get(), motif_c, 0.95)
        S.ink(M().oval(lx, ly, lr * ax * 0.32, lr * 0.32, side * 10).get(), band_c, 0.85)
    # inside: back wall (darker metal, lit gradient)
    inside = M().oval(cx, rim, rx, ry).get()
    WX, WY = world_grid()
    shade = np.clip((WY - (rim - ry)) / (2 * ry), 0, 1)
    S.paper(inside, '#3c4442', h=0, thick=0, flat=True)
    S.img = S.img * (1 - (inside * (1 - shade) * 0.5)[..., None]) + (hexc('#8f9895') * (inside * (1 - shade) * 0.5)[..., None])
    S.ink(M().arc(cx, rim, rx, ry, 180, 360, 16).get(), metal)  # back rim
    # contents in local frame
    items = g(p, 'contents', [])
    if items:
        scale = rx / 500
        push(scale, cx, rim)
        S.begin_capture()
        ctx['render_items'](S, items, ctx)
        cov = S.end_capture()
        pop()
        ys, xs = np.nonzero(cov > 0.3)
        rim_w_px = 2 * LZ(rx)
        top_px = LZ(rx) * 0
        if len(xs):
            S.notes.append({'kind': 'container_fill', 'width_ratio': float((xs.max() - xs.min()) / rim_w_px),
                            'height_ratio': float((ys.max() - ys.min()) / rim_w_px), 'who': p.get('id', 'tin')})
        else:
            S.notes.append({'kind': 'container_fill', 'width_ratio': 0.0, 'height_ratio': 0.0, 'who': p.get('id', 'tin')})
    # front body (cylinder) with bottom ellipse; hides the contents' lower parts
    body = np.clip(M().rr(cx - rx, rim, cx + rx, rim + depth).oval(cx, rim + depth, rx, ry).get() - M().oval(cx, rim, rx, ry).get(), 0, 1)
    S.paper(body, body_c, h=10, thick=4)
    u = np.clip((WX - cx) / rx, -1, 1)
    cyl = (1 - 0.45 * np.abs(u) ** 2.2)
    S.img = S.img * (1 - body[..., None]) + S.img * cyl[..., None] * body[..., None]
    band = M().rr(cx - rx, rim + depth * 0.32, cx + rx, rim + depth * 0.72).get() * body
    S.ink(band, band_c)
    fl = M()
    nfl = int(rx / 52)
    for i in range(-nfl, nfl + 1):
        fx = cx + i * rx / (nfl + 0.5)
        fy = rim + depth * 0.52
        for k in range(5):
            t = k / 5 * 2 * np.pi
            fl.ell(fx + np.cos(t) * 16, fy + np.sin(t) * 16, 12, 12)
    S.ink(fl.get() * band, motif_c, 0.95)
    leaves = M()
    for i in range(-nfl, nfl):
        fx = cx + (i + 0.5) * rx / (nfl + 0.5)
        leaves.oval(fx, rim + depth * 0.52, 22, 8, 30)
    S.ink(leaves.get() * band, '#5c8f6e', 0.9)
    for yy in (rim + depth * 0.22, rim + depth * 0.82):
        S.ink(M().rr(cx - rx, yy, cx + rx, yy + 7).get() * body, '#ffffff', 0.35)
        S.ink(M().rr(cx - rx, yy + 7, cx + rx, yy + 13).get() * body, '#000000', 0.25)
    spec = np.exp(-((u + 0.55) / 0.07) ** 2) + 0.6 * np.exp(-((u - 0.62) / 0.05) ** 2)
    S.img = S.img + (spec * body * 0.38)[..., None]
    S.ink(M().arc(cx, rim, rx, ry, 0, 180, 18).get(), metal)  # front rolled lip
    S.ink(M().arc(cx, rim + 4, rx * 0.98, ry * 0.96, 10, 170, 5).get(), '#ffffff', 0.55)
import props_more  # noqa: E402,F401  (extra set pieces register themselves)
