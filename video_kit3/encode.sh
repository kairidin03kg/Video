#!/bin/sh
# сборка: кадры + звук, лёгкий дрейф камеры «с рук» и подъём теней
cd "$(dirname "$0")"
ffmpeg -y -framerate 30 -i frames/f%04d.jpg -i mix.wav \
  -vf "scale=2000:1125,crop=1920:1080:x='40+24*sin(t*1.1)+10*sin(t*2.9)':y='22+12*sin(t*1.37)+6*sin(t*3.3)',curves=all='0/0.02 0.25/0.29 0.6/0.64 1/1',eq=saturation=1.1" \
  -af "volume=1.8dB,alimiter=limit=0.93:level=false" -c:v libx264 -preset slow -crf 18 -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart "Кит2_30с.mp4"
