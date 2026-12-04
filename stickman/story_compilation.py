"""Five-part motivational compilation (format of the second reference; all art/animation original):

 1. WHEN YOU ARE ABOUT TO GIVE UP -> THINK ABOUT HOW FAR YOU HAVE COME   (snow slope -> pull back to the whole mountain)
 2. DISCIPLINE IS: DOING IT MOTIVATED / DOING IT UNMOTIVATED            (top/bottom split morning routine)
 3. WHAT PEOPLE DON'T SEE -> WHAT PEOPLE SEE                             (juggler backstage -> on stage, pull back)
 4. THIS IS NOT FAILURE / THIS IS                                        (penalty misses vs never kicking)
 5. EXPECTATION / REALITY                                                (trophy next to you vs a mountain of blocks)

No end card.   python3 story_compilation.py [--preview] [--music path]
"""
import math
import os
import random
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from PIL import Image

import audio
from engine import (HERO, HERO_LINE, POSES, SS, W, H, Canvas, Scene, Stick, build, clamp, composite, ease,
                    ease_out, glow_layer, lerp, mix, pose, seg, walk_pose)

P = POSES
GOLD = (255, 200, 70)


# ================================================================ shared helpers
def spaced(txt):
    return "\n".join(" ".join(line) for line in txt.split("\n"))


def title(c, txt, y, t, a=0.0, b=99.0, size=28, fade=0.35):
    k = clamp((t - a) / fade) * (1 - clamp((t - b + fade) / fade))
    if k <= 0:
        return
    lines = txt.split("\n")
    for i, ln in enumerate(lines):
        c.text(W / 2, y + i * size * 1.55, " ".join(ln), size, (245, 245, 245, int(255 * k)))


def ik(a, b, l1, l2, bend=1):
    """Two-bone IK: returns the middle joint between a and b."""
    dx, dy = b[0] - a[0], b[1] - a[1]
    d = math.hypot(dx, dy)
    d = min(d, l1 + l2 - 1e-3)
    d = max(d, abs(l1 - l2) + 1e-3)
    ang = math.atan2(dy, dx)
    ca = (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)
    al = math.acos(clamp(ca, -1, 1))
    th = ang + bend * al
    return (a[0] + math.cos(th) * l1, a[1] + math.sin(th) * l1)


def bones(c, segs, head, sc, body=HERO, line=HERO_LINE):
    for pts, far in segs:
        col = tuple(int(v * 0.82) for v in body) if far else body
        c.line(pts, line, (22 + 12) * sc)
        c.line(pts, col, 22 * sc)
    hx, hy = head
    c.circle(hx, hy, (36 + 6) * sc, line)
    c.circle(hx, hy, 36 * sc, body)


def pushup(c, fx, g, k, sc=1.0, face=1):
    """Push-up drawn with IK. fx = feet x, g = ground y, k: 0 = arms straight, 1 = chest down."""
    legs = (98 + 96) * sc
    tors = 150 * 0.92 * sc
    Lb = legs + tors
    arm = (78 + 74) * sc
    hsh = lerp(arm * 0.93, arm * 0.36, k)
    dx = math.sqrt(max(1, Lb * Lb - hsh * hsh))
    sh = (fx + face * dx, g - 10 * sc - hsh)
    ft = (fx, g - 10 * sc)
    u = ((sh[0] - ft[0]) / Lb, (sh[1] - ft[1]) / Lb)
    hip = (ft[0] + u[0] * legs, ft[1] + u[1] * legs)
    kn = (ft[0] + u[0] * legs * 0.5, ft[1] + u[1] * legs * 0.5)
    neck = (sh[0] + u[0] * tors * 0.09, sh[1] + u[1] * tors * 0.09)
    head = (neck[0] + u[0] * 44 * sc + face * 0, neck[1] + u[1] * 44 * sc - 30 * sc)
    hand = (sh[0] + face * 8 * sc, g - 10 * sc)
    el = ik(sh, hand, 78 * sc, 74 * sc, bend=face)
    el2 = (el[0] - face * 12 * sc, el[1] - 4 * sc)
    hand2 = (hand[0] - face * 14 * sc, hand[1])
    c.ellipse((fx + sh[0]) / 2, g + 4 * sc, Lb * 0.6, 10 * sc, (0, 0, 0, 80))
    bones(c, [([sh, el2, hand2], True), ([ft, kn, hip], True), ([ft, kn, hip, neck], False),
              ([sh, el, hand], False)], head, sc)


def soft_light(c, x, y, rx, ry, col, a=60, layers=16):
    for i in range(layers):
        f = 1 - i / layers
        c.ellipse(x, y, rx * f, ry * f, col + (int(a / layers * 1.4),))


# ================================================================ 1. MOUNTAIN
SUMMIT = (0.0, -34000.0)
BASE_Y = 0.0


def _trail():
    rnd = random.Random(42)
    pts = [(-2600.0, -200.0)]
    y = -200.0
    side = 1
    amp = 3600
    while y > -30500:
        y -= rnd.uniform(1500, 2300)
        amp *= 0.9
        x = side * amp * rnd.uniform(0.45, 0.8) - 800 * (y / -34000)
        side *= -1
        # jitter points between switchbacks
        px, py = pts[-1]
        for j in range(1, 5):
            f = j / 5
            pts.append((lerp(px, x, f) + rnd.uniform(-160, 160), lerp(py, y, f) + rnd.uniform(-90, 90)))
        pts.append((x, y))
    end = (-1400.0, -31400.0)
    pts.append(end)
    return pts


TRAIL = _trail()
HERO_END = TRAIL[-1]
_rnd_m = random.Random(7)
FAR_PEAKS = [(-70000, 0), (-52000, -15000), (-42000, -9000), (-32000, -21000), (-20000, -9000),
             (-8000, -14000), (8000, -10000), (24000, -23000), (36000, -13000), (50000, -19000), (70000, 0)]


def _spur(xb, jit):
    pts = [SUMMIT]
    n = 16
    for i in range(1, n + 1):
        f = i / n
        x = lerp(SUMMIT[0], xb, f ** 0.9) + _rnd_m.uniform(-1, 1) * jit * math.sin(f * math.pi) * (0.4 + f)
        y = lerp(SUMMIT[1], BASE_Y, f) + _rnd_m.uniform(-300, 300) * f
        pts.append((x, y))
    return pts


