"""Звук v2: чистая тональная музыка БЕЗ шумовых слоёв (нет гула, волн, шейкера, райзера),
умеренные SFX из библиотеки, голос Kokoro. python3 audio2.py <sfx_dir> <vo.wav> <out.wav>"""
import sys, subprocess, numpy as np
import audio as A0
A0.DUR = DUR = 59.4
A0.N = N = int(A0.SR * DUR)
SR = A0.SR
from audio import load, tvec, env_adsr, lp, saw, sine, note, add, pl, ding, deflate, tick

def cboom(dur=1.2, f0=70):
    """Чистый саб-удар (без шумового щелчка)."""
    n = int(dur * SR); t = tvec(n)
    f = f0 * np.exp(-t * 3) + 32
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 3.2) * np.clip(t / 0.004, 0, 1)

def pad(ms, dur, cutoff=1600):
    n = int(dur * SR); x = np.zeros(n)
    for m in ms:
        f = note(m); x += sine(f, n) + 0.35 * sine(2 * f * 1.002, n) + 0.15 * sine(3 * f, n)
    x /= len(ms) * 1.5
    return x * env_adsr(n, min(0.6, dur / 3), 0.01, 1, min(0.8, dur / 3))

def bass(m, dur):
    n = int(dur * SR)
    x = 0.8 * sine(note(m), n) + 0.3 * lp(saw(note(m), n), 500)
    return x * env_adsr(n, 0.004, dur * 0.8, 0, 0.02)

