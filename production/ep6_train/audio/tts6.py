"""Озвучка EP6 по SCRIPT.txt: диктор + голоса персонажей для реплик в кавычках.
python3 tts6.py SCRIPT.txt outdir  → vo_raw.wav, vo.wav (48k), lines.json (start,end,text,vis,sec)"""
import re, json, sys, os, subprocess, numpy as np, soundfile as sf
from huggingface_hub import hf_hub_download
from kokoro_onnx import Kokoro
src, outd = sys.argv[1], sys.argv[2]; os.makedirs(outd, exist_ok=True)
k = Kokoro(hf_hub_download("fastrtc/kokoro-onnx", "kokoro-v1.0.onnx"), hf_hub_download("fastrtc/kokoro-onnx", "voices-v1.0.bin"))
NAR = ("am_michael", .93); VO = {"con": ("bm_george", .92), "mia": ("af_bella", 1.05), "rex": ("am_puck", 1.05)}
SR = 24000; out = []; lines = []; t = 0.0; sec = ""
def say(s, v):
    a, _ = k.create(s, voice=v[0], speed=v[1], lang="en-us"); nz = np.where(np.abs(a) > 0.01)[0]
    return a[max(0, nz[0] - 240): nz[-1] + 480] if len(nz) else a
def sil(d): return np.zeros(int(d * SR), dtype=np.float32)
for raw in open(src):
    raw = raw.rstrip("\n")
    if raw.startswith("##"): sec = raw[2:].strip(); t += .5; out.append(sil(.5)); continue
    if not raw.strip() or raw.startswith("#") or " | " not in raw: continue
    vis, text = raw.split(" | ", 1); text = text.strip()
    if text == "-":
        d = float(re.search(r"len=([\d.]+)", vis).group(1)); lines.append(dict(start=round(t, 3), end=round(t + d, 3), text="", vis=vis, sec=sec)); out.append(sil(d)); t += d; continue
    spk = "mia" if "who=mia" in vis and "cam=mia" in vis else "con" if ("cam=con" in vis or "act=con" in vis) else "rex" if "cam=rex" in vis else "con"
    if "Then why are you still here" in text: spk = "rex"
    parts = re.split(r'("[^"]+")', text); seg = []
    for p in parts:
        p = p.strip()
        if not p: continue
        if p.startswith('"'): seg.append(say(p.strip('"'), VO[spk]))
        else:
            for s in re.split(r'(?<=[.!?])\s+', p):
                if s.strip(): seg.append(say(s, NAR))
    a = np.concatenate([np.concatenate([g, sil(.14)]) for g in seg])[:-int(.14 * SR)]
    lines.append(dict(start=round(t, 3), end=round(t + len(a) / SR, 3), text=text, vis=vis, sec=sec))
    out.append(a); t += len(a) / SR
    gap = .62 if text.endswith(("?", "...")) else .48
    out.append(sil(gap)); t += gap
    print(len(lines), round(t, 1), flush=True)
rawf = os.path.join(outd, "vo_raw.wav"); sf.write(rawf, np.concatenate(out), SR)
json.dump(lines, open(os.path.join(outd, "lines.json"), "w"), indent=0)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", rawf, "-af", "highpass=f=70,acompressor=threshold=-18dB:ratio=2.5:attack=8:release=120,equalizer=f=3500:t=q:w=1.2:g=1.5", "-ar", "48000", os.path.join(outd, "vo.wav")], check=True)
print("DONE", round(t, 2))
