"""The five scenes of 'Keep Digging'. Each scene function draws into a cairo
context at scene-local time t and returns captions + post fx for the frame."""
import math, random
import cairo
import numpy as np
from engine import *

GOLD = (1.0, 0.78, 0.36)

# =====================================================================
# SCENE 1 / 5  — THE MINE
# =====================================================================
X0, Y0, TW, TH = -700, 380, 3600, 2400


def _make_rock():
    h, w = TH // 2, TW // 2
    n = value_noise(h, w, seed=1)
    n2 = value_noise(h, w, scales=((60, 1.0), (180, 0.6), (500, 0.35)), seed=2)
    ys = (Y0 + 2 * np.arange(h))[:, None].astype(np.float32)
    strata = 0.5 + 0.5 * np.sin(ys * 0.017 + n * 7.0)
    ca = np.array([62, 54, 50], np.float32)
    cb = np.array([38, 33, 32], np.float32)
    col = cb + (ca - cb) * strata[..., None]
    col *= (0.78 + 0.45 * n2)[..., None]
    peb = (n2 > 0.80)[..., None]
    col = np.where(peb, col * 1.25, col)
    depth = np.clip((ys - 420) / 1800, 0, 1)[..., None]
    col *= (1 - 0.35 * depth)
    top = np.clip(1 - (ys - 420) / 60, 0, 1)[..., None]
    col = col * (1 - top) + np.array([70, 52, 40], np.float32) * top * (0.8 + 0.4 * n2[..., None])
    return surf_from_np(np.clip(col, 0, 255).astype(np.uint8))


ROCK = None
_r = np.random.default_rng(5)
TUN_TOP = [(x, 818 + 14 * math.sin(x * 0.013) + _r.uniform(-7, 7)) for x in range(-700, 1341, 28)]
TUN_WALL = [(1340 + _r.uniform(-5, 5), y) for y in range(842, 1101, 26)]
TUN = TUN_TOP + TUN_WALL + [(1340, 1100), (-700, 1100)]
CAV_C = (1730, 990)
CAV = []
for i in range(80):
    a = i / 80 * 6.2832
    j = 1 + 0.09 * math.sin(3 * a + 1) + 0.05 * math.sin(7 * a) + _r.uniform(-0.03, 0.03)
    x, y = CAV_C[0] + math.cos(a) * 330 * j, CAV_C[1] + math.sin(a) * 235 * j
    CAV.append((x, min(y, 1130)))
PILES = [(1555, 1131, 120, 52), (1735, 1134, 215, 108), (1915, 1131, 118, 50)]
COINS = []
for (cx, cy, rx, ry) in PILES:
    for k in range(int(rx * 0.55)):
        a = _r.uniform(0.08, 3.06)
        rr = math.sqrt(_r.uniform(0.0, 1.0))
        COINS.append((cx + math.cos(a) * rx * rr, cy - math.sin(a) * ry * rr, _r.uniform(6, 10), _r.uniform(0.85, 1.15)))
COINS.sort(key=lambda c: c[1])
GEMS = [(1640, 1080, 16), (1700, 1040, 22), (1785, 1060, 18), (1860, 1100, 14), (1520, 1105, 13),
        (1960, 1112, 12), (1745, 1095, 15), (1600, 900, 11), (1880, 880, 12), (1810, 820, 10)]
STARS = [(_r.uniform(-700, 2900), _r.uniform(-700, 400), _r.uniform(1.2, 3.2), _r.uniform(0, 6.3)) for _ in range(160)]
BEAMS = [x for x in range(-560, 1100, 330)]


def _crack_lines(seed=9):
    r = random.Random(seed)
    lines = []
    O = (1342, 975)
    for k in range(7):
        ang = r.uniform(-1.1, 1.1)
        pts = [O]
        x, y = O
        for i in range(r.randint(6, 10)):
            ang += r.uniform(-0.5, 0.5)
            L = r.uniform(9, 17)
            x, y = x + math.cos(ang) * L, y + math.sin(ang) * L
            pts.append((x, y))
        lines.append(pts)
    return lines


CRACKS = _crack_lines()


def path(ctx, pts):
    ctx.move_to(*pts[0])
    for p in pts[1:]:
        ctx.line_to(*p)
    ctx.close_path()


