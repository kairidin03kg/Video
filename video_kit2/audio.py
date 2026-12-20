# python3 -I video_kit2/audio.py → mix.wav (голос + синтезированные эффекты + музыка)
import json, re, subprocess, os, math
import numpy as np
D = os.path.dirname(os.path.abspath(__file__)); SR = 48000; DUR = 60.0; N = int(SR * DUR)
rng = np.random.default_rng(11)
vo = np.zeros(N); sfx = np.zeros(N); mus = np.zeros(N); amb = np.zeros(N)

def load(p):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout
    return np.frombuffer(raw, np.float32).astype(np.float64)
def put(buf, t, x, g=1.0):
    i = int(t * SR); j = min(N, i + len(x))
    if 0 <= i < N and j > i: buf[i:j] += x[:j - i] * g
def env(n, a=.003, d=.1): t = np.arange(n) / SR; return np.minimum(1, t / a) * np.exp(-t / d)
def lp(x, k):  # однополюсный ФНЧ (векторно через lfilter-подобный цикл по блокам)
    y = np.empty_like(x); acc = 0.0
    for i in range(len(x)): acc += k * (x[i] - acc); y[i] = acc
    return y
def hp(x, k): return x - lp(x, k)
noise = lambda n: rng.standard_normal(n)
def tone(f0, f1, dur, d=None, kind='sin'):
    n = int(SR * dur); f = np.geomspace(max(f0, 1), max(f1, 1), n); ph = 2 * np.pi * np.cumsum(f) / SR
    w = np.sin(ph) if kind == 'sin' else (2 * (ph / (2 * np.pi) % 1) - 1)
    return w * (env(n, .002, d) if d else np.ones(n))
def thump(f0=110, f1=40, dur=.4, d=.1): return tone(f0, f1, dur, d)
def whoosh(dur=.25, k=.2):
    n = int(SR * dur); t = np.arange(n) / SR; return lp(noise(n), k) * np.sin(np.pi * t / dur) ** 2
def hit(s=1.0):
    x = thump(140, 50, .35, .06 + .06 * s); n = int(SR * .07); x[:n] += lp(noise(n), .5) * env(n, .001, .015) * .9; return x * (.6 + .4 * s)
def big_hit():
    x = thump(120, 28, 1.6, .4) * 1.4; n = int(SR * .4); x[:n] += lp(noise(n), .5) * env(n, .001, .06) * 1.2
    m = metal(1.2) * .4; x[:len(m)] += m; return x
def metal(dur=.8):
    n = int(SR * dur); t = np.arange(n) / SR
    return sum(np.sin(2 * np.pi * f * t) * np.exp(-t / (dur / (1 + k))) for k, f in enumerate([1270, 1870, 2630, 3410])) * .25
def beep(f=1800, dur=.12): n = int(SR * dur); t = np.arange(n) / SR; return np.sign(np.sin(2 * np.pi * f * t)) * .25 * np.minimum(1, (dur - t) / .02) * np.minimum(1, t / .005)
def servo(f0, f1, dur): x = tone(f0, f1, dur, None, 'saw') * .25 + tone(f0 * 2, f1 * 2, dur, None, 'sin') * .2; n = len(x); return x * np.minimum(1, np.arange(n) / (SR * .05)) * np.minimum(1, (n - np.arange(n)) / (SR * .08))
def chime(f0, f1, dur): return tone(f0, f1, dur, dur / 3)
def step(): return thump(90, 50, .1, .025) * .5 + np.pad(lp(noise(int(SR * .02)), .6) * env(int(SR * .02), .001, .006) * .2, (0, int(SR * .08)))
def pop(): return thump(400, 150, .08, .02) * .8
def boing(): return tone(300, 90, .45, .15) * .9 + tone(600, 180, .45, .1) * .3
def crash(dur=1.5): n = int(SR * dur); return lp(noise(n), .35) * env(n, .003, .35)
def glass(): n = int(SR * .7); t = np.arange(n) / SR; return hp(noise(n), .3) * env(n, .001, .12) * .6 + sum(np.sin(2 * np.pi * f * t) * np.exp(-t / .2) for f in [3100, 4200, 5300, 6900]) * .08

# ---- голос (тайминги как в scene.js)
VO = [.45, 3.35, 7.15, 8.3, 11.95, 15.4, 18.1, 21.7, 25.9, 28.3, 32.5, 37.3, 39.6, 43.35, 45.4, 47.75, 53.7, 56.7]
for i, t0 in enumerate(VO): put(vo, t0, load(os.path.join(D, 'vo', f'vo_{i}.wav')))

