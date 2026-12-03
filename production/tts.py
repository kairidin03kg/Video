import json, wave, sys, numpy as np
from piper import PiperVoice, SynthesisConfig
voice_name = sys.argv[1] if len(sys.argv)>1 else "en_US-ryan-high"
ls = float(sys.argv[2]) if len(sys.argv)>2 else 0.82
v = PiperVoice.load(f"voice_model/{voice_name}.onnx")
phr = json.load(open("script.json"))
sr = v.config.sample_rate
out, t, timing = [], 0.25, []
out.append(np.zeros(int(sr*0.25), np.int16))
for i, p in enumerate(phr):
    fn = f"audio/p{i:02d}.wav"
    with wave.open(fn, "wb") as w:
        v.synthesize_wav(p, w, syn_config=SynthesisConfig(length_scale=ls, noise_scale=0.7, noise_w_scale=0.8))
    with wave.open(fn) as w:
        a = np.frombuffer(w.readframes(w.getnframes()), np.int16)
    # trim leading/trailing silence
    nz = np.where(np.abs(a) > 400)[0]
    a = a[max(0, nz[0]-int(sr*0.02)): nz[-1]+int(sr*0.04)]
    d = len(a)/sr
    timing.append({"i": i, "text": p, "start": round(t, 3), "end": round(t+d, 3)})
    gap = 0.12 if p.endswith(",") or not p[-1] in ".!?" else 0.22
    out += [a, np.zeros(int(sr*gap), np.int16)]
    t += d + gap
out.append(np.zeros(int(sr*0.5), np.int16))
allw = np.concatenate(out)
with wave.open("audio/voice.wav", "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes(allw.tobytes())
json.dump({"duration": len(allw)/sr, "phrases": timing}, open("timing.json", "w"), indent=1)
print(voice_name, "duration", len(allw)/sr)
