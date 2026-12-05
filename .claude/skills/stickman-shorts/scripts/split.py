#!/usr/bin/env python3
""""EASY NOW / HARD NOW -> HARD LATER / EASY LATER" split-screen stickman Short.

1080x1920 @ 30 fps. Intro dialogue with speech bubbles, then two stacked
panels (top = the comfortable friend "A" with the red cap, bottom = the
disciplined friend "B" with the blue headband), a "YEARS LATER" flip, and an
end title. Every background, prop and figure is drawn procedurally.

Usage:
    python3 split.py out.mp4 [--music track.m4a] [--preview 3 12 30]
"""
import argparse, math, os, random, subprocess, sys
from functools import lru_cache
from multiprocessing import Pool

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from render import font, ease, lerp, draw_rich, parse_rich, RED, WHITE  # noqa: E402

W, H, FPS, K = 1080, 1920, 30, 2
PW, PH = 1080, 820
TOP_Y, BOT_Y = 130, 970
FL = 650  # floor line inside a panel
OUTLINE = (22, 22, 28)
CAP = (214, 38, 48)
BAND = (40, 120, 230)
SKIN = (246, 246, 246)
GREYP = (118, 118, 130)

# ------------------------------------------------------------------ drawing


class Pen:
    def __init__(self, img, k=K):
        self.d = ImageDraw.Draw(img, "RGBA")
        self.k = k

    def P(self, x, y):
        return (x * self.k, y * self.k)

    def rect(self, x0, y0, x1, y1, fill, outline=None, w=0, r=0):
        b = [x0 * self.k, y0 * self.k, x1 * self.k, y1 * self.k]
        if r:
            self.d.rounded_rectangle(b, radius=r * self.k, fill=fill, outline=outline, width=int(w * self.k))
        else:
            self.d.rectangle(b, fill=fill, outline=outline, width=int(w * self.k))

    def line(self, pts, fill, w=2, round_=False):
        q = [self.P(*p) for p in pts]
        self.d.line(q, fill=fill, width=max(1, int(w * self.k)), joint="curve")
        if round_:
            for p in q:
                r = w * self.k / 2
                self.d.ellipse([p[0] - r, p[1] - r, p[0] + r, p[1] + r], fill=fill)

    def circle(self, x, y, r, fill, outline=None, w=0):
        self.d.ellipse([(x - r) * self.k, (y - r) * self.k, (x + r) * self.k, (y + r) * self.k], fill=fill, outline=outline, width=int(w * self.k))

    def poly(self, pts, fill, outline=None, w=0):
        self.d.polygon([self.P(*p) for p in pts], fill=fill, outline=outline, width=int(w * self.k))

    def pie(self, x, y, r, a0, a1, fill):
        self.d.pieslice([(x - r) * self.k, (y - r) * self.k, (x + r) * self.k, (y + r) * self.k], a0, a1, fill=fill)

    def text(self, x, y, s, size, fill, anchor="mm", weight="Bold"):
        self.d.text(self.P(x, y), s, font=font(int(size * self.k), weight), fill=fill, anchor=anchor)


def vgrad(img, y0, y1, c0, c1, x0=0, x1=None):
    """Vertical gradient into an RGB image region (image pixel coords)."""
    x1 = img.width if x1 is None else x1
    h = max(1, y1 - y0)
    t = np.linspace(0, 1, h)[:, None, None]
    g = (np.array(c0)[None, None] * (1 - t) + np.array(c1)[None, None] * t).astype(np.uint8)
    g = np.repeat(g, x1 - x0, axis=1)
    img.paste(Image.fromarray(g), (x0, y0))


# ------------------------------------------------------------------ figures
L_TH, L_SH, L_UA, L_FA, L_TO, L_NK, HEAD_R = 56, 58, 46, 44, 88, 32, 26


def limb(o, a1, a2, l1, l2):
    p1 = (o[0] + l1 * math.sin(a1), o[1] + l1 * math.cos(a1))
    return p1, (p1[0] + l2 * math.sin(a2), p1[1] + l2 * math.cos(a2))


def body(hip, torso=0.0, legs=(-0.1, -0.1, 0.1, 0.1), arms=(-0.15, -0.1, 0.15, 0.1), head=0.0):
    """Angles in radians from straight down (limbs) / straight up (torso); + = forward."""
    hx, hy = hip
    neck = (hx + L_TO * math.sin(torso), hy - L_TO * math.cos(torso))
    hd = (neck[0] + L_NK * math.sin(torso + head), neck[1] - L_NK * math.cos(torso + head))
    kL, fL = limb(hip, legs[0], legs[1], L_TH, L_SH)
    kR, fR = limb(hip, legs[2], legs[3], L_TH, L_SH)
    eL, hL = limb(neck, arms[0], arms[1], L_UA, L_FA)
    eR, hR = limb(neck, arms[2], arms[3], L_UA, L_FA)
    return dict(head=hd, neck=neck, hip=hip, knL=kL, ftL=fL, knR=kR, ftR=fR, elL=eL, hdL=hL, elR=eR, hdR=hR)


def ik(a, b, l1, l2, sign=1):
    dx, dy = b[0] - a[0], b[1] - a[1]
    d = max(1e-3, min(math.hypot(dx, dy), l1 + l2 - 1e-3))
    ang = math.atan2(dy, dx)
    c = (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)
    off = math.acos(max(-1, min(1, c)))
    th = ang - sign * off
    return (a[0] + l1 * math.cos(th), a[1] + l1 * math.sin(th))


def p_stand(t=0, breath=True):
    b = math.sin(t * 2.2) * 1.5 if breath else 0
    return body((0, -114 + b * 0.3), arms=(-0.15, -0.1 + b * 0.02, 0.15, 0.1))


def p_talk(t, amt=1.0):
    s = math.sin(t * 6)
    return body((0, -114), arms=(-0.15, -0.1, 0.5 + 0.25 * s * amt, 1.5 + 0.35 * s * amt), head=0.05 * s)


def p_walk(ph):
    s = math.sin(ph)
    tL, tR = 0.42 * s, -0.42 * s
    return body((0, -112 + 3 * abs(math.cos(ph))), torso=0.04,
                legs=(tL, tL - 0.45 * max(0, math.sin(ph + 1.7)), tR, tR - 0.45 * max(0, math.sin(ph + 1.7 + math.pi))),
                arms=(-0.35 * s, -0.35 * s + 0.25, 0.35 * s, 0.35 * s + 0.25))


def p_run(ph):
    s = math.sin(ph)
    def leg(p):
        th = 0.15 + 0.8 * math.sin(p)
        return th, th - (0.3 + 1.1 * (0.5 - 0.5 * math.sin(p)))
    a, b = leg(ph)
    c, d = leg(ph + math.pi)
    return body((0, -104 - 8 * abs(s)), torso=0.3, legs=(a, b, c, d),
                arms=(0.8 * s, 0.8 * s + 1.7, -0.8 * s, -0.8 * s + 1.7), head=-0.15)


def p_sit_chair(arms=(1.0, 1.65, 1.0, 1.65), torso=0.12, head=0.0):
    return body((0, -60), torso=torso, legs=(1.52, 0.02, 1.6, 0.05), arms=arms, head=head)


def p_couch(arms=(0.5, 1.7, 0.6, 1.75), head=0.15):
    return body((0, -70), torso=-0.32, legs=(1.3, 0.35, 1.38, 0.42), arms=arms, head=head)


def rot_pose(p, ang, cx=0, cy=0):
    c, s = math.cos(ang), math.sin(ang)
    return {k: (cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c) for k, (x, y) in p.items()}


