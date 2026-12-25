# Lock a slowly drifting AI clip to its first frame (similarity transform per frame), crop the borders,
# write lossless-ish 1920x1080 frames. Usage: stabilize.py in.mp4 out.mp4 [crop_frac]
import sys, cv2, numpy as np, subprocess
src, out = sys.argv[1], sys.argv[2]
crop = float(sys.argv[3]) if len(sys.argv) > 3 else 0.04
cap = cv2.VideoCapture(src); frames = []
while True:
    ok, f = cap.read()
    if not ok: break
    frames.append(f)
h, w = frames[0].shape[:2]
orb = cv2.ORB_create(4000)
g0 = cv2.cvtColor(frames[0], cv2.COLOR_BGR2GRAY)
k0, d0 = orb.detectAndCompute(g0, None)
bf = cv2.BFMatcher(cv2.NORM_HAMMING, crossCheck=True)
W, H = 1920, 1080
enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{W}x{H}",
                        "-r", "24", "-i", "-", "-c:v", "libx264", "-crf", "12", "-preset", "slow", "-pix_fmt", "yuv420p", out],
                       stdin=subprocess.PIPE)
for i, f in enumerate(frames):
    if i == 0:
        M = np.array([[1, 0, 0], [0, 1, 0]], np.float32)
    else:
        g = cv2.cvtColor(f, cv2.COLOR_BGR2GRAY)
        k, d = orb.detectAndCompute(g, None)
        m = sorted(bf.match(d, d0), key=lambda x: x.distance)[:1500]
        p = np.float32([k[x.queryIdx].pt for x in m]); q = np.float32([k0[x.trainIdx].pt for x in m])
        M, inl = cv2.estimateAffinePartial2D(p, q, method=cv2.RANSAC, ransacReprojThreshold=2.0, maxIters=5000)
        if i % 24 == 0:
            s = np.hypot(M[0, 0], M[1, 0])
            print(i, "scale=%.4f tx=%.1f ty=%.1f inliers=%d" % (s, M[0, 2], M[1, 2], inl.sum()), flush=True)
    a = cv2.warpAffine(f, M, (w, h), flags=cv2.INTER_LANCZOS4, borderMode=cv2.BORDER_REFLECT)
    cx, cy = int(w * crop / 2), int(h * crop / 2)
    a = a[cy:h - cy, cx:w - cx]
    a = cv2.resize(a, (W, H), interpolation=cv2.INTER_LANCZOS4)
    enc.stdin.write(a.tobytes())
enc.stdin.close(); enc.wait(); print("done")
