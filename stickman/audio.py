"""Procedural soundtrack: emotional piano -> driving build -> epic hit -> soft resolve, plus SFX.
Everything is synthesized with numpy, so there are no licensing issues."""
import math
import wave

import numpy as np

SR = 44100
rng = np.random.default_rng(7)


def note(n):
    """MIDI note number -> Hz."""
    return 440.0 * 2 ** ((n - 69) / 12)


def env_adsr(n, a=0.005, d=0.0, s=1.0, r=0.05):
    t = np.arange(n) / SR
    e = np.ones(n)
    na = max(1, int(a * SR))
    e[:na] = np.linspace(0, 1, na)
    nr = max(1, int(r * SR))
    if nr < n:
        e[-nr:] *= np.linspace(1, 0, nr)
    return e


def bandpass(x, lo, hi):
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    X[(f < lo) | (f > hi)] = 0
    return np.fft.irfft(X, len(x))


def piano(freq, dur, vel=0.5):
    n = int(dur * SR)
    t = np.arange(n) / SR
    out = np.zeros(n)
    for h, amp in ((1, 1.0), (2, 0.45), (3, 0.22), (4, 0.12), (5, 0.06), (6, 0.03)):
        dec = 1.6 + 0.9 * h + freq / 400
        out += amp * np.sin(2 * math.pi * freq * h * t * (1 + 0.0004 * h)) * np.exp(-t * dec)
    out *= env_adsr(n, 0.004, r=0.08)
    return out * vel * 0.35


def pad(freqs, dur, vel=0.3):
    n = int(dur * SR)
    t = np.arange(n) / SR
    out = np.zeros(n)
    for f in freqs:
        for det in (-0.25, 0.0, 0.27):
            ff = f * 2 ** (det / 12 / 4)
            out += np.sin(2 * math.pi * ff * t) + 0.25 * np.sin(2 * math.pi * 2 * ff * t)
    out /= max(1, len(freqs) * 3)
    a = min(0.8, dur / 3)
    out *= env_adsr(n, a, r=min(0.9, dur / 3))
    return out * vel


def brass(freqs, dur, vel=0.3):
    n = int(dur * SR)
    t = np.arange(n) / SR
    out = np.zeros(n)
    for f in freqs:
        for h in range(1, 9):
            out += np.sin(2 * math.pi * f * h * t) / h ** 1.25
    out /= max(1, len(freqs)) * 2.2
    out *= env_adsr(n, 0.06, r=0.25)
    return out * vel


def kick(vel=1.0):
    n = int(0.35 * SR)
    t = np.arange(n) / SR
    f = 45 + 90 * np.exp(-t * 30)
    ph = 2 * math.pi * np.cumsum(f) / SR
    return np.sin(ph) * np.exp(-t * 9) * vel * 0.9


def snare(vel=1.0):
    n = int(0.25 * SR)
    t = np.arange(n) / SR
    nz = bandpass(rng.standard_normal(n), 1200, 9000) * np.exp(-t * 18)
    body = np.sin(2 * math.pi * 190 * t) * np.exp(-t * 25)
    return (nz * 0.5 + body * 0.5) * vel * 0.6


def hat(vel=1.0):
    n = int(0.06 * SR)
    t = np.arange(n) / SR
    return bandpass(rng.standard_normal(n), 7000, 16000) * np.exp(-t * 70) * vel * 0.25


def boom(vel=1.0):
    n = int(2.5 * SR)
    t = np.arange(n) / SR
    f = 32 + 60 * np.exp(-t * 6)
    low = np.sin(2 * math.pi * np.cumsum(f) / SR) * np.exp(-t * 1.6)
    nz = bandpass(rng.standard_normal(n), 40, 900) * np.exp(-t * 4) * 0.5
    return (low + nz) * vel


