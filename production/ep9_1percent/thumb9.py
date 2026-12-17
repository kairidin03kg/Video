"""EP9 thumbnail from film frames: python3 thumb9.py main.png inset.png out.jpg [zoom cx cy]
main = Rex holding the mountain, inset = day 1 with the empty bar."""
import sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance
FONT = __file__.rsplit('/', 1)[0] + '/film/engine/fonts/Bungee-Regular.ttf'
main_p, inset_p, out = sys.argv[1:4]
zoom, cx, cy = (float(a) for a in (sys.argv[4:7] if len(sys.argv) > 6 else (1.0, .5, .5)))
W, H = 1280, 720
m = Image.open(main_p).convert('RGB')
w, h = m.size; cw, ch = w / zoom, h / zoom
x0 = min(max(0, cx * w - cw / 2), w - cw); y0 = min(max(0, cy * h - ch / 2), h - ch)
m = m.crop((int(x0), int(y0), int(x0 + cw), int(y0 + ch))).resize((W, H), Image.LANCZOS)
m = ImageEnhance.Brightness(ImageEnhance.Contrast(ImageEnhance.Color(m).enhance(1.25)).enhance(1.12)).enhance(1.3)
# inset: day 1, bottom right, white frame, slight tilt
ins = Image.open(inset_p).convert('RGB').resize((400, 225), Image.LANCZOS)
ins = ImageEnhance.Color(ins).enhance(.55)
fr = Image.new('RGB', (ins.width + 16, ins.height + 16), 'white'); fr.paste(ins, (8, 8))
d = ImageDraw.Draw(fr); f = ImageFont.truetype(FONT, 40)
d.text((20, 14), 'DAY 1', font=f, fill='white', stroke_width=5, stroke_fill='black')
fr = fr.rotate(4, expand=True, resample=Image.BICUBIC, fillcolor=(0, 0, 0, 0))
sh = Image.new('RGBA', fr.size, (0, 0, 0, 0)); sh.paste((0, 0, 0, 160), (0, 0, *fr.size)); sh = sh.filter(ImageFilter.GaussianBlur(10))
m = m.convert('RGBA'); px, py = W - fr.width - 24, H - fr.height - 24
m.alpha_composite(sh, (px + 8, py + 10)); m.paste(fr, (px, py))
# headline
d = ImageDraw.Draw(m)
d.text((40, 24), '+1%', font=ImageFont.truetype(FONT, 190), fill='#ffd23f', stroke_width=12, stroke_fill='black')
d.text((52, 238), 'every day..', font=ImageFont.truetype(FONT, 64), fill='white', stroke_width=8, stroke_fill='black')
m.convert('RGB').save(out, quality=92)
print('thumbnail', out)
