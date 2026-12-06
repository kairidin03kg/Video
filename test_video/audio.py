#!/usr/bin/env python3
"""Собирает звук ролика: голос (по timeline.json), сгенерированную музыку и SFX.
python3 audio.py TIMELINE.json TTS_DIR OUT_DIR
"""
import json, subprocess, sys
import numpy as np

SR = 48000
TOTAL = 34.0
tl = json.load(open(sys.argv[1]))
tts_dir, out = sys.argv[2], sys.argv[3]
N = int(SR * TOTAL)
rng = np.random.default_rng(7)


def load(fn):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', fn, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'],
                         capture_output=True).stdout
    return np.frombuffer(raw, np.float32)


def put(buf, x, t, g=1.0):
    i = int(t * SR)
    j = min(len(buf), i + len(x))
    if j > i:
        buf[i:j] += x[:j - i] * g


def env(n, a=0.005, d=0.3):
    t = np.arange(n) / SR
    return np.minimum(1, t / a) * np.exp(-t / d)


def tone(f, dur, harm=(1, .5, .25, .12), decay=0.5, det=0.0):
    t = np.arange(int(dur * SR)) / SR
    s = sum(a * np.sin(2 * np.pi * f * (k + 1) * (1 + det) * t) * np.exp(-t * (k + 1) * 0.8 / decay)
            for k, a in enumerate(harm))
    return s * env(len(t), 0.004, decay * 1.5)


def midi(n):
    return 440 * 2 ** ((n - 69) / 12)


# ---------- voice ----------
voice = np.zeros(N, np.float32)
for l in tl['lines']:
    put(voice, load(f"{tts_dir}/l{l['id']:02d}.wav"), l['start'])

# ---------- music ----------
mus = np.zeros(N)
beat = 60 / 96
bar = 4 * beat
HAPPY_END, DARK_END = 21.6, 30.3
happy = [[60, 64, 67], [55, 59, 62], [57, 60, 64], [53, 57, 60]]          # C G Am F
dark = [[57, 60, 64], [53, 57, 60], [50, 53, 57], [52, 56, 59]]           # Am F Dm E
t = 0.0
b = 0
while t < HAPPY_END:
    ch = happy[b % 4]
    put(mus, tone(midi(ch[0] - 24), bar, (1, .3, .1), 0.9), t, 0.32)
    put(mus, tone(midi(ch[0] - 24), bar / 2, (1, .3, .1), 0.6), t + 2 * beat, 0.22)
    arp = [ch[0], ch[1], ch[2], ch[1] + 12, ch[2], ch[1], ch[0] + 12, ch[2]]
    for k, n in enumerate(arp):
        tt = t + k * beat / 2
        if tt < HAPPY_END:
            put(mus, tone(midi(n + 12), 0.6, (1, .45, .2, .1, .05), 0.22, det=0.001), tt, 0.16 if k % 2 == 0 else 0.11)
    for k in range(8):  # shaker on off-beats
        tt = t + k * beat / 2 + beat / 4
        if tt < HAPPY_END:
            nz = rng.standard_normal(int(0.05 * SR)) * env(int(0.05 * SR), 0.002, 0.015)
            put(mus, np.diff(nz, prepend=0), tt, 0.05)
    t += bar
    b += 1
# dark section: slower, pad + sparse notes
t = HAPPY_END
b = 0
while t < DARK_END:
    ch = dark[b % 4]
    tt = np.arange(int(bar * SR)) / SR
    pad = sum(np.sin(2 * np.pi * midi(n) * tt) + 0.4 * np.sin(2 * np.pi * midi(n) * 2.003 * tt) for n in ch)
    pad *= np.minimum(1, tt / 0.6) * np.minimum(1, (bar - tt) / 0.6)
    put(mus, pad, t, 0.05)
    put(mus, tone(midi(ch[0] - 24), bar, (1, .2), 1.2), t, 0.3)
    for k, n in enumerate([ch[2] + 12, ch[1] + 12]):
        put(mus, tone(midi(n), 1.2, (1, .3, .1), 0.5), t + k * 2 * beat, 0.11)
    t += bar
    b += 1
