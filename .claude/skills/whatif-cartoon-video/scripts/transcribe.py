#!/usr/bin/env python3
"""Локальная расшифровка речи с тайм-кодами (faster-whisper, без API-ключей).

Установка (один раз, в отдельном venv):
    python3 -m venv .venv && .venv/bin/pip install faster-whisper
Запуск:
    .venv/bin/python transcribe.py VIDEO_OR_AUDIO OUT.json [model=small] [lang=auto]

Аудио декодируется через ffmpeg в numpy, поэтому не зависит от версии PyAV.
Печатает строки [start-end] текст и сохраняет JSON: [{start,end,text}, ...]
В конце печатает темп речи (слов в минуту).
"""
import json
import subprocess
import sys

import numpy as np
from faster_whisper import WhisperModel

src, out = sys.argv[1], sys.argv[2]
model = sys.argv[3] if len(sys.argv) > 3 else "small"
lang = sys.argv[4] if len(sys.argv) > 4 and sys.argv[4] != "auto" else None

audio = np.frombuffer(subprocess.run(
    ["ffmpeg", "-v", "error", "-i", src, "-ac", "1", "-ar", "16000", "-f", "f32le", "-"],
    capture_output=True).stdout, np.float32)

m = WhisperModel(model, device="cpu", compute_type="int8")
segs, info = m.transcribe(audio, beam_size=5, language=lang)
res = []
for s in segs:
    res.append({"start": round(s.start, 2), "end": round(s.end, 2), "text": s.text.strip()})
    print(f"[{s.start:7.2f}-{s.end:7.2f}] {s.text.strip()}", flush=True)
json.dump(res, open(out, "w"), ensure_ascii=False, indent=1)

words = sum(len(r["text"].split()) for r in res)
dur = len(audio) / 16000
print(f"\nЯзык: {info.language}; слов: {words}; длительность {dur:.0f} c; темп {words / dur * 60:.0f} слов/мин")
