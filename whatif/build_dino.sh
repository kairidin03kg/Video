#!/bin/bash
# build_dino.sh workdir out.mp4 [chapter] : render (resumes), mix and join one chapter of the dinosaur film
set -e; cd "$(dirname "$0")"; W=$1; C=${3:-1}; mkdir -p "$W"; FILM="dino&ch=$C" N=${N:-3} RESUME=1 node render.js "$W/f" 1920 2
python3 mix_dino.py "$W/f/timeline.json" "$W/raw.wav"; ./loud.sh "$W/raw.wav" "$W/m.wav"
ffmpeg -v error -y -framerate 24 -i "$W/f/%04d.jpg" -i "$W/m.wav" -c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p -c:a aac -b:a 256k -shortest -movflags +faststart "$2"; ffprobe -v error -show_entries stream=codec_name,width,height,nb_frames -show_entries format=duration -of compact "$2"
