"""Small 2.5D animation engine for vertical explainer shorts.

A shot = background plate + foreground plate (both drawn once, supersampled) + an optional
per-frame animation callback, filmed by a camera that never stops (eased zoom + drift keyframes).
Shots are joined by ~6-frame linear cross-dissolves. Captions: one word at a time.
"""
import math, json, subprocess, sys, os, random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageChops

OW, OH = 1080, 1920          # output frame
FPS = 30
PW, PH = 1458, 2592          # plate (1.35x output) -> headroom for camera moves
SS = 2                       # supersampling for drawn plates
INK = (24, 20, 22)
SKIN = (247, 243, 236)
FONT = '/usr/share/fonts/opentype/inter/Inter-Black.otf'

# ----------------------------------------------------------------------------------- canvas
class Canvas:
    """Drawing surface in plate coordinates, stored at SS x resolution."""
    def __init__(self, mode='RGB', color=(0, 0, 0)):
        self.mode = mode
        self.im = Image.new(mode, (PW * SS, PH * SS), color if mode == 'RGB' else (0, 0, 0, 0))
        self.d = ImageDraw.Draw(self.im)

    def s(self, *v):
        return [x * SS for x in v]

    def pts(self, pts):
        return [(x * SS, y * SS) for x, y in pts]

    def ellipse(self, cx, cy, rx, ry, fill, outline=INK, w=6):
        self.d.ellipse(self.s(cx - rx, cy - ry, cx + rx, cy + ry), fill=fill,
                       outline=outline, width=int(w * SS) if outline else 0)

    def rect(self, x0, y0, x1, y1, fill, outline=None, w=4, r=0):
        if r:
            self.d.rounded_rectangle(self.s(x0, y0, x1, y1), radius=r * SS, fill=fill,
                                     outline=outline, width=int(w * SS) if outline else 0)
        else:
            self.d.rectangle(self.s(x0, y0, x1, y1), fill=fill, outline=outline,
                             width=int(w * SS) if outline else 0)

    def poly(self, pts, fill, outline=None, w=4):
        self.d.polygon(self.pts(pts), fill=fill)
        if outline:
            p = self.pts(pts)
            self.d.line(p + [p[0]], fill=outline, width=int(w * SS), joint='curve')

    def line(self, pts, fill=INK, w=6):
        self.d.line(self.pts(pts), fill=fill, width=int(w * SS), joint='curve')
        for x, y in pts[:1] + pts[-1:]:
            r = w / 2
            self.d.ellipse(self.s(x - r, y - r, x + r, y + r), fill=fill)

    def arc(self, cx, cy, rx, ry, a0, a1, fill=INK, w=6):
        self.d.arc(self.s(cx - rx, cy - ry, cx + rx, cy + ry), a0, a1, fill=fill, width=int(w * SS))

    def paste(self, patch, x, y):
        """patch: RGBA Image at SS scale, x,y in plate coords (top-left)."""
        self.im.alpha_composite(patch, (int(x * SS), int(y * SS))) if self.mode == 'RGBA' else \
            self.im.paste(patch, (int(x * SS), int(y * SS)), patch)

    def text(self, x, y, s, size, fill, font=FONT, anchor='mm'):
        f = ImageFont.truetype(font, int(size * SS))
        self.d.text((x * SS, y * SS), s, font=f, fill=fill, anchor=anchor)

    def done(self):
        return self.im.resize((PW, PH), Image.LANCZOS)


# ----------------------------------------------------------------------------- texture helpers
def vgrad(w, h, stops):
    """Vertical gradient image (RGB) from [(pos, (r,g,b)), ...]."""
    ys = np.linspace(0, 1, h)
    cols = np.zeros((h, 3))
    ps = [p for p, _ in stops]
    for c in range(3):
        cols[:, c] = np.interp(ys, ps, [col[c] for _, col in stops])
    arr = np.repeat(cols[:, None, :], w, axis=1)
    return Image.fromarray(arr.clip(0, 255).astype(np.uint8))


def hgrad(w, h, stops):
    return vgrad(h, w, stops).transpose(Image.TRANSPOSE)