SPUR_X = [-34000, -27000, -21500, -16500, -12000, -8000, -4200, -800, 3500, 7600, 12000, 17000, 23000, 30000, 36000]
SPURS = [_spur(x, 900 + abs(x) * 0.05) for x in SPUR_X]
MAIN = SPUR_X.index(3500)
FACES = []
for i in range(len(SPURS) - 1):
    poly = SPURS[i] + SPURS[i + 1][::-1]
    lit = i < MAIN
    base = (192, 202, 224) if lit else (78, 88, 114)
    var = 0.82 + 0.18 * ((i * 37) % 5) / 4
    if lit:
        var = lerp(var, 1.0, 0.4) * (0.92 + 0.08 * (i / MAIN))
    col = tuple(int(v * var) for v in base)
    FACES.append((poly, col))
RIBS = []
for i, sp in enumerate(SPURS):
    lit = i <= MAIN
    for side in (1,):
        left, right = [], []
        for j, (x, y) in enumerate(sp):
            f = j / (len(sp) - 1)
            w = 20 + 150 * f
            left.append((x - w, y))
            right.append((x + w * 0.4, y))
        RIBS.append((left[3:] + right[3:][::-1], (112, 122, 150, 150) if lit else (40, 46, 64, 170)))
# small couloirs on the faces
GULLIES = []
for i in range(60):
    f0 = _rnd_m.uniform(0.15, 0.85)
    fi = _rnd_m.randrange(0, len(SPURS) - 1)
    a_, b_ = SPURS[fi], SPURS[fi + 1]
    j = int(f0 * 16)
    x = lerp(a_[j][0], b_[j][0], _rnd_m.uniform(0.2, 0.8))
    y = lerp(a_[j][1], b_[j][1], 0.5)
    L = _rnd_m.uniform(1500, 4500)
    w = _rnd_m.uniform(60, 160)
    dx = _rnd_m.uniform(-300, 300)
    GULLIES.append(([(x - w * 0.2, y), (x + w * 0.2, y), (x + dx + w, y + L), (x + dx - w, y + L)],
                    (70, 78, 100, 120) if fi < MAIN else (40, 46, 64, 150)))


def mountain_world(c, t):
    c.poly(FAR_PEAKS, (30, 36, 54))
    c.poly([(x, y + 2500) for x, y in FAR_PEAKS], (40, 48, 70))
    for poly, col in FACES:
        c.poly(poly, col)
    for poly, col in GULLIES:
        c.poly(poly, col)
    for poly, col in RIBS:
        c.poly(poly, col)
    # snow cap highlight near the summit
    c.poly([SUMMIT, (-1500, -31600), (-500, -32000), (500, -31500), (1000, -31900)], (220, 228, 244, 200))
    # mist at the base (soft gradient)
    for i in range(14):
        y0 = -4200 + i * 400
        c.rect(-90000, y0, 90000, y0 + 400, (36, 44, 66, 18 + i * 14))
    c.rect(-90000, 1400, 90000, 9000, (30, 36, 56))
    # glowing trail
    c.line(TRAIL, (255, 190, 110, 60), 260, min_px=8)
    c.line(TRAIL, (255, 200, 120, 120), 120, min_px=4)
    c.line(TRAIL, (255, 228, 170), 50, min_px=2.2)


def mountain_close(c, t, hx, hy, k):
    """Close-up world around the hero (hero at hx, hy in screen space); scaled by k."""
    ang = math.radians(-13)

    def P_(dx, dy):  # local slope coords -> screen
        return (hx + dx * k, hy + dy * k)

    # sky
    for i in range(16):
        f = i / 15
        col = (int(lerp(6, 26, f)), int(lerp(8, 32, f)), int(lerp(20, 58, f)))
        c.rect(0, i * 120, W, (i + 1) * 120 + 1, col)
    rnd = random.Random(3)
    for _ in range(70):
        c.circle(rnd.random() * W, rnd.random() * 900, rnd.random() * 1.6 + 0.6, (220, 224, 255, 200))
    # far peaks (parallax)
    off = -t * 6
    pk = [(-200 + off, 1000), (60 + off, 760), (230 + off, 860), (420 + off, 640), (640 + off, 820),
          (860 + off, 700), (1100 + off, 900), (1300 + off, 1000)]
    c.poly(pk + [(1300, 1300), (-200, 1300)], (60, 70, 96))
    c.poly([(x, y + 60) for x, y in pk] + [(1300, 1300), (-200, 1300)], (120, 132, 160))
    # slope
    tan = math.tan(ang)
    pts = []
    for i in range(-14, 15):
        dx = i * 120
        pts.append(P_(dx, dx * tan + math.sin(i * 1.3) * 14))
    pts += [(pts[-1][0], 2400), (pts[0][0], 2400)]
    c.poly(pts, (196, 206, 228))
    for i in range(8):
        y0 = hy + 40 * k + i * 140 * k
        c.rect(0, y0, W, y0 + 140 * k + 1, (150, 162, 192, 18 + i * 9))
    # snow bumps scrolling past (camera follows the hero uphill)
    rnd = random.Random(9)
    scroll = t * 70
    for i in range(26):
        bx = ((rnd.random() * 2400 - scroll) % 2400) - 1200
        by = bx * tan + 60 + rnd.random() * 700
        x, y = P_(bx, by)
        c.ellipse(x, y, (60 + rnd.random() * 90) * k, (10 + rnd.random() * 10) * k, (170, 182, 210, 160))
    # footprints behind the hero
    for i in range(1, 14):
        dx = -i * 70 - (scroll % 70)
        x, y = P_(dx, dx * tan + 4)
        c.ellipse(x, y, 13 * k, 5 * k, (120, 132, 166, 190))


