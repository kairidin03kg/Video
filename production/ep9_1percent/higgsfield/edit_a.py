"""EP9 Higgsfield clip A (30 s) -> edited 1080p cut: speed ramps, push-ins, impact zoom punches, shake, flashes,
chromatic split, Miko-style signs; also writes the VO track and an events.json for audio_a.py.
python3 edit_a.py <A.mp4> <vo_lines_dir with l0..l4.wav (24k)> <outdir>"""
import sys, json, math, subprocess, numpy as np, soundfile as sf
from PIL import Image, ImageDraw, ImageFont
SRC, VOD, OUT = sys.argv[1:4]
W, H, FPS = 1920, 1080, 24
FONT = __file__.rsplit('/', 2)[0] + '/film/engine/fonts/Inter-800.ttf'
F = lambda s: ImageFont.truetype(FONT, s)

# ---------- source frames ----------
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', SRC, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True, check=True).stdout
SW, SH = 1280, 720
FR = np.frombuffer(raw, np.uint8).reshape(-1, SH, SW, 3); NF = len(FR)
print('source frames', NF, flush=True)

# ---------- edit: (src_a, src_b, speed, zoom_from, zoom_to, name) ----------
SEG = [
    (0.000, 2.000, 1.00, 1.00, 1.06, 'run'),
    (2.000, 2.375, 1.00, 1.00, 1.04, 'drop'),
    (2.375, 3.958, 1.15, 1.00, 1.05, 'land+swing'),
    (3.958, 4.500, 1.00, 1.00, 1.08, 'grab'),
    (4.500, 4.875, 1.00, 1.02, 1.06, 'crack'),
    (4.875, 5.958, 1.10, 1.00, 1.05, 'wall'),
    (5.958, 8.450, 1.00, 1.00, 1.10, 'face'),
    (8.450, 9.500, 1.00, 1.00, 1.08, 'smoke-top'),
    (9.500, 10.250, 2.00, 1.00, 1.04, 'fog'),
    (10.250, 11.208, 1.00, 1.00, 1.06, 'feet'),
    (11.208, 13.042, 1.00, 1.00, 1.08, 'soldiers'),
    (13.042, 15.250, 1.00, 1.00, 1.06, 'fly'),
    (15.250, 16.880, 1.00, 1.00, 1.12, 'alarm'),
    (16.880, 18.417, 1.00, 1.00, 1.08, 'vault'),
    (18.417, 18.875, 1.00, 1.00, 1.15, 'eye'),
    (18.875, 20.750, 1.00, 1.00, 1.10, 'lasers'),
    (20.750, 21.083, 1.00, 1.05, 1.20, 'eye2'),
    (21.083, 23.417, 1.00, 1.00, 1.06, 'run-bullets'),
    (23.417, 24.917, 1.30, 1.00, 1.14, 'bullet-eye'),
    (24.917, 25.833, 0.85, 1.00, 1.08, 'bullet-time'),
    (25.833, 27.500, 1.00, 1.00, 1.06, 'flick+glass'),
    (27.500, 28.625, 1.00, 1.00, 1.08, 'look'),
    (28.625, 30.000, 0.62, 1.00, 0.92, 'crater'),
]
OUTT = []; t = 0.0
for a, b, sp, *_ in SEG: OUTT.append(t); t += (b - a) / sp
TOTAL = t; TAIL = 0.9; DUR = TOTAL + TAIL
def o(src):                      # source time -> output time
    for (a, b, sp, *_), ot in zip(SEG, OUTT):
        if a <= src < b: return ot + (src - a) / sp
    return TOTAL
print('edit length', round(TOTAL, 2), flush=True)

# ---------- impacts (source time, strength 0..1, sound kind) ----------
HITS = [(2.42, 1.0, 'land'), (3.30, .35, 'swing'), (4.02, .75, 'grab'), (4.55, .45, 'crack'), (5.45, 1.0, 'wall'),
        (8.52, .6, 'smoke'), (13.10, .5, 'fly'), (13.80, .35, 'fly'), (14.45, .35, 'fly'), (17.00, .55, 'vault'),
        (18.42, .45, 'zoom'), (20.76, .45, 'zoom'), (21.10, .5, 'fire'), (23.45, .4, 'zoom'), (24.93, .7, 'stop'),
        (25.90, .4, 'ping'), (26.30, .95, 'glass'), (28.64, .8, 'final')]
HO = [(o(s), k, kind) for s, k, kind in HITS]
GUNS = [(o(11.25), o(13.04)), (o(21.10), o(23.40))]      # sustained fire windows (micro shake)

# ---------- VO placement (output time) ----------
VO = [(0.15, 0), (o(6.12), 1), (o(15.32), 2), (o(18.25), 3)]
l4 = sf.info(f'{VOD}/l4.wav').duration
VO.append((TOTAL - l4 - .25, 4))
vo = np.zeros(int((DUR + 1) * 24000), np.float32)
for t0, i in VO:
    a, _ = sf.read(f'{VOD}/l{i}.wav', dtype='float32'); s = int(t0 * 24000); vo[s:s + len(a)] += a[:len(vo) - s]
sf.write(f'{OUT}/vo_raw.wav', vo, 24000)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{OUT}/vo_raw.wav', '-af',
    'highpass=f=70,acompressor=threshold=-18dB:ratio=2.5:attack=8:release=120,equalizer=f=3500:t=q:w=1.2:g=1.5',
    '-ar', '48000', f'{OUT}/vo.wav'], check=True)