def draw_mine(ctx, t, crack=0.0, crack_glow=0.0, broken=None, lantern=1.0):
    global ROCK
    if ROCK is None:
        ROCK = _make_rock()
    # rock everywhere
    ctx.set_source_rgb(0.12, 0.1, 0.1)
    ctx.paint()
    ctx.save()
    ctx.translate(X0, Y0)
    ctx.scale(2, 2)
    ctx.set_source_surface(ROCK, 0, 0)
    ctx.get_source().set_filter(cairo.FILTER_GOOD)
    ctx.rectangle(0, 0, TW / 2, TH / 2)
    ctx.fill()
    ctx.restore()
    # sky
    g = cairo.LinearGradient(0, -900, 0, 420)
    g.add_color_stop_rgb(0, 0.015, 0.02, 0.05)
    g.add_color_stop_rgb(1, 0.07, 0.09, 0.16)
    ctx.set_source(g)
    ctx.rectangle(-1200, -1600, 4600, 2021)
    ctx.fill()
    for (sx, sy, sr, ph) in STARS:
        ctx.set_source_rgba(1, 1, 1, 0.35 + 0.35 * math.sin(t * 2 + ph))
        ctx.arc(sx, sy, sr, 0, 6.29)
        ctx.fill()
    ctx.set_source_rgb(0.92, 0.92, 0.86)
    ctx.arc(2050, 60, 46, 0, 6.29)
    ctx.fill()
    glow(ctx, 2050, 60, 260, (0.8, 0.85, 1), 0.22)
    # grass line + hills
    ctx.set_source_rgb(0.1, 0.13, 0.12)
    ctx.move_to(-1200, 421)
    for x in range(-1200, 3400, 40):
        ctx.line_to(x, 414 - 6 * math.sin(x * 0.031) - 3 * math.sin(x * 0.11))
    ctx.line_to(3400, 430)
    ctx.line_to(-1200, 430)
    ctx.fill()
    # tunnel interior
    ctx.save()
    path(ctx, TUN)
    ctx.clip()
    ctx.set_source_rgba(0.035, 0.03, 0.03, 0.74)
    ctx.paint()
    g = cairo.LinearGradient(0, 818, 0, 1100)
    g.add_color_stop_rgba(0, 0, 0, 0, 0.35)
    g.add_color_stop_rgba(1, 0, 0, 0, 0)
    ctx.set_source(g)
    ctx.paint()
    # wooden support beams
    for bx in BEAMS:
        for w, c in ((22, (0.07, 0.05, 0.04)), (14, (0.33, 0.22, 0.13))):
            ctx.set_line_width(w)
            ctx.set_source_rgb(*c)
            ctx.move_to(bx, 1100)
            ctx.line_to(bx, 835)
            ctx.line_to(bx + 150, 835)
            ctx.move_to(bx + 150, 835)
            ctx.line_to(bx + 150, 1100)
            ctx.stroke()
    ctx.restore()
    # floor edge
    ctx.set_source_rgb(0.24, 0.21, 0.19)
    ctx.set_line_width(5)
    ctx.move_to(-700, 1101)
    ctx.line_to(1342, 1101)
    ctx.stroke()
    # cavern
    ctx.save()
    path(ctx, CAV)
    ctx.clip()
    g = cairo.RadialGradient(1730, 1090, 20, 1730, 1050, 400)
    g.add_color_stop_rgba(0, 1.0, 0.8, 0.42, 0.95)
    g.add_color_stop_rgba(0.55, 0.62, 0.38, 0.14, 0.9)
    g.add_color_stop_rgba(1, 0.2, 0.11, 0.05, 0.92)
    ctx.set_source(g)
    ctx.paint()
    for i in range(5):  # rays
        ctx.set_source_rgba(1, 0.9, 0.6, 0.05)
        x = 1520 + i * 90
        ctx.move_to(x, 760)
        ctx.line_to(x + 40, 760)
        ctx.line_to(x + 140, 1140)
        ctx.line_to(x + 60, 1140)
        ctx.fill()
    for (cx, cy, rx, ry) in PILES:
        ctx.save()
        ctx.translate(cx, cy)
        ctx.scale(1, ry / rx)
        g = cairo.RadialGradient(-rx * 0.2, -rx * 0.6, 5, 0, 0, rx * 1.1)
        g.add_color_stop_rgb(0, 1, 0.9, 0.5)
        g.add_color_stop_rgb(1, 0.62, 0.38, 0.08)
        ctx.set_source(g)
        ctx.arc(0, 0, rx, math.pi, 2 * math.pi)
        ctx.fill()
        ctx.restore()
    for (x, y, r, s) in COINS:
        ctx.save()
        ctx.translate(x, y)
        ctx.scale(1, 0.55)
        ctx.set_source_rgb(0.42, 0.24, 0.04)
        ctx.arc(0, 0, r + 1.6, 0, 6.29)
        ctx.fill()
        ctx.set_source_rgb(min(1, 1.0 * s), min(1, 0.82 * s), min(1, 0.36 * s))
        ctx.arc(0, 0, r, 0, 6.29)
        ctx.fill()
        ctx.restore()
    for i, (x, y, s) in enumerate(GEMS):
        ctx.set_source_rgb(0.05, 0.1, 0.14)
        ctx.move_to(x, y - s * 1.25)
        ctx.line_to(x + s * 0.9, y)
        ctx.line_to(x, y + s * 1.05)
        ctx.line_to(x - s * 0.9, y)
        ctx.close_path()
        ctx.fill()
        ctx.set_source_rgb(0.55, 0.92, 1.0)
        ctx.move_to(x, y - s)
        ctx.line_to(x + s * 0.7, y)
        ctx.line_to(x, y + s * 0.8)
        ctx.line_to(x - s * 0.7, y)
        ctx.close_path()
        ctx.fill()
        ctx.set_source_rgba(1, 1, 1, 0.8)
        ctx.move_to(x, y - s)
        ctx.line_to(x + s * 0.7, y)
        ctx.line_to(x, y)
        ctx.close_path()
        ctx.fill()
        tw = max(0, math.sin(t * 2.3 + i * 1.7)) ** 6
        sparkle(ctx, x + s * 0.3, y - s * 0.5, 16 * tw + 1, tw)
    ctx.restore()
    gl = 0.30 if broken is None else 0.30 + 0.5 * math.exp(-(t - broken) * 1.5)
    glow(ctx, 1730, 1040, 560, (1.0, 0.7, 0.3), gl)
    # cracks on the wall between tunnel and cavern
    if crack > 0 and broken is None:
        for ln in CRACKS:
            n = max(2, int(len(ln) * crack))
            pts = ln[:n]
            for w, c, a in ((5, (0.03, 0.02, 0.02), 1), (2.5, (1, 0.8, 0.4), crack_glow)):
                if a <= 0:
                    continue
                ctx.set_source_rgba(*c, a)
                ctx.set_line_width(w)
                ctx.move_to(*pts[0])
                for p in pts[1:]:
                    ctx.line_to(*p)
                ctx.stroke()
        if crack_glow > 0:
            glow(ctx, 1345, 975, 160, (1, 0.75, 0.35), 0.5 * crack_glow)
    if broken is not None:
        hole = [(1328, 845), (1360, 828), (1395, 840), (1428, 822), (1440, 900), (1445, 1000),
                (1440, 1100), (1328, 1100), (1334, 1020), (1325, 940)]
        g = cairo.LinearGradient(1320, 0, 1460, 0)
        g.add_color_stop_rgb(0, 1.0, 0.86, 0.55)
        g.add_color_stop_rgb(1, 1.0, 0.76, 0.4)
        ctx.set_source(g)
        path(ctx, hole)
        ctx.fill()
        k = math.exp(-(t - broken) * 0.9)
        glow(ctx, 1385, 975, 1100, (1.0, 0.74, 0.38), 0.55 + 0.35 * k)
        ctx.save()
        ctx.set_operator(cairo.OPERATOR_SCREEN)
        for i in range(6):
            a = 0.07 + 0.03 * math.sin(t * 1.3 + i)
            ctx.set_source_rgba(1, 0.8, 0.45, a)
            y = 860 + i * 42
            ctx.move_to(1340, y)
            ctx.line_to(1340, y + 26)
            ctx.line_to(400, y + 140 + i * 30)
            ctx.line_to(400, y - 120 + i * 20)
            ctx.fill()
        ctx.restore()
    # lantern
    if lantern > 0:
        fl = 1 + 0.06 * math.sin(t * 17) + 0.04 * math.sin(t * 41)
        ctx.set_source_rgb(0.05, 0.04, 0.04)
        ctx.rectangle(1031, 1062, 26, 38)
        ctx.fill()
        ctx.set_source_rgb(1, 0.82, 0.5)
        ctx.rectangle(1035, 1068, 18, 26)
        ctx.fill()
        glow(ctx, 1044, 1080, 420, (1, 0.7, 0.36), 0.30 * fl * lantern)


S1_STRIKES = [0.45, 1.45, 2.6]
DIG_X = 1205
U_MINE = 70
MINE_MAN = Stick(U_MINE)


def floor_pickaxe(ctx, U, a=1.0, lift=None):
    # pickaxe lying on the tunnel floor
    draw_pickaxe(ctx, (DIG_X + 10, 1094), (DIG_X + 110, 1090), U, 1, a)


def cam_close(t):
    return Cam(1150 + 5 * t, 985, 2.3 + 0.03 * t)


CAM_WIDE = Cam(1530, 960, 1.05)


