#!/bin/bash
# Склейка сегментов + грейд (без жёлтого оттенка) + звук: bash assemble.sh <work_dir> <mix.wav> <out.mp4>
set -e
R=$1; ls $R/seg_*.mp4 | sed 's/^/file /' > $R/list.txt
ffmpeg -v error -y -f concat -safe 0 -i $R/list.txt -i $2 -filter_complex \
 "[0:v]eq=contrast=1.12:saturation=0.85:gamma=0.98,colorbalance=rs=-0.01:bs=0.02:rh=-0.01:bh=0.01,split[a][b];[b]gblur=sigma=18[bl];[a][bl]blend=all_mode=screen:all_opacity=0.10[v]" \
 -map "[v]" -map 1:a -c:v libx264 -crf 20 -preset medium -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart $3
ffprobe -v error -show_entries format=duration -of csv=p=0 $3