def d_mountain(c, t):
    s = c.s
    u = seg(t, 4.7, 9.2)
    kz = math.exp(lerp(math.log(1.0), math.log(0.04), u))
    # hero screen position: close-up anchor -> where the trail end sits in the final wide shot
    C = (0.0, -17500.0)
    final_scr = (540 + (HERO_END[0] - C[0]) * 0.04, 1060 + (HERO_END[1] - C[1]) * 0.04)
    hs = (lerp(470, final_scr[0], ease(u)), lerp(1260, final_scr[1], ease(u)))
    # world layer
    world = c.img
    wc = Canvas(world, s)
    wc.rect(0, 0, W, H, (8, 10, 22))
    for i in range(16):
        f = i / 15
        wc.rect(0, i * 120, W, (i + 1) * 120 + 1, (int(lerp(6, 24, f)), int(lerp(8, 30, f)), int(lerp(22, 56, f))))
    rnd = random.Random(5)
    for _ in range(110):
        wc.circle(rnd.random() * W, rnd.random() * 1300, rnd.random() * 1.7 + 0.5, (220, 224, 255, 210))
    wc.cam(kz, hs[0] - HERO_END[0] * kz, hs[1] - HERO_END[1] * kz)
    mountain_world(wc, t)
    wc.cam()
    a_close = 1 - seg(u, 0.03, 0.22)
    if a_close > 0:
        close = Image.new("RGB", world.size)
        cc = Canvas(close, s)
        mountain_close(cc, t, hs[0], hs[1], kz)
        if a_close >= 1:
            world.paste(close)
        else:
            world.paste(Image.blend(world, close, a_close))
    # hero
    sc = kz
    if sc > 0.12:
        h = Stick(hs[0], hs[1], 1, sc, gloves=None)
        if t < 2.0 or 3.3 < t:
            p = walk_pose(t * 3.4, 0.55)
            p = dict(p); p["t"] = 22; p["h"] = 18; p["ua1"] *= 0.4; p["ua2"] *= 0.4
        else:
            tired = pose(t=48, h=22, ua1=40, la1=14, ua2=30, la2=8, th1=18, sh1=-14, th2=-12, sh2=-22)
            p = mix(walk_pose(t * 3.4, 0.55), tired, seg(t, 2.0, 2.35) * (1 - seg(t, 3.0, 3.3)))
            p = dict(p)
            p["t"] += math.sin(t * 5) * 2  # heavy breathing
        h.draw(Canvas(world, s), p)
    else:
        wcc = Canvas(world, s)
        soft_light(wcc, hs[0], hs[1] - 4, 26, 26, (255, 220, 160), 120)
        wcc.circle(hs[0], hs[1] - 4, 3.2, (255, 255, 255))
    # snowfall (screen space, nearer flakes bigger)
    sn = Canvas(world, s)
    rnd = random.Random(12)
    for i in range(120):
        sp = 60 + rnd.random() * 140
        x = (rnd.random() * W + t * (40 + rnd.random() * 40)) % W
        y = (rnd.random() * H + t * sp) % H
        r = 1.2 + rnd.random() * 3.2
        sn.circle(x, y, r, (235, 240, 255, int(110 + rnd.random() * 120)))


def ov_mountain(c, t):
    title(c, "WHEN YOU ARE\nABOUT TO GIVE UP", 300, t, 0.15, 4.75, 28)
    title(c, "THINK ABOUT HOW FAR\nYOU HAVE COME", 300, t, 4.95, 10.0, 28)


# ================================================================ 2. DISCIPLINE IS
PANEL_H = 530
TOP_Y, BOT_Y = 470, 1045
FL = 430  # floor y inside a panel
STATIONS = {"bed": 300, "mat": 1350, "shower": 2350, "table": 3350}


def apartment(c, camx):
    c.rect(-2000, -200, 6000, FL, (40, 44, 58))
    for i in range(10):
        c.rect(-2000, -200 + i * 22, 6000, -200 + (i + 1) * 22, (0, 0, 0, int(60 * (1 - i / 10))))
    c.rect(-2000, FL, 6000, PANEL_H + 50, (74, 52, 38))
    for x in range(-2000, 6000, 140):
        c.line([(x, FL), (x - 60, PANEL_H + 50)], (60, 42, 30), 3, False)
    c.rect(-2000, FL - 6, 6000, FL, (30, 30, 36))
    # bedroom
    c.rect(130, 80, 330, 260, (26, 32, 48), outline=(70, 74, 88), width=8)
    c.rect(146, 96, 314, 244, (20, 28, 54))
    for i in range(6):
        hgt = 40 + (i * 37 % 90)
        c.rect(160 + i * 26, 244 - hgt, 180 + i * 26, 244, (14, 18, 30))
    c.rect(226, 80, 234, 260, (70, 74, 88))
    c.rect(100, FL - 120, 520, FL - 70, (220, 220, 228), r=10)       # mattress
    c.rect(100, FL - 70, 520, FL - 10, (60, 50, 44))
    c.rect(86, FL - 200, 110, FL, (60, 50, 44), r=4)
    c.rect(116, FL - 150, 200, FL - 116, (240, 240, 245), r=12)       # pillow
    c.rect(560, FL - 110, 640, FL, (70, 56, 46))                      # nightstand
    soft_light(c, 600, FL - 150, 90, 70, (255, 214, 140), 80)
    c.rect(586, FL - 150, 614, FL - 110, (255, 220, 150), r=6)
    # workout corner
    c.poly([(1150, FL + 30), (1560, FL + 30), (1600, FL + 70), (1110, FL + 70)], (80, 60, 110))
    c.rect(1250, 110, 1450, 230, (36, 40, 52), outline=(90, 94, 104), width=6)
    c.poly([(1270, 210), (1330, 150), (1370, 190), (1400, 160), (1430, 210)], (90, 96, 110))
    c.circle(1650, 120, 22, (220, 222, 228), (70, 74, 84), 5)
    # shower
    c.rect(2200, 30, 2520, FL, (60, 80, 100, 90), outline=(140, 160, 180), width=4)
    c.rect(2340, 50, 2400, 66, (180, 184, 194), r=6)
    c.rect(2366, 30, 2374, 54, (180, 184, 194))
    # kitchen table
    c.rect(3250, FL - 160, 3560, FL - 146, (96, 72, 54))
    c.rect(3270, FL - 146, 3284, FL, (70, 54, 40)); c.rect(3526, FL - 146, 3540, FL, (70, 54, 40))
    c.rect(3180, FL - 100, 3250, FL - 88, (60, 46, 36)); c.rect(3236, FL - 230, 3248, FL - 88, (60, 46, 36))
    c.rect(3186, FL - 88, 3198, FL, (60, 46, 36))
    soft_light(c, 3400, -140, 160, 200, (255, 214, 140), 70)
    c.line([(3400, -200), (3400, -40)], (40, 40, 44), 3, False)
    c.poly([(3360, -40), (3440, -40), (3420, -10), (3380, -10)], (240, 200, 120))
    c.circle(3330, FL - 170, 22, (230, 230, 230)); c.circle(3330, FL - 172, 14, (210, 160, 90))


