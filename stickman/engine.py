"""Stickman short-video engine: PIL + numpy, 2x supersampling, 1080x1920 @ 30 fps.

Design coordinates are always 1080x1920; Canvas scales them to the
supersampled image. Scenes are rendered in parallel into mp4 segments and
concatenated with the synthesized soundtrack.
"""
import math
import os
import random
import subprocess
import sys
from dataclasses import dataclass, field
from typing import Callable, Optional

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

W, H = 1080, 1920
FPS = 30
SS = 2  # supersampling factor
FONT_BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
FONT_COND = "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf"

# palette
WALL = (36, 40, 50)
WALL_DARK = (26, 29, 37)
FLOOR = (30, 32, 38)
WARM = (255, 214, 130)
HERO = (246, 246, 246)
HERO_LINE = (120, 124, 134)
GREY = (150, 155, 165)
GREY_LINE = (70, 74, 84)
BLACK = (0, 0, 0)

_fonts = {}


def font(size, path=FONT_BOLD):
    key = (size, path)
    if key not in _fonts:
        _fonts[key] = ImageFont.truetype(path, int(size))
    return _fonts[key]


# ---------------------------------------------------------------- easing / math
def clamp(x, a=0.0, b=1.0):
    return a if x < a else b if x > b else x


def ease(x):
    x = clamp(x)
    return x * x * (3 - 2 * x)


def ease_out(x):
    x = clamp(x)
    return 1 - (1 - x) ** 3


def lerp(a, b, t):
    return a + (b - a) * t


def seg(t, a, b):
    """0..1 progress of t inside [a, b], eased."""
    return ease((t - a) / max(1e-6, b - a))


# ---------------------------------------------------------------- canvas
class Canvas:
    """Drawing surface in 1080x1920 design units.
    Optional camera transform: screen = (world * k + (tx, ty)) * s."""

    def __init__(self, img: Image.Image, s: float, k: float = 1.0, tx: float = 0.0, ty: float = 0.0):
        self.img = img
        self.s = s
        self.k, self.tx, self.ty = k, tx, ty
        self.d = ImageDraw.Draw(img, "RGBA")

    def cam(self, k=1.0, tx=0.0, ty=0.0):
        self.k, self.tx, self.ty = k, tx, ty
        return self

    def X(self, x):
        return (x * self.k + self.tx) * self.s

    def Y(self, y):
        return (y * self.k + self.ty) * self.s

    def L(self, l):
        return l * self.k * self.s

    def P(self, pts):
        return [(self.X(x), self.Y(y)) for x, y in pts]

    def rect(self, x0, y0, x1, y1, fill, outline=None, width=0, r=0):
        box = [self.X(x0), self.Y(y0), self.X(x1), self.Y(y1)]
        if box[2] < box[0] or box[3] < box[1]:
            return
        wd = max(1, int(self.L(width))) if outline else 0
        if r:
            self.d.rounded_rectangle(box, self.L(r), fill=fill, outline=outline, width=wd)
        else:
            self.d.rectangle(box, fill=fill, outline=outline, width=wd)

    def ellipse(self, cx, cy, rx, ry, fill, outline=None, width=0):
        x, y, a, b = self.X(cx), self.Y(cy), self.L(rx), self.L(ry)
        if a <= 0 or b <= 0:
            return
        self.d.ellipse([x - a, y - b, x + a, y + b], fill=fill, outline=outline,
                       width=max(1, int(self.L(width))) if outline else 0)

    def circle(self, cx, cy, r, fill, outline=None, width=0):
        self.ellipse(cx, cy, r, r, fill, outline, width)

    def poly(self, pts, fill, outline=None, width=0):
        self.d.polygon(self.P(pts), fill=fill, outline=outline,
                       width=max(1, int(self.L(width))) if outline else 1)

    def line(self, pts, fill, width, round_caps=True, min_px=0.0):
        P = self.P(pts)
        w = max(self.L(width), min_px * self.s)
        self.d.line(P, fill=fill, width=max(1, int(round(w))), joint="curve")
        if round_caps and w > 2:
            r = w / 2
            for x, y in (P[0], P[-1]):
                self.d.ellipse([x - r, y - r, x + r, y + r], fill=fill)

    def text(self, x, y, txt, size, fill=(255, 255, 255), anchor="mm", path=FONT_BOLD,
             spacing=0, stroke=0, stroke_fill=None):
        f = font(max(4, self.L(size)), path)
        self.d.text((self.X(x), self.Y(y)), txt, font=f, fill=fill, anchor=anchor,
                    stroke_width=int(self.L(stroke)), stroke_fill=stroke_fill, align="center")

    def text_size(self, txt, size, path=FONT_BOLD):
        f = font(size * self.s, path)
        b = self.d.multiline_textbbox((0, 0), txt, font=f, align="center", spacing=int(8 * self.s))
        return (b[2] - b[0]) / self.s, (b[3] - b[1]) / self.s


