"""More set pieces, loaded by props.py at its end (same `fn(S, p, ctx)` contract, no story inside).

Containers (the household object that holds a world): rantang, kotak_bekal.
Loose props: gear, alarm_clock, sandal, money, kresek, awning, kite.
Everything is cut paper: `S.paper` for lifted layers, `S.ink` for printed detail, `S.glass` for clear plastic.
"""
import numpy as np
from paper import M, hexc, blur, push, pop, LZ, W, H, world_grid
from props import prop, g, ANCHORS, tin_anchors


# ------------------------------------------------------------------ containers
def _contents(S, p, ctx, cx, rim, rx, who):
    """Author items in the container's local frame (x -500..500 across the opening, y 0 on the back rim)."""
    items = g(p, 'contents', [])
    scale = rx / 500
    if items:
        push(scale, cx, rim)
        S.begin_capture()
        ctx['render_items'](S, items, ctx)
        cov = S.end_capture()
        pop()
        ys, xs = np.nonzero(cov > 0.3)
        wpx = 2 * LZ(rx)
        S.notes.append({'kind': 'container_fill', 'width_ratio': float((xs.max() - xs.min()) / wpx) if len(xs) else 0.0,
                        'height_ratio': float((ys.max() - ys.min()) / wpx) if len(xs) else 0.0, 'who': who})
    else:
        S.notes.append({'kind': 'container_fill', 'width_ratio': 0.0, 'height_ratio': 0.0, 'who': who})


ANCHORS['rantang'] = tin_anchors


@prop('rantang')
def rantang(S, p, ctx):
    """Three-tier enamel tiffin carrier. The TOP tier is open and holds the world; the wire
    bail stands up BEHIND the scene, the two lower tiers show their rolled rims and a clasp."""
    a = tin_anchors({**p, 'depth': g(p, 'depth', 1.12)})   # taller than a tin: three tiers must read
    cx, rim = a['rim_center']
    rx, ry, depth = a['rx'], a['ry'], a['height']
    body_c = g(p, 'color', '#c9cfcc')
    band_c = g(p, 'band', '#2f5e86')
    metal = g(p, 'metal', '#dfe3e0')
    S.darken(blur(M().oval(cx + rx * 0.15, rim + depth + ry * 0.4, rx * 1.15, ry * 1.1).get(), 40), 0.45)
    # wire bail behind the opening
    bail = M()
    pts = []
    for t in np.linspace(0, np.pi, 40):
        pts.append((cx + np.cos(t) * rx * 1.04, rim - np.sin(t) * rx * 1.15))
    bail.line(pts, 12)
    S.paper(bail.get(), '#8a8f8c', h=5, thick=2)
    # inside of the top tier
    inside = M().oval(cx, rim, rx, ry).get()
    WX, WY = world_grid()
    shade = np.clip((WY - (rim - ry)) / (2 * ry), 0, 1)
    S.paper(inside, '#4a4f4c', h=0, thick=0, flat=True)
    S.img = S.img * (1 - (inside * (1 - shade) * 0.5)[..., None]) + (hexc('#9aa09c') * (inside * (1 - shade) * 0.5)[..., None])
    S.ink(M().arc(cx, rim, rx, ry, 180, 360, 16).get(), metal)
    _contents(S, p, ctx, cx, rim, rx, p.get('id', 'rantang'))
    # body: three tiers separated by rolled rims, cylindrical shading
    body = np.clip(M().rr(cx - rx, rim, cx + rx, rim + depth).oval(cx, rim + depth, rx, ry).get() - M().oval(cx, rim, rx, ry).get(), 0, 1)
    S.paper(body, body_c, h=10, thick=4)
    u = np.clip((WX - cx) / rx, -1, 1)
    cyl = (1 - 0.42 * np.abs(u) ** 2.2)
    S.img = S.img * (1 - body[..., None]) + S.img * cyl[..., None] * body[..., None]
    for k in (1, 2):
        yy = rim + depth * k / 3
        S.paper(M().rr(cx - rx * 1.03, yy - 14, cx + rx * 1.03, yy + 14, 12).get(), '#aeb4b0', h=6, thick=3)
        S.ink(M().rr(cx - rx * 1.03, yy - 14, cx + rx * 1.03, yy - 7, 6).get(), '#ffffff', 0.5)
        S.ink(M().rr(cx - rx, yy - 10, cx + rx, yy - 4).get() * body, '#ffffff', 0.55)
        S.ink(M().rr(cx - rx, yy + 6, cx + rx, yy + 12).get() * body, '#000000', 0.25)
    # painted stripes on each tier + two clasps
    for k in (0, 1, 2):
        y0 = rim + depth * (k / 3) + depth * 0.10
        S.ink(M().rr(cx - rx, y0, cx + rx, y0 + depth * 0.05).get() * body, band_c, 0.95)
    for side in (-1, 1):
        S.paper(M().rr(cx + side * rx * 0.86 - 9, rim + 6, cx + side * rx * 0.86 + 9, rim + depth - 10, 6).get() * body, '#8a8f8c', h=4)
    spec = np.exp(-((u + 0.55) / 0.07) ** 2) + 0.6 * np.exp(-((u - 0.62) / 0.05) ** 2)
    S.img = S.img + (spec * body * 0.34)[..., None]
    S.ink(M().arc(cx, rim, rx, ry, 0, 180, 18).get(), metal)