def routine(c, t, motivated):
    sc = 0.6
    g = FL + 50
    fast = 1.0 if motivated else 0.55
    # schedule (both do everything; the unmotivated one is slower)
    if t < 2.4:
        x = STATIONS["bed"] + 120
        if motivated:
            up = seg(t, 0.35, 0.75)
        else:
            up = seg(t, 1.0, 2.1)
        lie = pose(rot=-90, h=-6, ua1=-150, la1=-170, ua2=10, la2=20, th1=8, sh1=4, th2=-6, sh2=0)
        h = Stick(lerp(STATIONS["bed"] + 40, STATIONS["bed"] + 300, up), lerp(FL - 116, g, up), 1, sc, gloves=None)
        if up <= 0:
            h.draw(c, lie, shadow=False)
            c.rect(260, FL - 140, 520, FL - 100, (150, 160, 200), r=14)
        else:
            end = P["cheer"] if motivated else P["sad_stand"]
            p = mix(lie, P["stand"], up)
            if up >= 1:
                p = mix(P["stand"], end, seg(t, 0.9 if motivated else 2.1, 1.2 if motivated else 2.4))
            h.draw(c, p, airborne=(40 * math.sin(seg(t, 0.75, 1.0) * math.pi) if motivated else 0))
        return STATIONS["bed"] + 300
    if t < 3.2:
        k = seg(t, 2.4, 3.2)
        x = lerp(STATIONS["bed"] + 300, STATIONS["mat"] - 160, k)
        h = Stick(x, g, 1, sc, gloves=None)
        p = walk_pose(t * (12 if motivated else 6), 1.0 if motivated else 0.5)
        if not motivated:
            p = dict(p); p["h"] = 26; p["t"] = 10
        h.draw(c, p)
        return x
    if t < 5.6:
        reps = 2.4 if motivated else 0.9
        k = 0.5 - 0.5 * math.cos((t - 3.2) * reps * 2 * math.pi)
        if not motivated:
            k = k ** 0.7
        pushup(c, STATIONS["mat"] - 160, g, k, sc)
        return STATIONS["mat"]
    if t < 6.2:
        k = seg(t, 5.6, 6.2)
        x = lerp(STATIONS["mat"], STATIONS["shower"] + 80, k)
        p = walk_pose(t * (12 if motivated else 6), 1.0 if motivated else 0.5)
        if not motivated:
            p = dict(p); p["h"] = 26
        Stick(x, g - 20, 1, sc, gloves=None).draw(c, p)
        return x
    if t < 7.8:
        x = STATIONS["shower"] + 80
        rnd = random.Random(1)
        for i in range(26):
            ph = (t * 2.2 + rnd.random()) % 1
            wx = x - 30 + rnd.random() * 100
            c.line([(wx, 70 + ph * 300), (wx - 4, 96 + ph * 300)], (170, 200, 240, 170), 3, False)
        if motivated:
            w = math.sin(t * 16)
            p = pose(t=0, h=-6, ua1=150 + w * 10, la1=210 + w * 20, ua2=-150 - w * 10, la2=-210 + w * 20)
        else:
            p = pose(t=8, h=30, ua1=10, la1=30 + math.sin(t * 4) * 8, ua2=-6, la2=-4)
        Stick(x, g - 20, 1, sc, gloves=None).draw(c, p)
        return x
    if t < 8.4:
        k = seg(t, 7.8, 8.4)
        x = lerp(STATIONS["shower"] + 80, STATIONS["table"] - 150, k)
        p = walk_pose(t * (12 if motivated else 6), 1.0 if motivated else 0.5)
        Stick(x, g, 1, sc, gloves=None).draw(c, p)
        return x
    x = STATIONS["table"] - 150
    sp = dict(P["sit"])
    if motivated:
        sp.update(ua1=56, la1=100 + math.sin(t * 20) * 10, ua2=46, la2=96, h=6)
    else:
        sp.update(t=14, h=30, ua1=60, la1=170, ua2=46, la2=96 + math.sin(t * 5) * 6)
    Stick(x, g, 1, sc, gloves=None).draw(c, sp, y_hip=FL - 100 - 6, shadow=False)
    return x


def cam_x(t, motivated):
    pts = [(0, STATIONS["bed"] + 140), (2.4, STATIONS["bed"] + 220), (3.2, STATIONS["mat"] - 60),
           (5.6, STATIONS["mat"] - 40), (6.2, STATIONS["shower"] + 60), (7.8, STATIONS["shower"] + 80),
           (8.4, STATIONS["table"] - 60), (10, STATIONS["table"] - 40)]
    for (t0, x0), (t1, x1) in zip(pts, pts[1:]):
        if t <= t1:
            return lerp(x0, x1, ease((t - t0) / (t1 - t0)))
    return pts[-1][1]


def panel(c, y0, t, motivated, world_fn, camx, k=1.0, label=None):
    s = c.s
    img = Image.new("RGB", (W * s, PANEL_H * s))
    pc = Canvas(img, s)
    pc.cam(k, 540 - camx * k, 0)
    world_fn(pc, t, motivated)
    pc.cam()
    for i in range(8):  # inner vignette
        a = int(70 * (1 - i / 8))
        pc.rect(0, i * 10, W, (i + 1) * 10, (0, 0, 0, a))
        pc.rect(0, PANEL_H - (i + 1) * 10, W, PANEL_H - i * 10, (0, 0, 0, a))
    if label:
        pc.text(W / 2, 32, " ".join(label), 22, (240, 240, 240))
    c.img.paste(img, (0, int(y0 * s)))


def d_discipline(c, t):
    c.rect(0, 0, W, H, (0, 0, 0))
    for y0, mot, lab in ((TOP_Y, True, "DOING IT MOTIVATED"), (BOT_Y, False, "DOING IT UNMOTIVATED")):
        def world(pc, tt, m):
            apartment(pc, 0)
            routine(pc, tt, m)
        panel(c, y0, t, mot, world, cam_x(t, mot), label=lab)


