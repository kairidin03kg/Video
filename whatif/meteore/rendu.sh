#!/bin/bash
# meteore/rendu.sh workdir part [part...] : renders the parts 1..8 of the full film at 1080p and keeps each as one nearly lossless file (workdir/pN.mp4) with its list of sounds (workdir/tN.json). A stopped render goes on where it was.
cd "$(dirname "$0")/.."; W=$1; shift
for c in "$@"; do D=$W/f$c; FILM="meteore&ch=$((c+10))" N=${N:-3} RESUME=1 node render.js "$D" 1920 1 || exit 1
 n=$(python3 -c "import json;print(json.load(open('$D/timeline.json'))['frames'])"); m=$(ls "$D" | grep -c 'jpg$'); [ "$n" = "$m" ] || { echo "part $c: $m of $n frames"; exit 1; }
 cp "$D/timeline.json" "$W/t$c.json"; ffmpeg -v error -y -framerate 30 -i "$D/%04d.jpg" -c:v libx264 -preset medium -crf 12 -pix_fmt yuv420p -color_range tv -vf "scale=in_range=pc:out_range=tv" "$W/p$c.mp4" || exit 1
 k=$(ffprobe -v error -count_packets -select_streams v -show_entries stream=nb_read_packets -of csv=p=0 "$W/p$c.mp4"); [ "$k" = "$n" ] && rm -f "$D"/*.jpg; echo "part $c: $k frames kept"; done