@prop('kotak_bekal')
def kotak_bekal(S, p, ctx):
    """A plastic lunch box seen from a little above, lid open and leaning back. The world sits
    in the open box; a label sticker and a clasp tab give it a real object's character."""
    a = tin_anchors({**p, 'squash': g(p, 'squash', 0.34)})
    cx, rim = a['rim_center']
    rx, ry, depth = a['rx'], a['ry'], a['height'] * 0.9
    body_c = g(p, 'color', '#3f8f9a')
    lid_c = g(p, 'lid_color', body_c)
    rimc = g(p, 'metal', '#e8f2f0')
    S.darken(blur(M().oval(cx + rx * 0.1, rim + depth + ry * 0.5, rx * 1.12, ry * 1.2).get(), 38), 0.42)
    # lid, open and tilted back behind the box
    if g(p, 'lid', True):
        lid = M().poly([(cx - rx * 0.92, rim - ry * 0.9), (cx + rx * 0.92, rim - ry * 0.9), (cx + rx * 1.0, rim - ry * 3.6), (cx - rx * 1.0, rim - ry * 3.6)]).get()
        S.paper(lid, lid_c, h=10, thick=6)
        S.ink(np.clip(lid - M().poly([(cx - rx * 0.86, rim - ry * 1.1), (cx + rx * 0.86, rim - ry * 1.1), (cx + rx * 0.93, rim - ry * 3.4), (cx - rx * 0.93, rim - ry * 3.4)]).get(), 0, 1), rimc, 0.8)
        S.ink(M().rr(cx - rx * 0.4, rim - ry * 3.0, cx + rx * 0.4, rim - ry * 2.0, 18).get(), g(p, 'motif', '#f4e3b0'), 0.9)
    # opening: rounded-rect mouth, dark inside
    mouth = M().rr(cx - rx, rim - ry, cx + rx, rim + ry, 34).get()
    S.paper(mouth, '#3b4745', h=0, thick=0, flat=True)
    WX, WY = world_grid()
    sh = np.clip((WY - (rim - ry)) / (2 * ry), 0, 1)
    S.img = S.img * (1 - (mouth * (1 - sh) * 0.45)[..., None]) + (hexc('#8fa09c') * (mouth * (1 - sh) * 0.45)[..., None])
    _contents(S, p, ctx, cx, rim, rx, p.get('id', 'kotak_bekal'))
    # front wall + thick rolled rim
    front = M().rr(cx - rx, rim + ry - 8, cx + rx, rim + ry + depth, 30).get()
    S.paper(front, body_c, h=10, thick=5)
    S.ink(np.clip(M().rr(cx - rx, rim + ry - 8, cx + rx, rim + ry + 34, 26).get() * front, 0, 1), rimc, 0.55)
    S.ink(M().rr(cx - rx * 0.34, rim + ry + depth * 0.30, cx + rx * 0.34, rim + ry + depth * 0.78, 22).get() * front, g(p, 'band', '#f4e3b0'), 0.95)
    S.ink(M().rr(cx - rx * 0.26, rim + ry + depth * 0.40, cx + rx * 0.26, rim + ry + depth * 0.48, 8).get() * front, g(p, 'motif', '#d94f3a'), 0.95)
    S.paper(M().rr(cx - 34, rim + ry - 18, cx + 34, rim + ry + 62, 14).get(), '#e8f2f0', h=5, thick=2)
    u = np.clip((WX - cx) / rx, -1, 1)
    S.img = S.img + ((np.exp(-((u + 0.7) / 0.05) ** 2)) * front * 0.3)[..., None]
    S.ink(np.clip(M().rr(cx - rx, rim - ry, cx + rx, rim + ry, 34).get() - M().rr(cx - rx + 16, rim - ry + 16, cx + rx - 16, rim + ry - 16, 24).get(), 0, 1), rimc, 0.9)


