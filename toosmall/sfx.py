#!/usr/bin/env python3
"""Synthesized sound effects for TOO SMALL (mixed under the music track)."""
import numpy as np, wave, sys

SR = 44100
DUR = 42.78
N = int(SR * DUR)
L = np.zeros(N); R = np.zeros(N)
rng = np.random.default_rng(7)


def env(n, a=0.002, d=0.2):
    t = np.arange(n) / SR
    e = np.exp(-t / d)
    na = max(1, int(a * SR))
    e[:na] *= np.linspace(0, 1, na)
    return e


def add(t0, sig, gain=1.0, pan=0.0):
    i = int(t0 * SR)
    if i >= N: return
    sig = sig[:N - i]
    gl = gain * np.sqrt(0.5 * (1 - pan)); gr = gain * np.sqrt(0.5 * (1 + pan))
    L[i:i + len(sig)] += sig * gl; R[i:i + len(sig)] += sig * gr


from scipy.signal import lfilter


def lp(x, a):  # one-pole low-pass, a in (0,1): smaller = darker
    return lfilter([a], [1, -(1 - a)], x)


def lpf(x, fc):
    a = 1 - np.exp(-2 * np.pi * fc / SR)
    # vectorised via scipy-free IIR using cumulative trick is hard; use chunked loop
    return lp(x, a)


def hpf(x, fc):
    return x - lpf(x, fc)


def bpf(x, lo, hi):
    return lpf(hpf(x, lo), hi)


def noise(n):
    return rng.standard_normal(n)


# ---------------------------------------------------------------- sounds
def bounce(g=1.0):
    n = int(0.22 * SR); t = np.arange(n) / SR
    f = 70 + 80 * np.exp(-t / 0.02)
    ph = 2 * np.pi * np.cumsum(f) / SR
    s = np.sin(ph) * env(n, 0.001, 0.06)
    s += 0.35 * lpf(noise(n), 2500) * env(n, 0.0005, 0.012)
    return s * g


def clang(g=1.0):
    n = int(1.3 * SR); t = np.arange(n) / SR
    s = np.zeros(n)
    for f, a, d in [(523, 1, 0.5), (1187, 0.7, 0.35), (1960, 0.5, 0.25), (2870, 0.35, 0.18), (3710, 0.2, 0.12)]:
        s += a * np.sin(2 * np.pi * f * t * (1 + 0.002 * np.sin(2 * np.pi * 6 * t))) * np.exp(-t / d)
    s += 0.6 * hpf(noise(n), 1500) * env(n, 0.0005, 0.01)
    s *= np.minimum(1, t / 0.001 + 0.01)
    return s * 0.45 * g


def bonk(g=1.0):
    n = int(0.25 * SR); t = np.arange(n) / SR
    f = 250 + 450 * np.exp(-t / 0.03)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.001, 0.07)
    s += 0.5 * np.sin(2 * np.pi * 95 * t) * env(n, 0.001, 0.05)
    return s * g


def swish(g=1.0):
    n = int(0.45 * SR); t = np.arange(n) / SR
    e = np.sin(np.pi * np.clip(t / 0.4, 0, 1)) ** 2
    s = bpf(noise(n), 2500, 7000) * e
    return s * 0.55 * g


def whistle(dur=0.35, g=1.0):
    n = int(dur * SR); t = np.arange(n) / SR
    f = 2900 + 60 * np.sin(2 * np.pi * 28 * t)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * (0.85 + 0.15 * np.sin(2 * np.pi * 31 * t))
    s += 0.2 * bpf(noise(n), 2500, 4000)
    e = np.minimum(1, t / 0.02) * np.minimum(1, (dur - t) / 0.05)
    return s * e * 0.3 * g


def thud(g=1.0, f0=60, d=0.18):
    n = int(0.6 * SR); t = np.arange(n) / SR
    f = f0 + 70 * np.exp(-t / 0.03)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.002, d)
    s += 0.4 * lpf(noise(n), 800) * env(n, 0.001, 0.05)
    return s * g


def step(g=1.0):
    n = int(0.12 * SR)
    s = bpf(noise(n), 200, 1800) * env(n, 0.001, 0.025)
    s += 0.6 * np.sin(2 * np.pi * 85 * np.arange(n) / SR) * env(n, 0.001, 0.03)
    return s * g


def squeak(g=1.0):
    n = int(0.22 * SR); t = np.arange(n) / SR
    f = 1800 + 900 * np.sin(np.pi * t / 0.22)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.4 * np.sin(4 * np.pi * np.cumsum(f) / SR)
    e = np.sin(np.pi * t / 0.22)
    return s * e * 0.22 * g