def s1_state(t):
    """character state for scene 1 at local time t"""
    man = dict(f=1, x=DIG_X, prop=None, pose=None, axe_floor=False)
    if t < 2.95:
        man['pose'] = dig(t, S1_STRIKES)
        man['prop'] = pickaxe_fn()
    elif t < 3.9:
        k = ease_io(seg(t, 2.95, 3.5))
        man['pose'] = mix(DIG_REST, breathe(t, SLUMP, 1.6), k)
        man['axe_floor'] = True
    elif t < 4.25:
        man['pose'] = breathe(t, SLUMP, 1.6)
        man['f'] = -1
        man['axe_floor'] = True
    else:
        d = t - 4.25
        man['f'] = -1
        man['x'] = DIG_X - 68 * d
        man['pose'] = walk(d * 0.72, A=20, arm=10, tired=0.75)
        man['axe_floor'] = True
    return man


def draw_falling_axe(ctx, t):
    # 2.95 -> 3.22 the pickaxe falls from the hands to the floor
    k = ease_in(seg(t, 2.95, 3.22), 2)
    J = joints(DIG_REST, U_MINE, 1)
    y0 = 1100 - foot_drop(DIG_REST, U_MINE)
    hx, hy = DIG_X + J['ha_f'][0], y0 + J['ha_f'][1]
    ex, ey = DIG_X + J['el_f'][0], y0 + J['el_f'][1]
    dx, dy = hx - ex, hy - ey
    L = math.hypot(dx, dy)
    a0 = (hx - dx / L * 14, hy - dy / L * 14)
    b0 = (hx + dx / L * 66, hy + dy / L * 66)
    a1, b1 = (DIG_X + 10, 1094), (DIG_X + 110, 1090)
    a = (lerp(a0[0], a1[0], k), lerp(a0[1], a1[1], k))
    b = (lerp(b0[0], b1[0], k), lerp(b0[1], b1[1], k))
    draw_pickaxe(ctx, a, b, U_MINE, 1)


def draw_mine_man(ctx, man, t, glowk=0.0):
    p = man['pose']
    x, y = MINE_MAN.place(p, man['x'], 1100, man['f'])
    MINE_MAN.shadow(ctx, man['x'], 1100)
    MINE_MAN.draw(ctx, p, x, y, man['f'], prop=man['prop'], glow=glowk)


def scene1(ctx, t, rewind=False):
    # camera
    k = ease_io(seg(t, 4.9, 7.7))
    c0 = cam_close(min(t, 4.9))
    cam = Cam(lerp(c0.cx, CAM_WIDE.cx, k), lerp(c0.cy, CAM_WIDE.cy, k), 1 / lerp(1 / c0.zoom, 1 / CAM_WIDE.zoom, k))
    sh = shake_at(t, [(s, 0.35) for s in S1_STRIKES] + [(3.22, 0.15)], amp=10)
    ctx.save()
    cam.apply(ctx, sh)
    draw_mine(ctx, t, crack=0.0)
    man = s1_state(t)
    if 2.95 <= t < 3.22:
        draw_falling_axe(ctx, t)
    elif man['axe_floor']:
        floor_pickaxe(ctx, U_MINE)
    draw_mine_man(ctx, man, t)
    for i, s in enumerate(S1_STRIKES):
        debris(ctx, t, s, (1336, 990), 12, 100 + i, floor=1100)
        sparkle(ctx, 1338, 985, 30 * (1 - seg(t, s, s + 0.15)), 1 - seg(t, s, s + 0.15), (1, 0.9, 0.7)) if t >= s else None
    dust(ctx, t, 3.22, DIG_X + 60, 1100, 7, n=8, spread=50, col=(0.5, 0.45, 0.4))
    ctx.restore()
    caps = []
    if not rewind:
        caps = [(["MOST PEOPLE", "QUIT HERE"], -1.0, 4.85, {}),
                (["HE WAS ONE SWING", "AWAY FROM GOLD"], 5.15, 9.9, {})]
    return dict(caps=caps)


# =====================================================================
# shared panel helpers (split screen)
# =====================================================================
PA, PB, PH = 420, 1010, 560


def panel(ctx, y0, fn, *a):
    ctx.save()
    ctx.rectangle(0, y0, W, PH)
    ctx.clip()
    ctx.translate(0, y0)
    fn(ctx, *a)
    ctx.restore()
    ctx.set_source_rgba(1, 1, 1, 0.10)
    ctx.set_line_width(2)
    ctx.move_to(0, y0)
    ctx.line_to(W, y0)
    ctx.move_to(0, y0 + PH)
    ctx.line_to(W, y0 + PH)
    ctx.stroke()


def label(ctx, s, y0, a=1.0, dy=0, col=(1, 1, 1)):
    if a > 0:
        text_c(ctx, s, W / 2, y0 + 58 + dy, 30, 5, col, a)


# =====================================================================
# SCENE 2 — NO RESULTS YET? (bamboo)
# =====================================================================
BURST = 6.875
U2 = 62


def _make_soil():
    n = value_noise(PH, W, scales=((10, 1), (40, 0.6), (140, 0.35)), seed=4)
    ys = np.arange(PH)[:, None] / PH
    top = np.array([62, 44, 32], np.float32)
    bot = np.array([18, 13, 11], np.float32)
    col = top + (bot - top) * ys[..., None] ** 0.8
    col = col * (0.72 + 0.55 * n[..., None])
    col = np.where((n > 0.78)[..., None], col * 1.3, col)
    return surf_from_np(np.clip(col, 0, 255).astype(np.uint8))


SOIL = None


def _make_roots(seed=3):
    r = random.Random(seed)
    segs = []  # (x0,y0,x1,y1,depth,d0,d1)

    def grow(x, y, ang, depth, dist, L):
        if depth > 7 or y > PH - 20:
            return
        n = r.randint(2, 4)
        for i in range(n):
            ang2 = ang + r.uniform(-0.35, 0.35)
            l = L * r.uniform(0.7, 1.1)
            x1, y1 = x + math.sin(ang2) * l, y + math.cos(ang2) * l
            if y1 < 70:
                y1 = 70
            segs.append((x, y, x1, y1, depth, dist, dist + l))
            x, y, dist, ang = x1, y1, dist + l, ang2 * 0.85
            if r.random() < 0.55:
                grow(x, y, ang + r.choice([-1, 1]) * r.uniform(0.5, 1.2), depth + 1, dist, L * 0.82)
    for a0 in (-1.1, -0.45, 0.0, 0.5, 1.15):
        grow(610, 74, a0, 0, 0, 46)
    mx = max(s[6] for s in segs)
    return [(a, b, c, d, e, f0 / mx, f1 / mx) for (a, b, c, d, e, f0, f1) in segs]


ROOTS = _make_roots()
HILLS = [(x, 300 - 40 * math.sin(x * 0.004 + 1) - 25 * math.sin(x * 0.013)) for x in range(0, 1101, 30)]


