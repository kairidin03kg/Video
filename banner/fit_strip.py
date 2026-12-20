# Put a wide banner strip (city + title + person on black) fully inside YouTube's 1546x423 "all devices" area
# of a 2560x1440 black canvas. usage: fit_strip.py <src.png> <out.jpg> [preview.jpg]
import sys
import numpy as np
from PIL import Image, ImageDraw

SRC, OUT = sys.argv[1:3]
PREV = sys.argv[3] if len(sys.argv) > 3 else None
W, H = 2560, 1440
SAFE = (W // 2 - 773, H // 2 - 211, W // 2 + 773, H // 2 + 212)
MARGIN = 18  # keep a little air inside the safe area

im = Image.open(SRC).convert("RGB")
a = np.asarray(im).astype(np.int16)
lum = a.max(axis=2)
ys, xs = np.where(lum > 40)  # everything that is not background black
bx0, bx1, by0, by1 = xs.min(), xs.max(), ys.min(), ys.max()
pad = 12
strip = im.crop((max(bx0 - pad, 0), max(by0 - pad, 0), min(bx1 + pad, im.width), min(by1 + pad, im.height)))

# crush the near-black background to pure black so the strip blends with the canvas, no visible box
s = np.asarray(strip).astype(np.float32)
v = s.max(axis=2, keepdims=True)
k = np.clip((v - 14) / 26, 0, 1)
strip = Image.fromarray((s * k).astype(np.uint8))

aw, ah = SAFE[2] - SAFE[0] - 2 * MARGIN, SAFE[3] - SAFE[1] - 2 * MARGIN
sc = min(aw / strip.width, ah / strip.height)
strip = strip.resize((round(strip.width * sc), round(strip.height * sc)), Image.LANCZOS)
canvas = Image.new("RGB", (W, H), (0, 0, 0))
x, y = (W - strip.width) // 2, (H - strip.height) // 2
canvas.paste(strip, (x, y))
canvas.save(OUT, quality=95)
print("content box in source", (bx0, by0, bx1, by1), "placed", (x, y, x + strip.width, y + strip.height), "safe", SAFE)
if PREV:
    p = canvas.copy()
    d = ImageDraw.Draw(p)
    d.rectangle(SAFE, outline=(255, 0, 0), width=4)
    d.rectangle([0, H // 2 - 212, W, H // 2 + 212], outline=(0, 255, 0), width=3)
    p.resize((W // 2, H // 2)).save(PREV, quality=85)
