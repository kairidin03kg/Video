# YouTube channel banner 2560x1440 from a wide artwork: remove the baked-in title,
# extend the canvas, and redraw all text inside the 1546x423 "all devices" safe area.
# usage: python make_banner.py <src.png> <fonts_dir> <out.jpg> [preview.jpg]
import sys
import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

SRC, FD, OUT = sys.argv[1:4]
PREV = sys.argv[4] if len(sys.argv) > 4 else None
W, H = 2560, 1440
SAFE = (W // 2 - 773, H // 2 - 211, W // 2 + 773, H // 2 + 212)

# 1) erase old title: bright/gold text pixels in the title region -> inpaint
img = cv2.imread(SRC)
hsv = cv2.cvtColor(img, cv2.COLOR_BGR2HSV)
x0, y0, x1, y1 = 455, 285, 1575, 655
mask = np.zeros(img.shape[:2], np.uint8)
reg = hsv[y0:y1, x0:x1]
m = ((reg[..., 2] > 150) | ((reg[..., 1] > 70) & (reg[..., 2] > 110) & (reg[..., 0] < 35))).astype(np.uint8) * 255
mask[y0:y1, x0:x1] = m
mask = cv2.dilate(mask, np.ones((5, 5), np.uint8), iterations=1)
img = cv2.inpaint(img, mask, 5, cv2.INPAINT_NS)

# 2) scale to full width and extend top/bottom by mirroring (sky above, wet pavement below), softly blurred
s = W / img.shape[1]
img = cv2.resize(img, (W, round(img.shape[0] * s)), interpolation=cv2.INTER_LANCZOS4)
pad = (H - img.shape[0]) // 2
ext = cv2.copyMakeBorder(img, pad, H - img.shape[0] - pad, 0, 0, cv2.BORDER_REFLECT)
blur = cv2.GaussianBlur(ext, (0, 0), 18)
alpha = np.zeros((H, 1), np.float32)
for y in range(H):
    d = min(y - pad, pad + img.shape[0] - 1 - y)
    alpha[y] = 1.0 if d >= 60 else max(0.0, (d + 60) / 120)
ext = (ext * alpha[..., None] + blur * (1 - alpha[..., None])).astype(np.uint8)
dark = np.clip(1 - np.abs(np.arange(H) - H / 2) / (H / 2), 0, 1) ** 0.25  # darken far edges a bit
ext = (ext * (0.55 + 0.45 * dark)[:, None, None]).astype(np.uint8)
bg = Image.fromarray(cv2.cvtColor(ext, cv2.COLOR_BGR2RGB))

# 3) soft dark glow behind the text so it reads over the skyline
glow = Image.new("L", (W, H), 0)
# cover the whole area the old title used (scaled), so no inpainting traces show
ox0, oy0, ox1, oy1 = [round(v * W / 1983) for v in (x0, y0, x1, y1)]
off = (H - round(793 * W / 1983)) // 2
ImageDraw.Draw(glow).rounded_rectangle([ox0 + 20, oy0 + off + 10, ox1 - 20, oy1 + off - 10], radius=180, fill=215)
glow = glow.filter(ImageFilter.GaussianBlur(70))
bg = Image.composite(Image.new("RGB", (W, H), (5, 6, 14)), bg, glow)

GOLD_T, GOLD_B = (250, 222, 150), (196, 136, 52)


def gold_fill(size):
    g = Image.new("RGB", size)
    d = ImageDraw.Draw(g)
    for y in range(size[1]):
        t = y / max(size[1] - 1, 1)
        d.line([(0, y), (size[0], y)], fill=tuple(int(a + (b - a) * t) for a, b in zip(GOLD_T, GOLD_B)))
    return g


def text(img, xy, s, font, fill, anchor="mm", shadow=10, spacing=0):
    m = Image.new("L", img.size, 0)
    ImageDraw.Draw(m).text(xy, s, font=font, fill=255, anchor=anchor)
    sh = m.filter(ImageFilter.GaussianBlur(shadow))
    img.paste((0, 0, 0), (0, 0), sh.point(lambda v: int(v * 0.85)))
    src = gold_fill(img.size) if fill == "gold" else Image.new("RGB", img.size, fill)
    img.paste(src, (0, 0), m)
    return m.getbbox()


cx = W // 2
f1 = ImageFont.truetype(f"{FD}/Playfair.ttf", 150)
f1.set_variation_by_axes([500])
f2 = ImageFont.truetype(f"{FD}/GreatVibes.ttf", 190)
f3 = ImageFont.truetype(f"{FD}/Cinzel.ttf", 40)
f3.set_variation_by_axes([600])

b1 = text(bg, (cx, SAFE[1] + 95), "Manhattan", f1, (250, 246, 236))
b2 = text(bg, (cx + 10, SAFE[1] + 245), "Jazz Nights", f2, "gold", shadow=12)
tag = "VINTAGE JAZZ  •  RELAXING MUSIC  •  NEW YORK VIBES"
b3 = text(bg, (cx, SAFE[3] - 48), tag, f3, (236, 226, 205), shadow=6)

d = ImageDraw.Draw(bg)
ly = SAFE[1] + 248
for xa, xb in ((SAFE[0] + 40, b2[0] - 30), (b2[2] + 30, SAFE[2] - 40)):
    if xb - xa > 40:
        d.line([(xa, ly), (xb, ly)], fill=(214, 168, 80), width=4)
# thin gold rule under the tagline, centred
d.line([(cx - 260, SAFE[3] - 14), (cx + 260, SAFE[3] - 14)], fill=(214, 168, 80), width=3)
for b in (b1, b2, b3):
    assert SAFE[0] <= b[0] and b[2] <= SAFE[2] and SAFE[1] <= b[1] and b[3] <= SAFE[3], ("outside safe area", b)

bg.save(OUT, quality=94)
print("saved", OUT, "text boxes", b1, b2, b3, "safe", SAFE)
if PREV:
    p = bg.copy()
    pd = ImageDraw.Draw(p)
    pd.rectangle(SAFE, outline=(255, 0, 0), width=4)
    pd.rectangle([0, H // 2 - 212, W, H // 2 + 212], outline=(0, 255, 0), width=4)
    p.resize((W // 2, H // 2)).save(PREV, quality=85)
