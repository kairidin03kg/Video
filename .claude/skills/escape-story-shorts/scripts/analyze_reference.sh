#!/usr/bin/env bash
# Break a reference video into frames for a full frame-by-frame review.
#   analyze_reference.sh input.mp4 out_dir [fps]
# Produces:
#   out_dir/info.txt       duration, resolution, fps
#   out_dir/sheets/*.jpg   contact sheets, 15x6 frames each (= 3 s at 30 fps)
#   out_dir/audio.mp3      mono 16 kHz audio for transcription
#   out_dir/scenes.txt     timestamps of hard cuts (scene score > 0.3)
set -euo pipefail
in="${1:?input video}"; out="${2:?output dir}"; fps="${3:-30}"
mkdir -p "$out/sheets"

ffprobe -v error -show_entries format=duration:stream=codec_type,width,height,r_frame_rate \
  -of default=nw=1 "$in" > "$out/info.txt"

ffmpeg -v error -y -i "$in" -vf "fps=$fps,scale=120:-2,tile=15x6" -q:v 3 "$out/sheets/s_%03d.jpg"
ffmpeg -v error -y -i "$in" -vn -ac 1 -ar 16000 -b:a 48k "$out/audio.mp3" || true
ffmpeg -v info -i "$in" -vf "select='gt(scene,0.3)',showinfo" -f null - 2>&1 \
  | grep -o 'pts_time:[0-9.]*' | cut -d: -f2 > "$out/scenes.txt" || true

n=$(ls "$out/sheets" | wc -l)
echo "sheets: $n (90 frames each), hard cuts: $(wc -l < "$out/scenes.txt")"
cat "$out/info.txt"
