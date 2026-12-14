# Kokoro TTS: script_part*.txt -> per-scene narration wav + sentence timings (json)
import glob, json, os, re, sys, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
M, OUT = sys.argv[1], sys.argv[2]
k = Kokoro(f"{M}/kokoro-v1.0.onnx", f"{M}/voices-v1.0.bin")
SR = 24000
text = "\n".join(open(f).read() for f in sorted(glob.glob(sys.argv[3] + "/script_part*.txt")))
scenes, cur = [], None
for line in text.splitlines():
    m = re.match(r"\[(S\d+)\]", line.strip())
    if m: cur = {"id": m.group(1), "paras": []}; scenes.append(cur); continue
    if line.strip(): cur["paras"].append(line.strip())
split = re.compile(r'(?<=[.!?…"])\s+(?=[A-Z"“])')
t = 0.0; meta = []
for sc in scenes:
    chunks = []; subs = []
    for pi, p in enumerate(sc["paras"]):
        for s in split.split(p):
            s = s.strip()
            if not s: continue
            spoken = s.replace("Hashtag", "hashtag")
            a, _ = k.create(spoken, voice="af_heart", speed=float(os.environ.get("SPEED","0.88")), lang="en-us")
            subs.append({"start": t, "end": t + len(a) / SR, "text": s})
            chunks += [a, np.zeros(int(SR * 0.42), dtype=np.float32)]
            t += len(a) / SR + 0.42
        chunks.append(np.zeros(int(SR * 0.6), dtype=np.float32)); t += 0.6
    chunks.append(np.zeros(int(SR * 0.8), dtype=np.float32)); t += 0.8
    audio = np.concatenate(chunks)
    sf.write(f"{OUT}/{sc['id']}.wav", audio, SR)
    meta.append({"id": sc["id"], "dur": len(audio) / SR, "subs": subs})
    json.dump(meta, open(f"{OUT}/timings.json", "w"), indent=1)
    print(sc["id"], round(t / 60, 2), "min", flush=True)
