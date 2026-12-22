# python3 -I video_kit3/audio.py → mix.wav (голос + синтезированные эффекты + музыка)
import json, re, subprocess, os, math
import numpy as np
D = os.path.dirname(os.path.abspath(__file__)); SR = 48000; DUR = 30.0; N = int(SR * DUR)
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


def shimmer(dur, f0=2400):
    n = int(SR * dur); t = np.arange(n) / SR
    x = sum(np.sin(2 * np.pi * (f0 * m) * t + 3 * np.sin(2 * np.pi * (5 + m) * t)) / (m + 1) for m in [1, 1.5, 2.01, 3.02])
    return x * np.minimum(1, t / .05) * np.minimum(1, (dur - t) / .2) * .2
def ignite(f=880):  # прядь загорается: удар + звон вверх + блеск
    x = np.zeros(int(SR * 1.4)); a = chime(f, f * 2, .9); x[:len(a)] += a * .8; b = shimmer(1.4, f * 2.5); x[:len(b)] += b
    c = thump(160, 60, .3, .06); x[:len(c)] += c * .7; return x
def splat(): n = int(SR * .35); return lp(noise(n), .3) * env(n, .002, .07)
def chalk(): n = int(SR * .28); t = np.arange(n) / SR; return hp(noise(n), .25) * (.6 + .4 * np.sin(2 * np.pi * 38 * t)) * np.minimum(1, t / .02) * np.minimum(1, (.28 - t) / .05) * .5
def bird(t0):
    n = int(SR * .18); t = np.arange(n) / SR; put(amb, t0, np.sin(2 * np.pi * np.cumsum(3200 + 1400 * np.sin(2 * np.pi * 14 * t)) / SR) * np.sin(np.pi * t / .18) * .25)
def roar(dur):
    n = int(SR * dur); t = np.arange(n) / SR; w = (t / dur) ** 2; z = noise(n); return (lp(z, .02) * (1 - w) * 2 + lp(z, .25) * w) * (t / dur) ** 1.5 * 2
def tape(dur):
    n = int(SR * dur); tt = np.arange(n) / SR; return (np.sin(2 * np.pi * np.cumsum(900 + 700 * np.sin(2 * np.pi * 9 * tt)) / SR) * .25 + lp(noise(n), .4) * .2) * np.minimum(1, tt / .05) * np.minimum(1, (dur - tt) / .1)
def slowboom(): x = thump(70, 25, 2.2, .7) * 1.2; w = whoosh(1.6, .05)[::-1] * 1.5; x[:len(w)] += w; return x

# ---- голос: Кит от первого лица
VO = [.25, 3.05, 4.85, 7.6, 10.0, 12.1, 15.6, 17.95, 20.0, 20.8, 21.6, 25.7, 27.6]
for i, t0 in enumerate(VO): put(vo, t0, load(os.path.join(D, 'vo', f'vo_{i}.wav')))

