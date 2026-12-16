"""EP8 10 мин: озвучка SCRIPT10.txt (Kokoro). Диктор + свои голоса персонажам (реплики в кавычках, who= в первом кадре).
python3 tts10.py ../SCRIPT10.txt out10  → out10/vo.wav (48k), out10/lines.json"""
import re, json, sys, os, subprocess, numpy as np, soundfile as sf
from huggingface_hub import hf_hub_download
from kokoro_onnx import Kokoro
src, outd = sys.argv[1], sys.argv[2]; os.makedirs(outd, exist_ok=True)
k = Kokoro(hf_hub_download("fastrtc/kokoro-onnx", "kokoro-v1.0.onnx"), hf_hub_download("fastrtc/kokoro-onnx", "voices-v1.0.bin"))
NAR = ("am_michael", 0.94, 1.0)
VO = {"coach": ("bm_george", 0.9, 1.0), "blaze": ("am_liam", 1.06, 1.0), "lin": ("bf_emma", 0.98, 1.0),
      "mom": ("af_sarah", 1.0, 1.0), "leo": ("af_sky", 0.86, 1.2), "pip": ("am_puck", 1.0, 1.0)}
SR = 24000
def say(s, v):
    a, _ = k.create(s, voice=v[0], speed=v[1], lang="en-us")
    if v[2] != 1.0:  # детский голос: ускорить воспроизведение = выше тон (скорость компенсирована speed<1)
        n = int(len(a) / v[2]); a = np.interp(np.linspace(0, len(a) - 1, n), np.arange(len(a)), a).astype(np.float32)
    nz = np.where(np.abs(a) > 0.01)[0]
    return a[max(0, nz[0] - 240): nz[-1] + 480] if len(nz) else a
def sil(d): return np.zeros(int(d * SR), dtype=np.float32)
out, lines, t, sec = [], [], 0.0, ""
for raw in open(src):
    raw = raw.rstrip("\n")
    if raw.startswith("##"):
        sec = raw[2:].strip()
        if lines: out.append(sil(.6)); t += .6
        continue
    if not raw.strip() or raw.startswith("#") or " | " not in raw: continue
    shots, text = raw.rsplit(" | ", 1); text = text.strip()
    shots = [s.strip() for s in shots.split("||")]
    if text == "-":
        d = float(re.search(r"len=([\d.]+)", shots[0]).group(1))
        lines.append(dict(start=round(t, 3), end=round(t + d, 3), text="", shots=shots, sec=sec, who="")); out.append(sil(d)); t += d; continue
    who = ""
    if text.startswith('"'):
        m = re.search(r"who=(\w+)", shots[0]); who = m.group(1)
        segs = [say(s, VO[who]) for s in re.split(r'(?<=[.!?:])\s+', text.strip('"')) if s.strip()]
    else:
        segs = [say(s, NAR) for s in re.split(r'(?<=[.!?])\s+', text) if s.strip()]
    a = np.concatenate([np.concatenate([g, sil(.16)]) for g in segs])[:-int(.16 * SR)]
    lines.append(dict(start=round(t, 3), end=round(t + len(a) / SR, 3), text=text, shots=shots, sec=sec, who=who))
    out.append(a); t += len(a) / SR
    gap = .5 if text.endswith(("?", "...")) or who else .4
    out.append(sil(gap)); t += gap
    print(len(lines), round(t, 1), who, flush=True)
out.append(sil(1.5)); t += 1.5
rawf = os.path.join(outd, "vo_raw.wav"); sf.write(rawf, np.concatenate(out), SR)
json.dump(dict(duration=round(t, 3), lines=lines), open(os.path.join(outd, "lines.json"), "w"), indent=0)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", rawf, "-af", "highpass=f=70,acompressor=threshold=-18dB:ratio=2.5:attack=8:release=120,equalizer=f=3500:t=q:w=1.2:g=1.5",
                "-ar", "48000", os.path.join(outd, "vo.wav")], check=True)
print("DONE", round(t, 2))
