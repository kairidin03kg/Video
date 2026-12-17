# Competitor-style thumbnail: long colored story text on the left, red cliffhanger box,
# smiling heroine in front + shocked antagonists behind on the right.
# usage: python thumbnail.py <thumb_dir> <bg_frame.jpg> <depth_model_dir> <out.jpg>
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageEnhance
from transformers import pipeline

TD, BG, DM, OUT = sys.argv[1:5]
W, H = 1280, 720
FONT = f"{TD}/Anton.ttf"


seg = pipeline("image-segmentation", model=DM.replace("depth", "seg"), device="cpu")


def soft(path):
    # whole photo with feathered edges (keeps the dog, which the human-parsing model would drop)
    im = Image.open(path).convert("RGB")
    m = Image.new("L", im.size, 0)
    ImageDraw.Draw(m).rounded_rectangle([90, 60, im.width - 10, im.height + 200], radius=160, fill=255)
    im.putalpha(m.filter(ImageFilter.GaussianBlur(55)))
    return im


def cutout(path, thr=None):
    im = Image.open(path).convert("RGB")
    m = np.zeros((im.height, im.width), dtype=np.uint8)
    for r in seg(im):  # human-parsing model: everything except Background is the person
        if r["label"] != "Background":
            m = np.maximum(m, np.array(r["mask"]))
    m = Image.fromarray(m).filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(1.5))
    im.putalpha(m)
    return im


# background: blurred, darkened night frame
bg = Image.open(BG).convert("RGB").resize((W, H)).filter(ImageFilter.GaussianBlur(6))
bg = ImageEnhance.Brightness(bg).enhance(1.0)
canvas = bg.copy()

# people (back to front)
def place(img, h, x, y):
    r = img.resize((int(img.width * h / img.height), h), Image.LANCZOS)
    canvas.paste(r, (x, y), r)

ex = cutout(f"{TD}/ex2.jpg"); brit = cutout(f"{TD}/brit1.jpg"); ceo = cutout(f"{TD}/ceo0.jpg")
place(brit, 640, 1060, 80)
place(ex, 700, 540, 20)
place(ceo, 640, 840, 80)

# left dark gradient so the text pops (like the competitor's)
grad = Image.new("L", (W, H))
gd = ImageDraw.Draw(grad)
for x in range(W):
    gd.line([(x, 0), (x, H)], fill=int(235 * max(0, min(1, (790 - x) / 190))))
canvas = Image.composite(Image.new("RGB", (W, H), (0, 0, 0)), canvas, grad)
d = ImageDraw.Draw(canvas)

WHITE, YEL, RED, GRN, CYA = (255, 255, 255), (255, 230, 0), (255, 40, 40), (60, 235, 60), (40, 225, 255)
# (text, color) segments
SEG = [("MY HUSBAND LEFT ME FOR HIS 29-YEAR-OLD ASSISTANT: ", WHITE), ("\"YOU'RE NOTHING WITHOUT ME. YOU BAKE COOKIES.\"", YEL),
       (" I WALKED OUT WITH ", WHITE), ("AN OLD CAR AND GRANDMA'S RECIPE BOX.", RED),
       (" 10 YEARS LATER HE CAME TO BEG FOR ", WHITE), ("A DEAL TO SAVE HIS COMPANY", GRN),
       (" — AND SAW WHO WAS ", WHITE), ("SITTING AT THE HEAD OF THE TABLE.", CYA)]
BOX = "HE WENT WHITE AS A SHEET..."
LEFT, RIGHT, TOP = 22, 770, 14


def layout(size):
    f = ImageFont.truetype(FONT, size)
    words = []
    for txt, col in SEG:
        for w in txt.split(" "):
            if w:
                words.append((w, col))
    lines, cur, cw = [], [], 0
    sp = f.getlength(" ")
    for w, col in words:
        wl = f.getlength(w)
        if cur and cw + sp + wl > RIGHT - LEFT:
            lines.append((cur, cw)); cur, cw = [], 0
        cw = cw + (sp if cur else 0) + wl
        cur.append((w, col))
    lines.append((cur, cw))
    return f, lines


for size in range(80, 30, -2):
    f, lines = layout(size)
    lh = int(size * 1.08)
    if TOP + len(lines) * lh <= 560:
        break

y = TOP
for line, lw in lines:
    x = LEFT + (RIGHT - LEFT - lw) / 2
    for w, col in line:
        d.text((x, y), w, font=f, fill=col, stroke_width=4, stroke_fill=(0, 0, 0))
        x += f.getlength(w) + f.getlength(" ")
    y += lh

# red cliffhanger box
bf = ImageFont.truetype(FONT, 66)
bw = bf.getlength(BOX)
bx0, by0 = LEFT + (RIGHT - LEFT - bw) / 2 - 22, 600
d.rounded_rectangle([bx0, by0, bx0 + bw + 44, by0 + 92], radius=16, fill=(225, 20, 20), outline=(255, 255, 255), width=4)
d.text((bx0 + 22, by0 + 6), BOX, font=bf, fill=WHITE, stroke_width=3, stroke_fill=(0, 0, 0))

canvas = ImageEnhance.Contrast(canvas).enhance(1.08)
canvas.save(OUT, quality=95)
print("saved", OUT, "font", size)