def ov_discipline(c, t):
    title(c, "DISCIPLINE IS:", 425, t, 0.1, 99, 28)


# ================================================================ 3. JUGGLER
STAGE_FL = 1380


def plate(c, x, y, spin, r=34, col=(245, 245, 248)):
    w = r * (0.35 + 0.65 * abs(math.cos(spin)))
    c.ellipse(x, y, w + 4, r + 4, (150, 150, 160))
    c.ellipse(x, y, w, r, col)
    c.ellipse(x, y, w * 0.55, r * 0.55, (225, 225, 232))


def shards(c, cx, y, n, seed, spread=260):
    rnd = random.Random(seed)
    for i in range(n):
        x = cx + (rnd.random() - 0.5) * spread * 2
        yy = y + (rnd.random() - 0.3) * 50
        a = rnd.random() * 6.28
        r = 6 + rnd.random() * 12
        c.poly([(x + math.cos(a) * r, yy + math.sin(a) * r * 0.5), (x + math.cos(a + 2.2) * r * 0.7, yy + math.sin(a + 2.2) * r * 0.4),
                (x + math.cos(a + 4) * r * 0.9, yy + math.sin(a + 4) * r * 0.5)], (235, 235, 240))


def theatre(c, t, lit):
    # backstage (x < 0)
    c.rect(-1500, 0, 0, STAGE_FL, (26, 26, 30))
    c.rect(-1500, STAGE_FL, 0, 2600, (44, 44, 48))
    for i in range(10):
        c.rect(-1500, STAGE_FL + i * 40, 0, STAGE_FL + (i + 1) * 40, (0, 0, 0, i * 14))
    c.rect(-1500, STAGE_FL - 10, 0, STAGE_FL, (20, 20, 24))
    soft_light(c, -560, 700, 420, 600, (255, 236, 200), 46)
    c.line([(-560, 0), (-560, 420)], (30, 30, 34), 4, False)
    c.poly([(-600, 420), (-520, 420), (-500, 450), (-620, 450)], (200, 200, 205))
    soft_light(c, -560, STAGE_FL + 40, 420, 60, (255, 236, 200), 60)
    shards(c, -560, STAGE_FL + 30, 70, 3, 420)
    c.rect(-1300, STAGE_FL - 260, -1180, STAGE_FL, (60, 50, 44))   # crate of plates
    for i in range(5):
        c.ellipse(-1240, STAGE_FL - 270 - i * 10, 50, 10, (235, 235, 240), (150, 150, 160), 2)
    # wing curtain
    for i in range(7):
        x = -60 + i * 22
        c.rect(x, 0, x + 22, STAGE_FL + 20, (120 + (i % 2) * 22, 18, 26))
    # stage
    c.rect(100, 0, 2400, STAGE_FL, (24, 10, 14))
    for i in range(40):
        x = 100 + i * 58
        c.rect(x, 0, x + 58, STAGE_FL - 120, (110 + (i % 2) * 24, 16, 24))
    c.poly([(100, STAGE_FL), (2400, STAGE_FL), (2400, 1700), (40, 1700)], (186, 40, 64))
    c.poly([(40, 1700), (2400, 1700), (2400, 1760), (40, 1760)], (120, 90, 60))
    for i in range(18):
        x = 120 + i * 130
        soft_light(c, x, 1730, 60, 30, (255, 210, 140), 160 if lit else 40, 4)
        c.circle(x, 1730, 8, (255, 230, 180))
    if lit:
        soft_light(c, 650, 1560, 420, 140, (255, 200, 220), 150)
        c.poly([(560, -200), (740, -200), (1070, 1560), (230, 1560)], (255, 240, 240, 30))
    # audience below the stage
    c.rect(60, 1780, 3200, 2600, (22, 18, 24))
    soft_light(c, 900, 1900, 1100, 200, (255, 210, 180), 30)
    rnd = random.Random(4)
    for row in range(4):
        for i in range(30):
            x = 150 + i * 95 + (row % 2) * 45 + rnd.random() * 20
            y = 1900 + row * 110
            bob = abs(math.sin(t * 9 + i)) * 18 if lit and t > 8.2 else 0
            c.circle(x, y - bob, 38, (16, 14, 18))
            c.rect(x - 52, y - bob + 26, x + 52, y + 300, (16, 14, 18), r=26)


def juggler(c, x, t, rate=1.3, drop_at=None, sc=1.0, bow=0.0):
    h = Stick(x, STAGE_FL + 60, 1, sc, gloves=None)
    wob = math.sin(t * rate * 2 * math.pi * 1.5)
    p = pose(t=2, h=-12, ua1=26 + wob * 8, la1=105 - wob * 10, ua2=18 - wob * 8, la2=100 + wob * 10,
             th1=6, sh1=-2, th2=-6, sh2=-4)
    if bow > 0:
        p = mix(p, pose(t=50, h=20, ua1=30, la1=20, ua2=-20, la2=-10), bow)
    J = h.draw(c, p)
    if bow > 0.5:
        return J
    l, r = J["ha2"], J["ha1"]
    for i in range(3):
        ph = (t * rate + i / 3) % 1
        if drop_at is not None and i == 0 and drop_at[0] <= t:
            continue
        a, b = (l, r) if int(t * rate + i / 3) % 2 == 0 else (r, l)
        x_ = lerp(a[0], b[0], ph)
        y_ = lerp(a[1], b[1], ph) - math.sin(ph * math.pi) * 330 * sc
        plate(c, x_, y_, t * 9 + i, 30 * sc)
    return J


