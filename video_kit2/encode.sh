#!/bin/sh
# сборка: кадры + звук, ручная камера (дрейф кропом) и подъём теней
cd "$(dirname "$0")"
ffmpeg -y -framerate 30 -i frames/f%04d.jpg -i mix.wav \
  -vf "scale=2016:1134,crop=1920:1080:x='48+30*sin(t*1.1)+14*sin(t*2.9)':y='27+16*sin(t*1.37)+8*sin(t*3.3)',curves=all='0/0.035 0.25/0.33 0.6/0.68 1/1',eq=saturation=1.08" \
  -af "volume=2.3dB,alimiter=limit=0.93:level=false" -c:v libx264 -preset slow -crf 18 -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart "Кит_60с.mp4"
