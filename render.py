#!/usr/bin/env python3
"""Motivation vs Discipline vs Obsession: 365 Days on One Bar.

Vertical stickman Short. Pillow + numpy frames piped into ffmpeg,
with a synthesized phonk beat muxed in.

    python3 render.py            # 720x1280 preview render
    python3 render.py --full     # 1080x1920
    python3 render.py --preview  # contact sheet only
    python3 render.py --no-music # silent video
"""
import argparse
import math
import os
import subprocess
import wave

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

# ---------------------------------------------------------------- timeline
FPS = 30
BPM = 130.0
BAR = 4 * 60 / BPM                       # 1.846 s
SCENE_BARS = [7, 4, 4, 5]                # DAY 1, 30, 100, 365
Q_BARS = 2                               # "WHICH ONE ARE YOU?"
BOUNDS = [b * BAR for b in np.cumsum([0] + SCENE_BARS)]
T_Q = BOUNDS[-1]
DURATION = T_Q + Q_BARS * BAR            # ~40.6 s
CARD_HALF = 0.75                         # card is 1.5 s, centred on the cut

# ---------------------------------------------------------------- design (1080x1920)
W0, H0 = 1080, 1920
BAR_Y, FLOOR_Y = 1000, 1590
LANES = [200, 540, 880]
LINE, HEAD_R = 14, 34
WHITE = (250, 248, 244)
RED = (255, 42, 38)
GLOW_RGB = np.array([255, 28, 22], np.float32)
WORDS = ["MOTIVATION", "DISCIPLINE", "OBSESSION"]

SCENES = [
    dict(day=1,   base=[0, 0, 0],          glow=(0.25, 0.40),
         d=(0.8, 1.2, 0.45), o=(0.6, 1.1, 0.35), slump=0.0),
    dict(day=30,  base=[7, 1284, 3105],    glow=(0.50, 0.65),
         d=(0.5, 1.5, 0.70), o=(0.3, 0.95, 0.25), slump=0.4),
    dict(day=100, base=[7, 3962, 11840],   glow=(0.70, 0.85),
         d=(0.6, 1.9, 1.10), o=(0.3, 0.85, 0.18), slump=0.8),
    dict(day=365, base=[7, 12377, 41206],  glow=(0.90, 1.05),
         d=(0.4, 2.3, 1.40), o=(0.2, 0.75, 0.12), slump=1.0),
]

# Motivation, DAY 1: fast start, slows, fails a rep, lets go, sits down.
M_REPS = [(0.5 + k * 0.95, 0.8) for k in range(5)] + [(5.45, 1.1), (7.0, 1.1)]
M_FAIL = (8.3, 1.4)
M_LETGO, M_LAND, M_SIT0, M_SIT1 = 9.85, 10.30, 10.45, 11.35

# (scene, character, t0, t1, text, y, colour) - at most one per scene
THOUGHTS = [
    (0, 0, 10.5, 12.0, "“I'll never make it.”", 1250, WHITE),
    (1, 0, 0.9, 6.3, "“Maybe tomorrow...”", 1250, WHITE),
    (2, 1, 0.9, 6.3, "“Just one more...”", 790, WHITE),
    (3, 2, 2.5, 8.6, "NEVER FINISHED.", 790, RED),
]

FONT_DIR = "/usr/share/fonts/opentype/inter/"
FALLBACK = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"


def font_path(name):
    p = os.path.join(FONT_DIR, name)
    return p if os.path.exists(p) else FALLBACK


F_BLACK = font_path("InterDisplay-Black.otf")
F_XBOLD = font_path("InterDisplay-ExtraBold.otf")
F_ITAL = font_path("Inter-BoldItalic.otf")
_fonts = {}


def font(path, px):
    key = (path, int(px))
    if key not in _fonts:
        _fonts[key] = ImageFont.truetype(path, max(8, int(px)))
    return _fonts[key]


# ---------------------------------------------------------------- helpers
def clamp(x, a=0.0, b=1.0):
    return a if x < a else b if x > b else x


def ease(u):
    u = clamp(u)
    return 0.5 - 0.5 * math.cos(math.pi * u)


def ease_in(u):
    u = clamp(u)
    return u * u


def lerp_pose(a, b, u):
    return {k: (a[k][0] + (b[k][0] - a[k][0]) * u,
                a[k][1] + (b[k][1] - a[k][1]) * u) for k in a}


