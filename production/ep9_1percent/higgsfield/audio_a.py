"""EP9 Higgsfield clip A (edited cut): synthesized score + SFX synced to events.json from edit_a.py, mixed under the VO.
No noise beds. python3 audio_a.py <events.json> <vo.wav> <out.wav>"""
import sys, json, numpy as np, soundfile as sf, subprocess, os, tempfile
from scipy.signal import oaconvolve, butter, sosfilt
SR = 48000
ev_p, vo_p, out = sys.argv[1:4]
E = json.load(open(ev_p)); S = E['segs']; TOTAL = E['total']; END = E['dur']; N = int((END + 2) * SR)
rng = np.random.default_rng(7)
tt = lambda d: np.arange(int(d * SR)) / SR
def env(n, a=.005, r=.1):
    e = np.ones(n); na, nr = min(n, int(a * SR)), min(n, int(r * SR))
    if na: e[:na] = np.linspace(0, 1, na)
    if nr: e[-nr:] *= np.linspace(1, 0, nr) ** 2
    return e
def put(b, s, t, g=1.0, pan=0.0):
    i = int(t * SR); s = np.asarray(s, np.float32)
    if s.ndim == 1: s = np.stack([s * (1 - max(0, pan)), s * (1 + min(0, pan))], 1)
    if i < 0: s = s[-i:]; i = 0
    n = min(len(s), len(b) - i)
    if n > 0: b[i:i + n] += s[:n] * g
NOTE = lambda m: 440 * 2 ** ((m - 69) / 12)
def lp(x, fc, o=2): return sosfilt(butter(o, fc, 'low', fs=SR, output='sos'), x)
def hp(x, fc, o=2): return sosfilt(butter(o, fc, 'high', fs=SR, output='sos'), x)
def bp(x, lo, hi, o=2): return sosfilt(butter(o, [lo, hi], 'band', fs=SR, output='sos'), x)
def saw(f, t, k=14): return sum(np.sin(2 * np.pi * f * j * t) / j for j in range(1, k + 1) if f * j < 9000)
noise = lambda n: rng.uniform(-1, 1, n)
# ---------- instruments ----------
def pluck(f, d=.5, dec=7): t = tt(d); return (np.sin(2 * np.pi * f * t) + .45 * np.sin(4 * np.pi * f * t) * np.exp(-t * 4)) * np.exp(-t * dec) * env(len(t), .002, .05)
def bass(f, d, dec=1.5): t = tt(d); return (np.sin(2 * np.pi * f * t) + .35 * np.sin(4 * np.pi * f * t) + .1 * np.sin(6 * np.pi * f * t)) * np.exp(-t * dec) * env(len(t), .004, .06)
def kick(g=1): t = tt(.35); return np.sin(2 * np.pi * np.cumsum(45 + 110 * np.exp(-t * 28)) / SR) * np.exp(-t * 9) * g
def snare(): t = tt(.22); n = hp(noise(len(t)), 1500); return (n * .5 + np.sin(2 * np.pi * 190 * t) * .6 * np.exp(-t * 25)) * np.exp(-t * 18)
def clap(): t = tt(.2); n = hp(noise(len(t)), 1000); e = sum(np.exp(-np.maximum(0, t - k * .011) * 60) * (t >= k * .011) for k in range(3)); return n * e * .5
def hat(o=False): t = tt(.18 if o else .05); return hp(noise(len(t)), 7000) * np.exp(-t * (18 if o else 90)) * .45
def tom(f=100): t = tt(.55); return np.sin(2 * np.pi * np.cumsum(f + 70 * np.exp(-t * 18)) / SR) * np.exp(-t * 6)
def strings(fs, d, a=.4, r=.6, bright=2600):
    t = tt(d); vib = 1 + .0035 * np.sin(2 * np.pi * 5.3 * t)
    s = sum(saw(f * dt, t * vib, 10) for f in fs for dt in (0.996, 1.0, 1.004)) / (3 * len(fs)); return lp(s, bright) * env(len(t), a, r)