def noise_tex(w, h, scale=40, amp=18, seed=0, stretch=(1, 1)):
    rng = np.random.default_rng(seed)
    sw, sh = max(2, int(w / scale / stretch[0])), max(2, int(h / scale / stretch[1]))
    n = Image.fromarray((rng.random((sh, sw)) * 255).astype(np.uint8)).resize((w, h), Image.BICUBIC)
    a = (np.asarray(n, np.float32) - 128) / 128 * amp
    return a


def add_noise(img, amp=10, scale=30, seed=0, stretch=(1, 1)):
    a = np.asarray(img.convert('RGB'), np.float32)
    n = noise_tex(img.width, img.height, scale, amp, seed, stretch)
    n2 = noise_tex(img.width, img.height, scale / 5, amp * 0.4, seed + 1, stretch)
    a = a + (n + n2)[..., None]
    out = Image.fromarray(a.clip(0, 255).astype(np.uint8))
    if img.mode == 'RGBA':
        out.putalpha(img.getchannel('A'))
    return out


def shade_ball(r, base, light=(-0.45, -0.55), spec=True):
    """Shaded sphere patch (RGBA, SS scale) of plate radius r."""
    R = int(r * SS)
    y, x = np.mgrid[-R:R, -R:R] / R
    d2 = x * x + y * y
    z = np.sqrt(np.clip(1 - d2, 0, 1))
    lx, ly = light
    lz = math.sqrt(max(0, 1 - lx * lx - ly * ly))
    lam = np.clip(x * lx + y * ly + z * lz, 0, 1)
    b = np.array(base, np.float32)
    col = b * (0.35 + 0.75 * lam[..., None])
    if spec:
        sp = np.clip(lam, 0, 1) ** 40
        col = col + 255 * 0.55 * sp[..., None]
    # rim light
    rim = np.clip(1 - z, 0, 1) ** 3 * np.clip(-(x * lx + y * ly), 0, 1)
    col = col + 90 * rim[..., None]
    a = np.clip((1 - d2) * R / 1.5, 0, 1) * 255
    rgba = np.dstack([col.clip(0, 255), a]).astype(np.uint8)
    return Image.fromarray(rgba, 'RGBA')


def soft_glow(img, cx, cy, r, color, strength=0.6):
    """Additive radial glow on an RGB image (plate coords, 1x)."""
    w, h = img.size
    x0, y0 = int(max(0, cx - r)), int(max(0, cy - r))
    x1, y1 = int(min(w, cx + r)), int(min(h, cy + r))
    if x1 <= x0 or y1 <= y0:
        return img
    yy, xx = np.mgrid[y0:y1, x0:x1]
    d = np.sqrt((xx - cx) ** 2 + (yy - cy) ** 2) / r
    g = np.clip(1 - d, 0, 1) ** 2 * strength
    a = np.asarray(img, np.float32).copy()
    a[y0:y1, x0:x1] += g[..., None] * np.array(color, np.float32)
    return Image.fromarray(a.clip(0, 255).astype(np.uint8))


def vignette(img, k=0.35):
    w, h = img.size
    y, x = np.mgrid[0:h, 0:w]
    d = np.sqrt(((x - w / 2) / (w / 2)) ** 2 + ((y - h / 2) / (h / 2)) ** 2) / 1.42
    m = 1 - k * np.clip(d, 0, 1) ** 2.2
    a = np.asarray(img, np.float32) * m[..., None]
    return Image.fromarray(a.clip(0, 255).astype(np.uint8))