def pulse(m, t0, t1, g=0.3, step=0.25, notes=None):
    k = 0; t = t0
    while t < t1 - 0.05:
        mm = notes[(k // 8) % len(notes)] if notes else m
        add(m_, bass(mm, step * 0.9), t, g); t += step; k += 1

def trem(m1, m2, t0, t1, g=0.08):
    n = int((t1 - t0) * SR); tt = tvec(n)
    x = (sine(note(m1), n) + sine(note(m2), n)) * 0.5 * (0.6 + 0.4 * np.sin(2 * np.pi * 10 * tt))
    add(m_, x * env_adsr(n, 0.5, 0.01, 1, 0.5), t0, g)

def arp(ch, t0, t1, g=0.2, step=0.25):
    k = 0; t = t0
    while t < t1 - 0.05:
        add(m_, pl(ch[k % len(ch)] + 12, 0.5), t, g, pan=0.25 if k % 2 else -0.25); t += step; k += 1

def uke(t0, t1, g=0.28):
    prog = [(57, 61, 64, 69), (62, 66, 69, 74), (64, 68, 71, 76), (57, 61, 64, 69)]
    tb = t0; k = 0
    while tb < t1 - 0.05:
        ch = prog[k % 4]
        for s_ in [0, 0.5, 0.75, 1.25, 1.5]:
            ts = tb + s_ * 0.5
            if ts >= t1: break
            for j, mm in enumerate(ch if s_ in (0, 0.75) else ch[::-1]):
                add(m_, pl(mm, 0.8), ts + j * 0.012, g * (0.8 if s_ % 0.5 else 1.0), pan=-0.2)
        add(m_, cboom(0.35, 90), tb, 0.3); add(m_, cboom(0.35, 90), tb + 1.0, 0.25)
        tb += 2.0; k += 1

m_ = np.zeros((N, 2))
def music():
    # 0–8.55 тревога
    pulse(None, 0.0, 8.5, 0.30, notes=[33, 33, 34, 31])
    for t in np.arange(0.0, 8.5, 1.0): add(m_, cboom(0.9, 60), t, 0.45)
    trem(76, 77, 0.0, 8.55, 0.07)
    add(m_, pad([45, 48, 52], 8.55), 0, 0.25)
    # 8.55–10.05 «Except you» — тишина и спокойный аккорд
    add(m_, pad([60, 64, 67, 71], 1.6, 2000), 8.55, 0.3)
    # 10.05–17.75 гений: героика
    add(m_, cboom(1.5, 50), 10.05, 0.8); add(m_, cboom(1.5, 50), 10.85, 0.7)
    add(m_, pad([57, 61, 64, 69], 7.7), 10.05, 0.32)
    arp([57, 61, 64, 69, 64, 61], 10.3, 16.3, 0.2)
    pulse(None, 12.0, 16.3, 0.18, step=0.5, notes=[45, 45, 41, 43])
    add(m_, cboom(1.4, 55), 16.95, 0.8)
    # 17.75–28.15 приводнение и вода
    pulse(None, 17.75, 28.1, 0.26, notes=[33, 33, 36, 31])
    for t in np.arange(17.75, 28.1, 2.0): add(m_, cboom(0.9, 60), t, 0.4)
    add(m_, cboom(1.8, 45), 19.25, 1.0); add(m_, cboom(1.2, 55), 21.3, 0.6)
    trem(76, 77, 22.45, 28.15, 0.06)
    # 28.15–31.9 хитрая пиццикато-тема ZERO
    mel = [69, 72, 76, 72, 74, 71, 67, 71, 69, 72, 76, 79, 77, 76, 74]
    for i, mm in enumerate(mel): add(m_, pl(mm, 0.4), 28.3 + i * 0.25, 0.28, pan=0.3 if i % 2 else -0.3)
    # 31.9–39.2 нарастание
    pulse(None, 31.9, 39.1, 0.28, notes=[33, 35, 36, 38])
    add(m_, pad([45, 52, 57], 7.3, 1200), 31.9, 0.22)
    add(m_, cboom(1.2, 55), 38.54, 0.8)
    # 39.58–48.9 героика + таймер
    add(m_, cboom(1.6, 50), 39.58, 1.0)
    add(m_, pad([57, 61, 64, 69], 7.9), 39.58, 0.32)
    arp([57, 61, 64, 69, 64, 61], 40.0, 47.4, 0.2)
    pulse(None, 42.3, 47.4, 0.18, step=0.5, notes=[45, 45, 42, 40])
    add(m_, cboom(1.2, 55), 43.2, 0.6); add(m_, cboom(1.2, 55), 44.95, 0.6)
    add(m_, pad([45, 48, 52, 56], 1.5, 900), 47.45, 0.45); add(m_, cboom(1.8, 45), 47.45, 0.9)
    for k in range(3): add(m_, tick(), 47.45 + k * 0.5, 0.3)
    # 48.9–52.6 укулеле «отпуск», обрыв
    uke(48.9, 52.6)
    add(m_, pad([44, 47, 50], 1.5, 700), 52.6, 0.35)
    # 53.95–59.4 ночь, радио
    add(m_, pad([45, 48, 52], 3.5, 800), 53.95, 0.3)
    pulse(None, 55.6, 57.35, 0.2, step=0.5, notes=[33])
    add(m_, cboom(2.0, 42), 57.4, 1.1)
    add(m_, pad([45, 49, 52, 56], 2.0, 1400), 57.4, 0.4)
    return m_

def main():
    sfxd, vo_path, out = sys.argv[1:4]
    S = lambda n: load(f"{sfxd}/{n}.wav")
    fx = np.zeros((N, 2))
    events = [
        ("explosion", 0.0, 0.45), ("whoosh2", 0.05, 0.4), ("whoosh1", 2.28, 0.4), ("pop", 2.4, 0.35), ("pop", 2.5, 0.3), ("pop", 2.6, 0.3),
        ("beeps", 2.7, 0.25), ("pop", 3.0, 0.35), ("whoosh2", 4.68, 0.35), ("pop", 5.2, 0.35), ("whoosh1", 7.3, 0.35),
        ("whoosh2", 8.53, 0.35), ("whoosh1", 10.03, 0.4), ("impact", 10.85, 0.45), ("beeps", 12.05, 0.25), ("pop", 13.2, 0.3),
        ("whoosh2", 16.35, 0.45), ("click", 16.95, 0.4), ("whoosh1", 17.73, 0.35), ("splash", 19.25, 0.5), ("impact", 19.25, 0.4),
        ("whoosh2", 20.18, 0.35), ("heavy", 21.3, 0.5), ("whoosh1", 22.43, 0.35), ("heavy", 25.6, 0.45),
        ("whoosh2", 26.28, 0.35), ("scratch", 27.3, 0.45), ("pop", 27.35, 0.3), ("whoosh1", 28.13, 0.35), ("page", 28.3, 0.45), ("page", 30.0, 0.35),
        ("whoosh2", 31.88, 0.35), ("click", 34.1, 0.35), ("pop", 35.3, 0.35), ("tear", 37.35, 0.5), ("whoosh1", 37.85, 0.3),
        ("click", 38.55, 0.55), ("whoosh2", 38.58, 0.4), ("impact", 39.58, 0.5), ("pop", 39.63, 0.45), ("ooh", 40.1, 0.4), ("laugh", 40.6, 0.25),
        ("whoosh1", 42.28, 0.4), ("pop", 43.2, 0.35), ("pop", 44.95, 0.35), ("beeps", 47.45, 0.3),
        ("whoosh2", 48.85, 0.35), ("pop", 48.95, 0.3), ("laugh", 49.3, 0.25), ("whoosh1", 51.38, 0.35), ("pop", 52.7, 0.3),
        ("whoosh2", 53.93, 0.35), ("pop", 54.3, 0.3), ("beeps", 55.6, 0.3), ("impact", 57.4, 0.55), ("whoosh1", 57.38, 0.4),
    ]
    cache = {}
    for name, t0, g in events:
        if name not in cache: cache[name] = S(name)
        add(fx, cache[name], t0, g)
    add(fx, ding(), 31.05, 0.45)
    add(fx, deflate(), 27.4, 0.35)
    mus = music()
    vo = load(vo_path)
    voice = np.zeros((N, 2)); add(voice, vo, 0.0, 1.0)
    from scipy.ndimage import uniform_filter1d
    venv = uniform_filter1d(np.abs(voice[:, 0]), int(0.15 * SR))
    duck = 1 - 0.5 * np.clip(venv / (venv.max() * 0.15), 0, 1)
    mix = voice * 1.0 + mus * duck[:, None] * 0.5 + fx * 0.45
    fade = np.clip((DUR - tvec(N)) / 0.5, 0, 1); mix *= fade[:, None]
    mix /= np.max(np.abs(mix)) / 0.95
    mix.astype(np.float32).tofile(out + ".f32")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", out + ".f32",
                    "-af", "highpass=f=35,loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", str(SR), out], check=True)
    import os; os.remove(out + ".f32")

if __name__ == "__main__":
    main()