def sky_cycle(t):
    if t < BURST:
        return 0.5 - 0.5 * math.cos(t / 1.25 * 6.2832)
    return lerp(0.5 - 0.5 * math.cos(BURST / 1.25 * 6.2832), 0.85, ease_out(seg(t, BURST, BURST + 0.6)))


def bamboo(ctx, t, base_y, dim=1.0):
    g = back_out(seg(t, BURST, BURST + 0.85), 1.2)
    if g <= 0:
        return
    for i, (bx, hmax, ph) in enumerate(((588, 820, 0), (612, 940, 1.3), (640, 760, 2.1))):
        h = hmax * g
        sway = math.sin(t * 1.8 + ph) * 6 * g

        def X(yy):
            return bx + sway * (yy / 800) ** 1.5
        for w, c in ((24, (0.05, 0.09, 0.05)), (16, (0.36 * dim, 0.62 * dim, 0.3 * dim))):
            ctx.set_line_width(w)
            ctx.set_source_rgb(*c)
            ctx.move_to(X(0), base_y)
            for yy in range(0, int(h), 20):
                ctx.line_to(X(yy), base_y - yy)
            ctx.line_to(X(h), base_y - h)
            ctx.stroke()
        for k, yy in enumerate(range(60, int(h), 72)):
            ctx.set_source_rgb(0.05, 0.09, 0.05)
            ctx.rectangle(X(yy) - 11, base_y - yy - 3, 22, 6)
            ctx.fill()
            if yy > 160 and g > 0.3:
                s = 1 if (k + i) % 2 else -1
                lg = ease_out(seg(t, BURST + 0.25 + yy / 2500, BURST + 0.7 + yy / 2500))
                if lg > 0:
                    ctx.save()
                    ctx.translate(X(yy), base_y - yy)
                    ctx.rotate(s * (0.9 + 0.1 * math.sin(t * 2 + k)))
                    ctx.scale(lg, lg)
                    ctx.set_source_rgb(0.05, 0.09, 0.05)
                    ctx.move_to(0, 0)
                    ctx.curve_to(18, -18, 58, -12, 74, 0)
                    ctx.curve_to(58, 12, 18, 14, 0, 0)
                    ctx.fill()
                    ctx.set_source_rgb(0.42 * dim, 0.7 * dim, 0.34 * dim)
                    ctx.move_to(4, 0)
                    ctx.curve_to(20, -12, 54, -8, 66, 0)
                    ctx.curve_to(54, 8, 20, 9, 4, 0)
                    ctx.fill()
                    ctx.restore()


MAN2 = Stick(U2)


def s2_top(ctx, t):
    b = sky_cycle(t)
    g = cairo.LinearGradient(0, 0, 0, 430)
    g.add_color_stop_rgb(0, *lerpc((0.02, 0.03, 0.08), (0.2, 0.34, 0.5), b))
    g.add_color_stop_rgb(1, *lerpc((0.07, 0.09, 0.16), (0.62, 0.62, 0.6), b))
    ctx.set_source(g)
    ctx.paint()
    cyc = (t / 1.25) % 1 if t < BURST else (BURST / 1.25) % 1
    for (px, k, col) in ((cyc, 1, (1, 0.9, 0.6)), ((cyc + 0.5) % 1, -1, (0.9, 0.92, 1))):
        x = 1080 * px
        y = 430 - 330 * math.sin(math.pi * px)
        a = b if k == 1 else 1 - b
        ctx.set_source_rgba(*col, a)
        ctx.arc(x, y, 26 if k == 1 else 20, 0, 6.29)
        ctx.fill()
        glow(ctx, x, y, 160, col, 0.35 * a)
    for i in range(40):
        rx, ry = (i * 271) % 1080, (i * 137) % 300
        ctx.set_source_rgba(1, 1, 1, 0.6 * (1 - b))
        ctx.arc(rx, ry, 1.6, 0, 6.29)
        ctx.fill()
    ctx.set_source_rgb(*lerpc((0.05, 0.06, 0.1), (0.3, 0.36, 0.42), b))
    ctx.move_to(0, 430)
    for p in HILLS:
        ctx.line_to(*p)
    ctx.line_to(1080, 430)
    ctx.fill()
    # ground
    ctx.set_source_rgb(*lerpc((0.08, 0.06, 0.05), (0.22, 0.16, 0.12), b))
    ctx.rectangle(0, 430, W, PH)
    ctx.fill()
    ctx.set_source_rgb(*lerpc((0.07, 0.1, 0.07), (0.25, 0.36, 0.22), b))
    ctx.rectangle(0, 426, W, 10)
    ctx.fill()
    # mound
    ctx.set_source_rgb(*lerpc((0.12, 0.08, 0.06), (0.36, 0.25, 0.18), b))
    ctx.save()
    ctx.translate(612, 432)
    ctx.scale(1, 0.32)
    ctx.arc(0, 0, 62, math.pi, 0)
    ctx.fill()
    ctx.restore()
    bamboo(ctx, t, 432, dim=0.55 + 0.45 * b)
    debris(ctx, t, BURST, (612, 425), 18, 77, col=(0.36, 0.25, 0.18), floor=436, vx=(-260, 260), vy=(-520, -200))
    # character
    days = 1 + int(round(1824 * seg(t, 0.15, BURST - 0.2) ** 2.2))
    if t < BURST + 0.05:
        tired = seg(t, 0, BURST) * 0.6
        pose = P(lean=8 + tired * 14, head=22 + tired * 8, sa_f=66, ea_f=-14, sa_b=-8 + tired * 10, ea_b=10,
                 ha_f=6, ka_f=6, ha_b=-8, ka_b=8)
        pose = breathe(t, pose, 1.2)
        x, f = 430, 1
        tilt = 38 + 10 * math.sin(t * 5)
        prop = can_fn(tilt)
        # water drops
        J = joints(pose, U2, f)
        y = 432 - foot_drop(pose, U2)
        sx, sy = x + J['ha_f'][0] + 30, y + J['ha_f'][1] + 10
        for i in range(10):
            ph = (t * 1.6 + i / 10) % 1
            dx = 22 * ph + (i % 3) * 3
            ctx.set_source_rgba(0.6, 0.8, 1, 0.75 * (1 - ph))
            ctx.arc(sx + dx, sy + (432 - sy) * ph ** 1.6, 3.2, 0, 6.29)
            ctx.fill()
    else:
        k = seg(t, BURST + 0.05, BURST + 0.55)
        x = lerp(430, 330, ease_out(k))
        f = 1
        if k < 1:
            pose = walk(-k * 1.2, A=22, arm=30)
            pose['lean'] = -10
            pose['head'] = -20
        else:
            pose = breathe(t, LOOK_UP, 1)
        prop = None
        # dropped can
        ctx.save()
        ctx.translate(470, 424)
        ctx.rotate(1.3)
        ctx.set_source_rgb(0.06, 0.06, 0.08)
        ctx.rectangle(-15, -12, 30, 24)
        ctx.fill()
        ctx.set_source_rgb(0.35, 0.62, 0.55)
        ctx.rectangle(-12, -9, 24, 18)
        ctx.fill()
        ctx.restore()
    xx, yy = MAN2.place(pose, x, 432, f)
    MAN2.shadow(ctx, x, 432)
    MAN2.draw(ctx, pose, xx, yy, f, prop=prop)
    # counter
    text_c(ctx, f"DAY {days}", 930, 520, 30, 4, (1, 0.86, 0.5) if t >= BURST - 0.2 else (1, 1, 1), 0.95)
    label(ctx, "WHAT YOU SEE", 0)