def composite(base, layer):
    """Alpha-blend an RGBA layer onto an RGB base (in place)."""
    base.paste(layer, (0, 0), layer)


def glow_layer(size, s, draw_fn, blur):
    """Draw on a transparent layer, blur it and return it for alpha compositing."""
    layer = Image.new("RGBA", size, (0, 0, 0, 0))
    draw_fn(Canvas(layer, s))
    if blur:
        layer = layer.filter(ImageFilter.GaussianBlur(blur * s))
    return layer


# ---------------------------------------------------------------- environment helpers
def room(c: Canvas, wall=WALL, floor_y=1330, floor=FLOOR, top=360, bottom=1560):
    """Basic room box: wall, floor with perspective shade, ceiling shadow."""
    c.rect(0, 0, W, H, (0, 0, 0))
    c.rect(0, top, W, floor_y, wall)
    # subtle vertical gradient on wall
    for i in range(14):
        a = int(60 * (1 - i / 14))
        c.rect(0, top + i * 12, W, top + (i + 1) * 12, (0, 0, 0, a))
    c.rect(0, floor_y, W, bottom, floor)
    c.rect(0, floor_y, W, floor_y + 6, (0, 0, 0, 90))
    for i in range(10):
        a = int(110 * i / 10)
        c.rect(0, floor_y + 6 + i * (bottom - floor_y) / 10, W,
               floor_y + 6 + (i + 1) * (bottom - floor_y) / 10, (0, 0, 0, a))


def ceiling_lamp(base: Image.Image, s, x, top=360, floor_y=1330, width=170, spread=330,
                 strength=60, color=(255, 255, 240)):
    c = Canvas(base, s)
    c.rect(x - width / 2, top + 18, x + width / 2, top + 30, (225, 228, 235), r=4)

    def cone(cc):
        cc.poly([(x - width / 2, top + 30), (x + width / 2, top + 30),
                 (x + spread, floor_y + 40), (x - spread, floor_y + 40)], color + (strength,))
        cc.ellipse(x, floor_y + 70, spread * 1.05, 70, color + (strength + 15,))

    composite(base, glow_layer(base.size, s, cone, 26))
    composite(base, glow_layer(base.size, s,
                                    lambda cc: cc.ellipse(x, top + 26, width * 0.8, 30, color + (150,)), 16))


def window(c: Canvas, x, y, w, h, sky=(70, 110, 170), night=False, frame=(55, 60, 72), panes=2,
           rain=None, t=0.0):
    c.rect(x - 10, y - 10, x + w + 10, y + h + 10, frame)
    if night:
        top, bot = (16, 24, 48), (36, 52, 92)
    else:
        top, bot = (120, 165, 220), sky
    steps = 12
    for i in range(steps):
        col = tuple(int(lerp(top[k], bot[k], i / (steps - 1))) for k in range(3))
        c.rect(x, y + i * h / steps, x + w, y + (i + 1) * h / steps + 1, col)
    if night:
        c.circle(x + w * 0.72, y + h * 0.28, 16, (235, 238, 220))
        rnd = random.Random(int(x))
        for _ in range(8):
            c.circle(x + rnd.random() * w, y + rnd.random() * h * 0.6, 1.6, (230, 230, 255))
    if rain is not None:
        rnd = random.Random(7)
        for _ in range(26):
            rx = x + rnd.random() * w
            ry0 = rnd.random() * h
            ry = y + (ry0 + t * 700) % h
            c.line([(rx, ry), (rx - 4, min(y + h, ry + 22))], (170, 190, 230, 150), 2, False)
    for i in range(1, panes):
        c.rect(x + w * i / panes - 4, y, x + w * i / panes + 4, y + h, frame)
    c.rect(x, y + h * 0.5 - 4, x + w, y + h * 0.5 + 4, frame)