# ------------------------------------------------------------------ loose props
def _gear_poly(cx, cy, r, teeth, rot):
    pts = []
    for i in range(teeth):
        a0 = rot + i * 2 * np.pi / teeth
        da = 2 * np.pi / teeth
        for t, rr_ in ((0.0, r * 0.84), (0.18, r * 0.84), (0.30, r), (0.62, r), (0.74, r * 0.84)):
            a = a0 + t * da
            pts.append((cx + np.cos(a) * rr_, cy + np.sin(a) * rr_))
    return pts


@prop('gear')
def gear(S, p, ctx):
    """One or several cog wheels. params: x, y, r, teeth, rot (deg), color; or `cogs`: [{x,y,r,teeth,rot,color}]."""
    cogs = g(p, 'cogs', None) or [p]
    for c in cogs:
        cx, cy, r = c['x'], c['y'], g(c, 'r', 60)
        teeth = int(g(c, 'teeth', 12))
        rot = np.radians(g(c, 'rot', 0))
        col = g(c, 'color', g(p, 'color', '#c9a05a'))
        S.paper(M().poly(_gear_poly(cx, cy, r, teeth, rot)).get(), col, h=4, thick=2.5)
        S.ink(M().ring(cx, cy, r * 0.62, r * 0.62, max(3, r * 0.07)).get(), '#ffffff', 0.35)
        spokes = M()
        for k in range(4):
            a = rot + k * np.pi / 2
            spokes.line([(cx, cy), (cx + np.cos(a) * r * 0.6, cy + np.sin(a) * r * 0.6)], max(4, r * 0.12))
        S.paper(spokes.get() * (1 - M().ell(cx, cy, r * 0.62, r * 0.62).get() * 0.0), col, h=1, thick=0, flat=True)
        S.ink(M().ell(cx, cy, r * 0.2, r * 0.2).get(), '#2a2016', 0.9)


