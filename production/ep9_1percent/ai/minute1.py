"""EP9 AI version, minute 1 (0:00-1:01.5): AI images (ManyMotions) animated with camera moves, shakes,
flashes, signs and a rewind, cut to the VO timings. python3 minute1.py <imgdir> <out.mp4>"""
import sys, math, subprocess, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance, ImageOps
SRC, OUT = sys.argv[1], sys.argv[2]
W, H, FPS, END = 1920, 1080, 24, 61.5
FONT = __file__.rsplit('/', 2)[0] + '/film/engine/fonts/Inter-800.ttf'
F = lambda s: ImageFont.truetype(FONT, s)
hsh = lambda *a: (math.sin(sum(x * k for x, k in zip(a, (12.9898, 78.233, 37.719))) ) * 43758.5453) % 1.0
IM = {}
def img(name):
    if name not in IM: IM[name] = Image.open(f'{SRC}/{name}').convert('RGB')
    return IM[name]
CLIP = []
def clip_frame(t):
    if not CLIP:
        raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{SRC}/clip_mountain.mp4', '-vf', 'fps=24,scale=1376:768', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True, check=True).stdout
        n = len(raw) // (1376 * 768 * 3)
        CLIP.extend(Image.frombuffer('RGB', (1376, 768), raw[i * 1376 * 768 * 3:(i + 1) * 1376 * 768 * 3]) for i in range(n))
    return CLIP[min(len(CLIP) - 1, max(0, int(t * 24)))]
ease = lambda u: u * u * (3 - 2 * u)
def view(im, cx, cy, z, dx=0, dy=0):
    sw, sh = im.size; w = sw / z; h = w * 9 / 16
    if h > sh: h = sh; w = h * 16 / 9
    x0 = min(max(0, cx * sw - w / 2 + dx * w / W), sw - w); y0 = min(max(0, cy * sh - h / 2 + dy * h / H), sh - h)
    return im.transform((W, H), Image.EXTENT, (x0, y0, x0 + w, y0 + h), Image.BICUBIC)
# ---------- signs and words ----------
def sign(text, size=64, col=(200, 16, 40)):
    f = F(size); bb = f.getbbox(text); tw, th = bb[2] - bb[0], bb[3] - bb[1]
    pw, ph = tw + size, th + int(size * .7)
    s = Image.new('RGBA', (pw + 24, ph + 24), (0, 0, 0, 0)); d = ImageDraw.Draw(s)
    d.rounded_rectangle((12, 16, pw + 12, ph + 16), 18, fill=(0, 0, 0, 150))
    d.rounded_rectangle((6, 6, pw + 6, ph + 6), 18, fill=col + (255,), outline=(255, 255, 255, 255), width=6)
    d.text((6 + (pw - tw) / 2 - bb[0], 6 + (ph - th) / 2 - bb[1]), text, font=f, fill='white')
    return s
def word(text, size=120, fill=(255, 255, 255), stroke=10):
    f = F(size); bb = f.getbbox(text, stroke_width=stroke)
    s = Image.new('RGBA', (bb[2] - bb[0] + 20, bb[3] - bb[1] + 20), (0, 0, 0, 0))
    ImageDraw.Draw(s).text((10 - bb[0], 10 - bb[1]), text, font=f, fill=fill, stroke_width=stroke, stroke_fill='black')
    return s
def paste_pop(fr, el, x, y, age, anchor='c'):
    if age < 0: return
    k = 1.0 if age > .18 else .55 + .55 * math.sin(age / .18 * math.pi / 2) - .1 * math.sin(age / .18 * math.pi)
    e = el.resize((max(1, int(el.width * k)), max(1, int(el.height * k))), Image.BICUBIC)
    px = int(x - e.width / 2) if anchor == 'c' else int(x); py = int(y - e.height / 2)
    fr.alpha_composite(e, (px, py))
