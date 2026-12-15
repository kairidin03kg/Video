"""Чистая офлайн-озвучка (Kokoro, без шума) по абзацам и предложениям + таймкоды строк.
python3 tts.py <VOICEOVER.txt> <out_dir> [voice=am_michael] [speed=0.96]
Пишет: <out_dir>/vo_raw.wav (24k), <out_dir>/vo.wav (48k, обработан), <out_dir>/lines.json"""
import re, json, sys, os, subprocess, numpy as np, soundfile as sf
from huggingface_hub import hf_hub_download
from kokoro_onnx import Kokoro
src, outd = sys.argv[1], sys.argv[2]
VOICE = sys.argv[3] if len(sys.argv) > 3 else "am_michael"
SPEED = float(sys.argv[4]) if len(sys.argv) > 4 else 0.96
os.makedirs(outd, exist_ok=True)
k = Kokoro(hf_hub_download("fastrtc/kokoro-onnx", "kokoro-v1.0.onnx"), hf_hub_download("fastrtc/kokoro-onnx", "voices-v1.0.bin"))
paras = [p.strip() for p in open(src).read().strip().split("\n\n") if p.strip()]
SR = 24000; out = []; lines = []; t = 0.0
for pi, p in enumerate(paras):
    sents = re.split(r'(?<=[.!?])\s+(?=[A-Z"“])', p)
    for si, s in enumerate(sents):
        a, _ = k.create(s, voice=VOICE, speed=SPEED, lang="en-us")
        nz = np.where(np.abs(a) > 0.01)[0]
        if len(nz): a = a[max(0, nz[0] - 240): nz[-1] + 480]
        lines.append(dict(start=round(t, 3), end=round(t + len(a) / SR, 3), text=s, para=pi))
        out.append(a); t += len(a) / SR
        gap = 0.72 if si == len(sents) - 1 else (0.42 if s.endswith(("?", "...")) else 0.24)
        if pi == 0 and si == 0: gap = 0.7
        out.append(np.zeros(int(gap * SR), dtype=np.float32)); t += gap
    print(pi, round(t, 1), flush=True)
raw = os.path.join(outd, "vo_raw.wav"); sf.write(raw, np.concatenate(out), SR)
json.dump(lines, open(os.path.join(outd, "lines.json"), "w"), indent=0)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", raw, "-af",
    "highpass=f=70,acompressor=threshold=-18dB:ratio=2.5:attack=8:release=120,equalizer=f=3500:t=q:w=1.2:g=1.5",
    "-ar", "48000", os.path.join(outd, "vo.wav")], check=True)
print("DONE", round(t, 2), "sec")
