"""Render a 15 s original 2D story clip ("What if you could glow?") in the
cozy-2d-cinematic-look style. Frames are piped straight into ffmpeg.

Usage: python3 glow_clip.py out_flat.mp4
Then:  ../.claude/skills/cozy-2d-cinematic-look/scripts/apply_look.sh out_flat.mp4 out.mp4 warm
"""
import math, random, subprocess, sys
from functools import lru_cache
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

W, H, FPS, N = 1920, 1080, 30, 450
OUT_W, OUT_H = 1280, 720
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
random.seed(7)

HEAD = (46, 43, 49)
LINE = (31, 28, 34)
SKIN_EYE = (250, 246, 238)

# ---------------------------------------------------------------- helpers
def lerp(a, b, t): return a + (b - a) * t
def ease(t): t = max(0, min(1, t)); return t * t * (3 - 2 * t)

def vgrad(w, h, top, bottom):
    t = np.linspace(0, 1, h)[:, None, None]
    a = np.array(top, float)[None, None, :]; b = np.array(bottom, float)[None, None, :]
    return np.repeat(a + (b - a) * t, w, axis=1)

def radial(size, color, inner=0.0, power=2.0, alpha=255):
    """Soft radial glow sprite."""
    y, x = np.mgrid[0:size, 0:size].astype(float)
    r = np.hypot(x - size / 2, y - size / 2) / (size / 2)
    a = np.clip(1 - (r - inner) / (1 - inner), 0, 1) ** power
    a[r < inner] = 1
    img = np.zeros((size, size, 4), np.uint8)
    img[..., :3] = color
    img[..., 3] = (a * alpha).astype(np.uint8)
    return Image.fromarray(img, "RGBA")

def ring_halo(size, color=(255, 210, 122)):
    """Golden halo: bright ring right outside the head + soft outer glow."""
    y, x = np.mgrid[0:size, 0:size].astype(float)
    r = np.hypot(x - size / 2, y - size / 2) / (size / 2)
    R = 0.5  # head edge
    ring = np.exp(-((r - R) / 0.06) ** 2)
    glow = np.clip(1 - (r - R) / (1 - R), 0, 1) ** 2 * (r > R * 0.85)
    a = np.clip(ring * 0.95 + glow * 0.55, 0, 1)
    img = np.zeros((size, size, 4), np.uint8)
    img[..., :3] = color
    img[..., 3] = (a * 255).astype(np.uint8)
    return Image.fromarray(img, "RGBA")

def paste(dst, src, x, y, alpha=1.0):
    """alpha_composite src with top-left at (x,y), clipped, with extra opacity."""
    if alpha <= 0.002: return
    if alpha < 1:
        src = src.copy(); a = src.getchannel("A").point(lambda v: int(v * alpha)); src.putalpha(a)
    x, y = int(round(x)), int(round(y))
    sx0, sy0 = max(0, -x), max(0, -y)
    dx0, dy0 = max(0, x), max(0, y)
    w = min(src.width - sx0, dst.width - dx0); h = min(src.height - sy0, dst.height - dy0)
    if w <= 0 or h <= 0: return
    dst.alpha_composite(src.crop((sx0, sy0, sx0 + w, sy0 + h)), (dx0, dy0))

def star_poly(cx, cy, r, rot=0.0):
    pts = []
    for i in range(8):
        a = rot + i * math.pi / 4
        rr = r if i % 2 == 0 else r * 0.28
        pts.append((cx + rr * math.cos(a), cy + rr * math.sin(a)))
    return pts

# ---------------------------------------------------------------- character
K = 4  # supersample factor of base sprite
BW, BH = 360, 540  # base sprite units; feet at (180, 515)

def _ln(d, a, b, w, col):
    d.line([(a[0] * K, a[1] * K), (b[0] * K, b[1] * K)], fill=col, width=int(w * K))
    for p in (a, b):
        d.ellipse([(p[0] - w / 2) * K, (p[1] - w / 2) * K, (p[0] + w / 2) * K, (p[1] + w / 2) * K], fill=col)

