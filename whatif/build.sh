#!/bin/bash
# ./build.sh workdir out.mp4 [width] [passes] [first frame]   (needs assets/voice and assets/sfx)
set -e; cd "$(dirname "$0")"; W=$1
node check.js; node render.js "$W" ${3:-1920} ${4:-2} ${5:-0}; python3 mix.py "$W/timeline.json" "$W/mix.wav"
G=0; for k in 1 2 3; do ffmpeg -v error -y -i "$W/mix.wav" -af "volume=${G}dB,alimiter=limit=0.79:attack=2:release=60:level=false" -ar 48000 "$W/m.wav"
I=$(ffmpeg -hide_banner -i "$W/m.wav" -af ebur128 -f null - 2>&1 | grep -E "^ +I:" | tail -1 | awk '{print $2}'); G=$(python3 -c "print($G+(-14-($I)))"); done
ffmpeg -v error -y -framerate 24 -i "$W/%04d.jpg" -i "$W/m.wav" -c:v libx264 -preset slow -crf 16 -pix_fmt yuv420p -vf "scale=out_color_matrix=bt709:out_range=tv" -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 256k -shortest -movflags +faststart "$2"
