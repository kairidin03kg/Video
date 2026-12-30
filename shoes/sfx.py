#!/usr/bin/env python3
"""Synthesized sound effects for DAD'S SHOES (mixed under the music track)."""
import numpy as np, wave, sys

SR = 44100
DUR = 41.0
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



# ---------------------------------------------------------------- extra sounds
def flap(g=1.0):  # loose rubber sole slapping the floor
    n = int(0.09 * SR); t = np.arange(n) / SR
    s = bpf(noise(n), 400, 3500) * env(n, 0.0005, 0.012)
    s += 0.5 * np.sin(2 * np.pi * (160 + 90 * np.exp(-t / 0.01)) * t) * env(n, 0.001, 0.02)
    return s * g


def rip(g=1.0, dur=0.4):  # fabric/rubber tearing: dense crackles
    n = int(dur * SR); t = np.arange(n) / SR
    cr = (rng.random(n) > 0.985) * rng.standard_normal(n) * 4
    s = bpf(cr + 0.4 * noise(n), 700, 5000) * np.minimum(1, t / 0.02) * np.exp(-t / (dur * 0.55))
    return s * 0.7 * g


def creak(g=1.0, dur=0.5):
    n = int(dur * SR); t = np.arange(n) / SR
    f = 320 + 120 * np.sin(np.pi * t / dur)
    s = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * (rng.random(n) > 0.3)
    s = bpf(s, 300, 2500) * np.sin(np.pi * t / dur)
    return s * 0.08 * g


def slam(g=1.0):
    s = thud(1.0, 55, 0.25)
    r = np.zeros_like(s); m = int(0.35 * SR)
    r[:m] = bpf(noise(m), 500, 3000) * env(m, 0.001, 0.08) * 0.6
    return (s + r) * g


def clink(g=1.0, f0=2600):
    n = int(0.45 * SR); t = np.arange(n) / SR
    s = np.zeros(n)
    for f, a, d in [(f0, 1, 0.12), (f0 * 1.51, 0.6, 0.08), (f0 * 2.27, 0.35, 0.05)]:
        s += a * np.sin(2 * np.pi * f * t) * np.exp(-t / d)
    return s * np.minimum(1, t / 0.0008) * 0.12 * g


def coin(g=1.0):
    return clink(g, 3200 + 900 * rng.random())


def glug(g=1.0, dur=0.45):
    n = int(dur * SR); t = np.arange(n) / SR
    s = np.zeros(n)
    for k in range(int(dur / 0.11)):
        tt = np.clip(t - k * 0.11, 0, None)
        s += np.sin(2 * np.pi * (220 + 300 * tt / 0.08) * tt) * np.exp(-tt / 0.03) * (t >= k * 0.11)
    return lpf(s, 1500) * 0.35 * g


def cardboard(g=1.0):
    n = int(0.35 * SR)
    return lpf(noise(n), 900) * env(n, 0.004, 0.07) * 1.2 * g


def rustle(g=1.0, dur=0.6):
    n = int(dur * SR); t = np.arange(n) / SR
    s = bpf(noise(n), 1500, 8000) * (0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 7 * t))) * np.sin(np.pi * t / dur)
    return s * 0.2 * g


def sparkle(g=1.0):
    n = int(1.4 * SR); t = np.arange(n) / SR
    s = np.zeros(n)
    for k, f in enumerate([1760, 2217, 2637, 3322, 3520, 4186]):
        tt = np.clip(t - k * 0.06, 0, None)
        s += np.sin(2 * np.pi * f * tt) * np.exp(-tt / 0.35) * (t >= k * 0.06)
    return s * 0.06 * g


def tick(g=1.0):
    n = int(0.03 * SR)
    return hpf(noise(n), 2500) * env(n, 0.0003, 0.004) * g


def chirp(g=1.0):
    n = int(0.12 * SR); t = np.arange(n) / SR
    f = 3800 + 1400 * np.sin(np.pi * t / 0.12)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / 0.12) * 0.05 * g


