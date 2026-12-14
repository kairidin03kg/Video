"""Звук эпизода 3 (гориллы, 14:37): голос Kokoro + чистая тональная музыка по частям сюжета
+ синтезированные тональные SFX (удары в грудь, рёв, барабан-бревно, дрон, вертолёт, пчёлы)
+ библиотечные SFX (whoosh/pop/impact). Без шумовых подложек (дождь не шумом).
python3 audio6.py <sfx_dir> <vo> <out.wav>"""
import sys, os, subprocess, numpy as np
import audio as A0
import make6 as K
from audio import load, tvec
import audio2 as A2
from audio5 import groan

DUR = K.DUR; SR = A0.SR; N = int(SR * DUR)
A0.N = N; A0.DUR = DUR
def _add(buf, x, t0, gain=1.0, pan=0.0):
    if t0 < 0:
        x = x[int(-t0 * SR):]; t0 = 0.0
    if t0 >= DUR - 0.05: return
    A0.add(buf, x, t0, gain, pan)
T = lambda ph, a=0: K.at(ph, a)

def env(n, a, r):
    t = tvec(n); d = n / SR
    return np.minimum(1, t / a) * np.minimum(1, np.maximum(0, (d - t)) / r)

def thump(f0=70, dur=0.35):
    """Глухой удар (грудь гориллы): синус с падающей частотой."""
    n = int(SR * dur); t = tvec(n)
    f = f0 * (1 + 1.2 * np.exp(-t * 30)); ph = 2 * np.pi * np.cumsum(f) / SR
    return (np.sin(ph) + 0.3 * np.sin(2 * ph)) * np.exp(-t * 11) * env(n, 0.003, 0.05)

def chest(n=6, rate=0.11, f0=72):
    out = np.zeros(int(SR * (n * rate + 0.5)))
    for k in range(n):
        x = thump(f0 * (1 if k % 2 else 1.08)); i = int(k * rate * SR); out[i:i + len(x)] += x * (0.8 + 0.2 * (k % 2))
    return out / np.max(np.abs(out))

def logdrum(f0=95):
    """Полое бревно: тон + обертон 2.7x, длинный хвост."""
    n = int(SR * 1.4); t = tvec(n)
    f = f0 * (1 + 0.5 * np.exp(-t * 25))
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sin(ph) * np.exp(-t * 4.5) + 0.35 * np.sin(2.7 * ph) * np.exp(-t * 9) + 0.15 * np.sin(4.1 * ph) * np.exp(-t * 14)
    return x * env(n, 0.002, 0.2) / 1.2

def grunt(f0=110, dur=0.5, seed=0):
    return groan(dur, f0, seed)

def roar():
    g = groan(1.6, 75, 7) + 0.6 * groan(1.6, 112, 8)
    return g / np.max(np.abs(g))

def drone_buzz(dur=3.0):
    n = int(SR * dur); t = tvec(n)
    f = 210 * (1 + 0.01 * np.sin(2 * np.pi * 7 * t)); ph = 2 * np.pi * np.cumsum(f) / SR
    x = sum(np.sin(k * ph) / k ** 1.3 for k in range(1, 10))
    return x * env(n, 0.6, 0.8) * 0.25

def heli(dur=5.0):
    """Вертолёт: низкий тон, промодулированный частотой лопастей (тонально, без шума)."""
    n = int(SR * dur); t = tvec(n)
    blade = 0.5 + 0.5 * np.maximum(0, np.sin(2 * np.pi * 11 * t)) ** 3
    x = (np.sin(2 * np.pi * 58 * t) + 0.5 * np.sin(2 * np.pi * 116 * t) + 0.2 * np.sin(2 * np.pi * 174 * t)) * blade
    return x * env(n, 1.0, 1.2) * 0.6

def bees(dur=3.0):
    n = int(SR * dur); t = tvec(n); out = np.zeros(n)
    for k, f0 in enumerate((230, 245, 262, 280, 300)):
        f = f0 * (1 + 0.03 * np.sin(2 * np.pi * (5 + k) * t + k)); ph = 2 * np.pi * np.cumsum(f) / SR
        out += sum(np.sin(j * ph) / j ** 1.5 for j in range(1, 7))
    return out * env(n, 0.3, 0.6) / 10

def skip_plip(f0=900):
    n = int(SR * 0.12); t = tvec(n)
    f = f0 * (1 + 1.5 * np.exp(-t * 60)); ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * np.exp(-t * 40)

