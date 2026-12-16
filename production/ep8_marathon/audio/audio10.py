"""EP8 10 мин: музыка по разделам + SFX по кадрам timeline + сведение с голосом. Всё синтезировано, без шумовых подложек.
python3 audio10.py timeline.json out10/vo.wav out10/mix.m4a"""
import sys, json, re, numpy as np, soundfile as sf, subprocess, os
SR = 48000
lines_p, vo_p, out = sys.argv[1:4]
TL = json.load(open(lines_p)); SH = TL['shots']; L = TL['lines']
END = TL['duration']; N = int(END * SR) + SR
for i, l in enumerate(L): l['next'] = L[i + 1]['start'] if i + 1 < len(L) else END
rng = np.random.default_rng(6)
tt = lambda d: np.arange(int(d * SR)) / SR
def env(n, a=.005, r=.1):
    e = np.ones(n); na, nr = min(n, int(a * SR)), min(n, int(r * SR))
    if na: e[:na] = np.linspace(0, 1, na)
    if nr: e[-nr:] *= np.linspace(1, 0, nr) ** 2
    return e
def add(b, s, t, g=1.0, pan=0.0):
    i = int(t * SR); s = np.asarray(s, np.float32)
    if s.ndim == 1: s = np.stack([s * (1 - max(0, pan)), s * (1 + min(0, pan))], 1)
    if i < 0: s = s[-i:]; i = 0
    n = min(len(s), N - i)
    if n > 0: b[i:i + n] += s[:n] * g
NOTE = lambda m: 440 * 2 ** ((m - 69) / 12)
def pl(f, d=.6, dec=6): t = tt(d); return (np.sin(2 * np.pi * f * t) + .4 * np.sin(4 * np.pi * f * t) + .15 * np.sin(6 * np.pi * f * t)) * np.exp(-t * dec) * env(len(t), .002, .05)
def piano(f, d=1.5): t = tt(d); return (np.sin(2 * np.pi * f * t) + .5 * np.sin(4 * np.pi * f * t) * np.exp(-t * 3) + .2 * np.sin(6 * np.pi * f * t) * np.exp(-t * 5)) * np.exp(-t * 2.2) * env(len(t), .003, .2)
def bass(f, d): t = tt(d); return (np.sin(2 * np.pi * f * t) + .3 * np.sin(4 * np.pi * f * t)) * np.exp(-t * 1.8) * env(len(t), .004, .05)
def kick(): t = tt(.3); return np.sin(2 * np.pi * (48 + 95 * np.exp(-t * 30)) * t) * np.exp(-t * 12)
def snare(): t = tt(.2); return (rng.uniform(-1, 1, len(t)) * .55 + np.sin(2 * np.pi * 185 * t) * .5) * np.exp(-t * 20)
def hat(): t = tt(.05); n = np.diff(rng.uniform(-1, 1, len(t)), prepend=0); return n * np.exp(-t * 80) * .5
def tom(f=110): t = tt(.5); return np.sin(2 * np.pi * (f + 60 * np.exp(-t * 20)) * t) * np.exp(-t * 7)
def pad(fs, d, a=.6, r=.8): t = tt(d); s = sum(np.sin(2 * np.pi * f * t) + .35 * np.sin(2 * np.pi * f * 2.004 * t) + .2 * np.sin(2 * np.pi * f * .998 * t) for f in fs) / len(fs); return s * env(len(t), a, r)
def glock(f, d=.8): t = tt(d); return (np.sin(2 * np.pi * f * t) + .3 * np.sin(2 * np.pi * f * 2.76 * t)) * np.exp(-t * 5)
def strings(fs, d):
    t = tt(d); vib = 1 + .004 * np.sin(2 * np.pi * 5.2 * t); s = sum(np.sign(np.sin(2 * np.pi * f * vib * t)) * .25 + np.sin(2 * np.pi * f * vib * t) for f in fs) / len(fs)
    k = 40; s = np.convolve(s, np.ones(k) / k, 'same'); return s * env(len(t), .35, .5)
