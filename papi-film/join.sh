#!/bin/bash
# join.sh OUT PART... : pictures (15 drawn per second) + mix of each part -> one film
set -e; cd /home/user/papi-film; O=$1; shift; mkdir -p out/f; : > out/list.txt
for p in "$@"; do
  if [ ! -f out/f/$p.mp4 ] || [ sfx$p.txt -nt out/f/$p.mp4 ] || [ -n "$FORCE" ]; then
    if [ $p = 1 ]; then ffmpeg -v error -y -i /home/user/Video/papi-1min.mp4 -an -r 30 -c:v libx264 -preset veryfast -crf 17 -pix_fmt yuv420p -g 60 out/f/1.mp4; ffmpeg -v error -y -i audio/mix.wav -af apad -t 65 -ar 48000 -ac 2 out/f/1.wav
    else python3 mixn.py $p; n=$(python3 -c "import json;print(round(json.load(open('src/film/timeline$p.json'))['dur']*30))"); n=$(( (n+1)/2*2 ))
      ls out/c$p/?????.mp4 | sort | sed "s#^#file '$PWD/#;s#\$#'#" > out/l$p.txt
      ffmpeg -v error -y -f concat -safe 0 -i out/l$p.txt -vf fps=30 -frames:v $n -c:v libx264 -preset veryfast -crf 17 -pix_fmt yuv420p -g 60 out/f/$p.mp4
      ffmpeg -v error -y -i audio/mix$p.wav -af apad -t $(python3 -c "print($n/30)") -ar 48000 -ac 2 out/f/$p.wav; fi; fi
  echo "file '$PWD/out/f/$p.mp4'" >> out/list.txt; done
sed 's/\.mp4/.wav/' out/list.txt > out/lista.txt
ffmpeg -v error -y -f concat -safe 0 -i out/lista.txt -c:a pcm_s16le out/a.wav
M=$(ffmpeg -hide_banner -i out/a.wav -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | python3 -c "import sys,json;t=sys.stdin.read();j=json.loads(t[t.rindex('{'):t.rindex('}')+1]);print(f\"measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}\")")
ffmpeg -v error -y -f concat -safe 0 -i out/list.txt -i out/a.wav -map 0:v -map 1:a -c:v copy -af "loudnorm=I=-14:TP=-1.5:LRA=11:$M,aresample=48000" -c:a aac -b:a 192k -movflags +faststart "$O"
ffprobe -v error -show_entries stream=codec_type,nb_frames,duration -of csv=p=0 "$O"; ls -la "$O"; ffmpeg -hide_banner -i "$O" -af ebur128 -f null - 2>&1 | grep "I:" | tail -1