def poster(c: Canvas, x, y, w, h, title, sub=None, bg=(40, 44, 54), fg=(240, 240, 240), accent=(210, 60, 60)):
    c.rect(x, y, x + w, y + h, bg, outline=(90, 94, 104), width=3, r=6)
    c.rect(x + 10, y + 10, x + w - 10, y + 18, accent)
    c.text(x + w / 2, y + h * 0.48, title, min(46, h * 0.32), fg)
    if sub:
        c.text(x + w / 2, y + h * 0.78, sub, min(22, h * 0.16), (180, 184, 194))


def wall_clock(c: Canvas, x, y, r=26, t=0.0, speed=0.0, hour=9.0):
    c.circle(x, y, r + 4, (60, 64, 74))
    c.circle(x, y, r, (230, 232, 236))
    hh = (hour + t * speed / 60) % 12
    mm = (hour * 60 + t * speed) % 60
    a1 = hh / 12 * 2 * math.pi
    a2 = mm / 60 * 2 * math.pi
    c.line([(x, y), (x + math.sin(a1) * r * 0.5, y - math.cos(a1) * r * 0.5)], (30, 30, 30), 4)
    c.line([(x, y), (x + math.sin(a2) * r * 0.8, y - math.cos(a2) * r * 0.8)], (30, 30, 30), 3)


def bench(c: Canvas, x, y, w=260, col=(92, 70, 52)):
    c.rect(x - w / 2, y - 14, x + w / 2, y, col, r=3)
    c.rect(x - w / 2 + 14, y, x - w / 2 + 26, y + 60, (50, 40, 32))
    c.rect(x + w / 2 - 26, y, x + w / 2 - 14, y + 60, (50, 40, 32))


def heavy_bag(c: Canvas, x, top, swing_deg=0.0, length=300, w=110, col=(150, 40, 40), chain=110):
    a = math.radians(swing_deg)
    ax, ay = x, top
    cx, cy = ax + math.sin(a) * chain, ay + math.cos(a) * chain
    c.line([(ax, ay), (cx, cy)], (120, 124, 130), 6, False)
    c.rect(x - 40, top - 10, x + 40, top + 4, (70, 74, 84))
    ux, uy = math.sin(a), math.cos(a)
    px, py = uy, -ux
    pts = []
    for sx, sy in ((-1, 0), (1, 0), (1, 1), (-1, 1)):
        pts.append((cx + px * sx * w / 2 + ux * sy * length, cy + py * sx * w / 2 + uy * sy * length))
    c.poly(pts, col, outline=(40, 16, 16), width=4)
    # rounded bottom + band
    bx, by = cx + ux * length, cy + uy * length
    c.ellipse(bx, by, w / 2, 16, col)
    mid = 0.25
    c.line([(cx + px * -w / 2 + ux * length * mid, cy + py * -w / 2 + uy * length * mid),
            (cx + px * w / 2 + ux * length * mid, cy + py * w / 2 + uy * length * mid)], (30, 30, 34), 10, False)
    c.line([(cx + px * -w / 2 + ux * length * 0.8, cy + py * -w / 2 + uy * length * 0.8),
            (cx + px * w / 2 + ux * length * 0.8, cy + py * w / 2 + uy * length * 0.8)], (30, 30, 34), 10, False)
    return (cx + ux * length * 0.5, cy + uy * length * 0.5)


def sweat(c: Canvas, x, y, t, n=3, seed=1):
    rnd = random.Random(seed)
    for i in range(n):
        ph = (t * 1.6 + rnd.random()) % 1.0
        dx = (rnd.random() - 0.5) * 70
        c.ellipse(x + dx + dx * ph, y - 10 + ph * 60, 5, 8, (160, 200, 255, int(220 * (1 - ph))))


def impact(c: Canvas, x, y, k, col=(255, 240, 180)):
    """Star burst for punches, k in 0..1."""
    if k <= 0 or k >= 1:
        return
    r = 30 + 70 * k
    a = int(255 * (1 - k))
    pts = []
    for i in range(16):
        ang = i / 16 * 2 * math.pi
        rr = r if i % 2 == 0 else r * 0.45
        pts.append((x + math.cos(ang) * rr, y + math.sin(ang) * rr))
    c.poly(pts, col + (a,))