def _el(d, cx, cy, rx, ry, fill, outline=None, ow=3):
    d.ellipse([(cx - rx) * K, (cy - ry) * K, (cx + rx) * K, (cy + ry) * K], fill=fill,
              outline=outline, width=int(ow * K) if outline else 0)

@lru_cache(maxsize=None)
def base_sprite(hoodie, cap=None, hair=None, eyes="fwd", mouth="smile", arm="down",
                legs="stand", back=False):
    im = Image.new("RGBA", (BW * K, BH * K), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    dark = tuple(int(c * 0.82) for c in hoodie)
    hx, hy, hr = 180, 135, 88
    # hair behind head (long)
    if hair:
        d.rounded_rectangle([(hx - 100) * K, (hy - 70) * K, (hx + 100) * K, (hy + 150) * K],
                            radius=90 * K, fill=hair, outline=LINE, width=3 * K)
    # legs
    lx = {"stand": (0, 0), "walkA": (-16, 16), "walkB": (16, -16)}[legs]
    for side, off in ((-1, lx[0]), (1, lx[1])):
        top = (180 + side * 22, 335); foot = (180 + side * 24 + off, 488)
        _ln(d, top, foot, 30, (42, 45, 68))
        _el(d, foot[0] + side * 6, 500, 30, 15, (242, 239, 232), LINE, 3)
    # back arm (right side of screen) for poses
    def arm_to(sh, hand):
        _ln(d, sh, hand, 28, dark)
        _el(d, hand[0], hand[1], 17, 17, HEAD, LINE, 2)
    sh_l, sh_r = (128, 228), (232, 228)
    # torso
    d.rounded_rectangle([118 * K, 200 * K, 242 * K, 352 * K], radius=42 * K, fill=hoodie,
                        outline=LINE, width=3 * K)
    if not back:
        d.rounded_rectangle([140 * K, 290 * K, 220 * K, 330 * K], radius=12 * K, fill=dark)
        _ln(d, (165, 215), (163, 258), 3, (245, 240, 230)); _ln(d, (195, 215), (197, 258), 3, (245, 240, 230))
    # arms
    if arm == "down":
        arm_to(sh_l, (112, 335)); arm_to(sh_r, (248, 335))
    elif arm in ("waveA", "waveB"):
        arm_to(sh_l, (112, 335))
        arm_to(sh_r, (300, 150) if arm == "waveA" else (318, 178))
    elif arm == "hold":
        arm_to(sh_l, (160, 290)); arm_to(sh_r, (200, 290))
    elif arm == "joy":
        arm_to(sh_l, (60, 140)); arm_to(sh_r, (300, 140))
    # head
    _el(d, hx, hy, hr, hr, HEAD, LINE, 3)
    if hair and not back:  # fringe
        d.chord([(hx - 92) * K, (hy - 96) * K, (hx + 92) * K, (hy + 40) * K], 180, 360, fill=hair, outline=LINE, width=3 * K)
    if hair and back:
        _el(d, hx, hy, hr + 4, hr + 4, hair, LINE, 3)
    # highlight (soft, top-left)
    hl = Image.new("RGBA", im.size, (0, 0, 0, 0)); hd = ImageDraw.Draw(hl)
    _el(hd, hx - 34, hy - 40, 30, 22, (255, 255, 255, 70))
    hl = hl.filter(ImageFilter.GaussianBlur(9 * K))
    mask = Image.new("L", im.size, 0); ImageDraw.Draw(mask).ellipse(
        [(hx - hr) * K, (hy - hr) * K, (hx + hr) * K, (hy + hr) * K], fill=255)
    im.alpha_composite(Image.composite(hl, Image.new("RGBA", im.size, (0, 0, 0, 0)), mask))
    d = ImageDraw.Draw(im)
    if cap:
        d.chord([(hx - 90) * K, (hy - 100) * K, (hx + 90) * K, (hy + 40) * K], 180, 360, fill=cap, outline=LINE, width=3 * K)
        if not back:
            d.rounded_rectangle([(hx - 20) * K, (hy - 36) * K, (hx + 112) * K, (hy - 22) * K], radius=7 * K,
                                fill=tuple(int(c * 0.8) for c in cap), outline=LINE, width=3 * K)
        _el(d, hx, hy - 88, 7, 7, (240, 240, 240))
    if not back:
        # eyes
        look = {"fwd": (0, 2), "up": (6, -10), "right": (10, 0), "wide": (0, 0)}.get(eyes, (0, 0))
        for ex in (hx - 30, hx + 30):
            if eyes == "happy":
                d.arc([(ex - 20) * K, (hy - 8) * K, (ex + 20) * K, (hy + 26) * K], 200, 340, fill=SKIN_EYE, width=7 * K)
            else:
                ry = 30 if eyes == "wide" else 25; rx = 23 if eyes == "wide" else 19
                _el(d, ex, hy + 4, rx, ry, SKIN_EYE, LINE, 2)
                pr = 8 if eyes == "wide" else 10
                _el(d, ex + look[0], hy + 8 + look[1], pr, pr, (30, 28, 34))
                _el(d, ex + look[0] - 3, hy + 4 + look[1], 3, 3, (255, 255, 255))
        # blush
        for bx in (hx - 52, hx + 52):
            _el(d, bx, hy + 40, 14, 8, (214, 120, 140, 150))
        # mouth
        if mouth == "smile":
            d.arc([(hx - 20) * K, (hy + 28) * K, (hx + 20) * K, (hy + 56) * K], 20, 160, fill=SKIN_EYE, width=5 * K)
        elif mouth == "o":
            _el(d, hx, hy + 52, 9, 11, (120, 50, 60), SKIN_EYE, 3)
        elif mouth == "grin":
            d.chord([(hx - 28) * K, (hy + 24) * K, (hx + 28) * K, (hy + 70) * K], 0, 180, fill=(250, 246, 238), outline=LINE, width=2 * K)
    return im

@lru_cache(maxsize=None)
def sprite(scale, **kw):
    b = base_sprite(**kw)
    return b.resize((int(BW * scale), int(BH * scale)), Image.LANCZOS)

@lru_cache(maxsize=None)
def blurred_sprite(scale, blur, **kw):
    return sprite(scale, **kw).filter(ImageFilter.GaussianBlur(blur))

@lru_cache(maxsize=None)
def foot_shadow(scale):
    w, h = int(150 * scale), int(36 * scale)
    im = Image.new("RGBA", (w * 2, h * 3), (0, 0, 0, 0))
    ImageDraw.Draw(im).ellipse([w // 2, h, w * 3 // 2, h * 2], fill=(40, 25, 30, 60))
    return im.filter(ImageFilter.GaussianBlur(max(4, 10 * scale)))

def draw_char(frame, x, ground, scale, shadow=True, sprite_img=None, **kw):
    sp = sprite_img or sprite(scale, **kw)
    if shadow:
        fs = foot_shadow(scale); paste(frame, fs, x - fs.width / 2, ground - fs.height / 2)
    paste(frame, sp, x - sp.width / 2, ground - 515 * scale)

def head_center(x, ground, scale):
    return x, ground - (515 - 135) * scale

# ---------------------------------------------------------------- background
SUN = (1330, 560)
TREE_COLS = [(226, 138, 74), (217, 106, 69), (233, 181, 79), (205, 120, 80), (238, 160, 90)]

def make_park():
    S = 2
    w, h = W * S, H * S
    sky = vgrad(w, h, (226, 160, 150), (250, 214, 160))
    img = Image.fromarray(sky.astype(np.uint8), "RGB").convert("RGBA")
    d = ImageDraw.Draw(img)
    # sun glow
    paste(img, radial(1400 * S // 2, (255, 236, 190), 0.0, 2.2, 230), SUN[0] * S - 350 * S, SUN[1] * S - 350 * S)
    d.ellipse([(SUN[0] - 55) * S, (SUN[1] - 55) * S, (SUN[0] + 55) * S, (SUN[1] + 55) * S], fill=(255, 246, 220))
    # far houses / town
    rng = random.Random(3)
    x = -40
    while x < W:
        bw = rng.randint(90, 170); bh = rng.randint(60, 130)
        col = rng.choice([(196, 160, 170), (186, 150, 168), (205, 172, 172)])
        d.rectangle([x * S, (600 - bh) * S, (x + bw) * S, 610 * S], fill=col)
        d.polygon([(x * S, (600 - bh) * S), ((x + bw / 2) * S, (600 - bh - 40) * S), ((x + bw) * S, (600 - bh) * S)],
                  fill=tuple(c - 18 for c in col))
        for wy in range(600 - bh + 20, 590, 34):
            for wx in range(x + 14, x + bw - 20, 36):
                d.rectangle([wx * S, wy * S, (wx + 14) * S, (wy + 16) * S], fill=(250, 220, 170))
        x += bw + rng.randint(5, 40)
    # tower
    d.rectangle([880 * S, 330 * S, 940 * S, 610 * S], fill=(232, 222, 214))
    d.polygon([(870 * S, 335 * S), (910 * S, 200 * S), (950 * S, 335 * S)], fill=(214, 200, 196))
    # ground
    g = vgrad(w, h - 600 * S, (170, 178, 112), (122, 140, 86))
    gimg = Image.fromarray(g.astype(np.uint8), "RGB").convert("RGBA")
    img.alpha_composite(gimg, (0, 600 * S))
    d = ImageDraw.Draw(img)
    # path
    d.polygon([(905 * S, 600 * S), (1015 * S, 600 * S), (1500 * S, H * S), (420 * S, H * S)], fill=(226, 206, 168))
    # trees (back row then front)
    def tree(cx, base, r, col):
        d.rectangle([(cx - 9) * S, (base - r * 1.2) * S, (cx + 9) * S, base * S], fill=(110, 78, 62))
        for dx, dy, rr in ((0, -r * 1.6, r), (-r * 0.6, -r * 1.3, r * 0.75), (r * 0.6, -r * 1.35, r * 0.8)):
            d.ellipse([(cx + dx - rr) * S, (base + dy - rr) * S, (cx + dx + rr) * S, (base + dy + rr) * S],
                      fill=col, outline=tuple(int(c * 0.8) for c in col), width=3 * S)
        d.ellipse([(cx - r * 0.5) * S, (base - r * 2.2) * S, (cx - r * 0.05) * S, (base - r * 1.8) * S],
                  fill=tuple(min(255, c + 25) for c in col))
    for cx in (60, 230, 400, 560, 1360, 1520, 1690, 1860):
        tree(cx, 640, 62, rng.choice(TREE_COLS))
    for cx in (120, 1800):
        tree(cx, 760, 105, rng.choice(TREE_COLS))
    # bench
    d.rounded_rectangle([1460 * S, 760 * S, 1640 * S, 782 * S], radius=6 * S, fill=(150, 98, 70), outline=LINE, width=2 * S)
    d.rounded_rectangle([1460 * S, 728 * S, 1640 * S, 746 * S], radius=6 * S, fill=(150, 98, 70), outline=LINE, width=2 * S)
    for lx in (1475, 1625):
        d.rectangle([lx * S, 782 * S, (lx + 10) * S, 820 * S], fill=(70, 60, 64))
    # pumpkins / flowers
    for px, py in ((380, 820), (410, 832), (1560, 860), (300, 900)):
        d.ellipse([(px - 18) * S, (py - 14) * S, (px + 18) * S, (py + 14) * S], fill=(222, 120, 60), outline=LINE, width=2 * S)
    # lamp poles + string light wires
    poles = [(250, 760), (760, 650), (1160, 650), (1670, 760)]
    bulbs = []
    for px, py in poles:
        d.rectangle([(px - 6) * S, (py - 330) * S, (px + 6) * S, py * S], fill=(78, 66, 72))
    for (x1, y1), (x2, y2) in zip(poles, poles[1:]):
        a, b = (x1, y1 - 320), (x2, y2 - 320)
        pts = []
        for i in range(41):
            t = i / 40
            px = lerp(a[0], b[0], t); py = lerp(a[1], b[1], t) + 70 * math.sin(math.pi * t)
            pts.append((px * S, py * S))
            if i % 4 == 2: bulbs.append((px, py + 8))
        d.line(pts, fill=(70, 58, 62), width=3 * S)
    img = img.resize((W, H), Image.LANCZOS)
    return img, sorted(bulbs)

PARK, BULBS = make_park()

@lru_cache(maxsize=None)
def park_view(zoom, cx, cy, blur):
    cw, ch = W / zoom, H / zoom
    x0 = min(max(cx - cw / 2, 0), W - cw); y0 = min(max(cy - ch / 2, 0), H - ch)
    v = PARK.crop((int(x0), int(y0), int(x0 + cw), int(y0 + ch))).resize((W, H), Image.LANCZOS)
    return v.filter(ImageFilter.GaussianBlur(blur)) if blur else v

BULB_GLOW = radial(70, (255, 214, 140), 0.12, 2.0, 230)
BULB_OFF = radial(14, (150, 130, 110), 0.6, 1.0, 255)
STAR_GLOW = radial(160, (255, 230, 160), 0.05, 2.2, 255)
SUN_FLARE = radial(900, (255, 225, 170), 0.0, 2.6, 150)
HALO = ring_halo(600)

def draw_bulbs(frame, on_t, view=(1, W / 2, H / 2)):
    z, cx, cy = view
    for i, (bx, by) in enumerate(BULBS):
        x = (bx - cx) * z + W / 2; y = (by - cy) * z + H / 2
        lit = ease((on_t - i / len(BULBS)) * 6) if on_t is not None else 0
        paste(frame, BULB_OFF, x - 7, y - 7)
        if lit > 0:
            paste(frame, BULB_GLOW, x - 35, y - 35, lit)

def rays(frame, t, alpha):
    if alpha <= 0: return
    lay = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
    for i in range(14):
        a = i * 2 * math.pi / 14 + t * 0.15
        p1 = (SUN[0] + 2400 * math.cos(a - 0.05), SUN[1] + 2400 * math.sin(a - 0.05))
        p2 = (SUN[0] + 2400 * math.cos(a + 0.05), SUN[1] + 2400 * math.sin(a + 0.05))
        d.polygon([SUN, p1, p2], fill=(255, 236, 190, 40))
    paste(frame, lay.filter(ImageFilter.GaussianBlur(20)), 0, 0, alpha)

def sparkles(frame, cx, cy, rad, t, n=7, alpha=1.0, size=18):
    lay = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
    for i in range(n):
        a = i * 2 * math.pi / n + t * 0.9
        tw = 0.5 + 0.5 * math.sin(t * 6 + i * 1.7)
        r = rad * (1.0 + 0.12 * math.sin(t * 2 + i))
        x, y = cx + r * math.cos(a), cy + r * math.sin(a)
        d.polygon(star_poly(x, y, size * (0.5 + tw), t + i), fill=(255, 244, 210, int(230 * tw * alpha)))
    paste(frame, lay, 0, 0)

def halo(frame, x, y, head_r, alpha, t):
    s = int(head_r * 4 * (1 + 0.03 * math.sin(t * 3)))
    h = HALO.resize((s, s), Image.LANCZOS)
    paste(frame, h, x - s / 2, y - s / 2, alpha)

def text(frame, msg, y, alpha, size=78):
    if alpha <= 0: return
    f = ImageFont.truetype(FONT, size)
    lay = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
    tw = d.textlength(msg, font=f); x = (W - tw) / 2
    sh = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    ImageDraw.Draw(sh).text((x + 4, y + 6), msg, font=f, fill=(60, 30, 40, 170))
    paste(lay, sh.filter(ImageFilter.GaussianBlur(8)), 0, 0)
    d.text((x, y), msg, font=f, fill=(255, 246, 228, 255), stroke_width=3, stroke_fill=(90, 50, 55, 255))
    paste(frame, lay, 0, int((1 - alpha) * 20), alpha)

# ---------------------------------------------------------------- cast
HERO = dict(hoodie=(232, 132, 58), cap=None)
MIA = dict(hoodie=(212, 120, 150), hair=(112, 74, 56))
LEO = dict(hoodie=(96, 160, 140), cap=(168, 66, 70))
FAR1 = dict(hoodie=(140, 120, 180)); FAR2 = dict(hoodie=(110, 150, 190), cap=(70, 90, 140))

def walk(f, rate=7): return "walkA" if (f // rate) % 2 == 0 else "walkB"

def camera(frame, zoom, cx, cy):
    cw, ch = W / zoom, H / zoom
    x0 = min(max(cx - cw / 2, 0), W - cw); y0 = min(max(cy - ch / 2, 0), H - ch)
    return frame.crop((int(x0), int(y0), int(x0 + cw), int(y0 + ch))).resize((OUT_W, OUT_H), Image.LANCZOS)

# ---------------------------------------------------------------- shots
def shot1(f, t):  # 0-3 s  wide establishing, hero walks in
    fr = PARK.copy()
    paste(fr, SUN_FLARE, SUN[0] - 450, SUN[1] - 450, 0.8)
    draw_bulbs(fr, None)
    draw_char(fr, 1530, 790, 0.42, **FAR1, eyes="right", legs="stand")
    draw_char(fr, 470, 770, 0.40, **FAR2, legs="stand")
    x = lerp(700, 930, t / 3)
    draw_char(fr, x, 930 - abs(math.sin(f * math.pi / 7)) * 6, 0.85, **HERO, eyes="right", legs=walk(f))
    z = lerp(1.0, 1.06, ease(t / 3))
    return camera(fr, z, 960, 560)

def shot2(f, t):  # 3-5.5 s  medium, a star falls into hero's hands
    fr = park_view(1.5, 960, 640, 4).copy()
    draw_bulbs(fr, None, (1.5, 960, 640))
    x, g, s = 960, 1290, 1.75
    tt = t / 1.5
    caught = tt >= 1
    hand = (x, g - (515 - 290) * s)
    draw_char(fr, x, g, s, shadow=False, **HERO, eyes="wide" if caught else "up",
              mouth="o", arm="hold" if caught else "down")
    if not caught:
        p0 = (1850, -80)
        for k in range(12):  # trail
            q = max(0, tt - k * 0.025)
            px, py = lerp(p0[0], hand[0], ease(q)), lerp(p0[1], hand[1], q ** 1.4)
            paste(fr, radial(40, (255, 240, 200), 0.2, 2, 200), px - 20, py - 20, (1 - k / 12) * 0.8)
        px, py = lerp(p0[0], hand[0], ease(tt)), lerp(p0[1], hand[1], tt ** 1.4)
        paste(fr, STAR_GLOW, px - 80, py - 80)
    else:
        pulse = 1 + 0.15 * math.sin(t * 10)
        g2 = STAR_GLOW.resize((int(260 * pulse),) * 2)
        paste(fr, g2, hand[0] - g2.width / 2, hand[1] - g2.height / 2 - 20)
        sparkles(fr, hand[0], hand[1] - 20, 120, t, 5, 1, 14)
    return camera(fr, lerp(1.0, 1.06, ease(t / 2.5)), 960, 520)

def shot3(f, t):  # 5.5-8 s  close-up, halo appears
    fr = park_view(2.4, 1100, 560, 14).copy()
    paste(fr, SUN_FLARE, 1300, -100, 0.7)
    x, g, s = 960, 1800, 3.0
    hx, hy = head_center(x, g, s)
    a = ease(t / 1.2)
    halo(fr, hx, hy, 88 * s, a, t)
    happy = t > 1.3
    draw_char(fr, x, g, s, shadow=False, **HERO, eyes="happy" if happy else "wide",
              mouth="grin" if happy else "o", arm="joy" if happy else "down")
    sparkles(fr, hx, hy, 88 * s * 1.35, t, 9, a, 26)
    return camera(fr, lerp(1.0, 1.08, ease(t / 2.5)), 960, 520)

def shot4(f, t):  # 8-11 s  over-the-shoulder, friends react
    fr = park_view(1.3, 1000, 620, 5).copy()
    draw_bulbs(fr, None, (1.3, 1000, 620))
    # friends walk in from the right
    lx = lerp(1900, 1560, ease(t / 1.4))
    draw_char(fr, lx, 1090, 1.25, **LEO, eyes="wide" if t < 1.8 else "fwd", mouth="o" if t < 1.8 else "grin",
              arm=("waveA" if (f // 8) % 2 else "waveB") if t > 1.8 else "down", legs=walk(f) if t < 1.4 else "stand")
    x, g, s = 1150, 1130, 1.45
    hx, hy = head_center(x, g, s)
    halo(fr, hx, hy, 88 * s, 1, t + 3)
    draw_char(fr, x, g, s, **HERO, eyes="happy", mouth="grin", arm="waveA" if (f // 8) % 2 else "waveB")
    sparkles(fr, hx, hy, 88 * s * 1.4, t + 3, 7, 1, 16)
    # blurred foreground: Mia from behind
    fg = blurred_sprite(3.4, 18, **MIA, back=True)
    paste(fr, fg, 380 - fg.width / 2 + t * 6, 1500 - 515 * 3.4)
    return camera(fr, 1.04, lerp(930, 990, ease(t / 3)), 540)

def shot5(f, t):  # 11-15 s  wide reveal, lights turn on, title
    fr = PARK.copy()
    rays(fr, t, ease((t - 0.4) / 1.2) * 0.9)
    paste(fr, SUN_FLARE, SUN[0] - 450, SUN[1] - 450, 0.9)
    draw_bulbs(fr, ease((t - 0.2) / 1.6))
    draw_char(fr, 1530, 790, 0.42, **FAR1, eyes="right", arm="waveA" if (f // 9) % 2 else "waveB")
    draw_char(fr, 470, 770, 0.40, **FAR2, arm="joy")
    for x, kw, arm in ((745, MIA, "joy"), (1180, LEO, "waveA" if (f // 8) % 2 else "waveB")):
        draw_char(fr, x, 945, 0.82, **kw, eyes="happy", mouth="grin", arm=arm)
    x, g, s = 960, 960, 0.9
    hx, hy = head_center(x, g, s)
    halo(fr, hx, hy, 88 * s, 1, t)
    draw_char(fr, x, g - abs(math.sin(t * 5)) * 18 * (t < 1.2), s, **HERO, eyes="happy", mouth="grin", arm="joy")
    sparkles(fr, hx, hy, 88 * s * 1.5, t, 8, 1, 10)
    text(fr, "А что, если бы ты светился?", 110, ease((t - 1.6) / 0.8))
    z = lerp(1.10, 1.0, ease(t / 4))
    return camera(fr, z, 960, 560)

SHOTS = [(0, 3.0, shot1), (3.0, 5.5, shot2), (5.5, 8.0, shot3), (8.0, 11.0, shot4), (11.0, 15.0, shot5)]

def main(out):
    p = subprocess.Popen(["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "rgb24",
                          "-s", f"{OUT_W}x{OUT_H}", "-r", str(FPS), "-i", "-",
                          "-c:v", "libx264", "-crf", "14", "-pix_fmt", "yuv420p", out], stdin=subprocess.PIPE)
    for f in range(N):
        T = f / FPS
        for a, b, fn in SHOTS:
            if a <= T < b:
                img = fn(f, T - a); break
        p.stdin.write(img.convert("RGB").tobytes())
        if f % 50 == 0: print("frame", f, flush=True)
    p.stdin.close(); p.wait()

if __name__ == "__main__":
    main(sys.argv[1])