def hammer(g=1.0):
    n = int(0.3 * SR); t = np.arange(n) / SR
    s = np.sin(2 * np.pi * 1450 * t) * np.exp(-t / 0.05) + 0.5 * np.sin(2 * np.pi * 2310 * t) * np.exp(-t / 0.03)
    s += bpf(noise(n), 1000, 5000) * env(n, 0.0005, 0.01)
    return s * 0.25 * g


def piano(f, dur=3.0, g=1.0):
    n = int(dur * SR); t = np.arange(n) / SR
    s = np.zeros(n)
    for h, a in [(1, 1), (2, 0.45), (3, 0.22), (4, 0.12), (5, 0.06)]:
        fh = f * h * (1 + 0.0004 * h * h)
        s += a * np.sin(2 * np.pi * fh * t) * np.exp(-t * (0.9 + 0.5 * h))
    s += 0.15 * lpf(noise(n), 3000) * env(n, 0.0005, 0.008)
    return lpf(s, 4500) * np.minimum(1, t / 0.004) * g


# ---------------------------------------------------------------- timeline
# S1 hallway: flapping sole, rip, kick
bed(0.0, 4.95, 'crowd', 0.035, 0.25)
for i, tt in enumerate([0.12, 0.52, 0.92, 1.32, 1.72, 2.12, 2.52]):
    add(tt, step(0.35), 1, -0.1)
    add(tt + 0.05, flap(0.85 if i % 2 == 0 else 0.55), 1, -0.15)