def confetti(c: Canvas, t, n=90, seed=3, area=(0, 380, W, 1500)):
    rnd = random.Random(seed)
    cols = [(255, 210, 80), (240, 90, 90), (90, 190, 255), (120, 230, 140), (250, 250, 250)]
    x0, y0, x1, y1 = area
    for i in range(n):
        sx = x0 + rnd.random() * (x1 - x0)
        sp = 160 + rnd.random() * 200
        st = rnd.random() * 1.2
        y = y0 - 40 + (t - st) * sp
        if y < y0 - 40 or y > y1:
            continue
        x = sx + math.sin(t * 3 + i) * 18
        ang = t * 6 + i
        w, h = 12, 6 * abs(math.cos(ang))
        c.poly([(x - w / 2, y - h), (x + w / 2, y - h), (x + w / 2, y + h), (x - w / 2, y + h)], cols[i % 5])


# ---------------------------------------------------------------- stickman
LIMB = dict(torso=150, head=36, ua=78, la=74, th=98, sh=96)
BASE_POSE = dict(t=0, h=0, ua1=8, la1=4, ua2=-8, la2=-4, th1=3, sh1=0, th2=-3, sh2=0, rot=0)


def pose(**kw):
    p = dict(BASE_POSE)
    p.update(kw)
    return p


def mix(a, b, k):
    return {key: lerp(a.get(key, 0), b.get(key, 0), k) for key in set(a) | set(b)}


def walk_pose(phase, amp=1.0):
    s, co = math.sin(phase), math.cos(phase)
    th1 = 26 * s * amp
    th2 = -26 * s * amp
    return pose(t=3, h=-2,
                th1=th1, sh1=th1 - 34 * max(0, co) * amp,
                th2=th2, sh2=th2 - 34 * max(0, -co) * amp,
                ua1=-22 * s * amp, la1=-22 * s * amp + 18,
                ua2=22 * s * amp, la2=22 * s * amp + 18)


def run_pose(phase):
    s, co = math.sin(phase), math.cos(phase)
    th1, th2 = 48 * s, -48 * s
    return pose(t=14, h=-8,
                th1=th1 + 8, sh1=th1 - 75 * max(0, co) - 18,
                th2=th2 + 8, sh2=th2 - 75 * max(0, -co) - 18,
                ua1=-55 * s, la1=-55 * s + 95,
                ua2=55 * s, la2=55 * s + 95)


POSES = {
    "stand": pose(),
    "idle_arms": pose(ua1=14, la1=30, ua2=-6, la2=10),
    "sad_stand": pose(t=6, h=28, ua1=4, la1=2, ua2=-4, la2=-2),
    "sit": pose(t=-2, th1=88, sh1=0, th2=84, sh2=-2, ua1=18, la1=40, ua2=10, la2=34),
    "sit_sad": pose(t=18, h=36, th1=88, sh1=-4, th2=84, sh2=-8, ua1=36, la1=62, ua2=30, la2=58),
    "sit_head_hands": pose(t=26, h=42, th1=88, sh1=-4, th2=84, sh2=-8, ua1=58, la1=168, ua2=50, la2=160),
    "guard": pose(t=6, h=-4, ua1=40, la1=160, ua2=30, la2=150, th1=18, sh1=6, th2=-16, sh2=-22),
    "punch": pose(t=12, h=-4, ua1=92, la1=90, ua2=30, la2=150, th1=24, sh1=10, th2=-22, sh2=-28),
    "punch2": pose(t=10, h=-4, ua1=40, la1=160, ua2=94, la2=90, th1=20, sh1=6, th2=-22, sh2=-28),
    "dodge": pose(t=-24, h=-10, ua1=30, la1=150, ua2=20, la2=140, th1=22, sh1=-6, th2=-20, sh2=-30),
    "hurt": pose(t=-22, h=-30, ua1=-40, la1=-20, ua2=-60, la2=-40, th1=14, sh1=4, th2=-20, sh2=-12),
    "lying": pose(rot=-88, t=0, h=-10, ua1=-150, la1=-170, ua2=-120, la2=-140, th1=10, sh1=6, th2=-6, sh2=0),
    "cheer": pose(t=-4, h=-14, ua1=160, la1=172, ua2=-160, la2=-172, th1=6, sh1=0, th2=-6, sh2=0),
    "fist_up": pose(t=-2, h=-10, ua1=170, la1=176, ua2=-8, la2=-4),
    "point": pose(t=0, h=0, ua1=88, la1=88, ua2=-6, la2=-4),
    "hand_shoulder": pose(t=4, h=10, ua1=72, la1=70, ua2=-6, la2=-4),
    "shrug": pose(t=0, h=-6, ua1=40, la1=120, ua2=-40, la2=-120),
    "hand_head": pose(t=0, h=6, ua1=100, la1=175, ua2=-6, la2=-4),
    "wave": pose(t=0, h=0, ua1=120, la1=170, ua2=-6, la2=-4),
    "hunched": pose(t=12, h=8, ua1=12, la1=24, ua2=-2, la2=8, th1=6, sh1=-2, th2=-4, sh2=-6),
    "rope": pose(t=0, h=-2, ua1=30, la1=70, ua2=-30, la2=-70, th1=4, sh1=-6, th2=-4, sh2=-10),
    "belt": pose(t=-2, h=-12, ua1=170, la1=178, ua2=-170, la2=-178),
    "hands_hips": pose(ua1=40, la1=-30, ua2=-40, la2=30),
    "think": pose(t=2, h=8, ua1=60, la1=170, ua2=-6, la2=-4),
}