def pad(fs, d, a=.8, r=1.0, bright=1500): t = tt(d); return lp(sum(saw(f, t, 8) for f in fs) / len(fs), bright) * env(len(t), a, r)
def stab(fs, d=.35): t = tt(d); s = sum(saw(f, t, 10) for f in fs) / len(fs); return lp(s, 3000) * np.exp(-t * 7) * env(len(t), .004, .08)
def braam(root=38, d=2.6):
    t = tt(d); s = sum(saw(NOTE(m), t, 16) for m in (root, root + 7, root + 12)) / 3
    sw = np.exp(-t * 1.2); out = np.zeros_like(s)
    for c in np.array_split(np.arange(len(t)), 12): out[c] = lp(s, 300 + 2400 * sw[c[0]])[c]
    return out * env(len(t), .02, 1.2)
def riser(d=1.6): t = tt(d); f = 200 * 2 ** (3 * t / d); return sum(np.sin(2 * np.pi * np.cumsum(f * m) / SR) for m in (1, 1.5, 2)) / 3 * (t / d) ** 2.2 * env(len(t), .01, .03)
DM = [[50, 53, 57], [46, 50, 53], [48, 52, 55], [45, 49, 52]]      # Dm Bb C A
# ---------- score ----------
mus = np.zeros((N, 2), np.float32)
def render(t0, t1, m, fi=.02, fo=.25, gain=1.0):
    d = t1 - t0 + fo; b = np.zeros((int(d * SR) + SR, 2), np.float32)
    A = lambda s, t, g=1, pan=0: put(b, s, t, g, pan)
    if m == 'intro':                      # pulse + riser into the robot landing
        beat = 60 / 150
        for k in range(int(d / beat) + 1):
            t = k * beat
            for j in range(2): A(bass(NOTE(38), beat / 2, 7), t + j * beat / 2, .35 + .25 * t / d)
            A(hat(), t + beat / 2, .1, .3)
        A(riser(t1 - t0), 0, .3)
    elif m in ('fight', 'fight2'):
        beat = 60 / (150 if m == 'fight' else 160)
        for k in range(int(d / beat) + 1):
            t = k * beat; ch = DM[(k // 8) % 4]
            for j in range(2): A(bass(NOTE(ch[0] - 24), beat / 2, 6), t + j * beat / 2, .6)
            if k % 2 == 0: A(kick(1.2), t, .75)
            else: A(snare(), t, .5); A(clap(), t, .2)
            if k % 4 == 3: A(kick(.9), t + beat / 2, .45)
            A(hat(), t + beat / 2, .16, .35); A(hat(), t, .08, -.35)
            if k % 8 == 0: A(strings([NOTE(n + 12) for n in ch], beat * 8, .05, .4, 3200), t, .24); A(stab([NOTE(n) for n in ch]), t, .3)
            if k % 8 == 6: A(stab([NOTE(n) for n in ch]), t + beat / 2, .25)
            if k % 16 == 15: [A(tom(110 - 15 * j), t + j * beat / 4, .5, -.3 + .2 * j) for j in range(4)]
            if m == 'fight2': [A(pluck(NOTE(ch[(j + k) % 3] + 24), .2, 14), t + j * beat / 4, .1, -.4 + .25 * j) for j in range(4)]
    elif m == 'tense':
        beat = 60 / 100
        A(pad([NOTE(38), NOTE(45), NOTE(50)], d, 1.0, 1.0, 700), 0, .5)
        for k in range(int(d / beat) + 1):
            t = k * beat
            for j in range(2): A(bass(NOTE(38), beat / 2, 7), t + j * beat / 2, .45)
            if k % 4 == 0: A(kick(1.4), t, .55)
            if k % 2 == 1: A(pluck(NOTE(62 + (k // 4) % 2), .4, 8), t, .1, -.3)
        A(strings([NOTE(74), NOTE(75)], d, 1.5, 1.0, 4000), 0, .07, .4)
        A(riser(min(1.6, d)), d - fo - min(1.6, d), .25)
    elif m == 'epic':
        beat = 60 / 90
        for k in range(int(d / beat) + 1):
            t = k * beat; ch = DM[(k // 4) % 4]
            if k % 4 == 0:
                A(strings([NOTE(n) for n in ch] + [NOTE(ch[0] + 12)], beat * 4.1, .1, .5), t, .4)
                A(bass(NOTE(ch[0] - 24), beat * 4, 1.0), t, .7); A(kick(1.3), t, .8)
            if k % 4 == 2: A(snare(), t, .45); A(clap(), t, .3)
            for j in range(4): A(pluck(NOTE(ch[(j + k) % 3] + 12), .25, 12), t + j * beat / 4, .13, -.4 + .25 * j)
            A(hat(), t + beat / 2, .12, .35)
    n = len(b); e = np.ones(n); a_, r_ = int(fi * SR), int(fo * SR)
    if a_: e[:a_] = np.linspace(0, 1, a_)
    stop = min(n, int((t1 - t0) * SR) + r_); e[stop - r_:stop] = np.linspace(1, 0, r_); e[stop:] = 0
    put(mus, b * e[:, None], t0, gain)
land = [h['t'] for h in E['hits'] if h['kind'] == 'land'][0]
glass = [h['t'] for h in E['hits'] if h['kind'] == 'glass'][0]
render(0, land, 'intro', .3, .05, .9)
render(land, S['alarm'], 'fight', .005, .5)
render(S['alarm'], S['run-bullets'], 'tense', .3, .2, .8)
render(S['run-bullets'], S['bullet-time'], 'fight2', .005, .08)
render(glass, TOTAL + .9, 'epic', .005, .9)
put(mus, braam(38, 3.0), S['vault'] + .1, .4); put(mus, braam(38, 3.2), glass, .45); put(mus, braam(33, 3.5), TOTAL - 2.2, .4)
ir_t = tt(1.6); ir = np.stack([rng.standard_normal(len(ir_t)) * np.exp(-ir_t * 3.2) for _ in range(2)], 1) * .02
mus = mus + np.stack([oaconvolve(mus[:, c], ir[:, c])[:N] for c in range(2)], 1).astype(np.float32) * .6
# ---------- SFX ----------
fx = np.zeros((N, 2), np.float32)
def whoosh(d=.35, f0=300, f1=3500):
    t = tt(d); n = noise(len(t)); fc = f0 * (f1 / f0) ** (t / d); out = np.zeros_like(n); y = 0.0
    a = np.exp(-2 * np.pi * fc / SR)
    for i in range(len(n)): y = a[i] * y + (1 - a[i]) * n[i]; out[i] = y
    return hp(out, 150) * np.sin(np.pi * t / d) ** 1.5 * 3
WH = [whoosh(.3), whoosh(.45, 200, 2200), whoosh(.25, 900, 6000)]
def boom(g=1): t = tt(1.6); return (np.sin(2 * np.pi * np.cumsum(32 + 90 * np.exp(-t * 14)) / SR) * np.exp(-t * 3.0) + lp(noise(len(t)), 900) * np.exp(-t * 16) * .8) * g
def thud(): t = tt(.45); return np.sin(2 * np.pi * np.cumsum(48 + 80 * np.exp(-t * 25)) / SR) * np.exp(-t * 9) + lp(noise(len(t)), 2500) * np.exp(-t * 45) * .35
def crack(): t = tt(.45); n = hp(noise(len(t)), 1200); return n * np.exp(-t * 22) * .7 + thud()[:len(t)] * .3
def clang(k=1.0): t = tt(1.2); return sum(np.sin(2 * np.pi * f * k * t) * np.exp(-t * dk) for f, dk in ((311, 4), (743, 6), (1187, 8), (1870, 11))) / 3 * env(len(t), .001, .2)
def gunshot(): t = tt(.2); return hp(noise(len(t)), 700) * np.exp(-t * 38) * .8 + np.sin(2 * np.pi * np.cumsum(110 + 220 * np.exp(-t * 60)) / SR) * np.exp(-t * 22) * .7
def glass_shatter():
    t = tt(1.4); s = hp(noise(len(t)), 3000) * np.exp(-t * 7) * .5
    for _ in range(70):
        st = rng.uniform(0, .9); f = rng.uniform(2500, 9000); tt2 = np.maximum(0, t - st)
        s += np.sin(2 * np.pi * f * tt2) * np.exp(-tt2 * rng.uniform(18, 40)) * (t >= st) * rng.uniform(.05, .18)
    return s
def ping(): t = tt(.6); return (np.sin(2 * np.pi * 3100 * t) + .4 * np.sin(2 * np.pi * 7400 * t) * np.exp(-t * 15)) * np.exp(-t * 7) * .5
def timestop():
    t = tt(1.1); f = 900 * (60 / 900) ** (t / 1.1)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 1.5) * .6 + riser(1.1)[::-1] * .5
def heart(): return kick(1.0)[:int(.3 * SR)] * .9
def siren(d):
    t = tt(d); f = np.where((t // .38) % 2 == 0, 740, 990); ph = 2 * np.pi * np.cumsum(f) / SR
    return (np.sin(ph) + .25 * np.sin(3 * ph)) * env(len(t), .05, .3) * .35
def beep(f): t = tt(.07); return np.sin(2 * np.pi * f * t) * env(len(t), .003, .02) * .4
def step(): t = tt(.12); return bp(noise(len(t)), 600, 4000) * np.exp(-t * 35) * .5
# cut whooshes (skip cuts that already carry a hit)
for c in E['cuts']:
    if not any(abs(c - h['t']) < .15 for h in E['hits']): put(fx, WH[0], c - .14, .12, rng.uniform(-.4, .4))
# footsteps in the snow while running
for k in range(11): put(fx, step(), .1 + k * .18, .35, (-1) ** k * .15)
for h in E['hits']:
    t, s, k = h['t'], h['s'], h['kind']
    if k == 'land': put(fx, riser(1.4), t - 1.4, .3); put(fx, boom(1.3), t, 1.0); put(fx, crack(), t, .5)
    elif k == 'swing': put(fx, WH[1], t - .1, .7)
    elif k == 'grab': put(fx, clang(), t, .45); put(fx, thud(), t, .6); put(fx, crack(), t, .3)
    elif k == 'crack': put(fx, crack(), t, .6); put(fx, thud(), t, .35)
    elif k == 'wall':
        put(fx, boom(1.1), t, .95); put(fx, crack(), t, .6)
        for j in range(6): put(fx, thud(), t + .12 + j * rng.uniform(.06, .14), .25, rng.uniform(-.6, .6))
    elif k == 'smoke': put(fx, boom(.8), t, .6); put(fx, WH[1], t, .4)
    elif k == 'fly': put(fx, thud(), t, .45); put(fx, WH[0], t - .1, .3, rng.uniform(-.5, .5))
    elif k == 'vault': put(fx, clang(.5), t, .5); put(fx, boom(.7), t, .5)
    elif k == 'zoom': put(fx, WH[2][::-1].copy(), t - .25, .4)
    elif k == 'stop': put(fx, timestop(), t, .8); put(fx, heart(), t + .35, .7); put(fx, heart(), t + .85, .6)
    elif k == 'ping': put(fx, ping(), t, .6)
    elif k == 'glass': put(fx, glass_shatter(), t, 1.0); put(fx, boom(1.0), t, .6)
    elif k == 'final': put(fx, boom(1.3), t, .9); put(fx, crack(), t, .4)
for g0, g1 in E['guns']:
    t = g0
    while t < g1:
        put(fx, gunshot(), t, rng.uniform(.25, .45), rng.uniform(-.7, .7)); t += rng.uniform(.06, .11)
        if rng.random() < .15: put(fx, WH[2], t, .25, rng.uniform(-.8, .8))
put(fx, siren(S['eye'] - S['alarm']), S['alarm'], .5, -.2)
n_b = 14
for j in range(n_b): put(fx, beep(1100 + 90 * j), S['lasers'] + 1.6 * (1 - (1 - j / n_b) ** 1.7), .5, .2)
put(fx, boom(1.4), TOTAL, .6)                                      # cut to black
# ---------- mix ----------
tmp = tempfile.mkdtemp(); mp, fp = os.path.join(tmp, 'm.wav'), os.path.join(tmp, 'f.wav')
mus /= max(1e-6, np.abs(mus).max()); sf.write(mp, mus * .9, SR); fx /= max(1e-6, np.abs(fx).max()); sf.write(fp, fx * .9, SR)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', vo_p, '-i', mp, '-i', fp, '-filter_complex',
  '[0]aformat=channel_layouts=stereo,aresample=48000,apad=pad_dur=10,volume=1.6,asplit=3[v][sc][sc2];[1]volume=0.26[m];[m][sc]sidechaincompress=threshold=0.015:ratio=8:attack=10:release=350[md];'
  '[2]volume=0.50[f0];[f0][sc2]sidechaincompress=threshold=0.02:ratio=4:attack=5:release=250[f];[v][md][f]amix=inputs=3:normalize=0:duration=longest,atrim=0:%.2f,afade=t=out:st=%.2f:d=0.6,loudnorm=I=-14:TP=-1.5:LRA=11' % (END, END - .6),
  '-ar', '48000', '-c:a', 'pcm_s16le', out], check=True)
print('mix ok', out, round(END, 2))
