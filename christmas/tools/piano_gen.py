# Generative "peaceful winter piano": composes slow original pieces (chords + simple melody) and renders them
# with Salamander Grand Piano samples (CC-BY 3.0, Alexander Holm), soft dynamics, sustain pedal, warm reverb.
# Usage: piano_gen.py SAMPLES_DIR OUT.wav SEED [minutes]
import sys, glob, os, re, numpy as np, soundfile as sf
from scipy.signal import fftconvolve, butter, sosfilt

SR = 48000
SDIR, OUT, SEED = sys.argv[1], sys.argv[2], int(sys.argv[3])
MINUTES = float(sys.argv[4]) if len(sys.argv) > 4 else 3.5
rng = np.random.default_rng(SEED)

# ---------- sampler ----------
LAYERS = {"v04": 40, "v08": 62, "v11": 82, "v12": 92}          # approx MIDI velocity of each layer
bank = {}
for f in glob.glob(os.path.join(SDIR, "*.wav")):
    m = re.match(r"(\d{3})_.*(v\d\d)\.wav", os.path.basename(f))
    if m: bank.setdefault(int(m.group(1)), {})[m.group(2)] = f
cache = {}
def load(f):
    if f not in cache:
        x, sr = sf.read(f, dtype="float32")
        if sr != SR:
            t = np.arange(int(len(x) * SR / sr)) * sr / SR
            x = np.stack([np.interp(t, np.arange(len(x)), x[:, c]) for c in range(2)], 1).astype(np.float32)
        cache[f] = x
    return cache[f]
roots = np.array(sorted(bank))
def note_audio(n, vel, dur):
    r = roots[np.argmin(np.abs(roots - n))]
    lay = min(bank[r], key=lambda k: abs(LAYERS[k] - vel))
    x = load(bank[r][lay])
    ratio = 2 ** ((n - r) / 12)
    L = int(min(len(x) / ratio, (dur + 1.2) * SR))
    t = np.arange(L) * ratio
    y = np.stack([np.interp(t, np.arange(len(x)), x[:, c]) for c in range(2)], 1)
    rel = int(0.9 * SR); hold = int(dur * SR)                  # damper release after pedal/key up
    env = np.ones(L, np.float32)
    if hold < L:
        k = min(rel, L - hold); env[hold:hold + k] = np.exp(-np.linspace(0, 5, k)); env[hold + k:] = 0
    gain = (vel / LAYERS[lay]) ** 1.0 * 0.5
    return (y * env[:, None] * gain).astype(np.float32)