def rot(v, a):
    c, s = math.cos(a), math.sin(a)
    return (v[0] * c - v[1] * s, v[0] * s + v[1] * c)


def add(p, v):
    return (p[0] + v[0], p[1] + v[1])


def ik(a, b, L1, L2, sgn):
    """Elbow position, bending outward / downward."""
    dx, dy = b[0] - a[0], b[1] - a[1]
    d = max(math.hypot(dx, dy), 1e-3)
    ux, uy = dx / d, dy / d
    dd = min(d, L1 + L2 - 1e-3)
    x = (L1 * L1 - L2 * L2 + dd * dd) / (2 * dd)
    h = math.sqrt(max(L1 * L1 - x * x, 0.0))
    px, py = a[0] + ux * x, a[1] + uy * x
    c1 = (px - uy * h, py + ux * h)
    c2 = (px + uy * h, py - ux * h)
    score = lambda e: sgn * (e[0] - px) + 0.8 * (e[1] - py)
    return c1 if score(c1) >= score(c2) else c2


# ---------------------------------------------------------------- poses
def pose_hang(cx, h, tl, phase, amp=0.06):
    shy = BAR_Y + 162 - 172 * h
    neck = (cx, shy)
    hl, hr = (cx - 50, BAR_Y), (cx + 50, BAR_Y)
    a = amp * math.sin(2 * math.pi * tl / 2.4 + phase) * (1 - 0.6 * h)
    hip = add(neck, rot((0, 150), a * 0.35))
    k = 0.12 + 0.5 * h
    J = dict(head=(cx, shy - 54), neck=neck, hip=hip, hl=hl, hr=hr,
             el=ik(neck, hl, 88, 88, -1), er=ik(neck, hr, 88, 88, 1))
    for s, sg in (("l", -1), ("r", 1)):
        knee = add(hip, rot((sg * 14, 92 * (1 - 0.08 * k)), a))
        J["k" + s] = knee
        J["f" + s] = add(knee, rot((sg * (6 + 16 * k), 92 * (1 - 0.55 * k)), a * 1.5))
    return J


def pose_stand(cx, tl):
    b = 2 * math.sin(2 * math.pi * tl / 3.0)
    hip = (cx, FLOOR_Y - 178)
    neck = (cx, hip[1] - 150 + b)
    return dict(head=(cx, neck[1] - 54), neck=neck, hip=hip,
                el=(cx - 36, neck[1] + 80), hl=(cx - 44, neck[1] + 160),
                er=(cx + 36, neck[1] + 80), hr=(cx + 44, neck[1] + 160),
                kl=(cx - 18, FLOOR_Y - 89), fl=(cx - 30, FLOOR_Y),
                kr=(cx + 18, FLOOR_Y - 89), fr=(cx + 30, FLOOR_Y))


def pose_sit(cx, tl, slump):
    b = math.sin(2 * math.pi * tl / 3.2)
    hip = (cx, FLOOR_Y - 16)
    neck = (cx, hip[1] - 140 + slump * 22 + b * 3)
    head = (cx, neck[1] - 52 + slump * 16 + b * 1.5)
    return dict(head=head, neck=neck, hip=hip,
                el=(cx - 58, FLOOR_Y - 96 + b), hl=(cx - 30, FLOOR_Y - 40),
                er=(cx + 58, FLOOR_Y - 96 + b), hr=(cx + 30, FLOOR_Y - 40),
                kl=(cx - 46, FLOOR_Y - 100), fl=(cx - 58, FLOOR_Y),
                kr=(cx + 46, FLOOR_Y - 100), fr=(cx + 58, FLOOR_Y))


# ---------------------------------------------------------------- reps
def rep_list(start, dur, gap, end):
    out, s = [], start
    while s < end:
        out.append((s, dur))
        s += dur + gap
    return out


def rep_h(reps, tl):
    for s, d in reps:
        if s <= tl < s + d:
            u = (tl - s) / d
            if u < 0.42:
                return ease(u / 0.42)
            if u < 0.55:
                return 1.0
            return ease(1 - (u - 0.55) / 0.45)
    return 0.0


def rep_count(reps, tl):
    n, last = 0, -9.0
    for s, d in reps:
        pk = s + 0.42 * d
        if pk <= tl:
            n, last = n + 1, pk
    return n, last


