#!/bin/bash
# Сегментный рендер: bash render.sh <makeN.py> <duration_sec> <work_dir>
# Пропускает готовые сегменты (можно перезапускать). Лог: <work_dir>/log.txt ("seg k done", "ALLDONE").
set -e
E=/home/user/Video/production/ep1_island/engine
MK=$1; R=$3; mkdir -p $R
N=$(python3 -c "print(int(float('$2')*30))"); SEG=1500; k=0
for ((a=0; a<N; a+=SEG)); do
  b=$((a+SEG-1)); [ $b -ge $N ] && b=$((N-1))
  out=$R/seg_$(printf %02d $k).mp4
  if [ ! -s $out ]; then
    rm -rf $R/svg; mkdir -p $R/svg
    (cd $E && python3 $MK x $R/svg $a $b)
    node $E/render.js $R/svg 0 $((b-a)) - 4 | ffmpeg -loglevel error -y -f image2pipe -framerate 30 -i - -c:v libx264 -crf 18 -preset medium -tune animation -pix_fmt yuv420p $out.tmp.mp4
    mv $out.tmp.mp4 $out
  fi
  echo "seg $k done $(date +%T)" >> $R/log.txt; k=$((k+1))
done
rm -rf $R/svg; echo ALLDONE >> $R/log.txt