def lighten(col, k):
    return tuple(int(lerp(v, 0, k)) for v in col)


@dataclass
class Stick:
    x: float
    ground: float
    face: int = 1
    scale: float = 1.0
    body: tuple = HERO
    line: tuple = HERO_LINE
    cap: Optional[tuple] = None
    headband: Optional[tuple] = None
    gloves: Optional[tuple] = None
    whistle: bool = False
    hair: Optional[tuple] = None
    glasses: bool = False
    mustache: bool = False
    shorts: Optional[tuple] = None
    medal: bool = False
    tie: Optional[tuple] = None

    def joints(self, p, y_hip=None, airborne=0.0):
        L = {k: v * self.scale for k, v in LIMB.items()}
        f = self.face

        def vec(a, l):  # angle from straight down, + = forward
            r = math.radians(a)
            return (math.sin(r) * f * l, math.cos(r) * l)

        hip = (0.0, 0.0)
        tr = math.radians(p["t"])
        neck = (hip[0] + math.sin(tr) * f * L["torso"], hip[1] - math.cos(tr) * L["torso"])
        hr = math.radians(p["t"] + p["h"])
        head = (neck[0] + math.sin(hr) * f * (L["head"] + 8), neck[1] - math.cos(hr) * (L["head"] + 8))
        sh = (lerp(hip[0], neck[0], 0.92), lerp(hip[1], neck[1], 0.92))
        J = {"hip": hip, "neck": neck, "head": head, "sh": sh}
        for i in "12":
            v = vec(p["ua" + i], L["ua"]); J["el" + i] = (sh[0] + v[0], sh[1] + v[1])
            v2 = vec(p["la" + i], L["la"]); J["ha" + i] = (J["el" + i][0] + v2[0], J["el" + i][1] + v2[1])
            v = vec(p["th" + i], L["th"]); J["kn" + i] = (hip[0] + v[0], hip[1] + v[1])
            v2 = vec(p["sh" + i], L["sh"]); J["ft" + i] = (J["kn" + i][0] + v2[0], J["kn" + i][1] + v2[1])
        rot = math.radians(p.get("rot", 0)) * f
        if rot:
            cr, sr = math.cos(rot), math.sin(rot)
            J = {k: (x * cr - y * sr, x * sr + y * cr) for k, (x, y) in J.items()}
        if y_hip is None:
            low = max(J["ft1"][1], J["ft2"][1], J["head"][1] + L["head"], J["ha1"][1], J["ha2"][1]) \
                if p.get("rot", 0) else max(J["ft1"][1], J["ft2"][1])
            pad = 11 * self.scale
            y_hip = self.ground - low - pad - airborne
        return {k: (self.x + x, y_hip + y) for k, (x, y) in J.items()}

    def draw(self, c: Canvas, p, y_hip=None, airborne=0.0, shadow=True):
        J = self.joints(p, y_hip, airborne)
        s = self.scale
        wfill, wline = 22 * s, 6 * s
        far_body = lighten(self.body, 0.18)
        if shadow:
            sx = (J["ft1"][0] + J["ft2"][0]) / 2
            c.ellipse(sx, self.ground + 4, 70 * s, 12 * s, (0, 0, 0, 90))

        def limb(pts, col):
            c.line(pts, self.line, wfill + wline * 2)
            c.line(pts, col, wfill)

        limb([J["sh"], J["el2"], J["ha2"]], far_body)
        limb([J["hip"], J["kn2"], J["ft2"]], far_body)
        if self.gloves:
            c.circle(*J["ha2"], 19 * s, lighten(self.gloves, 0.2), self.line, 3 * s)
        limb([J["hip"], J["neck"]], self.body)
        limb([J["hip"], J["kn1"], J["ft1"]], self.body)
        if self.shorts:
            c.line([J["hip"], (lerp(J["hip"][0], J["kn1"][0], 0.55), lerp(J["hip"][1], J["kn1"][1], 0.55))],
                   self.shorts, wfill + 10 * s)
            c.line([(lerp(J["hip"][0], J["neck"][0], 0.06), lerp(J["hip"][1], J["neck"][1], 0.06)),
                    (lerp(J["hip"][0], J["kn2"][0], 0.5), lerp(J["hip"][1], J["kn2"][1], 0.5))],
                   lighten(self.shorts, 0.15), wfill + 10 * s)
        if self.tie:
            nx, ny = J["neck"]
            hx_, hy_ = J["hip"]
            ux, uy = (hx_ - nx), (hy_ - ny)
            p1 = (nx + ux * 0.08, ny + uy * 0.08)
            p2 = (nx + ux * 0.55, ny + uy * 0.55)
            c.line([p1, p2], self.tie, 10 * s)
            c.poly([(p2[0] - 9 * s, p2[1] - 6 * s), (p2[0] + 9 * s, p2[1] - 6 * s), (p2[0], p2[1] + 14 * s)], self.tie)
        hx, hy = J["head"]
        hr = LIMB["head"] * s
        c.circle(hx, hy, hr + wline, self.line)
        c.circle(hx, hy, hr, self.body)
        f = self.face
        if self.hair:
            c.ellipse(hx - f * 4 * s, hy - hr * 0.55, hr * 0.95, hr * 0.5, self.hair)
        if self.cap:
            c.ellipse(hx, hy - hr * 0.35, hr * 1.02, hr * 0.7, self.cap)
            c.rect(hx - hr - 2, hy - hr * 0.35, hx + hr + 2, hy - hr * 0.05, (0, 0, 0, 0))
            c.poly([(hx - hr * 1.0, hy - hr * 0.3), (hx + hr * 1.0, hy - hr * 0.3),
                    (hx + hr * 1.0, hy - hr * 0.05), (hx - hr * 1.0, hy - hr * 0.05)], self.cap)
            bx = hx + f * hr * 0.6
            c.poly([(bx, hy - hr * 0.3), (bx + f * hr * 1.05, hy - hr * 0.18), (bx + f * hr * 1.0, hy - hr * 0.02),
                    (bx, hy - hr * 0.05)], lighten(self.cap, 0.25))
        if self.headband:
            c.rect(hx - hr - 1, hy - hr * 0.45, hx + hr + 1, hy - hr * 0.15, self.headband)
            tx = hx - f * hr
            c.line([(tx, hy - hr * 0.3), (tx - f * 36 * s, hy - hr * 0.05), (tx - f * 52 * s, hy + hr * 0.3)],
                   self.headband, 8 * s)
        if self.glasses:
            gx = hx + f * hr * 0.45
            c.circle(gx, hy - 2 * s, 10 * s, (0, 0, 0, 0), (40, 40, 40), 3 * s)
            c.line([(gx - f * 10 * s, hy - 2 * s), (hx - f * hr * 0.2, hy - 4 * s)], (40, 40, 40), 3 * s, False)
        if self.mustache:
            mx = hx + f * hr * 0.62
            c.ellipse(mx, hy + hr * 0.32, 11 * s, 5 * s, (90, 90, 96))
        if self.whistle:
            nx, ny = J["neck"]
            c.line([(nx - 14 * s, ny - 8 * s), (nx + f * 6 * s, ny + 30 * s), (nx + 16 * s, ny - 8 * s)],
                   (40, 40, 44), 3 * s, False)
            c.rect(nx + f * 6 * s - 8 * s, ny + 28 * s, nx + f * 6 * s + 8 * s, ny + 38 * s, (220, 200, 60), r=3 * s)
        if self.medal:
            nx, ny = J["neck"]
            c.line([(nx - 16 * s, ny - 6 * s), (nx, ny + 40 * s), (nx + 16 * s, ny - 6 * s)], (200, 40, 40), 5 * s, False)
            c.circle(nx, ny + 46 * s, 12 * s, (255, 205, 70), (150, 110, 20), 3 * s)
        limb([J["sh"], J["el1"], J["ha1"]], self.body)
        if self.gloves:
            c.circle(*J["ha1"], 19 * s, self.gloves, self.line, 3 * s)
        else:
            c.circle(*J["ha1"], 13 * s, self.line)
            c.circle(*J["ha1"], 10 * s, self.body)
        return J