# ---- эффекты
E = []
E += [(.05, servo(80, 160, .3), .4), (.25, whoosh(.2, .3), .5), (.42, big_hit(), 1.0), (.42, crash(.8), .4), (.22, whoosh(.35, .25), .4)]
E += [(.92, servo(120, 125, .5) * .6, .5), (.95, beep(900, .08), .3)]
E += [(2.55, whoosh(.45, .35), .8), (2.47, whoosh(.2, .2), .3)]
E += [(5.35, thump(80, 40, .7, .2), .9), (5.35, hp(noise(int(SR * .4)), .2) * env(int(SR * .4), .001, .1), .35)]
# перемотка: щебет плёнки
n = int(SR * .8); tt = np.arange(n) / SR; rw = np.sin(2 * np.pi * np.cumsum(900 + 700 * np.sin(2 * np.pi * 9 * tt)) / SR) * .25 + lp(noise(n), .4) * .2
E += [(6.2, rw * np.minimum(1, tt / .05) * np.minimum(1, (.8 - tt) / .1), .7)]
E += [(11.05, servo(60, 400, .5), .6), (11.4, thump(200, 80, .2, .05), .5), (11.05, beep(1200, .06), .3), (11.25, beep(1200, .06), .3)]
for b in [12.7, 18.55, 19.85, 20.4, 43.55, 45.55]: E += [(b, beep(1500, .09), .35), (b + .1, tone(2400, 1200, .25, .08), .25)]
E += [(12.95, whoosh(.18, .4), .6), (13.12, hit(1.6), 1.0), (13.15, whoosh(.6, .2), .45), (13.87, thump(70, 35, .5, .15), 1.0), (13.9, lp(noise(int(SR * .5)), .15) * np.linspace(1, 0, int(SR * .5)), .35)]
for k in range(5): E += [(14.75 + k * .23, chime(1500 + 300 * (k % 2), 2100, .16), .1)]
E += [(19.75, chime(880, 1760, .35), .25), (20.6, whoosh(.18, .45), .7), (20.75, big_hit(), .8)]
E += [(21.55, whoosh(.5, .15), .3), (23.3, lp(noise(int(SR * .15)), .2) * env(int(SR * .15), .01, .05), .4)]
E += [(28.72, beep(2000, .08), .3), (28.86, pop(), .7), (29.1, boing(), .9), (29.1, hit(.6), .5), (29.55, pop() * .5, .5), (29.9, pop() * .4, .4)]
for b in [30.45, 31.05, 31.65, 37.35, 37.7, 38.0, 38.3, 38.6, 38.9]: E += [(b, beep(2000, .06), .25), (b + .14, pop(), .6), (b + .2, whoosh(.18, .5), .35)]
for i in range(9): h = 32.6 + i * .3 + (.08 if i % 3 == 2 else 0); E += [(h - .03, whoosh(.1, .4), .2), (h + .07, hit(.7), .8)]
E += [(34.0, crash(2.5) * .8 + thump(60, 30, 2.5, .8), .6)]
E += [(42.5, servo(70, 220, .8), .5), (44.0, whoosh(.25, .3), .5), (44.3, big_hit(), 1.0), (44.3, crash(.9), .5)]
E += [(46.12, whoosh(.3, .45), .8), (46.05, whoosh(.2, .25), .4), (48.45, whoosh(.5, .3), .6)]
n = int(SR * 1.25); tt = np.arange(n) / SR; riser = lp(noise(n), .06) * (tt / tt[-1]) ** 2 + tone(150, 1200, 1.25) * (tt / tt[-1]) ** 3 * .3
E += [(48.35, riser, .45), (49.6, big_hit(), 1.2), (49.6, glass(), .8), (49.62, crash(1.0), .4)]
E += [(50.7, servo(300, 40, 1.3), .5), (52.0, big_hit(), 1.1), (52.0, crash(2.5), .8)]
for k, dt in enumerate([.1, .25, .45, .7]): E += [(52.0 + dt, thump(180 - 30 * k, 60, .3, .06), .5)]
E += [(13.6, whoosh(.3, .3), .3)]
# шаги: коридоры (ходьба) и бег
for t0, t1, f in [(7.0, 10.6, .95), (39.4, 42.4, .9)]:
    k = 0
    while True:
        ts = t0 + (k + .5) / (2 * f)
        if ts >= t1: break
        E.append((ts, step(), .55)); k += 1
for t0, t1 in [(25.6, 28.2), (35.4, 37.2)]:
    k = 0
    while True:
        ts = t0 + (k + .5) / (2 * 1.55)
        if ts >= t1: break
        E.append((ts, step() * 1.2, .7)); k += 1
for t, x, g in E: put(sfx, t, x, g)

# ---- эмбиент: дождь, ветер, гул арены
def bed(t0, t1, k, g):
    n = int(SR * (t1 - t0)); x = lp(noise(n), k); e = np.minimum(1, np.arange(n) / (SR * .15)) * np.minimum(1, (n - np.arange(n)) / (SR * .15)); put(amb, t0, x * e, g)