def clouds(cv, rng, y0, y1, n=6, col=(255, 255, 255)):
    layer = Image.new('RGBA', cv.im.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    for _ in range(n):
        cx, cy = rng.uniform(-100, PW + 100), rng.uniform(y0, y1)
        for _ in range(7):
            rx, ry = rng.uniform(90, 220), rng.uniform(40, 90)
            ox, oy = rng.uniform(-180, 180), rng.uniform(-30, 30)
            d.ellipse([(cx + ox - rx) * SS, (cy + oy - ry) * SS, (cx + ox + rx) * SS, (cy + oy + ry) * SS],
                      fill=col + (int(rng.uniform(150, 230)),))
    layer = layer.filter(ImageFilter.GaussianBlur(14 * SS))
    cv.im.paste(layer, (0, 0), layer) if cv.mode == 'RGB' else cv.im.alpha_composite(layer)


# ----------------------------------------------------------------------------------- characters
OUTFITS = {
    'captain': dict(body=(38, 58, 112), trim=(232, 190, 70), hat='captain', extra='mustache'),
    'engineer': dict(body=(236, 112, 38), trim=(240, 240, 210), hat='hardhat', extra='glasses'),
    'owner': dict(body=(118, 40, 52), trim=(230, 230, 230), hat='beret', extra='bowtie'),
}


def face(cv, cx, cy, r, expr, look=0.0):
    ex = r * 0.34
    ey = cy - r * 0.02
    lx = look * r * 0.12
    er = r * 0.085
    if expr == 'shock':
        er = r * 0.12
    for sx in (-1, 1):
        x = cx + sx * ex + lx
        if expr == 'happy':
            cv.arc(x, ey + r * 0.04, r * 0.11, r * 0.09, 200, 340, w=r * 0.07)
        elif expr == 'sleepy':
            cv.line([(x - r * 0.1, ey), (x + r * 0.1, ey)], w=r * 0.06)
        elif expr == 'shock':
            cv.ellipse(x, ey, er * 1.6, er * 1.6, SKIN, w=r * 0.05)
            cv.ellipse(x, ey, er * 0.55, er * 0.55, INK, outline=None)
        else:
            cv.ellipse(x, ey, er, er * 1.12, INK, outline=None)
            cv.ellipse(x - er * 0.3, ey - er * 0.4, er * 0.32, er * 0.32, (255, 255, 255), outline=None)
    # brows
    bw = r * 0.06
    by = ey - r * 0.27
    for sx in (-1, 1):
        x = cx + sx * ex + lx
        if expr in ('angry', 'determined'):
            cv.line([(x - sx * r * 0.14, by - r * 0.05), (x + sx * r * 0.12, by + r * 0.06)], w=bw)
        elif expr in ('worried', 'sad', 'shock'):
            cv.line([(x - sx * r * 0.14, by + r * 0.05), (x + sx * r * 0.12, by - r * 0.06)], w=bw)
        elif expr == 'puzzled':
            off = -r * 0.08 if sx > 0 else r * 0.03
            cv.line([(x - r * 0.12, by + off), (x + r * 0.12, by + off - r * 0.02)], w=bw)
        elif expr != 'sleepy':
            cv.line([(x - r * 0.12, by), (x + r * 0.12, by - r * 0.02)], w=bw)
    my = cy + r * 0.42
    mx = cx + lx * 0.6
    if expr == 'happy':
        cv.d.chord(cv.s(mx - r * 0.3, my - r * 0.25, mx + r * 0.3, my + r * 0.2), 0, 180, fill=INK)
        cv.d.chord(cv.s(mx - r * 0.14, my + r * 0.0, mx + r * 0.14, my + r * 0.16), 0, 180, fill=(225, 95, 95))
    elif expr in ('sad', 'worried'):
        cv.arc(mx, my + r * 0.12, r * 0.2, r * 0.12, 200, 340, w=r * 0.06)
    elif expr == 'shock':
        cv.ellipse(mx, my, r * 0.11, r * 0.15, INK, outline=None)
    elif expr == 'smirk':
        cv.line([(mx - r * 0.18, my + r * 0.02), (mx + r * 0.1, my), (mx + r * 0.22, my - r * 0.08)], w=r * 0.06)
    elif expr == 'puzzled':
        cv.line([(mx - r * 0.18, my + r * 0.04), (mx - r * 0.02, my - r * 0.02), (mx + r * 0.16, my + r * 0.05)], w=r * 0.06)
    elif expr == 'angry':
        cv.line([(mx - r * 0.18, my), (mx + r * 0.18, my)], w=r * 0.07)
    else:
        cv.arc(mx, my - r * 0.08, r * 0.16, r * 0.1, 25, 155, w=r * 0.06)


def character(cv, x, y, h, kind='captain', expr='neutral', look=0.0, pose='idle', facing=1):
    """Draw a figure whose feet touch (x, y), total height h (head ~ 1/3 of h)."""
    o = OUTFITS[kind]
    r = h * 0.17                       # head radius
    lw = max(4, h * 0.018)             # outline width
    torso_h = h * 0.33
    torso_w = h * 0.2
    leg_h = h * 0.24
    ty1 = y - leg_h                    # torso bottom
    ty0 = ty1 - torso_h
    hy = ty0 - r * 0.62                # head centre
    # legs
    for sx in (-1, 1):
        lx = x + sx * torso_w * 0.22
        cv.line([(lx, ty1 - 5), (lx + sx * 3, y - lw)], w=lw * 1.1)
        cv.ellipse(lx + sx * h * 0.03 + facing * 4, y - lw * 0.6, h * 0.045, h * 0.02, INK, outline=None)
    # arms
    sh_y = ty0 + torso_h * 0.28
    hand_r = h * 0.022
    arms = {'idle': [(-1, (-0.16, 0.62)), (1, (0.16, 0.62))],
            'point': [(-1, (-0.16, 0.62)), (1, (0.26, -0.15))],
            'shrug': [(-1, (-0.34, 0.05)), (1, (0.34, 0.05))],
            'hips': [(-1, (-0.2, 0.42)), (1, (0.2, 0.42))],
            'cheer': [(-1, (-0.3, -0.5)), (1, (0.3, -0.5))],
            'lean': [(-1, (-0.18, 0.3)), (1, (0.22, 0.3))]}[pose]
    for sx, (ax, ay) in arms:
        sx2 = sx
        x0 = x + sx2 * torso_w * 0.42
        hx, hy2 = x + ax * h * (1 if facing > 0 else -1) * (1 if sx2 == sx else 1), sh_y + ay * h * 0.45
        if pose == 'hips':
            elbow = (x0 + sx * h * 0.15, sh_y + h * 0.08)
            cv.line([(x0, sh_y), elbow, (x + sx * torso_w * 0.45, sh_y + h * 0.17)], w=lw * 1.05)
            continue
        mid = ((x0 + hx) / 2 + sx * h * 0.03, (sh_y + hy2) / 2)
        cv.line([(x0, sh_y), mid, (hx, hy2)], w=lw * 1.05)
        cv.ellipse(hx, hy2, hand_r, hand_r, INK, outline=None)
        if pose == 'point' and sx == 1:
            cv.line([(hx, hy2), (hx + h * 0.01, hy2 - h * 0.05)], w=lw * 0.9)
    # torso (bean)
    body = Image.new('RGBA', (int(torso_w * SS * 1.2), int(torso_h * SS * 1.1)), (0, 0, 0, 0))
    bd = ImageDraw.Draw(body)
    bw_, bh_ = body.size
    bd.rounded_rectangle([lw * SS, lw * SS, bw_ - lw * SS, bh_ - lw * SS], radius=int(torso_w * SS * 0.5),
                         fill=o['body'], outline=INK, width=int(lw * SS))
    # soft shading on the torso
    sh = hgrad(bw_, bh_, [(0, (255, 255, 255)), (0.45, (128, 128, 128)), (1, (40, 40, 40))])
    shade = Image.blend(Image.new('RGB', body.size, (128, 128, 128)), sh, 0.35)
    rgb = ImageChops.overlay(body.convert('RGB'), shade)
    body2 = rgb.convert('RGBA'); body2.putalpha(body.getchannel('A'))
    bd = ImageDraw.Draw(body2)
    bd.rounded_rectangle([lw * SS, lw * SS, bw_ - lw * SS, bh_ - lw * SS], radius=int(torso_w * SS * 0.5),
                         outline=INK, width=int(lw * SS))
    # outfit details
    cxb = bw_ / 2
    if kind == 'captain':
        for i in range(3):
            yy = bh_ * (0.3 + i * 0.18)
            bd.ellipse([cxb - 7 * SS, yy - 7 * SS, cxb + 7 * SS, yy + 7 * SS], fill=o['trim'], outline=INK, width=2 * SS)
        bd.line([(cxb, bh_ * 0.08), (cxb, bh_ * 0.95)], fill=INK, width=int(lw * 0.6 * SS))
    elif kind == 'engineer':
        for yy in (0.45, 0.62):
            bd.rectangle([lw * SS * 1.5, bh_ * yy, bw_ - lw * SS * 1.5, bh_ * yy + 12 * SS], fill=o['trim'])
        bd.rectangle([cxb - 22 * SS, bh_ * 0.05, cxb + 22 * SS, bh_ * 0.3], fill=(60, 120, 140))
    elif kind == 'owner':
        bd.polygon([(cxb, bh_ * 0.35), (cxb - 30 * SS, bh_ * 0.05), (cxb + 30 * SS, bh_ * 0.05)], fill=(240, 240, 240))
    cv.paste(body2, x - torso_w * 0.6, ty0 - torso_h * 0.05)
    # head
    cv.ellipse(x, hy, r, r * 0.98, SKIN, w=lw)
    # cheek shade
    face(cv, x, hy, r, expr, look)
    ex = o['extra']
    if ex == 'mustache':
        my = hy + r * 0.3
        for sx in (-1, 1):
            cv.ellipse(x + sx * r * 0.13 + look * r * 0.08, my, r * 0.15, r * 0.07, (120, 120, 125), outline=INK, w=lw * 0.5)
    elif ex == 'glasses':
        for sx in (-1, 1):
            cv.ellipse(x + sx * r * 0.34 + look * r * 0.12, hy - r * 0.02, r * 0.19, r * 0.19, None, w=lw * 0.6)
        cv.line([(x - r * 0.15 + look * r * 0.12, hy - r * 0.04), (x + r * 0.15 + look * r * 0.12, hy - r * 0.04)], w=lw * 0.6)
    elif ex == 'bowtie':
        bx, byy = x, ty0 + 6
        cv.poly([(bx, byy), (bx - 26, byy - 14), (bx - 26, byy + 14)], (200, 40, 50), INK, 3)
        cv.poly([(bx, byy), (bx + 26, byy - 14), (bx + 26, byy + 14)], (200, 40, 50), INK, 3)
    # hats
    hat = o['hat']
    top = hy - r
    if hat == 'captain':
        cv.poly([(x - r * 1.05, top + r * 0.42), (x - r * 0.92, top - r * 0.12), (x + r * 0.92, top - r * 0.12),
                 (x + r * 1.05, top + r * 0.42)], (250, 250, 250), INK, lw)
        cv.rect(x - r * 1.02, top + r * 0.28, x + r * 1.02, top + r * 0.5, (30, 40, 80), INK, lw, r=8)
        cv.d.chord(cv.s(x - r * 0.95 + facing * r * 0.3, top + r * 0.3, x + r * 0.95 + facing * r * 0.3, top + r * 0.78),
                   0, 180, fill=(20, 20, 30), outline=INK, width=int(lw * SS))
        cv.ellipse(x, top + r * 0.12, r * 0.17, r * 0.13, o['trim'], w=lw * 0.6)
    elif hat == 'hardhat':
        cv.d.chord(cv.s(x - r * 0.98, top - r * 0.25, x + r * 0.98, top + r * 1.15), 180, 360,
                   fill=(250, 205, 40), outline=INK, width=int(lw * SS))
        cv.rect(x - r * 1.18, top + r * 0.38, x + r * 1.18, top + r * 0.52, (250, 205, 40), INK, lw, r=6)
        cv.rect(x - r * 0.1, top - r * 0.2, x + r * 0.1, top + r * 0.38, (230, 180, 30), INK, lw * 0.7)
    elif hat == 'beret':
        cv.ellipse(x - r * 0.15, top + r * 0.12, r * 0.95, r * 0.36, (40, 110, 70), w=lw)
    return dict(head=(x, hy, r))


def sweat(cv, x, y, s):
    cv.poly([(x, y - s), (x + s * 0.55, y + s * 0.2), (x - s * 0.55, y + s * 0.2)], (110, 180, 255), INK, 3)
    cv.ellipse(x, y + s * 0.25, s * 0.55, s * 0.5, (110, 180, 255), w=3)


# --------------------------------------------------------------------------------------- camera
def ease(u):
    u = min(1, max(0, u))
    return u * u * (3 - 2 * u)


def cam_at(keys, t, settle=False):
    """keys: [(t, cx, cy, z), ...]. Catmull-Rom through the keys, so the camera keeps its speed through
    every key and through the shot ends (never rests). settle=True eases the last segment to a stop."""
    P = [np.array(k[1:], float) for k in keys]
    Ts = [k[0] for k in keys]
    if len(P) == 1:
        P.append(P[0] * np.array([1, 1, 1.05])); Ts.append(Ts[0] + 3)
    n = len(P)
    if t <= Ts[0]:
        v = (P[1] - P[0]) / (Ts[1] - Ts[0])
        return tuple(P[0] + v * (t - Ts[0]))
    if t >= Ts[-1]:
        if settle:
            return tuple(P[-1])
        v = (P[-1] - P[-2]) / (Ts[-1] - Ts[-2])
        return tuple(P[-1] + v * (t - Ts[-1]))
    for i in range(n - 1):
        if Ts[i] <= t <= Ts[i + 1]:
            break
    p0 = P[i - 1] if i > 0 else 2 * P[0] - P[1]
    p3 = P[i + 2] if i + 2 < n else 2 * P[-1] - P[-2]
    p1, p2 = P[i], P[i + 1]
    u = (t - Ts[i]) / (Ts[i + 1] - Ts[i])
    if settle and i == n - 2:
        u = 1 - (1 - u) ** 2
        p3 = p2
    u2, u3 = u * u, u * u * u
    r = 0.5 * ((2 * p1) + (-p0 + p2) * u + (2 * p0 - 5 * p1 + 4 * p2 - p3) * u2 + (-p0 + 3 * p1 - 3 * p2 + p3) * u3)
    return tuple(r)


def view_box(cx, cy, z, par=1.0):
    vw = PW / z
    vh = vw * OH / OW
    cx = 0.5 + (cx - 0.5) * par
    x0 = cx * PW - vw / 2
    y0 = cy * PH - vh / 2
    x0 = min(max(x0, 0), PW - vw)
    y0 = min(max(y0, 0), PH - vh)
    return (x0, y0, x0 + vw, y0 + vh)


def film(plate, box):
    return plate.transform((OW, OH), Image.EXTENT, box, Image.BICUBIC)


# ------------------------------------------------------------------------------------- captions
_font_cache = {}


def caption(frame, word, size=78, ypos=0.70):
    if not word:
        return frame
    f = _font_cache.setdefault(size, ImageFont.truetype(FONT, size))
    d = ImageDraw.Draw(frame)
    d.text((OW / 2, OH * ypos), word, font=f, fill=(255, 255, 255), anchor='mm',
           stroke_width=9, stroke_fill=(0, 0, 0))
    return frame


# ---------------------------------------------------------------------------------------- audio
def make_bed(dur, sr=48000, seed=3, key=0):
    """Soft continuous bed: slow pad chords + gentle airy noise. Returns float32 mono."""
    rng = np.random.default_rng(seed)
    t = np.arange(int(dur * sr)) / sr
    base = 220 * 2 ** (key / 12)
    prog = [[0, 4, 7, 11], [-3, 0, 4, 7], [5, 9, 12, 16], [7, 11, 14, 17]]
    seg = 4.0
    out = np.zeros_like(t)
    for i in range(int(dur / seg) + 2):
        ch = prog[i % len(prog)]
        s0 = i * seg - 0.6
        env = np.clip((t - s0) / 1.2, 0, 1) * np.clip((s0 + seg + 1.2 - t) / 1.2, 0, 1)
        m = env > 0
        for n in ch:
            f = base * 2 ** (n / 12) / 2
            for det in (-0.7, 0.7):
                out[m] += env[m] * np.sin(2 * np.pi * (f + det) * t[m] + rng.uniform(0, 6)) * 0.06
    # light plucks on the beat for motion
    beat = 60 / 100
    for k in range(int(dur / beat)):
        s0 = k * beat
        n = [0, 7, 12, 7, 4, 7, 11, 7][k % 8]
        f = base * 2 ** (n / 12) * 2
        i0 = int(s0 * sr)
        L = int(0.35 * sr)
        if i0 + L > len(out):
            break
        tt = np.arange(L) / sr
        out[i0:i0 + L] += np.sin(2 * np.pi * f * tt) * np.exp(-tt * 9) * 0.07
    noise = rng.standard_normal(len(t))
    k = int(sr * 0.002)
    noise = np.convolve(noise, np.ones(k) / k, mode='same') * 0.05
    out += noise
    return out.astype(np.float32)


def mix_audio(voice_wav, dur, out_wav, bed_gain_db=-15, sfx=None):
    sr = 48000
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', voice_wav, '-ac', '1', '-ar', str(sr), '-af',
                          'acompressor=threshold=-20dB:ratio=1.5:attack=5:release=150:makeup=1', '-f', 'f32le', '-'],
                         capture_output=True).stdout
    v = np.frombuffer(raw, np.float32).copy()
    n = int(dur * sr)
    v = np.pad(v, (0, max(0, n - len(v))))[:n]
    bed = make_bed(dur + 0.1)[:n]
    bed = bed / (np.sqrt(np.mean(bed ** 2)) + 1e-9)
    vr = np.sqrt(np.mean(v[v != 0] ** 2)) if np.any(v) else 0.1
    mix = v + bed * vr * 10 ** (bed_gain_db / 20)
    for (t0, sig) in (sfx or []):
        i0 = int(t0 * sr)
        L = min(len(sig), n - i0)
        if L > 0:
            mix[i0:i0 + L] += sig[:L] * vr
    st = np.stack([mix, mix], 1).astype(np.float32)
    tmp = out_wav + '.raw.f32'
    st.tofile(tmp)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(sr), '-ac', '2', '-i', tmp,
                    '-af', 'loudnorm=I=-14:TP=-1.5:LRA=7', '-ar', str(sr), out_wav], check=True)
    os.remove(tmp)