SCENE_LEN = [BOUNDS[i + 1] - BOUNDS[i] for i in range(4)]
SCENE_LEN[3] += Q_BARS * BAR            # DAY 365 keeps running under the question
REPS = []
for i, sc in enumerate(SCENES):
    end = SCENE_LEN[i] + 1
    REPS.append({1: rep_list(*sc["d"], end), 2: rep_list(*sc["o"], end)})


def char_state(i, k, tl):
    """-> pose, count, last_peak_time, quit"""
    cx = LANES[i]
    sc = SCENES[k]
    if i == 0:
        if k > 0:
            return pose_sit(cx, tl, sc["slump"]), sc["base"][0], -9, True
        n, last = rep_count(M_REPS, tl)
        if tl < M_LETGO:
            h = rep_h(M_REPS, tl)
            if M_FAIL[0] <= tl < M_FAIL[0] + M_FAIL[1]:
                h = 0.38 * math.sin(math.pi * (tl - M_FAIL[0]) / M_FAIL[1])
            return pose_hang(cx, h, tl, 0.0), n, last, False
        if tl < M_LAND:
            p = lerp_pose(pose_hang(cx, 0, M_LETGO, 0.0), pose_stand(cx, tl),
                          ease_in((tl - M_LETGO) / (M_LAND - M_LETGO)))
        elif tl < M_SIT0:
            p = pose_stand(cx, tl)
        else:
            p = lerp_pose(pose_stand(cx, tl), pose_sit(cx, tl, 0.0),
                          ease((tl - M_SIT0) / (M_SIT1 - M_SIT0)))
        return p, n, last, True
    reps = REPS[k][i]
    n, last = rep_count(reps, tl)
    return (pose_hang(cx, rep_h(reps, tl), tl, 1.7 * i),
            sc["base"][i] + n, last, False)