# ---------- shot list: (t0, kind, data) ----------
K = lambda cx, cy, z: (cx, cy, z)
S = [
    (0.00, 'pan', dict(src='test3.png', a=K(.5, .5, 1.0), b=K(.58, .48, 1.3), shake=(0.30, 60))),
    (1.55, 'pan', dict(src='test3.png', a=K(.6, .5, 2.1), b=K(.6, .5, 2.35), rumble=4)),
    (3.05, 'pan', dict(src='i1_cables.png', a=K(.5, .45, 1.15), b=K(.5, .45, 1.0), shake=(0.10, 40))),
    (4.80, 'counter', dict(src='test1.png')),
    (8.05, 'pan', dict(src='test2.png', a=K(.5, .5, 1.0), b=K(.5, .55, 1.15))),
    (9.95, 'clip', dict(shake=(0.37, 70))),
    (12.95, 'pan', dict(src='i3_kitchen.png', a=K(.55, .5, 1.05), b=K(.58, .6, 1.3))),
    (15.50, 'pan', dict(src='i4_hand.png', a=K(.36, .45, 1.7), b=K(.38, .47, 1.85))),
    (17.20, 'pan', dict(src='i4_hand.png', a=K(.5, .5, 1.0), b=K(.45, .55, 1.12), word=(17.75, '+1%', (255, 210, 63), 1560, 300))),
    (19.45, 'rewind', {}),
    (21.00, 'pan', dict(src='i5_skinny.png', a=K(.5, .5, 1.0), b=K(.5, .55, 1.12))),
    (23.85, 'pan', dict(src='i5_skinny.png', a=K(.35, .4, 1.45), b=K(.5, .45, 1.45), sign=(24.0, 'DAY 1'))),
    (26.55, 'pan', dict(src='i5_skinny.png', a=K(.5, .78, 2.0), b=K(.5, .76, 2.2), word=(26.9, '20 KG', (255, 255, 255), 960, 160))),
    (28.75, 'pan', dict(src='i5_skinny.png', a=K(.5, .25, 2.6), b=K(.5, .25, 2.9), rumble=6)),
    (30.40, 'pan', dict(src='i5_skinny.png', a=K(.5, .55, 1.3), b=K(.5, .55, 1.2), rumble=3)),
    (32.20, 'pan', dict(src='i7_brick.png', a=K(.5, .5, 1.0), b=K(.5, .45, 1.15))),
    (34.40, 'pan', dict(src='i7_brick.png', a=K(.5, .3, 2.2), b=K(.5, .3, 2.45), rumble=2)),
    (36.60, 'pan', dict(src='i5_skinny.png', a=K(.5, .72, 1.7), b=K(.5, .7, 1.85), word=(36.9, '0 KG', (255, 70, 70), 960, 160))),
    (39.00, 'pan', dict(src='i8_size.png', a=K(.5, .5, 1.0), b=K(.5, .5, 1.1), sign=(39.3, 'BRICK'))),
    (41.20, 'pan', dict(src='i8_size.png', a=K(.4, .6, 1.7), b=K(.63, .25, 1.7))),
    (43.40, 'pan', dict(src='i9_shove.png', a=K(.5, .5, 1.0), b=K(.5, .5, 1.22), shake=(0.70, 45))),
    (45.30, 'pan', dict(src='i9_shove.png', a=K(.35, .6, 1.9), b=K(.33, .66, 2.1))),
    (48.40, 'pan', dict(src='i10_night.png', a=K(.5, .5, 1.0), b=K(.52, .42, 1.15))),
    (50.40, 'note', dict(src='i10_night.png')),
    (53.45, 'nodouble', dict(src='i10_night.png')),
    (57.80, 'pan', dict(src='i5_skinny.png', a=K(.5, .5, 1.1), b=K(.5, .5, 1.2), sign=(57.9, 'DAY 2'))),
    (58.75, 'pan', dict(src='i5_skinny.png', a=K(.5, .76, 2.0), b=K(.5, .76, 2.1), sign=(58.8, 'DAY 3'))),
    (59.70, 'pan', dict(src='i5_skinny.png', a=K(.5, .25, 2.4), b=K(.5, .25, 2.6), sign=(59.75, 'DAY 10'))),
]
HITS = [(0.30, .8), (3.15, .5), (10.32, .9), (44.10, .5), (56.05, .45)]
def shot_at(t):
    i = max(k for k, s in enumerate(S) if s[0] <= t); t1 = S[i + 1][0] if i + 1 < len(S) else END
    return i, S[i], t1
def shake_off(t, t0, amp, dur=.55):
    a = t - t0
    if a < 0 or a > dur: return 0, 0
    d = amp * (1 - a / dur) ** 2
    return d * math.sin(a * 2 * math.pi * 23), d * math.cos(a * 2 * math.pi * 17)
def blurbg(src, k=10, dark=.45):
    key = (src, 'blur')
    if key not in IM: IM[key] = ImageEnhance.Brightness(view(img(src), .5, .5, 1.0).filter(ImageFilter.GaussianBlur(k))).enhance(dark)
    return IM[key].copy()