def s2_bot(ctx, t):
    global SOIL
    if SOIL is None:
        SOIL = _make_soil()
    ctx.set_source_surface(SOIL, 0, 0)
    ctx.paint()
    b = sky_cycle(t)
    g = cairo.LinearGradient(0, 0, 0, 70)
    g.add_color_stop_rgb(0, *lerpc((0.03, 0.04, 0.09), (0.3, 0.4, 0.5), b))
    g.add_color_stop_rgb(1, *lerpc((0.06, 0.07, 0.12), (0.55, 0.58, 0.58), b))
    ctx.set_source(g)
    ctx.rectangle(0, 0, W, 70)
    ctx.fill()
    ctx.set_source_rgb(0.25, 0.36, 0.22)
    ctx.rectangle(0, 68, W, 7)
    ctx.fill()
    bamboo(ctx, t, 72)
    gr = ease_out(seg(t, 0.2, BURST), 1.6)
    pulse = math.exp(-max(0, t - BURST) * 2.2) if t >= BURST else 0
    ctx.set_line_cap(cairo.LINE_CAP_ROUND)
    tips = []
    for (x0, y0, x1, y1, dep, d0, d1) in ROOTS:
        if d0 >= gr:
            continue
        k = clamp((gr - d0) / max(d1 - d0, 1e-4))
        xe, ye = lerp(x0, x1, k), lerp(y0, y1, k)
        w = max(1.6, 9.5 * (1 - dep / 8))
        bright = 0.75 + 0.6 * pulse
        ctx.set_source_rgba(0.08, 0.05, 0.03, 0.9)
        ctx.set_line_width(w + 4)
        ctx.move_to(x0, y0)
        ctx.line_to(xe, ye)
        ctx.stroke()
        ctx.set_source_rgba(min(1, 0.95 * bright), min(1, 0.78 * bright), min(1, 0.5 * bright), 1)
        ctx.set_line_width(w)
        ctx.move_to(x0, y0)
        ctx.line_to(xe, ye)
        ctx.stroke()
        if k < 1:
            tips.append((xe, ye))
    for (x, y) in tips[::2]:
        glow(ctx, x, y, 26, (1, 0.8, 0.45), 0.6)
    if pulse > 0:
        glow(ctx, 610, 260, 620, (1, 0.75, 0.35), 0.55 * pulse)
    # seed
    ctx.set_source_rgb(0.5, 0.36, 0.2)
    ctx.arc(610, 78, 9, 0, 6.29)
    ctx.fill()
    label(ctx, "WHAT'S REALLY HAPPENING", 0)


def scene2(ctx, t):
    ctx.set_source_rgb(0, 0, 0)
    ctx.paint()
    panel(ctx, PA, s2_top, t)
    panel(ctx, PB, s2_bot, t)
    return dict(caps=[(["NO RESULTS YET?"], 0.0, 9.9, {})])


# =====================================================================
# SCENE 3 — WHAT YOU TRY / WHAT ACTUALLY WORKS
# =====================================================================
FLOOR = 1380
U3 = 60
MAN3 = Stick(U3)
STEP_W = 92.5
STEP_X = [270 + STEP_W * k for k in range(4)]
STEP_H = [112 * (k + 1) for k in range(4)]
STEP_LAND = [4.69, 5.0, 5.31, 5.63]
HOP_LAND = [6.25 + 0.625 * k for k in range(5)]
BIG = (640, 300, 560)


def box(ctx, x, y, w, h, front, top, edge=(0.06, 0.06, 0.08)):
    d = 28
    ctx.set_source_rgb(*top)
    ctx.move_to(x, y)
    ctx.line_to(x + w, y)
    ctx.line_to(x + w + d, y - d * 0.62)
    ctx.line_to(x + d, y - d * 0.62)
    ctx.close_path()
    ctx.fill()
    ctx.set_source_rgb(*[c * 0.75 for c in front])
    ctx.move_to(x + w, y)
    ctx.line_to(x + w + d, y - d * 0.62)
    ctx.line_to(x + w + d, y + h - d * 0.62)
    ctx.line_to(x + w, y + h)
    ctx.close_path()
    ctx.fill()
    g = cairo.LinearGradient(0, y, 0, y + h)
    g.add_color_stop_rgb(0, *front)
    g.add_color_stop_rgb(1, *[c * 0.7 for c in front])
    ctx.set_source(g)
    ctx.rectangle(x, y, w, h)
    ctx.fill()
    ctx.set_source_rgba(*edge, 0.9)
    ctx.set_line_width(2.5)
    ctx.rectangle(x, y, w, h)
    ctx.stroke()
    ctx.set_source_rgba(1, 1, 1, 0.18)
    ctx.move_to(x + 2, y + 1.5)
    ctx.line_to(x + w - 2, y + 1.5)
    ctx.stroke()


