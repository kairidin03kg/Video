"""Synthesised soundtrack + sound design, synced to the scene timeline.
python audio.py -> out/audio.wav"""
import os
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
from scipy.io import wavfile

SR = 44100
DUR = 49.5
BPM = 96
BEAT = 60 / BPM
BAR = 4 * BEAT
N = int((DUR + 3) * SR)
rng = np.random.default_rng(7)
import sys
ORIG = len(sys.argv) > 1  # path to reference music -> use it instead of synth
if ORIG:
    from timemap import old_to_new, NEW
    DUR = NEW[-1]
mus = np.zeros((N, 2), np.float32)
sfx = np.zeros((N, 2), np.float32)


def mtof(m):
    return 440 * 2 ** ((m - 69) / 12)


def T(d):
    return np.arange(int(d * SR)) / SR


def add(buf, t0, sig, gain=1.0, pan=0.0):
    if ORIG:
        t0 = old_to_new(t0)
    i = int(t0 * SR)
    if i < 0:
        sig = sig[-i:]
        i = 0
    n = min(len(sig), N - i)
    if n <= 0:
        return
    l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    buf[i:i + n, 0] += sig[:n] * gain * l * 1.414
    buf[i:i + n, 1] += sig[:n] * gain * r * 1.414


def filt(x, kind, f):
    sos = butter(2, f, btype=kind, fs=SR, output='sos')
    return sosfilt(sos, x)


def noise(d):
    return rng.standard_normal(int(d * SR))


# ------------------------------------------------------------- instruments
def piano(m, dur=3.0, vel=0.5):
    f = mtof(m)
    t = T(dur)
    s = np.zeros_like(t)
    for k, a in enumerate((1, 0.55, 0.3, 0.18, 0.1, 0.06), 1):
        if f * k > 12000:
            break
        s += a * np.exp(-t * (0.9 + 0.75 * k)) * np.sin(2 * np.pi * f * k * t * (1 + 0.0004 * k * k))
    s *= np.minimum(1, t / 0.005)
    s *= np.minimum(1, (dur - t) / 0.3)
    return s * vel * 0.35


def pad(ms, dur, att=0.9, rel=1.2, vel=0.5, bright=6):
    t = T(dur)
    s = np.zeros_like(t)
    for m in ms:
        f = mtof(m)
        for det in (0.996, 1.0, 1.004):
            ph = rng.uniform(0, 6.28)
            for k in range(1, bright + 1):
                s += np.sin(2 * np.pi * f * det * k * t + ph * k) / k ** 1.6
    env = np.minimum(1, t / att) * np.minimum(1, np.maximum(0, (dur - t) / rel))
    s *= env * (1 + 0.08 * np.sin(2 * np.pi * 0.25 * t))
    s = filt(s, 'lowpass', 1800)
    return s * vel * 0.05 / max(1, len(ms) ** 0.5)


def kick(vel=1.0):
    t = T(0.45)
    f = 45 + 80 * np.exp(-t * 30)
    ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * np.exp(-t * 7) * vel * 0.8


def boom(vel=1.0, d=3.0):
    t = T(d)
    f = 30 + 45 * np.exp(-t * 4)
    ph = 2 * np.pi * np.cumsum(f) / SR
    s = np.sin(ph) * np.exp(-t * 1.4)
    s += filt(noise(d), 'lowpass', 160) * np.exp(-t * 3) * 0.6
    return s * vel


def whoosh(d=0.7, peak=0.75, lo=400, hi=3500, vel=0.5):
    t = T(d)
    n = filt(noise(d), 'bandpass', [lo, hi])
    env = np.where(t < d * peak, (t / (d * peak)) ** 2, np.exp(-(t - d * peak) * 14))
    return n * env * vel * 0.35


def clink(base=2100, vel=0.6, d=0.5):
    t = T(d)
    s = np.zeros_like(t)
    for r, a in ((1, 1), (1.62, 0.7), (2.27, 0.5), (2.93, 0.35), (4.1, 0.2)):
        s += a * np.sin(2 * np.pi * base * r * t) * np.exp(-t * (14 + 6 * r))
    s += filt(noise(d), 'highpass', 2500) * np.exp(-t * 60) * 1.2
    thud = np.sin(2 * np.pi * 110 * t) * np.exp(-t * 25)
    return (s * 0.4 + thud * 0.7) * vel


def thud(vel=0.6, f0=95):
    t = T(0.4)
    f = f0 * 0.5 + f0 * np.exp(-t * 20)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 11)
    s += filt(noise(0.4), 'lowpass', 700) * np.exp(-t * 25) * 0.5
    return s * vel


def crash(d=2.5, vel=0.4):
    t = T(d)
    return filt(noise(d), 'highpass', 3000) * np.exp(-t * 1.6) * vel * 0.4


