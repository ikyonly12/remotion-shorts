"""Generic paper-doll rig driven ONLY by appearance data (bible.json `appearance`).

- views: front | 3q | side | back, `facing` +1 (toward screen right) / -1
- arms: presets (angles) or IK targets; legs: standing / seated / IK targets (pedals)
- hands: palm + 4 separate fingers + thumb, poses open|rest|grip|point|wave|fist,
  drawn in two layers so a held prop sits between fingers (behind) and thumb (front)
- hair styles, headwear, tops, bottoms, accessories are data-selected parts
- mask_only mode renders the same rig as a silhouette (ground shadow, honest shadow)
Nothing here knows any character: every colour and style comes from `ap`.
"""
import numpy as np
from paper import M, hexc, LZ, world_grid as paper_world_grid

BODY = {
    'elder': dict(head=150, neck=60, sh=700, hip=400, shw=108, hipw=136, upper=165, fore=150, thigh=200, shin=230, arm_r=30, leg_r=36),
    'adult': dict(head=128, neck=56, sh=800, hip=470, shw=118, hipw=112, upper=190, fore=175, thigh=230, shin=240, arm_r=30, leg_r=36),
    'kid': dict(head=150, neck=40, sh=540, hip=320, shw=96, hipw=98, upper=130, fore=120, thigh=150, shin=170, arm_r=26, leg_r=30),
}
ARM_PRESETS = {
    'down': (12, -8), 'hold': (22, -118), 'offer': (30, -140), 'wave': (130, 30), 'point': (80, 6),
    'write': (35, -100), 'cover_face': (24, -165), 'reach': (60, -20), 'hip': (48, -112), 'lap': (14, -70),
}
HAND_FOR_ARM = {'down': 'rest', 'hold': 'grip', 'offer': 'grip', 'wave': 'wave', 'point': 'point', 'write': 'grip',
                'cover_face': 'open', 'reach': 'open', 'hip': 'fist', 'lap': 'rest'}
VIEWS = ('front', '3q', 'side', 'back')
EXPRESSIONS = ('neutral', 'smile', 'happy', 'sad', 'hope', 'surprised', 'longing')


class ScenePainter:
    mask_only = False

    def __init__(self, S):
        self.S = S
        self.clip = None    # while set (the head), no part casts a shadow onto this area
        self.shield = False  # while True (the head), every part is shielded from glow/bloom as one unit

    def part(self, m, c, h=3.0, **kw):
        if self.clip is not None:
            kw.setdefault('shadow_clip', self.clip)
        if self.shield:     # the face alone was shielded before: glow washed the hair next to it and left a grey "shadow" patch
            self.S.mark_readable(np.clip(m, 0, 1) * 0.9)
        self.S.paper(m, c, h=h, **kw)

    def ink(self, m, c, alpha=1.0):
        self.S.ink(m, c, alpha)


class MaskPainter:
    mask_only = True

    def __init__(self, shape):
        self.sil = np.zeros(shape, np.float32)

    def part(self, m, c, h=3.0, **kw):
        np.maximum(self.sil, m, out=self.sil)

    def ink(self, m, c, alpha=1.0):
        pass


def _u(v):
    v = np.asarray(v, np.float64)
    n = np.hypot(*v)
    return v / n if n > 1e-9 else np.array([0.0, 1.0])


def _rot(d, n, deg):
    a = np.radians(deg)
    return d * np.cos(a) + n * np.sin(a)


def ik(S, T, l1, l2, bend):
    S, T = np.asarray(S, float), np.asarray(T, float)
    v = T - S
    d = float(np.clip(np.hypot(*v), abs(l1 - l2) + 1e-3, l1 + l2 - 1e-3))
    u = _u(v)
    a = (l1 ** 2 - l2 ** 2 + d ** 2) / (2 * d)
    h = np.sqrt(max(l1 ** 2 - a ** 2, 0))
    E = S + u * a + bend * h * np.array([-u[1], u[0]])
    return E, S + u * d


# ------------------------------------------------------------------ hands
def hand(pt, wrist, d, pose, s, skin, layer, thumb_toward, elder=False):
    d = _u(d)
    n = np.array([-d[1], d[0]])
    if np.dot(n, thumb_toward) < 0:
        n = -n
    pr = 24 * s
    w = np.asarray(wrist, float)
    c = w + d * pr * 0.8
    ang = np.degrees(np.arctan2(d[1], d[0]))
    detail = LZ(pr) > 9
    if layer in ('back', 'both'):
        pt.part(M().oval(c[0], c[1], pr * 1.02, pr * 0.95, ang).get(), skin, h=2.5, thick=1.5)
        offs = (0.52, 0.17, -0.18, -0.52)
        lens = (1.0, 1.12, 1.04, 0.82)
        spread = (12, 4, -4, -12)
        mult = {'open': (1.15, 1.0), 'wave': (1.15, 2.0), 'rest': (0.82, 0.3), 'grip': (0.62, 0.2), 'fist': (0.36, 0.0), 'point': (1.0, 0.0)}[pose]
        for i, (o, ln, sp) in enumerate(zip(offs, lens, spread)):
            base = c + d * pr * 0.7 + n * o * pr
            L = ln * pr * mult[0]
            if pose == 'point':
                L = pr * (1.35 if i == 0 else 0.42)
            tip = base + _rot(d, n, sp * mult[1]) * L
            pt.part(M().cap(tuple(base), tuple(tip), pr * 0.26).get(), skin, h=1.6, thick=1.2, shadow=0.45)
            if detail and not pt.mask_only:
                pt.ink(M().ell(*(tip - _rot(d, n, sp * mult[1]) * pr * 0.1), pr * 0.12, pr * 0.1).get(), '#f3dcc6', 0.8)
                if elder:
                    k = base + (tip - base) * 0.5
                    pt.ink(M().arc(k[0], k[1], pr * 0.2, pr * 0.1, ang + 60, ang + 120, max(1.5, pr * 0.06)).get(), '#b98660', 0.7)
    if layer in ('front', 'both'):
        base = c + n * pr * 0.72 - d * pr * 0.05
        td = _rot(d, n, 50 if pose in ('open', 'wave', 'point') else 22)
        tip = base + td * pr * 0.95
        pt.part(M().cap(tuple(base), tuple(tip), pr * 0.3).get(), skin, h=2.8, thick=1.5)
        if detail and not pt.mask_only:
            pt.ink(M().ell(*(tip - td * pr * 0.1), pr * 0.13, pr * 0.11).get(), '#f3dcc6', 0.8)


