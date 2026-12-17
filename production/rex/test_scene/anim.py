#!/usr/bin/env python3
"""Animate one Gemini still (Rex on Everest) into a short Miko-like shot.

Layers: inpainted background plate, cut-out Rex (rembg isnet-anime),
camera push-in + wind shake, Rex breathing/sway/cloth flutter/blink,
breath puffs, sun glow, fog, 3 snow layers, gust, grade, title tag.

usage: python3 anim.py still.png rex_alpha.png out_dir [--frames 0,60,120]
"""
import sys, os, math, subprocess
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont

SRC, ALPHA, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
STILLS = None
if '--frames' in sys.argv:
    STILLS = [int(x) for x in sys.argv[sys.argv.index('--frames') + 1].split(',')]
os.makedirs(OUT, exist_ok=True)

W, H, FPS, DUR = 1920, 1080, 30, 6.0
N = int(DUR * FPS)

# ---------------------------------------------------------------- prep
img = cv2.imread(SRC)[:, :, ::-1].astype(np.float32) / 255  # RGB
h0, w0 = img.shape[:2]
A = np.asarray(Image.open(ALPHA).convert('RGBA'))[:, :, 3].astype(np.float32) / 255
box = np.zeros_like(A); box[240:835, 490:990] = 1          # Rex only
A = np.clip((A * box - 0.08) / 0.84, 0, 1)
A = cv2.GaussianBlur(A, (3, 3), 0)

L = img @ np.array([0.2126, 0.7152, 0.0722], np.float32)
puff = np.zeros_like(A, np.uint8)
puff[350:470, 755:985] = (L[350:470, 755:985] > 0.30)
puff = cv2.dilate(puff, np.ones((9, 9), np.uint8))
hole = ((cv2.dilate((A > 0.02).astype(np.uint8), np.ones((13, 13), np.uint8)) + puff) > 0).astype(np.uint8)
plate = cv2.inpaint((img * 255).astype(np.uint8), hole * 255, 9, cv2.INPAINT_TELEA).astype(np.float32) / 255
pm = cv2.GaussianBlur(puff.astype(np.float32), (0, 0), 5)[..., None]
sky = np.roll(np.roll(img, 110, axis=0), -200, axis=1)      # pixel (y,x) <- (y-110, x+200)
plate = plate * (1 - pm) + sky * pm
hole = ((cv2.dilate((A > 0.02).astype(np.uint8), np.ones((13, 13), np.uint8))) > 0).astype(np.uint8)
# soften the inpaint smear a bit so it reads as distant sky/rock
sm = cv2.GaussianBlur(plate, (0, 0), 6)
hm = cv2.GaussianBlur(hole.astype(np.float32), (0, 0), 4)[..., None]
plate = plate * (1 - hm) + sm * hm

# Rex layer crop (for local warps)
RX0, RY0, RX1, RY1 = 470, 230, 1010, 850
rexC = img[RY0:RY1, RX0:RX1].copy()
aC = A[RY0:RY1, RX0:RX1].copy()
SKIN = img[318, 735].copy()
BROWN = np.array([0.16, 0.08, 0.05], np.float32)
EYES = [((712, 355), (23, 22)), ((770, 372), (17, 22))]
FEET = np.array([690.0, 800.0])
MOUTH = np.array([733.0, 400.0])

