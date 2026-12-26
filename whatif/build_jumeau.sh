#!/bin/bash
# build_jumeau.sh workdir out.mp4 ["1"] : draw (resumes where it stopped), mix and join the chapters of the twin film.
# Needs the narration in jumeau/voice/film.wav (not in git) and the real sounds: jumeau/son/fetch.sh. Chapter 1, the hook, is drawn at double size.
set -e; cd "$(dirname "$0")"; W=$1; C=${3:-1}; mkdir -p "$W"
for c in $C; do P=1; [ "$c" = 1 ] && P=2; FILM="jumeau&ch=$c" N=${N:-4} RESUME=1 node render.js "$W/$c" 1920 $P; done
# each chapter is mixed by itself, three at a time, then they are put end to end
mkdir -p "$W/son"; echo $C | tr ' ' '\n' | SEG=1 OMP_NUM_THREADS=1 xargs -P 3 -I{} python3 mix_jumeau.py "$W" "$W/son/m{}.wav" "$W/son/b{}.wav" {}
python3 -c "import sys,numpy as np,soundfile as sf;d=[sf.read(f'$W/son/m{c}.wav') for c in sys.argv[1:]];sf.write('$W/raw.wav',np.concatenate([x for x,_ in d]),d[0][1],subtype='FLOAT')" $C
LIM=${LIM:-0.70} ./loud.sh "$W/raw.wav" "$W/m.wav"
# finishing colour: deeper shadows, quiet turquoise. The test measures chroma .15, luma .51 (the model channel: .18 and .46)
GRADE="format=gbrp,curves=master='0/0 0.12/0.05 0.26/0.175 0.5/0.49 0.75/0.765 1/0.985',huesaturation=saturation=-0.35:colors=c:strength=3,format=yuv444p,eq=saturation=1.12,format=yuv420p"
# one numbered run of frames, whatever the chapters
rm -rf "$W/all"; mkdir "$W/all"; n=0
for c in $C; do k=$(python3 -c "import json;print(json.load(open('$W/$c/timeline.json'))['frames'])"); for ((i=0;i<k;i++)); do ln -s "../$c/$(printf %04d $i).jpg" "$W/all/$(printf %05d $n).jpg"; n=$((n+1)); done; done
ffmpeg -v error -y -framerate 24 -i "$W/all/%05d.jpg" -i "$W/m.wav" -vf "$GRADE" -c:v libx264 -preset ${X264:-medium} -tune animation -crf ${CRF:-23.5} -pix_fmt yuv420p -c:a aac -b:a 320k -movflags +faststart -shortest "$2"
ffprobe -v error -show_entries stream=codec_name,width,height,nb_frames -show_entries format=duration,size -of compact "$2"