def riser(d=1.2, vel=0.5):
    t = T(d)
    n = filt(noise(d), 'highpass', 1200) * (t / d) ** 2.5
    f = 180 + 700 * (t / d) ** 2
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * (t / d) ** 2 * 0.3
    return (n * 0.5 + s) * vel


def rewind(d=1.2, vel=0.4):
    t = T(d)
    f = 600 + 900 * (t / d) + 250 * np.sin(2 * np.pi * 9 * t)
    s = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.15
    s = filt(s, 'bandpass', [500, 4000])
    s += filt(noise(d), 'bandpass', [1500, 6000]) * 0.4 * (0.6 + 0.4 * np.sin(2 * np.pi * 14 * t))
    env = np.minimum(1, t / 0.05) * np.minimum(1, (d - t) / 0.08)
    return s * env * vel


def sparkle_snd(vel=0.3):
    out = np.zeros(int(1.6 * SR))
    for i, m in enumerate((88, 91, 93, 96, 100)):
        p = piano(m, 1.2, 0.5)
        j = int(i * 0.06 * SR)
        out[j:j + len(p)] += p
    return out * vel


# ------------------------------------------------------------- harmony
CH = [(45, [57, 60, 64]), (41, [53, 57, 60]), (48, [55, 60, 64]), (43, [55, 59, 62])]  # Am F C G
MEL = [(76, 74), (72, 69), (72, 76), (74, 71)]


def chord(bar):
    return CH[bar % 4]


def arp_notes(bar):
    root, tones = chord(bar)
    ts = sorted(tones)
    up = ts + [x + 12 for x in ts]
    return [up[i] for i in (0, 2, 3, 4, 5, 4, 3, 2)]


nbars = int(DUR / BAR) + 1
for b in range(nbars):
    t0 = b * BAR
    root, tones = chord(b)
    if t0 >= 40 and t0 < 45:   # break-down before the final hit
        continue
    # --- intro: sparse piano
    if t0 < 5:
        for i, m in enumerate(arp_notes(b)[::2]):
            add(mus, t0 + i * BEAT, piano(m + 12, 3.5, 0.32), pan=0.2 * (i % 2 * 2 - 1))
        add(mus, t0, pad([root, root + 12], BAR + 1, att=2.0, vel=0.35), 1)
        continue
    end = BAR + 1.2
    pv = 0.6 if t0 < 10 else 0.75 if t0 < 30 else 0.9
    add(mus, t0, pad(tones + [root], end, vel=pv), pan=-0.1)
    add(mus, t0, pad([root - 12], end, vel=0.7, bright=3))
    if t0 < 10:
        for i, m in enumerate(tones):
            add(mus, t0 + i * 0.03, piano(m, 3, 0.45))
        add(mus, t0 + 2 * BEAT, piano(arp_notes(b)[4] + 12, 2.5, 0.3), pan=0.3)
        continue
    # arpeggio
    for i, m in enumerate(arp_notes(b)):
        add(mus, t0 + i * BEAT / 2, piano(m, 1.6, 0.38 + 0.05 * (i % 4 == 0)), pan=0.25 * np.sin(i))
        if t0 >= 30:
            add(mus, t0 + i * BEAT / 2, piano(m + 12, 1.2, 0.16), pan=-0.3 * np.sin(i))
    add(mus, t0, piano(root, 3, 0.55))
    # drums
    if t0 >= 10:
        add(mus, t0, kick(0.55))
    if t0 >= 20:
        add(mus, t0 + 2 * BEAT, kick(0.45))
    if t0 >= 30:
        add(mus, t0 + BEAT, kick(0.3))
        add(mus, t0 + 3 * BEAT, kick(0.3))
    if t0 >= 37.5 and t0 < 40:
        for i in range(8):
            add(mus, t0 + i * BEAT / 2, kick(0.25 + 0.05 * i))
    if t0 >= 45:
        a, c = MEL[b % 4]
        add(mus, t0, piano(a, 2.6, 0.55), pan=0.1)
        add(mus, t0 + 2 * BEAT, piano(c, 2.6, 0.5), pan=0.1)
        add(mus, t0, kick(0.6))
        add(mus, t0 + 2 * BEAT, kick(0.5))

# breakdown 40 -> 45: tape stop, heartbeat, lone notes, riser
t = T(0.9)
stop = pad([57, 64, 69], 0.9, att=0.01, rel=0.5, vel=0.9) * np.exp(-t * 2)
add(mus, 40.0, stop)
for k in range(5):
    tb = 41.25 + k * BEAT * 1.25
    if tb < 44.6:
        add(mus, tb, kick(0.55))
        add(mus, tb + 0.18, kick(0.35))
for m, tt in ((64, 41.3), (62, 42.5), (60, 43.75)):
    add(mus, tt, piano(m + 12, 3, 0.45), pan=0.2)
