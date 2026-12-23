#!/bin/bash
# ./render_maman.sh workdir [chapters] : every chapter to jpg frames, then to a near-lossless mp4; can be stopped and started again
cd "$(dirname "$0")"; W=$1; shift; mkdir -p "$W"
for c in ${@:-1 3 4 5 6 9 7 8 10}; do [ -f "$W/$c.mp4" ] && continue
 FILM="maman&ch=$c" RESUME=1 node render.js "$W/$c" 1920 2 | grep -v build || true
 ffmpeg -v error -y -framerate 24 -i "$W/$c/%04d.jpg" -vf "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" -c:v libx264 -preset veryfast -crf 14 -colorspace bt709 -color_primaries bt709 -color_trc bt709 "$W/$c.tmp.mp4" && mv "$W/$c.tmp.mp4" "$W/$c.mp4"
done; echo done