def music():
    A2.N = N; A2.DUR = DUR; A2.m_ = np.zeros((N, 2)); A2.add = _add
    m = A2.m_; pad, cboom, pl = A2.pad, A2.cboom, A2.pl
    # ХУК 0–31: напряжение, пульс, удары
    A2.pulse(None, 0.0, 23.7, 0.22, step=0.25, notes=[33, 33, 36, 34])
    A2.trem(76, 77, 4.8, 23.7, 0.05)
    _add(m, pad([45, 48, 52], 24, 800), 0.0, 0.2)
    for t0 in (0.0, 4.8, 17.4, 23.7):
        _add(m, cboom(1.8, 42), t0, 0.8)
    _add(m, pad([45, 52, 57, 60], 8, 1400), 23.7, 0.22)
    # Младенец 31–104: нежная тема
    _add(m, pad([45, 48, 52, 55], 47.9 - 31.2, 700), 31.2, 0.2)
    for i, mm in enumerate([64, 62, 60, 59, 57, 59, 60, 57]):
        _add(m, pl(mm, 1.3), 33 + i * 1.3, 0.13)
    _add(m, cboom(2.0, 45), 47.9, 0.5)
    _add(m, pad([57, 61, 64, 69], 59.3 - 47.9, 1500), 47.9, 0.2)
    A2.uke(59.3, 125.3, 0.18)
    _add(m, pad([50, 54, 57, 62], 125.3 - 59.3, 1300), 59.3, 0.13)
    # Леопард 125–191: тьма → барабан → триумф
    _add(m, cboom(2.2, 40), 125.3, 0.8)
    _add(m, pad([45, 48, 51], 160.5 - 127.8, 700), 127.8, 0.22)
    A2.trem(76, 77, 130, 160.5, 0.05)
    A2.pulse(None, 142.9, 160.5, 0.16, step=0.5, notes=[33, 33, 31, 29])
    A2.pulse(None, 160.5, 175.6, 0.22, step=0.25, notes=[33, 36, 38, 36])
    _add(m, pad([57, 61, 64, 69], 191.4 - 175.6, 1500), 175.6, 0.18)
    _add(m, cboom(1.8, 45), 187.8, 0.6)
    _add(m, cboom(2.2, 40), 191.4, 0.8)
    # Инструменты / карта 194–261: изобретательная тема
    A2.uke(194.2, 244.3, 0.2)
    A2.arp([62, 66, 69, 74, 69, 66], 228.1, 244.3, 0.13, step=0.5)
    _add(m, pad([50, 54, 57, 62], 244.3 - 194.2, 1300), 194.2, 0.14)
    # Брутус 244–302: дерзко, вызов, победа
    _add(m, pad([45, 48, 52], 261.5 - 244.3, 800), 244.3, 0.18)
    A2.pulse(None, 246.0, 261.5, 0.12, step=0.5, notes=[45, 45, 43, 41])
    _add(m, cboom(2.2, 40), 261.5, 0.8)
    A2.pulse(None, 264.3, 282.8, 0.2, step=0.25, notes=[33, 33, 34, 31])
    A2.arp([57, 61, 64, 69, 64, 61], 282.8, 302.1, 0.14, step=0.25)
    _add(m, pad([57, 61, 64, 69], 302.1 - 282.8, 1500), 282.8, 0.18)
    _add(m, cboom(2.0, 45), 298.9, 0.7)
    # Наводнение 302–396: тревога → план → катастрофа → тепло
    _add(m, cboom(2.2, 40), 302.1, 0.7)
    _add(m, pad([45, 48, 52], 342.8 - 302.1, 700), 302.1, 0.2)
    A2.pulse(None, 318.3, 342.8, 0.13, step=0.5, notes=[33, 33, 31, 29])
    A2.arp([57, 60, 64, 69, 64, 60], 342.8, 369.6, 0.12, step=0.5)
    _add(m, pad([45, 52, 57, 60], 369.6 - 342.8, 1300), 342.8, 0.14)
    _add(m, cboom(2.4, 38), 369.6, 1.0)
    A2.pulse(None, 369.6, 384.6, 0.22, step=0.25, notes=[33, 33, 34, 31])
    A2.trem(76, 77, 369.6, 384.6, 0.06)
    _add(m, pad([57, 61, 64, 69], 396.6 - 384.6, 1800), 384.6, 0.2)
    # Дрон / Амара / блокнот 396–480: загадка → шок
    _add(m, cboom(2.0, 42), 396.6, 0.7)
    _add(m, pad([50, 53, 57], 441.3 - 396.6, 900), 396.6, 0.15)
    A2.arp([62, 65, 69, 72, 69, 65], 404.1, 441.3, 0.1, step=0.5)
    _add(m, cboom(2.4, 38), 444.6, 1.0)
    _add(m, pad([45, 48, 51], 480.4 - 441.3, 700), 441.3, 0.22)
    A2.trem(76, 77, 444.6, 459.8, 0.06)
    A2.pulse(None, 455.6, 480.4, 0.14, step=0.5, notes=[33, 33, 31, 29])
    # Подготовка 480–593: решимость, ночь с Мамой Коко
    A2.pulse(None, 480.4, 550.4, 0.15, step=0.5, notes=[38, 38, 36, 41])
    _add(m, pad([50, 53, 57], 550.4 - 480.4, 900), 480.4, 0.15)
    _add(m, cboom(1.8, 42), 507.2, 0.6)
    _add(m, pad([57, 61, 64, 69], 593.0 - 550.4, 1600), 550.4, 0.2)
    for i, mm in enumerate([69, 71, 73, 76, 73, 71, 69, 64, 66, 69, 71, 73]):
        _add(m, pl(mm, 1.4), 552 + i * 1.6, 0.13, pan=0.2 if i % 2 else -0.2)
    # 14-е 593–733: максимум
    _add(m, cboom(2.4, 38), 593.0, 1.0)
    A2.pulse(None, 596.0, 615.3, 0.22, step=0.25, notes=[33, 33, 34, 31])
    _add(m, pad([45, 48, 51], 642.6 - 596.0, 700), 596.0, 0.2)
    for t0 in (615.3, 632.1, 634.1):
        _add(m, cboom(2.0, 40), t0, 0.85)
    A2.trem(76, 77, 615.3, 663.2, 0.06)
    A2.pulse(None, 642.6, 663.2, 0.2, step=0.25, notes=[33, 33, 36, 34])
    _add(m, cboom(2.4, 40), 663.2, 1.0)
    A2.arp([57, 61, 64, 69, 64, 61], 675.7, 728.3, 0.16, step=0.25)
    A2.pulse(None, 675.7, 728.3, 0.2, step=0.25, notes=[45, 47, 49, 50])
    _add(m, pad([45, 49, 52, 57], 728.3 - 675.7, 1400), 675.7, 0.16)
    _add(m, cboom(2.2, 45), 675.7, 0.9)
    # Семья 728–811: тепло, эмоции
    _add(m, cboom(2.0, 45), 728.3, 0.7)
    _add(m, pad([57, 61, 64, 69, 73], 811.1 - 728.3, 2000), 728.3, 0.24)
    for i, mm in enumerate([69, 71, 73, 76, 78, 76, 73, 71]):
        _add(m, pl(mm, 1.5), 740 + i * 1.5, 0.15)
    for i, mm in enumerate([64, 66, 69, 71, 69, 66, 64, 61, 64, 66]):
        _add(m, pl(mm, 1.6), 789 + i * 1.7, 0.14, pan=0.2 if i % 2 else -0.2)
    # Финал 811–конец
    A2.uke(811.1, DUR - 12, 0.2)
    _add(m, pad([57, 61, 64, 69], DUR - 811.1, 1500), 811.1, 0.16)
    for i, mm in enumerate([69, 71, 73, 76, 73, 71, 69, 64, 66, 69, 71, 73]):
        _add(m, pl(mm, 1.3), 853.6 + i * 0.95, 0.16, pan=0.2 if i % 2 else -0.2)
    _add(m, cboom(1.8, 50), 868.9, 0.7)
    return m

