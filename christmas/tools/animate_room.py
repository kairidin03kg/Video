# Animate a still cozy-room picture into a seamless loop: heavy snow falls only behind the window panes,
# a real fire clip burns in the fireplace (screen blend), the room glow and candles flicker. Camera is static.
# Usage: animate_room.py room.png fire.mp4 out_loop.mp4   (writes one perfect loop of T seconds)
import sys, subprocess, numpy as np, cv2

ROOM, FIRE, OUT = sys.argv[1:4]
W, H, FPS, T, XF = 1920, 1080, 25, 20, 50          # loop T seconds, fire crossfade XF frames
NF = FPS * T
rng = np.random.default_rng(3)
src = cv2.imread(ROOM)
sh, sw = src.shape[:2]; k = W / sw
S = lambda v: int(round(v * k))

# ---------------- source-space cleanup ----------------
b, g, r = [src[..., i].astype(int) for i in range(3)]
L = 0.299 * r + 0.587 * g + 0.114 * b
# window panes mask (blue night sky / snow), excluding mullions, plants, tree, vase
box = np.zeros(L.shape, bool); box[0:580, 752:1585] = True
win = box & ((b > r + 6) | ((L > 110) & (np.abs(b - r) < 40) & (b >= r - 5)))
win = cv2.morphologyEx(win.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
win = cv2.morphologyEx(win, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
inv = (1 - win).astype(np.uint8); n, lab, st, _ = cv2.connectedComponentsWithStats(inv, 8)
for i in range(1, n):                               # fill small holes (lit house windows)
    x, y, w_, h_, a = st[i]
    if a < 900 and box[y, x]: win[lab == i] = 1
# remove the painted (frozen) small snowflakes behind the glass
img = src.copy()
ker = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7))
opened = cv2.morphologyEx(src, cv2.MORPH_OPEN, ker)
th = (L - (0.299 * opened[..., 2] + 0.587 * opened[..., 1] + 0.114 * opened[..., 0])) > 14
sel = th & (win > 0)
img[sel] = opened[sel]
# remove painted flames in the fireplace (keep logs/embers), then real fire is added on top
fp = np.zeros(L.shape, bool); fp[470:652, 142:338] = True
flame = fp & (L > 105) & (r > b + 60)
flame = cv2.dilate(flame.astype(np.uint8), np.ones((7, 7), np.uint8))
img = cv2.inpaint(img, flame, 9, cv2.INPAINT_TELEA)
fl = flame.astype(bool); img[fl] = (img[fl] * 0.8).astype(np.uint8)
# candle flames for flicker
cand = (L > 225) & ~box & ~fp
n, lab, st, cen = cv2.connectedComponentsWithStats(cand.astype(np.uint8), 8)
candles = [(cen[i][0] * k, cen[i][1] * k, np.sqrt(st[i][4]) * k) for i in range(1, n) if 6 <= st[i][4] <= 500]

base = cv2.resize(img, (W, H), interpolation=cv2.INTER_LANCZOS4).astype(np.float32)
wmask = cv2.resize(win.astype(np.float32), (W, H), interpolation=cv2.INTER_LINEAR)
wmask = cv2.GaussianBlur(wmask, (0, 0), 1.0)[..., None]
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)

# periodic smooth noise (loops exactly every T seconds)
def pnoise(nh=4, lo=8, hi=40):
    cyc = rng.integers(lo, hi, nh); ph = rng.uniform(0, 2 * np.pi, nh); am = rng.uniform(0.5, 1, nh)
    t = np.arange(NF) / NF
    v = sum(a * np.sin(2 * np.pi * c * t + p) for a, c, p in zip(am, cyc, ph)); return v / am.sum()

cand_fields = []
for (cx, cy, sz) in candles:
    rad = max(6.0, sz * 1.6)
    x0, x1 = int(max(cx - 4 * rad, 0)), int(min(cx + 4 * rad, W)); y0, y1 = int(max(cy - 5 * rad, 0)), int(min(cy + 3 * rad, H))
    gfield = np.exp(-(((xx[y0:y1, x0:x1] - cx) / (rad * 1.3)) ** 2 + ((yy[y0:y1, x0:x1] - cy) / (rad * 1.8)) ** 2))[..., None]
    cand_fields.append((x0, x1, y0, y1, gfield, pnoise(3, 15, 45)))

# ---------------- fire clip loop ----------------
FX0, FX1, FY0, FY1 = S(138), S(342), S(468), S(690)            # fireplace opening (output px)
fw = S(172); CW = 1000; fh = int(round(1080 * fw / CW))
fx = S(236) - fw // 2; fy = S(614) - int(round(645 / 1080 * fh))  # clip log top -> painted log top
dec = subprocess.run(["ffmpeg", "-v", "error", "-i", FIRE, "-frames:v", str(NF + XF), "-vf",
    f"crop={CW}:1080:(iw-{CW})/2:0,scale={fw}:{fh}:flags=lanczos", "-f", "rawvideo", "-pix_fmt", "bgr24", "-"],
    capture_output=True).stdout