def d_juggler(c, t):
    s = c.s
    lit = t >= 5.0
    if not lit:
        k, fx, fy = 1.0, -560, 1100
    else:
        u = seg(t, 8.0, 9.9)
        k = math.exp(lerp(0.0, math.log(0.42), u))
        fx = lerp(650, 300, u)
        fy = lerp(1100, 1380, u)
    c.cam(k, 540 - fx * k, 1000 - fy * k)
    theatre(c, t, lit)
    if not lit:
        drop = 2.1
        J = None
        if t < drop + 0.6 or t > 3.3:
            J = juggler(c, -560, t, drop_at=(drop, 0) if t < 3.3 else None)
        else:
            Stick(-560, STAGE_FL + 60, 1, 1.0, gloves=None).draw(
                c, mix(P["stand"], pose(t=40, h=30, ua1=30, la1=20, ua2=20, la2=10, th1=40, sh1=-30, th2=20, sh2=-40),
                       seg(t, 2.7, 3.0) * (1 - seg(t, 3.1, 3.3))))
        if drop <= t < drop + 0.5:
            f = (t - drop) / 0.5
            plate(c, -460 + f * 60, lerp(980, STAGE_FL + 40, f * f), t * 12, 30)
        if t >= drop + 0.5:
            tt = t - drop - 0.5
            rnd = random.Random(99)
            for i in range(14):
                ang = rnd.uniform(math.pi * 1.05, math.pi * 1.95)
                v = rnd.uniform(200, 520)
                x = -400 + math.cos(ang) * v * min(tt, 0.5)
                y = STAGE_FL + 40 + math.sin(ang) * v * min(tt, 0.5) + 900 * min(tt, 0.5) ** 2
                c.poly([(x, y), (x + 14, y + 4), (x + 4, y + 14)], (240, 240, 245))
    else:
        bow = seg(t, 8.4, 8.8) * (1 - seg(t, 9.3, 9.7))
        juggler(c, 650, t, rate=1.6, bow=bow)
    c.cam()


def ov_juggler(c, t):
    title(c, "WHAT PEOPLE DON'T SEE", 300, t, 0.15, 5.0, 28)
    title(c, "WHAT PEOPLE SEE", 300, t, 5.1, 10.0, 28)


# ================================================================ 4. NOT FAILURE
GOAL_X, GOAL_W, GOAL_TOP, GOAL_BOT = 560, 360, 120, 230
KICKS = [0.5, 2.3, 4.1, 5.9]
MISSES = [(560, 60), (560 + 185, 150), (900, 210), (330, 70)]  # over / post / wide / over


def pitch(c, t):
    c.rect(0, 0, W, PANEL_H, (6, 8, 14))
    rnd = random.Random(2)
    for i in range(140):  # stands with lights
        x = rnd.random() * W
        y = 20 + rnd.random() * 110
        c.circle(x, y, 1.6 + rnd.random(), (200, 210, 255, int(80 + rnd.random() * 120)))
    c.rect(0, 130, W, 160, (20, 24, 40))
    for i in range(12):
        c.rect(i * 96, 150, i * 96 + 70, 158, (40, 60, 130) if i % 2 else (120, 40, 50))
    c.rect(0, 160, W, PANEL_H, (26, 90, 52))
    for i in range(8):
        y0 = 160 + i * 50
        c.rect(0, y0, W, y0 + 25, (30, 100, 58))
    c.line([(0, 236), (W, 236)], (220, 230, 220), 4, False)
    c.line([(160, 236), (60, PANEL_H)], (220, 230, 220), 4, False)
    c.line([(920, 236), (1020, PANEL_H)], (220, 230, 220), 4, False)
    c.ellipse(540, 380, 260, 40, (0, 0, 0, 0), (220, 230, 220), 4)
    # goal
    gx0, gx1 = GOAL_X - GOAL_W / 2, GOAL_X + GOAL_W / 2
    for i in range(14):
        x = lerp(gx0, gx1, i / 13)
        c.line([(x, GOAL_TOP), (x, GOAL_BOT)], (200, 200, 210, 70), 1, False)
    for i in range(6):
        y = lerp(GOAL_TOP, GOAL_BOT, i / 5)
        c.line([(gx0, y), (gx1, y)], (200, 200, 210, 70), 1, False)
    c.line([(gx0, GOAL_BOT), (gx0, GOAL_TOP), (gx1, GOAL_TOP), (gx1, GOAL_BOT)], (245, 245, 245), 6, False)
    soft_light(c, 540, 0, 700, 200, (220, 230, 255), 40)


def ball(c, x, y, r=16):
    c.circle(x, y, r, (240, 240, 240), (40, 40, 40), 2)
    c.circle(x + r * 0.2, y - r * 0.1, r * 0.35, (40, 40, 40))


def d_failure(c, t):
    c.rect(0, 0, W, H, (0, 0, 0))

    def top(pc, tt, _):
        pitch(pc, tt)
        sc = 0.72
        g = 480
        left = sum(1 for k_ in KICKS if tt >= k_ + 0.15)
        for i in range(4 - left):
            ball(pc, 470 + i * 110, g - 6)
        hx = 300
        p = P["stand"]
        for i, kt in enumerate(KICKS):
            if kt - 0.4 <= tt < kt + 0.3:
                wind = seg(tt, kt - 0.4, kt - 0.05)
                kick = seg(tt, kt - 0.05, kt + 0.12)
                p = mix(pose(t=-6, h=-6, th1=-50, sh1=-90, ua1=-40, la1=-20, ua2=50, la2=40),
                        pose(t=-14, h=-10, th1=80, sh1=70, ua1=40, la1=30, ua2=-40, la2=-20), kick)
                p = mix(P["stand"], p, wind if kick == 0 else 1)
            elif kt + 0.3 <= tt < kt + 1.6:
                p = mix(P["stand"], P["hand_head"] if i % 2 == 0 else pose(ua1=150, la1=210, ua2=-150, la2=-210, h=10),
                        seg(tt, kt + 0.6, kt + 0.9) * (1 - seg(tt, kt + 1.3, kt + 1.6)))
            # ball flight
            if kt + 0.1 <= tt < kt + 1.1:
                f = (tt - kt - 0.1) / 1.0
                tx, ty = MISSES[i]
                if i == 1 and f > 0.55:  # hits the post, bounces out
                    g2 = (f - 0.55) / 0.45
                    bx, by = lerp(tx, tx + 160, g2), ty + g2 * 120 - math.sin(g2 * math.pi) * 60
                else:
                    ff = min(1, f / 0.6) if i != 1 else f / 0.55
                    bx = lerp(hx + 70, tx, ease_out(ff))
                    by = lerp(g - 16, ty, ease_out(ff)) - math.sin(ff * math.pi) * 90
                ball(pc, bx, by, lerp(13, 6, min(1, f * 1.6)))
        Stick(hx, g, 1, sc, gloves=None).draw(pc, p)

    def bottom(pc, tt, _):
        pitch(pc, tt)
        sc = 0.72
        g = 480
        for i in range(4):
            ball(pc, 470 + i * 110, g - 6)
        if tt < 6.3:
            hx = 300
            p = mix(pose(th1=30, sh1=10, ua1=40, la1=-30, ua2=-40, la2=30), P["think"], seg(tt, 2.0, 2.4) * (1 - seg(tt, 4.4, 4.8)))
            ball(pc, hx + 64, g - 6)
            Stick(hx, g, 1, sc, gloves=None).draw(pc, p)
        else:
            k = seg(tt, 6.3, 8.4)
            ball(pc, 364, g - 6)
            Stick(lerp(300, -120, k), g, -1, sc, gloves=None).draw(pc, walk_pose(tt * 6, 0.6))

    panel(c, TOP_Y, t, True, top, 540, label="THIS IS NOT FAILURE")
    panel(c, BOT_Y, t, False, bottom, 540, label="THIS IS")