def fx_track(sfxd):
    fx = np.zeros((N, 2)); cache = {}
    def S(n):
        if n not in cache: cache[n] = load(f"{sfxd}/{n}.wav")
        return cache[n]
    CH = chest(); RO = roar(); LD = logdrum()
    GR = [grunt(100 + 15 * (i % 4), 0.45 + 0.1 * (i % 3), i) for i in range(6)]
    prev = None; w = 0; gi = 0; last_g = -9
    for s in K.SH:
        if "off" in s: continue
        T0 = s["t0"]; p = s["p"]
        loc = (s["scene"], p.get("tod"), p.get("bg"))
        if loc != prev:
            _add(fx, S("whoosh1" if w % 2 else "whoosh2"), T0 - 0.05, 0.18); w += 1
        prev = loc
        kinds = [f.__qualname__.split(".")[0] for f in s["ov"]]
        if "BT" in kinds: _add(fx, S("pop"), T0 + 0.1, 0.26)
        if "BURST" in kinds: _add(fx, S("impact"), T0 + 0.1, 0.28)
        if "PK" in kinds or "PL" in kinds: _add(fx, S("click"), T0 + 0.15, 0.14)
        if "BU" in kinds: _add(fx, S("pop"), T0 + 0.15, 0.15)
        if "AURA" in kinds: _add(fx, A0.ding(), T0 + 0.1, 0.2)
        chars = p.get("chars", []); acts = [c.get("act") for c in chars]
        names = [c.get("c") for c in chars]
        tr = p.get("troop") or []
        tacts = []
        for d in tr:
            a = d.get("act")
            if a: tacts.append(a(0))
        if "beat" in acts or "beat" in tacts: _add(fx, CH, T0 + 0.2, 0.5)
        if "roar" in acts: _add(fx, RO, T0 + 0.15, 0.45)
        if "stomp" in acts: _add(fx, thump(55, 0.5), T0 + 0.1, 0.5)
        gor = any(n in ("koko", "titan", "brutus", "bibi", "gkid") for n in names) or bool(tr)
        if gor and T0 - last_g > 3.0 and "roar" not in acts and "beat" not in acts:
            _add(fx, GR[gi % len(GR)], T0 + 0.3, 0.12, pan=0.3 if gi % 2 else -0.3); gi += 1; last_g = T0
        if "laugh" in acts and not gor: _add(fx, S("laugh"), T0 + 0.2, 0.18)
        if p.get("drum"):
            for k in range(3): _add(fx, LD, T0 + 0.1 + k * 0.45, 0.55)
        if p.get("drone"): _add(fx, drone_buzz(2.5), T0, 0.3)
        if s["scene"] == "dirtmap": _add(fx, S("scratch"), T0 + 0.1, 0.22)
        if s["scene"] == "notebook": _add(fx, S("page"), T0 + 0.05, 0.3)
        if s["scene"] == "poachers" and p.get("heli") is not None: _add(fx, heli(4.0), T0, 0.35)
        if s["shk"]: _add(fx, S("heavy"), T0, 0.26)
    # ключевые события
    _add(fx, RO, 0.6, 0.4)
    _add(fx, S("explosion"), T("It crashes right across") + 0.1, 0.35)
    _add(fx, bees(4.0), T("One of them drops a net gun") + 0.6, 0.4)
    _add(fx, S("splash"), T("Another one runs straight") + 0.6, 0.35)
    _add(fx, heli(9.0), T("Vance runs for the helicopter"), 0.35)
    _add(fx, heli(7.0), T("The helicopter takes Vance"), 0.3)
    _add(fx, S("tear"), T("Brutus is the one who pulls") + 0.8, 0.35)
    for k in range(7): _add(fx, skip_plip(900 + 40 * k), T("Seven times") + 0.1 + k * 0.26, 0.25 * (1 - k * 0.08))
    for k in range(2): _add(fx, skip_plip(950 + 60 * k), T("Twice") + 0.1 + k * 0.3, 0.25)
    return fx

def main():
    sfxd, vo_path, out = sys.argv[1:4]
    mus = music(); fx = fx_track(sfxd)
    vo = load(vo_path)
    voice = np.zeros((N, 2)); _add(voice, vo, 0.0, 1.0)
    from scipy.ndimage import uniform_filter1d
    venv = uniform_filter1d(np.abs(voice[:, 0]), int(0.15 * SR))
    duck = 1 - 0.55 * np.clip(venv / (np.percentile(venv, 99) * 0.15), 0, 1)
    mix = voice * 1.0 + mus * duck[:, None] * 0.42 + fx * 0.42
    fade = np.clip((DUR - tvec(N)) / 0.8, 0, 1); mix *= fade[:, None]
    mix /= np.max(np.abs(mix)) / 0.95
    mix.astype(np.float32).tofile(out + ".f32")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", out + ".f32",
                    "-af", "highpass=f=35,loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", str(SR), out], check=True)
    os.remove(out + ".f32")

if __name__ == "__main__":
    main()