@prop('alarm_clock')
def alarm_clock(S, p, ctx):
    """Small twin-bell alarm clock. params: x, base, s, time [h, m], color."""
    cx, base, s = p['x'], p['base'], g(p, 's', 1.0)
    col = g(p, 'color', '#b9a06a')
    r = 90 * s
    cy = base - r - 24 * s
    for side in (-1, 1):
        S.paper(M().cap((cx + side * r * 0.5, base - 6 * s), (cx + side * r * 0.72, base - 30 * s), 9 * s).get(), '#6b5a3a', h=3)
        S.paper(M().ell(cx + side * r * 0.62, cy - r * 0.95, r * 0.34, r * 0.22).get(), '#d9c36a', h=4, thick=2)
    S.paper(M().cap((cx, cy - r * 1.02), (cx, cy - r * 1.28), 7 * s).get(), '#6b5a3a', h=3)
    S.paper(M().ell(cx, cy, r, r).get(), col, h=7, thick=3)
    S.paper(M().ell(cx, cy, r * 0.84, r * 0.84).get(), '#f4ecd8', h=1)
    hh, mm = g(p, 'time', [5, 5])
    a_h, a_m = np.radians((hh % 12 + mm / 60) * 30), np.radians(mm * 6)
    S.ink(M().line([(cx, cy), (cx + np.sin(a_m) * r * 0.62, cy - np.cos(a_m) * r * 0.62)], 5 * s)
          .line([(cx, cy), (cx + np.sin(a_h) * r * 0.42, cy - np.cos(a_h) * r * 0.42)], 7 * s).get(), '#2a2622')
    t = M()
    for k in range(12):
        ang = k / 12 * 2 * np.pi
        t.ell(cx + np.sin(ang) * r * 0.7, cy - np.cos(ang) * r * 0.7, 3.5 * s, 3.5 * s)
    S.ink(t.get(), '#2a2622')
    S.ink(M().ell(cx, cy, 7 * s, 7 * s).get(), '#2a2622')
    S.ink(M().line([(cx - r * 0.18, cy + r * 0.38), (cx + r * 0.18, cy + r * 0.38)], 4 * s).get(), '#8a7a52', 0.8)


@prop('sandal')
def sandal(S, p, ctx):
    """Flip-flop. params: x, y, s, rot (deg), color, worn (thin sole), broken (strap torn off), strap color."""
    cx, cy, s = p['x'], p['y'], g(p, 's', 1.0)
    rot = g(p, 'rot', 0)
    col = g(p, 'color', '#1a1a1a')
    worn = g(p, 'worn', False)
    L, Wd = 250 * s, (62 if worn else 82) * s
    a = np.radians(rot)

    def at(x, y):
        return (cx + x * np.cos(a) - y * np.sin(a), cy + x * np.sin(a) + y * np.cos(a))

    sole = M().oval(cx, cy, Wd, L, rot).get()
    S.darken(blur(M().oval(cx + 10, cy + 16, Wd, L, rot).get(), 14), 0.35)
    S.paper(sole, g(p, 'sole', '#e6d2a0' if worn else '#f0ead8'), h=(2 if worn else 5), thick=(2 if worn else 5))
    S.ink(np.clip(sole - M().oval(cx, cy, Wd * 0.82, L * 0.93, rot).get(), 0, 1), '#5a4a30', 0.7)
    S.ink(M().oval(cx, cy + L * 0.30, Wd * 0.5, L * 0.22, rot).get() * sole, '#000000', 0.12 if worn else 0.2)
    top = at(0, -L * 0.52)
    sc = g(p, 'strap', col)
    if g(p, 'broken', False):
        S.paper(M().cap(top, at(Wd * 0.7, -L * 0.2), 16 * s).get(), sc, h=3)
        S.paper(M().cap(at(Wd * 1.3, L * 0.1), at(Wd * 1.9, L * 0.34), 11 * s).get(), sc, h=2, alpha=0.9)
    else:
        S.paper(M().cap(top, at(-Wd * 0.78, -L * 0.05), 17 * s).cap(top, at(Wd * 0.78, -L * 0.05), 17 * s).get(), sc, h=5)
    S.paper(M().ell(top[0], top[1], 15 * s, 15 * s).get(), '#2a2a2a', h=2)