def draw_person(pen, pose, x, y, sc=1.0, facing=1, style="A", grey=False, alpha=255):
    def P(k):
        px, py = pose[k]
        return (x + facing * px * sc, y + py * sc)
    w_out, w_in = 17 * sc, 11 * sc
    oc = OUTLINE + (alpha,)
    back = ((205, 205, 212) if not grey else (98, 98, 110)) + (alpha,)
    front = (SKIN if not grey else GREYP) + (alpha,)
    back_b = [("hip", "knL"), ("knL", "ftL"), ("neck", "elL"), ("elL", "hdL")]
    front_b = [("neck", "hip"), ("hip", "knR"), ("knR", "ftR"), ("neck", "elR"), ("elR", "hdR")]
    for bones, col in ((back_b, back), (front_b, front)):
        for a, b in bones:
            pen.line([P(a), P(b)], oc, w_out, round_=True)
        for a, b in bones:
            pen.line([P(a), P(b)], col, w_in, round_=True)
    hx, hy = P("head")
    r = HEAD_R * sc
    pen.circle(hx, hy, r + 3 * sc, oc)
    pen.circle(hx, hy, r, front)
    if grey or style is None:
        return
    if style == "A":  # red cap, brim forward
        pen.pie(hx, hy, r + 2 * sc, 180, 360, CAP + (alpha,))
        pen.rect(hx - r - 2 * sc, hy - 4 * sc, hx + r + 2 * sc, hy + 1 * sc, CAP + (alpha,))
        bx = hx + facing * r * 0.6
        pen.rect(min(bx, bx + facing * 26 * sc), hy - 4 * sc, max(bx, bx + facing * 26 * sc), hy + 3 * sc, (170, 24, 34, alpha))
    elif style == "B":  # blue headband with tails
        pen.rect(hx - r, hy - 14 * sc, hx + r, hy - 4 * sc, BAND + (alpha,))
        tx = hx - facing * r
        pen.line([(tx, hy - 9 * sc), (tx - facing * 22 * sc, hy - 2 * sc)], BAND + (alpha,), 5 * sc)
        pen.line([(tx, hy - 9 * sc), (tx - facing * 18 * sc, hy + 8 * sc)], BAND + (alpha,), 5 * sc)


# -------------------------------------------------------------- backgrounds
BG = {}


def bg(name):
    def deco(f):
        BG[name] = f
        return f
    return deco


@lru_cache(maxsize=40)
def render_bg(name, w=PW, h=PH):
    img = Image.new("RGB", (w * K, h * K), (20, 20, 26))
    BG[name](img, Pen(img), w, h)
    return img.resize((w, h), Image.LANCZOS)


def room(img, pen, w, h, wall, floor, fl=FL):
    vgrad(img, 0, fl * K, tuple(max(0, c - 8) for c in wall), wall)
    vgrad(img, fl * K, h * K, floor, tuple(max(0, c - 14) for c in floor))
    pen.rect(0, fl - 3, w, fl + 3, tuple(max(0, c - 18) for c in floor))
    for i in range(0, w, 120):  # floor boards
        pen.line([(i, fl + 3), (i - 60, h)], tuple(max(0, c - 10) for c in floor), 2)


def window(pen, x0, y0, x1, y1, sky0, sky1=None, moon=False, frame=(70, 60, 56)):
    pen.rect(x0 - 10, y0 - 10, x1 + 10, y1 + 10, frame)
    steps = 12
    for i in range(steps):
        c = tuple(int(lerp(sky0[j], (sky1 or sky0)[j], i / steps)) for j in range(3))
        pen.rect(x0, y0 + (y1 - y0) * i / steps, x1, y0 + (y1 - y0) * (i + 1) / steps, c)
    if moon:
        pen.circle(x1 - 50, y0 + 50, 22, (235, 235, 210))
        pen.circle(x1 - 40, y0 + 42, 20, sky0)
    pen.rect((x0 + x1) / 2 - 4, y0, (x0 + x1) / 2 + 4, y1, frame)
    pen.rect(x0, (y0 + y1) / 2 - 4, x1, (y0 + y1) / 2 + 4, frame)


def skyline(pen, base, h, color, seed, wmin=50, wmax=120, hmin=80, hmax=260, lit=None, w=PW):
    rng = random.Random(seed)
    x = -20
    while x < w + 20:
        bw, bh = rng.randint(wmin, wmax), rng.randint(hmin, hmax)
        pen.rect(x, base - bh, x + bw, base, color)
        if lit:
            for yy in range(int(base - bh + 14), int(base - 10), 22):
                for xx in range(int(x + 8), int(x + bw - 10), 18):
                    if rng.random() < 0.35:
                        pen.rect(xx, yy, xx + 8, yy + 10, lit)
        x += bw + rng.randint(2, 12)


@bg("intro")
def _(img, pen, w, h):
    fl = 1250
    vgrad(img, 0, fl * K, (12, 14, 30), (38, 36, 62))
    skyline(pen, 900, h, (26, 26, 44), 3, lit=(220, 170, 90), hmin=200, hmax=520)
    # shop fronts
    pen.rect(0, 860, w, fl, (44, 42, 60))
    for i, (x0, name, col) in enumerate(((40, "GYM 24/7", (90, 200, 255)), (560, "ARCADE", (255, 80, 200)))):
        pen.rect(x0, 900, x0 + 480, fl - 20, (30, 30, 44))
        pen.rect(x0 + 20, 980, x0 + 460, fl - 60, (60, 52, 46))
        pen.rect(x0 + 40, 1000, x0 + 440, fl - 80, (255, 200, 120) if i == 0 else (120, 60, 140))
        pen.text(x0 + 240, 940, name, 46, col)
    vgrad(img, fl * K, h * K, (48, 46, 58), (20, 20, 26))
    pen.rect(0, fl, w, fl + 14, (70, 68, 80))
    for x in (60, 1020):
        pen.rect(x - 6, 640, x + 6, fl, (40, 40, 48))
        pen.rect(x - 22, 620, x + 22, 650, (60, 60, 70))


@bg("livingroom")
def _(img, pen, w, h):
    room(img, pen, w, h, (36, 40, 62), (58, 44, 42))
    window(pen, 90, 140, 300, 380, (14, 18, 40), (30, 34, 70), moon=True)
    pen.rect(420, 210, 620, 222, (80, 60, 50))
    for i in range(6):
        pen.rect(430 + i * 30, 160, 452 + i * 30, 210, [(150, 60, 60), (60, 90, 150), (180, 150, 70)][i % 3])
    pen.rect(250, FL - 160, 650, FL - 30, (96, 40, 58), r=24)  # couch back
    pen.rect(230, FL - 90, 670, FL - 10, (120, 52, 72), r=18)
    pen.rect(220, FL - 120, 280, FL - 10, (110, 46, 66), r=16)
    pen.rect(620, FL - 120, 680, FL - 10, (110, 46, 66), r=16)
    pen.rect(760, FL - 120, 1010, FL, (50, 38, 34))  # tv stand
    pen.rect(770, FL - 330, 1000, FL - 160, (12, 12, 16), outline=(70, 70, 80), w=4, r=6)
    for x, c in ((720, (200, 40, 40)), (742, (220, 220, 60))):
        pen.rect(x, FL - 30, x + 16, FL, c, r=3)


@bg("dawnstreet")
def _(img, pen, w, h):
    vgrad(img, 0, FL * K, (30, 34, 80), (236, 140, 90))
    pen.circle(820, FL - 40, 70, (255, 200, 140))
    skyline(pen, FL, h, (40, 34, 60), 8, hmin=120, hmax=380)
    vgrad(img, FL * K, h * K, (58, 52, 66), (28, 26, 34))
    pen.rect(0, FL, w, FL + 10, (90, 80, 96))


@bg("bedroom")
def _(img, pen, w, h):
    room(img, pen, w, h, (40, 44, 70), (70, 56, 50))
    window(pen, 640, 120, 960, 360, (120, 190, 255), (200, 230, 255))  # bright day outside!
    pen.circle(890, 170, 30, (255, 240, 170))
    pen.rect(210, FL - 230, 250, FL, (90, 64, 50))  # headboard
    pen.rect(250, FL - 120, 780, FL - 70, (230, 230, 236), r=10)  # mattress
    pen.rect(250, FL - 70, 780, FL, (80, 58, 46))
    pen.rect(60, FL - 120, 190, FL, (88, 64, 50))  # nightstand
    pen.rect(500, 80, 620, 200, (210, 70, 60))
    pen.text(560, 140, "GOALS", 26, (255, 230, 220))


@bg("gym")
def _(img, pen, w, h):
    room(img, pen, w, h, (34, 34, 42), (46, 46, 52))
    window(pen, 70, 110, 330, 330, (60, 50, 90), (250, 150, 80))
    pen.rect(560, 160, 1020, 172, (80, 80, 90))
    for i in range(8):
        r = 20 + (i % 4) * 6
        pen.circle(600 + i * 55, 220, r, (30, 30, 34), outline=(90, 90, 100), w=3)
    pen.rect(560, 300, 1020, 312, (80, 80, 90))
    for i in range(10):
        pen.rect(580 + i * 44, 270, 600 + i * 44, 300, (60, 60, 70))
    pen.rect(0, FL, w, FL + 40, (30, 30, 36))
    pen.rect(880, 360, 1020, 420, (14, 14, 18), r=6)
    pen.text(950, 390, "05:58", 34, (255, 70, 70))


