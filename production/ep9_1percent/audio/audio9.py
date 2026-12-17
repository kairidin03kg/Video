"""EP9: music by scene mood + SFX synced to the film's shots/hits, mixed under the voice. All synthesized, no noise beds.
cd film && node ../audio/extract_film.js /tmp/film.json && python3 ../audio/audio9.py ../audio/full/lines.json ../audio/full/vo.wav /tmp/film.json out/music.wav"""
import sys, json, numpy as np, soundfile as sf, subprocess, os, tempfile
from scipy.signal import oaconvolve, butter, sosfilt
SR = 48000
lines_p, vo_p, film_p, out = sys.argv[1:5]
L = json.load(open(lines_p))['lines']; F = json.load(open(film_p))
END = 563.4; N = int((END + 3) * SR)
rng = np.random.default_rng(9)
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
def saw(f, t, k=14): return sum(np.sin(2 * np.pi * f * j * t) / j for j in range(1, k + 1) if f * j < 9000)
# ---------- instruments ----------
def pluck(f, d=.5, dec=7): t = tt(d); return (np.sin(2 * np.pi * f * t) + .45 * np.sin(4 * np.pi * f * t) * np.exp(-t * 4) + .15 * np.sin(6 * np.pi * f * t) * np.exp(-t * 9)) * np.exp(-t * dec) * env(len(t), .002, .05)
def piano(f, d=2.0):
    t = tt(d); s = np.sin(2 * np.pi * f * t) + .5 * np.sin(4 * np.pi * f * 1.001 * t) * np.exp(-t * 2.5) + .25 * np.sin(6 * np.pi * f * t) * np.exp(-t * 4) + .1 * np.sin(8 * np.pi * f * t) * np.exp(-t * 6)
    return s * np.exp(-t * 1.6) * env(len(t), .003, .3)
def bass(f, d, dec=1.5): t = tt(d); return (np.sin(2 * np.pi * f * t) + .35 * np.sin(4 * np.pi * f * t) + .1 * np.sin(6 * np.pi * f * t)) * np.exp(-t * dec) * env(len(t), .004, .06)
def kick(g=1): t = tt(.35); return np.sin(2 * np.pi * np.cumsum(45 + 110 * np.exp(-t * 28)) / SR) * np.exp(-t * 9) * g
def snare(): t = tt(.22); n = hp(rng.uniform(-1, 1, len(t)), 1500); return (n * .5 + np.sin(2 * np.pi * 190 * t) * .6 * np.exp(-t * 25)) * np.exp(-t * 18)
def clap(): t = tt(.2); n = hp(rng.uniform(-1, 1, len(t)), 1000); e = sum(np.exp(-np.maximum(0, t - k * .011) * 60) * (t >= k * .011) for k in range(3)); return n * e * .5
def hat(o=False): t = tt(.18 if o else .05); n = hp(rng.uniform(-1, 1, len(t)), 7000); return n * np.exp(-t * (18 if o else 90)) * .45
def tom(f=100): t = tt(.55); return np.sin(2 * np.pi * np.cumsum(f + 70 * np.exp(-t * 18)) / SR) * np.exp(-t * 6)
def pad(fs, d, a=.8, r=1.0, bright=1500):
    t = tt(d); s = sum(saw(f * dt, t, 8) for f in fs for dt in (0.997, 1.003)) / (2 * len(fs)); return lp(s, bright) * env(len(t), a, r)
def strings(fs, d, a=.4, r=.6, bright=2600):
    t = tt(d); vib = 1 + .0035 * np.sin(2 * np.pi * 5.3 * t)
    s = sum(saw(f * dt, t * vib, 10) for f in fs for dt in (0.996, 1.0, 1.004)) / (3 * len(fs)); return lp(s, bright) * env(len(t), a, r)