def sizzle(dur=1.2, sr=48000, seed=5):
    rng = np.random.default_rng(seed)
    n = int(dur * sr)
    x = rng.standard_normal(n)
    x = x - np.convolve(x, np.ones(6) / 6, mode='same')
    env = (rng.random(n // 800 + 1) > 0.4).repeat(800)[:n] * np.exp(-np.arange(n) / sr * 0.8)
    return (x * env * 0.25).astype(np.float32)


# -------------------------------------------------------------------------------------- renderer
def detail(img, amp=11, seed=99):
    """Fine surface texture + crisp edges, like a rendered set (moves with the camera)."""
    rng = np.random.default_rng(seed)
    a = np.asarray(img, np.float32)
    g = rng.standard_normal(a.shape[:2]).astype(np.float32)
    g = np.asarray(Image.fromarray(((g * 40) + 128).clip(0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.8)), np.float32) - 128
    m = noise_tex(img.width, img.height, 25, 1, seed + 3)
    a = a + (g * amp / 20 * (0.7 + 0.6 * m))[..., None]
    out = Image.fromarray(a.clip(0, 255).astype(np.uint8))
    return out.filter(ImageFilter.UnsharpMask(radius=2, percent=90, threshold=2))


class Shot:
    def __init__(self, name, start, end, build, keys, anim=None, par=1.15, settle=False, hold=None):
        self.settle, self.hold = settle, hold
        self.name, self.start, self.end = name, start, end
        self.build, self.keys, self.anim, self.par = build, keys, anim, par
        self._plates = None

    def plates(self):
        if self._plates is None:
            bg, fg = self.build()
            self._plates = (detail(bg), fg)
        return self._plates

    def render(self, t):
        bg, fg = self.plates()
        tr = t - self.start
        if self.hold:                      # a short whole-picture still late in the shot
            h0, hd = self.hold
            if h0 <= tr < h0 + hd:
                tr = h0
            elif tr >= h0 + hd:
                tr -= hd
        cx, cy, z = cam_at(self.keys, tr, self.settle)
        if self.anim:
            bg = bg.copy()
            fg = fg.copy() if fg is not None else None
            r = self.anim(bg, fg, tr)
            if r is not None:
                bg, fg = r
        box = view_box(cx, cy, z)
        frame = film(bg, box)
        if fg is not None:
            zf = z * (1 + 0.12 * (z - 1)) if self.par else z
            x0, y0, x1, y1 = view_box(cx, cy, zf, self.par)
            bob = 0 if self.settle and tr > self.end - self.start - 0.6 else 4 * math.sin(tr * 2.6)
            ff = film(fg, (x0, y0 + bob, x1, y1 + bob))
            frame.paste(ff, (0, 0), ff)
        return frame


def words_from(words_json, script_txt):
    """Whisper timings, script spelling (align by order with difflib)."""
    import difflib, re
    W = json.load(open(words_json))['words']
    S = open(script_txt).read().split()
    norm = lambda s: re.sub(r'[^a-z0-9]', '', s.lower())
    a, b = [norm(w['w']) for w in W], [norm(s) for s in S]
    out = []
    sm = difflib.SequenceMatcher(None, a, b, autojunk=False)
    for op, i0, i1, j0, j1 in sm.get_opcodes():
        if op == 'equal':
            for k in range(i1 - i0):
                out.append(dict(w=S[j0 + k], s=W[i0 + k]['s'], e=W[i0 + k]['e']))
        elif j1 > j0:
            ts = W[i0]['s'] if i0 < len(W) else W[-1]['e']
            te = W[i1 - 1]['e'] if i1 > i0 else (W[i0]['s'] if i0 < len(W) else ts + 0.3)
            n = j1 - j0
            for k in range(n):
                out.append(dict(w=S[j0 + k], s=ts + (te - ts) * k / n, e=ts + (te - ts) * (k + 1) / n))
    return out


def word_at(words, t):
    cur = None
    for w in words:
        if w['s'] - 0.03 <= t:
            cur = w
        else:
            break
    return cur['w'].strip('",') if cur else ''


_SHOTS = None
_WORDS = None


def _init(mod_path):
    global _SHOTS, _WORDS
    import importlib.util
    spec = importlib.util.spec_from_file_location('scenes', mod_path)
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    _SHOTS, _WORDS = m.SHOTS, m.WORDS


DISS = 6 / FPS


def _frame(i):
    t = i / FPS
    act = [s for s in _SHOTS if s.start - DISS / 2 <= t < s.end + DISS / 2]
    if not act:
        act = [_SHOTS[-1]]
    if len(act) == 1:
        fr = act[0].render(t)
    else:
        a, b = act[0], act[1]
        u = (t - (b.start - DISS / 2)) / DISS
        fr = Image.blend(a.render(t), b.render(t), min(1, max(0, u)))
    caption(fr, word_at(_WORDS, t))
    return fr.tobytes()


def render_video(scene_py, out_mp4, dur, audio_wav, workers=4, frames=None):
    from multiprocessing import Pool
    n = int(round(dur * FPS))
    idx = frames if frames is not None else range(n)
    enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{OW}x{OH}',
                            '-r', str(FPS), '-i', '-', '-i', audio_wav, '-map', '0:v', '-map', '1:a',
                            '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p',
                            '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', out_mp4],
                           stdin=subprocess.PIPE)
    with Pool(workers, initializer=_init, initargs=(scene_py,)) as p:
        for k, b in enumerate(p.imap(_frame, idx, chunksize=24)):
            enc.stdin.write(b)
            if k % 150 == 0:
                print(f'frame {k}/{n}', flush=True)
    enc.stdin.close()
    enc.wait()


def stills(scene_py, times, out):
    _init(scene_py)
    ims = []
    for t in times:
        im = Image.frombytes('RGB', (OW, OH), _frame(int(t * FPS)))
        ims.append(im.resize((270, 480)))
    S = Image.new('RGB', (270 * len(ims), 480))
    for k, im in enumerate(ims):
        S.paste(im, (k * 270, 0))
    S.save(out)
