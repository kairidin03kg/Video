"""EP8 графические плашки (Miko-стиль: жирный белый текст с тёмной обводкой, жёлтые акценты). 1280x720 RGBA."""
from PIL import Image, ImageDraw, ImageFont
import math, os
W, H = 1280, 720
F = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), "ov"); os.makedirs(out, exist_ok=True)
def txt(d, xy, s, size, fill="#ffffff", stroke=8, anchor="mm"):
    d.text(xy, s, font=ImageFont.truetype(F, size), fill=fill, stroke_width=stroke, stroke_fill="#1b1829", anchor=anchor)
def heart(d, cx, cy, r, col="#e8434b"):
    pts = [(cx + r * 16 * math.sin(t) ** 3 / 16, cy - r * (13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t)) / 16)
           for t in [i * 2 * math.pi / 200 for i in range(200)]]
    d.polygon(pts, fill=col, outline="#1b1829", width=6)
def new(): im = Image.new("RGBA", (W, H), (0, 0, 0, 0)); return im, ImageDraw.Draw(im)
def tag(s, name, col="#ffd23f"):
    im, d = new(); d.rounded_rectangle((40, 40, 40 + 34 * len(s) + 60, 130), 22, fill=col, outline="#1b1829", width=6)
    txt(d, (70, 85), s, 54, fill="#1b1829", stroke=0, anchor="lm"); im.save(f"{out}/{name}.png")
tag("DAY 365", "tag365"); tag("DAY 1", "tag1", "#9fb3c8"); tag("DAY 30", "tag30", "#9fb3c8")
tag("DAY 100", "tag100"); tag("DAY 200", "tag200"); tag("DAY 365", "tag365b")
im, d = new(); txt(d, (640, 610), "42 KM × 365", 86, fill="#ffd23f"); im.save(f"{out}/marathon.png")
im, d = new(); txt(d, (640, 600), "KM 5", 120, fill="#ffffff"); im.save(f"{out}/km5.png")
im, d = new(); txt(d, (1000, 300), "2,600", 130, fill="#ffd23f"); txt(d, (1000, 410), "KCAL", 70); im.save(f"{out}/kcal.png")
im, d = new(); heart(d, 1040, 330, 120); txt(d, (1040, 520), "70 → 55", 90); txt(d, (1040, 600), "BPM", 50); im.save(f"{out}/bpm.png")
im, d = new(); txt(d, (640, 110), "+ MILLIONS", 80, fill="#ff6b6b"); txt(d, (640, 190), "OF NEW BLOOD VESSELS", 46); im.save(f"{out}/vessels.png")
im, d = new(); txt(d, (1040, 300), "× 18", 140, fill="#ffd23f"); txt(d, (1040, 410), "PAIRS OF SHOES", 46); im.save(f"{out}/shoes.png")
im, d = new(); txt(d, (640, 120), "15,000 KM", 120, fill="#ffd23f"); txt(d, (640, 215), "NEW YORK ⇄ LA  × 4", 54); im.save(f"{out}/km15000.png")
im, d = new(); txt(d, (640, 360), "WOULD YOU RUN IT?", 92, fill="#ffd23f"); txt(d, (640, 460), "Tell me in the comments ↓", 48); im.save(f"{out}/cta.png")
# дождь: 3 кадра косых струй (циклим)
import random
for k in range(3):
    im, d = new(); r = random.Random(k)
    for _ in range(420):
        x, y, L = r.uniform(-200, W), r.uniform(-50, H), r.uniform(25, 60)
        d.line((x, y, x + L * .28, y + L), fill=(220, 230, 245, r.randint(70, 150)), width=2)
    im.save(f"{out}/rain{k}.png")
print("ok", sorted(os.listdir(out)))