# ------------------------------------------------------------------ SFX
def sfx_punch(vel=1.0):
    n = int(0.22 * SR)
    t = np.arange(n) / SR
    thump = np.sin(2 * math.pi * (70 + 80 * np.exp(-t * 40)) * t) * np.exp(-t * 22)
    slap = bandpass(rng.standard_normal(n), 300, 4000) * np.exp(-t * 60)
    return (thump * 0.9 + slap * 0.7) * vel


def sfx_whoosh(dur=0.35, vel=0.5):
    n = int(dur * SR)
    t = np.linspace(0, 1, n)
    nz = bandpass(rng.standard_normal(n), 300, 3500)
    return nz * np.sin(math.pi * t) ** 2 * vel * 0.4


def sfx_pop(vel=0.35):
    n = int(0.09 * SR)
    t = np.arange(n) / SR
    return np.sin(2 * math.pi * (700 + 900 * t / 0.09) * t) * np.exp(-t * 45) * vel


def sfx_bell(vel=0.6):
    n = int(2.2 * SR)
    t = np.arange(n) / SR
    out = np.zeros(n)
    for r, a, d in ((1, 1, 1.6), (2.76, 0.5, 2.5), (5.4, 0.3, 4), (8.9, 0.15, 6)):
        out += a * np.sin(2 * math.pi * 820 * r * t) * np.exp(-t * d)
    return out * vel * 0.35


def sfx_alarm(dur=1.6, vel=0.25):
    n = int(dur * SR)
    t = np.arange(n) / SR
    beep = np.sign(np.sin(2 * math.pi * 1250 * t)) * ((t * 8) % 1 < 0.5) * ((t * 2) % 1 < 0.6)
    return bandpass(beep, 300, 6000) * vel


def sfx_crowd(dur=4.0, vel=0.4):
    n = int(dur * SR)
    t = np.arange(n) / SR
    nz = bandpass(rng.standard_normal(n), 250, 2500)
    mod = 0.7 + 0.3 * np.sin(2 * math.pi * 3.1 * t) * np.sin(2 * math.pi * 0.7 * t)
    e = np.minimum(1, t / 0.3) * np.minimum(1, (dur - t) / 1.2)
    return nz * mod * e * vel * 0.5


def sfx_rain(dur=3.0, vel=0.2):
    n = int(dur * SR)
    t = np.arange(n) / SR
    e = np.minimum(1, t / 0.5) * np.minimum(1, (dur - t) / 0.5)
    return bandpass(rng.standard_normal(n), 1500, 12000) * e * vel * 0.3


def sfx_thud(vel=0.8):
    n = int(0.4 * SR)
    t = np.arange(n) / SR
    return (np.sin(2 * math.pi * (55 + 40 * np.exp(-t * 20)) * t) * np.exp(-t * 10)
            + bandpass(rng.standard_normal(n), 80, 800) * np.exp(-t * 25) * 0.4) * vel


def sfx_steps(dur=2.0, rate=2.2, vel=0.25):
    n = int(dur * SR)
    out = np.zeros(n)
    k = int(0.08 * SR)
    t = np.arange(k) / SR
    step = bandpass(rng.standard_normal(k), 100, 1500) * np.exp(-t * 50)
    for i in range(int(dur * rate)):
        p = int(i / rate * SR)
        out[p:p + k] += step[: n - p] if p + k > n else step
    return out * vel


def sfx_door(vel=0.4):
    n = int(0.6 * SR)
    t = np.arange(n) / SR
    creak = np.sin(2 * math.pi * (300 + 120 * np.sin(t * 20)) * t) * np.exp(-t * 6) * 0.3
    return creak * vel


def sfx_rope(dur=3.0, rate=2.5, vel=0.3):
    n = int(dur * SR)
    out = np.zeros(n)
    k = int(0.05 * SR)
    t = np.arange(k) / SR
    tick = bandpass(rng.standard_normal(k), 2000, 9000) * np.exp(-t * 90)
    for i in range(int(dur * rate)):
        p = int(i / rate * SR)
        if p + k < n:
            out[p:p + k] += tick
    return out * vel