def s3_man(t):
    """returns pose, x, ground_y_of_feet (or hip), facing, mode"""
    X0s = 230
    if t < 0.3:
        return breathe(t, P(head=-14)), X0s, FLOOR, 1, 'feet', 0
    if t < 1.3:
        k = seg(t, 0.3, 1.3)
        x = X0s + 345 * k ** 1.25
        return run((t - 0.3) * 2.6), x, FLOOR, 1, 'feet', 0
    if t < 1.9:
        s = seg(t, 1.3, 1.9) * 0.72
        h = 270 * 4 * s * (1 - s)
        x = lerp(575, 620, seg(t, 1.3, 1.9))
        pose = mix(TUCK, P(lean=-4, head=-30, sa_f=170, ea_f=0, sa_b=160, ea_b=0, ha_f=20, ka_f=30, ha_b=-10, ka_b=40),
                   seg(t, 1.3, 1.75))
        return pose, x, FLOOR - h, 1, 'feet', 0
    if t < 2.35:
        h0 = 270 * 4 * 0.72 * 0.28
        k = seg(t, 1.9, 2.35)
        h = h0 * (1 - k ** 2)
        x = lerp(620, 585, ease_out(k))
        pose = P(lean=-24, head=-10, sa_f=150, ea_f=30, sa_b=120, ea_b=40, ha_f=40, ka_f=30, ha_b=10, ka_b=40)
        return pose, x, FLOOR - h, 1, 'feet', 0
    if t < 2.95:
        return breathe(t, SIT, 1), 585, FLOOR, 1, 'hip', 0
    if t < 3.35:
        k = ease_io(seg(t, 2.95, 3.35))
        p = mix(SIT, SLUMP, k)
        return p, 585, FLOOR, 1, ('hip' if k < 0.5 else 'feet'), 0
    if t < 4.15:
        d = t - 3.35
        return walk(d * 1.9, A=26, tired=0.4), lerp(585, 228, seg(t, 3.35, 4.15)), FLOOR, -1, 'feet', 0
    if t < 4.65:
        sh = math.sin((t - 4.15) * 16) * 6
        p = dict(HANDS_HEAD)
        p['head'] += sh
        return mix(SLUMP, p, ease_out(seg(t, 4.15, 4.35))), 228, FLOOR, 1, 'feet', 0
    if t < HOP_LAND[0] - 0.42:
        k = seg(t, 4.65, 5.7)
        look = mix(HANDS_HEAD, P(head=-20, lean=-3), ease_out(seg(t, 4.65, 4.95)))
        if t > 5.5:
            look = mix(look, CROUCH, ease_io(seg(t, 5.5, HOP_LAND[0] - 0.42)) * 0.6)
        return breathe(t, look), 228, FLOOR, 1, 'feet', 0
    # hopping up the stairs
    xs = [228] + [STEP_X[k] + STEP_W / 2 for k in range(4)] + [700]
    hs = [0] + STEP_H + [BIG[2]]
    for i, L in enumerate(HOP_LAND):
        if t < L:
            s = seg(t, L - 0.42, L)
            if s <= 0:
                p = mix(STAND, CROUCH, 0.35 + 0.25 * math.sin((t - L) * 9))
                return p, xs[i], FLOOR - hs[i], 1, 'feet', 0
            x = lerp(xs[i], xs[i + 1], s)
            h = lerp(hs[i], hs[i + 1], s) + 70 * 4 * s * (1 - s)
            p = mix(TUCK, STAND, s) if s > 0.5 else mix(CROUCH, TUCK, s * 2)
            return p, x, FLOOR - h, 1, 'feet', 0
    # on top
    d = t - HOP_LAND[-1]
    land = mix(CROUCH, STAND, ease_out(seg(d, 0, 0.2)))
    if d < 0.35:
        return land, 700, FLOOR - BIG[2], 1, 'feet', 0
    k = ease_out(seg(d, 0.35, 0.65))
    return breathe(t, mix(STAND, ARMS_UP, k)), lerp(700, 760, ease_io(seg(d, 0.2, 0.6))), FLOOR - BIG[2], 1, 'feet', k


def scene3(ctx, t):
    ctx.save()
    Cam(600, 1110, 1.3).apply(ctx)
    g = cairo.LinearGradient(0, 0, 0, FLOOR)
    g.add_color_stop_rgb(0, 0.025, 0.03, 0.045)
    g.add_color_stop_rgb(1, 0.1, 0.11, 0.14)
    ctx.set_source(g)
    ctx.paint()
    # floor
    g = cairo.LinearGradient(0, FLOOR, 0, H)
    g.add_color_stop_rgb(0, 0.2, 0.21, 0.25)
    g.add_color_stop_rgb(1, 0.04, 0.04, 0.05)
    ctx.set_source(g)
    ctx.rectangle(0, FLOOR - 18, W, H)
    ctx.fill()
    win = HOP_LAND[-1] + 0.3
    wk = ease_out(seg(t, win, win + 0.5))
    # spotlight on the goal
    ctx.save()
    ctx.set_operator(cairo.OPERATOR_SCREEN)
    g = cairo.LinearGradient(0, 0, 0, FLOOR)
    g.add_color_stop_rgba(0, 1, 0.85, 0.55, 0.16 + 0.2 * wk)
    g.add_color_stop_rgba(1, 1, 0.85, 0.55, 0.0)
    ctx.set_source(g)
    ctx.move_to(740, -100)
    ctx.line_to(860, -100)
    ctx.line_to(1000, 820)
    ctx.line_to(560, 820)
    ctx.fill()
    ctx.restore()
    glow(ctx, 820, FLOOR, 520, (0.7, 0.75, 0.9), 0.12)
    # big block + flag
    x, w, h = BIG
    box(ctx, x, FLOOR - h, w, h, (0.26, 0.28, 0.34), (0.42, 0.45, 0.52))
    fx, fy = 830, FLOOR - h - 12
    ctx.set_source_rgb(0.06, 0.06, 0.08)
    ctx.set_line_width(9)
    ctx.move_to(fx, fy)
    ctx.line_to(fx, fy - 170)
    ctx.stroke()
    ctx.set_source_rgb(0.85, 0.85, 0.9)
    ctx.set_line_width(5)
    ctx.move_to(fx, fy)
    ctx.line_to(fx, fy - 170)
    ctx.stroke()
    wv = math.sin(t * 5) * 6
    ctx.set_source_rgb(*GOLD)
    ctx.move_to(fx, fy - 170)
    ctx.curve_to(fx + 40, fy - 170 + wv, fx + 70, fy - 150 - wv, fx + 100, fy - 145)
    ctx.line_to(fx, fy - 112)
    ctx.close_path()
    ctx.fill()
    glow(ctx, fx + 40, fy - 140, 200 + 260 * wk, GOLD, 0.35 + 0.5 * wk)
    if wk > 0:
        for i in range(14):
            a = i / 14 * 6.28 + t * 0.6
            r = 80 + 180 * ease_out(seg(t, win, win + 1.2)) + 20 * math.sin(t * 3 + i)
            sparkle(ctx, fx + 40 + math.cos(a) * r, fy - 140 + math.sin(a) * r * 0.7, 10, wk * (0.5 + 0.5 * math.sin(t * 6 + i)), GOLD)
    # stairs
    for k in range(4):
        L = STEP_LAND[k]
        if t < L - 0.38:
            continue
        drop = (1 - ease_in(seg(t, L - 0.38, L), 2)) * 1300
        bounce = math.sin(seg(t, L, L + 0.25) * math.pi) * 10 * (t > L)
        box(ctx, STEP_X[k], FLOOR - STEP_H[k] - drop - bounce, STEP_W, STEP_H[k],
            (0.33, 0.36, 0.43), (0.55, 0.58, 0.66))
        dust(ctx, t, L, STEP_X[k] + STEP_W / 2, FLOOR, 30 + k, n=10, spread=90, col=(0.6, 0.62, 0.7))
    # man
    pose, x, gy, f, mode, wv = s3_man(t)
    if x < 640 and gy >= FLOOR - 1:
        MAN3.shadow(ctx, x, FLOOR)
    xx, yy = MAN3.place(pose, x, gy, f, mode)
    MAN3.draw(ctx, pose, xx, yy, f, glow=wk * 0.8)
    dust(ctx, t, 1.9, 628, FLOOR - 220, 5, n=6, spread=40)
    dust(ctx, t, 2.35, 585, FLOOR, 6, n=10, spread=70)
    for i, L in enumerate(HOP_LAND):
        dust(ctx, t, L, [STEP_X[k] + STEP_W / 2 for k in range(4)][i] if i < 4 else 700,
             FLOOR - (STEP_H + [BIG[2]])[i], 50 + i, n=6, spread=40, a0=0.25)
    ctx.restore()
    return dict(caps=[(["WHAT YOU TRY"], 0.0, 4.3, {}),
                      (["WHAT ACTUALLY WORKS"], 4.4, 9.9, {})])


