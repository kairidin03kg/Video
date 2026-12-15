#!/bin/bash
# Разбор референс-видео: bash analyze_ref.sh <video.mp4 | google-drive-file-id> <out_dir>
# Даёт: cuts.txt + stats.txt (темп монтажа), hook.jpg (первые 40 с, 1 кадр/с), all.jpg (обзор), tr.json (текст с таймкодами).
set -e
IN=$1; O=$2; mkdir -p $O
if [ ! -f "$IN" ]; then
  curl -sL -o $O/ref.mp4 "https://drive.usercontent.google.com/download?id=$IN&export=download&confirm=t"; IN=$O/ref.mp4
fi
ffmpeg -hide_banner -i "$IN" -vf "select='gt(scene,0.25)',showinfo" -an -f null - 2>&1 | grep -o "pts_time:[0-9.]*" | cut -d: -f2 > $O/cuts.txt
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$IN")
python3 - $O/cuts.txt $DUR > $O/stats.txt <<'PY'
import sys, numpy as np
c = np.loadtxt(sys.argv[1]); D = float(sys.argv[2]); d = np.diff(np.r_[0, c, D])
print(f"duration {D:.0f}s  shots {len(d)}  mean {d.mean():.2f}s  median {np.median(d):.2f}s  max {d.max():.1f}s")
for a, b in [(a, b) for a, b in [(0, 30), (30, 60), (60, 180), (180, D)] if b <= D + 1 and b > a]:
    m = ((c >= a) & (c < b)).sum(); print(f"{a:>4.0f}-{b:<5.0f}s: {m} cuts, {m/(b-a):.2f}/s")
PY
cat $O/stats.txt
mkdir -p $O/f
ffmpeg -v error -y -t 40 -i "$IN" -vf "fps=1,scale=320:180" $O/f/h%03d.jpg
ffmpeg -v error -y -i $O/f/h%03d.jpg -vf tile=8x5 $O/hook.jpg
ffmpeg -v error -y -i "$IN" -vf "fps=1/12,scale=320:180,tile=8x6" -frames:v 1 $O/all.jpg
ffmpeg -v error -y -i "$IN" -ac 1 -ar 16000 $O/a.wav
python3 - $O/a.wav $O/tr.json <<'PY'
import sys, json, numpy as np
from faster_whisper import WhisperModel
a = np.frombuffer(open(sys.argv[1], "rb").read()[44:], dtype="int16").astype("float32") / 32768
segs, _ = WhisperModel("small.en", device="cpu", compute_type="int8").transcribe(a)
T = [dict(s=round(s.start, 2), e=round(s.end, 2), t=s.text.strip()) for s in segs]
json.dump(T, open(sys.argv[2], "w"), indent=0)
w = sum(len(x["t"].split()) for x in T); print(f"{w} words, {w / (T[-1]['e'] / 60):.0f} wpm")
PY
echo DONE