add(2.9, rip(1.1, 0.42), 1, 0.05)
add(2.92, flap(0.9), 1)
for tt in [4.25, 4.62]: add(tt, step(0.25), 1, -0.4)
add(4.36, swish(0.6), 1, 0.2)
add(4.47, thud(0.35, 120, 0.05), 1, 0.1)
add(4.5, flap(0.6), 1, -0.3)
# S2 kitchen night (rain outside)
bed(5.0, 8.03, 'rain_in', 0.05, 0.3)
for tt in [5.05, 5.25]: add(tt, clink(0.6, 2100), 1, -0.4)  # spoon on bowl
add(5.12, creak(1.0, 0.4), 1, 0.6)
add(5.48, thud(0.35, 70, 0.08), 1, 0.6)  # front door shuts
for tt in [5.2, 5.35]: add(tt, step(0.4), 1, 0.4)
add(5.62, thud(0.7, 110, 0.06), 1, -0.1); add(5.63, slap(0.5), 1)
for k in range(3): add(5.66 + k * 0.05, coin(0.5), 1, -0.2)
for tt in [7.36, 7.5, 7.62]: add(tt, step(0.5), 1, 0.3)
add(7.71, slam(1.2), 1, 0.35)
add(7.75, coin(0.3), 1, -0.2)
# S3a construction site, 5 AM
add(8.03, whoosh(0.5, 0.8), 1)
bed(8.03, 10.4, 'room', 0.05, 0.15)
for tt in [8.3, 8.95, 9.6, 10.2]: add(tt, hammer(0.5), 1, 0.7)
for tt in [8.25, 8.8, 9.32, 9.85, 10.35]: add(tt, thud(0.25, 65, 0.06), 1, -0.1)
# S3b lunch, 12 PM
bed(10.4, 12.8, 'room', 0.03, 0.15)
add(10.52, glug(0.8, 0.45), 1)
add(11.56, coin(0.9), 1); add(11.6, coin(0.6), 1)
add(10.95, chime(0.25), 1)
# S3c dish pit, 11 PM
bed(12.8, 15.62, 'rain', 0.022, 0.2)  # running water
for i in range(10): add(12.95 + i * 0.22 + 0.05 * rng.random(), clink(0.35, 1700 + 300 * rng.random()), 1, 0.2 * (rng.random() - 0.5))
for i in range(8): add(13.0 + i * 0.25, tick(0.08), 1, 0.6)
add(15.62, splash(0.8), 1); add(15.64, clatter(0.7), 1)
bed(15.7, 16.0, 'rain', 0.02, 0.1)
# S4a rain walk, 2 AM
bed(16.0, 18.3, 'rain', 0.09, 0.15)
add(16.03, thunder(2.2, 0.35), 1)
for tt in [16.55, 17.1, 17.65, 18.2]: add(tt, splash(0.25), 1, -0.1); add(tt, step(0.3), 1)
# S4b counting, DAY 30
for k in range(18): add(18.38 + k * 0.03 + 0.01 * rng.random(), coin(0.55), 1, 0.3 * (rng.random() - 0.5))
for k in range(9): add(18.95 + k * 0.1, coin(0.3), 1)
add(19.85, chime(0.9), 1); add(19.86, sparkle(0.9), 1)
# S4c bedroom night
for k in range(9): add(20.7 + k * 0.25, tick(0.05), 1, 0.5)
add(20.62, creak(0.8, 0.5), 1, 0.6)
for tt in [20.95, 21.3]: add(tt, step(0.12), 1, 0.3)
add(21.93, cardboard(0.6), 1)
add(22.85, creak(0.5, 0.4), 1, 0.6)
# S5 morning surprise
for k in range(10): add(23.1 + k * 0.38 + 0.1 * rng.random(), chirp(0.8), 1, 0.7)
add(23.06, rustle(0.9, 0.5), 1)
add(23.94, cardboard(1.0), 1); add(23.96, sparkle(1.0), 1)
add(24.35, rustle(0.7, 0.4), 1)
add(26.38, swish(0.3), 1); add(26.75, thud(0.4, 80, 0.06), 1)
for tt in [26.82, 26.92]: add(tt, step(0.4), 1, 0.5)
# S6 the reveal
for tt in [27.05, 27.18, 27.3]: add(tt, step(0.45), 1, -0.2)
add(28.26, boom(0.32), 1)
add(28.3, heartbeat(0.9), 1); add(29.1, heartbeat(0.7), 1)
add(30.05, creak(0.7, 0.4), 1, 0.5)
bed(30.1, 30.6, 'rain', 0.05, 0.1)
add(30.52, thud(0.3, 70, 0.06), 1, 0.5)
# S8 fifteen years later
bed(31.6, 41.0, 'room', 0.018, 0.6)
for k in range(9): add(31.8 + k * 1.0, tick(0.04), 1, -0.5)
add(33.4, rustle(0.4, 0.5), 1)
add(34.2, thud(0.12, 90, 0.04), 1); add(34.22, squeak(0.15), 1)
# piano tail (A minor, matches the music): Am - F - C - G - Am
CH = [(35.1, [110.0, 220.0, 261.63, 329.63]), (36.5, [87.31, 174.61, 220.0, 261.63]), (37.9, [65.41, 130.81, 164.81, 196.0]),
      (39.2, [98.0, 123.47, 146.83, 196.0]), (40.1, [55.0, 110.0, 220.0, 261.63, 329.63])]
for t0, fs in CH:
    for j, f in enumerate(fs): add(t0 + 0.03 * j, piano(f, 3.2, 0.11 if j else 0.13), 1, -0.2 + 0.1 * j)
for t0, f in [(35.8, 440.0), (36.2, 392.0), (37.2, 329.63), (38.6, 392.0), (38.95, 329.63), (39.6, 293.66), (40.15, 329.63)]:
    add(t0, piano(f, 2.5, 0.07), 1, 0.25)

# ---------------------------------------------------------------- write
fo = np.minimum(1, np.maximum(0, (DUR - np.arange(N) / SR) / 0.6))
L *= fo; R *= fo
mx = max(np.abs(L).max(), np.abs(R).max())
print('peak', mx)
st = np.stack([L, R], 1)
st = np.tanh(st * 1.1) * 0.95
pcm = (st * 32767).astype(np.int16)
with wave.open(sys.argv[1] if len(sys.argv) > 1 else 'out/sfx.wav', 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes(pcm.tobytes())