# ---------------------------------------------------------------- speech bubbles / captions
def wrap(txt, width_chars=22):
    words, lines, cur = txt.split(), [], ""
    for w_ in words:
        if len(cur) + len(w_) + 1 > width_chars and cur:
            lines.append(cur)
            cur = w_
        else:
            cur = (cur + " " + w_).strip()
    lines.append(cur)
    return "\n".join(lines)


def bubble(c: Canvas, txt, x, y, tail_to, t_local, dur, size=34, maxw=22):
    """Rounded black bubble centered at (x, y) with a tail pointing at tail_to.
    Pops in at t_local=0 and fades out at t_local=dur."""
    if t_local < 0 or t_local > dur:
        return
    k_in = ease_out(t_local / 0.18)
    k_out = 1 - clamp((t_local - (dur - 0.15)) / 0.15)
    k = k_in * k_out
    if k <= 0.01:
        return
    sc = lerp(0.7, 1.0, k_in)
    text = wrap(txt, maxw)
    s = c.s
    f = font(size * s * sc)
    b = c.d.multiline_textbbox((0, 0), text, font=f, align="center", spacing=int(8 * s * sc))
    tw, th = (b[2] - b[0]) / s, (b[3] - b[1]) / s
    pw, ph = 30 * sc, 22 * sc
    x0, y0, x1, y1 = x - tw / 2 - pw, y - th / 2 - ph, x + tw / 2 + pw, y + th / 2 + ph
    x0, x1 = (x0 - min(0, x0 - 20), x1 - min(0, x0 - 20))
    x0, x1 = (x0 - max(0, x1 - (W - 20)), x1 - max(0, x1 - (W - 20)))
    cx = (x0 + x1) / 2
    a = int(240 * k)
    tx, ty = tail_to
    bx = clamp(tx, x0 + 40, x1 - 40)
    c.poly([(bx - 18, y1 - 2), (bx + 18, y1 - 2), (lerp(bx, tx, 0.6), lerp(y1, ty, 0.6))], (255, 255, 255, a))
    c.rect(x0 - 3, y0 - 3, x1 + 3, y1 + 3, (255, 255, 255, a), r=18)
    c.rect(x0, y0, x1, y1, (12, 12, 14, a), r=16)
    c.poly([(bx - 14, y1 - 4), (bx + 14, y1 - 4), (lerp(bx, tx, 0.55), lerp(y1, ty, 0.55) - 4)], (12, 12, 14, a))
    c.d.multiline_text((cx * s, (y0 + y1) / 2 * s), text, font=f, fill=(255, 255, 255, a), anchor="mm",
                       align="center", spacing=int(8 * s * sc))