# ---------------------------------------------------------------- renderer
class Renderer:
    def __init__(self, W, H, ss=2):
        self.W, self.H, self.ss = W, H, ss
        self.s = W / W0
        self.bg = self.make_bg()
        rng = np.random.default_rng(7)
        n = 26
        self.dust = dict(x=rng.uniform(0, W0, n), y=rng.uniform(0, 1470, n),
                         vx=rng.uniform(-5, 5, n), vy=rng.uniform(-14, -4, n),
                         r=rng.uniform(1.6, 3.2, n), b=rng.uniform(35, 85, n),
                         ph=rng.uniform(0, 6.28, n))

    # --- static background: vignette, warm spotlights from below, bar
    def make_bg(self):
        W, H, s = self.W, self.H, self.s
        yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
        X, Y = xx / s, yy / s
        img = np.zeros((H, W, 3), np.float32) + np.array([9, 9, 11], np.float32)
        img[Y > FLOOR_Y] += np.array([5, 4, 3], np.float32)
        warm = np.array([255, 150, 80], np.float32)
        for cx in LANES:
            d = np.clip(H0 + 120 - Y, 0, None)
            cone = np.exp(-((X - cx) / (70 + 0.30 * d)) ** 2) * np.exp(-d / 650.0)
            img += cone[..., None] * warm * 0.20
            pool = np.exp(-(((X - cx) / 240) ** 2 + ((Y - FLOOR_Y - 10) / 45) ** 2))
            img += pool[..., None] * np.array([255, 160, 90], np.float32) * 0.22
        nx, ny = (X - 540) / 540, (Y - 960) / 960
        img *= np.clip(1 - 0.45 * (0.9 * nx ** 2 + ny ** 2), 0.25, 1)[..., None]

        ss, f = self.ss, s * self.ss

        def mask(fn):
            m = Image.new("L", (W * ss, H * ss))
            fn(ImageDraw.Draw(m))
            return (np.asarray(m.resize((W, H), Image.BOX), np.float32) / 255)[..., None]

        def posts(d):
            for x in (70, 1010):
                d.line([(x * f, (BAR_Y - 4) * f), (x * f, FLOOR_Y * f)], fill=255, width=int(18 * f))
                d.rectangle([(x - 34) * f, (FLOOR_Y - 4) * f, (x + 34) * f, (FLOOR_Y + 8) * f], fill=255)

        def bar(d):
            d.line([(64 * f, BAR_Y * f), (1016 * f, BAR_Y * f)], fill=255, width=int(16 * f))

        a = mask(posts)
        img = img * (1 - a) + a * np.array([62, 58, 55], np.float32)
        a = mask(bar)
        img = img * (1 - a) + a * np.array([200, 196, 190], np.float32)
        return img

    def draw_fig(self, d, J, f, width, head_r, fill=255):
        w = max(1, int(round(width * f)))
        r = w / 2

        def line(keys):
            pts = [(J[k][0] * f, J[k][1] * f) for k in keys]
            d.line(pts, fill=fill, width=w, joint="curve")
            for x, y in (pts[0], pts[-1]):
                d.ellipse([x - r, y - r, x + r, y + r], fill=fill)

        line(["head", "neck", "hip"])
        line(["neck", "el", "hl"])
        line(["neck", "er", "hr"])
        line(["hip", "kl", "fl"])
        line(["hip", "kr", "fr"])
        hx, hy = J["head"]
        R = head_r * f
        d.ellipse([hx * f - R, hy * f - R, hx * f + R, hy * f + R], fill=fill)

    def text(self, d, xy, txt, fnt, fill, anchor="mm"):
        d.text(xy, txt, font=fnt, fill=fill, anchor=anchor)

    def frame(self, t):
        W, H, s, ss = self.W, self.H, self.s, self.ss
        if t >= T_Q:
            k = 3
        else:
            k = max(i for i in range(4) if BOUNDS[i] <= t)
        tl = t - BOUNDS[k]
        sc = SCENES[k]
        states = [char_state(i, k, tl) for i in range(3)]

        # lines + dust (supersampled)
        f = s * ss
        m = Image.new("L", (W * ss, H * ss))
        d = ImageDraw.Draw(m)
        D = self.dust
        xs = (D["x"] + D["vx"] * t) % W0
        ys = 450 + (D["y"] + D["vy"] * t) % 1470
        for j in range(len(xs)):
            rr = D["r"][j] * f
            b = int(D["b"][j] * (0.7 + 0.3 * math.sin(0.8 * t + D["ph"][j])))
            d.ellipse([xs[j] * f - rr, ys[j] * f - rr, xs[j] * f + rr, ys[j] * f + rr], fill=b)
        for st in states:
            self.draw_fig(d, st[0], f, LINE, HEAD_R)
        a = (np.asarray(m.resize((W, H), Image.BOX), np.float32) / 255)[..., None]

        # red glow behind OBSESSION
        g0, g1 = sc["glow"]
        pop = clamp(1 - (tl - states[2][2]) / 0.35)
        gi = g0 + (g1 - g0) * clamp(tl / SCENE_LEN[k]) + 0.15 * pop
        gw, gh = W // 4, H // 4
        gm = Image.new("L", (gw, gh))
        self.draw_fig(ImageDraw.Draw(gm), states[2][0], gw / W0, LINE * 2.4, HEAD_R * 1.3)
        g = (0.8 * np.asarray(gm.filter(ImageFilter.GaussianBlur(5 * gw / 270)), np.float32)
             + 1.0 * np.asarray(gm.filter(ImageFilter.GaussianBlur(14 * gw / 270)), np.float32))
        g = np.asarray(Image.fromarray(np.clip(g, 0, 255).astype(np.uint8)).resize((W, H), Image.BILINEAR),
                       np.float32) / 255

        img = self.bg + g[..., None] * GLOW_RGB * (1.1 * gi)
        img = img * (1 - a) + a * np.array(WHITE, np.float32)

        q = ease((t - T_Q) / 0.5) if t >= T_Q else 0.0
        if q > 0:
            img *= 1 - 0.72 * q
        im = Image.fromarray(np.clip(img, 0, 255).astype(np.uint8)).convert("RGBA")

        # HUD, thoughts, question
        ov = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        od = ImageDraw.Draw(ov)
        ha = int(255 * (1 - q))
        if ha > 0:
            self.text(od, (W / 2, 175 * s), f"DAY {sc['day']}", font(F_BLACK, 150 * s), WHITE + (ha,))
            for i in range(3):
                cx = LANES[i] * s
                col = RED if i == 2 else WHITE
                self.text(od, (cx, 330 * s), WORDS[i], font(F_XBOLD, 44 * s), col + (ha,))
                _, n, last, quit_ = states[i]
                p = 1 + 0.16 * clamp(1 - (tl - last) / 0.25)
                ncol = (120, 120, 124) if quit_ else col
                self.text(od, (cx, 412 * s), f"{n:,}", font(F_BLACK, 90 * s * p), ncol + (ha,))
                self.text(od, (cx, 480 * s), "REPS", font(F_XBOLD, 28 * s), (150, 150, 155, int(ha * 0.9)))
        for (tk, ci, t0, t1, txt, y, col) in THOUGHTS:
            if tk == k and t0 <= tl <= t1 and t < T_Q:
                al = min(clamp((tl - t0) / 0.3), clamp((t1 - tl) / 0.3))
                fnt = font(F_ITAL, 48 * s)
                tw = od.textlength(txt, font=fnt)
                cx = LANES[ci] * s
                cx = clamp(cx, 40 * s + tw / 2, W - 40 * s - tw / 2)
                self.text(od, (cx, y * s - (1 - al) * 12 * s), txt, fnt, col + (int(255 * al),))
        if q > 0:
            qa = int(255 * q)
            self.text(od, (W / 2, 560 * s), "WHICH ONE", font(F_BLACK, 150 * s), WHITE + (qa,))
            fnt = font(F_BLACK, 150 * s)
            w1, w2 = od.textlength("ARE ", font=fnt), od.textlength("YOU?", font=fnt)
            x0 = W / 2 - (w1 + w2) / 2
            self.text(od, (x0, 735 * s), "ARE ", fnt, WHITE + (qa,), "lm")
            self.text(od, (x0 + w1, 735 * s), "YOU?", fnt, RED + (qa,), "lm")
        im = Image.alpha_composite(im, ov)

        # time-jump cards
        for j in (1, 2, 3):
            b = BOUNDS[j]
            if abs(t - b) < CARD_HALF:
                ca = ease(min((t - (b - CARD_HALF)) / 0.3, (b + CARD_HALF - t) / 0.3, 1.0))
                im = Image.blend(im, Image.new("RGBA", (W, H), (0, 0, 0, 255)), ca)
                cv = Image.new("RGBA", (W, H), (0, 0, 0, 0))
                cd = ImageDraw.Draw(cv)
                self.text(cd, (W / 2, 900 * s), f"{SCENES[j]['day']} DAYS", font(F_BLACK, 170 * s),
                          WHITE + (int(255 * ca),))
                self.text(cd, (W / 2, 1050 * s), "LATER", font(F_XBOLD, 84 * s),
                          (170, 170, 175, int(255 * ca)))
                im = Image.alpha_composite(im, cv)
        return im.convert("RGB")