E = []
# хук
E += [(0.0, servo(80, 170, .3), .4), (.25, whoosh(.25, .3), .6), (.12, whoosh(.4, .25), .5), (.45, big_hit(), 1.0), (.45, crash(.8), .4), (0, shimmer(3.0), .35)]
E += [(.8, thump(60, 40, .4, .2), .5), (1.5, slowboom(), .8), (1.62, whoosh(1.0, .08), .7), (2.55, whoosh(.4, .35), .7)]
E += [(3.0, thump(80, 40, .7, .2), .9), (3.0, hp(noise(int(SR * .4)), .2) * env(int(SR * .4), .001, .1), .35), (3.6, tape(.9), .7)]
# доска
for k, t0 in enumerate([6.0, 6.38, 6.76]): E += [(t0, chalk(), .5), (t0 + .25, chime(1300 + 200 * k, 2600, .3), .15)]
E += [(4.85, pop(), .3), (5.4, whoosh(.2, .4), .3)]
# зима
E += [(8.9, ignite(660), .8), (9.2, whoosh(.3, .3), .3), (10.0, whoosh(.5, .3), .6), (10.1, whoosh(.18, .45), .5), (10.42, splat(), .8)]
for k in range(4): E += [(10.95 + k * .12, pop() * .5, .25)]
# лето
for k in range(9): E.append((11.65 + (k + .5) / 3.2, step() * 1.2, .7))
E += [(12.5, ignite(784), .8), (13.25, thump(180, 70, .15, .04), .9), (13.3, whoosh(.55, .35), .7), (13.4, whoosh(.25, .4), .4)]
for k, dt in enumerate([.35, .7, .95, 1.1]): E += [(14.3 + dt, pop() * (.8 - .15 * k), .5)]
for b in [11.8, 12.3, 13.1, 14.6, 15.0]: bird(b)
# третья молчит
E += [(16.35, beep(3000, .03), .12), (16.5, beep(2600, .03), .1)]
# он
E += [(17.0, roar(.72), .9), (17.72, big_hit(), 1.4), (17.72, crash(2.2), .9), (17.72, thump(45, 25, 2.0, .9), 1.0)]
E += [(18.3, beep(1200, .05), .3), (18.38, beep(1200, .05), .3), (18.45, servo(60, 300, .5), .5), (19.0, servo(100, 105, .9) * .7, .4), (19.1, beep(800, .1), .25)]
# раз два три
for k, t0 in enumerate([20.0, 20.8, 21.6]): E += [(t0 - .02, ignite(660 * 2 ** (k * 4 / 12)), .9 + .1 * k), (t0 - .35, thump(60, 40, .3, .12), .6), (t0 - .17, thump(60, 40, .2, .08), .4)]
E += [(21.6, slowboom(), 1.0), (21.6, shimmer(4.5, 1800), .5)]
# вижу всё
E += [(22.3, slowboom(), .7), (22.5, whoosh(1.0, .06), .9), (22.35, whoosh(.6, .15), .4), (23.45, whoosh(.5, .3), .7)]
n = int(SR * .55); tt = np.arange(n) / SR; E += [(23.4, lp(noise(n), .06) * (tt / tt[-1]) ** 2 + tone(150, 1200, .55) * (tt / tt[-1]) ** 3 * .3, .5)]
E += [(23.95, big_hit(), 1.3), (23.95, glass(), .8), (23.95, metal(1.2), .5), (23.97, crash(1.0), .4)]
E += [(24.2, servo(300, 40, 1.3), .5), (24.5, hp(noise(int(SR * .5)), .3) * env(int(SR * .5), .001, .1), .3), (25.0, hp(noise(int(SR * .4)), .3) * env(int(SR * .4), .001, .08), .3), (24.9, thump(90, 40, .5, .15), .6)]
fc = lp(big_hit(), .15); E += [(26.0, fc, .9), (26.0, lp(crash(2.0), .1), .7)]
for t, x, g in E: put(sfx, t, x, g)

def bed(t0, t1, k, g):
    n = int(SR * (t1 - t0)); x = lp(noise(n), k); e = np.minimum(1, np.arange(n) / (SR * .15)) * np.minimum(1, (n - np.arange(n)) / (SR * .15)); put(amb, t0, x * e, g)
bed(7.4, 11.6, .015, .9); bed(15.3, 17.0, .01, .7); bed(0, 3.0, .01, .5); bed(17.7, 30, .008, .6)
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

section(0, 3.0, tense, .07, .25, 2.5)
section(4.5, 7.4, major, .05, .12, 0, arp=True)
section(7.4, 11.6, minor, .05, 0, 0, arp=True)
section(11.6, 15.3, major, .06, .25, 2, arp=True)
section(15.3, 17.0, minor, .06, .08, 0)
section(17.75, 19.9, tense, .07, .2, 0)
section(19.9, 22.3, tense, .05, .15, 0)
section(22.3, 25.6, tense, .08, .3, 2.5)
section(25.6, 30, major, .08, .18, 0, arp=True)
for a, b in [(3.0, 4.5), (17.68, 17.75), (23.9, 24.0)]: mus[int(a * SR):int(b * SR)] *= 0.0
fade = np.ones(N); fi = int(29.2 * SR); fade[fi:] = np.linspace(1, 0, N - fi); mus *= fade; amb *= fade

w = int(SR * .2); ve = np.convolve(np.abs(vo), np.ones(w) / w, mode='same'); duck = 1 - .55 * np.clip(ve / (ve.max() * .12 + 1e-9), 0, 1)
mix = vo * 1.15 + sfx * .6 + (mus * .55 + amb * .1) * duck
mix /= np.abs(mix).max() / .9
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', 'loudnorm=I=-14:TP=-1:LRA=9', '-ar', str(SR), '-ac', '2', os.path.join(D, 'mix.wav')], input=mix.astype(np.float32).tobytes(), check=True)
print('ok')
