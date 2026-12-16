"""Музыка + SFX для ep5 (всё синтезировано, без шумовых подложек) и сведение с голосом.
python3 audio5.py <lines.json> <vo.wav> <out_mix.wav>"""
import sys, json, numpy as np, soundfile as sf, subprocess, os
from kokoro_onnx import Kokoro
from huggingface_hub import hf_hub_download
SR = 48000
lines_p, vo_p, out = sys.argv[1:4]
L = json.load(open(lines_p)); T = lambda i: L[i]['start']; END = L[-1]['end'] + 2.2
N = int(END * SR) + SR
rng = np.random.default_rng(5)
def buf(): return np.zeros((N, 2), np.float32)
def add(b, s, t, g=1.0, pan=0.0):
    i = int(t * SR); s = np.asarray(s, np.float32)
    if s.ndim == 1: s = np.stack([s * (1 - max(0, pan)), s * (1 + min(0, pan))], 1)
    n = min(len(s), N - i)
    if n > 0 and i >= 0: b[i:i + n] += s[:n] * g
def env(n, a=.005, r=.1):
    e = np.ones(n); na, nr = int(a * SR), int(r * SR)
    if na: e[:na] = np.linspace(0, 1, na)
    if nr: e[-nr:] *= np.linspace(1, 0, nr) ** 2
    return e
tt = lambda d: np.arange(int(d * SR)) / SR
# ---------- инструменты ----------
def pluck(f, d=.6, bright=.5):
    n = int(d * SR); p = max(2, int(SR / f)); x = rng.uniform(-1, 1, p); y = np.zeros(n)
    for i in range(n):
        y[i] = x[i % p]; x[i % p] = (x[i % p] + x[(i + 1) % p]) * (.5 * (.985 + bright * .013))
    return y * env(n, .002, .08)
def pluck_fast(f, d=.6):
    t = tt(d); return (np.sin(2 * np.pi * f * t) + .4 * np.sin(4 * np.pi * f * t) + .15 * np.sin(6 * np.pi * f * t)) * np.exp(-t * 6) * env(len(t), .002, .05)
def bass(f, d): t = tt(d); return (np.sin(2 * np.pi * f * t) + .3 * np.sin(4 * np.pi * f * t)) * np.exp(-t * 2.5) * env(len(t), .004, .05)
def kick(): t = tt(.28); return np.sin(2 * np.pi * (50 + 90 * np.exp(-t * 30)) * t) * np.exp(-t * 14)
def snare(): t = tt(.18); return (rng.uniform(-1, 1, len(t)) * .6 + np.sin(2 * np.pi * 190 * t) * .5) * np.exp(-t * 22)
def hat(): t = tt(.05); n = rng.uniform(-1, 1, len(t)); n = np.diff(n, prepend=0); return n * np.exp(-t * 80) * .5
def pad(fs, d): t = tt(d); s = sum(np.sin(2 * np.pi * f * t) + .3 * np.sin(2 * np.pi * f * 2.003 * t) for f in fs) / len(fs); return s * env(len(t), .4, .6)
def glock(f, d=.5): t = tt(d); return (np.sin(2 * np.pi * f * t) + .3 * np.sin(2 * np.pi * f * 2.76 * t)) * np.exp(-t * 7)
NOTE = lambda m: 440 * 2 ** ((m - 69) / 12)
# ---------- музыка ----------
mus = buf(); BPM = 118; beat = 60 / BPM
CH = [[48, 52, 55, 60], [43, 50, 55, 59], [45, 52, 57, 60], [41, 48, 53, 57]]   # C G Am F
SAD = [[45, 52, 57, 60], [41, 48, 53, 57], [48, 52, 55, 60], [43, 50, 55, 59]]
MEL = [72, 74, 76, 79, 76, 74, 72, 67, 69, 72, 74, 72, 69, 67, 65, 67]
cache = {}
def P(m, d=.5):
    k = (m, d)
    if k not in cache: cache[k] = pluck_fast(NOTE(m), d) * .5 + pluck(NOTE(m), d) * .5
    return cache[k]