@bg("diner")
def _(img, pen, w, h):
    room(img, pen, w, h, (70, 34, 34), (90, 80, 70))
    for i in range(3):
        x = 120 + i * 300
        pen.rect(x, 70, x + 260, 210, (250, 230, 180), outline=(40, 30, 30), w=6)
        pen.circle(x + 80, 140, 40, (200, 120, 40))
        pen.rect(x + 40, 136, x + 120, 150, (90, 50, 30))
        pen.text(x + 190, 140, ["$4", "$6", "$9"][i], 40, (200, 40, 40))
    pen.rect(0, 380, w, 400, (200, 40, 40))
    pen.rect(560, FL - 150, 900, FL - 135, (230, 230, 230))  # table
    pen.rect(720, FL - 135, 740, FL, (120, 120, 120))
    pen.rect(330, FL - 100, 470, FL - 85, (200, 40, 40))  # stool


@bg("study")
def _(img, pen, w, h):
    room(img, pen, w, h, (34, 38, 60), (60, 48, 42))
    window(pen, 720, 110, 960, 320, (10, 14, 34), (24, 28, 60), moon=True)
    pen.rect(60, 120, 330, 134, (90, 66, 50))
    for i in range(9):
        pen.rect(70 + i * 28, 60, 92 + i * 28, 120, [(150, 60, 60), (60, 90, 150), (180, 150, 70), (70, 130, 90)][i % 4])
    pen.rect(450, 170, 590, 310, (235, 235, 230))  # calendar
    pen.rect(450, 170, 590, 200, (200, 50, 50))
    for i in range(12):
        cx, cy = 470 + (i % 4) * 33, 220 + (i // 4) * 30
        pen.line([(cx - 8, cy - 8), (cx + 8, cy + 8)], (200, 40, 40), 3)
        pen.line([(cx + 8, cy - 8), (cx - 8, cy + 8)], (200, 40, 40), 3)
    pen.rect(520, FL - 150, 960, FL - 136, (110, 78, 54))  # desk
    pen.rect(540, FL - 136, 560, FL, (90, 64, 46))
    pen.rect(920, FL - 136, 940, FL, (90, 64, 46))
    for i in range(4):
        pen.rect(840, FL - 172 - i * 16, 930, FL - 156 - i * 16, [(60, 90, 150), (150, 60, 60), (180, 150, 70), (70, 130, 90)][i])
    pen.rect(380, FL - 64, 470, FL - 52, (90, 64, 46))  # chair
    pen.rect(380, FL - 180, 392, FL, (90, 64, 46))
    pen.rect(458, FL - 52, 470, FL, (90, 64, 46))


@bg("club")
def _(img, pen, w, h):
    vgrad(img, 0, FL * K, (20, 8, 34), (70, 20, 80))
    vgrad(img, FL * K, h * K, (40, 16, 50), (12, 6, 18))
    pen.rect(0, FL, w, FL + 6, (120, 40, 140))
    pen.text(540, 110, "NIGHT CLUB", 64, (255, 70, 200))
    pen.line([(0, 200), (270, 240), (540, 200), (810, 240), (1080, 200)], (60, 40, 60), 3)
    pen.circle(540, 60, 28, (200, 200, 220))


@bg("coding")
def _(img, pen, w, h):
    room(img, pen, w, h, (18, 20, 30), (30, 30, 38))
    skyline(pen, 330, h, (26, 30, 48), 21, hmin=60, hmax=200)
    pen.rect(560, FL - 150, 960, FL - 136, (60, 60, 70))
    pen.rect(580, FL - 136, 594, FL, (50, 50, 58))
    pen.rect(926, FL - 136, 940, FL, (50, 50, 58))
    pen.rect(380, FL - 64, 470, FL - 52, (50, 50, 60))
    pen.rect(380, FL - 180, 392, FL, (50, 50, 60))
    pen.rect(458, FL - 52, 470, FL, (50, 50, 60))
    pen.rect(880, 360, 1040, 420, (12, 12, 18), r=6)
    pen.text(960, 390, "02:47", 34, (90, 200, 255))


@bg("mall")
def _(img, pen, w, h):
    room(img, pen, w, h, (60, 56, 70), (120, 116, 128))
    for i, x in enumerate((40, 560)):
        pen.rect(x, 120, x + 480, FL - 20, (30, 28, 36))
        pen.rect(x + 20, 200, x + 460, FL - 40, (255, 236, 200))
        for j in range(4):
            cx = x + 80 + j * 110
            pen.line([(cx - 30, 230), (cx + 30, 230)], (120, 120, 120), 3)
            pen.poly([(cx - 30, 240), (cx + 30, 240), (cx + 40, 380), (cx - 40, 380)], [(200, 60, 60), (60, 80, 160), (220, 170, 60), (40, 40, 40)][(i + j) % 4])
        pen.rect(x + 140, 410, x + 340, 480, (220, 30, 40), r=8)
        pen.text(x + 240, 445, "SALE -70%", 40, (255, 255, 255))
        pen.text(x + 240, 160, ["LUXE", "HYPE"][i], 44, (255, 220, 160))


@bg("rainnight")
def _(img, pen, w, h):
    vgrad(img, 0, FL * K, (10, 12, 22), (30, 34, 50))
    skyline(pen, FL - 20, h, (22, 24, 38), 31, lit=(230, 190, 110), hmin=200, hmax=520)
    vgrad(img, FL * K, h * K, (30, 32, 42), (14, 14, 20))
    pen.rect(0, FL, w, FL + 8, (60, 62, 74))


@bg("rainroad")
def _(img, pen, w, h):
    vgrad(img, 0, FL * K, (12, 14, 22), (34, 36, 46))
    skyline(pen, FL - 40, h, (24, 26, 34), 44, hmin=60, hmax=180)
    vgrad(img, FL * K, h * K, (34, 34, 40), (16, 16, 20))
    for x in range(0, w, 180):
        pen.rect(x, FL + 70, x + 90, FL + 80, (120, 120, 100))


@bg("sunset")
def _(img, pen, w, h):
    vgrad(img, 0, int(FL * K * 0.75), (60, 40, 110), (255, 150, 90))
    vgrad(img, int(FL * K * 0.75), FL * K, (255, 150, 90), (255, 190, 120))
    pen.circle(700, FL * 0.72, 90, (255, 220, 150))
    pen.poly([(0, FL * 0.8), (200, FL * 0.55), (420, FL * 0.8)], (110, 70, 110))
    pen.poly([(300, FL * 0.8), (560, FL * 0.5), (860, FL * 0.8)], (130, 80, 120))
    vgrad(img, int(FL * K * 0.8), FL * K, (230, 140, 120), (120, 90, 140))
    vgrad(img, FL * K, h * K, (70, 60, 72), (30, 26, 34))
    pen.rect(0, FL - 6, w, FL + 6, (150, 140, 150))


@bg("bills")
def _(img, pen, w, h):
    room(img, pen, w, h, (52, 50, 44), (60, 50, 42))
    for i in range(14):  # stains / cracks
        rng = random.Random(i)
        x, y = rng.randint(50, 1000), rng.randint(60, 500)
        pen.circle(x, y, rng.randint(20, 60), (46, 44, 38))
    pen.rect(800, 160, 980, FL, (60, 44, 34), outline=(40, 30, 24), w=6)  # door
    pen.rect(830, 240, 950, 380, (240, 240, 230))
    pen.text(890, 268, "FINAL", 26, (210, 30, 30))
    pen.text(890, 300, "NOTICE", 26, (210, 30, 30))
    for i in range(4):
        pen.line([(845, 330 + i * 12), (935, 330 + i * 12)], (120, 120, 120), 3)
    pen.rect(330, FL - 150, 700, FL - 136, (100, 74, 54))
    pen.rect(350, FL - 136, 366, FL, (80, 60, 44))
    pen.rect(664, FL - 136, 680, FL, (80, 60, 44))
    pen.rect(170, FL - 64, 260, FL - 52, (80, 60, 44))
    pen.rect(170, FL - 52, 182, FL, (80, 60, 44))
    pen.rect(248, FL - 52, 260, FL, (80, 60, 44))
    for i, (x, rot) in enumerate(((420, 0), (500, 0), (580, 0))):
        pen.rect(x, FL - 200, x + 70, FL - 150, (240, 240, 232), outline=(160, 160, 160), w=2)
        pen.text(x + 35, FL - 175, "PAST DUE", 13, (210, 30, 30))
    pen.line([(540, 0), (540, 120)], (30, 30, 30), 3)


@bg("ceo")
def _(img, pen, w, h):
    vgrad(img, 0, FL * K, (60, 50, 70), (255, 170, 110))
    skyline(pen, FL - 60, h, (70, 54, 80), 52, lit=(255, 220, 150), hmin=140, hmax=460, wmin=40, wmax=90)
    for x in range(0, w + 1, 270):  # window mullions
        pen.rect(x - 6, 0, x + 6, FL, (40, 34, 40))
    pen.rect(0, FL - 64, w, FL - 54, (40, 34, 40))
    vgrad(img, FL * K, h * K, (80, 60, 50), (40, 30, 26))
    pen.rect(500, FL - 150, 960, FL - 130, (40, 30, 28))
    pen.rect(520, FL - 130, 940, FL, (52, 40, 36))
    pen.rect(820, FL - 186, 920, FL - 150, (210, 170, 80), r=4)
    pen.text(870, FL - 168, "FOUNDER", 18, (40, 30, 20))
    pen.rect(60, FL - 120, 110, FL, (120, 80, 60))
    for i in range(7):
        a = -1.2 + i * 0.4
        pen.line([(85, FL - 120), (85 + 80 * math.sin(a), FL - 120 - 90 * math.cos(a))], (70, 140, 80), 10)
    pen.rect(340, FL - 140, 460, FL - 120, (30, 30, 34), r=8)  # armchair
    pen.rect(330, FL - 300, 360, FL - 120, (30, 30, 34), r=8)
    pen.rect(395, FL - 120, 405, FL, (60, 60, 60))


@bg("stairs")
def _(img, pen, w, h):
    vgrad(img, 0, h * K, (62, 64, 70), (30, 30, 34))
    for i in range(10):
        x0 = 520 + i * 56
        y0 = FL - i * 40
        pen.rect(x0, y0, w, y0 + 40, (78, 80, 88), outline=(50, 50, 56), w=2)
    pen.rect(0, FL, 560, h, (52, 54, 60))
    pen.line([(540, FL - 110), (1080, FL - 500)], (140, 140, 150), 6)
    pen.rect(140, 160, 300, 240, (40, 120, 60), r=6)
    pen.text(220, 200, "FLOOR 2 / 30", 26, (255, 255, 255))


@bg("summit")
def _(img, pen, w, h):
    vgrad(img, 0, int(FL * K * 0.9), (40, 60, 130), (255, 190, 120))
    pen.circle(820, FL * 0.78, 80, (255, 236, 180))
    for i in range(7):  # clouds
        rng = random.Random(i + 70)
        cx, cy = rng.randint(0, w), rng.randint(int(FL * 0.75), int(FL * 0.95))
        for j in range(5):
            pen.circle(cx + j * 40 - 80, cy + rng.randint(-10, 10), rng.randint(30, 50), (250, 220, 210))
    vgrad(img, int(FL * K * 0.9), h * K, (240, 210, 200), (170, 150, 170))
    pen.poly([(140, h), (470, FL - 10), (560, FL - 30), (640, FL - 10), (980, h)], (90, 80, 100))
    pen.poly([(470, FL - 10), (560, FL - 30), (640, FL - 10), (600, FL + 20), (520, FL + 20)], (245, 245, 250))


@bg("alone")
def _(img, pen, w, h):
    room(img, pen, w, h, (22, 24, 32), (34, 32, 36))
    window(pen, 680, 140, 900, 360, (14, 16, 26), (22, 24, 40))
    pen.rect(200, FL - 40, 700, FL, (70, 70, 80), r=8)  # mattress on floor
    pen.rect(210, FL - 56, 330, FL - 36, (150, 150, 160), r=8)
    for i in range(5):
        pen.rect(760 + i * 40, FL - 12, 790 + i * 40, FL, (60, 60, 60))


@bg("porch")
def _(img, pen, w, h):
    vgrad(img, 0, FL * K, (40, 40, 90), (240, 150, 110))
    pen.rect(120, 150, 980, FL, (230, 220, 210))
    pen.poly([(80, 160), (550, 30), (1020, 160)], (110, 70, 60))
    for x in (180, 420, 700):
        pen.rect(x, 260, x + 180, 420, (255, 200, 110), outline=(120, 90, 70), w=6)
    pen.rect(890, 300, 960, FL, (120, 80, 60))
    vgrad(img, FL * K, h * K, (80, 130, 80), (40, 70, 44))
    pen.rect(0, FL, w, FL + 8, (110, 90, 80))


# ------------------------------------------------------------ scene dynamics
# Each scene: (bg name, draw(pen, t, lights) -> None).  t = seconds into the shot.
SC = {}


def scene(name, bgname):
    def deco(f):
        SC[name] = (bgname, f)
        return f
    return deco


def rain(pen, t, n=120, seed=3, col=(160, 170, 200, 120)):
    rng = random.Random(seed)
    for _ in range(n):
        x0, y0, sp = rng.random() * PW, rng.random() * PH, 1500 + rng.random() * 700
        y = (y0 + t * sp) % (PH + 60) - 30
        x = x0 - (y - y0) * 0.1
        pen.line([(x % PW, y), (x % PW - 3, y + 26)], col, 2)


def zzz(pen, x, y, t):
    for i in range(3):
        k = (t * 0.6 + i / 3) % 1
        pen.text(x + 40 * k + i * 6, y - 90 * k, "Z", 26 + 18 * k, (220, 220, 255, int(255 * (1 - k))))


@scene("intro", "intro")
def _(pen, t, L):
    pass  # handled specially (speech bubbles, two characters)


@scene("gaming", "livingroom")
def _(pen, t, L):
    flick = [(80, 120, 255), (200, 60, 220), (60, 220, 160), (255, 90, 60)][int(t * 6) % 4]
    pen.rect(776, FL - 324, 994, FL - 166, flick + (255,), r=4)
    pen.rect(800, FL - 250, 860, FL - 200, (255, 255, 255, 160))
    L.append((885, FL - 245, 260, flick, 0.9))
    j = math.sin(t * 30) * 0.05
    pose = p_couch(arms=(0.45, 1.65 + j, 0.6, 1.75 - j))
    draw_person(pen, pose, 440, FL, 1.0, 1, "A")
    hx = 440 + pose["hdR"][0]
    pen.rect(hx - 20, FL + pose["hdR"][1] - 10, hx + 18, FL + pose["hdR"][1] + 8, (30, 30, 36), r=6)


@scene("run", "dawnstreet")
def _(pen, t, L):
    for i in range(6):  # street lamps scrolling past
        x = (i * 260 - t * 520) % (PW + 260) - 130
        pen.rect(x - 5, FL - 300, x + 5, FL, (30, 26, 40))
        pen.rect(x - 5, FL - 300, x + 40, FL - 292, (30, 26, 40))
        pen.circle(x + 40, FL - 286, 8, (255, 220, 160))
    for i in range(10):
        x = (i * 140 - t * 520) % (PW + 140) - 70
        pen.line([(x, FL + 40), (x + 70, FL + 40)], (100, 92, 110), 4)
    ph = t * 2 * math.pi * 2.3
    draw_person(pen, p_run(ph), 480, FL, 1.0, 1, "B")
    for i in range(3):  # breath puffs in the cold
        k = (t * 1.2 + i / 3) % 1
        pen.circle(560 + 50 * k, FL - 230 - 10 * k, 6 + 14 * k, (240, 240, 255, int(110 * (1 - k))))
    L.append((820, FL - 40, 300, (255, 160, 90), 0.5))


@scene("sleep", "bedroom")
def _(pen, t, L):
    shake = math.sin(t * 60) * 3
    pen.rect(100 + shake, FL - 180, 150 + shake, FL - 125, (200, 50, 50), r=8)
    pen.text(125 + shake, FL - 152, "8:47", 15, (255, 255, 255))
    for i in range(3):
        a = -0.6 + i * 0.6
        pen.line([(125 + 40 * math.sin(a), FL - 190 - 20 * math.cos(a)), (125 + 56 * math.sin(a), FL - 202 - 28 * math.cos(a))], (255, 230, 120), 3)
    swat = max(0, math.sin(t * 2.0)) ** 4
    pose = body((0, -135), torso=-1.52, legs=(1.52, 1.56, 1.6, 1.62), arms=(0.4, 0.6, lerp(-0.3, -1.7, swat), lerp(0.3, -1.6, swat)), head=-0.1)
    draw_person(pen, pose, 360, FL, 1.0, 1, "A")
    pen.rect(380, FL - 150, 780, FL - 100, (90, 110, 170), r=16)  # blanket
    zzz(pen, 290, FL - 200, t)
    L.append((800, 240, 300, (255, 240, 200), 0.5))


@scene("gym", "gym")
def _(pen, t, L):
    k = 0.5 - 0.5 * math.cos(t * 2 * math.pi / 1.3)
    k = ease(k)
    pose = body((0, -114), legs=(-0.22, -0.18, 0.22, 0.18), arms=(lerp(0.3, 3.05, k), lerp(3.0, 3.12, k), lerp(0.35, 3.1, k), lerp(3.05, 3.14, k)))
    x0 = 560
    draw_person(pen, pose, x0, FL, 1.0, 1, "B")
    hx, hy = x0 + pose["hdR"][0], FL + pose["hdR"][1]
    pen.circle(hx, hy, 48, (30, 30, 34), outline=(120, 120, 130), w=5)  # side view: plate + bar end
    pen.circle(hx, hy, 30, (44, 44, 50))
    pen.circle(hx, hy, 8, (170, 170, 180))
    if k > 0.9:  # effort sweat
        pen.circle(x0 + 40, FL - 240, 5, (150, 200, 255))
    L.append((200, 220, 280, (255, 150, 80), 0.7))


@scene("fastfood", "diner")
def _(pen, t, L):
    c = (t * 1.4) % 1
    bite = math.sin(min(1, c / 0.5) * math.pi)
    pose = p_sit_chair(arms=(1.1, 1.6, lerp(1.1, 0.4, bite), lerp(1.6, 2.8, bite)), torso=0.2)
    draw_person(pen, pose, 400, FL, 1.0, 1, "A")
    hx, hy = 400 + pose["hdR"][0], FL + pose["hdR"][1]
    pen.circle(hx + 8, hy - 4, 16, (200, 130, 50))
    pen.rect(hx - 8, hy - 6, hx + 24, hy, (100, 50, 30))
    pen.rect(820, FL - 210, 850, FL - 150, (220, 40, 40))
    pen.line([(836, FL - 210), (846, FL - 240)], (255, 255, 255), 4)
    for i in range(3):
        pen.rect(620 + i * 50, FL - 162, 660 + i * 50, FL - 150, (240, 200, 80))
    pen.rect(700, FL - 180, 760, FL - 150, (200, 40, 40), r=4)
    pen.text(730, FL - 165, "XL", 16, (255, 220, 80))
    L.append((540, 140, 300, (255, 220, 160), 0.35))


@scene("study", "study")
def _(pen, t, L):
    w_ = math.sin(t * 14) * 0.08
    pose = p_sit_chair(arms=(1.1, 1.5, 1.05 + w_, 1.62 - w_), torso=0.22, head=0.15)
    draw_person(pen, pose, 420, FL, 1.0, 1, "B")
    pen.rect(560, FL - 156, 680, FL - 150, (250, 250, 245))
    pen.line([(800, FL - 150), (780, FL - 230)], (60, 60, 60), 6)  # lamp
    pen.poly([(740, FL - 230), (820, FL - 230), (800, FL - 260), (760, FL - 260)], (90, 140, 90))
    L.append((780, FL - 200, 230, (255, 230, 160), 1.0))
    ang = t * 6
    pen.circle(640, 300, 40, (235, 235, 230), outline=(60, 60, 60), w=4)
    pen.line([(640, 300), (640 + 30 * math.sin(ang), 300 - 30 * math.cos(ang))], (30, 30, 30), 3)
    pen.line([(640, 300), (640 + 20 * math.sin(ang / 12), 300 - 20 * math.cos(ang / 12))], (30, 30, 30), 4)


@scene("party", "club")
def _(pen, t, L):
    for i in range(4):
        a = math.sin(t * 1.5 + i * 1.7) * 0.6
        col = [(255, 60, 200), (80, 160, 255), (255, 220, 80), (120, 255, 160)][i]
        x0 = 140 + i * 260
        pen.poly([(x0, 0), (x0 + 30, 0), (x0 + 15 + 600 * math.sin(a) + 120, FL), (x0 + 15 + 600 * math.sin(a) - 120, FL)], col + (40,))
    for i in range(14):
        c = [(255, 80, 80), (80, 255, 120), (80, 160, 255), (255, 220, 80)][(i + int(t * 4)) % 4]
        pen.circle(40 + i * 76, 212 + 18 * (i % 2), 7, c)
    for i, x in enumerate((150, 260, 760, 880, 980)):
        ph = t * 7 + i
        pose = body((0, -110 + 4 * math.sin(ph)), torso=0.1 * math.sin(ph), legs=(-0.15, 0.1, 0.15, -0.1),
                    arms=(2.4 + 0.4 * math.sin(ph), 2.9, 2.6 - 0.4 * math.sin(ph), 3.0))
        draw_person(pen, pose, x, FL, 0.95, 1 if i % 2 else -1, None, grey=True)
    ph = t * 8
    pose = body((0, -110 + 5 * math.sin(ph)), torso=0.12 * math.sin(ph / 2), legs=(-0.2, 0.1, 0.2, -0.1),
                arms=(2.7 + 0.3 * math.sin(ph), 3.1, 2.2 + 0.5 * math.sin(ph + 1), 2.8))
    draw_person(pen, pose, 520, FL, 1.05, 1, "A")
    L.append((540, 60, 200, (255, 120, 255), 0.6))


@scene("coding", "coding")
def _(pen, t, L):
    pen.rect(700, FL - 330, 920, FL - 190, (16, 18, 26), outline=(80, 80, 90), w=6, r=6)
    rng = random.Random(4)
    off = int(t * 10)
    for i in range(9):
        r2 = random.Random(i + off)
        ww = r2.randint(40, 170)
        x0 = 716 + r2.randint(0, 3) * 14
        pen.rect(x0, FL - 318 + i * 14, min(906, x0 + ww), FL - 310 + i * 14, [(90, 200, 255), (255, 200, 90), (150, 255, 150), (220, 220, 230)][r2.randint(0, 3)])
    pen.rect(800, FL - 190, 820, FL - 150, (80, 80, 90))
    L.append((810, FL - 260, 300, (90, 170, 255), 1.0))
    j = math.sin(t * 36) * 0.05
    pose = p_sit_chair(arms=(1.05 + j, 1.62, 1.0 - j, 1.66), torso=0.16)
    draw_person(pen, pose, 420, FL, 1.0, 1, "B")
    pen.rect(640, FL - 180, 670, FL - 150, (230, 230, 230), r=4)  # mug + steam
    for i in range(2):
        k = (t * 0.8 + i / 2) % 1
        pen.circle(655 + 8 * math.sin(k * 6), FL - 190 - 50 * k, 6 + 6 * k, (220, 220, 230, int(120 * (1 - k))))


@scene("shopping", "mall")
def _(pen, t, L):
    x = 200 + t * 140
    ph = t * 2 * math.pi * 1.6
    pose = p_walk(ph)
    pose["hdL"], pose["elL"] = (pose["hdL"][0], pose["hdL"][1] + 4), pose["elL"]
    draw_person(pen, pose, x, FL, 1.0, 1, "A")
    for k, cols in (("hdL", ((220, 60, 60), (240, 200, 70))), ("hdR", ((60, 90, 200), (30, 30, 30)))):
        hx, hy = x + pose[k][0], FL + pose[k][1]
        for j, c in enumerate(cols):
            pen.rect(hx - 34 + j * 22, hy + 6, hx + 6 + j * 22, hy + 66, c, r=4)
            pen.line([(hx - 20 + j * 22, hy + 6), (hx - 8 + j * 22, hy - 4), (hx + 2 + j * 22, hy + 6)], (40, 40, 40), 3)
    # floating receipts / card swipe
    k = (t * 0.9) % 1
    pen.rect(x + 40, FL - 300 - 60 * k, x + 120, FL - 250 - 60 * k, (240, 240, 240, int(255 * (1 - k))), r=4)
    pen.text(x + 80, FL - 275 - 60 * k, "-$499", 20, (220, 30, 30, int(255 * (1 - k))))
    L.append((300, 400, 300, (255, 230, 190), 0.4))
    L.append((800, 400, 300, (255, 230, 190), 0.4))


def bike(pen, x, t, rider_style, speed=2.0, box=True):
    wy = FL - 48
    pen.circle(x - 80, wy, 48, None, outline=(20, 20, 24), w=8)
    pen.circle(x + 90, wy, 48, None, outline=(20, 20, 24), w=8)
    pen.circle(x - 80, wy, 44, None, outline=(150, 150, 160), w=3)
    pen.circle(x + 90, wy, 44, None, outline=(150, 150, 160), w=3)
    seat, bar, crank = (x - 20, FL - 150), (x + 70, FL - 165), (x, wy)
    pen.line([(x - 80, wy), crank, seat, (x - 80, wy)], (40, 160, 110), 7)
    pen.line([crank, (x + 60, FL - 140), seat], (40, 160, 110), 7)
    pen.line([(x + 60, FL - 140), (x + 90, wy)], (40, 160, 110), 7)
    pen.line([(x + 60, FL - 140), bar], (40, 40, 40), 6)
    ph = t * 2 * math.pi * speed
    hip = (seat[0] - x, seat[1] - FL - 4)
    pose = {}
    pose["hip"] = hip
    pose["neck"] = (hip[0] + L_TO * math.sin(0.65), hip[1] - L_TO * math.cos(0.65))
    pose["head"] = (pose["neck"][0] + 30, pose["neck"][1] - 18)
    for side, off in (("L", math.pi), ("R", 0.0)):
        pd = (math.cos(ph + off) * 22, wy - FL + math.sin(ph + off) * 22)
        pose["ft" + side] = pd
        pose["kn" + side] = ik(hip, pd, L_TH, L_SH, sign=1)
        hb = (bar[0] - x, bar[1] - FL)
        pose["hd" + side] = hb
        pose["el" + side] = ik(pose["neck"], hb, L_UA, L_FA, sign=-1)
    if box:
        pen.rect(x - 150, FL - 330, x - 60, FL - 240, (40, 170, 110), outline=(20, 90, 60), w=4, r=6)
        pen.text(x - 105, FL - 285, "GO", 30, (255, 255, 255))
    draw_person(pen, pose, x, FL, 1.0, 1, rider_style)


@scene("delivery", "rainnight")
def _(pen, t, L):
    for i in range(8):
        x = (i * 170 - t * 600) % (PW + 170) - 85
        pen.line([(x, FL + 50), (x + 80, FL + 50)], (120, 120, 90), 5)
        pen.rect(x, FL + 60, x + 30, FL + 120, (255, 210, 120, 30))
    bike(pen, 520, t, "B")
    pen.poly([(610, FL - 170), (PW, FL - 260), (PW, FL - 40)], (255, 240, 180, 40))
    L.append((620, FL - 168, 120, (255, 240, 180), 0.9))
    rain(pen, t, 160)


def car(pen, x, y, col, broken=False, t=0.0, hood=False):
    pen.poly([(x - 230, y - 40), (x - 220, y - 110), (x - 120, y - 120), (x - 60, y - 190), (x + 90, y - 190), (x + 160, y - 120), (x + 240, y - 110), (x + 250, y - 40)], col, outline=OUTLINE, w=4)
    pen.poly([(x - 40, y - 180), (x + 80, y - 180), (x + 140, y - 122), (x - 90, y - 122)], (120, 160, 200) if not broken else (70, 80, 90))
    pen.line([(x + 25, y - 180), (x + 25, y - 122)], col, 6)
    for wx in (x - 140, x + 160):
        pen.circle(wx, y - 36, 42, (20, 20, 24))
        pen.circle(wx, y - 36, 20, (150, 150, 160) if not broken else (90, 80, 70))
    pen.circle(x + 236, y - 90, 10, (255, 240, 180) if not broken else (80, 70, 60))
    if broken:
        for i in range(6):
            rng = random.Random(i)
            pen.circle(x + rng.randint(-200, 220), y - rng.randint(50, 110), rng.randint(8, 18), (120, 70, 40))
        if hood:
            pen.poly([(x + 160, y - 120), (x + 250, y - 110), (x + 230, y - 230), (x + 170, y - 210)], col, outline=OUTLINE, w=4)
        for i in range(5):  # smoke
            k = (t * 0.6 + i / 5) % 1
            pen.circle(x + 210 + 40 * k, y - 140 - 180 * k, 14 + 34 * k, (150, 150, 160, int(150 * (1 - k))))


@scene("brokencar", "rainroad")
def _(pen, t, L):
    car(pen, 640, FL + 10, (150, 40, 44), broken=True, t=t, hood=True)
    ph = t * 2 * math.pi * 0.7
    s = math.sin(ph)
    pose = body((0, -100), torso=1.0, legs=(0.5 + 0.25 * s, 0.1, -0.35 - 0.25 * s, -0.6), arms=(1.45, 1.55, 1.5, 1.6), head=-0.6)
    draw_person(pen, pose, 300, FL, 1.0, 1, "A")
    rain(pen, t, 180)


@scene("sportscar", "sunset")
def _(pen, t, L):
    for i in range(6):
        x = (i * 220 - t * 700) % (PW + 220) - 110
        pen.line([(x, FL + 70), (x + 110, FL + 70)], (220, 210, 200), 6)
    for i in range(4):  # palm silhouettes scrolling
        x = (i * 330 - t * 300) % (PW + 330) - 165
        pen.line([(x, FL - 10), (x + 20, FL - 330)], (50, 30, 50), 12)
        for a in (-1.2, -0.6, 0.0, 0.6, 1.2):
            pen.line([(x + 20, FL - 330), (x + 20 + 90 * math.sin(a), FL - 330 + 40 * abs(math.cos(a)) - 10)], (50, 30, 50), 8)
    y = FL + 40 + math.sin(t * 9) * 1.5
    car(pen, 520, y, (40, 90, 200))
    hx, hy = 540, y - 150
    pose = {k: (0, 0) for k in ("head", "neck", "hip", "knL", "ftL", "knR", "ftR", "elL", "hdL", "elR", "hdR")}
    pen.circle(hx, hy, HEAD_R + 3, OUTLINE)
    pen.circle(hx, hy, HEAD_R, SKIN)
    pen.rect(hx - HEAD_R, hy - 14, hx + HEAD_R, hy - 4, BAND)
    pen.line([(hx - HEAD_R, hy - 9), (hx - HEAD_R - 26, hy - 4 + math.sin(t * 20) * 4)], BAND, 5)
    pen.line([(hx + 20, hy + 30), (hx + 60, hy + 26)], OUTLINE, 15)
    pen.line([(hx + 20, hy + 30), (hx + 60, hy + 26)], SKIN, 9)
    L.append((700, FL * 0.72, 320, (255, 200, 120), 0.8))


@scene("bills", "bills")
def _(pen, t, L):
    sw = math.sin(t * 1.6) * 0.25
    bx, by = 540 + 120 * math.sin(sw), 120 + 120 * math.cos(sw) - 120 + 120
    pen.line([(540, 0), (bx, by)], (30, 30, 30), 3)
    pen.circle(bx, by + 10, 16, (255, 230, 150))
    L.append((bx, by + 10, 300, (255, 220, 140), 0.8))
    br = math.sin(t * 2.5) * 0.03
    pose = p_sit_chair(arms=(0.95, 2.75 + br, 0.9, 2.7 - br), torso=0.55 + br, head=0.35)
    draw_person(pen, pose, 230, FL, 1.0, 1, "A")


@scene("ceo", "ceo")
def _(pen, t, L):
    b = math.sin(t * 1.6) * 0.03
    pose = body((0, -60), torso=-0.28 + b, legs=(1.4, 0.2, 1.5, 0.25), arms=(-2.6, 2.4, -2.5, 2.3), head=0.1)
    draw_person(pen, pose, 380, FL, 1.0, 1, "B")
    pen.rect(620, FL - 190, 760, FL - 150, (40, 40, 46), r=4)
    pen.rect(630, FL - 240, 750, FL - 190, (60, 60, 70), r=4)
    pen.rect(640, FL - 232, 740, FL - 198, (90, 200, 140))
    pen.line([(650, FL - 205), (680, FL - 215), (700, FL - 210), (730, FL - 228)], (255, 255, 255), 3)
    pen.rect(780, FL - 180, 806, FL - 150, (240, 240, 240), r=4)
    for i in range(2):
        k = (t * 0.8 + i / 2) % 1
        pen.circle(793 + 8 * math.sin(k * 6), FL - 190 - 40 * k, 5 + 5 * k, (255, 255, 255, int(110 * (1 - k))))
    L.append((540, FL - 300, 420, (255, 180, 110), 0.5))


@scene("stairs", "stairs")
def _(pen, t, L):
    br = math.sin(t * 7) * 0.05
    pose = body((0, -104), torso=0.95 + br, legs=(-0.25, -0.05, 0.2, 0.05), arms=(0.35, 0.15, 0.45, 0.2), head=0.4 + br)
    draw_person(pen, pose, 380, FL, 1.0, 1, "A")
    for i in range(3):
        k = (t * 1.5 + i / 3) % 1
        pen.circle(440 + i * 14, FL - 200 + 120 * k, 5, (150, 200, 255, int(255 * (1 - k))))
    pen.text(470, FL - 300, "*huff*", 30, (230, 230, 230, int(200 * (0.5 + 0.5 * math.sin(t * 7)))), weight="Regular")


@scene("summit", "summit")
def _(pen, t, L):
    w_ = math.sin(t * 3) * 0.08
    pose = body((0, -114), legs=(-0.25, -0.2, 0.25, 0.2), arms=(-2.75 + w_, -2.95 + w_, 2.75 - w_, 2.95 - w_), head=-0.15)
    draw_person(pen, pose, 560, FL - 28, 1.0, 1, "B")
    pen.line([(470, FL - 20), (470, FL - 210)], (60, 60, 60), 6)
    wv = math.sin(t * 8) * 10
    pen.poly([(470, FL - 210), (570, FL - 190 + wv), (470, FL - 160)], (220, 40, 50))
    for i in range(3):
        x = (200 + i * 90 + t * 80) % PW
        y = 150 + i * 30 + math.sin(t * 3 + i) * 10
        pen.line([(x - 14, y - 6), (x, y), (x + 14, y - 6)], (40, 40, 60), 3)
    L.append((820, FL * 0.78, 350, (255, 220, 160), 0.8))


@scene("alone", "alone")
def _(pen, t, L):
    pose = body((0, -40), torso=0.05, legs=(1.45, 0.4, 1.5, 0.45), arms=(0.6, 2.4, 0.7, 2.5), head=0.35)
    draw_person(pen, pose, 380, FL, 1.0, 1, "A")
    hx, hy = 380 + pose["hdR"][0], FL + pose["hdR"][1]
    pen.rect(hx - 8, hy - 16, hx + 10, hy + 14, (200, 225, 255), r=4)
    L.append((hx, hy, 160, (120, 170, 255), 0.9))
    rain(pen, t, 40, seed=9, col=(120, 130, 160, 120))


@scene("porch", "porch")
def _(pen, t, L):
    for i in range(16):
        x = 60 + i * 64
        y = 140 + 20 * math.sin(i * 0.8)
        c = (255, 220, 140) if (i + int(t * 3)) % 3 else (255, 250, 220)
        pen.circle(x, y, 8, c)
        L.append((x, y, 40, (255, 200, 120), 0.4))
    for i, x in enumerate((220, 760, 880)):
        ph = t * 3 + i
        pose = p_talk(ph, 0.6)
        draw_person(pen, pose, x, FL, 0.95, 1 if x < 500 else -1, None, grey=True)
    pose = body((0, -114), arms=(-0.15, -0.1, 2.5 + 0.15 * math.sin(t * 3), 2.9))
    draw_person(pen, pose, 520, FL, 1.05, 1, "B")
    hx, hy = 520 + pose["hdR"][0] * 1.05, FL + pose["hdR"][1] * 1.05
    pen.rect(hx - 10, hy - 30, hx + 10, hy, (220, 60, 60), r=3)
    pen.rect(40, FL - 120, 150, FL - 90, (40, 40, 40))  # grill + smoke
    for i in range(4):
        k = (t * 0.5 + i / 4) % 1
        pen.circle(95 + 20 * math.sin(k * 5), FL - 130 - 150 * k, 10 + 20 * k, (230, 230, 230, int(120 * (1 - k))))


# -------------------------------------------------------------- story / time

INTRO = 7.6
SHOT1, SHOT2, CARD, END = 2.9, 3.2, 1.6, 4.4
PHASE1 = [("gaming", "run"), ("sleep", "gym"), ("fastfood", "study"), ("party", "coding"), ("shopping", "delivery")]
PHASE2 = [("brokencar", "sportscar"), ("bills", "ceo"), ("stairs", "summit"), ("alone", "porch")]
BUBBLES = [  # (t, speaker, text)
    (0.25, "A", "BRO, GAMING ALL NIGHT TONIGHT?"),
    (2.05, "B", "CAN'T. I TRAIN AT 6 AM."),
    (3.85, "A", "YOU ONLY LIVE *ONCE*, BRO!"),
    (5.75, "B", "*EXACTLY*."),
]


def timeline():
    tl, t = [], 0.0
    tl.append(("intro", t, INTRO, None))
    t += INTRO
    for p in PHASE1:
        tl.append(("pair1", t, SHOT1, p))
        t += SHOT1
    tl.append(("card", t, CARD, "10 YEARS *LATER*"))
    t += CARD
    for p in PHASE2:
        tl.append(("pair2", t, SHOT2, p))
        t += SHOT2
    tl.append(("end", t, END, PHASE2[-1]))
    t += END
    return tl, t


def panel(name, t, cam=1.0):
    bgname, fn = SC[name]
    base = render_bg(bgname).copy()
    lay = Image.new("RGBA", (PW * K, PH * K), (0, 0, 0, 0))
    lights = []
    fn(Pen(lay), t, lights)
    lay = lay.resize((PW, PH), Image.LANCZOS)
    glow = Image.new("RGB", (PW // 4, PH // 4), 0)
    gd = ImageDraw.Draw(glow)
    for x, y, r, c, a in lights:
        cc = tuple(int(v * a * 0.6) for v in c)
        gd.ellipse([(x - r) / 4, (y - r) / 4, (x + r) / 4, (y + r) / 4], fill=cc)
    glow = glow.filter(ImageFilter.GaussianBlur(14)).resize((PW, PH), Image.BILINEAR)
    base.paste(lay, (0, 0), lay)
    arr = np.asarray(base).astype(np.float32) + np.asarray(glow).astype(np.float32) * 0.8
    img = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8))
    if cam > 1.001:
        cw, ch = PW / cam, PH / cam
        cy = PH * 0.56  # bias toward the floor, where the characters are
        y0 = min(max(0, cy - ch / 2), PH - ch)
        img = img.crop(((PW - cw) / 2, y0, (PW + cw) / 2, y0 + ch)).resize((PW, PH), Image.BICUBIC)
    # vignette
    return img


@lru_cache(maxsize=1)
def vignette():
    y = np.linspace(-1, 1, H)[:, None]
    x = np.linspace(-1, 1, W)[None, :]
    v = 1 - 0.35 * (x ** 2) - 0.2 * (y ** 2)
    return np.clip(v, 0, 1)[..., None].astype(np.float32)


@lru_cache(maxsize=1)
def grain():
    rng = np.random.default_rng(3)
    return [rng.normal(0, 3.0, (H // 2, W // 2)).astype(np.float32) for _ in range(6)]


def label(d, text, x, y, alpha=255):
    if alpha < 5:
        return
    tw = d.textlength(text.replace("*", ""), font=font(54))
    d.rounded_rectangle([x - tw / 2 - 26, y - 40, x + tw / 2 + 26, y + 38], radius=14, fill=(8, 8, 12, int(170 * alpha / 255)))
    draw_rich(d, (x, y), text, 54, alpha=alpha)


def bubble(d, x, y, text, chars, alpha, tail_x):
    f = font(40)
    plain = text.replace("*", "")
    tw = d.textlength(plain, font=f)
    x0, x1 = x - tw / 2 - 28, x + tw / 2 + 28
    y0, y1 = y - 44, y + 34
    d.rounded_rectangle([x0, y0, x1, y1], radius=18, fill=(14, 14, 18, int(235 * alpha / 255)), outline=(235, 235, 235, alpha), width=3)
    d.polygon([(tail_x - 14, y1 - 2), (tail_x + 14, y1 - 2), (tail_x, y1 + 26)], fill=(14, 14, 18, int(235 * alpha / 255)))
    d.line([(tail_x - 14, y1), (tail_x, y1 + 26), (tail_x + 14, y1)], fill=(235, 235, 235, alpha), width=3)
    draw_rich(d, (x, y - 5), text, 40, max_chars=chars, alpha=alpha)


def intro_frame(t):
    img = render_bg("intro", PW, 1660).copy()
    lay = Image.new("RGBA", (PW * K, 1660 * K), (0, 0, 0, 0))
    pen = Pen(lay)
    fl = 1250
    for i, x in enumerate((120, 980)):  # passers-by
        xx = (x + (t * 60 if i == 0 else -t * 50)) % (PW + 100) - 50
        draw_person(pen, p_walk(t * 7 + i), xx, fl, 1.1, 1 if i == 0 else -1, None, grey=True)
    speaking = None
    for bt, who, _ in BUBBLES:
        if t >= bt:
            speaking = who
    ta = p_talk(t) if speaking == "A" else p_stand(t)
    tb = p_talk(t + 1) if speaking == "B" else p_stand(t + 1)
    draw_person(pen, ta, 360, fl, 1.6, 1, "A")
    draw_person(pen, tb, 720, fl, 1.6, -1, "B")
    # gym bag for B
    hx, hy = 720 - tb["hdL"][0] * 1.6, fl + tb["hdL"][1] * 1.6
    pen.rect(hx - 40, hy + 4, hx + 40, hy + 54, (30, 80, 160), r=12)
    lay = lay.resize((PW, 1660), Image.LANCZOS)
    img.paste(lay, (0, 0), lay)
    d = ImageDraw.Draw(img, "RGBA")
    for i, (bt, who, text) in enumerate(BUBBLES):
        nxt = BUBBLES[i + 1][0] if i + 1 < len(BUBBLES) else INTRO + 1
        if bt <= t < nxt:
            lt = t - bt
            a = int(255 * ease(lt / 0.15))
            if who == "A":
                bubble(d, 420, 700, text, int(lt * 30), a, 360)
            else:
                bubble(d, 660, 700, text, int(lt * 30), a, 720)
    full = Image.new("RGB", (W, H), (0, 0, 0))
    full.paste(img, (0, TOP_Y))
    return full


def frame(fi):
    t = fi / FPS
    tl, total = timeline()
    seg = tl[-1]
    for s in tl:
        if s[1] <= t < s[1] + s[2]:
            seg = s
            break
    kind, t0, dur, data = seg
    lt = t - t0
    if kind == "intro":
        img = intro_frame(lt)
        fade_out = 1 - ease((lt - dur + 0.25) / 0.25)
        arr = np.asarray(img).astype(np.float32) * fade_out
    elif kind == "card":
        img = Image.new("RGB", (W, H), (6, 6, 8))
        d = ImageDraw.Draw(img, "RGBA")
        a = int(255 * ease(lt / 0.3) * (1 - ease((lt - dur + 0.3) / 0.3)))
        draw_rich(d, (W / 2, H / 2), data, 96, alpha=a)
        d.line([(W / 2 - 300 * ease(lt / 0.8), H / 2 + 80), (W / 2 + 300 * ease(lt / 0.8), H / 2 + 80)], fill=(200, 200, 200, a // 2), width=3)
        arr = np.asarray(img).astype(np.float32)
    else:
        top_name, bot_name = data
        ptime = lt if kind != "end" else SHOT2 + lt
        cam = 1.10 + 0.06 * min(1, ptime / SHOT2)
        img = Image.new("RGB", (W, H), (0, 0, 0))
        img.paste(panel(top_name, ptime, cam), (0, TOP_Y))
        img.paste(panel(bot_name, ptime, cam), (0, BOT_Y))
        d = ImageDraw.Draw(img, "RGBA")
        d.rectangle([0, TOP_Y + PH, W, BOT_Y], fill=(8, 8, 10))
        d.line([(0, TOP_Y + PH + 10), (W, TOP_Y + PH + 10)], fill=(230, 230, 230, 160), width=2)
        if kind == "pair1":
            top_l, bot_l = "EASY *NOW*", "HARD *NOW*"
        else:
            top_l, bot_l = "HARD *LATER*", "EASY *LATER*"
        la = 255
        if kind == "end":
            la = int(255 * (1 - ease(lt / 0.4)))
        label(d, top_l, W / 2, TOP_Y + PH - 60, la)
        label(d, bot_l, W / 2, BOT_Y + 60, la)
        if kind == "end":
            k = ease(lt / 0.5)
            d.rectangle([0, 0, W, H], fill=(0, 0, 0, int(200 * k)))
            draw_rich(d, (W / 2, H / 2 - 150), "DISCIPLINE *NOW*.", 104, alpha=int(255 * k))
            k2 = ease((lt - 0.6) / 0.5)
            draw_rich(d, (W / 2, H / 2 - 10), "FREEDOM *LATER*.", 104, alpha=int(255 * k2))
            k3 = ease((lt - 1.5) / 0.5)
            draw_rich(d, (W / 2, H / 2 + 150), "WHICH ONE ARE YOU *CHOOSING*?", 52, alpha=int(255 * k3))
        arr = np.asarray(img).astype(np.float32)
        if kind != "end":  # quick flash-cut in
            fin = ease(lt / 0.12) if fi > 0 else 1.0
            arr *= 0.35 + 0.65 * fin
    arr *= vignette()
    g = grain()[fi % 6]
    arr += np.repeat(np.repeat(g, 2, 0), 2, 1)[..., None]
    return np.clip(arr, 0, 255).astype(np.uint8).tobytes()


# -------------------------------------------------------------------- audio
SR = 48000


def sfx_track(total, path):
    n = int(total * SR)
    out = np.zeros(n, np.float32)
    rng = np.random.default_rng(2)

    def add(sig, at):
        i = int(at * SR)
        if 0 <= i < n:
            j = min(n, i + len(sig))
            out[i:j] += sig[: j - i]

    def whoosh(dur=0.45, amp=0.35):
        k = np.arange(int(dur * SR)) / SR
        nz = np.convolve(rng.normal(0, 1, len(k)), np.ones(30) / 30, mode="same")
        return (amp * nz * np.sin(np.pi * k / dur) ** 2).astype(np.float32)

    def boom(dur=1.4, f0=60, amp=0.7):
        k = np.arange(int(dur * SR)) / SR
        f = f0 * np.exp(-k * 2.5)
        return (amp * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-k * 3)).astype(np.float32)

    def pop():
        k = np.arange(int(0.08 * SR)) / SR
        return (0.25 * np.sin(2 * np.pi * (600 + 900 * k / 0.08) * k) * np.exp(-k * 40)).astype(np.float32)

    def tick():
        k = np.arange(int(0.02 * SR)) / SR
        return (0.05 * np.sin(2 * np.pi * 2400 * k) * np.exp(-k * 200)).astype(np.float32)

    tl, _ = timeline()
    for kind, t0, dur, data in tl:
        if kind == "intro":
            for bt, _, text in BUBBLES:
                add(pop(), t0 + bt)
                for i, ch in enumerate(text.replace("*", "")):
                    if ch != " ":
                        add(tick(), t0 + bt + i / 30)
        elif kind in ("pair1", "pair2"):
            add(whoosh(), t0 - 0.15)
        elif kind == "card":
            add(whoosh(0.9, 0.5), t0 - 0.2)
            add(boom(), t0 + 0.05)
        elif kind == "end":
            add(boom(2.2, 45, 0.9), t0)
            add(boom(1.6, 55, 0.6), t0 + 0.6)
    import wave
    st = np.stack([out, out], 1)
    st = st / max(1e-6, np.abs(st).max()) * 0.8
    with wave.open(path, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((st * 32767).astype("<i2").tobytes())


def soundtrack(total, out_wav, music, music_start, music_vol, sfx_vol):
    sfx = out_wav + ".sfx.wav"
    sfx_track(total, sfx)
    if not music:
        os.replace(sfx, out_wav)
        return
    fo = max(0.0, total - 1.8)
    flt = (f"[0:a]atrim=start={music_start}:duration={total},asetpts=PTS-STARTPTS,aresample={SR},"
           f"afade=t=out:st={fo}:d=1.8,volume={music_vol}[m];[1:a]volume={sfx_vol}[s];"
           f"[m][s]amix=inputs=2:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=11,aresample={SR}[o]")
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", music, "-i", sfx, "-filter_complex", flt,
                    "-map", "[o]", "-ac", "2", "-t", str(total), out_wav], check=True)
    os.remove(sfx)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("out")
    ap.add_argument("--music")
    ap.add_argument("--music-start", type=float, default=0.0)
    ap.add_argument("--music-vol", type=float, default=1.0)
    ap.add_argument("--sfx-vol", type=float, default=0.5)
    ap.add_argument("--workers", type=int, default=os.cpu_count())
    ap.add_argument("--preview", type=float, nargs="*")
    a = ap.parse_args()
    tl, total = timeline()
    if a.preview is not None:
        for s in a.preview:
            Image.frombytes("RGB", (W, H), frame(int(s * FPS))).save(f"{a.out}_{s:05.1f}.png")
        return
    wav = a.out + ".wav"
    soundtrack(total, wav, a.music, a.music_start, a.music_vol, a.sfx_vol)
    nf = int(total * FPS)
    ff = subprocess.Popen(["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                           "-i", wav, "-c:v", "libx264", "-preset", "slow", "-crf", "20", "-pix_fmt", "yuv420p", "-profile:v", "high",
                           "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", a.out], stdin=subprocess.PIPE)
    with Pool(a.workers) as pool:
        for i, buf in enumerate(pool.imap(frame, range(nf), chunksize=4)):
            ff.stdin.write(buf)
            if i % 150 == 0:
                print(f"frame {i}/{nf}", file=sys.stderr, flush=True)
    ff.stdin.close()
    ff.wait()
    os.remove(wav)
    print(a.out, f"{total:.1f}s")


if __name__ == "__main__":
    main()