def stab(fs, d=.35): t = tt(d); s = sum(saw(f, t, 10) for f in fs) / len(fs); return lp(s, 3000) * np.exp(-t * 7) * env(len(t), .004, .08)
def glock(f, d=1.0): t = tt(d); return (np.sin(2 * np.pi * f * t) + .3 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 6)) * np.exp(-t * 4) * env(len(t), .001, .1)
def braam(root=38, d=2.6):
    t = tt(d); s = sum(saw(NOTE(m), t, 16) for m in (root, root + 7, root + 12)) / 3
    sw = np.exp(-t * 1.2); out = np.zeros_like(s)
    for k, c in enumerate(np.array_split(np.arange(len(t)), 12)): out[c] = lp(s, 300 + 2400 * sw[c[0]])[c]
    return out * env(len(t), .02, 1.2)
def riser(d=1.6): t = tt(d); f = 200 * 2 ** (3 * t / d); return sum(np.sin(2 * np.pi * np.cumsum(f * m) / SR) for m in (1, 1.5, 2)) / 3 * (t / d) ** 2.2 * env(len(t), .01, .03)
# ---------- moods by time ----------
MOODS = [(0, 'epic'), (12.9, 'sad'), (19.3, 'tense'), (48, 'calm'), (57, 'drive'), (117, 'epic'), (137.5, 'sad'), (153.3, 'drive'), (165, 'tense'),
         (172, 'fight'), (194, 'calm'), (203.7, 'drive'), (227.7, 'dark'), (255, 'sad'), (261.9, 'tense'), (278.3, 'epic'), (292.7, 'tense'),
         (317.3, 'sad'), (342.6, 'tense'), (361.9, 'fight'), (386.5, 'epic'), (401.5, 'calm'), (405.7, 'epic'), (426.9, 'sad'), (449, 'tense'),
         (470.9, 'epic'), (476.8, 'calm'), (492.3, 'drive'), (508.8, 'sad'), (517.9, 'calm'), (525, 'sad'), (545, 'end')]