@prop('money')
def money(S, p, ctx):
    """Banknotes and coins. params: x, y, rot, s; `notes`: [{x,y,rot,color,w}] ; `coins`: [{x,y,r}] ; or a short `stack` count."""
    s = g(p, 's', 1.0)
    notes = g(p, 'notes', None)
    if notes is None:
        n = int(g(p, 'stack', 3))
        notes = [{'x': p['x'] + i * 14 * s, 'y': p['y'] - i * 12 * s, 'rot': g(p, 'rot', -4) + i * 5, 'color': g(p, 'color', '#7ab08a')} for i in range(n)]
    for nt in notes:
        w, h = g(nt, 'w', 250) * s, 118 * s
        col = g(nt, 'color', '#7ab08a')
        a = g(nt, 'rot', 0)
        cx, cy = nt['x'], nt['y']
        base = M().rr(cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2, 8).get()
        from paper import rotate_about
        base = rotate_about(base, cx, cy, a)
        S.paper(base, col, h=2.5, thick=1.5)
        ink = M().rr(cx - w / 2 + 8, cy - h / 2 + 8, cx + w / 2 - 8, cy + h / 2 - 8, 5).get() - M().rr(cx - w / 2 + 12, cy - h / 2 + 12, cx + w / 2 - 12, cy + h / 2 - 12, 4).get()
        det = np.clip(ink, 0, 1) + M().ell(cx - w * 0.2, cy, h * 0.28, h * 0.28).get() * 0.6 + M().rr(cx + w * 0.05, cy - h * 0.2, cx + w * 0.36, cy - h * 0.14).get() * 0.7 + M().rr(cx + w * 0.05, cy + h * 0.02, cx + w * 0.30, cy + h * 0.08).get() * 0.7
        S.ink(rotate_about(np.clip(det, 0, 1), cx, cy, a) * base, '#2f4a38', 0.55)
    for c in g(p, 'coins', []):
        r = g(c, 'r', 34) * s
        S.paper(M().ell(c['x'], c['y'], r, r * 0.92).get(), g(c, 'color', '#cfc7a8'), h=2.5, thick=3)
        S.ink(M().ring(c['x'], c['y'], r * 0.66, r * 0.6, max(2, r * 0.1)).get(), '#8a8266', 0.7)


@prop('kresek')
def kresek(S, p, ctx):
    """Clear plastic carrier bag (translucent). params: x, base, s, tint, items: [] (ids drawn inside via render_items)."""
    cx, base, s = p['x'], p['base'], g(p, 's', 1.0)
    w, h = 230 * s, 300 * s
    body = M().poly([(cx - w * 0.5, base - h), (cx + w * 0.5, base - h), (cx + w * 0.62, base - h * 0.2), (cx + w * 0.4, base), (cx - w * 0.4, base), (cx - w * 0.62, base - h * 0.2)]).get()
    inner = g(p, 'contents', [])
    if inner:
        ctx['render_items'](S, inner, ctx)
    S.darken(blur(M().oval(cx + 12 * s, base + 4 * s, w * 0.5, 18 * s).get(), 10), 0.3)
    S.glass(body, g(p, 'tint', '#e6f0ee'), 0.30)
    edge = np.clip(body - M().poly([(cx - w * 0.46, base - h + 12 * s), (cx + w * 0.46, base - h + 12 * s), (cx + w * 0.56, base - h * 0.2), (cx + w * 0.36, base - 12 * s), (cx - w * 0.36, base - 12 * s), (cx - w * 0.56, base - h * 0.2)]).get(), 0, 1)
    S.ink(edge, '#ffffff', 0.55)
    S.ink(M().line([(cx - w * 0.28, base - h * 0.82), (cx - w * 0.36, base - h * 0.28)], 7 * s).get() * body, '#ffffff', 0.5)
    hdl = M()
    for side in (-1, 1):
        hdl.arc(cx + side * w * 0.26, base - h - 36 * s, w * 0.2, 60 * s, 180, 360, 11 * s)
    S.glass(hdl.get(), g(p, 'tint', '#e6f0ee'), 0.45, spec=False)
    S.ink(hdl.get(), '#ffffff', 0.4)
    for i in range(3):
        S.ink(M().line([(cx - w * 0.4, base - h * (0.7 - i * 0.18)), (cx + w * 0.38, base - h * (0.71 - i * 0.18))], 3 * s).get() * body, '#ffffff', 0.25)