def caption(c: Canvas, txt, y=470, t_local=0.0, dur=99.0, size=30, color=(235, 235, 235)):
    if t_local < 0 or t_local > dur:
        return
    k = clamp(t_local / 0.3) * (1 - clamp((t_local - dur + 0.3) / 0.3))
    spaced = " ".join(list(txt)).replace("   ", "     ")
    c.text(W / 2, y, spaced, size, color + (int(255 * k),))


# ---------------------------------------------------------------- scenes & rendering
@dataclass
class Scene:
    name: str
    dur: float
    bg: Callable  # bg(base_image, s) -> None   (static, cached)
    draw: Callable  # draw(canvas, t) -> None   (per frame)
    zoom: tuple = (1.0, 1.04)
    focus: tuple = (540, 1000)
    fade_in: float = 0.25
    fade_out: float = 0.25
    overlay: Optional[Callable] = None  # overlay(canvas_1x, t): drawn after camera, not zoomed
    vig: bool = True  # False = full-bleed scene, only a soft radial vignette


_vignette = None
_soft_vig = None


def soft_vignette():
    global _soft_vig
    if _soft_vig is None:
        yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
        dx = (xx - W / 2) / (W / 2)
        dy = (yy - H / 2) / (H / 2)
        v = 1 - 0.38 * np.clip(dx * dx * 0.5 + dy * dy * 0.5, 0, 1) ** 1.3
        _soft_vig = Image.fromarray((np.clip(v, 0, 1) * 255).astype(np.uint8)).convert("RGB")
    return _soft_vig


