"""Measures a finished clip against the numbers of the style.
   python checks/measure.py out/preview.mp4
   python checks/measure.py --shadow out/stills/shot_01.jpg 520,455 700,455     one point in the shadow, one beside it on the same ground
   Needs: pip install numpy opencv-python"""
import sys
import cv2
import numpy as np

if len(sys.argv) < 2: sys.exit(__doc__)
if sys.argv[1] == "--shadow":
    if len(sys.argv) != 5: sys.exit(__doc__)
    im = cv2.imread(sys.argv[2])
    if im is None: sys.exit("Cannot open " + sys.argv[2])
    k = max(4, im.shape[1] // 120); Y = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY)
    def spot(p):
        x, y = [int(v) for v in p.split(",")]; q = Y[max(0, y - k // 2):y + k // 2 + 1, max(0, x - k):x + k + 1]
        if not q.size: sys.exit("The point " + p + " is outside the picture")
        return float(np.median(q))
    a, b = spot(sys.argv[3]), spot(sys.argv[4]); r = 100 * a / max(b, 1)
    sys.exit(print(f"{'ok  ' if 45 <= r <= 70 else 'LOOK'}  the shadow has {r:.0f} % of the brightness of the ground beside it   style 45 to 70"))
cap = cv2.VideoCapture(sys.argv[1]); fps = cap.get(cv2.CAP_PROP_FPS) or 30
prev = None; diff = [0.0]; colour = []; n = 0
while True:
    ok, f = cap.read()
    if not ok: break
    small = cv2.resize(f, (320, 180), interpolation=cv2.INTER_AREA).astype(np.float32)
    if prev is not None: diff.append(float(np.abs(small - prev).mean()))
    prev = small
    if n % 10 == 0:
        im = cv2.resize(f, (1280, 720), interpolation=cv2.INTER_AREA); lab = cv2.cvtColor(im.astype(np.float32) / 255, cv2.COLOR_BGR2LAB)
        edges = cv2.Canny(cv2.cvtColor(im, cv2.COLOR_BGR2GRAY), 80, 160) > 0
        colour.append([lab[..., 0].mean(), np.hypot(lab[..., 1], lab[..., 2]).mean(), cv2.cvtColor(im, cv2.COLOR_BGR2HSV)[..., 1].mean() / 255, 100 * edges.mean()])
    n += 1
if n < 2: sys.exit("No frames could be read from " + sys.argv[1])
# a hard cut is one big jump between two calm frames (a growth or a fast move is several big frames in a row)
cuts = [i for i in range(1, n) if diff[i] > 12 and diff[i] > 2.2 * max(diff[i - 1], diff[i + 1] if i + 1 < n else 0)]
shots = np.diff([0] + cuts + [n]) / fps; L, C, S, E = np.mean(colour, 0)
bad = 0
def row(name, value, lo, hi, unit=""):
    global bad
    good = lo <= value <= hi; bad += not good
    print(f"{'ok  ' if good else 'LOOK'}  {name:<34}{value:7.2f}{unit}   style {lo} to {hi}")
print(f"{sys.argv[1]}: {n / fps:.1f} s, {len(shots)} shots, cuts at frames {cuts}")
row("middle shot length", float(np.median(shots)), 1.4, 1.8, " s")
row("longest shot", float(shots.max()), 0, 3.0, " s")
row("lightness (L*)", L, 55, 62); row("colour strength (Lab chroma)", C, 30, 42); row("saturation (HSV, 0 to 1)", S, 0.55, 0.63); row("busy edges in the picture", E, 0, 10, " %")
still = [i for i in range(1, n) if diff[i] < 0.02]
row("frames that do not move at all", 100 * len(still) / n, 0, 2, " %")
print("All inside the style. Now LOOK at the video: numbers do not see a bad hand." if not bad else f"{bad} number(s) outside. Fix the cause, not the number.")
