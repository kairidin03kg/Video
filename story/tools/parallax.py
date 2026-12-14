# Render one shot with a 3D parallax camera move (fake drone/dolly) from an image + its depth map.
# usage: python parallax.py img.jpg depth.png seconds move out.mp4 [subs.ass]
import subprocess, sys
import cv2
import numpy as np

img_p, dep_p, secs, move, out = sys.argv[1:6]
ass = sys.argv[6] if len(sys.argv) > 6 else None
W, H, FPS = 1280, 720, 25
secs = float(secs)
N = int(round(secs * FPS))

OS = 1.22  # overscan so edges never show
img = cv2.imread(img_p)
img = cv2.resize(img, (int(W * OS), int(H * OS)), interpolation=cv2.INTER_LANCZOS4)
dep = cv2.imread(dep_p, cv2.IMREAD_GRAYSCALE).astype(np.float32) / 255.0
dep = cv2.resize(dep, (img.shape[1], img.shape[0]))
dep = cv2.GaussianBlur(dep, (0, 0), 6)  # soften depth edges -> fewer tearing artifacts
IH, IW = img.shape[:2]
ys, xs = np.mgrid[0:H, 0:W].astype(np.float32)
cx, cy = W / 2, H / 2

# camera paths: (truck x, pedestal y, dolly zoom) as functions of eased t in [0,1]
A = 0.075 * W  # parallax strength in px for nearest objects
MOVES = {
    "push":   lambda t: (0.0, 0.0, 1.0 + 0.16 * t, 0.9),
    "pull":   lambda t: (0.0, 0.0, 1.16 - 0.16 * t, 0.9),
    "left":   lambda t: (A * (t - 0.5) * 2, 0.0, 1.06, 1.0),
    "right":  lambda t: (-A * (t - 0.5) * 2, 0.0, 1.06, 1.0),
    "rise":   lambda t: (0.0, A * 0.6 * (t - 0.5) * 2, 1.06, 1.0),
    "orbit":  lambda t: (A * np.sin((t - 0.5) * np.pi), 0.0, 1.04 + 0.08 * t, 1.0),
}
path = MOVES[move]

vf = ["format=yuv420p"]
if ass:
    vf.insert(0, f"subtitles={ass}")
ff = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{W}x{H}",
                       "-r", str(FPS), "-i", "-", "-vf", ",".join(vf), "-c:v", "libx264", "-preset", "veryfast",
                       "-crf", "26", "-threads", "1", out], stdin=subprocess.PIPE)
for i in range(N):
    t = i / max(N - 1, 1)
    e = t * t * (3 - 2 * t)  # ease in-out
    tx, ty, z, par = path(e)
    # map output pixel -> source pixel; near pixels (depth~1) move more than far ones
    sx = (xs - cx) / z + IW / 2
    sy = (ys - cy) / z + IH / 2
    d = cv2.remap(dep, sx, sy, cv2.INTER_LINEAR)
    zoom_par = (z - 1.0) * par * (d - 0.5) * 0.9  # dolly: near things grow faster
    sx = sx - tx * d - (sx - IW / 2) * zoom_par
    sy = sy - ty * d - (sy - IH / 2) * zoom_par
    frame = cv2.remap(img, sx.astype(np.float32), sy.astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
    ff.stdin.write(frame.tobytes())
ff.stdin.close()
sys.exit(ff.wait())