# ---------- composer ----------
KEYS = [60, 62, 63, 65, 67, 57, 58]                         # C, D, Eb, F, G, A, Bb (major tonic)
MAJ = [0, 2, 4, 5, 7, 9, 11]
def chord(deg, key, ext):
    """scale-degree triad (+7th/9th) in key, returns pitch classes as offsets from key"""
    tones = [MAJ[(deg + i) % 7] + 12 * ((deg + i) // 7) for i in (0, 2, 4)]
    if ext >= 1: tones.append(MAJ[(deg + 6) % 7] + 12 * ((deg + 6) // 7))
    if ext >= 2: tones.append(MAJ[(deg + 1) % 7] + 12 * ((deg + 8) // 7))
    return tones
PROGS = [[0, 4, 5, 3], [5, 3, 0, 4], [0, 5, 3, 4], [3, 0, 4, 5], [0, 2, 3, 0], [5, 4, 3, 4], [0, 3, 5, 4], [3, 4, 2, 5]]
key = int(rng.choice(KEYS)); bpm = float(rng.uniform(62, 70)); beat = 60 / bpm
progA, progB = [PROGS[i] for i in rng.choice(len(PROGS), 2, replace=False)]
total = MINUTES * 60
events = []                                                 # (time, midi, vel, dur)
def human(t): return t + rng.normal(0, 0.012)
# melody motif: rhythm (beats) and scale steps, varied per section
def make_motif():
    R = [[2, 1, 1, 2, 2], [1.5, 0.5, 2, 2, 2], [3, 1, 2, 2], [1, 1, 2, 4], [2, 2, 1, 1, 2]]
    rh = R[int(rng.integers(len(R)))]
    return list(rh), [int(s) for s in rng.integers(-2, 3, len(rh))]
motA, motB = make_motif(), make_motif()
t = 0.0; bar = 4 * beat; section = 0
plan = ["intro"] + ["A", "A", "B", "A"] * 6
pat = int(rng.integers(0, 3))
mel_deg = 4                                                 # melody position in scale (degree index, around 5th)
for sec in plan:
    if t > total - 3 * bar: break
    prog = progB if sec == "B" else progA
    mot = motB if sec == "B" else motA
    dyn = {"intro": 0.8, "A": 1.0, "B": 1.12}[sec]
    for ci, deg in enumerate(prog * 2):                         # 8 bars per section
        if t > total - 3 * bar: break
        ext = int(rng.choice([0, 1, 1, 2]))
        c = chord(deg, key, ext)
        bass = key - 24 + MAJ[deg] - (12 if MAJ[deg] > 5 else 0)
        events.append((human(t), bass, rng.uniform(36, 43) * dyn, 4 * beat))
        lh = [key - 12 + x for x in c]
        if pat == 0:      # flowing arpeggio
            seq = [lh[0], lh[1], lh[2], lh[-1] + (12 if len(lh) < 4 else 0), lh[2], lh[1]]
            for k in range(8):
                events.append((human(t + k * beat / 2), seq[k % len(seq)], rng.uniform(32, 42) * dyn, (8 - k) * beat / 2))
        elif pat == 1:    # soft block chord + echo
            for x in lh[1:]: events.append((human(t + 0.02 * rng.random()), x, rng.uniform(34, 42) * dyn, 4 * beat))
            for x in lh[1:3]: events.append((human(t + 2 * beat), x + 12, rng.uniform(28, 36) * dyn, 2 * beat))
        else:             # gentle broken chord on beats
            for k, x in enumerate([lh[0], lh[2], lh[1], lh[2]]):
                events.append((human(t + k * beat), x, rng.uniform(32, 42) * dyn, (4 - k) * beat))
        # melody (not in intro); every other bar sparse
        if sec != "intro":
            rh, steps = mot
            if ci % 2 == 1: rh, steps = [2, 2], [int(rng.integers(-1, 2)), 0]
            tt = t
            for d, s in zip(rh, steps):
                if tt >= t + 4 * beat - 1e-6: break
                mel_deg = int(np.clip(mel_deg + s, 2, 11))
                p = key + MAJ[mel_deg % 7] + 12 * (mel_deg // 7)
                pcs = [(key + x) % 12 for x in c]
                if tt == t and p % 12 not in pcs:              # land on chord tones on downbeats
                    p = min([q for q in range(p - 2, p + 3) if q % 12 in pcs] or [p], key=lambda q: abs(q - p))
                events.append((human(tt), p, rng.uniform(46, 58) * dyn, d * beat * 1.1))
                tt += d * beat
        t += bar
# final chord, slower
c = chord(0, key, 2)
for i, x in enumerate([key - 24] + [key - 12 + y for y in c] + [key + 7, key + 12]):
    events.append((t + i * 0.09, x, 40 - i, 8.0))
end = t + 10

# ---------- render ----------
mix = np.zeros((int((end + 2) * SR), 2), np.float32)
for (tt, n, v, d) in events:
    if n < 21 or n > 108: continue
    y = note_audio(n, v, d); s = int(max(tt, 0) * SR)
    mix[s:s + len(y)] += y[:len(mix) - s]
# warm "felt" tone + room reverb
mix = sosfilt(butter(2, 4200, "low", fs=SR, output="sos"), mix, axis=0)
mix = sosfilt(butter(2, 85, "high", fs=SR, output="sos"), mix, axis=0).astype(np.float32)
ir_len = int(3.2 * SR); tt = np.arange(ir_len) / SR
ir = np.stack([rng.normal(0, 1, ir_len) * np.exp(-tt / 0.9) for _ in range(2)], 1).astype(np.float32)
ir = sosfilt(butter(2, 3000, "low", fs=SR, output="sos"), ir, axis=0); ir /= np.sqrt((ir ** 2).sum(0))
wet = np.stack([fftconvolve(mix[:, c], ir[:, c])[:len(mix)] for c in range(2)], 1)
out = 0.72 * mix + 0.38 * wet
out /= np.abs(out).max() + 1e-9; out *= 0.7
fade = int(4 * SR); out[-fade:] *= np.linspace(1, 0, fade)[:, None]
sf.write(OUT, out, SR, subtype="PCM_16")
print(f"seed={SEED} key={key} bpm={bpm:.1f} pattern={pat} len={len(out)/SR:.1f}s notes={len(events)}")
