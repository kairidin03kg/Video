#!/bin/bash
# ./build60.sh workdir out.mp4   (needs assets/voice60 and assets/sfx)
set -e; cd "$(dirname "$0")"; W=$1; export FILM=arc
node check60.js; node render.js "$W" 1920 2; python3 mix60.py "$W/timeline.json" "$W/mix.wav"; ./loud.sh "$W/mix.wav" "$W/m.wav"
ffmpeg -v error -y -framerate 24 -i "$W/%04d.jpg" -i "$W/m.wav" -vf "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" -c:v libx264 -preset medium -crf 22 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 256k -shortest -movflags +faststart "$2"
