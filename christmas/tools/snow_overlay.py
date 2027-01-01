# Add gentle "magic" snowfall over the whole frame (inside the room) to a seamless loop video.
# Snow is periodic with the loop, so the result still loops perfectly.
# Usage: snow_overlay.py base_loop.mp4 out.mp4 repeats   (out = base repeated `repeats` times, with snow)
import sys, subprocess, numpy as np, cv2

SRC, OUT, REP = sys.argv[1], sys.argv[2], int(sys.argv[3])
W, H = 1920, 1080
rng = np.random.default_rng(21)
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", SRC, "-vf", f"scale={W}:{H}:flags=lanczos",
                      "-f", "rawvideo", "-pix_fmt", "bgr24", "-"], capture_output=True).stdout
base = np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3)
NB = len(base); NF = NB * REP
fps = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v", "-show_entries", "stream=r_frame_rate",
                      "-of", "csv=p=0", SRC], capture_output=True, text=True).stdout.strip()

Y0, Hs, X0, Ws = -60, H + 120, -60, W + 120
layers = []
# count, radius px, vertical cycles per period, alpha, blur sigma
for cnt, rr, cyc, al, bl in [(520, (0.8, 1.5), (1, 1), 0.55, 0.4), (240, (1.6, 2.6), (2, 2), 0.75, 0.7),
                              (60, (2.8, 4.2), (2, 3), 0.7, 1.4), (22, (6, 10), (3, 3), 0.33, 4.0)]:
    layers.append(dict(x=rng.uniform(0, Ws, cnt), y=rng.uniform(0, Hs, cnt), r=rng.uniform(*rr, cnt),
                       c=rng.integers(cyc[0], cyc[1] + 1, cnt), sa=rng.uniform(8, 30, cnt) * (1 + rr[0] / 4),
                       sc=rng.integers(2, 6, cnt), sp=rng.uniform(0, 2 * np.pi, cnt),
                       a=rng.uniform(0.55, 1.0, cnt) * al, bl=bl))

def snow(i):
    t = i / NF; acc = np.zeros((H, W), np.float32)
    for P in layers:
        lay = np.zeros((H, W), np.float32)
        y = Y0 + (P["y"] + P["c"] * Hs * t) % Hs
        x = X0 + (P["x"] + P["sa"] * np.sin(2 * np.pi * P["sc"] * t + P["sp"])) % Ws
        for xi, yi, ri, ai in zip((x * 16).astype(int), (y * 16).astype(int), (P["r"] * 16).astype(int), P["a"]):
            cv2.circle(lay, (int(xi), int(yi)), max(int(ri), 8), float(ai), -1, cv2.LINE_AA, 4)
        lay = cv2.GaussianBlur(lay, (0, 0), P["bl"])
        acc = 1 - (1 - acc) * (1 - np.clip(lay * (1.6 if P["bl"] < 1 else 1.0), 0, 1))
    glow = cv2.GaussianBlur(acc, (0, 0), 3) * 0.35                  # soft sparkle halo
    return np.clip(acc + glow, 0, 1)

col = np.array([250, 250, 255], np.float32)    # BGR: clean white with a hint of warmth from the scene
enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{W}x{H}",
    "-r", fps, "-i", "-", "-c:v", "libx264", "-preset", "slow", "-crf", "11", "-pix_fmt", "yuv420p", OUT],
    stdin=subprocess.PIPE)
for i in range(NF):
    a = snow(i)[..., None]
    fr = base[i % NB].astype(np.float32)
    fr = fr * (1 - a) + col * a
    enc.stdin.write(np.clip(fr, 0, 255).astype(np.uint8).tobytes())
    if i % 100 == 0: print("frame", i, "/", NF, flush=True)
enc.stdin.close(); enc.wait(); print("done", OUT, NF)
