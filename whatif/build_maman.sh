#!/bin/bash
# ./build_maman.sh workdir out.mp4
set -e; cd "$(dirname "$0")"; W=$1; mkdir -p "$W"; node check_maman.js; node dump_maman.js "$W/tl.json"; ./render_maman.sh "$W"
python3 mix_maman.py "$W/tl.json" "$W/mix.wav" --bed; python3 check_mix.py "$W/tl.json" "$W/mix.wav" "$W/mix_bed.wav"; ./loud.sh "$W/mix.wav" "$W/m.wav"
rm -f "$W/list.txt"; for c in 1 3 4 5 6 9 7 8 10; do echo "file '$(realpath "$W")/$c.mp4'" >> "$W/list.txt"; done
ffmpeg -v error -y -f concat -safe 0 -i "$W/list.txt" -i "$W/m.wav" -map 0:v -map 1:a -c:v libx264 -preset medium -crf ${CRF:-20} -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 256k -shortest -movflags +faststart "$2"