DM = [[50, 53, 57], [46, 50, 53], [48, 52, 55], [45, 49, 52]]      # Dm Bb C A
AMp = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]]     # Am F C G
CM = [[48, 52, 55], [55, 59, 62], [57, 60, 64], [53, 57, 60]]      # C G Am F
SADP = [[57, 60, 64], [52, 55, 59], [53, 57, 60], [48, 52, 55]]    # Am Em F C
END_P = [[53, 57, 60], [48, 52, 55], [57, 60, 64], [55, 59, 62]]   # F C Am G
GAIN = {'epic': 1.0, 'fight': 1.0, 'tense': .75, 'drive': .7, 'calm': .6, 'sad': .7, 'dark': .7, 'end': .75}
mus = np.zeros((N, 2), np.float32)
def render(t0, t1, m):
    d = t1 - t0 + 1.4; b = np.zeros((int(d * SR) + SR, 2), np.float32)
    A = lambda s, t, g=1, pan=0: put(b, s, t, g, pan)
    if m == 'epic':
        beat = 60 / 90; nb = int(d / beat) + 1
        for k in range(nb):
            t = k * beat; ch = DM[(k // 4) % 4]
            if k % 4 == 0:
                A(strings([NOTE(n) for n in ch] + [NOTE(ch[0] + 12)], beat * 4.1, .3, .5), t, .34)
                A(bass(NOTE(ch[0] - 24), beat * 4, 1.0), t, .7); A(kick(1.3), t, .8)
                if k % 16 == 0: A(braam(ch[0] - 12, 3.0), t, .35)
            if k % 4 == 2: A(snare(), t, .45); A(clap(), t, .3)
            for j in range(4): A(pluck(NOTE(ch[(j + k) % 3] + 12), .25, 12), t + j * beat / 4, .12, -.4 + .25 * j)
            if k % 8 == 7: [A(tom(90 - 12 * j), t + j * beat / 4, .45, -.3 + .2 * j) for j in range(4)]
            A(hat(), t + beat / 2, .12, .35)
    elif m == 'fight':
        beat = 60 / 150; nb = int(d / beat) + 1
        for k in range(nb):
            t = k * beat; ch = DM[(k // 8) % 4]
            for j in range(2): A(bass(NOTE(ch[0] - 24), beat / 2, 6), t + j * beat / 2, .6)
            if k % 2 == 0: A(kick(1.2), t, .75)
            else: A(snare(), t, .5); A(clap(), t, .2)
            if k % 4 == 3: A(kick(.9), t + beat / 2, .45)
            A(hat(), t + beat / 2, .16, .35); A(hat(), t, .08, -.35)
            if k % 8 == 0: A(strings([NOTE(n + 12) for n in ch], beat * 8, .05, .4, 3200), t, .22); A(stab([NOTE(n) for n in ch]), t, .3)
            if k % 8 == 6: A(stab([NOTE(n) for n in ch]), t + beat / 2, .25)
            if k % 16 == 15: [A(tom(110 - 15 * j), t + j * beat / 4, .5, -.3 + .2 * j) for j in range(4)]
            if k % 32 == 0: A(braam(ch[0] - 12, 2.4), t, .25)
    elif m == 'tense':
        beat = 60 / 100; nb = int(d / beat) + 1
        A(pad([NOTE(38), NOTE(45), NOTE(50)], d, 1.5, 1.2, 700), 0, .5)
        for k in range(nb):
            t = k * beat
            for j in range(2): A(bass(NOTE(38), beat / 2, 7), t + j * beat / 2, .45)
            if k % 8 == 0: A(kick(1.4), t, .6); A(strings([NOTE(74), NOTE(75)], beat * 7.5, 1.5, 1.5, 4000), t, .06, .4)
            if k % 4 == 2: A(pluck(NOTE(62 + (k // 4) % 2), .4, 8), t, .1, -.3)
    elif m == 'dark':
        beat = 60 / 76; nb = int(d / beat) + 1
        for k in range(nb):
            t = k * beat; ch = SADP[(k // 4) % 4]
            if k % 4 == 0: A(pad([NOTE(n - 12) for n in ch], beat * 4.3, 1.0, 1.0, 900), t, .4); A(bass(NOTE(ch[0] - 24), beat * 4, .9), t, .45); A(kick(1.0), t, .35)
            A(piano(NOTE(ch[k % 3]), 2.2), t, .14, -.2 + .1 * (k % 4))
    elif m == 'sad':
        beat = 60 / 70; nb = int(d / beat) + 1
        for k in range(nb):
            t = k * beat; ch = SADP[(k // 4) % 4]
            if k % 4 == 0: A(strings([NOTE(n) for n in ch], beat * 4.3, 1.0, 1.0, 1800), t, .22); A(bass(NOTE(ch[0] - 24), beat * 4, .8), t, .35)
            A(piano(NOTE(ch[k % 3] + 12), 2.4), t, .2, -.2 + .1 * (k % 4))
            if k % 4 == 2: A(piano(NOTE(ch[2] + 24), 2.4), t + beat / 2, .1, .3)
    elif m in ('calm', 'drive', 'end'):
        bpm = {'calm': 88, 'drive': 112, 'end': 96}[m]; beat = 60 / bpm; nb = int(d / beat) + 1; prog = END_P if m == 'end' else CM
        for k in range(nb):
            t = k * beat; ch = prog[(k // 4) % 4]
            if k % 4 == 0: A(pad([NOTE(n) for n in ch], beat * 4.2, .6, .8, 1400), t, .25); A(bass(NOTE(ch[0] - 24), beat * 4, 1.2), t, .45)
            if m == 'calm':
                A(piano(NOTE(ch[k % 3] + 12), 1.8), t, .16, -.2 + .15 * (k % 3))
                if k % 2: A(glock(NOTE(ch[(k + 1) % 3] + 24)), t + beat / 2, .06, .3)
            else:
                for j in range(2): A(pluck(NOTE(ch[(j + k) % 3] + 12 * (1 + (j + k) % 2)), .3, 9), t + j * beat / 2, .13, -.3 + .6 * j)
                if m == 'drive':
                    if k % 2 == 0: A(kick(), t, .55)
                    else: A(clap(), t, .3)
                    A(hat(), t + beat / 2, .16, .3)
                else:
                    if k % 4 == 0: A(kick(.8), t, .4)
                    A(piano(NOTE(ch[k % 3] + 12), 2.0), t, .12)
                    if k % 4 == 0: A(strings([NOTE(n + 12) for n in ch], beat * 4.2, .6, .8, 2200), t, .12)
    fi_, fo = int(.4 * SR), int(1.4 * SR); e = np.ones(len(b)); e[:fi_] = np.linspace(0, 1, fi_); e[-fo:] = np.linspace(1, 0, fo)
    put(mus, b * e[:, None], t0, GAIN[m])
for i, (t0, m) in enumerate(MOODS):
    t1 = MOODS[i + 1][0] if i + 1 < len(MOODS) else END + 1
    render(t0, t1, m); print('  music', m, round(t0, 1), round(t1, 1), flush=True)
# reverb on music (decaying impulse, convolution only)
ir_t = tt(1.6); ir = np.stack([rng.standard_normal(len(ir_t)) * np.exp(-ir_t * 3.2) for _ in range(2)], 1) * .02
mus = mus + np.stack([oaconvolve(mus[:, c], ir[:, c])[:N] for c in range(2)], 1).astype(np.float32) * .6
# ---------- SFX ----------
fx = np.zeros((N, 2), np.float32)
def whoosh(d=.35, f0=300, f1=3500):
    n = int(d * SR); w = rng.uniform(-1, 1, n); out = np.zeros(n)
    for c in np.array_split(np.arange(n), 16): fc = f0 + (f1 - f0) * c[0] / n; out[c] = sosfilt(butter(2, [fc * .5, min(fc * 1.5, 20000)], 'band', fs=SR, output='sos'), w)[c]
    return out * np.sin(np.linspace(0, np.pi, n)) ** 2 * 2.5
WH = [whoosh(.3), whoosh(.45, 200, 2200), whoosh(.7, 150, 1500)]
def boom(g=1): t = tt(1.4); return (np.sin(2 * np.pi * np.cumsum(32 + 90 * np.exp(-t * 14)) / SR) * np.exp(-t * 3.2) + lp(rng.uniform(-1, 1, len(t)), 900) * np.exp(-t * 18) * .8) * g
def thud(): t = tt(.45); return np.sin(2 * np.pi * np.cumsum(48 + 80 * np.exp(-t * 25)) / SR) * np.exp(-t * 9) + lp(rng.uniform(-1, 1, len(t)), 2500) * np.exp(-t * 45) * .35
def crack(): t = tt(.45); n = hp(rng.uniform(-1, 1, len(t)), 1200); return n * np.exp(-t * 22) * (1 + .6 * (np.sin(2 * np.pi * 37 * t) > 0)) * .7 + thud() [:len(t)] * .3
def clang(): t = tt(1.0); return sum(np.sin(2 * np.pi * f * t) * np.exp(-t * dk) for f, dk in ((523, 5), (1187, 7), (1870, 9), (2793, 12))) / 3 * env(len(t), .001, .2)
def twang(f): t = tt(.6); return np.sin(2 * np.pi * np.cumsum(f * (1 + .5 * np.exp(-t * 20))) / SR) * np.exp(-t * 8) * .6
def pop(): t = tt(.12); return np.sin(2 * np.pi * np.cumsum(400 + 900 * t / .12) / SR) * np.exp(-t * 30) * .6
def tick(): t = tt(.03); return np.sin(2 * np.pi * 2200 * t) * np.exp(-t * 120) * .5
def beep(): t = tt(.12); return np.sin(2 * np.pi * 1000 * t) * env(len(t), .005, .02) * .4
def splat(): t = tt(.3); return lp(rng.uniform(-1, 1, len(t)), 1800) * np.exp(-t * 20) * .9 + np.sin(2 * np.pi * np.cumsum(220 - 150 * t / .3) / SR) * np.exp(-t * 15) * .4
def rumble(d): t = tt(d); return (np.sin(2 * np.pi * 36 * t) + .6 * np.sin(2 * np.pi * 51 * t)) * (.6 + .4 * np.sin(2 * np.pi * 7 * t)) * env(len(t), .3, .5) * .5
def whoosh_long(d): return np.interp(np.linspace(0, len(WH[2]) - 1, int(d * SR)), np.arange(len(WH[2])), WH[2])
def swell(d=2.0): t = tt(d); return sum(np.sin(2 * np.pi * NOTE(m) * t) for m in (74, 77, 81, 86)) / 4 * (t / d) ** 2 * env(len(t), .01, .25)
shots = F['shots']
for k, s in enumerate(shots):
    t0 = s['t0']; t1 = shots[k + 1]['t0'] if k + 1 < len(shots) else END; d = t1 - t0; fxs = s['fx']
    if k: put(fx, WH[0], t0 - .14, .07 if s['set'] in ('bedroom', 'kitchen', 'samroom', 'cemetery') else .12, rng.uniform(-.4, .4))
    sa = (s['shakeAt'] or 0) if s['shakeAt'] is not None else .1
    if 'shake3' in fxs: put(fx, riser(1.2), t0 + sa - 1.2, .25); put(fx, boom(1.2), t0 + sa, .9); put(fx, braam(38, 2.2), t0 + sa, .3); put(fx, crack(), t0 + sa, .5)
    elif 'shake2' in fxs: put(fx, boom(.9), t0 + sa, .65); put(fx, thud(), t0 + sa, .5)
    elif 'shake' in fxs: put(fx, thud(), t0 + sa, .6)
    if 'flash' in fxs: put(fx, crack(), t0 + (s['flashAt'] or 0), .5)
    if 'rumble' in fxs: put(fx, rumble(min(d, 6)), t0, .35)
    if 'speed' in fxs: put(fx, whoosh_long(min(d, 1.6)), t0, .45)
    if 'rewind' in fxs: put(fx, riser(min(d, 2.5))[::-1].copy(), t0, .3)
    if s['set'] == 'samroom': [put(fx, beep(), t0 + .3 + j * 1.0, .18, .4) for j in range(int(d))]
for h in F['hits']:
    a = h['amp']
    if a >= 60: put(fx, riser(1.4), h['t'] - 1.4, .3); put(fx, boom(1.3), h['t'], 1.0); put(fx, braam(38, 2.6), h['t'], .35)
    elif a >= 30: put(fx, boom(1.0), h['t'], .7); put(fx, thud(), h['t'], .4)
    else: put(fx, thud(), h['t'], .45)
for w in F['words']: put(fx, pop(), w['t'], .22, rng.uniform(-.3, .3))
for g in F['tags']: [put(fx, tick(), g['t'] + j * .035, .25) for j in range(5)]
# hand-placed moments (times from lines.json)
LS = {l['i']: l['start'] for l in L}
for j in range(14): put(fx, twang(300 + 40 * (j % 7)), 280.606 + j * .012, .35, rng.uniform(-.7, .7))   # 40 cables snap
put(fx, clang(), LS[51] + .2, .5)                       # pipe bends on arm
for t in (498.222, 500.48, 501.568, 502.606): put(fx, splat(), t, .7)  # eggs
for j in range(8): put(fx, tick(), LS[139] + .3 + j * .5, .35)  # 3:00 clock
put(fx, swell(2.5), LS[146] - 2.4, .35); put(fx, swell(2.0), LS[165] - .2, .25); put(fx, swell(2.0), LS[158] + .5, .25)
put(fx, swell(2.5), LS[119] - .5, .25)
# ---------- mix ----------
tmp = tempfile.mkdtemp(); mp, fp = os.path.join(tmp, 'm.wav'), os.path.join(tmp, 'f.wav')
mus /= max(1e-6, np.abs(mus).max()); sf.write(mp, mus * .9, SR); fx /= max(1e-6, np.abs(fx).max()); sf.write(fp, fx * .9, SR)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', vo_p, '-i', mp, '-i', fp, '-filter_complex',
  '[0]aformat=channel_layouts=stereo,aresample=48000,apad=pad_dur=10,asplit=3[v][sc][sc2];[1]volume=0.22[m];[m][sc]sidechaincompress=threshold=0.015:ratio=8:attack=10:release=380[md];'
  '[2]volume=0.42[f0];[f0][sc2]sidechaincompress=threshold=0.03:ratio=3:attack=5:release=250[f];[v][md][f]amix=inputs=3:normalize=0:duration=longest,atrim=0:%.2f,afade=t=out:st=%.2f:d=1.5,loudnorm=I=-14:TP=-1.5:LRA=11' % (END, END - 1.5),
  '-ar', '48000', '-c:a', 'pcm_s16le', out], check=True)
print('mix ok', out, END)
