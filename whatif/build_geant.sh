#!/bin/bash
# build_geant.sh workdir out.mp4 [voicedir] : draw (resumes where it stopped), mix and join the 30 s test of "Le dernier géant": 30 frames a second, a voice with its pauses, no text on the picture.
# Needs the real sounds: geant/son/fetch.sh. voicedir holds one file per sentence, l1_0.wav ... l9_0.wav (times in geant/voix_test.json).
set -e; cd "$(dirname "$0")"; W=$1; V=${3:-assets/voix/geant}; mkdir -p "$W/film"
FILM="geant&ch=1" N=${N:-4} RESUME=1 node render.js "$W/film" 1920 1
python3 mix_geant.py "$W/m.wav" "$V"
# finishing colour: snow and ice deeper so that the white face stands out; the tunnel (16 - 18.1 s) keeps its light
T="between(t\\,15.99\\,18.09)"
GRADE="format=gbrp,curves=master='0/0 0.12/0.05 0.26/0.15 0.5/0.36 0.75/0.60 0.9/0.82 1/0.965':enable='not($T)',curves=master='0/0 0.12/0.06 0.26/0.20 0.5/0.52 0.75/0.77 1/0.985':enable='$T',huesaturation=saturation=-0.15:colors=c:strength=3,format=yuv444p,eq=saturation=1.0,format=yuv420p"
ffmpeg -v error -y -framerate 30 -i "$W/film/%04d.jpg" -i "$W/m.wav" -vf "$GRADE" -c:v libx264 -preset ${X264:-medium} -tune animation -crf ${CRF:-18} -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 320k -movflags +faststart -t 30 "$2"
ffprobe -v error -show_entries stream=codec_name,width,height,nb_frames,avg_frame_rate -show_entries format=duration,size -of compact "$2"
