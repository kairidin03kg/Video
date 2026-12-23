#!/bin/bash
# encode.sh framesDir outDir : clean + captioned H.264 with narration
set -e; cd "$(dirname "$0")/.."; F=$1; O=$2; mkdir -p "$O"
ST="Fontname=Inter,Bold=1,Fontsize=15,PrimaryColour=&H00FFFFFF,OutlineColour=&H00101010,Outline=1.3,Shadow=0.4,Alignment=2,MarginV=54"
enc(){ ffmpeg -nostdin -v error -y -framerate 30 -i "$F/%06d.jpg" -i audio/narration.wav -map 0:v -map 1:a -vf "$1" -c:v libx264 -crf 17 -preset veryfast -threads 2 -c:a aac -ar 48000 -b:a 192k -movflags +faststart "$O/$2"; }
B="scale=out_range=tv,format=yuv420p"
enc "$B" clean.mp4 & enc "$B,subtitles=captions.srt:force_style='$ST'" captioned.mp4 & wait
cp captions.srt "$O/"
