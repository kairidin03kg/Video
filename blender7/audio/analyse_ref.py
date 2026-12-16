# analyse_ref.py - librosa analysis of the reference soundtrack (system python)
# run: python analyse_ref.py ref_audio.wav words.json analysis.json
import sys, json
import numpy as np
import librosa

src, words_p, dst = sys.argv[1:4]
y, sr = librosa.load(src, sr=22050, mono=True)
ys, _ = librosa.load(src, sr=22050, mono=False)
HOP = 256
words = []
try:
    for s in json.load(open(words_p, encoding="utf-8")):
        words += s["words"]
except Exception:
    pass

def in_word(t, pad=0.03):
    return any(w["s"] - pad <= t <= w["e"] + pad for w in words)

S = np.abs(librosa.stft(y, n_fft=2048, hop_length=HOP))
freqs = librosa.fft_frequencies(sr=sr, n_fft=2048)
H, P = librosa.decompose.hpss(S, margin=(1.0, 3.0))
times = librosa.frames_to_time(np.arange(S.shape[1]), sr=sr, hop_length=HOP)

def band(M, lo, hi):
    m = (freqs >= lo) & (freqs < hi)
    return librosa.amplitude_to_db(np.sqrt((M[m] ** 2).sum(0)) + 1e-9, ref=1.0)

bands = {"sub": (20, 120), "low": (120, 500), "mid": (500, 2000), "high": (2000, 6000), "air": (6000, 11000)}
B = {k: band(S, *v) for k, v in bands.items()}
BP = {k: band(P, *v) for k, v in bands.items()}
flat = librosa.feature.spectral_flatness(S=S)[0]
cent = librosa.feature.spectral_centroid(S=S, sr=sr)[0]
rms = librosa.feature.rms(S=S)[0]
rms_db = librosa.amplitude_to_db(rms + 1e-9, ref=np.max(rms))

# onsets on percussive part (SFX hits + drums)
oenv = librosa.onset.onset_strength(S=librosa.amplitude_to_db(P, ref=np.max(P)), sr=sr, hop_length=HOP)
ons = librosa.onset.onset_detect(onset_envelope=oenv, sr=sr, hop_length=HOP, backtrack=False,
                                 delta=0.07, wait=int(0.08 * sr / HOP))
cues = []
for f in ons:
    t = float(times[f])
    a, b = f, min(S.shape[1], f + int(0.15 * sr / HOP))
    pre = max(0, f - int(0.1 * sr / HOP))
    feat = {k: float(B[k][a:b].max() - B[k][pre:a + 1].mean()) for k in B}  # rise per band
    lvl = {k: float(B[k][a:b].max()) for k in B}
    # decay: frames until full-band rms drops 15 dB below its peak
    pk = rms_db[a:b].max(); d = b
    while d < len(rms_db) - 1 and rms_db[d] > pk - 15 and d - a < int(2.5 * sr / HOP):
        d += 1
    L = ys[0, int(t * sr):int((t + 0.15) * sr)]; R = ys[1, int(t * sr):int((t + 0.15) * sr)]
    pan = float((np.sqrt((R ** 2).mean()) - np.sqrt((L ** 2).mean())) / (np.sqrt((R ** 2).mean()) + np.sqrt((L ** 2).mean()) + 1e-9))
    cues.append({"t": round(t, 3), "strength": round(float(oenv[f] / oenv.max()), 3),
                 "rise": {k: round(v, 1) for k, v in feat.items()}, "lvl": {k: round(v, 1) for k, v in lvl.items()},
                 "flat": round(float(flat[a:b].mean()), 3), "cent": int(cent[a:b].mean()),
                 "decay": round(float((d - a) * HOP / sr), 2), "pan": round(pan, 2), "in_word": in_word(t)})

# tempo / beats
tempo, beats = librosa.beat.beat_track(onset_envelope=oenv, sr=sr, hop_length=HOP)
oenv_h = librosa.onset.onset_strength(S=librosa.amplitude_to_db(H, ref=np.max(H)), sr=sr, hop_length=HOP)
tempo_h = librosa.feature.tempo(onset_envelope=oenv_h, sr=sr, hop_length=HOP, aggregate=None)
# low-band periodicity (kick pattern)
lowenv = np.maximum(0, np.diff(B["sub"], prepend=B["sub"][0]))
tempo_low = librosa.feature.tempo(onset_envelope=lowenv, sr=sr, hop_length=HOP)
seg_tempo = []
for s0 in np.arange(0, 70, 10.0):
    m = (times >= s0) & (times < s0 + 10)
    tt = librosa.feature.tempo(onset_envelope=oenv[m], sr=sr, hop_length=HOP)
    seg_tempo.append([float(s0), float(np.atleast_1d(tt)[0])])
# key via chroma of harmonic part (voice included, rough)
yh = librosa.istft(H * np.exp(1j * np.angle(librosa.stft(y, n_fft=2048, hop_length=HOP))), hop_length=HOP)
chroma = librosa.feature.chroma_cqt(y=yh, sr=sr).mean(1)
maj = np.array([6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88])
mnr = np.array([6.33, 2.68, 3.52, 5.38, 2.60, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17])
names = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"]
scores = [(np.corrcoef(np.roll(maj, k), chroma)[0, 1], names[k] + " major") for k in range(12)] + \
         [(np.corrcoef(np.roll(mnr, k), chroma)[0, 1], names[k] + " minor") for k in range(12)]
scores.sort(reverse=True)
# loudness envelope (0.25 s) and band levels
env = []
for s0 in np.arange(0, len(y) / sr, 0.25):
    m = (times >= s0) & (times < s0 + 0.25)
    if m.any():
        env.append([round(float(s0), 2), round(float(rms_db[m].mean()), 1)] + [round(float(B[k][m].mean()), 1) for k in B]
                   + [round(float(flat[m].mean()), 3), int(cent[m].mean()), int(in_word(s0 + 0.125, 0))])
# silences / dropouts
sil = []
quiet = rms_db < -45
i = 0
while i < len(quiet):
    if quiet[i]:
        j = i
        while j < len(quiet) and quiet[j]:
            j += 1
        if (j - i) * HOP / sr > 0.05:
            sil.append([round(float(times[i]), 2), round(float(times[min(j, len(times) - 1)]), 2)])
        i = j
    else:
        i += 1
res = {"tempo_beat": float(np.atleast_1d(tempo)[0]), "beats": [round(float(x), 3) for x in times[beats]],
       "tempo_harm_median": float(np.median(tempo_h)), "tempo_low": float(np.atleast_1d(tempo_low)[0]),
       "seg_tempo": seg_tempo, "key_top3": [[round(float(a), 3), b] for a, b in scores[:3]],
       "chroma": [round(float(c), 3) for c in chroma], "cues": cues, "env": env, "silences": sil}
json.dump(res, open(dst, "w"), indent=0)
print("tempo", res["tempo_beat"], res["tempo_harm_median"], res["tempo_low"], "key", res["key_top3"])
print("seg tempo", seg_tempo)
print("n cues", len(cues), "silences", sil)