# ---------------------------------------------------------------- music (original synthesized phonk beat)
SR = 44100


def make_music(path, duration):
    n = int(SR * (duration + 2))
    out = np.zeros(n, np.float64)
    step = 60 / BPM / 4
    rng = np.random.default_rng(3)

    def put(sig, t, gain):
        i = int(t * SR)
        if i >= n:
            return
        seg = sig[: n - i]
        out[i:i + len(seg)] += seg * gain

    def tt(sec):
        return np.arange(int(sec * SR)) / SR

    t = tt(0.4)
    fk = 45 + 110 * np.exp(-t / 0.03)
    kick = np.sin(2 * np.pi * np.cumsum(fk) / SR) * np.exp(-t / 0.13)
    kick[:60] += np.linspace(0.6, 0, 60)

    t = tt(0.25)
    nz = np.diff(rng.standard_normal(len(t) + 1))
    clap_env = sum(np.exp(-np.clip(t - o, 0, None) / 0.012) * (t >= o) for o in (0, 0.011, 0.022))
    clap = nz * (0.5 * clap_env + np.exp(-t / 0.09)) * 0.35

    t = tt(0.06)
    hat = np.diff(np.diff(rng.standard_normal(len(t) + 2))) * np.exp(-t / 0.018) * 0.25

    def cowbell(freq):
        t = tt(0.3)
        sig = np.zeros_like(t)
        for fr in (freq, freq * 1.48):
            for h in (1, 3, 5, 7):
                sig += np.sin(2 * np.pi * fr * h * t) / h
        return sig * np.exp(-t / 0.075) * (1 - np.exp(-t / 0.002))

    def b808(freq, length):
        t = tt(length)
        fr = freq * (1 + 0.6 * np.exp(-t / 0.04))
        sig = np.tanh(2.4 * np.sin(2 * np.pi * np.cumsum(fr) / SR))
        env = np.exp(-t / 1.4) * np.clip((length - t) / 0.03, 0, 1)
        return sig * env

    def riser(length):
        t = tt(length)
        x = np.diff(rng.standard_normal(len(t) + 1))
        return x * (t / length) ** 2

    t = tt(1.2)
    crash = np.diff(rng.standard_normal(len(t) + 1)) * np.exp(-t / 0.35)

    root_bell = 739.99   # F#5
    root_bass = 46.25    # F#1
    riff = [{0: 0, 3: 0, 6: -4, 8: -5, 10: -7, 12: -9, 14: -5},
            {0: 0, 3: 0, 6: -4, 8: 3, 10: 0, 11: -2, 12: -4, 14: -5}]
    prog = [0, 0, 3, -2]
    bells = {}
    total_bars = int(math.ceil(duration / BAR))
    cut_bars = set(SCENE_BARS[0:1]) | {sum(SCENE_BARS[:i + 1]) for i in range(4)}  # boundary bars

    for b in range(total_bars):
        bt = b * BAR
        drop_window = (b + 1) in cut_bars
        if b in cut_bars or b == 0:
            put(kick, bt, 1.0)
            put(b808(root_bass, 1.8), bt, 0.7)
            put(crash, bt, 0.10)
        if drop_window:
            put(riser(BAR / 2), bt + BAR / 2, 0.12)
        for st in range(16):
            ts = bt + st * step
            muted = drop_window and st >= 8
            note = riff[b % 2].get(st)
            if note is not None:
                if note not in bells:
                    bells[note] = cowbell(root_bell * 2 ** (note / 12))
                put(bells[note], ts, 0.10 if muted else 0.17)
            if muted:
                continue
            if st in (0, 10) or (b % 2 and st == 14):
                if not (st == 0 and (b in cut_bars or b == 0)):
                    put(kick, ts, 0.9)
            if st in (4, 12):
                put(clap, ts, 1.0)
            if st % 2 == 0 or (b % 2 and st >= 12):
                put(hat, ts, 0.9 if st % 4 == 2 else 0.55)
            if st in (0, 10) and not (st == 0 and (b in cut_bars or b == 0)):
                semis = prog[b % 4]
                length = 10 * step if st == 0 else 6 * step
                put(b808(root_bass * 2 ** (semis / 12), length), ts, 0.6)

    out = out[: int(SR * duration)]
    out /= np.max(np.abs(out)) + 1e-9
    out = np.tanh(1.6 * out) / np.tanh(1.6)
    fade = int(0.6 * SR)
    out[-fade:] *= np.linspace(1, 0, fade)
    pcm = (out * 0.95 * 32767).astype(np.int16)
    stereo = np.repeat(pcm[:, None], 2, axis=1)
    with wave.open(path, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(stereo.tobytes())


# ---------------------------------------------------------------- main
def contact_sheet(r, path):
    times = [2.0, 8.6, 11.4, 16.5, 24.0, 31.0, 34.5, DURATION - 1.0]
    tw, th = 270, 480
    sheet = Image.new("RGB", (tw * 4, th * 2), (40, 40, 40))
    for i, t in enumerate(times):
        sheet.paste(r.frame(t).resize((tw, th), Image.LANCZOS), ((i % 4) * tw, (i // 4) * th))
    sheet.save(path, quality=90)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--full", action="store_true", help="render 1080x1920")
    ap.add_argument("--preview", action="store_true", help="contact sheet only")
    ap.add_argument("--no-music", action="store_true")
    args = ap.parse_args()
    W, H = (1080, 1920) if args.full else (720, 1280)
    os.makedirs("out", exist_ok=True)
    r = Renderer(W, H)
    if args.preview:
        contact_sheet(r, "out/preview.jpg")
        print("out/preview.jpg")
        return

    cmd = ["ffmpeg", "-y", "-loglevel", "error",
           "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-"]
    if not args.no_music:
        make_music("out/music.wav", DURATION)
        cmd += ["-i", "out/music.wav", "-map", "0:v", "-map", "1:a", "-c:a", "aac", "-b:a", "192k"]
    cmd += ["-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p",
            "-t", f"{DURATION:.3f}", "-movflags", "+faststart", "out/short.mp4"]
    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    nframes = int(round(DURATION * FPS))
    for i in range(nframes):
        proc.stdin.write(r.frame(i / FPS).tobytes())
        if i % 150 == 0:
            print(f"frame {i}/{nframes}", flush=True)
    proc.stdin.close()
    proc.wait()
    contact_sheet(r, "out/preview.jpg")
    print("out/short.mp4")


if __name__ == "__main__":
    main()