# =====================================================================
# SCENE 4 — CHOOSE YOUR HARD
# =====================================================================
FLIP = 6.25
U4 = 56
MAN4 = Stick(U4)


def gy_easy(x):
    return 260 + 0.30 * x if x < 1300 else 650 + 1.1 * (x - 1300)


def gy_hard(x):
    return 470 - 0.36 * x if x < 1150 else 56 + 0.04 * (x - 1150)


def s4_top(ctx, t):
    k = seg(t, 0, 8.0)
    x = 100 + 1150 * k
    dark = smooth(seg(x, 350, 1250))
    camx, camy = x - 420, gy_easy(x) - 360
    g = cairo.LinearGradient(0, 0, 0, PH)
    g.add_color_stop_rgb(0, *lerpc((0.32, 0.5, 0.7), (0.01, 0.01, 0.02), dark))
    g.add_color_stop_rgb(1, *lerpc((0.75, 0.82, 0.8), (0.03, 0.03, 0.04), dark))
    ctx.set_source(g)
    ctx.paint()
    sun_a = 1 - dark
    glow(ctx, 860, 120, 240, (1, 0.95, 0.75), 0.7 * sun_a)
    ctx.set_source_rgba(1, 0.97, 0.85, sun_a)
    ctx.arc(860, 120, 34, 0, 6.29)
    ctx.fill()
    ctx.save()
    ctx.translate(-camx, -camy)
    # trees along the path: alive -> dead
    for i, tx in enumerate(range(160, 1500, 150)):
        d = smooth(seg(tx, 350, 1150))
        ty = gy_easy(tx) - 6
        trunk = lerpc((0.25, 0.18, 0.12), (0.06, 0.05, 0.05), d)
        ctx.set_source_rgb(*trunk)
        ctx.set_line_width(9)
        ctx.move_to(tx + 60, ty)
        ctx.line_to(tx + 60, ty - 95)
        ctx.stroke()
        if d < 0.6:
            ctx.set_source_rgba(*lerpc((0.3, 0.6, 0.32), (0.1, 0.14, 0.1), d), 1 - d * 1.2)
            ctx.arc(tx + 60, ty - 120, 46, 0, 6.29)
            ctx.fill()
        else:
            ctx.set_line_width(5)
            for s in (-1, 1):
                ctx.move_to(tx + 60, ty - 70)
                ctx.line_to(tx + 60 + s * 30, ty - 110)
            ctx.stroke()
    ctx.move_to(camx - 50, gy_easy(camx - 50))
    for xx in range(int(camx) - 50, int(camx) + 1200, 20):
        ctx.line_to(xx, gy_easy(xx))
    ctx.line_to(camx + 1200, camy + PH + 400)
    ctx.line_to(camx - 50, camy + PH + 400)
    ctx.close_path()
    ctx.set_source_rgb(*lerpc((0.32, 0.45, 0.3), (0.04, 0.04, 0.05), dark))
    ctx.fill_preserve()
    ctx.set_source_rgba(1, 1, 1, 0.12 * (1 - dark))
    ctx.set_line_width(3)
    ctx.stroke()
    if t < 8.0:
        pose = walk(t * 1.35, A=26, lean=-6, arm=26)
        pose = breathe(t, pose, 0.6)
    else:
        pose = mix(STAND, breathe(t, SLUMP, 1.5), ease_io(seg(t, 8.0, 8.6)))
    xx, yy = MAN4.place(pose, x, gy_easy(x), 1)
    MAN4.draw(ctx, pose, xx, yy, 1, alpha=1 - 0.35 * dark)
    ctx.restore()
    # creeping darkness
    g = cairo.RadialGradient(420, 330, 120, 420, 330, 700)
    g.add_color_stop_rgba(0, 0, 0, 0, 0)
    g.add_color_stop_rgba(1, 0, 0, 0, 0.9 * dark)
    ctx.set_source(g)
    ctx.paint()
    flip_label(ctx, t, "EASY NOW", "HARD LATER")


def s4_bot(ctx, t):
    k = seg(t, 0, 8.2)
    x = 100 + 1040 * k ** 0.95
    prog = smooth(seg(t, 3.5, 9.0))
    camx, camy = x - 420, gy_hard(x) - 360
    g = cairo.LinearGradient(0, 0, 0, PH)
    g.add_color_stop_rgb(0, *lerpc((0.03, 0.035, 0.07), (0.25, 0.32, 0.52), prog))
    g.add_color_stop_rgb(1, *lerpc((0.07, 0.06, 0.09), (1.0, 0.62, 0.36), prog))
    ctx.set_source(g)
    ctx.paint()
    sy = lerp(640, 150, ease_out(seg(t, 5.5, 9.4)))
    glow(ctx, 700, sy, 420, (1, 0.7, 0.4), 0.75 * prog)
    ctx.set_source_rgba(1, 0.86, 0.6, min(1, prog * 1.3))
    ctx.arc(700, sy, 44, 0, 6.29)
    ctx.fill()
    ctx.save()
    ctx.translate(-camx, -camy)
    ctx.move_to(camx - 60, gy_hard(camx - 60))
    for xx in range(int(camx) - 60, int(camx) + 1200, 20):
        ctx.line_to(xx, gy_hard(xx))
    ctx.line_to(camx + 1200, camy + PH + 600)
    ctx.line_to(camx - 60, camy + PH + 600)
    ctx.close_path()
    ctx.set_source_rgb(*lerpc((0.09, 0.09, 0.11), (0.16, 0.12, 0.13), prog))
    ctx.fill_preserve()
    ctx.set_source_rgba(1, 0.75, 0.5, 0.15 + 0.5 * prog)
    ctx.set_line_width(4)
    ctx.stroke()
    for rx in range(220, 1200, 170):  # rocks on the slope
        ry = gy_hard(rx)
        ctx.set_source_rgb(0.05, 0.05, 0.06)
        ctx.arc(rx, ry + 4, 16, math.pi, 0)
        ctx.fill()
    if t < 8.2:
        pose = walk(t * 0.95, A=21, lean=30, arm=14, tired=0.15)
        pose['head'] = -4
    else:
        pose = breathe(t, mix(STAND, ARMS_UP, ease_out(seg(t, 8.35, 8.75))))
    xx, yy = MAN4.place(pose, x, gy_hard(x), 1)
    MAN4.draw(ctx, pose, xx, yy, 1, glow=prog * 0.6)
    ctx.restore()
    flip_label(ctx, t, "HARD NOW", "EASY LATER")