def thunder(dur=3.5, g=1.0):
    n = int(dur * SR); t = np.arange(n) / SR
    s = lpf(noise(n), 180)
    crack = hpf(noise(n), 900) * env(n, 0.001, 0.12) * 0.25
    e = (np.minimum(1, t / 0.05) * np.exp(-t / 1.2)) * (1 + 0.5 * np.sin(2 * np.pi * 1.7 * t) * np.exp(-t / 0.8))
    return (s * 4.5 * e + crack) * g


def buzzer(dur=1.3, g=1.0):
    n = int(dur * SR); t = np.arange(n) / SR
    sq = np.sign(np.sin(2 * np.pi * 220 * t)) + 0.6 * np.sign(np.sin(2 * np.pi * 331 * t))
    s = lpf(sq, 3500)
    e = np.minimum(1, t / 0.01) * np.minimum(1, (dur - t) / 0.06)
    return s * e * 0.16 * g


def heartbeat(g=1.0):
    n = int(0.5 * SR); t = np.arange(n) / SR
    def beat(t0, a):
        tt = np.clip(t - t0, 0, None)
        return a * np.sin(2 * np.pi * (48 + 30 * np.exp(-tt / 0.02)) * tt) * np.exp(-tt / 0.07) * (t >= t0)
    return (beat(0, 1.0) + beat(0.16, 0.7)) * g


def chime(g=1.0):
    n = int(1.6 * SR); t = np.arange(n) / SR
    s = np.zeros(n)
    for f, a in [(1318.5, 1), (1975.5, 0.6), (2637, 0.35)]:
        s += a * np.sin(2 * np.pi * f * t) * np.exp(-t / 0.5)
    return s * np.minimum(1, t / 0.003) * 0.18 * g


def whoosh(dur=0.45, g=1.0, up=True):
    n = int(dur * SR); t = np.arange(n) / SR
    x = noise(n); k = t / dur
    e = np.sin(np.pi * k) ** 2
    s = bpf(x, 300, 2500) * e
    return s * 0.35 * g


def boom(g=1.0):
    n = int(2.5 * SR); t = np.arange(n) / SR
    f = 42 + 40 * np.exp(-t / 0.08)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.003, 0.9)
    return s * g


def clatter(g=1.0):
    n = int(0.4 * SR)
    s = np.zeros(n)
    for t0, a in [(0, 1), (0.07, 0.5), (0.13, 0.3)]:
        i = int(t0 * SR); m = n - i
        s[i:] += a * bpf(noise(m), 600, 4000) * env(m, 0.0005, 0.03)
    return s * 0.8 * g


def splash(g=1.0):
    n = int(0.7 * SR)
    s = bpf(noise(n), 500, 6000) * env(n, 0.003, 0.18)
    return s * g


def slap(g=1.0):
    n = int(0.1 * SR)
    return bpf(noise(n), 800, 5000) * env(n, 0.0005, 0.015) * g


def bed(t0, t1, kind, gain, fade=0.4):
    n = int((t1 - t0) * SR); t = np.arange(n) / SR
    x = noise(n)
    if kind == 'rain':
        s = bpf(x, 1200, 9000) + 0.5 * lpf(noise(n), 500)
        drops = (rng.random(n) > 0.9993) * rng.random(n)
        s += lpf(drops * 8, 3000)
    elif kind == 'rain_in':
        s = lpf(x, 900) * 1.5
    elif kind == 'crowd':
        s = bpf(x, 250, 2200) * (1 + 0.25 * np.sin(2 * np.pi * 0.7 * t) + 0.15 * np.sin(2 * np.pi * 1.9 * t))
    elif kind == 'roar':
        s = bpf(x, 300, 4000) * 2.2
    elif kind == 'room':
        s = lpf(x, 400) * 0.8
    else:
        s = x
    e = np.minimum(1, t / fade) * np.minimum(1, (t1 - t0 - t) / fade)
    s = s * e * gain
    i = int(t0 * SR)
    L[i:i + n] += s * (0.9 + 0.1 * rng.random()); R[i:i + n] += np.roll(s, 37)


# ---------------------------------------------------------------- timeline
# scene 1 — tryouts
add(0.30, thud(0.25, 90, 0.06), 1, 0)
add(0.45, clang(), 1.0, 0.45)
add(0.74, bonk(), 0.9, -0.1)
for tt, g in [(1.12, 0.9), (1.46, 0.6), (1.70, 0.35), (1.85, 0.18)]:
    add(tt, bounce(g), 0.9, -0.4)
add(0.95, whistle(0.3), 1, -0.5)
for i in range(5):
    add(3.98 + i * 0.36, step(0.25), 1, -0.2)
