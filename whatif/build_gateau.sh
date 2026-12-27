#!/bin/bash
# build_gateau.sh workdir out.mp4 : draw (resumes where it stopped), mix and join "Le gâteau": one minute, 30 frames a second, no voice, no text.
# Needs the real sounds: gateau/son/fetch.sh
set -e; cd "$(dirname "$0")"; W=$1; mkdir -p "$W/film"
FILM="gateau&ch=1" N=${N:-4} RESUME=1 node render.js "$W/film" 1920 1
python3 mix_gateau.py "$W/m.wav"
# finishing colour: deeper shadows, quiet colours (chroma 15, like the model channel), the warm room a little lower
ROOM="between(t\\,41.0\\,42.65)+gte(t\\,48.2)"
GRADE="format=gbrp,curves=master='0/0 0.12/0.05 0.26/0.175 0.5/0.49 0.75/0.765 1/0.985',curves=master='0/0 0.25/0.21 0.5/0.39 0.75/0.60 1/0.93':enable='$ROOM',huesaturation=saturation=-0.35:colors=c:strength=3,format=yuv444p,eq=saturation=0.81,format=yuv420p"
ffmpeg -v error -y -framerate 30 -i "$W/film/%04d.jpg" -i "$W/m.wav" -vf "$GRADE" -c:v libx264 -preset ${X264:-medium} -tune animation -crf ${CRF:-18} -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 320k -movflags +faststart -t 60 "$2"
ffprobe -v error -show_entries stream=codec_name,width,height,nb_frames,avg_frame_rate -show_entries format=duration,size -of compact "$2"
