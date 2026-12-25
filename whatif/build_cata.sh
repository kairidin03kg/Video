#!/bin/bash
# build_cata.sh workdir out.mp4 ["1 2 3 … 11"] : draw (resumes where it stopped), mix and join the chapters of the catacombs film.
# Needs the narration in cata/voice/film.wav (not in git). Chapter 1, the hook, is drawn at double size.
set -e; cd "$(dirname "$0")"; W=$1; C=${3:-1 2 3 4 5 6 7 8 9 10 11}; mkdir -p "$W"
for c in $C; do P=1; [ "$c" = 1 ] && P=2; FILM="cata&ch=$c" N=${N:-4} RESUME=1 node render.js "$W/$c" 1920 $P; done
python3 mix_cata.py "$W" "$W/raw.wav" "$W/bed.wav" "$(echo $C | tr ' ' ,)"; LIM=${LIM:-0.70} ./loud.sh "$W/raw.wav" "$W/m.wav"
# one numbered run of frames, whatever the chapters
rm -rf "$W/all"; mkdir "$W/all"; n=0
for c in $C; do k=$(python3 -c "import json;print(json.load(open('$W/$c/timeline.json'))['frames'])"); for ((i=0;i<k;i++)); do ln -s "../$c/$(printf %04d $i).jpg" "$W/all/$(printf %05d $n).jpg"; n=$((n+1)); done; done
ffmpeg -v error -y -framerate 24 -i "$W/all/%05d.jpg" -i "$W/m.wav" -c:v libx264 -preset ${X264:-medium} -tune animation -crf ${CRF:-23.5} -pix_fmt yuv420p -c:a aac -b:a 320k -movflags +faststart -shortest "$2"
ffprobe -v error -show_entries stream=codec_name,width,height,nb_frames -show_entries format=duration,size -of compact "$2"