# ------------------------------------------------------------------ actor
def hip_height(B, foot, seated, seat_y=None):
    """Seated on a real seat: the hip sits ON the seat (seat_y). Without a seat the hip is
    derived from the legs (only for previews; storyboards must bind a seat, see SEATED_NO_SEAT)."""
    if seated and seat_y is not None:
        return seat_y
    return foot - (B['shin'] + B['leg_r'] if seated else B['hip'])


def actor(S, ap, x, foot, s=1.0, view='front', facing=1, arms='down', expr='neutral', look=0.0, seated=False,
          targets=None, leg_targets=None, hand_poses=None, hold_draw=None, head_drop=0.0, ground=True, name='actor',
          painter=None, seat_y=None, mouth=None, blink=None):
    """Draw (or, with a MaskPainter, silhouette) one character. Returns anchors."""
    if view not in VIEWS:
        raise ValueError(f'[RIG_VIEW] "{view}" FIX: one of {VIEWS}')
    if expr not in EXPRESSIONS:
        raise ValueError(f'[RIG_EXPR] "{expr}" FIX: one of {EXPRESSIONS}')
    body_type = ap.get('body', 'adult')
    B = {k: v * s for k, v in BODY[body_type].items()}
    elder = body_type == 'elder'
    f = 1 if facing >= 0 else -1
    wf = {'front': 1.0, '3q': 0.84, 'side': 0.58, 'back': 1.0}[view]
    skin = ap['skin']
    hair = ap.get('hair') or {}
    top = ap.get('top') or {'style': 'kaos', 'color': '#888888'}
    bottom = ap.get('bottom') or {'style': 'pants', 'color': '#555555'}
    shoes = (ap.get('shoes') or {}).get('color', '#5a3a22')
    acc = set(ap.get('accessory') or [])
    headwear = ap.get('headwear')

    # ---- skeleton
    hip_y = hip_height(B, foot, seated, seat_y)
    sh_y = hip_y - (B['sh'] - B['hip']) + head_drop * 0.25 * B['head']
    cx = x + (f * 0.08 * B['shw'] if view == '3q' else 0)
    lean = f * head_drop * 0.4 * B['head'] if view in ('side', '3q') else 0
    hc = np.array([cx + lean, sh_y - B['neck'] - B['head'] * 0.8 + head_drop * 0.5 * B['head']])
    r = B['head']
    if view == 'side':
        shL = shR = np.array([x + f * 0.05 * B['shw'], sh_y + B['arm_r']])
        shL = shL - np.array([f * 14 * s, 0])
    else:
        shL = np.array([cx - B['shw'] * wf, sh_y + B['arm_r']])
        shR = np.array([cx + B['shw'] * wf, sh_y + B['arm_r']])
    far = None if view in ('front', 'back') else ('R' if f > 0 else 'L')

    arms = {'L': arms, 'R': arms} if isinstance(arms, str) else {'L': 'down', 'R': 'down', **(arms or {})}
    targets = targets or {}
    hand_poses = hand_poses or {}
    joints = {}
    for side, S0 in (('L', shL), ('R', shR)):
        if side in targets and targets[side] is not None:
            sg = -1 if side == 'L' else 1
            bend = (1 if side == 'L' else -1) if view in ('front', 'back', '3q') else (1 if f < 0 else -1)
            T = np.asarray(targets[side], float)
            # something held IN FRONT of the body: the upper arm hangs along the side and the
            # forearm comes forward (foreshortened). Plain 2D IK would push the elbows out
            # sideways like hands-on-hips.
            hang = S0 + np.array([sg * 0.22 * B['upper'], 0.95 * B['upper']])
            dh = float(np.hypot(*(T - hang)))
            if view != 'side' and T[1] > S0[1] + 0.5 * B['upper'] and dh <= B['fore'] * 1.02:
                E, Wr = hang, T
            else:
                E, Wr = ik(S0, T, B['upper'], B['fore'], bend)
            pose_name = hand_poses.get(side, 'grip')
        else:
            a, e = ARM_PRESETS[arms[side]]
            sg = (-1 if side == 'L' else 1) if view in ('front', 'back', '3q') else f
            d1 = np.array([sg * np.sin(np.radians(a)), np.cos(np.radians(a))])
            d2 = np.array([sg * np.sin(np.radians(a + e)), np.cos(np.radians(a + e))])
            E = S0 + d1 * B['upper']
            Wr = E + d2 * B['fore']
            pose_name = hand_poses.get(side, HAND_FOR_ARM[arms[side]])
        joints[side] = (S0, E, Wr, pose_name)

    pt = painter or ScenePainter(S)
    if not pt.mask_only and ground:
        mp = MaskPainter(S.img.shape[:2])
        actor(S, ap, x, foot, s, view, facing, arms, expr, look, seated, targets, leg_targets, hand_poses, None, head_drop,
              ground=False, name=name, painter=mp, seat_y=seat_y)
        S.ground_shadow(mp.sil, foot, amt=0.58)
        S.contact(x, foot - 4, B['hipw'] * 1.05, 16 * s)

    def draw_arm(side, hand_layer):
        S0, E, Wr, pose_name = joints[side]
        col = top['color']
        pt.part(M().cap(tuple(S0), tuple(E), B['arm_r']).cap(tuple(E), tuple(Wr), B['arm_r'] * 0.92).get(), col, h=3.5)
        if not pt.mask_only:
            cuff = Wr - _u(Wr - E) * B['arm_r'] * 0.5
            pt.ink(M().cap(tuple(cuff), tuple(Wr), B['arm_r'] * 0.95).get(), top.get('accent', col), 0.35)
        toward = np.array([cx, sh_y + 200 * s]) - Wr
        if view == 'side':
            toward = np.array([0, -1.0])
        hand(pt, Wr, Wr - E, pose_name, s * (1.1 if elder else 1.0), skin, hand_layer, toward, elder)

    # ---- legs / skirts (bottom)
    def draw_bottom():
        bc, bs = bottom['color'], bottom['style']
        accent = bottom.get('accent', '#d9a86a')
        if seated and view == '3q':
            # thighs come toward the camera (foreshortened lap), shins fall straight down,
            # two feet side by side: reads as sitting, never as one diagonal leg
            kc = cx + f * B['thigh'] * 0.42
            kw = B['hipw'] * 1.0 * wf
            lap = M().poly([(cx - B['hipw'] * 1.1 * wf, hip_y - 16 * s), (cx + B['hipw'] * 1.1 * wf, hip_y - 16 * s),
                            (kc + kw * 1.05, hip_y + 70 * s), (kc - kw * 1.05, hip_y + 70 * s)]).get()
            lap = np.maximum(lap, M().rr(kc - kw * 1.05, hip_y + 20 * s, kc + kw * 1.05, hip_y + 120 * s, 40 * s).get())
            if bs in ('jarik', 'sarung'):
                m = np.maximum(lap, M().poly([(kc - kw, hip_y + 90 * s), (kc + kw, hip_y + 90 * s), (kc + kw * 0.92, foot - 30 * s), (kc - kw * 0.92, foot - 30 * s)]).get())
                pt.part(m, bc, h=3)
                if not pt.mask_only:
                    pattern(pt, m, bs, accent, s, cx, hip_y)
                    pt.ink(M().line([(kc - f * kw * 0.1, hip_y + 110 * s), (kc - f * kw * 0.05, foot - 40 * s)], 4 * s).get(), '#000000', 0.18)
            else:
                for sx_ in (-1, 1):
                    k = (kc + sx_ * kw * 0.5, hip_y + 80 * s)
                    pt.part(M().cap(k, (k[0], foot - 30 * s), B['leg_r'] * (1 if bs == 'pants' else 0.62)).get(), bc if bs == 'pants' else skin, h=3)
                pt.part(lap, bc, h=3)
            pt.part(M().oval(kc - 46 * s * wf + f * 10 * s, foot - 16 * s, 44 * s, 18 * s).oval(kc + 46 * s * wf + f * 10 * s, foot - 16 * s, 44 * s, 18 * s).get(), shoes, h=3)
            return
        if seated and view == 'side':
            fore = 1.0
            knee = np.array([x + f * B['thigh'] * fore, hip_y + 12 * s])
            ft = np.array([knee[0] + f * 10 * s, foot - 18 * s])
            if leg_targets:
                hipp = np.array([x, hip_y])
                knee, ft = ik(hipp, leg_targets.get('near', ft), B['thigh'], B['shin'], -f)
            for kk, ff, dd in ((knee - np.array([f * 18 * s, 0]), ft - np.array([f * 18 * s, 0]), 0.0), (knee, ft, 1.0)):
                if bs in ('pants',):
                    pt.part(M().cap((x, hip_y), tuple(kk), B['leg_r']).cap(tuple(kk), tuple(ff), B['leg_r'] * 0.9).get(), bc, h=3)
                elif bs == 'skirt':
                    pt.part(M().cap(tuple(kk), tuple(ff), B['leg_r'] * 0.6).get(), skin, h=3)
                pt.part(M().oval(ff[0] + f * 22 * s, ff[1] + 6 * s, 44 * s, 18 * s).get(), shoes, h=3)
            if bs in ('jarik', 'sarung', 'skirt'):
                # cloth = horizontal lap (hip -> knee) + a drape falling straight from the knee:
                # an L shape, never a diagonal slab
                lo_ = (foot - 40 * s) if bs != 'skirt' else knee[1] + 60 * s
                xa, xb = sorted((x - f * 75 * s, knee[0] + f * 45 * s))
                m = M().rr(xa, hip_y - 22 * s, xb, hip_y + 78 * s, 30 * s).get()
                xc, xd = sorted((knee[0] - f * 62 * s, knee[0] + f * 45 * s))
                m = np.maximum(m, M().poly([(xc, hip_y + 30 * s), (xd, hip_y + 30 * s), (xd + f * 8 * s, lo_), (xc - f * 4 * s, lo_)]).get())
                pt.part(m, bc, h=3)
                if not pt.mask_only:
                    pattern(pt, m, bs, accent, s, x, hip_y)
            return
        if seated:
            lap = M().rr(cx - B['hipw'] * 1.2 * wf, hip_y - 14 * s, cx + B['hipw'] * 1.2 * wf, hip_y + 100 * s, 40 * s).get()
            if bs in ('jarik', 'sarung'):
                m = np.maximum(lap, M().rr(cx - B['hipw'] * 1.05 * wf, hip_y, cx + B['hipw'] * 1.05 * wf, foot - 34 * s, 30 * s).get())
                pt.part(m, bc, h=3)
                if not pt.mask_only:
                    pattern(pt, m, bs, accent, s, cx, hip_y)
            else:
                for sx_ in (-1, 1):
                    k = (cx + sx_ * B['hipw'] * 0.5 * wf, hip_y + 70 * s)
                    pt.part(M().cap(k, (k[0], foot - 30 * s), B['leg_r'] * (1 if bs == 'pants' else 0.62)).get(), bc if bs == 'pants' else skin, h=3)
                pt.part(lap, bc, h=3)
            pt.part(M().oval(cx - 50 * s * wf, foot - 16 * s, 46 * s, 19 * s).oval(cx + 50 * s * wf, foot - 16 * s, 46 * s, 19 * s).get(), shoes, h=3)
            return
        if bs in ('jarik', 'sarung'):
            hw = B['hipw'] * (wf if view != 'side' else 0.75)
            m = M().poly([(cx - hw, hip_y), (cx + hw, hip_y), (cx + hw * 0.8, foot - 30 * s), (cx - hw * 0.8, foot - 30 * s)]).get()
            pt.part(m, bc, h=3)
            if not pt.mask_only:
                pattern(pt, m, bs, accent, s, cx, hip_y)
        else:
            sep = B['hipw'] * 0.45 * (wf if view != 'side' else 0.25)
            for sx_ in (-1, 1):
                p0 = (cx + sx_ * sep, hip_y)
                p1 = (cx + sx_ * sep, foot - 28 * s)
                if bs == 'pants':
                    pt.part(M().cap(p0, p1, B['leg_r']).get(), bc, h=3)
                else:
                    pt.part(M().cap((p0[0], hip_y + 80 * s), p1, B['leg_r'] * 0.62).get(), skin, h=3)
            if bs == 'skirt':
                hw = B['hipw'] * 1.15 * (wf if view != 'side' else 0.8)
                pt.part(M().poly([(cx - hw * 0.85, hip_y - 10 * s), (cx + hw * 0.85, hip_y - 10 * s), (cx + hw * 1.1, hip_y + 150 * s), (cx - hw * 1.1, hip_y + 150 * s)]).get(), bc, h=3.5)
        fx_ = f * 18 * s if view == 'side' else 0
        sep = 52 * s * (wf if view != 'side' else 0.3)
        pt.part(M().oval(cx - sep + fx_, foot - 16 * s, 46 * s, 19 * s).oval(cx + sep + fx_, foot - 16 * s, 46 * s, 19 * s).get(), shoes, h=3)

    def draw_torso():
        st, col = top['style'], top['color']
        acc_c = top.get('accent', '#f1e2c4')
        tw = B['shw'] * (wf if view != 'side' else 0.62)
        hw = B['hipw'] * (wf if view != 'side' else 0.66) * (1.04 if st == 'kebaya' else 0.98)
        tx_ = cx if view != 'side' else x + f * 6 * s
        # torso = chest that tapers to a waist, rounded shoulders: never a flat slab
        wy = sh_y + (hip_y - sh_y) * 0.62
        ww = min(tw, hw) * 0.9
        m = M().poly([(tx_ - tw, sh_y + 10 * s), (tx_ + tw, sh_y + 10 * s), (tx_ + ww, wy), (tx_ + hw + 4 * s, hip_y + 34 * s),
                      (tx_ - hw - 4 * s, hip_y + 34 * s), (tx_ - ww, wy)]).get()
        m = np.maximum(m, M().rr(tx_ - tw * 0.9, sh_y - 6 * s, tx_ + tw * 0.9, sh_y + 60 * s, 30 * s).get())
        if view != 'side':
            m = np.maximum(m, M().oval(tx_ - tw * 0.86, sh_y + 28 * s, B['arm_r'] * 1.3, B['arm_r'] * 1.1).oval(tx_ + tw * 0.86, sh_y + 28 * s, B['arm_r'] * 1.3, B['arm_r'] * 1.1).get())
        pt.part(M().rr(hc[0] - 34 * s, sh_y - B['neck'] - 20 * s, hc[0] + 34 * s, sh_y + 14 * s, 10 * s).get(), skin, h=2)
        pt.part(m, col, h=4)
        if not pt.mask_only:
            WXg, _ = paper_world_grid()
            # cylinder shading: the side away from the key light is darker
            side = np.clip((WXg - tx_) / max(tw, 1) * (1 if S is None or S.light[0] < 0 else -1), 0, 1) * m
            pt.ink(side, '#000000', 0.14)
            if st in ('shirt', 'uniform', 'kaos'):
                pt.part(M().rr(tx_ - hw - 4 * s, hip_y + 4 * s, tx_ + hw + 4 * s, hip_y + 30 * s, 6 * s).get(), top.get('belt', '#3a2a1e'), h=1.5)
        if pt.mask_only or view == 'back':
            return
        nx = tx_ + (f * tw * 0.35 if view == '3q' else (f * tw * 0.7 if view == 'side' else 0))
        if st == 'kebaya':
            v = M().poly([(nx - 58 * s * wf, sh_y + 6 * s), (nx, sh_y + 150 * s), (nx + 58 * s * wf, sh_y + 6 * s)]).get()
            pt.part(v, acc_c, h=1.5)
            lace = M()
            for i in range(9):
                t = i / 8
                lace.ell(nx - 58 * s * wf * (1 - t), sh_y + 6 * s + t * 144 * s, 8 * s, 8 * s).ell(nx + 58 * s * wf * (1 - t), sh_y + 6 * s + t * 144 * s, 8 * s, 8 * s)
            pt.ink(lace.get(), '#f4d9b8', 0.9)
            for by in (sh_y + 190 * s, sh_y + 240 * s):
                pt.part(M().ell(nx, by, 12 * s, 12 * s).get(), top.get('button', '#d9a640'), h=1.5, thick=1.5)
        elif st in ('shirt', 'uniform'):
            pt.part(M().poly([(nx - 46 * s * wf, sh_y - 4 * s), (nx, sh_y + 60 * s), (nx - 6 * s, sh_y + 4 * s)]).poly([(nx + 46 * s * wf, sh_y - 4 * s), (nx, sh_y + 60 * s), (nx + 6 * s, sh_y + 4 * s)]).get(), acc_c, h=1.5)
            for i in range(4):
                pt.ink(M().ell(nx, sh_y + 90 * s + i * 60 * s, 7 * s, 7 * s).get(), '#3a2a1a', 0.8)
            if st == 'uniform':
                for sx_ in (-1, 1):
                    pt.part(M().rr(nx + sx_ * 70 * s * wf - 30 * s, sh_y + 90 * s, nx + sx_ * 70 * s * wf + 30 * s, sh_y + 150 * s, 4 * s).get(), col, h=1.2)
        else:
            pt.ink(M().arc(nx, sh_y - 10 * s, 50 * s * wf, 40 * s, 10, 170, 8 * s).get(), acc_c, 0.8)
        if 'mailbag' in acc:
            # a satchel HANGS at the hip from a strap over the opposite shoulder (cross-body)
            side_sign = -f if view != 'front' else -1
            bx = tx_ + side_sign * (hw * (0.55 if view == 'side' else 0.95))
            top_y = hip_y - 70 * s
            bag_c = ap.get('bag_color', '#c8613a')
            strap_from = (tx_ - side_sign * tw * 0.7, sh_y + 4 * s)
            pt.part(M().line([strap_from, (bx, top_y + 6 * s)], 14 * s).get(), '#8a3a1e', h=1.5)
            pt.part(M().rr(bx - 78 * s, top_y, bx + 78 * s, top_y + 150 * s, 16 * s).get(), bag_c, h=6)
            pt.part(M().rr(bx - 80 * s, top_y - 4 * s, bx + 80 * s, top_y + 70 * s, 18 * s).get(), ap.get('bag_flap', '#b0502e'), h=3)
            pt.part(M().rr(bx - 12 * s, top_y + 54 * s, bx + 12 * s, top_y + 84 * s, 4 * s).get(), '#d9a640', h=1.5)

    def draw_head():
        pt.shield = not pt.mask_only
        try:
            _draw_head()
        finally:
            if not pt.mask_only:
                pt.clip = None
                pt.shield = False

    def _draw_head():
        hcol = hair.get('color', '#2a1608')
        hs = hair.get('style', 'short')
        rx = r * {'front': 1.0, '3q': 0.96, 'side': 0.92, 'back': 1.0}[view]
        fx = {'front': 0.0, '3q': f * 0.26 * r, 'side': f * 0.5 * r, 'back': 0.0}[view]
        # behind-head hair pieces
        if hs == 'sanggul' and view != 'back':   # from behind the bun is drawn ON the hair (below)
            bx = hc[0] - (f * 0.88 * r if view == 'side' else f * 0.3 * r if view == '3q' else 0)
            by = hc[1] - (0.5 * r if view == 'side' else 0.98 * r)
            pt.part(M().oval(bx, by, 0.46 * r, 0.36 * r).get(), hcol, h=4, thick=2.5)
            if not pt.mask_only:
                pt.ink(M().arc(bx, by, 0.3 * r, 0.2 * r, 180, 360, 3 * s).arc(bx, by + 0.08 * r, 0.36 * r, 0.24 * r, 200, 340, 3 * s).get(), '#9a9288', 0.8)
                # hairpin goes THROUGH the bun, never sticks out over the face
                if view == 'side':
                    pin = [(bx + f * 0.1 * r, by - 0.42 * r), (bx - f * 0.3 * r, by + 0.12 * r)]
                else:
                    pin = [(bx - 0.55 * r, by - 0.13 * r), (bx + 0.55 * r, by + 0.05 * r)]
                pt.part(M().line(pin, 7 * s).get(), hair.get('accent', '#8a6a3a'), h=1.5)
        if hs == 'pigtails':
            for sx_ in (-1, 1):
                if view == 'side' and sx_ == f:
                    continue
                tx_ = hc[0] + sx_ * 1.02 * r if view != 'side' else hc[0] - f * 0.7 * r
                pt.part(M().oval(tx_, hc[1] + 0.05 * r, 0.33 * r, 0.42 * r).get(), hcol, h=4)
                pt.part(M().oval(tx_, hc[1] - 0.38 * r, 0.16 * r, 0.12 * r).get(), hair.get('accent', '#e0607a'), h=2)
        if view in ('front', '3q') and not pt.mask_only:
            ex_ = hc[0] - fx * 0.2
            pt.part(M().oval(ex_ - 0.96 * rx, hc[1] + 0.15 * r, 0.16 * r, 0.2 * r).oval(ex_ + 0.96 * rx, hc[1] + 0.15 * r, 0.16 * r, 0.2 * r).get(), skin, h=2)
        head = M().oval(hc[0], hc[1], rx, r * 0.97).get()
        pt.part(head, skin, h=5, thick=3)
        # a face is never shadowed by its own hair, fringe or hat (it reads as a dirty smudge on paper):
        # from here on every head part keeps its shadow OFF the head and only casts it onto the background
        if not pt.mask_only:
            pt.clip = head
        if view == 'side':
            pt.part(M().oval(hc[0] + f * 0.97 * r, hc[1] + 0.24 * r, 0.13 * r, 0.12 * r).get(), skin, h=1.5)
        # hair cap with a curved hairline (never a flat cut)
        if view == 'back':
            # back of the head must still read as a head: ears, nape, strands, nape shadow
            pt.part(M().oval(hc[0] - 0.98 * rx, hc[1] + 0.12 * r, 0.16 * r, 0.21 * r).oval(hc[0] + 0.98 * rx, hc[1] + 0.12 * r, 0.16 * r, 0.21 * r).get(), skin, h=2)
            pt.part(M().rr(hc[0] - 0.34 * r, hc[1] + 0.5 * r, hc[0] + 0.34 * r, hc[1] + 1.05 * r, 0.1 * r).get(), skin, h=2)
            # hair covers the skull, then a curved hairline lets the nape and neck show
            hair_back = M().oval(hc[0], hc[1] - 0.1 * r, rx * 1.02, r * 0.92).get()
            hair_back = np.clip(hair_back - M().oval(hc[0], hc[1] + 1.02 * r, rx * 0.62, r * 0.5).get(), 0, 1)
            pt.part(hair_back, hcol, h=3, thick=2.5)
            if not pt.mask_only:
                st_ = M()
                # strands are combed up from the hairline toward the bun at the back of the head
                gather = (hc[0], hc[1] - (0.3 if hs == 'sanggul' else 0.2) * r)
                # combed lines sweep around the skull toward the bun (no radial "fan")
                for k in np.linspace(0.6, 1.0, 4):
                    st_.arc(gather[0], gather[1], rx * k, r * k * 1.05, 20, 160, 2.5 * s)
                    st_.arc(gather[0], gather[1] - 0.05 * r, rx * k * 0.95, r * k * 0.7, 200, 340, 2.5 * s)
                pt.ink(st_.get() * hair_back, '#000000', 0.28)
                WXg, WYg = paper_world_grid()
                nape = np.clip((WYg - (hc[1] - 0.3 * r)) / (0.8 * r), 0, 1) * hair_back
                pt.ink(nape, '#000000', 0.45)
                pt.ink(np.clip(np.abs(WXg - hc[0]) / (rx * 1.0), 0, 1) ** 2 * hair_back, '#000000', 0.25)
                pt.ink(M().oval(hc[0] - 0.3 * rx, hc[1] - 0.45 * r, 0.35 * rx, 0.2 * r, -20).get(), '#ffffff', 0.15)
                if hs == 'sanggul':
                    bun = M().oval(gather[0], gather[1], 0.5 * r, 0.4 * r).get()
                    pt.part(bun, hcol, h=5, thick=2.5)
                    tw_ = M()
                    for a0 in (0, 120, 240):
                        tw_.arc(gather[0], gather[1], 0.34 * r, 0.26 * r, a0, a0 + 100, 3 * s).arc(gather[0], gather[1], 0.18 * r, 0.13 * r, a0 + 60, a0 + 150, 3 * s)
                    pt.ink(tw_.get() * bun, '#000000', 0.3)
                    pt.part(M().line([(gather[0] - 0.62 * r, gather[1] - 0.12 * r), (gather[0] + 0.62 * r, gather[1] + 0.08 * r)], 7 * s).get(), hair.get('accent', '#8a6a3a'), h=1.5)
        else:
            face_cut = M().oval(hc[0] + fx * 0.9, hc[1] + (0.42 if hs != 'pigtails' else 0.5) * r, rx * 0.86, r * 0.84).get()
            cap = M().oval(hc[0] - fx * 0.15, hc[1] - 0.16 * r, rx * 1.06, r * 0.9).get()
            if view == 'side':
                # side: hair wraps the back of the skull down to behind the ear, not a blob
                back = M().oval(hc[0] - f * 0.42 * r, hc[1] - 0.08 * r, 0.6 * r, 0.72 * r).get()
                back = np.clip(back - M().oval(hc[0] + f * 0.05 * r, hc[1] + 0.55 * r, 0.4 * r, 0.4 * r).get(), 0, 1)
                cap = np.maximum(cap, back * M().oval(hc[0], hc[1], rx * 1.06, r * 1.04).get())
            cap = np.clip(cap - face_cut, 0, 1)
            pt.part(cap, hcol, h=3, thick=2.5)
            if not pt.mask_only:
                hl = M()
                for k in np.linspace(-0.7, 0.7, 7):
                    hl.arc(hc[0] - fx * 0.15 + k * rx * 0.5, hc[1] - 0.2 * r, rx * 0.5, r * 0.75, 200, 300, 2.5 * s)
                pt.ink(hl.get() * cap, '#000000', 0.16)
            if not pt.mask_only and hs == 'sanggul':
                px_ = hc[0] + fx * 0.6
                pt.ink(M().line([(px_, hc[1] - 0.98 * r), (px_, hc[1] - 0.45 * r)], 5 * s).get(), '#9a9288', 0.9)
                st_ = M()
                for k in (0.35, 0.6, 0.85):
                    st_.arc(px_ - k * 0.55 * r, hc[1] - 0.1 * r, k * 0.6 * r, 0.75 * r, 200, 265, 3 * s)
                    st_.arc(px_ + k * 0.55 * r, hc[1] - 0.1 * r, k * 0.6 * r, 0.75 * r, 275, 340, 3 * s)
                pt.ink(st_.get(), '#9a9288', 0.75)
        if pt.mask_only or view == 'back':
            draw_headwear(fx)
            return
        face(fx, rx)
        draw_headwear(fx)

    def face(fx, rx):
        ey = hc[1] + 0.1 * r
        lk = look * 0.1 * r
        if view == 'side':
            eyes = [(hc[0] + f * 0.55 * r, 0.8)]
        else:
            sp = 0.37 * r * (1 if view == 'front' else 0.82)
            eyes = [(hc[0] + fx - sp, 1.0 if not (view == '3q' and f < 0) else 0.78), (hc[0] + fx + sp, 1.0 if not (view == '3q' and f > 0) else 0.78)]
        line_c = '#2a1a10'
        brow_c = hair.get('color', '#2a1608') if not elder else '#8a8278'
        for ex, wsc in eyes:
            if blink:
                pt.ink(M().line([(ex - 0.12 * r * wsc, ey + 0.03 * r), (ex + 0.12 * r * wsc, ey + 0.03 * r)], 7 * s).get(), line_c)
            elif expr == 'smile':
                pt.ink(M().arc(ex, ey + 0.04 * r, 0.15 * r * wsc, 0.11 * r, 200, 340, 7 * s).get(), line_c)
            else:
                big = {'hope': 0.12, 'surprised': 0.13, 'sad': 0.085, 'neutral': 0.1, 'happy': 0.1, 'longing': 0.095}[expr]
                pt.ink(M().ell(ex + lk, ey, big * r * wsc, big * r * 1.15).get(), '#1a120c')
                pt.ink(M().ell(ex + lk + 0.035 * r, ey - 0.04 * r, 0.035 * r, 0.035 * r).get(), '#fbf6ea')
            by = ey - {'surprised': 0.36, 'hope': 0.3, 'sad': 0.27}.get(expr, 0.27) * r
            if expr == 'sad':
                d_ = 1 if ex > hc[0] + fx else -1
                pt.ink(M().line([(ex - d_ * 0.2 * r * wsc, by - 0.08 * r), (ex + d_ * 0.18 * r * wsc, by + 0.02 * r)], 6 * s).get(), brow_c)
            else:
                pt.ink(M().arc(ex, by + 0.08 * r, 0.2 * r * wsc, 0.09 * r, 200, 340, 6 * s).get(), brow_c)
            if elder:
                out = 1 if ex > hc[0] + fx else -1
                pt.ink(M().arc(ex + out * 0.32 * r * wsc, ey, 0.08 * r, 0.1 * r, 140 if out < 0 else -40, 220 if out < 0 else 40, 2.5 * s).get(), '#b98660', 0.8)
            if 'glasses' in acc:
                pt.ink(M().ring(ex, ey, 0.29 * r * wsc, 0.25 * r, 6 * s).get(), '#6b4a2e')
        if 'glasses' in acc:
            if len(eyes) == 2:
                pt.ink(M().line([(eyes[0][0] + 0.29 * r * eyes[0][1], ey - 0.02 * r), (eyes[1][0] - 0.29 * r * eyes[1][1], ey - 0.02 * r)], 5 * s).get(), '#6b4a2e')
            else:
                pt.ink(M().line([(eyes[0][0] - f * 0.29 * r, ey), (hc[0] - f * 0.1 * r, ey + 0.05 * r)], 5 * s).get(), '#6b4a2e')
        if elder:
            pt.ink(M().arc(hc[0] + fx, hc[1] - 0.4 * r, 0.25 * r * wf, 0.06 * r, 200, 340, 2.5 * s).arc(hc[0] + fx, hc[1] - 0.32 * r, 0.2 * r * wf, 0.05 * r, 200, 340, 2.5 * s).get(), '#c99a76', 0.7)
        mx = hc[0] + (fx if view != 'side' else f * 0.7 * r)
        my = hc[1] + 0.47 * r
        if view == '3q':
            pt.ink(M().ell(hc[0] + fx + f * 0.14 * r, hc[1] + 0.29 * r, 0.05 * r, 0.035 * r).get(), '#c98a66', 0.9)
        mouth_c = '#7a2a1e'
        if mouth is not None and mouth > 0.04:
            # speaking: openness 0..1 (from the word timings). Profile = a notch at the face edge.
            op = min(1.0, float(mouth))
            ow = (0.07 + 0.05 * op) * r * (0.5 if view == 'side' else 1)
            oh = (0.03 + 0.10 * op) * r
            pt.ink(M().ell(mx - (f * 0.04 * r if view == 'side' else 0), my + 0.01 * r, ow, oh).get(), mouth_c)
            if op > 0.55 and view != 'side':
                pt.ink(M().ell(mx, my + 0.01 * r + oh * 0.45, ow * 0.55, oh * 0.4).get(), '#d9746a', 0.9)
        elif expr in ('smile', 'happy'):
            pt.ink(M().arc(mx, my - 0.05 * r, 0.22 * r * wf, 0.15 * r, 20, 160, 7 * s).get(), mouth_c)
        elif expr == 'sad':
            pt.ink(M().arc(mx, my + 0.1 * r, 0.16 * r * wf, 0.1 * r, 200, 340, 6 * s).get(), mouth_c)
        elif expr in ('hope', 'surprised'):
            # in profile an open mouth is a small notch at the face edge, not a disc on the cheek
            ow = 0.08 * r * (1.3 if expr == 'surprised' else 1) * (0.45 if view == 'side' else 1)
            pt.ink(M().ell(mx - (f * 0.04 * r if view == 'side' else 0), my, ow, 0.09 * r).get(), mouth_c)
        elif expr == 'longing':
            pt.ink(M().arc(mx, my - 0.02 * r, 0.12 * r * wf, 0.06 * r, 20, 160, 5 * s).get(), mouth_c)
        else:
            pt.ink(M().line([(mx - 0.08 * r, my), (mx + 0.08 * r, my)], 5 * s).get(), mouth_c)
        if view != 'side':
            ch = 0.6 * r * (1 if view == 'front' else 0.82)
            pt.ink(M().ell(hc[0] + fx - ch, hc[1] + 0.37 * r, 0.17 * r, 0.09 * r).ell(hc[0] + fx + ch, hc[1] + 0.37 * r, 0.17 * r, 0.09 * r).get(), '#e2876a', 0.55)
        else:
            pt.ink(M().ell(hc[0] + f * 0.45 * r, hc[1] + 0.37 * r, 0.15 * r, 0.09 * r).get(), '#e2876a', 0.55)

    def draw_headwear(fx):
        if not headwear:
            return
        st, col = headwear['style'], headwear['color']
        if st == 'cap':
            # crown = dome that SITS on the skull (band at the brow line), brim attached to the band
            band_y = hc[1] - 0.3 * r
            dome = M().oval(hc[0] - fx * 0.1, band_y, 1.04 * r, 0.82 * r).get() * M().rr(hc[0] - 2 * r, hc[1] - 2.5 * r, hc[0] + 2 * r, band_y + 0.06 * r).get()
            pt.part(dome, col, h=4)
            pt.part(M().rr(hc[0] - 1.03 * r, band_y - 0.1 * r, hc[0] + 1.03 * r, band_y + 0.06 * r, 0.04 * r).get() * M().oval(hc[0], hc[1], 1.06 * r, 1.1 * r).get(), headwear.get('band', headwear.get('accent', col)), h=2)
            if view == 'side':
                pt.part(M().poly([(hc[0] + f * 0.7 * r, band_y - 0.06 * r), (hc[0] + f * 1.5 * r, band_y + 0.02 * r), (hc[0] + f * 1.45 * r, band_y + 0.12 * r), (hc[0] + f * 0.7 * r, band_y + 0.08 * r)]).get(), headwear.get('accent', col), h=3)
            elif view != 'back':
                pt.part(M().oval(hc[0] + fx * 0.8, band_y + 0.06 * r, 0.92 * r, 0.16 * r).get(), headwear.get('accent', col), h=3)
            if not pt.mask_only:
                pt.ink(M().ell(hc[0] - fx * 0.1, band_y - 0.8 * r, 0.08 * r, 0.06 * r).get(), headwear.get('accent', col), 0.9)
        elif st == 'peci':
            pt.part(M().poly([(hc[0] - 0.8 * r, hc[1] - 0.62 * r), (hc[0] + 0.8 * r, hc[1] - 0.62 * r), (hc[0] + 0.68 * r, hc[1] - 1.12 * r), (hc[0] - 0.68 * r, hc[1] - 1.12 * r)]).get(), col, h=4)
        elif st == 'caping':
            pt.part(M().poly([(hc[0] - 1.6 * r, hc[1] - 0.45 * r), (hc[0] + 1.6 * r, hc[1] - 0.45 * r), (hc[0], hc[1] - 1.35 * r)]).get(), col, h=6)

    # ---- painter's order
    held = [sd for sd in ('L', 'R') if sd in targets and targets[sd] is not None]
    if view == 'back':
        # seen from behind, whatever the hands hold is in FRONT of the body: arms + prop go
        # first, the back covers them; only what sticks out past the silhouette shows
        for sd in ('L', 'R'):
            draw_arm(sd, 'back')
        if hold_draw is not None and not pt.mask_only:
            hold_draw()
        for sd in held:   # only the thumb wraps over the prop; the arm stays behind it
            S0, E, Wr, pose_name = joints[sd]
            hand(pt, Wr, Wr - E, pose_name, s * (1.1 if elder else 1.0), skin, 'front', np.array([cx, sh_y + 200 * s]) - Wr, elder)
        draw_bottom()
        draw_torso()
        for sd in ('L', 'R'):
            if sd not in held:   # a free arm hangs at the side, over the back
                draw_arm(sd, 'both')
        draw_head()
    else:
        if far:
            draw_arm(far, 'both')
        draw_bottom()
        draw_torso()
        near_sides = [sd for sd in ('L', 'R') if sd != far]
        for sd in near_sides:
            draw_arm(sd, 'back')
        prop_cov = None
        if hold_draw is not None and not pt.mask_only:
            S.begin_capture()
            hold_draw()
            prop_cov = S.end_capture()   # outer captures (hero) saw it too: _coverage feeds all
        for sd in near_sides:
            S0, E, Wr, pose_name = joints[sd]
            toward = np.array([cx, sh_y + 200 * s]) - Wr if view != 'side' else np.array([0, -1.0])
            hand(pt, Wr, Wr - E, pose_name, s * (1.1 if elder else 1.0), skin, 'front', toward, elder)
        draw_head()

    face_mask = M().oval(hc[0], hc[1] + 0.1 * r, r * 0.8 * wf, r * 0.75).get()
    if not pt.mask_only and view != 'back':
        S.track(f'face:{name}', face_mask, 'face', who=name, expected_px=float(np.pi * LZ(r * 0.8 * wf) * LZ(r * 0.75)))
    if not pt.mask_only:
        # whole head incl. hair/bun/headwear: UI cards may not sit on it (UI_OVER_HEAD)
        head_mask = np.maximum(M().oval(hc[0], hc[1] - 0.15 * r, r * 1.1, r * 1.2).get(), M().oval(hc[0], hc[1] - 0.95 * r, r * 0.6, r * 0.45).get())
        S.track(f'head:{name}', head_mask, 'head', who=name)
        if hold_draw is not None and view != 'back' and prop_cov is not None:
            # a grip must READ: forearm + hand of each holding side must stay visible (HAND_HIDDEN)
            for sd in held:
                S0, E, Wr, _ = joints[sd]
                fm = M().cap(tuple(E + (Wr - E) * 0.3), tuple(Wr + _u(Wr - E) * 34 * s), B['arm_r']).get()
                hidden = float((prop_cov * fm).sum()) / max(float(fm.sum()), 1)
                S.notes.append({'kind': 'hand_hidden', 'who': name, 'side': sd, 'hidden': hidden})
    return {'hands': {sd: tuple(joints[sd][2]) for sd in ('L', 'R')}, 'head': (hc[0], hc[1], r), 'foot': foot,
            'top': hc[1] - r * 1.4, 'face_mask': face_mask}