def flip_label(ctx, t, a, b):
    k1 = seg(t, FLIP, FLIP + 0.18)
    k2 = ease_out(seg(t, FLIP + 0.08, FLIP + 0.36))
    if k1 < 1:
        label(ctx, a, 0, 1 - k1, -26 * k1)
    if k2 > 0:
        hl = 1 - seg(t, FLIP + 0.4, FLIP + 1.6)
        label(ctx, b, 0, k2, 26 * (1 - k2), lerpc((1, 1, 1), GOLD, hl))


def scene4(ctx, t):
    ctx.set_source_rgb(0, 0, 0)
    ctx.paint()
    panel(ctx, PA, s4_top, t)
    panel(ctx, PB, s4_bot, t)
    return dict(caps=[(["CHOOSE YOUR HARD"], 0.0, 9.9, {})])


# =====================================================================
# SCENE 5 — WHAT IF YOU DIDN'T QUIT?
# =====================================================================
S5_STRIKES = [2.5, 3.75, 5.0]
BREAK = 5.0
REW = 1.2


def scene5(ctx, t):
    if t < REW:
        st = lerp(4.6, 3.05, ease_io(seg(t, 0, REW)))
        scene1(ctx, st, rewind=True)
        # rewind glyph
        ctx.set_source_rgba(1, 1, 1, 0.85 * (0.6 + 0.4 * (int(t * 6) % 2)))
        for dx in (0, 34):
            ctx.move_to(110 + dx, 560)
            ctx.line_to(140 + dx, 540)
            ctx.line_to(140 + dx, 580)
            ctx.close_path()
            ctx.fill()
        text_c(ctx, "REWIND", 260, 572, 26, 4, (1, 1, 1), 0.85, shadow=False)
        return dict(caps=[(["WHAT IF YOU", "DIDN'T QUIT?"], 0.0, 4.95, {})], fx=dict(vhs=True))
    # camera
    k = ease_io(seg(t, BREAK + 0.25, BREAK + 2.9))
    c0 = Cam(1215, 985, 2.2 + 0.02 * min(t, BREAK))
    camw = Cam(1530, 960, 1.05)
    cam = Cam(lerp(c0.cx, camw.cx, k), lerp(c0.cy, camw.cy, k), 1 / lerp(1 / c0.zoom, 1 / camw.zoom, k))
    sh = shake_at(t, [(S5_STRIKES[0], 0.4), (S5_STRIKES[1], 0.6), (BREAK, 2.4)], amp=11, dur=0.6)
    crack = 0.0
    if t >= S5_STRIKES[0]:
        crack = 0.45 + 0.1 * seg(t, S5_STRIKES[0], S5_STRIKES[0] + 0.2)
    if t >= S5_STRIKES[1]:
        crack = 1.0
    cg = 0.3 * seg(t, S5_STRIKES[0], S5_STRIKES[0] + 0.3) + 0.7 * seg(t, S5_STRIKES[1], S5_STRIKES[1] + 0.4)
    cg *= 0.85 + 0.15 * math.sin(t * 13)
    ctx.save()
    cam.apply(ctx, sh)
    draw_mine(ctx, t, crack=crack, crack_glow=cg, broken=(BREAK if t >= BREAK else None))
    # man
    f, x, prop, glowk = 1, DIG_X, None, 0.0
    if t < 1.55:
        pose = mix(breathe(t, SLUMP, 1.4), BEND_PICK, ease_io(seg(t, REW + 0.05, 1.55)))
        floor_pickaxe(ctx, U_MINE)
    elif t < 2.0:
        pose = mix(BEND_PICK, DIG_REST, ease_io(seg(t, 1.55, 2.0)))
        prop = pickaxe_fn()
    elif t < BREAK + 0.3:
        pose = dig(t, S5_STRIKES)
        prop = pickaxe_fn()
    else:
        d = t - (BREAK + 0.3)
        prop = None
        draw_pickaxe(ctx, (DIG_X + 40, 1094), (DIG_X + 140, 1092), U_MINE, 1)
        if d < 0.7:
            pose = mix(DIG_HIT, P(lean=-8, head=-10, sa_f=120, ea_f=60, sa_b=40, ea_b=30), ease_out(seg(d, 0, 0.3)))
        elif d < 2.5:
            dd = d - 0.7
            x = DIG_X + 112 * dd
            pose = walk(dd * 0.9, A=22, arm=18, lean=0)
        else:
            x = DIG_X + 112 * 1.8
            pose = breathe(t, mix(STAND, ARMS_UP, ease_out(seg(d, 2.5, 2.9))))
        glowk = 0.9
    man = dict(f=f, x=x, prop=prop, pose=pose)
    draw_mine_man(ctx, man, t, glowk)
    for i, s in enumerate(S5_STRIKES[:2]):
        debris(ctx, t, s, (1336, 990), 14, 300 + i, floor=1100)
        if t >= s:
            sparkle(ctx, 1338, 985, 34 * (1 - seg(t, s, s + 0.15)), 1 - seg(t, s, s + 0.15), (1, 0.9, 0.7))
    debris(ctx, t, BREAK, (1385, 960), 46, 999, floor=1100, vx=(-900, 60), vy=(-700, 150), size=(6, 20), life=2.4)
    for i in range(36):  # floating gold dust
        if t > BREAK:
            r = random.Random(i)
            px = r.uniform(1100, 2000) + math.sin(t * 0.7 + i) * 20
            py = r.uniform(780, 1120) - ((t - BREAK) * r.uniform(8, 30)) % 300
            sparkle(ctx, px, py, r.uniform(3, 7), 0.5 + 0.5 * math.sin(t * 3 + i), GOLD)
    ctx.restore()
    # flash
    if t >= BREAK:
        a = math.exp(-(t - BREAK) * 4.0)
        ctx.set_source_rgba(1, 0.9, 0.7, 0.92 * a)
        ctx.paint()
    caps = [(["WHAT IF YOU", "DIDN'T QUIT?"], 0.0, 4.95, {}),
            (["YOU'RE CLOSER", "THAN YOU THINK"], BREAK + 0.45, 9.6, {}),
            (["KEEP DIGGING."], BREAK + 2.6, 9.6, dict(y=1560, size=40, col=GOLD))]
    return dict(caps=caps)


SCENES = [(0.0, 10.0, scene1), (10.0, 20.0, scene2), (20.0, 30.0, scene3),
          (30.0, 40.0, scene4), (40.0, 49.5, scene5)]
DURATION = 49.5