# ================================================================ 5. EXPECTATION / REALITY
FLOOR5 = 430
BLOCKS = [(860, 300, 220), (1240, 360, 420), (1690, 420, 640), (2200, 460, 880), (2760, 520, 1120),
          (3380, 560, 1380)]


def floor_plane(c, x0=-3000, x1=8000):
    c.rect(x0, -4000, x1, FLOOR5, (0, 0, 0))
    c.rect(x0, FLOOR5, x1, FLOOR5 + 400, (176, 178, 184))
    for i in range(8):
        c.rect(x0, FLOOR5 + i * 20, x1, FLOOR5 + (i + 1) * 20, (255, 255, 255, 16 - i * 2))


def block(c, x, w, h, dz=46):
    top = FLOOR5 - h
    c.poly([(x + w, top), (x + w + dz, top - dz * 0.6), (x + w + dz, FLOOR5 - dz * 0.6), (x + w, FLOOR5)], (110, 112, 120))
    c.rect(x, top, x + w, FLOOR5, (156, 158, 166))
    c.poly([(x, top), (x + w, top), (x + w + dz, top - dz * 0.6), (x + dz, top - dz * 0.6)], (206, 208, 214))
    c.line([(x, FLOOR5), (x + w, FLOOR5)], (90, 90, 96), 3, False)


def pedestal(c, x, base):
    c.rect(x - 52, base - 22, x + 52, base, (130, 132, 140))
    c.rect(x - 34, base - 170, x + 34, base - 22, (150, 152, 160))
    for i in range(3):
        c.rect(x - 26 + i * 20, base - 168, x - 20 + i * 20, base - 24, (130, 132, 140))
    c.rect(x - 52, base - 192, x + 52, base - 170, (170, 172, 180))
    return base - 192


def trophy(c, x, y, glow=1.0, sc=1.0):
    if glow > 0:
        soft_light(c, x, y - 40 * sc, 140 * sc, 140 * sc, (255, 200, 90), int(160 * glow))
    c.rect(x - 26 * sc, y - 12 * sc, x + 26 * sc, y, (200, 150, 40))
    c.rect(x - 7 * sc, y - 40 * sc, x + 7 * sc, y - 12 * sc, (230, 180, 60))
    c.poly([(x - 36 * sc, y - 90 * sc), (x + 36 * sc, y - 90 * sc), (x + 18 * sc, y - 42 * sc), (x - 18 * sc, y - 42 * sc)], GOLD)
    c.line([(x - 34 * sc, y - 84 * sc), (x - 52 * sc, y - 74 * sc), (x - 26 * sc, y - 56 * sc)], (230, 180, 60), 6 * sc, False)
    c.line([(x + 34 * sc, y - 84 * sc), (x + 52 * sc, y - 74 * sc), (x + 26 * sc, y - 56 * sc)], (230, 180, 60), 6 * sc, False)


CLIMB = pose(t=-4, h=-14, ua1=172, la1=178, ua2=164, la2=172, th1=48, sh1=-10, th2=-8, sh2=-6)
HAUL = pose(t=44, h=10, ua1=80, la1=40, ua2=70, la2=30, th1=70, sh1=-40, th2=20, sh2=-10)


