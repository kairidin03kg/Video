"""EP9 30s: narrator lines with explicit pauses (Kokoro am_michael). -> vo.wav (48k), lines.json"""
import json, subprocess, numpy as np, soundfile as sf
from huggingface_hub import hf_hub_download
from kokoro_onnx import Kokoro
k = Kokoro(hf_hub_download("fastrtc/kokoro-onnx", "kokoro-v1.0.onnx"), hf_hub_download("fastrtc/kokoro-onnx", "voices-v1.0.bin"))
SR = 24000; V = "am_michael"; SP = 0.96
# (pause_before, [segments separated by inner pauses])
L = [
  (0.35, ["What if you got one percent stronger,", 0.12, "every single day,", 0.12, "for ten years?"]),
  (0.55, ["Day three thousand, six hundred and fifty."]),
  (0.35, ["You can lift a mountain."]),
  (3.4,  ["But you can't hold your mom's hand anymore."]),
  (0.55, ["And tomorrow...", 0.35, "you'll be one percent stronger."]),
  (0.9,  ["Ten years earlier."]),
  (0.45, ["You couldn't even lift an empty bar."]),
  (0.45, ["One percent a day sounds like nothing."]),
  (0.35, ["But after one year...", 0.3, "you're thirty-eight times stronger."]),
]
def say(s):
    a, _ = k.create(s, voice=V, speed=SP, lang="en-us")
    nz = np.where(np.abs(a) > 0.01)[0]
    return a[max(0, nz[0] - 240): nz[-1] + 480] if len(nz) else a
out, lines, t = [], [], 0.0
for pre, segs in L:
    out.append(np.zeros(int(pre * SR), np.float32)); t += pre
    t0 = t; parts = []
    for s in segs:
        if isinstance(s, float):
            a = np.zeros(int(s * SR), np.float32)
        else:
            a = say(s); parts.append(dict(text=s, start=round(t, 3), end=round(t + len(a) / SR, 3)))
        out.append(a); t += len(a) / SR
    lines.append(dict(start=round(t0, 3), end=round(t, 3), text=" ".join(x for x in segs if isinstance(x, str)), parts=parts))
    print(round(t0, 2), round(t, 2), lines[-1]["text"])
out.append(np.zeros(int(1.2 * SR), np.float32)); t += 1.2
sf.write("vo_raw.wav", np.concatenate(out), SR)
json.dump(dict(duration=round(t, 3), lines=lines), open("lines.json", "w"), indent=1)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "vo_raw.wav", "-af",
  "highpass=f=70,acompressor=threshold=-18dB:ratio=2.5:attack=8:release=120,equalizer=f=3500:t=q:w=1.2:g=1.5",
  "-ar", "48000", "vo.wav"], check=True)
print("DUR", round(t, 2))
