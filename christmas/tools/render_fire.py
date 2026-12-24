# Composite live fire clips into the fireplaces of a still Christmas room; only the fire moves,
# the room glow flickers with it. Usage: render_fire.py room.png fire.mp4 out.mp4 seconds [audio]
import sys, subprocess, numpy as np
from PIL import Image, ImageFilter
ROOM, FIRE, OUT, SEC = sys.argv[1], sys.argv[2], sys.argv[3], float(sys.argv[4])
AUDIO = sys.argv[5] if len(sys.argv) > 5 else None
W, H, FPS = 1920, 1080, 25
k = W / 1024
# (box in 1024x576 source coords, clip start offset s, bottom fade px in source coords)
FIRES = [((493, 328, 596, 397), 0, 0), ((893, 330, 1003, 421), 13, 10)]

room = Image.open(ROOM).convert("RGB").resize((W, H), Image.LANCZOS)
room = room.filter(ImageFilter.UnsharpMask(radius=2, percent=60, threshold=2))
base = np.asarray(room).astype(np.float32)
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
warm = np.array([1.0, 0.55, 0.2], np.float32)

items = []
for box, ss, fade in FIRES:
    x0, y0, x1, y1 = [int(round(v * k)) for v in box]
    bw, bh = x1 - x0, y1 - y0
    m = Image.new("L", (W, H), 0); m.paste(255, (x0 + 4, y0 + 4, x1 - 4, y1 - 2))
    mask = np.asarray(m.filter(ImageFilter.GaussianBlur(5))).astype(np.float32)[..., None] / 255
    if fade:                                   # fade bottom so foreground objects stay intact
        f = int(fade * k); ramp = np.linspace(1, 0, f)[:, None, None]
        mask[y1 - f:y1] *= ramp
    mask = mask[y0:y1, x0:x1]
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2 + bh * 0.3
    glow = np.exp(-(((xx - cx) / (bw * 2.2)) ** 2 + ((yy - cy) / (bh * 2.6)) ** 2))[..., None]
    ch = 1080; cw = min(1920, int(ch * bw / bh))
    dec = subprocess.Popen(["ffmpeg", "-v", "error", "-stream_loop", "-1", "-ss", str(ss), "-i", FIRE, "-vf",
        f"crop={cw}:{ch}:(iw-{cw})/2:0,scale={bw}:{bh}:flags=lanczos,fps={FPS}",
        "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE)
    items.append(dict(x0=x0, y0=y0, x1=x1, y1=y1, bw=bw, bh=bh, mask=mask, glow=glow, dec=dec, lvl=None))

cmd = ["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-"]
if AUDIO: cmd += ["-i", AUDIO, "-map", "0:v", "-map", "1:a", "-c:a", "aac", "-b:a", "192k", "-shortest"]
cmd += ["-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p", "-movflags", "+faststart", OUT]
enc = subprocess.Popen(cmd, stdin=subprocess.PIPE)

for i in range(int(SEC * FPS)):
    big = base.copy(); light = np.zeros((H, W, 1), np.float32); add = 0
    for it in items:
        f = np.frombuffer(it["dec"].stdout.read(it["bw"] * it["bh"] * 3), np.uint8)
        f = f.reshape(it["bh"], it["bw"], 3).astype(np.float32)
        f = 255 * np.clip(f / 255 * 1.35, 0, 1) ** 0.85            # brighter, livelier flames
        y0, y1, x0, x1, mm = it["y0"], it["y1"], it["x0"], it["x1"], it["mask"]
        big[y0:y1, x0:x1] = big[y0:y1, x0:x1] * (1 - mm) + f * mm
        cur = f.mean() / 255
        it["lvl"] = cur if it["lvl"] is None else it["lvl"] * 0.6 + cur * 0.4
        light += it["glow"] * (it["lvl"] - 0.18) * 1.4
    big = big * (1 + light * 0.35) + warm * 255 * np.maximum(light, -0.1) * 0.10
    enc.stdin.write(np.clip(big, 0, 255).astype(np.uint8).tobytes())
enc.stdin.close(); enc.wait()
for it in items: it["dec"].kill()
print("done", OUT)