# ---------- signs ----------
def sign(text, size=64, col=(200, 16, 40)):
    f = F(size); bb = f.getbbox(text); tw, th = bb[2] - bb[0], bb[3] - bb[1]
    pw, ph = tw + size, th + int(size * .7)
    s = Image.new('RGBA', (pw + 24, ph + 24), (0, 0, 0, 0)); d = ImageDraw.Draw(s)
    d.rounded_rectangle((12, 16, pw + 12, ph + 16), 18, fill=(0, 0, 0, 150))
    d.rounded_rectangle((6, 6, pw + 6, ph + 6), 18, fill=col + (255,), outline=(255, 255, 255, 255), width=6)
    d.text((6 + (pw - tw) / 2 - bb[0], 6 + (ph - th) / 2 - bb[1]), text, font=f, fill='white')
    return s
def word(text, size=130, fill=(255, 210, 63), stroke=11):
    f = F(size); bb = f.getbbox(text, stroke_width=stroke)
    s = Image.new('RGBA', (bb[2] - bb[0] + 20, bb[3] - bb[1] + 20), (0, 0, 0, 0))
    ImageDraw.Draw(s).text((10 - bb[0], 10 - bb[1]), text, font=f, fill=fill, stroke_width=stroke, stroke_fill='black')
    return s
def paste_pop(fr, el, x, y, age):
    if age < 0: return
    k = 1.0 if age > .18 else .55 + .55 * math.sin(age / .18 * math.pi / 2) - .1 * math.sin(age / .18 * math.pi)
    e = el.resize((max(1, int(el.width * k)), max(1, int(el.height * k))), Image.BICUBIC)
    fr.alpha_composite(e, (int(x - e.width / 2), int(y - e.height / 2)))
SIGNS = [(1.05, o(2.0), word('+1%'), 1520, 230),                     # "one percent"
         (o(6.55), o(8.45), sign('DAY 3,650', 78), 1430, 250)]      # "day three thousand six hundred fifty"

# ---------- per-frame render ----------
hsh = lambda x: (math.sin(x * 12.9898) * 43758.5453) % 1.0
YY, XX = np.mgrid[0:H, 0:W]
VIG = (1 - .28 * (((XX - W / 2) / (W / 2)) ** 2 + ((YY - H / 2) / (H / 2)) ** 2)).clip(.6, 1)[..., None].astype(np.float32)
def frame(ot):
    if ot >= TOTAL: return np.zeros((H, W, 3), np.uint8)
    k = max(i for i, x in enumerate(OUTT) if x <= ot); a, b, sp, z0, z1, _ = SEG[k]
    u = (ot - OUTT[k]) / ((b - a) / sp); src = a + (ot - OUTT[k]) * sp
    im = FR[min(NF - 1, int(round(src * FPS)))]
    z = z0 + (z1 - z0) * (u * u * (3 - 2 * u)); dx = dy = 0.0; flash = 0.0; ca = 0
    for ht, s, kind in HO:                        # impact: zoom punch + shake + flash + colour split
        d = ot - ht
        if 0 <= d < .45:
            e = math.exp(-d * 9)
            z *= 1 + .09 * s * e
            dx += (hsh(ot * 31 + ht) - .5) * 70 * s * e; dy += (hsh(ot * 17 + ht * 3) - .5) * 50 * s * e
            if s >= .5 and d < 2.5 / FPS: flash = max(flash, .85 * s)
            if d < .12: ca = max(ca, int(10 * s))
    for g0, g1 in GUNS:
        if g0 <= ot < g1: dx += (hsh(ot * 53) - .5) * 9; dy += (hsh(ot * 71) - .5) * 7
    # crop for zoom/shake from the 1280x720 source, then scale to 1080p
    cw, ch = SW / z, SH / z
    x0 = min(max(0, SW / 2 - cw / 2 + dx * SW / W), SW - cw); y0 = min(max(0, SH / 2 - ch / 2 + dy * SH / H), SH - ch)
    img = Image.fromarray(im).transform((W, H), Image.EXTENT, (x0, y0, x0 + cw, y0 + ch), Image.BICUBIC)
    for t0, t1, el, x, y in SIGNS:
        if t0 <= ot < t1:
            img = img.convert('RGBA'); paste_pop(img, el, x, y, ot - t0); img = img.convert('RGB')
    f = np.asarray(img).astype(np.float32)
    if ca: f[..., 0] = np.roll(f[..., 0], ca, 1); f[..., 2] = np.roll(f[..., 2], -ca, 1)
    f = f * VIG
    if flash: f = f * (1 - flash) + 255 * flash
    return f.clip(0, 255).astype(np.uint8)

json.dump(dict(total=TOTAL, dur=DUR, cuts=OUTT[1:], segs={s[5]: ot for s, ot in zip(SEG, OUTT)},
               hits=[dict(t=t, s=s, kind=k) for t, s, k in HO], guns=GUNS, vo=[dict(t=t, i=i) for t, i in VO]),
          open(f'{OUT}/events.json', 'w'), indent=1)
if len(sys.argv) > 4:                              # stills mode: edit_a.py A vo out t1 t2 ...  ('events' = json only)
    for tt in sys.argv[4:]:
        if tt != 'events': Image.fromarray(frame(float(tt))).save(f'{OUT}/still_{tt}.jpg', quality=88)
    sys.exit()
p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                      '-vf', 'eq=contrast=1.06:saturation=1.12,unsharp=5:5:0.5', '-c:v', 'libx264', '-preset', 'medium', '-crf', '17',
                      '-pix_fmt', 'yuv420p', f'{OUT}/video.mp4'], stdin=subprocess.PIPE)
n = int(round(DUR * FPS))
for i in range(n):
    p.stdin.write(frame(i / FPS).tobytes())
    if i % 120 == 0: print('frame', i, '/', n, flush=True)
p.stdin.close(); p.wait(); print('video ok', round(DUR, 2))