def base(t):
    i, (t0, kind, d), t1 = shot_at(t); u = ease(min(1, (t - t0) / max(.01, t1 - t0))); fr = None
    if kind == 'pan':
        a, b = d['a'], d['b']; cx, cy, z = (a[j] + (b[j] - a[j]) * u for j in range(3)); dx = dy = 0
        if 'shake' in d: dx, dy = shake_off(t, t0 + d['shake'][0], d['shake'][1])
        if 'rumble' in d: f = int(t * 30); dx += (hsh(f, 1) - .5) * 2 * d['rumble']; dy += (hsh(f, 2) - .5) * 2 * d['rumble']
        fr = view(img(d['src']), cx, cy, z, dx, dy)
    elif kind == 'clip':
        dx, dy = shake_off(t, t0 + d['shake'][0], d['shake'][1])
        fr = view(clip_frame(t - t0), .5, .5, 1.0 + .03 * u, dx, dy)
    elif kind == 'counter':
        fr = blurbg(d['src'], 14, .4); dr = ImageDraw.Draw(fr)
        n = int(1 + 3649 * ease(min(1, max(0, (t - 5.1) / 2.4))))
        fr = fr.convert('RGBA'); paste_pop(fr, sign('DAY', 90), W / 2, 330, t - 5.0)
        paste_pop(fr, word(f'{n:,}', 300, (255, 255, 255), 14), W / 2, 600, t - 5.05)
        return fr
    elif kind == 'rewind':
        back = 19.45 - (t - 19.45) * 9.0
        fr = base(max(0.0, back)).convert('RGB'); fr = ImageOps.grayscale(fr).convert('RGB')
        r, g, b = fr.split(); fr = Image.merge('RGB', (ImageOps.expand(r, (8, 0, 0, 0)).crop((0, 0, W, H)), g, ImageOps.expand(b, (0, 0, 8, 0)).crop((8, 0, W + 8, H))))
        dr = ImageDraw.Draw(fr); f = int(t * 24)
        for k in range(5):
            y = int(hsh(f, k) * H); dr.rectangle((0, y, W, y + 3 + int(hsh(k, f) * 6)), fill=(230, 230, 230))
        fr = fr.convert('RGBA'); paste_pop(fr, word('10 YEARS EARLIER', 110), W / 2, H - 200, t - 19.6)
        return fr
    elif kind == 'note':
        fr = blurbg(d['src'], 8, .55).convert('RGBA')
        card = Image.new('RGBA', (1100, 560), (0, 0, 0, 0)); cd = ImageDraw.Draw(card)
        cd.rounded_rectangle((20, 26, 1090, 556), 10, fill=(0, 0, 0, 120)); cd.rounded_rectangle((0, 0, 1070, 530), 10, fill=(247, 243, 230, 255))
        for y in range(120, 520, 70): cd.line((40, y, 1030, y), fill=(170, 200, 230), width=3)
        hand = ImageFont.truetype(FONT.replace('Inter-800', 'PermanentMarker-Regular'), 96)
        cd.text((70, 90), 'MY RULE:', font=hand, fill=(30, 30, 40)); cd.text((70, 250), '+1%', font=ImageFont.truetype(FONT.replace('Inter-800', 'PermanentMarker-Regular'), 150), fill=(205, 20, 40))
        cd.text((470, 300), 'EVERY DAY', font=hand, fill=(30, 30, 40))
        card = card.rotate(-3 + 1.5 * u, expand=True, resample=Image.BICUBIC)
        k = 1.0 + .08 * u; card = card.resize((int(card.width * k), int(card.height * k)), Image.BICUBIC)
        fr.alpha_composite(card, (int(W / 2 - card.width / 2), int(H / 2 - card.height / 2 + 40 * (1 - ease(min(1, (t - t0) / .4))))))
        return fr
    elif kind == 'nodouble':
        fr = blurbg(d['src'], 16, .3).convert('RGBA')
        for (ta, ts, txt, x) in ((53.6, 54.55, '10%', 560), (54.75, 55.55, 'x2', 1360)):
            if t >= ta:
                el = word(txt, 260, (235, 235, 235), 12)
                if t >= ts:
                    dd = ImageDraw.Draw(el); p = min(1, (t - ts) / .15); dd.line((10, el.height * .62, 10 + (el.width - 20) * p, el.height * .38), fill=(230, 30, 40), width=26)
                paste_pop(fr, el, x, 420, t - ta)
        if t >= 56.0:
            dx, dy = shake_off(t, 56.05, 20)
            paste_pop(fr, word('1%', 420, (255, 210, 63), 18), W / 2 + dx, 760 + dy, t - 56.0)
        return fr
    fr = fr.convert('RGBA')
    for key in ('sign', 'word'):
        if key in d:
            v = d[key]
            if key == 'sign': paste_pop(fr, sign(v[1], 72), 60, 110, t - v[0], anchor='l')
            else: paste_pop(fr, word(v[1], 150, v[2], 12), v[3], v[4], t - v[0])
    return fr
VIG = None
def frame(t):
    global VIG
    fr = base(t).convert('RGB')
    for ht, a in HITS:
        if 0 <= t - ht < .3: fr = Image.blend(fr, Image.new('RGB', (W, H), (255, 245, 225)), a * (1 - (t - ht) / .3) ** 2)
    if VIG is None:
        yy, xx = np.mgrid[0:H, 0:W]; r = np.sqrt(((xx - W / 2) / (W / 2)) ** 2 + ((yy - H / 2) / (H / 2)) ** 2)
        VIG = np.clip(1 - .28 * np.clip(r - .55, 0, 1) ** 1.5, 0, 1)[..., None].astype(np.float32)
    return (np.asarray(fr, np.float32) * VIG).astype(np.uint8)
if __name__ == '__main__':
    if len(sys.argv) > 3:   # stills: python3 minute1.py imgdir outdir t1 t2 ...
        for t in map(float, sys.argv[3:]): Image.fromarray(frame(t)).save(f'{OUT}/m_{t:06.2f}.png')
        sys.exit()
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                          '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', OUT], stdin=subprocess.PIPE)
    n = int(END * FPS)
    for k in range(n):
        p.stdin.write(frame(k / FPS).tobytes())
        if k % 240 == 0: print(f'{k}/{n}', flush=True)
    p.stdin.close(); p.wait(); print('video ok', OUT)
