"""Музыка по настроению сцен + SFX для EP6 и сведение с голосом. Всё синтезировано, без шумовых подложек.
python3 audio6.py lines.json vo.wav out.m4a"""
import sys, json, re, numpy as np, soundfile as sf, subprocess, os
SR = 48000
lines_p, vo_p, out = sys.argv[1:4]
L = json.load(open(lines_p)); TAIL = 16.5
for i, l in enumerate(L): l['next'] = L[i + 1]['start'] if i + 1 < len(L) else l['end'] + TAIL
END = L[-1]['next']; N = int(END * SR) + SR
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
def mood(l):
    v, sec = l['vis'], l['sec']; ty = v.split()[0]
    if 'ХОЛОДНОЕ' in sec: return 'epic'
    if ty == 'tunnel': return 'tense'
    if ty == 'roof' and re.search(r'act=(fight|throw)|foe=1', v): return 'epic'
    if 'ФИНАЛ' in sec: return 'end' if ty in ('platform', 'card') else 'epic'
    if ty in ('gym',) or (ty == 'roof'): return 'drive'
    if 'ЦЕНА' in sec or 'АКТ 3' in sec: return 'sad'
    if ty == 'platform': return 'rain'
    return 'calm'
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
P_ = lambda v, k: (m.group(1) if (m := re.search(k + r'=([^\s]+)', v)) else None)
for l in L:
    v, s0, d = l['vis'], l['start'], l['next'] - l['start']; ty = v.split()[0]
    split = 1 if ty == 'card' else max(1, min(3, round(d / 2.1)))
    add(fx, WH[0], s0 - .12, .12, rng.uniform(-.4, .4))
    if ty == 'card': add(fx, pop(), s0 + .05, .35)
    if 'clock=' in v: add(fx, ding(), s0 + .05, .35); [add(fx, tick(), s0 + .35 + i * .07, .35) for i in range(10)]
    if ty in ('win', 'gym', 'roof') and P_(v, 's') != 'tunnel':
        for k in range(int(d / .9)): add(fx, clack(), s0 + k * .9, .1, -.2); add(fx, clack(), s0 + k * .9 + .14, .08, .2)
    if ty == 'tunnel':
        if 'eyes=1' in v: add(fx, growl(min(2.5, d)), s0 + .2, .5)
        if 'light=1' in v: add(fx, swell(min(2.2, d)), s0, .5)
        if l == next((q for q in L if q['vis'].startswith('tunnel')), None) or 'whistle' in l['text'].lower(): add(fx, whistle(), s0, .55)
    if 'act=arrive' in v and 'night' in v: add(fx, whistle(2.0), s0 + .2, .5); [add(fx, clack(), s0 + .4 + k * (.25 + k * .03), .25) for k in range(12)]
    if 'act=phone' in v: [add(fx, beep(), s0 + .4 + k * .5, .4) for k in range(3)]
    if 'kind=ticket ' in v + ' ' : add(fx, stamp(), s0 + 2.2, .9)
    if 'kind=ticket2' in v: add(fx, stamp(), s0 + 1.5, .9)
    if 'kind=sub' in v: add(fx, pop(), s0 + 1.4, .6); add(fx, ding(), s0 + 1.55, .4)
    if 'kind=black' in v: [add(fx, tick(), s0 + i * 1.2 / 14, .4) for i in range(14)]
    for j in range(split):
        a, sd = s0 + d * j / split, d / split
        if ty == 'roof':
            act = P_(v, 'act') or 'run'
            if act == 'fight': [add(fx, WH[1], a + (k * 2 * np.pi + np.pi / 2 - .6) / 4.2 * 0 + k * (2 * np.pi / 4.2) + .2, .3, .3) for k in range(int(sd * 4.2 / (2 * np.pi)) + 1)]
            if act == 'throw': add(fx, bang(), a, .8); add(fx, thud(), a + .05, .7)
            if act == 'fall': add(fx, thud(), a + .5, .8)
            if act == 'stand' and 'shake=1' in v and j == 0: add(fx, bang(), a, .9)
        if ty == 'gym':
            ex = P_(v, 'ex')
            if ex == 'punch': rate = 7 if 'fast=1' in v else 3.5; [add(fx, thud(), a + k / rate, .5, .3) for k in range(int(sd * rate) + 1)]
            if ex == 'heavywalk' and 'fall=1' in v: add(fx, thud(), a + sd * .45, .9); add(fx, bang(), a + sd * .45, .3)
            if ex == 'lift': [add(fx, grunt(), a + k / 1.1 + .4, .5) for k in range(int(sd * 1.1) + 1)]
            if ex == 'catch': add(fx, WH[0], a + sd * .5, .5); add(fx, pop(), a + sd * .56, .4)
            if ex == 'pushup' and 'fail=1' in v: add(fx, thud(), a + sd * .7, .7)
fxm = max(1, np.abs(fx).max()); fx /= fxm
os.makedirs('/tmp/claude-0/s/308439081350/scratchpad/ep6', exist_ok=True)
mp = '/tmp/claude-0/s/308439081350/scratchpad/ep6/music.wav'; fp = '/tmp/claude-0/s/308439081350/scratchpad/ep6/fx.wav'
mus /= max(1e-6, np.abs(mus).max()); sf.write(mp, mus * .9, SR); sf.write(fp, fx, SR)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', vo_p, '-i', mp, '-i', fp, '-filter_complex',
  '[0]aformat=channel_layouts=stereo,apad=pad_dur=20,asplit=2[v][sc];[1]volume=0.36[m];[m][sc]sidechaincompress=threshold=0.03:ratio=5:attack=15:release=400[md];'
  '[v][md][2]amix=inputs=3:normalize=0:duration=longest,atrim=0:%.2f,loudnorm=I=-14:TP=-1.5:LRA=11' % END, '-ar', '48000', '-c:a', 'aac', '-b:a', '192k', out], check=True)
print('segments', [(round(a), round(b), m) for a, b, m in segs]); print('mix ok', END)
