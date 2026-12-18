import sys, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance
src, out, w1, w2 = sys.argv[1:5]
FONT='/usr/share/fonts/opentype/inter/Inter-Black.otf'
im = Image.open(src).convert('RGB')
W,H = im.size
# crop: keep left 80% so hero sits right of centre, face bigger
cw, ch = int(W*.80), int(H*.80)
im = im.crop((0, 0, cw, ch)).resize((1280,720), Image.LANCZOS)
im = ImageEnhance.Contrast(im).enhance(1.12)
im = ImageEnhance.Color(im).enhance(1.25)
im = im.filter(ImageFilter.UnsharpMask(radius=2, percent=80, threshold=2))
a = np.asarray(im).astype(np.float32)/255
yy, xx = np.mgrid[0:720, 0:1280]
# darken left side for text + red-tinted vignette
left = np.clip((0.55 - xx/1280)/0.55, 0, 1)**1.3
a *= (1 - 0.55*left)[...,None]
r = np.sqrt(((xx-760)/900)**2 + ((yy-300)/600)**2)
v = np.clip((r-0.45)/0.6, 0, 1)
a = a*(1-0.55*v[...,None]) + np.array([0.35,0.0,0.02])*0.35*v[...,None]
im = Image.fromarray((np.clip(a,0,1)*255).astype(np.uint8))
d = ImageDraw.Draw(im)
def fit(text, maxw, size):
    while size > 40:
        f = ImageFont.truetype(FONT, size)
        if d.textlength(text, font=f) <= maxw: return f
        size -= 4
    return ImageFont.truetype(FONT, size)
def put(text, y, col, size):
    f = fit(text, 560, size)
    # soft glow
    g = Image.new('L', im.size, 0); gd = ImageDraw.Draw(g)
    gd.text((42, y), text, font=f, fill=255, stroke_width=14, stroke_fill=255)
    g = g.filter(ImageFilter.GaussianBlur(14))
    glow = Image.new('RGB', im.size, (255,30,60))
    im.paste(glow, (0,0), g.point(lambda p: int(p*.55)))
    d2 = ImageDraw.Draw(im)
    d2.text((42, y), text, font=f, fill=col, stroke_width=12, stroke_fill=(0,0,0))
    return f.getbbox(text)[3]
h1 = put(w1, 90, (255,255,255), 190)
put(w2, 90 + h1 + 20, (255,214,0), 190)
im.save(out, quality=92)
