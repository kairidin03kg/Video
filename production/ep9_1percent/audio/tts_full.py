"""EP9 full VO from VOICEOVER.txt (Kokoro). Narrator am_michael 0.96; characters own voices.
-> audio/full/vo.wav (48k), audio/full/lines.json [{i,start,end,text,who,sec}]"""
import re, json, os, subprocess, numpy as np, soundfile as sf
from huggingface_hub import hf_hub_download
from kokoro_onnx import Kokoro
k = Kokoro(hf_hub_download("fastrtc/kokoro-onnx", "kokoro-v1.0.onnx"), hf_hub_download("fastrtc/kokoro-onnx", "voices-v1.0.bin"))
SR = 24000
VO = {"": ("am_michael", 0.96), "BRICK": ("am_onyx", 1.0), "SAM": ("bm_george", 0.88), "VALE": ("bf_isabella", 0.95),
      "THIEF": ("am_fenrir", 1.02), "REX": ("am_puck", 0.95)}
def say(s, v):
    a, _ = k.create(s, voice=v[0], speed=v[1], lang="en-us")
    nz = np.where(np.abs(a) > 0.01)[0]
    return a[max(0, nz[0] - 240): nz[-1] + 480] if len(nz) else a
sil = lambda d: np.zeros(int(d * SR), np.float32)
out, lines, t, sec = [sil(0.35)], [], 0.35, ""
od = os.path.join(os.path.dirname(__file__), "full"); os.makedirs(od, exist_ok=True)
for raw in open(os.path.join(os.path.dirname(__file__), "..", "VOICEOVER.txt")):
    raw = raw.strip()
    if not raw or raw.startswith("# "): continue
    if raw.startswith("##"):
        sec = raw[2:].strip()
        if lines: out.append(sil(0.5)); t += 0.5
        continue
    if raw.startswith("~"):
        d = float(raw[1:]); out.append(sil(d)); t += d; continue
    m = re.match(r"^([A-Z]+): (.*)$", raw)
    who, text = (m.group(1), m.group(2)) if m else ("", raw)
    v = VO[who]
    # inner pauses on "..." for dramatic beats
    parts = [p.strip() for p in re.split(r"\.\.\.", text) if p.strip()]
    segs = []
    for j, p in enumerate(parts):
        p2 = p if j == len(parts) - 1 else p + "..."
        for s in re.split(r"(?<=[.!?])\s+", p2):
            if s.strip(): segs.append(say(s, v)); segs.append(sil(0.14))
        if j < len(parts) - 1: segs.append(sil(0.32))
    a = np.concatenate(segs[:-1])
    if who: out.append(sil(0.15)); t += 0.15
    lines.append(dict(i=len(lines), start=round(t, 3), end=round(t + len(a) / SR, 3), text=text, who=who, sec=sec))
    out.append(a); t += len(a) / SR
    gap = 0.5 if text.endswith(("?", "...")) or who else 0.34
    out.append(sil(gap)); t += gap
out.append(sil(1.5)); t += 1.5
sf.write(os.path.join(od, "vo_raw.wav"), np.concatenate(out), SR)
json.dump(dict(duration=round(t, 3), lines=lines), open(os.path.join(od, "lines.json"), "w"), indent=0)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", os.path.join(od, "vo_raw.wav"), "-af",
  "highpass=f=70,acompressor=threshold=-18dB:ratio=2.5:attack=8:release=120,equalizer=f=3500:t=q:w=1.2:g=1.5",
  "-ar", "48000", os.path.join(od, "vo.wav")], check=True)
print("LINES", len(lines), "DUR", round(t, 2))