add(mus, 45.0, piano(45, 4, 0.9))
add(mus, 45.0, piano(57, 4, 0.7))

# ------------------------------------------------------------- sound design
for s in (0.45, 1.45, 2.6):
    add(sfx, s, clink(2100 + rng.uniform(-80, 80), 0.55), pan=0.35)
add(sfx, 3.22, clink(900, 0.45, 0.9), pan=0.3)
add(sfx, 4.9, whoosh(0.5, 0.8, 200, 2000, 0.6))
add(sfx, 5.0, boom(0.75))
add(sfx, 5.0, sparkle_snd(0.4), pan=0.5)
for c in (10, 20, 30, 40):
    add(sfx, c - 0.55, whoosh(0.7, 0.8, 300, 4000, 0.55))
add(sfx, 16.875 - 0.5, whoosh(0.55, 0.9, 800, 6000, 0.6))
add(sfx, 16.875, boom(0.7))
add(sfx, 16.875, thud(0.6, 70))
add(sfx, 16.9, sparkle_snd(0.35), pan=-0.3)
add(sfx, 20.3, whoosh(1.0, 0.95, 600, 3000, 0.18))
add(sfx, 21.9, thud(0.8, 110), pan=0.3)
add(sfx, 22.35, thud(0.7, 80), pan=0.15)
for i, L in enumerate((24.69, 25.0, 25.31, 25.63)):
    add(sfx, L - 0.3, whoosh(0.3, 0.9, 300, 1500, 0.25))
    add(sfx, L, thud(0.75, 85 - i * 5), pan=-0.25 + i * 0.12)
for i, L in enumerate([26.25 + 0.625 * k for k in range(5)]):
    add(sfx, L, thud(0.3, 140))
    add(mus, L, piano([69, 72, 76, 79, 81][i], 2.0, 0.55), pan=0.2)
add(sfx, 29.1, sparkle_snd(0.55), pan=0.3)
add(sfx, 29.1, boom(0.35, 2))
add(sfx, 35.45, riser(0.8, 0.4))
add(sfx, 36.25, boom(0.8))
add(sfx, 36.25, crash(2.5, 0.35))
add(sfx, 38.6, sparkle_snd(0.35))
add(sfx, 40.0, rewind(1.2, 0.5))
add(sfx, 41.55, thud(0.25, 160))
for s, v in ((42.5, 0.6), (43.75, 0.75)):
    add(sfx, s, clink(2000, v), pan=0.3)
    add(sfx, s, boom(0.25 * v, 1.2))
add(sfx, 43.8, riser(1.2, 0.6))
add(sfx, 45.0, boom(1.0, 3.5))
add(sfx, 45.0, crash(3.0, 0.5))
add(sfx, 45.0, clink(1500, 0.8, 0.8))
r = filt(noise(2.0), 'lowpass', 400) * np.exp(-T(2.0) * 1.8)
add(sfx, 45.05, r, 0.5)
add(sfx, 45.1, sparkle_snd(0.5), pan=0.4)
add(sfx, 47.8, sparkle_snd(0.45), pan=-0.3)


# ------------------------------------------------------------- mix
def reverb(x, d=2.2, mix=0.28):
    t = T(d)
    out = np.zeros_like(x)
    for ch in range(2):
        ir = rng.standard_normal(len(t)) * np.exp(-t * 3.2)
        ir = filt(ir, 'lowpass', 5000)
        ir /= np.sqrt((ir ** 2).sum())
        out[:, ch] = fftconvolve(x[:, ch], ir)[:len(x)]
    return x * (1 - mix) + out * mix * 1.6


if ORIG:
    import subprocess
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', sys.argv[1], '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'],
                         capture_output=True).stdout
    ref = np.frombuffer(raw, np.float32).reshape(-1, 2)
    mus = np.zeros((N, 2), np.float32)
    n = min(len(ref), N)
    mus[:n] = ref[:n] / (np.abs(ref).max() + 1e-9) * 0.75
    sfx = reverb(sfx, 1.4, 0.18)
    mix = mus + sfx * 0.55
else:
  mus = reverb(mus, 2.6, 0.35)
  sfx = reverb(sfx, 1.4, 0.18)
  mix = mus * 0.9 + sfx * 0.85
mix = mix[:int(DUR * SR)]
tt = np.arange(len(mix)) / SR
mix *= np.minimum(1, (DUR - tt) / 0.6)[:, None]
mix /= np.abs(mix).max() + 1e-9
mix = np.tanh(mix * 1.6) / np.tanh(1.6) * 0.9
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'out', 'audio_orig.wav' if ORIG else 'audio.wav')
wavfile.write(out, SR, (mix * 32767).astype(np.int16))
print('ok', out)
