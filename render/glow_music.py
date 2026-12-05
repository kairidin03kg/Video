"""Synthesize a soft 15 s music bed + chimes for glow_clip. Usage: python3 glow_music.py out.wav"""
import sys, wave, numpy as np
SR = 44100; T = 15.0; t = np.arange(int(SR * T)) / SR
def f(n): return 440 * 2 ** ((n - 69) / 12)
out = np.zeros_like(t)
chords = [(0, 3, [48, 55, 64, 67]), (3, 5.5, [45, 52, 60, 64]), (5.5, 8, [41, 53, 60, 65]),
          (8, 11, [43, 55, 62, 67]), (11, 15, [48, 55, 64, 67, 72])]
for a, b, notes in chords:
    m = (t >= a - 0.3) & (t < b + 0.6); tt = t[m] - a
    env = np.clip(tt / 0.6, 0, 1) * np.clip((b + 0.6 - t[m]) / 0.9, 0, 1)
    for n in notes:
        v = np.sin(2 * np.pi * f(n) * tt) + 0.3 * np.sin(4 * np.pi * f(n) * tt + 0.5)
        out[m] += 0.05 * env * v * (1 + 0.15 * np.sin(2 * np.pi * 0.5 * tt))
def chime(at, notes, amp=0.16, step=0.09):
    global out
    for i, n in enumerate(notes):
        s = at + i * step; m = t >= s; tt = t[m] - s
        out[m] += amp * np.exp(-tt * 3.2) * (np.sin(2 * np.pi * f(n) * tt) + 0.4 * np.sin(2 * np.pi * f(n) * 2.01 * tt))
# falling star whoosh-chime, catch, halo, lights on, title
chime(3.2, [84, 88, 91, 96], 0.08, 0.12)
chime(4.5, [79, 84], 0.18)
chime(5.6, [72, 76, 79, 84, 88, 91], 0.12, 0.07)
chime(11.2, [84, 86, 88, 91, 93, 96, 98, 100], 0.07, 0.18)
chime(12.7, [72, 79, 84], 0.12, 0.05)
out *= np.clip((T - t) / 1.2, 0, 1)
out = np.tanh(out * 1.2) * 0.8
d = (out * 32767).astype(np.int16)
with wave.open(sys.argv[1], "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(d.tobytes())