def section(t0, t1, chords, drums=True, mel=True, level=1.0):
    nb = int((t1 - t0) / beat)
    for b in range(nb):
        t = t0 + b * beat; ch = chords[(b // 4) % 4]
        for j, m in enumerate([ch[1], ch[2], ch[3], ch[2]]):
            add(mus, P(m + 12 * (j == 2), .45), t + j * beat / 4, .16 * level, pan=-.3 + .2 * j)
        if b % 2 == 0: add(mus, bass(NOTE(ch[0] - 12), beat * 1.9), t, .5 * level)
        if drums:
            if b % 2 == 0: add(mus, kick(), t, .55 * level)
            else: add(mus, snare(), t, .25 * level)
            add(mus, hat(), t + beat / 2, .25 * level, pan=.3)
        if mel and b % 2 == 0: add(mus, glock(NOTE(MEL[(b // 2) % 16]), .6), t + beat * .02, .12 * level, pan=.2)
section(0, T(36), CH, True, True)
for i, b in enumerate(np.arange(T(36), T(41) - .2, beat * 4)):
    add(mus, pad([NOTE(m) for m in SAD[i % 4][1:]], beat * 4.2), b, .16)
    add(mus, bass(NOTE(SAD[i % 4][0] - 12), beat * 3.5), b, .35)
    for j in range(4): add(mus, glock(NOTE(SAD[i % 4][3] + 12 - j * 2), .9), b + j * beat, .05)
section(T(42), END, CH, True, True, .85)
# ---------- SFX ----------
fx = buf()
def whoosh(d=.3, f0=300, f1=3000):
    t = tt(d); n = rng.uniform(-1, 1, len(t)); y = np.zeros_like(n); f = np.linspace(f0, f1, len(t)); a = 0; z = 0.0
    for i in range(len(n)): k = min(.99, 2 * np.pi * f[i] / SR); z += k * (n[i] - z); y[i] = z
    return y * np.sin(np.pi * t / d) ** 2 * 1.6
def thud(): t = tt(.35); return np.sin(2 * np.pi * (45 + 80 * np.exp(-t * 25)) * t) * np.exp(-t * 10) + rng.uniform(-1, 1, len(t)) * np.exp(-t * 40) * .3
def snapfx():
    t = tt(.08); return rng.uniform(-1, 1, len(t)) * np.exp(-t * 120) * 1.2 + np.sin(2 * np.pi * 2400 * t) * np.exp(-t * 90) * .5
def chime(): return sum(glock(NOTE(m), 1.0) * .6 for m in [84, 88, 91, 96])
def rewindfx(d):
    t = tt(d); f = 900 + 700 * np.sin(2 * np.pi * 9 * t) + 1200 * t / d; ph = 2 * np.pi * np.cumsum(f) / SR
    return (np.sign(np.sin(ph)) * .25 + np.sin(ph * .5) * .4) * env(len(t), .02, .05) * .6
def bonk(): t = tt(.7); return (np.sin(2 * np.pi * (520 * np.exp(-t * 3)) * t) * np.exp(-t * 5) + np.sin(2 * np.pi * 1310 * t) * np.exp(-t * 18) * .5) * .8
def bang(): t = tt(.5); return (rng.uniform(-1, 1, len(t)) * np.exp(-t * 18) + np.sin(2 * np.pi * 70 * t) * np.exp(-t * 9)) * 1.2
def pop(): t = tt(.12); return np.sin(2 * np.pi * (500 + 900 * t / .12) * t) * np.exp(-t * 30) * .6
def ding(): return sum(glock(NOTE(m), 1.2) for m in [88, 95]) * .5
def stamp(): t = tt(.25); return np.sin(2 * np.pi * (90 + 60 * np.exp(-t * 30)) * t) * np.exp(-t * 16) + rng.uniform(-1, 1, len(t)) * np.exp(-t * 60) * .4
def cricket():
    out = np.zeros(int(1.0 * SR))
    for k in range(3):
        t = tt(.18); s = np.sin(2 * np.pi * 4300 * t) * (np.sin(2 * np.pi * 30 * t) > 0) * env(len(t), .01, .02) * .25; i = int(k * .3 * SR); out[i:i + len(s)] += s
    return out
def tick(): t = tt(.04); return np.sin(2 * np.pi * 1800 * t) * np.exp(-t * 90) * .5
def womp(): t = tt(1.0); return np.sin(2 * np.pi * np.cumsum(220 * np.exp(-t * 1.6)) / SR) * env(len(t), .01, .3) * .6
# смех (голоса Kokoro), слоями
k = Kokoro(hf_hub_download("fastrtc/kokoro-onnx", "kokoro-v1.0.onnx"), hf_hub_download("fastrtc/kokoro-onnx", "voices-v1.0.bin"))
def say(text, v, sp=1.0):
    a, sr = k.create(text, voice=v, speed=sp, lang="en-us"); idx = np.round(np.arange(0, len(a), sr / SR)).astype(int); return a[idx[idx < len(a)]]
crowd = np.zeros(int(2.2 * SR))
for j, (v, sp) in enumerate([("af_bella", 1.2), ("am_puck", 1.1), ("af_sarah", 1.3), ("am_echo", 1.15), ("bf_emma", 1.25), ("am_liam", 1.2), ("af_nicole", 1.3), ("bm_lewis", 1.1)]):
    s = say("Ha ha ha ha ha!", v, sp); o = int(rng.uniform(0, .25) * SR); n = min(len(s), len(crowd) - o); crowd[o:o + n] += s[:n] * rng.uniform(.5, .9)
coachlaugh = say("Ha! Ha ha ha ha ha!", "am_onyx", .95)
# ---------- раскладка событий ----------
starts = sorted(set([0] + [round(T(i), 3) for i in range(len(L))]))
for s0 in starts[1:]: add(fx, whoosh(.25), s0 - .12, .1, pan=rng.uniform(-.4, .4))
add(fx, whoosh(.4, 200, 1500), 1.1, .35); add(fx, thud(), T(1), .9)
add(fx, crowd, T(3) - .05, .55); add(fx, crowd, T(4) + 1.4, .25); add(fx, coachlaugh, T(4) + 1.4, .75)
for t0 in [T(5) + 1.15, T(12) + .25, T(19) + .3]: add(fx, snapfx(), t0, .9); add(fx, chime(), t0, .25)
add(fx, rewindfx(T(7) - T(6)), T(6), .5); add(fx, rewindfx(T(14) - T(13)), T(13), .5)
add(fx, rewindfx(.4), T(27) + .85, .4); add(fx, rewindfx(T(31) - T(30)), T(30), .45)
for i in range(3): add(fx, snapfx(), T(33 + i) + .22, .8); add(fx, rewindfx(.3), T(33 + i), .4)
add(fx, bonk(), T(11) + .62, .9); add(fx, bang(), T(18) + .75, .8)
for j in range(5): add(fx, whoosh(.3, 400, 2500), T(18) + 1.7 + j * .3, .25, pan=-.5 + j * .25)
add(fx, ding(), T(17), .5); add(fx, stamp(), T(28) + 1.6, .9); add(fx, cricket(), T(29) + 1.05, .7)
for t0 in [T(2), T(3), T(4) + .1, T(9), T(10) + .6, T(14), T(15), T(16), T(20), T(21), T(22), T(23), T(24), T(26), T(31) + .45, T(32), T(39) + .3, T(39) + .9, T(40), T(42), T(43)]:
    add(fx, pop(), t0, .35)
for i in range(5): add(fx, pop(), T(38) + i * .12, .25)
for i in range(11): add(fx, tick(), T(38) + .6 + i * 1.6 / 11, .5)
for i in range(6): add(fx, tick(), T(27) + i * .125 * 1.0, .3)
add(fx, snapfx(), T(40) + 1.45, .9); add(fx, womp(), T(41), .2)
# ---------- сведение ----------
os.makedirs('/tmp/claude-0/s/308439081350/scratchpad/ep5', exist_ok=True)
mp = '/tmp/claude-0/s/308439081350/scratchpad/ep5/music.wav'; fp = '/tmp/claude-0/s/308439081350/scratchpad/ep5/fx.wav'
mus /= max(1e-6, np.abs(mus).max()); sf.write(mp, mus * .9, SR); fx /= max(1, np.abs(fx).max()); sf.write(fp, fx, SR)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', vo_p, '-i', mp, '-i', fp, '-filter_complex',
  '[0]aformat=channel_layouts=stereo,apad=pad_dur=3,asplit=2[v][sc];[1]volume=0.32[m];[m][sc]sidechaincompress=threshold=0.03:ratio=6:attack=15:release=350[md];'
  '[v][md][2]amix=inputs=3:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', out], check=True)
print('mix ok', END)