# fog texture (tileable horizontally)
rng = np.random.default_rng(7)
fog = np.zeros((h0, w0 * 2), np.float32)
for sc, amp in ((180, 1.0), (70, 0.5), (30, 0.25)):
    n = rng.random((h0 // sc + 3, (2 * w0) // sc + 3)).astype(np.float32)
    n[:, -3:] = n[:, :3]
    fog += amp * cv2.resize(n, (2 * w0 + 3 * sc, h0 + 3 * sc), interpolation=cv2.INTER_CUBIC)[:h0, :2 * w0]
fog = (fog - fog.min()) / (fog.max() - fog.min())
fog = np.clip((fog - 0.45) * 2.2, 0, 1)
yy = np.arange(h0, dtype=np.float32)[:, None]
fog *= np.exp(-((yy - 700) / 120) ** 2)

# snow particles (screen space)
def mk(n, vmin, vmax, lmin, lmax, th, al, seed):
    r = np.random.default_rng(seed)
    return dict(x=r.random(n) * (W + 400) - 200, y=r.random(n) * (H + 400) - 200,
                v=r.uniform(vmin, vmax, n), ln=r.uniform(lmin, lmax, n),
                ang=np.deg2rad(-33 + r.normal(0, 4, n)), b=r.uniform(0.55, 1.0, n), th=th, al=al)
SNOW = [mk(650, 260, 420, 4, 9, 1, 0.55, 1), mk(240, 600, 900, 16, 30, 2, 0.6, 2),
        mk(26, 1300, 1900, 60, 120, 7, 0.32, 3)]

FONT = ImageFont.truetype('/usr/share/fonts/opentype/inter/Inter-Bold.otf', 34)

# ---------------------------------------------------------------- helpers
def ease(x):
    x = min(max(x, 0.0), 1.0)
    return 0.5 - 0.5 * math.cos(math.pi * x)

def gust(t):  # 0..1 envelope, peak ~3.6s
    return math.exp(-((t - 3.6) / 0.45) ** 2)

def noise(t, s):
    return (math.sin(t * 2.1 + s) * 0.5 + math.sin(t * 5.3 + 2 * s) * 0.3 + math.sin(t * 11.7 + 3 * s) * 0.2)

def aff(a, b):  # compose 2x3 affines: a∘b
    A3 = np.vstack([a, [0, 0, 1]]); B3 = np.vstack([b, [0, 0, 1]])
    return (A3 @ B3)[:2]

def cam(t):
    e = ease(t / DUR)
    z = 1.03 + 0.11 * e
    S = (W / w0) * z
    cx = 836 + (752 - 836) * e
    cy = 470.5 + (498 - 470.5) * e
    g = gust(t)
    sh = 2.0 + 7.0 * g
    dx, dy = sh * noise(t, 0.3), sh * noise(t, 1.7)
    rot = math.radians(0.12 * noise(t, 4.1) + 0.35 * g * noise(t * 2, 5.0))
    c, s = math.cos(rot) * S, math.sin(rot) * S
    return np.array([[c, -s, W / 2 + dx - (c * cx - s * cy)],
                     [s, c, H / 2 + dy - (s * cx + c * cy)]], np.float32)

def rex_local(t):
    e = ease(t / DUR)
    k = 1 + 0.025 * e
    br = 0.5 - 0.5 * math.cos(2 * math.pi * (t - 0.1) / 2.0)   # breath in/out, 2s
    sy, sx = 1 + 0.010 * br, 1 - 0.004 * br
    shx = -0.010 * math.sin(t * 1.7) - 0.035 * gust(t)            # sway with wind (to the right)
    M = np.array([[k * sx, k * shx, 0], [0, k * sy, 0]], np.float32)
    T1 = np.array([[1, 0, FEET[0]], [0, 1, FEET[1]]], np.float32)
    T0 = np.array([[1, 0, -FEET[0]], [0, 1, -FEET[1]]], np.float32)
    return aff(T1, aff(M, T0))

def warp(x, M, border=cv2.BORDER_REFLECT):
    return cv2.warpAffine(x, M, (W, H), flags=cv2.INTER_LANCZOS4, borderMode=border)

ys, xs = np.mgrid[RY0:RY1, RX0:RX1].astype(np.float32)
flut = np.clip((ys - 540) / 90, 0, 1) * np.clip((715 - ys) / 25, 0, 1)

def rex_frame(t):
    g = gust(t)
    amp = (1.6 + 3.5 * g) * flut
    dx = amp * np.sin(2 * math.pi * 3.1 * t - ys / 18 + xs / 40)
    dy = 0.35 * amp * np.sin(2 * math.pi * 2.3 * t - xs / 25)
    mx, my = xs - dx - RX0, ys - dy - RY0
    r = cv2.remap(rexC, mx, my, cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT)
    a = cv2.remap(aC, mx, my, cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT)
    # blink at 2.35s and squint during gust
    bt = t - 2.35
    c = 0.0
    if 0 <= bt < 0.2:
        c = 1 - abs(bt - 0.1) / 0.1
    c = max(c, 0.28 * g)
    if c > 0.02:
        for (ex, ey), (rx, ry) in EYES:
            m = np.zeros(r.shape[:2], np.uint8)
            cv2.ellipse(m, (ex - RX0, ey - RY0), (rx + 2, ry + 2), 0, 0, 360, 1, -1)
            top = ey - ry - 2 - RY0
            edge = int(top + c * (2 * ry + 4))
            m[edge:] = 0
            r[m > 0] = SKIN
            if c > 0.15:
                xx0, xx1 = ex - rx - RX0, ex + rx - RX0
                cv2.line(r, (xx0, edge), (xx1, edge), BROWN.tolist(), 3, cv2.LINE_AA)
    return r, a

def puffs(t):
    """breath puffs in source coords, returns (rgb, alpha) ROI at MOUTH."""
    X0, Y0, X1, Y1 = 700, 270, 1160, 500
    acc = np.zeros((Y1 - Y0, X1 - X0), np.float32)
    for k0 in (-1.4, 0.6, 2.6, 4.6):
        u = t - k0
        if not (0 <= u < 1.9):
            continue
        r = np.random.default_rng(int(k0 * 10) + 50)
        for j in range(7):
            d = u - j * 0.05
            if d <= 0:
                continue
            sp = 140 * (1 + 0.8 * gust(t)) * (0.7 + 0.6 * r.random())
            px = MOUTH[0] + 10 + sp * d + 12 * math.sin(3 * d + j)
            py = MOUTH[1] - 18 * d - 22 * d * d * r.random() + r.normal(0, 4)
            rad = 6 + 34 * (1 - math.exp(-1.6 * d)) * (0.7 + 0.5 * r.random())
            al = 0.55 * math.exp(-1.5 * d) * min(1, d / 0.08)
            cv2.circle(acc, (int(px - X0), int(py - Y0)), int(rad), al, -1, cv2.LINE_AA)
    acc = cv2.GaussianBlur(acc, (0, 0), 7)
    full = np.zeros((h0, w0), np.float32)
    full[Y0:Y1, X0:X1] = np.clip(acc, 0, 0.75)
    return full

def draw_snow(t, over):
    g = gust(t)
    sp = 1 + 0.9 * g
    for li, P in enumerate(SNOW):
        L2 = np.zeros((H, W), np.float32)
        G = 0.45 * math.sqrt(math.pi) / 2 * (math.erf((t - 3.6) / 0.45) - math.erf(-3.6 / 0.45))
        dist = P['v'] * (t + 0.9 * G)
        x = (P['x'] + np.cos(P['ang']) * dist) % (W + 400) - 200
        y = (P['y'] + np.sin(P['ang']) * dist) % (H + 400) - 200
        ln = P['ln'] * sp
        for i in range(len(x)):
            x2 = x[i] - math.cos(P['ang'][i]) * ln[i]
            y2 = y[i] - math.sin(P['ang'][i]) * ln[i]
            cv2.line(L2, (int(x2), int(y2)), (int(x[i]), int(y[i])), float(P['b'][i]), P['th'], cv2.LINE_AA)
        if li == 2:
            L2 = cv2.GaussianBlur(L2, (0, 0), 4)
        elif li == 1:
            L2 = cv2.GaussianBlur(L2, (0, 0), 0.9) * 1.3
        a = np.clip(L2 * P['al'], 0, 1)[..., None]
        over[:] = over * (1 - a) + np.array([0.86, 0.9, 1.0], np.float32) * a

def text_tag(t, frame):
    s = 'DAY 1   |   8,849 M'
    if t < 0.9:
        return
    n = min(len(s), int((t - 0.9) * 22))
    if n <= 0:
        return
    al = min(1, (t - 0.9) / 0.3) * (1 - max(0, (t - 5.4) / 0.5))
    im = Image.new('L', (700, 60), 0)
    ImageDraw.Draw(im).text((0, 8), s[:n], font=FONT, fill=255)
    m = np.asarray(im, np.float32)[..., None] / 255 * al
    sh = cv2.GaussianBlur(m, (0, 0), 3)[..., None] * 0.7
    x0, y0 = 70, H - 120
    roi = frame[y0:y0 + 60, x0:x0 + 700]
    roi[:] = roi * (1 - sh) + 0 * sh
    roi[:] = roi * (1 - m) + np.array([0.97, 0.95, 0.9], np.float32) * m

yy2, xx2 = np.mgrid[0:H, 0:W].astype(np.float32)
VIG = 1 - 0.38 * np.clip(((xx2 - W / 2) / (W * 0.62)) ** 2 + ((yy2 - H / 2) / (H * 0.68)) ** 2, 0, 1) ** 1.3

def render(fi):
    t = fi / FPS
    C = cam(t)
    f = warp(plate, C)
    # fog drifting right, behind Rex
    off = int((t * 45) % w0)
    fg = np.ascontiguousarray(fog[:, w0 - off:2 * w0 - off])
    fa = warp(fg, C)[..., None] * (0.22 + 0.15 * gust(t))
    f = f * (1 - fa) + np.array([0.62, 0.64, 0.8], np.float32) * fa
    # Rex
    r, a = rex_frame(t)
    R = aff(C, rex_local(t))
    T = np.array([[1, 0, RX0], [0, 1, RY0]], np.float32)
    M = aff(R, T)
    rw = cv2.warpAffine(r, M, (W, H), flags=cv2.INTER_LANCZOS4, borderMode=cv2.BORDER_CONSTANT)
    aw = np.clip(cv2.warpAffine(a, M, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT), 0, 1)
    # warm rim on sun side (left edges), cool shade on the right edge
    shift = cv2.warpAffine(aw, np.float32([[1, 0, 7], [0, 1, 0]]), (W, H))
    rim = cv2.GaussianBlur(np.clip(aw - shift, 0, 1), (0, 0), 2)
    pulse = 0.85 + 0.15 * math.sin(2 * math.pi * 0.45 * t) + 0.05 * noise(t * 3, 9)
    shiftL = cv2.warpAffine(aw, np.float32([[1, 0, -22], [0, 1, 0]]), (W, H))
    shade = cv2.GaussianBlur(np.clip(aw - shiftL, 0, 1), (0, 0), 6) * aw
    rw = rw * (1 - 0.35 * shade[..., None] * np.array([1, 0.95, 0.75], np.float32))
    aw3 = aw[..., None]
    f = f * (1 - aw3) + rw * aw3
    f = f + rim[..., None] * np.array([1.0, 0.62, 0.25], np.float32) * 0.55 * pulse
    # breath
    pa = warp(puffs(t), C, cv2.BORDER_CONSTANT)[..., None]
    f = f * (1 - pa) + np.array([0.84, 0.8, 0.86], np.float32) * pa
    # sun glow (screen blend)
    sx, sy = C @ np.array([0.0, 452.0, 1.0], np.float32)
    d2 = ((xx2 - sx) ** 2 + (yy2 - sy) ** 2) / (620.0 ** 2)
    glow = (np.exp(-d2) * (0.16 + 0.05 * math.sin(2 * math.pi * 0.45 * t)))[..., None] * np.array([1.0, 0.66, 0.3], np.float32)
    f = 1 - (1 - f) * (1 - glow)
    draw_snow(t, f)
    # gust whiteout
    wg = 0.10 * gust(t)
    f = f * (1 - wg) + np.array([0.8, 0.84, 0.95], np.float32) * wg
    # grade: Miko-ish — less saturation, deeper shadows, vignette
    lum = (f @ np.array([0.2126, 0.7152, 0.0722], np.float32))[..., None]
    f = lum + (f - lum) * 0.86
    f = np.clip(f, 0, 1) ** 1.07
    f = f * VIG[..., None]
    text_tag(t, f)
    if fi < 9:  # open from black
        f *= fi / 9
    return (np.clip(f, 0, 1) * 255 + 0.5).astype(np.uint8)

if STILLS is not None:
    for fi in STILLS:
        cv2.imwrite(os.path.join(OUT, 'still_%03d.jpg' % fi), render(fi)[:, :, ::-1], [cv2.IMWRITE_JPEG_QUALITY, 90])
    sys.exit()

out = os.path.join(OUT, 'rex_everest_test.mp4')
p = subprocess.Popen(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24',
                      '-s', '%dx%d' % (W, H), '-r', str(FPS), '-i', '-', '-c:v', 'libx264',
                      '-preset', 'slow', '-crf', '18', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out],
                     stdin=subprocess.PIPE)
for fi in range(N):
    p.stdin.write(render(fi).tobytes())
p.stdin.close(); p.wait()
print(out)