clip = np.frombuffer(dec, np.uint8).reshape(-1, fh, fw, 3)
assert len(clip) >= NF + XF, len(clip)
pm = np.zeros((H, W), np.float32); pm[FY0 + 3:FY1 - 2, FX0 + 3:FX1 - 3] = 1
pm[S(640):FY1] *= np.linspace(1, 0.35, FY1 - S(640))[:, None]
pm[FY0:FY0 + S(40)] *= np.linspace(0, 1, S(40))[:, None]
pm = cv2.GaussianBlur(pm, (0, 0), 3)
oy0, oy1, ox0, ox1 = max(fy, 0), min(fy + fh, H), max(fx, 0), min(fx + fw, W)
pmc = pm[oy0:oy1, ox0:ox1][..., None]
glow = np.exp(-(((xx - S(240)) / S(420)) ** 2 + ((yy - S(620)) / S(330)) ** 2))[..., None]
warm = np.array([0.25, 0.55, 1.0], np.float32)  # BGR

def fire_frame(i):
    f = clip[i].astype(np.float32)
    if i < XF:
        w = i / XF; f = clip[NF + i].astype(np.float32) * (1 - w) + f * w
    f = np.clip((f - 16) * 1.15, 0, 255)
    return f[oy0 - fy:oy1 - fy, ox0 - fx:ox1 - fx]

# ---------------- snow particles (periodic) ----------------
X0, X1, Y0, Y1 = S(745), S(1592), -30, S(585) + 30
Ws, Hs = X1 - X0, Y1 - Y0
layers = []   # (count, radius range, vertical cycles range, alpha, blur)
for cnt, rr, cyc, al, bl in [(2600, (0.5, 1.0), (2, 3), 0.45, 0), (1500, (0.9, 1.7), (3, 5), 0.65, 0),
                              (500, (1.6, 2.6), (5, 8), 0.8, 0.8), (90, (3.0, 5.0), (9, 13), 0.75, 2.2)]:
    P = dict(x=rng.uniform(0, Ws, cnt), y=rng.uniform(0, Hs, cnt), r=rng.uniform(*rr, cnt),
             c=rng.integers(cyc[0], cyc[1] + 1, cnt), d=rng.choice([0, 0, 1], cnt),
             sa=rng.uniform(3, 14, cnt) * (rr[1] / 2), sc=rng.integers(3, 9, cnt), sp=rng.uniform(0, 2 * np.pi, cnt),
             a=rng.uniform(0.6, 1.0, cnt) * al, bl=bl)
    layers.append(P)

def snow_alpha(i):
    t = i / NF
    acc = np.zeros((H, W), np.float32)
    for P in layers:
        lay = np.zeros((H, W), np.float32)
        y = Y0 + (P["y"] + P["c"] * Hs * t) % Hs
        x = X0 + (P["x"] + P["d"] * Ws * t + P["sa"] * np.sin(2 * np.pi * P["sc"] * t + P["sp"])) % Ws
        sh_ = 4
        for xi, yi, ri, ai in zip((x * 16).astype(int), (y * 16).astype(int), (P["r"] * 16).astype(int), P["a"]):
            cv2.circle(lay, (int(xi), int(yi)), int(ri), float(ai), -1, cv2.LINE_AA, sh_)
        if P["bl"]: lay = cv2.GaussianBlur(lay, (0, 0), P["bl"])
        acc = 1 - (1 - acc) * (1 - np.clip(lay, 0, 1))
    return acc

snowcol = np.array([248, 240, 232], np.float32)  # BGR, cool white
enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{W}x{H}",
    "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "slow", "-crf", "10", "-pix_fmt", "yuv420p", OUT],
    stdin=subprocess.PIPE)
lvl_mean = np.mean([fire_frame(i).mean() for i in range(0, NF, 5)])
lv = None
levels = [fire_frame(i).mean() for i in range(NF)]
sm = np.convolve(np.r_[levels[-3:], levels, levels[:3]], np.ones(7) / 7, "valid")   # circular smoothing
for i in range(NF):
    fr = base.copy()
    lvl = (sm[i] - lvl_mean) / (lvl_mean + 1e-6)
    fr = fr * (1 + glow * lvl * 0.18) + warm * 255 * glow * max(lvl, 0) * 0.04
    for (x0, x1, y0, y1, gfield, nz) in cand_fields:
        fr[y0:y1, x0:x1] *= 1 + gfield * nz[i] * 0.10
    f = fire_frame(i)
    reg = fr[oy0:oy1, ox0:ox1]
    fr[oy0:oy1, ox0:ox1] = reg + (255 - reg) * (f / 255) * pmc
    a = snow_alpha(i)[..., None] * wmask
    fr = fr * (1 - a) + snowcol * a
    enc.stdin.write(np.clip(fr, 0, 255).astype(np.uint8).tobytes())
    if i % 100 == 0: print("frame", i, flush=True)
enc.stdin.close(); enc.wait()
print("candles", len(candles), "loop", OUT)