@prop('awning')
def awning(S, p, ctx):
    """Market stall canopy with scalloped edge. params: x0, x1, y (bottom of the scallops), h, colors [a, b], poles."""
    x0, x1, y, h = p['x0'], p['x1'], p['y'], g(p, 'h', 170)
    ca, cb = g(p, 'colors', ['#e8782a', '#f4e3b0'])
    n = int(g(p, 'stripes', 8))
    sw = (x1 - x0) / n
    if g(p, 'poles', True):
        for px in (x0 + 24, x1 - 24):
            S.paper(M().rr(px - 8, y, px + 8, y + g(p, 'pole_len', 520), 4).get(), '#6e4a30', h=5)
    S.darken(blur(M().rr(x0 + 10, y - 20, x1 + 10, y + 60, 20).get(), 28), 0.35)
    for i in range(n):
        xa, xb = x0 + i * sw, x0 + (i + 1) * sw
        S.paper(M().poly([(xa + 8, y - h), (xb - 8, y - h), (xb, y - 24), (xa, y - 24)]).get(), ca if i % 2 == 0 else cb, h=7, thick=3)
        S.paper(M().ell((xa + xb) / 2, y - 24, sw / 2, 30).get(), ca if i % 2 == 0 else cb, h=7, thick=3)
    S.paper(M().rr(x0 - 6, y - h - 22, x1 + 6, y - h + 8, 6).get(), g(p, 'trim', '#8a4a20'), h=8, thick=3)


@prop('kite')
def kite(S, p, ctx):
    """Diamond paper kite with spars and a tail of bows. params: x, y, s, rot (deg), color, tail (bows)."""
    cx, cy, s = p['x'], p['y'], g(p, 's', 1.0)
    a = np.radians(g(p, 'rot', 12))
    col = g(p, 'color', '#2f5e86')
    top, bot, left, right = (0, -190 * s), (0, 250 * s), (-130 * s, -20 * s), (130 * s, -20 * s)

    def at(q):
        return (cx + q[0] * np.cos(a) - q[1] * np.sin(a), cy + q[0] * np.sin(a) + q[1] * np.cos(a))

    S.paper(M().poly([at(top), at(right), at(bot), at(left)]).get(), col, h=5, thick=2)
    S.ink(M().poly([at(top), at((0, -20 * s)), at(left)]).get(), '#ffffff', 0.18)
    S.ink(M().poly([at(bot), at((0, -20 * s)), at(right)]).get(), '#000000', 0.12)
    S.ink(M().line([at(top), at(bot)], 6 * s).line([at(left), at(right)], 6 * s).get(), '#d8c8a0', 0.9)
    pts = [at((0, 250 * s))]
    for i in range(1, 22):
        t = i / 21
        pts.append(at((np.sin(t * 7) * 36 * s * (0.4 + t), 250 * s + t * 330 * s)))
    S.ink(M().line(pts, 5 * s).get(), '#6e4a30', 0.9)
    for i in range(int(g(p, 'tail', 4))):
        q = pts[3 + i * 5]
        S.paper(M().poly([(q[0] - 24 * s, q[1] - 12 * s), (q[0], q[1]), (q[0] - 24 * s, q[1] + 12 * s)]).get(), '#d94f3a' if i % 2 else '#f4e3b0', h=2)
        S.paper(M().poly([(q[0] + 24 * s, q[1] - 12 * s), (q[0], q[1]), (q[0] + 24 * s, q[1] + 12 * s)]).get(), '#d94f3a' if i % 2 else '#f4e3b0', h=2)
