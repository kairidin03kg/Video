#!/bin/bash
# build_punch.sh workdir out.mp4 : render, mix and join the one-punch test
set -e; cd "$(dirname "$0")"; W=$1; mkdir -p "$W"; rm -f "$W"/f/*.jpg; FILM=punch N=${N:-2} node render.js "$W/f" 1920 2
python3 mix_punch.py "$W/f/timeline.json" "$W/raw.wav"; ./loud.sh "$W/raw.wav" "$W/m.wav"
ffmpeg -v error -y -framerate 24 -i "$W/f/%04d.jpg" -i "$W/m.wav" -c:v libx264 -preset slow -crf 16 -pix_fmt yuv420p -c:a aac -b:a 256k -shortest -movflags +faststart "$2"; ffprobe -v error -show_entries stream=codec_name,width,height,nb_frames -show_entries format=duration -of compact "$2"