bed(32.4, 35.4, .5, .25); bed(25.6, 28.2, .04, .5); bed(35.4, 37.2, .05, .6)
for a, b in [(0, 6.2), (10.6, 25.6), (42.4, 60)]: bed(a, b, .01, .6)

# ---- музыка: 108 BPM, ля минор
bpm = 108; beat = 60 / bpm; bar = beat * 4
def pad(f, t0, dur, amp):
    n = int(SR * dur); t = np.arange(n) / SR
    w = sum(np.sin(2 * np.pi * f * m * (1 + dt) * t) / m for m, dt in [(1, 0), (1, .005), (2, -.003), (3, .002)])
    put(mus, t0, w * np.minimum(1, t / .3) * np.minimum(1, (dur - t) / .3) * amp)
def bass(f, t0, dur, amp): n = int(SR * dur); t = np.arange(n) / SR; put(mus, t0, (np.sin(2 * np.pi * f * t) + .35 * np.sin(4 * np.pi * f * t)) * np.minimum(1, t / .01) * np.exp(-t / .4) * amp)
def pluck(f, t0, amp): n = int(SR * .3); t = np.arange(n) / SR; put(mus, t0, (np.sin(2 * np.pi * f * t) + .5 * np.sin(4 * np.pi * f * t)) * np.exp(-t / .09) * amp)
kick = thump(130, 42, .35, .1)
def snare():
    x = lp(noise(int(SR * .18)), .7) * env(int(SR * .18), .001, .05); b = thump(220, 160, .1, .03) * .5; x[:len(b)] += b; return x
hat = lambda: hp(noise(int(SR * .04)), .5) * env(int(SR * .04), .001, .01)
Am, F, C, G, E_, Dm = 220.0, 174.61, 261.63, 196.0, 164.81, 146.83
minor = [(Am, [0, 3, 7]), (F, [0, 4, 7]), (C, [0, 4, 7]), (G, [0, 4, 7])]
tense = [(Am, [0, 3, 7]), (Dm, [0, 3, 7]), (E_, [0, 4, 7]), (Am, [0, 3, 7])]
major = [(C, [0, 4, 7]), (G, [0, 4, 7]), (Am, [0, 3, 7]), (F, [0, 4, 7])]
def section(t0, t1, prog, padA, bassA, drums, arp=False):
    t = t0; k = 0
    while t < t1 - .05:
        root, iv = prog[k % 4]; d = min(bar, t1 - t)
        for s in iv: pad(root * 2 ** (s / 12), t, d, padA)
        if bassA: bass(root / 2, t, min(d, beat * 2), bassA); bass(root / 2, t + beat * 2, max(.05, min(d - beat * 2, beat * 2)), bassA * .8)
        for b in range(4):
            tb = t + b * beat
            if tb >= t1: break
            if drums >= 1 and b % 2 == 0: put(mus, tb, kick, .7 * drums)
            if drums >= 2 and b % 2 == 1: put(mus, tb, snare(), .35)
            if drums >= 1.5: put(mus, tb + beat / 2, hat(), .12); put(mus, tb, hat(), .07)
            if drums >= 2.5: put(mus, tb + beat * .75, kick, .35)
            if arp:
                for q in range(4): pluck(root * 2 * 2 ** (iv[q % 3] / 12), tb + q * beat / 4, .05)
        t += bar; k += 1
section(0, 5.35, minor, .07, .25, 2.5)
section(7.0, 13.1, minor, .05, 0, 0)
section(14.6, 21.4, tense, .06, .15, 0)
section(21.4, 25.6, tense, .07, .22, 1)
section(25.6, 39.4, minor, .07, .28, 2.5, arp=True)
section(39.4, 43.4, tense, .07, .2, 1)
section(43.4, 48.35, tense, .07, .25, 2)
section(50.4, 53.4, tense, .05, .1, 0)
section(53.4, 60, major, .08, .18, 0, arp=True)
# сердцебиение в коридоре
for k in range(8): put(mus, 39.5 + k * .7, kick, .5); put(mus, 39.5 + k * .7 + .18, kick, .3)
for a, b in [(5.35, 6.2), (49.42, 49.6)]: mus[int(a * SR):int(b * SR)] *= 0.0
fade = np.ones(N); fi = int(58.6 * SR); fade[fi:] = np.linspace(1, 0, N - fi); mus *= fade; amb *= fade

# ---- микс: музыка и эмбиент проседают под голосом
w = int(SR * .2); ve = np.convolve(np.abs(vo), np.ones(w) / w, mode='same'); duck = 1 - .55 * np.clip(ve / (ve.max() * .12 + 1e-9), 0, 1)
mix = vo * 1.0 + sfx * .65 + (mus * .55 + amb * .12) * duck
mix /= np.abs(mix).max() / .9
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', 'loudnorm=I=-14:TP=-1:LRA=9', '-ar', str(SR), '-ac', '2', os.path.join(D, 'mix.wav')], input=mix.astype(np.float32).tobytes(), check=True)
print('ok')
