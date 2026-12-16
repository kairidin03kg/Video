# voice_asr.py - intelligibility check: whisper back-transcription of TTS tests vs the script (char similarity)
import sys, glob, os, difflib
import soundfile as sf
from scipy.signal import resample_poly
from faster_whisper import WhisperModel
from vo_lines import LINES
sys.stdout.reconfigure(encoding="utf-8")
m = WhisperModel("medium", device="cpu", compute_type="int8")
scores = {}
for p in sorted(glob.glob(os.path.join(sys.argv[1], "*.wav"))):
    v, k = os.path.basename(p)[:-4].rsplit("_", 1)
    y, sr = sf.read(p, dtype="float32")
    y = resample_poly(y, 1, 3).astype("float32")
    txt = " ".join(s.text for s in m.transcribe(y, language="hi", beam_size=5)[0])
    ref = LINES[int(k) - 1][2]
    r = difflib.SequenceMatcher(None, ref.replace(" ", ""), txt.replace(" ", "")).ratio()
    scores.setdefault(v, []).append(r)
    print(v, k, round(r, 2), txt)
for v, s in scores.items():
    print("MEAN", v, round(sum(s) / len(s), 3))
