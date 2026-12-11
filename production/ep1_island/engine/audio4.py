"""Звук v4 (полное видео 10:16): голос пользователя + чистая тональная музыка по частям сюжета + редкие SFX
(как у IFNation: вжух на смене места, удар на панчлайне, смех/«ооо» толпы). Без шумовых слоёв.
python3 audio4.py <sfx_dir> <vo> <out.wav>"""
import sys, os, subprocess, numpy as np
import audio as A0
import make4 as K
DUR = K.DUR
SR = A0.SR
N = int(SR * DUR)
A0.N = N; A0.DUR = DUR
INV = [(b, a) for a, b in K.ANCH]
def inv(tv):
    for (b0, a0), (b1, a1) in zip(INV, INV[1:]):
        if tv <= b1: return a0 + (a1 - a0) * (tv - b0) / max(1e-6, b1 - b0)
    return INV[-1][1]
_add = A0.add
def add_w(buf, x, t0, gain=1.0, pan=0.0): return _add(buf, x, inv(t0), gain, pan)
import audio2 as A2
import audio3 as A3                      # jet()
from audio import load, tvec

def part_a_music():
    A2.N = N; A2.DUR = DUR; A2.m_ = np.zeros((N, 2)); A2.add = add_w
    m = A2.music().copy()
    A2.add = _add
    return m

def part_b_music():
    A2.m_ = np.zeros((N, 2)); A2.add = _add
    m = A2.m_
    pad, cboom, pl = A2.pad, A2.cboom, A2.pl
    # 53–167: выживание, лёгкая изобретательная тема (укулеле + арпеджио)
    A2.uke(53.6, 88.0, 0.22)
    A2.arp([57, 61, 64, 69, 64, 61], 89.5, 115.0, 0.14, step=0.5)
    _add(m, pad([57, 61, 64], 26, 1500), 89.5, 0.18)
    A2.uke(115.4, 150.4, 0.2)
    _add(m, pad([50, 53, 57], 12, 900), 150.6, 0.2)                      # ночь, краб
    A2.uke(156.6, 187.5, 0.2)
    # 187–300: наука и быт острова
    A2.arp([62, 66, 69, 74, 69, 66], 187.6, 245.0, 0.13, step=0.5)
    _add(m, pad([50, 54, 57, 62], 57, 1300), 187.6, 0.16)
    A2.pulse(None, 245.6, 251.0, 0.2, notes=[33, 34])                     # акула
    A2.uke(251.0, 289.0, 0.18)
    _add(m, pad([57, 61, 64, 69], 13, 1400), 289.3, 0.18)
    # 302.7: поиски прекращены — тишина и холод
    _add(m, cboom(2.2, 40), 305.4, 0.9)
    _add(m, pad([45, 48, 52], 22, 700), 305.4, 0.24)
    A2.trem(76, 77, 312.8, 327.0, 0.05)
    A2.pulse(None, 312.8, 327.0, 0.16, step=0.5, notes=[33, 33, 31, 29])
    _add(m, pad([45, 48, 52], 17, 800), 327.6, 0.2)
    _add(m, cboom(1.8, 42), 341.0, 0.6)
    # 344–465: «машина» — напряжённая, механическая пульсация
    A2.pulse(None, 344.6, 402.0, 0.15, step=0.5, notes=[38, 38, 36, 41])
    _add(m, pad([50, 53, 57], 58, 900), 344.6, 0.16)
    _add(m, cboom(1.6, 45), 383.8, 0.8)
    A2.pulse(None, 402.2, 410.0, 0.2, notes=[33, 35])
    _add(m, pad([45, 48, 52], 20, 700), 410.0, 0.2)                        # Пип и черепахи — грусть
    for i, mm in enumerate([64, 62, 60, 59, 57, 59, 60, 57]):
        _add(m, pl(mm, 1.2), 421.2 + i * 0.9, 0.16)
    _add(m, pad([45, 48, 52, 55], 18, 700), 430.0, 0.2)
    A2.pulse(None, 447.9, 465.8, 0.17, step=0.5, notes=[33, 33, 34, 36])
    A2.trem(76, 77, 447.9, 465.8, 0.05)
    # 465–538: день 100, буря, пещера
    _add(m, pad([45, 48, 51], 16, 700), 465.9, 0.2)
    A2.pulse(None, 476.1, 512.6, 0.22, notes=[33, 33, 34, 31])
    for t in np.arange(476.1, 512.0, 2.0): _add(m, cboom(0.9, 55), t, 0.35)
    _add(m, cboom(2.0, 40), 492.2, 0.9)
    _add(m, pad([52, 57, 60, 64], 7, 1200), 505.1, 0.22)
    _add(m, pad([45, 48, 52], 25, 800), 512.8, 0.2)
    for t in (521.5, 523.9, 526.2, 532.6): _add(m, cboom(2.2, 38), t, 0.75)        # гром (тональный)
    _add(m, pad([57, 60, 64], 3, 1200), 530.4, 0.18)
    # 538–568: змей-антенна — нарастание и прорыв
    _add(m, pad([57, 61, 64, 69], 9, 1500), 538.0, 0.22)
    A2.arp([57, 61, 64, 69, 64, 61], 542.9, 557.0, 0.15, step=0.25)
    A2.pulse(None, 545.0, 557.0, 0.2, notes=[45, 47, 49, 50])
    _add(m, cboom(1.6, 50), 547.7, 0.6); _add(m, cboom(1.6, 50), 549.0, 0.7); _add(m, cboom(1.8, 45), 550.2, 0.9)
    _add(m, cboom(2.4, 40), 557.1, 1.0)
    _add(m, pad([57, 61, 64, 69, 73], 11, 2000), 557.1, 0.3)
    A2.arp([69, 73, 76, 81, 76, 73], 563.0, 568.5, 0.16, step=0.25)
    # 568–616: тёплый финал
    A2.uke(568.6, 595.0, 0.2)
    _add(m, pad([57, 61, 64, 69], 21, 1500), 595.4, 0.24)
    for i, mm in enumerate([69, 71, 73, 76, 73, 71, 69, 64, 66, 69]):
        _add(m, pl(mm, 1.3), 601.6 + i * 0.95, 0.18, pan=0.2 if i % 2 else -0.2)
    _add(m, cboom(1.8, 50), 611.2, 0.7)
    _add(m, pad([57, 61, 64, 69, 76], 5, 2000), 611.2, 0.3)
    return m