def pattern(pt, m, style, accent, s, cx, top_y):
    """Printed cloth patterns, clipped to the cloth mask."""
    if style in ('jarik',):
        p = M()
        for row in range(16):
            for col in range(-7, 8):
                p.ell(cx + col * 44 * s + (row % 2) * 22 * s, top_y + 30 * s + row * 40 * s, 9 * s, 13 * s)
        pt.ink(p.get() * m, accent, 0.8)
        wv = M()
        for row in range(8):
            y = top_y + 50 * s + row * 80 * s
            wv.line([(cx - 260 * s + i * 20 * s, y + (8 * s if i % 2 else -8 * s)) for i in range(27)], 4 * s)
        pt.ink(wv.get() * m, '#3e2414', 0.7)
    elif style == 'sarung':
        p = M()
        for i in range(-12, 13):
            p.line([(cx + i * 40 * s, top_y - 100 * s), (cx + i * 40 * s, top_y + 900 * s)], 6 * s)
            p.line([(cx - 600 * s, top_y + i * 40 * s + 400 * s), (cx + 600 * s, top_y + i * 40 * s + 400 * s)], 6 * s)
        pt.ink(p.get() * m, accent, 0.5)


def shoulders(ap, x, foot, s, view='front', facing=1, seated=False, head_drop=0.0, seat_y=None):
    """Shoulder points and arm reach, so callers can keep held props within reach."""
    B = {k: v * s for k, v in BODY[ap.get('body', 'adult')].items()}
    f = 1 if facing >= 0 else -1
    wf = {'front': 1.0, '3q': 0.84, 'side': 0.58, 'back': 1.0}[view]
    hip_y = hip_height(B, foot, seated, seat_y)
    sh_y = hip_y - (B['sh'] - B['hip']) + head_drop * 0.25 * B['head']
    cx = x + (f * 0.08 * B['shw'] if view == '3q' else 0)
    if view == 'side':
        p = np.array([x + f * 0.05 * B['shw'], sh_y + B['arm_r']])
        sh = {'L': p - np.array([f * 14 * s, 0]), 'R': p}
    else:
        sh = {'L': np.array([cx - B['shw'] * wf, sh_y + B['arm_r']]), 'R': np.array([cx + B['shw'] * wf, sh_y + B['arm_r']])}
    return sh, B['upper'] + B['fore'], sh_y


def silhouette(shape, ap, x, foot, s, **kw):
    mp = MaskPainter(shape)
    actor(None, ap, x, foot, s, painter=mp, ground=False, **kw)
    return mp.sil
