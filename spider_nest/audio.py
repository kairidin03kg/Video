"""Original soundtrack + SFX for the spider-nest short.
Same energy profile as the reference: quiet tense hook -> drop at 2.0s ->
breakdown at 20.6s ("I give up") -> bigger drop at 23.3s (DEADLINE MODE) -> final hit.
Everything is synthesised here, so the track is royalty-free.
"""
import json, subprocess, sys, wave
import numpy as np

SR = 44100
DUR = 35.1
BPM = 129.0
BEAT = 60 / BPM
N = int(SR * DUR)
rng = np.random.default_rng(7)
mus = np.zeros((N, 2))
sfx = np.zeros((N, 2))


def t_(d):
    return np.arange(int(SR * d)) / SR


def env(n, a=0.005, d=0.2, sustain=0.0, curve=4.0):
    t = np.arange(n) / SR
    e = np.minimum(1, t / max(a, 1e-4))
    e *= sustain + (1 - sustain) * np.exp(-np.maximum(0, t - a) * curve / max(d, 1e-4))
    return e


def add(buf, start, sig, gain=1.0, pan=0.0):
    i = int(start * SR)
    if i >= N:
        return
    sig = sig[: N - i]
    if sig.ndim == 1:
        l, r = np.sqrt(0.5 * (1 - pan)), np.sqrt(0.5 * (1 + pan))
        buf[i:i + len(sig), 0] += sig * gain * l * 1.41
        buf[i:i + len(sig), 1] += sig * gain * r * 1.41
    else:
        buf[i:i + len(sig)] += sig * gain


def nf(m):  # midi -> Hz
    return 440 * 2 ** ((m - 69) / 12)


def lowpass(x, cutoff):
    a = np.exp(-2 * np.pi * cutoff / SR)
    y = np.zeros_like(x)
    acc = 0.0
    for i in range(len(x)):
        acc = (1 - a) * x[i] + a * acc
        y[i] = acc
    return y


def onepole_vec(x, cutoff):
    # fast-ish vectorised lowpass via FFT (zero-phase, good enough for one-shots)
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    X *= 1 / np.sqrt(1 + (f / cutoff) ** 4)
    return np.fft.irfft(X, len(x))


def highpass_vec(x, cutoff):
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    X *= 1 / np.sqrt(1 + (cutoff / np.maximum(f, 1)) ** 4)
    return np.fft.irfft(X, len(x))

# ---------------- instruments ----------------

def kick(big=False):
    t = t_(0.45)
    f = 45 + 110 * np.exp(-t * 28)
    ph = 2 * np.pi * np.cumsum(f) / SR
    s = np.sin(ph) * env(len(t), 0.001, 0.32 if big else 0.22, curve=5)
    click = rng.standard_normal(len(t)) * np.exp(-t * 300) * 0.3
    return np.tanh((s + click) * (1.8 if big else 1.4))


def clap():
    t = t_(0.3)
    n = highpass_vec(rng.standard_normal(len(t)), 900)
    e = np.zeros(len(t))
    for k, o in enumerate([0, 0.011, 0.022]):
        i = int(o * SR)
        e[i:] += np.exp(-(t[: len(t) - i]) * (60 if k < 2 else 18))
    return n * e * 0.5


def hat(open_=False):
    t = t_(0.25 if open_ else 0.06)
    n = highpass_vec(rng.standard_normal(len(t)), 7000)
    return n * np.exp(-t * (14 if open_ else 70)) * 0.35


def bass(m, d):
    t = t_(d)
    f = nf(m)
    s = np.sin(2 * np.pi * f * t) + 0.35 * np.sin(4 * np.pi * f * t) + 0.25 * np.sign(np.sin(2 * np.pi * f * t))
    return np.tanh(s * 1.3) * env(len(t), 0.004, d * 0.8, sustain=0.5, curve=2) * 0.5


def pluck(m, d=0.25, bright=1.0):
    t = t_(d + 0.25)
    f = nf(m)
    s = sum(np.sin(2 * np.pi * f * h * t) * (0.6 ** (h - 1)) * np.exp(-t * (6 + h * 6 / bright)) for h in range(1, 6))
    return s * env(len(t), 0.002, d, curve=3) * 0.4