add(5.15, whoosh(0.5), 0.6)
bed(0.0, 5.45, 'room', 0.03)
# scene 2 — bedroom (rain outside)
bed(5.45, 9.32, 'rain_in', 0.07, 0.25)
add(6.40, thunder(3.0), 0.55, -0.2)
add(8.75, step(0.3), 1)
for i in range(4):
    add(8.5 + i * 0.2, step(0.35), 1, 0.3)
# scene 3 — rainy court
bed(9.32, 12.52, 'rain', 0.09, 0.05)
add(9.32, thunder(2.5), 0.35, 0.3)
add(9.49, bounce(0.8), 1, -0.3)
add(10.13, clang(0.9), 1, 0.4)
add(10.48, bounce(0.8), 1, 0.3)
add(10.85, slap(0.5), 1)
add(11.42, thud(0.5, 110, 0.05), 1, 0.4)
add(11.55, clang(0.6), 1, 0.45)
add(11.68, clang(0.45), 1, 0.45)
add(12.05, bounce(0.6), 1, 0.4); add(12.30, bounce(0.35), 1, 0.5)
for i in range(3):
    add(11.6 + i * 0.13, step(0.3), 1)
add(12.08, splash(0.7), 1); add(12.08, thud(0.35, 70, 0.08), 1)
# scene 4 — stairs at dawn
add(12.3, whoosh(0.45), 0.5)
for i in range(9):
    add(12.6 + i * 0.152, step(0.32), 1, -0.3 + 0.07 * i)
for i in range(4):
    add(15.02 + i * 0.48, thud(0.1, 80, 0.04), 1)
# scene 5 — night gym
add(15.15, whoosh(0.45), 0.5)
bed(15.36, 18.2, 'room', 0.035)
for i in range(6):
    add(15.4 + i * 0.483, bpf(noise(int(0.3 * SR)), 400, 3000) * np.sin(np.linspace(0, np.pi, int(0.3 * SR))) * 0.12, 1, -0.2)
add(16.55, thud(0.3, 80, 0.06), 1)  # mop drops
for sw in [17.09, 17.73]:
    add(sw - 0.03, swish(), 1, 0.4)
    add(sw + 0.3, bounce(0.6), 1, 0.4); add(sw + 0.62, bounce(0.35), 1, 0.45)
add(17.73, chime(), 1)
# scene 6 — tryouts again
add(17.98, whoosh(0.45), 0.5)
bed(18.2, 21.04, 'room', 0.03)
for tt in [18.28, 18.455, 18.645, 18.83, 19.01]:
    add(tt, bounce(0.75), 1, -0.1)
add(18.55, squeak(), 1, 0.1)
add(18.85, squeak(0.7), 1, 0.1)
add(19.03, thud(0.8, 55, 0.2), 1)
add(19.53, swish(1.1), 1, 0.4)
add(19.88, bounce(0.6), 1, 0.4); add(20.2, bounce(0.35), 1, 0.45)
add(20.22, clatter(), 1, -0.4)
# scene 7 — final
add(20.82, whoosh(0.45), 0.6)
bed(21.04, 25.3, 'crowd', 0.06, 0.3)
add(21.62, slap(0.6), 1, -0.3)
for tt in [21.765, 22.055, 22.345]:
    add(tt, bounce(0.8), 1, -0.3)
add(22.5, squeak(0.8), 1)
for i in range(3):
    add(22.95 + i * 0.8, heartbeat(0.9), 1)
add(23.88, buzzer(1.3), 1)
add(25.27, swish(1.3), 1, 0.2)
add(25.30, boom(0.45), 1)
bed(25.3, 28.0, 'roar', 0.09, 0.08)
add(25.62, bounce(0.5), 1, 0.3)
# scene 8 — ten years later
bed(28.0, 41.0, 'room', 0.03, 0.6)
add(28.45, clang(0.85), 1, 0.45)
add(29.04, bonk(0.85), 1, -0.05)
add(29.45, bounce(0.7), 1, -0.3); add(29.78, bounce(0.4), 1, -0.4)
for i in range(4):
    add(30.72 + i * 0.33, step(0.2), 1, -0.3)
add(31.75, thud(0.12, 70, 0.05), 1)  # kneel
for tt in [33.8, 35.2, 37.9, 39.6]:
    add(tt, bounce(0.12), 1, 0.7)   # distant dribble in the gym
add(38.7, slap(0.35), 1)
add(40.45, step(0.25), 1)
add(41.07, boom(0.55), 1)
add(41.51, boom(0.4), 1)

# ---------------------------------------------------------------- write
mx = max(np.abs(L).max(), np.abs(R).max())
print('peak', mx)
st = np.stack([L, R], 1)
st = np.tanh(st * 1.1) * 0.95
pcm = (st * 32767).astype(np.int16)
with wave.open(sys.argv[1] if len(sys.argv) > 1 else 'out/sfx.wav', 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes(pcm.tobytes())