SFX = dict(punch=sfx_punch, whoosh=sfx_whoosh, pop=sfx_pop, bell=sfx_bell, alarm=sfx_alarm,
           crowd=sfx_crowd, rain=sfx_rain, thud=sfx_thud, steps=sfx_steps, door=sfx_door,
           rope=sfx_rope, boom=boom)


# ------------------------------------------------------------------ music
PROG = [  # Am, F, C, G  (i - VI - III - VII)
    [57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62],
]
BASS = [45, 41, 48, 43]


def add(buf, sig, t0, gain=1.0):
    i = int(t0 * SR)
    if i >= len(buf) or i < 0:
        return
    j = min(len(buf), i + len(sig))
    buf[i:j] += sig[: j - i] * gain


def music(total, sections, bpm=88):
    """sections: list of (start, end, mode) with mode in sad|build|epic|resolve|silence."""
    buf = np.zeros(int((total + 3) * SR))
    beat = 60 / bpm
    bar = beat * 4

    def mode_at(t):
        for a, b, m in sections:
            if a <= t < b:
                return m
        return "silence"

    nbars = int(total / bar) + 2
    for bi in range(nbars):
        t0 = bi * bar
        if t0 >= total:
            break
        m = mode_at(t0 + 0.01)
        ch = PROG[bi % 4]
        bass = BASS[bi % 4]
        if m == "silence":
            continue
        # piano arpeggio: 8th notes
        arp = [ch[0] + 12, ch[1] + 12, ch[2] + 12, ch[1] + 24, ch[2] + 12, ch[1] + 12, ch[0] + 12, ch[2]]
        vel = {"sad": 0.42, "build": 0.5, "epic": 0.55, "resolve": 0.4}[m]
        step = beat / 2 if m != "resolve" else beat
        for k in range(8 if m != "resolve" else 4):
            tt = t0 + k * step
            if tt < total and mode_at(tt) == m:
                add(buf, piano(note(arp[k]), 1.6, vel * (1.0 if k % 2 == 0 else 0.75)), tt)
        add(buf, piano(note(bass), bar * 1.1, 0.45), t0)
        add(buf, pad([note(x) for x in ch], bar + 0.6, {"sad": 0.12, "build": 0.18, "epic": 0.22, "resolve": 0.12}[m]), t0)
        if m in ("build", "epic"):
            for k in range(4):
                tt = t0 + k * beat
                if tt < total and mode_at(tt) in ("build", "epic"):
                    add(buf, kick(0.8 if m == "build" else 1.0), tt)
                    add(buf, hat(0.8), tt + beat / 2)
                    if m == "epic" and k in (1, 3):
                        add(buf, snare(0.9), tt)
        if m == "epic":
            add(buf, brass([note(x) for x in [ch[0] - 12, ch[0], ch[1], ch[2]]], bar, 0.22), t0)
            add(buf, piano(note(bass - 12), bar, 0.6), t0)
    return buf


def make(path, total, sections, sfx_events, master=0.0):
    buf = music(total, sections)
    for ev in sfx_events:
        name, t0 = ev[0], ev[1]
        kw = ev[2] if len(ev) > 2 else {}
        gain = kw.pop("gain", 1.0) if isinstance(kw, dict) else 1.0
        add(buf, SFX[name](**kw), t0, gain)
    buf = buf[: int(total * SR)]
    # fade out end
    fo = int(1.2 * SR)
    buf[-fo:] *= np.linspace(1, 0, fo)
    # soft limiter + loudness target (~ -16 dB RMS like the reference)
    rms = np.sqrt(np.mean(buf ** 2)) + 1e-9
    buf *= (10 ** (-15.5 / 20)) / rms
    buf = np.tanh(buf * 1.1) / np.tanh(1.1)
    peak = np.max(np.abs(buf))
    if peak > 0.89:
        buf *= 0.89 / peak
    st = np.stack([buf, np.roll(buf, 220) * 0.96], axis=1)
    data = (st * 32767).astype(np.int16)
    with wave.open(path, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(data.tobytes())
    return path