def saw(m, d, detune=0.12):
    t = t_(d)
    out = np.zeros(len(t))
    for dt in (-detune, 0, detune):
        f = nf(m + dt)
        out += 2 * ((f * t) % 1) - 1
    out = onepole_vec(out / 3, 3200)
    return out * env(len(t), 0.01, d, sustain=0.7, curve=1.5) * 0.22


def pad(ms, d):
    t = t_(d)
    out = np.zeros(len(t))
    for m in ms:
        for dt in (-0.08, 0.08):
            out += np.sin(2 * np.pi * nf(m + dt) * t + np.sin(2 * np.pi * 0.3 * t))
    a = np.minimum(1, t / 0.6) * np.minimum(1, (d - t) / 0.6)
    return out / (2 * len(ms)) * a * 0.35


def boom(d=1.6):
    t = t_(d)
    f = 30 + 70 * np.exp(-t * 6)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 2.4)
    n = onepole_vec(rng.standard_normal(len(t)), 600) * np.exp(-t * 5) * 0.8
    return np.tanh((s + n) * 2.0) * 0.9


def whoosh(d=0.6, up=True):
    t = t_(d)
    n = rng.standard_normal(len(t))
    # sweep via moving band: mix low/high filtered with crossfade
    lo, hi = onepole_vec(n, 500), highpass_vec(n, 3000)
    k = t / d if up else 1 - t / d
    e = np.sin(np.pi * t / d) ** 2
    return ((1 - k) * lo + k * hi) * e * 0.6


def riser(d=1.0):
    t = t_(d)
    f = 200 * 2 ** (t / d * 3)
    s = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.12
    n = highpass_vec(rng.standard_normal(len(t)), 2500) * 0.25
    return (s + n * t / d) * (t / d) ** 2


def pop():
    t = t_(0.08)
    f = 900 + 1400 * np.exp(-t * 60)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 45) * 0.35


def thwip():
    t = t_(0.35)
    f = 2400 * np.exp(-t * 9) + 300
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9)
    return (s + highpass_vec(rng.standard_normal(len(t)), 4000) * np.exp(-t * 20) * 0.4) * 0.5


def thud():
    t = t_(0.4)
    f = 60 + 90 * np.exp(-t * 20)
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9) + onepole_vec(rng.standard_normal(len(t)), 900) * np.exp(-t * 25) * 0.6) * 0.8


def chime(base=76):
    out = np.zeros(int(SR * 1.6))
    for k, m in enumerate([base, base + 4, base + 7, base + 12]):
        s = pluck(m, 0.9, bright=2)
        i = int(k * 0.07 * SR)
        out[i:i + len(s)] += s[: len(out) - i]
    return out


def hiss(d=0.9):
    t = t_(d)
    n = highpass_vec(rng.standard_normal(len(t)), 3500)
    return n * np.sin(np.pi * t / d) * (0.6 + 0.4 * np.sin(2 * np.pi * 23 * t)) * 0.35

# ---------------- arrangement ----------------
E = 40  # E2
prog = [(E, [64, 67, 71]), (E - 4, [60, 64, 67]), (E - 2, [62, 66, 69]), (E - 5, [59, 63, 66])]  # Em C D B
mel_a = [76, None, 79, 76, None, 74, 71, None, 72, None, 71, 69, 71, None, 67, None]
mel_b = [76, 79, 83, 81, 79, None, 76, 79, 78, None, 74, 78, 75, None, 71, 75]

# Hook (0..2): drone + heartbeat + impact at 1.1
add(mus, 0.0, pad([40, 47, 52], 2.1), 1.1)
for tt in (0.0, 0.47, 0.94):
    add(mus, tt, kick(), 0.55)
add(sfx, 0.0, hiss(1.0), 0.8, pan=-0.4)
add(sfx, 0.15, whoosh(0.4), 0.5)
add(sfx, 1.1, boom(1.2), 1.0)
add(sfx, 1.1, thud(), 0.8)
add(sfx, 1.5, whoosh(0.5, up=True), 0.7)
add(sfx, 2.0, boom(1.4), 0.7)

beat0 = 2.0
def btime(b):
    return beat0 + b * BEAT

