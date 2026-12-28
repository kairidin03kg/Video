"""pick.json {id: wav} + tempo -> final.json (durations), env.json (girl's 30 fps envelope)"""
import json, subprocess, numpy as np, soundfile as sf
P = json.load(open('vo/choice.json'))          # id -> [file, tempo]
pick, D = {}, {}
for k, (f, tempo, pitch) in P.items():
    o = f'vo/F_{k}.wav'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f, '-af', f'asetrate={int(24000*pitch)},aresample=24000,atempo={tempo/pitch:.4f}', '-ar', '24000', '-ac', '1', o], check=True)
    a, sr = sf.read(o); pick[k] = o; D[k] = round(len(a) / sr, 3)
a, sr = sf.read(pick['15']); w = sr // 30
e = [float(np.sqrt((a[i:i + w] ** 2).mean())) for i in range(0, len(a), w)]; m = max(e)
json.dump([round(x / m, 3) for x in e], open('vo/env.json', 'w'))
tempo = P['15'][1]; D['15a'] = .96 / tempo; D['15b'] = 2.96 / tempo
json.dump(D, open('vo/final.json', 'w')); json.dump(pick, open('vo/pick.json', 'w')); print(D, sum(v for k, v in D.items() if len(k) == 2))