def part_b_fx(sfxd):
    fx = np.zeros((N, 2)); cache = {}
    def S(n):
        if n not in cache: cache[n] = load(f"{sfxd}/{n}.wav")
        return cache[n]
    prev = None; w = 0
    for s in K.SH:
        T0 = s["t0"]; p = s["p"]
        loc = (s["scene"], p.get("tod", "day"), p.get("bg"))
        if loc != prev:
            _add(fx, S("whoosh1" if w % 2 else "whoosh2"), T0 - 0.05, 0.22); w += 1
        prev = loc
        kinds = [f.__qualname__.split(".")[0] for f in s["ov"]]
        if "BT" in kinds: _add(fx, S("pop"), T0 + 0.1, 0.3)
        if "BURST" in kinds: _add(fx, S("impact"), T0 + 0.1, 0.35)
        if "DAY" in kinds: _add(fx, S("click"), T0 + 0.1, 0.25)
        if "BU" in kinds: _add(fx, S("pop"), T0 + 0.15, 0.18)
        if "AURA" in kinds: _add(fx, A0.ding(), T0 + 0.1, 0.25)
        cr = p.get("crowd") if isinstance(p.get("crowd"), dict) else None
        emos = (cr or {}).get("emos", ())
        acts = [c.get("act") for c in p.get("chars", [])]
        if "laughing" in emos or "laugh" in acts: _add(fx, S("laugh"), T0 + 0.2, 0.22)
        elif cr and cr.get("act") is not None and "happy" in emos: _add(fx, S("ooh"), T0 + 0.2, 0.25)
        if s["shk"]: _add(fx, S("heavy"), T0, 0.3)
        if s["scene"] == "map": _add(fx, S("page"), T0 + 0.05, 0.3)
        if s["scene"] == "radio": _add(fx, S("beeps"), T0 + 0.2, 0.18)
    _add(fx, S("splash"), 72.4, 0.4)
    return fx

def main():
    sfxd, vo_path, out = sys.argv[1:4]
    mus = part_a_music() + part_b_music()
    fx = np.zeros((N, 2))
    src = open(A2.__file__).read()
    ev = eval(src[src.index("events = [") + 9: src.index("]\n    cache = {}") + 1])
    cache = {}
    for name, t0, g in ev:
        if t0 > 59.0: continue
        if name not in cache: cache[name] = load(f"{sfxd}/{name}.wav")
        add_w(fx, cache[name], t0, g)
    add_w(fx, A0.ding(), 31.05, 0.45)
    add_w(fx, A0.deflate(), 27.4, 0.35)
    _add(fx, A3.jet(2.8, 3300, 2300, 120, (0.6, 1.0, 0.9)), 0.0, 0.55)
    _add(fx, A3.jet(inv(19.25) - inv(17.75) + 0.3, 2400, 1500, 90, (0.2, 0.8, 1.0)), inv(17.75), 0.5)
    fx += part_b_fx(sfxd)
    vo = load(vo_path)
    voice = np.zeros((N, 2)); _add(voice, vo, 0.0, 1.0)
    from scipy.ndimage import uniform_filter1d
    venv = uniform_filter1d(np.abs(voice[:, 0]), int(0.15 * SR))
    duck = 1 - 0.55 * np.clip(venv / (np.percentile(venv, 99) * 0.15), 0, 1)
    mix = voice * 1.0 + mus * duck[:, None] * 0.45 + fx * 0.42
    fade = np.clip((DUR - tvec(N)) / 0.6, 0, 1); mix *= fade[:, None]
    mix /= np.max(np.abs(mix)) / 0.95
    mix.astype(np.float32).tofile(out + ".f32")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", out + ".f32",
                    "-af", "highpass=f=35,loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", str(SR), out], check=True)
    os.remove(out + ".f32")

if __name__ == "__main__":
    main()