# ---------- настроения ----------
SAD7 = next((x['start'] for x in L if 'day seven' in x['text'].lower()), 1e9)
def mood(l):
    sec = l['sec']
    if sec == 'DAYS 2-7' and l['start'] >= SAD7 - 0.1: return 'sad'
    return {'COLD OPEN': 'epic', 'DAY 0': 'calm', 'DAY 1': 'sad', 'DAYS 2-7': 'calm', 'DAYS 8-30': 'tense', 'DAYS 31-100': 'drive', 'DAYS 100-200': 'drive',
            'DAYS 200-300': 'tense', 'DAYS 300-364': 'drive', 'DAY 365': 'epic', 'DAY 366': 'end'}.get(sec, 'calm')
segs = []
for l in L:
    m = mood(l)
    if segs and segs[-1][2] == m: segs[-1][1] = l['next']
    else: segs.append([l['start'], l['next'], m])
# поглотить слишком короткие сегменты
i = 1
while i < len(segs):
    if segs[i][1] - segs[i][0] < 4.0: segs[i - 1][1] = segs[i][1]; segs.pop(i)
    else: i += 1
segs[0][0] = 0
mus = np.zeros((N, 2), np.float32)
AM = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]]        # Am F C G
CM = [[48, 52, 55], [57, 60, 64], [53, 57, 60], [55, 59, 62]]        # C Am F G
SADP = [[57, 60, 64], [52, 55, 59], [53, 57, 60], [52, 56, 59]]      # Am Em F E
def render(t0, t1, m):
    d = t1 - t0 + 1.2; b = np.zeros((int(d * SR) + SR, 2), np.float32)
    def A(s, t, g=1, pan=0):
        i = int(t * SR); s = np.asarray(s, np.float32); s = np.stack([s * (1 - max(0, pan)), s * (1 + min(0, pan))], 1); n = min(len(s), len(b) - i)
        if n > 0: b[i:i + n] += s[:n] * g
    if m in ('epic', 'drive', 'end'):
        bpm = {'epic': 128, 'drive': 116, 'end': 104}[m]; beat = 60 / bpm; prog = AM if m == 'epic' else CM; nb = int(d / beat)
        for k in range(nb):
            t = k * beat; ch = prog[(k // 4) % 4]
            if k % 4 == 0:
                A(strings([NOTE(n) for n in ch], beat * 4.1), t, .22 if m != 'drive' else .12)
                A(bass(NOTE(ch[0] - 24), beat * 3.8), t, .55)
            for j in range(2 if m == 'end' else 4):
                n = ch[(j + k) % 3] + 12 * ((j + k) % 2); A(pl(NOTE(n), .3, 9), t + j * beat / (2 if m == 'end' else 4), .11, -.3 + .2 * j)
            if m == 'epic':
                A(kick(), t, .6);
                if k % 2: A(snare(), t, .3)
                if k % 4 == 3: A(tom(90), t + beat / 2, .35)
                A(hat(), t + beat / 2, .2, .3)
            elif m == 'drive':
                if k % 2 == 0: A(kick(), t, .5)
                else: A(snare(), t, .2)
                A(hat(), t + beat / 2, .22, .3)
            else:
                if k % 4 == 0: A(kick(), t, .4)
                if k % 2 == 0: A(glock(NOTE([76, 79, 81, 84][(k // 2) % 4]), 1.0), t, .1, .2)
    elif m == 'tense':
        A(pad([NOTE(45), NOTE(46.0), NOTE(52)], d, 1.0, 1.0), 0, .35)
        for k in range(int(d / .85)): A(kick(), k * .85, .45); A(kick(), k * .85 + .22, .25)
        for k in range(int(d / 2.5)): A(strings([NOTE(69 + (k % 2))], 2.4), k * 2.5, .06, .4)
    elif m == 'sad':
        beat = 60 / 72; nb = int(d / beat)
        for k in range(nb):
            t = k * beat; ch = SADP[(k // 4) % 4]
            if k % 4 == 0: A(pad([NOTE(n) for n in ch], beat * 4.2, .8, .9), t, .22); A(bass(NOTE(ch[0] - 24), beat * 4), t, .35)
            A(piano(NOTE(ch[k % 3] + 12), 2.0), t, .16, -.2 + .1 * (k % 4))
            if k % 4 == 2: A(piano(NOTE(ch[2] + 24), 2.2), t + beat / 2, .1, .3)
    else:  # calm / rain
        beat = 60 / 88; nb = int(d / beat); prog = CM if m == 'calm' else SADP
        for k in range(nb):
            t = k * beat; ch = prog[(k // 4) % 4]
            if k % 4 == 0: A(pad([NOTE(n) for n in ch], beat * 4.2, .7, .9), t, .2); A(bass(NOTE(ch[0] - 24), beat * 3.9), t, .3)
            for j in range(2): A(glock(NOTE(ch[(k + j) % 3] + 24), .9), t + j * beat / 2, .07, -.3 + .6 * j)
            if m == 'calm' and k % 2 == 0: A(pl(NOTE(ch[k % 3] + 12), .5, 7), t, .1)
    e = np.ones(len(b)); fi_, fo = int(.5 * SR), int(1.2 * SR); e[:fi_] = np.linspace(0, 1, fi_); e[-fo:] = np.linspace(1, 0, fo)
    add(mus, b * e[:, None], t0, 1.0)
for t0, t1, m in segs: render(t0, t1, m)
# ---------- SFX ----------
fx = np.zeros((N, 2), np.float32)
def whoosh(d=.3, f0=300, f1=3000):
    n = int(d * SR); w = rng.uniform(-1, 1, n); out = np.zeros(n); a = 0
    for i in range(n): c = min(.99, 2 * np.pi * (f0 + (f1 - f0) * i / n) / SR); a += c * (w[i] - a); out[i] = a
    return out * np.sin(np.linspace(0, np.pi, n)) ** 2
WH = [whoosh(.28), whoosh(.4, 200, 1800), whoosh(.6, 150, 1200)]
def thud(): t = tt(.4); return np.sin(2 * np.pi * (45 + 80 * np.exp(-t * 25)) * t) * np.exp(-t * 9) + rng.uniform(-1, 1, len(t)) * np.exp(-t * 40) * .3
def bang(): t = tt(.7); return (rng.uniform(-1, 1, len(t)) * np.exp(-t * 14) + np.sin(2 * np.pi * 60 * t) * np.exp(-t * 6)) * 1.1
def pop(): t = tt(.12); return np.sin(2 * np.pi * (500 + 900 * t / .12) * t) * np.exp(-t * 30) * .6
def ding(): return sum(glock(NOTE(m), 1.4) for m in [88, 95]) * .5
def tick(): t = tt(.04); return np.sin(2 * np.pi * 1800 * t) * np.exp(-t * 90) * .5
def stamp(): t = tt(.25); return np.sin(2 * np.pi * (90 + 60 * np.exp(-t * 30)) * t) * np.exp(-t * 16) + rng.uniform(-1, 1, len(t)) * np.exp(-t * 60) * .4
def whistle(d=1.6): t = tt(d); vib = 1 + .006 * np.sin(2 * np.pi * 6 * t); s = sum(np.sin(2 * np.pi * f * vib * t) for f in [523, 659, 784]) / 3; return s * env(len(t), .08, .4) * .7
def clack(): t = tt(.06); return (np.sin(2 * np.pi * 220 * t) * .5 + rng.uniform(-1, 1, len(t)) * .3) * np.exp(-t * 70)
def beep(): t = tt(.12); return np.sin(2 * np.pi * 1300 * t) * env(len(t), .005, .02) * .5
def growl(d=1.4): t = tt(d); f = 55 + 8 * np.sin(2 * np.pi * 3 * t); s = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)); s = np.convolve(s, np.ones(60) / 60, 'same'); return s * env(len(t), .2, .5) * .5
def swell(d=2.0): t = tt(d); return sum(np.sin(2 * np.pi * NOTE(m) * t) for m in [72, 76, 79, 84]) / 4 * (t / d) ** 2 * env(len(t), .01, .3)
def grunt(): t = tt(.25); return np.sin(2 * np.pi * (140 - 50 * t / .25) * t) * env(len(t), .02, .1) * .4
def hb(): t = tt(.35); return np.sin(2 * np.pi * (55 + 40 * np.exp(-t * 30)) * t) * np.exp(-t * 10)
HZ = {'walk': .95, 'limp': .8, 'jog': 1.7, 'run': 2.4, 'sprint': 3.1, 'fall': 2.4}
prev_day = None
for i, sh in enumerate(SH):
    p, s0, s1 = sh['p'], sh['t0'], sh['t1']; d = s1 - s0; fxs = (p.get('fx') or '').split(','); tm = p.get('tmpl')
    first = not p.get('cut')
    if first and sh['idx'] == 0: add(fx, WH[0], s0 - .1, .1, rng.uniform(-.4, .4))
    elif first: add(fx, WH[0], s0 - .08, .06, rng.uniform(-.4, .4))
    if sh['day'] != prev_day and prev_day is not None and tm not in ('sci', 'stat', 'phone'): add(fx, stamp(), s0 + .05, .45)
    if sh['day'] != prev_day: prev_day = sh['day']
    if tm == 'run':
        pace = p.get('pace', 'run'); per = 1 / (2 * HZ.get(pace, 2.4)); g = .22 if p.get('cam') == 'feet' else .1
        if p.get('cam') in ('wide', 'top'): g *= .5
        if 'slow' in fxs: per /= .35
        [add(fx, clack(), s0 + k * per, g, (-.3 if k % 2 else .3)) for k in range(int(d / per))]
        if pace == 'fall': add(fx, thud(), s0 + min(d * .45, .6), .7); add(fx, grunt(), s0 + .2, .5)
    if 'flash' in fxs and first: add(fx, bang(), s0, .4); add(fx, swell(1.2), s0, .3)
    if 'shake' in fxs and first: add(fx, thud(), s0 + .05, .55)
    if 'confetti' in fxs and first: add(fx, ding(), s0 + .2, .3); [add(fx, pop(), s0 + .3 + k * .23, .15, rng.uniform(-.6, .6)) for k in range(6)]
    if 'slow' in fxs and first: add(fx, WH[2], s0, .3)
    if tm == 'stat': add(fx, pop(), s0 + .05, .5); [add(fx, tick(), s0 + .15 + k * .09, .3) for k in range(min(10, int(d / .09)))]
    if tm == 'sci':
        add(fx, pop(), s0 + .15, .4); k = p.get('kind')
        if k in ('heart', 'hr', 'hr44'): bpm = 190 if 'ninety' in sh['text'] else 60 if k != 'hr44' else 44; [add(fx, hb(), s0 + j * 60 / bpm, .5) for j in range(int(d * bpm / 60))]
        if k in ('calories', 'burger', 'steps', 'clock', 'map', 'sweat', 'shoe'): [add(fx, tick(), s0 + .2 + j * .1, .22) for j in range(int(min(d, 2.0) / .1))]
        if k in ('toenail', 'ankle', 'bones', 'knee', 'blood'): add(fx, thud(), s0 + d * .6, .4)
        if k == 'chicken': [add(fx, beep(), s0 + .4 + j * .18, .25) for j in range(4)]
    if tm == 'phone': add(fx, beep(), s0 + .3, .35); [add(fx, pop(), s0 + .6 + j * .3, .12, rng.uniform(-.5, .5)) for j in range(int(d / .3) - 1)]
    if tm == 'stand':
        cast = p.get('cast') or ''
        if 'whistle' in cast and first: add(fx, whistle(1.2), s0 + .3, .3)
        if 'bus:leave' in cast and first: add(fx, growl(min(2.5, d)), s0, .5)
        if 'door' == p.get('set') and 'coach:stand' in cast and first and sh['idx'] == 0: [add(fx, thud(), s0 + .2 + j * .28, .45) for j in range(3)]  # стук в дверь
        if 'laugh' in cast and first: [add(fx, pop(), s0 + .2 + j * .15, .1, rng.uniform(-.7, .7)) for j in range(8)]
TMP = '/tmp/claude-0/s/308439081350/scratchpad/ep10'; os.makedirs(TMP, exist_ok=True)
mp = TMP + '/music.wav'; fp = TMP + '/fx.wav'
mus /= max(1e-6, np.abs(mus).max()); sf.write(mp, mus * .9, SR); sf.write(fp, fx, SR)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', vo_p, '-i', mp, '-i', fp, '-filter_complex',
  '[0]aformat=channel_layouts=stereo,apad=pad_dur=20,asplit=2[v][sc];[1]volume=0.36[m];[m][sc]sidechaincompress=threshold=0.03:ratio=5:attack=15:release=400[md];'
  '[v][md][2]amix=inputs=3:normalize=0:duration=longest,atrim=0:%.2f,loudnorm=I=-14:TP=-1.5:LRA=11' % END, '-ar', '48000', '-c:a', 'aac', '-b:a', '192k', out], check=True)
print('segments', [(round(a), round(b), m) for a, b, m in segs]); print('mix ok', END)