total_beats = int((33.3 - beat0) / BEAT) + 1
for b in range(total_beats):
    tb = btime(b)
    if tb >= 33.3:
        break
    bar, pos = divmod(b, 4)
    in_break = 20.6 <= tb < 23.3
    big = tb >= 23.3
    root, chord = prog[bar % 4]
    if in_break:
        if pos == 0:
            add(mus, tb, pad([m - 12 for m in chord] + chord, BEAT * 4 + 0.3), 1.0)
        # sad descending pluck
        add(mus, tb, pluck([71, 69, 67, 64][pos] - (bar % 2) * 2, 0.4, 0.6), 0.5)
        if tb > 22.3:  # build
            for s in range(4):
                add(mus, tb + s * BEAT / 4, clap(), 0.25 + 0.5 * (tb - 22.3))
        continue
    # drums
    add(mus, tb, kick(big), 0.9)
    if pos == 2 or (big and pos in (1, 3)):
        add(mus, tb, kick(big), 0.75 if not big else 0.85)
    if pos in (1, 3):
        add(mus, tb, clap(), 0.75)
    for s in range(2):
        add(mus, tb + s * BEAT / 2, hat(open_=(s == 1 and big)), 0.6 if s else 0.45, pan=0.3)
    if pos == 3 and bar % 2 == 1:
        for s in range(4):
            add(mus, tb + s * BEAT / 4, hat(), 0.35, pan=0.3)
    # bass: 8th notes with octave jumps
    for s in range(2):
        m = root + (12 if (s == 1 and pos % 2 == 1) else 0)
        add(mus, tb + s * BEAT / 2, bass(m, BEAT / 2 * 0.92), 0.9)
    # melody (16 steps per bar of 16ths? -> use 8ths over 2 bars)
    mel = mel_b if big else mel_a
    for s in range(2):
        idx = ((bar % 2) * 8 + pos * 2 + s)
        m = mel[idx]
        if m is not None:
            add(mus, tb + s * BEAT / 2, pluck(m, 0.18), 0.55, pan=-0.2)
            if big:
                add(mus, tb + s * BEAT / 2, saw(m, BEAT / 2 * 0.95), 0.9, pan=0.2)
    if big and pos == 0:
        add(mus, tb, pad(chord, BEAT * 4), 0.6)

# transitions / FX in music
add(sfx, 20.0, boom(1.2), 0.9)
add(sfx, 19.95, thud(), 0.9)
add(sfx, 22.3, riser(1.0), 0.9)
add(sfx, 23.3, boom(1.6), 1.0)
add(sfx, 23.25, whoosh(0.4), 0.8)
add(sfx, 14.05, thwip(), 0.9, pan=-0.3)
add(sfx, 14.4, thud(), 0.5)
for tt in (6.4, 13.4, 26.0):
    add(sfx, tt, thud(), 0.7)
add(sfx, 24.2, thwip(), 0.6)
add(sfx, 12.0, hiss(0.6), 0.6, pan=-0.5)
add(sfx, 18.6, hiss(0.6), 0.6, pan=-0.5)
add(sfx, 22.7, np.tile(pop(), 6), 0.5)  # alarm-ish
# finish
add(mus, 33.3, kick(True), 1.0)
add(mus, 33.3, pad([52, 59, 64, 67, 71], 1.9), 1.2)
add(sfx, 33.3, chime(76), 0.9)
add(sfx, 33.3, boom(1.4), 0.6)
add(sfx, 33.9, whoosh(0.3), 0.6)
add(sfx, 34.1, boom(1.0), 0.9)
add(sfx, 34.1, chime(83), 0.6)

# caption pops
sys.path.insert(0, '.')
tl = json.loads(subprocess.check_output(['node', '-e', 'console.log(JSON.stringify(require("./timeline.js")))']))
for i, L in enumerate(tl['lanes']):
    for c in L['cap']:
        add(sfx, c[0], pop(), 0.45, pan=[-0.4, -0.15, 0.15, 0.4][i])

# ---------------- mix ----------------
# simple sidechain: duck music under each kick-ish beat region + global fades
mix = mus * 0.8 + sfx * 0.9
fade = np.ones(N)
fe = int(0.5 * SR)
fade[-fe:] = np.linspace(1, 0, fe)
mix *= fade[:, None]
mix = np.tanh(mix * 1.1)
mix /= np.max(np.abs(mix)) + 1e-9
mix *= 0.89
pcm = (mix * 32767).astype(np.int16)
with wave.open('out/audio.wav', 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes(pcm.tobytes())
print('ok', DUR)