# ending: warm hopeful chord (F add9) + bell
tt = np.arange(int((TOTAL - DARK_END) * SR)) / SR
pad = sum(np.sin(2 * np.pi * midi(n) * tt) for n in [53, 60, 64, 67])
pad *= np.minimum(1, tt / 0.8) * np.minimum(1, (TOTAL - DARK_END - tt) / 1.2)
put(mus, pad, DARK_END, 0.06)
put(mus, tone(midi(84), 2.5, (1, .2, .4), 1.0), DARK_END + 0.05, 0.12)
put(mus, tone(midi(79), 2.5, (1, .2, .4), 1.0), DARK_END + 1.4, 0.08)

# ---------- SFX ----------
sfx = np.zeros(N)


def noise(dur, lp=0.0, hp=False):
    x = rng.standard_normal(int(dur * SR))
    if hp:
        x = np.diff(x, prepend=0)
    if lp:
        a = lp
        y = np.zeros_like(x)
        for i in range(1, len(x)):
            y[i] = y[i - 1] + a * (x[i] - y[i - 1])
        x = y
    return x


def ding(f=1318):
    return tone(f, 0.9, (1, 0, .3, 0, .1), 0.35) + 0.5 * tone(f * 1.5, 0.9, (1,), 0.25)


def whoosh(dur=0.6):
    x = noise(dur, 0.08)
    tt = np.arange(len(x)) / SR
    return x * np.sin(np.pi * tt / dur) ** 2


def scratch():
    return noise(0.09, hp=True) * env(int(0.09 * SR), 0.003, 0.03)


# pencil ticks
for i in range(1, 7):
    put(sfx, scratch(), 5.12 + i * 2.6 / 6.99 - 0.02, 0.25)
put(sfx, noise(0.5, 0.3) * np.linspace(1, 0, int(0.5 * SR)), 8.15, 0.12)  # red circle scribble
put(sfx, tone(220, 0.3, (1, .5), 0.08) + noise(0.3, 0.2) * env(int(0.3 * SR), 0.001, 0.03), 8.43, 0.5)  # stamp pop
put(sfx, ding(1568), 8.5, 0.18)
for i in range(3):
    put(sfx, ding(1175 + i * 120), 9.86 + 0.38 + i * 0.4, 0.2)
put(sfx, whoosh(0.7), 12.6, 0.35)
for i in range(10):  # shimmer
    put(sfx, tone(2000 + rng.random() * 2500, 0.5, (1,), 0.15), 12.85 + i * 0.07, 0.05)
put(sfx, ding(1760), 13.55, 0.25)
put(sfx, noise(0.35, 0.25) * env(int(0.35 * SR), 0.01, 0.12), 16.75, 0.25)  # paper rustle
put(sfx, whoosh(0.8), 18.05, 0.25)
put(sfx, noise(0.5, 0.15) * env(int(0.5 * SR), 0.005, 0.18), 19.72, 0.3)  # bus door pssh
rum = noise(2.0, 0.004)
put(sfx, rum * np.sin(np.pi * np.arange(len(rum)) / len(rum)), 21.75, 1.2)  # distant thunder
put(sfx, noise(0.2, 0.1) * env(int(0.2 * SR), 0.002, 0.06), 24.74, 0.45)  # splat
put(sfx, noise(0.25, hp=True) * env(int(0.25 * SR), 0.001, 0.05), 26.45, 0.35)  # crack
put(sfx, tone(880, 0.15, (1,), 0.05), 31.7, 0.15)  # card pop
put(sfx, noise(0.03, hp=True) * env(int(0.03 * SR), 0.001, 0.008), 32.95, 0.5)  # click
put(sfx, ding(2093), 33.0, 0.15)

for name, arr in [('voice', voice), ('music', mus), ('sfx', sfx)]:
    a = np.asarray(arr, np.float32)
    a = a / (np.abs(a).max() + 1e-9) * 0.9
    a.astype(np.float32).tofile(f"{out}/{name}.f32")
print('ok')
