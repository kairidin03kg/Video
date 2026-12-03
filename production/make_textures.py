"""Generate screen / poster textures for the Blender scene."""
import math
import os
from PIL import Image, ImageDraw, ImageFont, ImageFilter

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "textures")
os.makedirs(OUT, exist_ok=True)
FONT = "/usr/share/fonts/opentype/inter/Inter-Black.otf"


def font(sz):
    return ImageFont.truetype(FONT, sz)


def game():
    W, H = 640, 400
    im = Image.new("RGB", (W, H))
    d = ImageDraw.Draw(im)
    for y in range(H):  # sky gradient
        t = y / H
        d.line([(0, y), (W, y)], fill=(int(80 + 90 * t), int(150 + 70 * t), 255))
    for cx, cy, r in [(120, 80, 30), (160, 75, 38), (200, 85, 26), (460, 60, 30), (500, 55, 36)]:
        d.ellipse([cx - r, cy - r * 0.7, cx + r, cy + r * 0.7], fill=(255, 255, 255))
    d.polygon([(0, 300), (140, 190), (260, 300)], fill=(90, 160, 110))
    d.polygon([(200, 300), (380, 170), (560, 300)], fill=(70, 140, 100))
    d.rectangle([0, 320, W, H], fill=(120, 80, 40))
    d.rectangle([0, 310, W, 325], fill=(80, 200, 70))
    for x0, y0, w in [(330, 240, 120), (480, 190, 110)]:
        d.rectangle([x0, y0, x0 + w, y0 + 18], fill=(200, 110, 50), outline=(110, 60, 20), width=3)
    for x in (360, 395, 430, 510, 545):  # coins
        y = 215 if x < 470 else 165
        d.ellipse([x - 10, y - 12, x + 10, y + 12], fill=(255, 210, 40), outline=(200, 140, 0), width=3)
    # hero
    d.rectangle([150, 255, 185, 310], fill=(230, 50, 50))
    d.ellipse([145, 220, 190, 262], fill=(255, 210, 170))
    d.rectangle([140, 215, 195, 232], fill=(230, 50, 50))
    d.ellipse([172, 236, 180, 244], fill=(0, 0, 0))
    # enemy
    d.ellipse([560, 270, 610, 312], fill=(140, 70, 200))
    d.ellipse([572, 280, 582, 290], fill=(255, 255, 255))
    d.ellipse([590, 280, 600, 290], fill=(255, 255, 255))
    d.text((20, 15), "SCORE 12500", font=font(30), fill=(255, 255, 255), stroke_width=3, stroke_fill=(0, 0, 0))
    for i in range(3):
        x = 520 + i * 38
        d.ellipse([x, 18, x + 28, 44], fill=(240, 40, 70), outline=(255, 255, 255), width=2)
    return im


def lag(base):
    im = base.filter(ImageFilter.GaussianBlur(3)).point(lambda v: int(v * 0.45))
    d = ImageDraw.Draw(im)
    cx, cy, r = 320, 180, 55
    for i in range(12):
        a = i / 12 * 2 * math.pi
        c = int(80 + 175 * i / 12)
        x, y = cx + r * math.cos(a), cy + r * math.sin(a)
        d.ellipse([x - 9, y - 9, x + 9, y + 9], fill=(c, c, c))
    d.text((320, 290), "LAGGING...", font=font(48), fill=(255, 60, 60), anchor="mm",
           stroke_width=4, stroke_fill=(0, 0, 0))
    d.text((620, 20), "999 ms", font=font(26), fill=(255, 60, 60), anchor="ra")
    return im


def phone():
    W, H = 200, 400
    im = Image.new("RGB", (W, H), (245, 245, 250))
    d = ImageDraw.Draw(im)
    d.rectangle([0, 0, W, 50], fill=(60, 120, 230))
    d.text((100, 25), "Wi-Fi", font=font(24), fill=(255, 255, 255), anchor="mm")
    cx, cy, r = 100, 190, 40
    for i in range(10):
        a = i / 10 * 2 * math.pi
        c = int(220 - 170 * i / 10)
        x, y = cx + r * math.cos(a), cy + r * math.sin(a)
        d.ellipse([x - 8, y - 8, x + 8, y + 8], fill=(c, c, c))
    d.text((100, 290), "SLOW", font=font(40), fill=(230, 50, 50), anchor="mm")
    return im


def poster():
    W, H = 300, 420
    im = Image.new("RGB", (W, H), (30, 20, 70))
    d = ImageDraw.Draw(im)
    for i in range(0, H, 6):
        c = 30 + i // 8
        d.line([(0, i), (W, i)], fill=(c, 20, 90 + i // 6))
    d.text((150, 80), "LEVEL", font=font(64), fill=(255, 220, 60), anchor="mm")
    d.text((150, 150), "UP!", font=font(90), fill=(255, 90, 160), anchor="mm")
    d.rounded_rectangle([70, 240, 230, 330], 30, fill=(240, 240, 255))
    d.ellipse([95, 265, 135, 305], fill=(60, 60, 80))
    d.ellipse([175, 262, 195, 282], fill=(230, 60, 60))
    d.ellipse([190, 282, 210, 302], fill=(60, 160, 230))
    return im


def window():
    W, H = 256, 256
    im = Image.new("RGB", (W, H))
    d = ImageDraw.Draw(im)
    for y in range(H):
        t = y / H
        d.line([(0, y), (W, y)], fill=(int(20 + 40 * t), int(30 + 50 * t), int(80 + 60 * t)))
    d.ellipse([170, 40, 215, 85], fill=(250, 245, 210))
    for x, y in [(40, 50), (90, 30), (130, 90), (60, 120), (200, 140), (30, 180)]:
        d.ellipse([x, y, x + 4, y + 4], fill=(255, 255, 255))
    return im


g = game()
g.save(f"{OUT}/game.png")
lag(g).save(f"{OUT}/lag.png")
phone().save(f"{OUT}/phone.png")
poster().save(f"{OUT}/poster.png")
window().save(f"{OUT}/window.png")
print("textures ->", OUT)