def vignette():
    global _vignette
    if _vignette is None:
        yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
        dx = (xx - W / 2) / (W / 2)
        dy = (yy - 960) / 960
        v = 1 - 0.35 * np.clip(dx * dx * 0.6 + dy * dy * 0.25, 0, 1)
        # fade the band outside the stage to black, like the reference format
        top = np.clip((yy - 330) / 160, 0, 1)
        bot = np.clip((1620 - yy) / 160, 0, 1)
        v = v * top * bot
        _vignette = Image.fromarray((np.clip(v, 0, 1) * 255).astype(np.uint8)).convert("RGB")
    return _vignette


def render_scene(scene: Scene, out_path: str, preview_times=None):
    from PIL import ImageChops
    s = SS
    base = Image.new("RGB", (W * s, H * s), (0, 0, 0))
    scene.bg(base, s)
    vig = vignette() if scene.vig else soft_vignette()
    n = int(round(scene.dur * FPS))
    proc = None
    if preview_times is None:
        proc = subprocess.Popen(
            ["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}",
             "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "medium", "-crf", "18",
             "-pix_fmt", "yuv420p", "-r", str(FPS), out_path], stdin=subprocess.PIPE)
        frames = range(n)
    else:
        frames = [min(n - 1, int(tt * FPS)) for tt in preview_times]
    outs = []
    for i in frames:
        t = i / FPS
        img = base.copy()
        cv = Canvas(img, s)
        scene.draw(cv, t)
        z = lerp(scene.zoom[0], scene.zoom[1], ease(t / scene.dur))
        fx, fy = scene.focus
        bw, bh = W / z, H / z
        bx0 = clamp(fx - bw / 2, 0, W - bw)
        by0 = clamp(fy - bh / 2, 0, H - bh)
        frame = img.resize((W, H), Image.BILINEAR,
                                          box=(bx0 * s, by0 * s, (bx0 + bw) * s, (by0 + bh) * s))
        frame = ImageChops.multiply(frame, vig)
        if scene.overlay:
            ov = Canvas(frame, 1)
            scene.overlay(ov, t)
        fade = min(clamp(t / scene.fade_in) if scene.fade_in else 1.0,
                   clamp((scene.dur - t) / scene.fade_out) if scene.fade_out else 1.0)
        if fade < 1:
            frame = Image.blend(Image.new("RGB", (W, H)), frame, fade)
        if proc:
            proc.stdin.write(frame.tobytes())
        else:
            outs.append(frame)
    if proc:
        proc.stdin.close()
        proc.wait()
    return outs


def _worker(args):
    module, idx, out = args
    mod = __import__(module)
    render_scene(mod.SCENES[idx], out)
    return out


def build(module_name, scenes, audio_fn, out_dir="out", preview=False, jobs=4):
    os.makedirs(out_dir, exist_ok=True)
    if preview:
        thumbs = []
        for sc in scenes:
            ts = [sc.dur * k for k in (0.2, 0.55, 0.9)]
            thumbs += render_scene(sc, None, ts)
        tw = 270
        th = int(tw * H / W)
        cols = 9
        rows = math.ceil(len(thumbs) / cols)
        sheet = Image.new("RGB", (cols * tw, rows * th))
        for i, im in enumerate(thumbs):
            sheet.paste(im.resize((tw, th)), ((i % cols) * tw, (i // cols) * th))
        p = os.path.join(out_dir, "preview.jpg")
        sheet.save(p, quality=85)
        print(p)
        return p
    from multiprocessing import Pool
    segs = [os.path.join(out_dir, f"seg_{i:02d}.mp4") for i in range(len(scenes))]
    order = sorted(range(len(scenes)), key=lambda i: -scenes[i].dur)
    with Pool(jobs) as pool:
        for o in pool.imap_unordered(_worker, [(module_name, i, segs[i]) for i in order]):
            print("rendered", o, flush=True)
    lst = os.path.join(out_dir, "list.txt")
    with open(lst, "w") as fh:
        for sgm in segs:
            fh.write(f"file '{os.path.abspath(sgm)}'\n")
    total = sum(sc.dur for sc in scenes)
    wav = os.path.join(out_dir, "audio.wav")
    audio_fn(wav, total)
    final = os.path.join(out_dir, "video.mp4")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", lst, "-i", wav,
                    "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k",
                    "-movflags", "+faststart", "-shortest", final], check=True)
    print(final)
    return final
