#!/bin/bash
# at.sh N frames... : those frames of the drawn part N, 3 per row -> out/v/at.jpg
cd /home/user/perro-film; N=$1; shift; rm -rf out/v/at; mkdir -p out/v/at; i=0
for f in "$@"; do c=$((f/150*150)); ffmpeg -nostdin -v error -y -i out/c$N/$(printf %05d $c).mp4 -vf "select=eq(n\,$(((f-c)/2))),scale=640:360" -fps_mode passthrough -frames:v 1 -update 1 out/v/at/$(printf %02d $i).png; i=$((i+1)); done
ffmpeg -nostdin -v error -y -framerate 1 -i out/v/at/%02d.png -vf "tile=3x$(((i+2)/3))" -frames:v 1 -update 1 out/v/at.jpg; ls out/v/at | wc -l
