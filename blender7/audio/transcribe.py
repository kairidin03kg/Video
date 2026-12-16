# transcribe.py - faster-whisper word-level transcript of the reference narration
# run: audio\.venv\Scripts\python.exe transcribe.py ref_16k.wav words.json
import sys, json
from faster_whisper import WhisperModel

src = sys.argv[1]
dst = sys.argv[2]
model_name = sys.argv[3] if len(sys.argv) > 3 else "medium"
lang = sys.argv[4] if len(sys.argv) > 4 else "hi"   # the reference narration is Hindi (detected 0.99)
model = WhisperModel(model_name, device="cpu", compute_type="int8")
import soundfile as sf
audio, sr = sf.read(src, dtype="float32")   # 16 kHz mono wav (PyAV 19 breaks faster-whisper's decoder)
assert sr == 16000
segs, info = model.transcribe(audio, language=lang, word_timestamps=True, beam_size=5,
                              vad_filter=False, condition_on_previous_text=True)
out = []
for s in segs:
    words = [{"w": w.word, "s": round(w.start, 3), "e": round(w.end, 3), "p": round(w.probability, 3)} for w in s.words]
    out.append({"start": round(s.start, 3), "end": round(s.end, 3), "text": s.text.strip(), "words": words})
    print(f"[{s.start:6.2f}-{s.end:6.2f}] {s.text.strip()}")
json.dump(out, open(dst, "w", encoding="utf-8"), indent=1)