def d_expect(c, t):
    c.rect(0, 0, W, H, (0, 0, 0))
    sc = 0.6

    def top(pc, tt, _):
        floor_plane(pc)
        soft_light(pc, 600, FLOOR5 + 40, 520, 90, (255, 255, 255), 40)
        ptop = pedestal(pc, 700, FLOOR5 + 30)
        hx = lerp(220, 610, seg(tt, 0.2, 2.6))
        h = Stick(hx, FLOOR5 + 40, 1, sc, gloves=None)
        if tt < 2.6:
            J = h.draw(pc, walk_pose(tt * 7, 0.8))
            trophy(pc, 700, ptop, 0.8, 0.8)
        else:
            lift = seg(tt, 2.8, 3.3)
            p = mix(P["stand"], P["fist_up"], lift)
            p = mix(p, pose(ua1=70, la1=100), seg(tt, 7.6, 8.4) * 0.0)
            J = h.draw(pc, p)
            hxx, hyy = J["ha1"]
            gx = lerp(700, hxx, seg(tt, 2.6, 3.0))
            gy = lerp(ptop, hyy + 20, seg(tt, 2.6, 3.0))
            trophy(pc, gx, gy, lerp(0.8, 1.3, lift) * (1 - 0.6 * seg(tt, 8.0, 10.0)), 0.8)

    def bottom(pc, tt, _):
        floor_plane(pc)
        for bx, bw, bh in BLOCKS:
            block(pc, bx, bw, bh)
        bx, bw, bh = BLOCKS[-1]
        ptop = pedestal(pc, bx + bw / 2, FLOOR5 - bh + 10)
        trophy(pc, bx + bw / 2, ptop, 1.0, 0.8)
        pedestal(pc, 700, FLOOR5 + 30)  # the empty one next to him
        # hero path
        b1x, b1w, b1h = BLOCKS[0]
        if tt < 2.6:
            Stick(lerp(220, 560, seg(tt, 0.2, 2.6)), FLOOR5 + 40, 1, sc, gloves=None).draw(pc, walk_pose(tt * 7, 0.8))
        elif tt < 5.2:
            Stick(560, FLOOR5 + 40, 1, sc, gloves=None).draw(pc, mix(P["stand"], P["hand_head"], seg(tt, 2.8, 3.2)))
        elif tt < 6.3:
            Stick(lerp(560, b1x - 22, seg(tt, 5.2, 6.3)), FLOOR5 + 40, 1, sc, gloves=None).draw(pc, walk_pose(tt * 6, 0.7))
        elif tt < 8.0:
            k = seg(tt, 6.5, 7.8)
            g = lerp(FLOOR5 + 40, FLOOR5 - b1h, k)
            x = lerp(b1x - 22, b1x + 30, seg(tt, 7.2, 7.9))
            p = mix(CLIMB, HAUL, seg(tt, 7.0, 7.8))
            Stick(x, g, 1, sc, gloves=None).draw(pc, p, shadow=False)
        else:
            k = seg(tt, 8.0, 8.5)
            x = lerp(b1x + 30, b1x + b1w - 30, seg(tt, 8.4, 9.6))
            p = mix(HAUL, P["stand"], k) if tt < 8.5 else walk_pose(tt * 6, 0.7)
            if tt > 9.6:
                p = mix(P["stand"], P["hand_head"], seg(tt, 9.6, 10.0))
            Stick(x, FLOOR5 - b1h, 1, sc, gloves=None).draw(pc, p, shadow=False)

    # bottom camera: close -> reveal the whole climb -> back to the first block
    u_out = seg(t, 2.9, 4.4)
    u_in = seg(t, 5.0, 6.3)
    kz = math.exp(lerp(0, math.log(0.21), u_out) * (1 - u_in) + math.log(0.85) * u_in)
    camx = lerp(lerp(540, 2150, u_out), 900, u_in)
    if t > 7.6:
        camx = lerp(900, 1000, seg(t, 7.6, 10.4))
    panel(c, TOP_Y, t, True, top, 540, label="EXPECTATION")
    s = c.s
    img = Image.new("RGB", (W * s, PANEL_H * s))
    pc = Canvas(img, s)
    vy = lerp(0, -230, u_out) * (1 - u_in) + (-60 * u_in)
    pc.cam(kz, 540 - camx * kz, (FLOOR5 + 60) * (1 - kz) + vy * 0 - (0 if kz > 0.9 else 0))
    # keep the floor near the bottom of the panel when zoomed out
    pc.ty = 470 - (FLOOR5 + 40) * kz - (lerp(0, 40, u_out) * (1 - u_in))
    bottom(pc, t, False)
    pc.cam()
    for i in range(8):
        a = int(70 * (1 - i / 8))
        pc.rect(0, i * 10, W, (i + 1) * 10, (0, 0, 0, a))
        pc.rect(0, PANEL_H - (i + 1) * 10, W, PANEL_H - i * 10, (0, 0, 0, a))
    pc.text(W / 2, 32, " ".join("REALITY"), 22, (240, 240, 240))
    c.img.paste(img, (0, int(BOT_Y * s)))


def bg_black(base, s):
    Canvas(base, s).rect(0, 0, W, H, (0, 0, 0))


SCENES = [
    Scene("mountain", 10.2, bg_black, d_mountain, zoom=(1.0, 1.0), overlay=ov_mountain, fade_in=0.0, vig=False),
    Scene("discipline", 10.3, bg_black, d_discipline, zoom=(1.0, 1.0), overlay=ov_discipline),
    Scene("juggler", 10.2, bg_black, d_juggler, zoom=(1.0, 1.0), overlay=ov_juggler, vig=False),
    Scene("failure", 8.6, bg_black, d_failure, zoom=(1.0, 1.0)),
    Scene("expect", 10.4, bg_black, d_expect, zoom=(1.0, 1.0), fade_out=0.9),
]
STARTS, _acc = {}, 0.0
for _s in SCENES:
    STARTS[_s.name] = _acc
    _acc += _s.dur
TOTAL = _acc
MUSIC = None


def sfx_events():
    S = STARTS
    ev = [("rain", S["mountain"], {"dur": 4.8, "vel": 0.25}), ("whoosh", S["mountain"] + 4.7, {"dur": 1.6, "vel": 0.7}),
          ("boom", S["mountain"] + 5.0, {"vel": 0.35}),
          ("whoosh", S["discipline"]), ("whoosh", S["juggler"]), ("whoosh", S["failure"]), ("whoosh", S["expect"]),
          ("thud", S["juggler"] + 2.6, {"vel": 0.5}), ("pop", S["juggler"] + 2.6, {"vel": 0.6}),
          ("whoosh", S["juggler"] + 5.0), ("crowd", S["juggler"] + 8.0, {"dur": 2.4, "vel": 0.55}),
          ("whoosh", S["expect"] + 2.9, {"dur": 1.2, "vel": 0.6}), ("boom", S["expect"] + 3.0, {"vel": 0.4}),
          ("bell", S["expect"] + 3.0, {"vel": 0.25})]
    for i, kt in enumerate(KICKS):
        ev.append(("punch", S["failure"] + kt, {"vel": 0.5}))
        if i == 1:
            ev.append(("bell", S["failure"] + kt + 0.6, {"vel": 0.3}))
    for k in range(5):
        ev.append(("thud", S["discipline"] + 3.2 + k / 2.4, {"vel": 0.15}))
    return ev


def make_audio(path, total):
    ev = sfx_events()
    if MUSIC:
        import story_startup
        story_startup.MUSIC = MUSIC
        return story_startup.music_mix(path, total, ev)
    S = STARTS
    sections = [(0, S["discipline"], "sad"), (S["discipline"], S["juggler"] + 5.0, "build"),
                (S["juggler"] + 5.0, S["failure"], "epic"), (S["failure"], S["expect"], "sad"),
                (S["expect"], total, "build")]
    return audio.make(path, total, sections, ev)


if __name__ == "__main__":
    here = os.path.dirname(os.path.abspath(__file__))
    os.chdir(here)
    if "--music" in sys.argv:
        MUSIC = os.path.abspath(sys.argv[sys.argv.index("--music") + 1])
    build("story_compilation", SCENES, make_audio, out_dir=os.path.join(here, "out_comp"),
          preview="--preview" in sys.argv)
