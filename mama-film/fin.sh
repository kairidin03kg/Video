#!/bin/bash
# fin.sh : joins the eight parts, makes the file to send and checks it
set -e
cd /home/user/mama-film; S=/tmp/claude-0/s/213645152305/scratchpad; O=$S/Mama-agente-secreta-1080p.mp4
rm -f out/f/1.mp4; ./join.sh out/v/full.mp4 1 2 3 4 5 6 7 8 | tail -4
ffmpeg -v error -y -i out/v/full.mp4 -c:v libx264 -preset faster -crf 22 -maxrate 6M -bufsize 12M -pix_fmt yuv420p -g 60 -c:a copy -movflags +faststart $O
ffprobe -v error -show_entries stream=codec_type,width,height,nb_frames,duration -of csv=p=0 $O; ls -la $O
ffmpeg -v error -y -i $O -vf "fps=1/11,scale=240:-1,tile=8x10" -frames:v 1 -update 1 out/v/all.jpg
ffmpeg -hide_banner -i $O -vf "scale=320:-1,blackdetect=d=0.05:pix_th=0.05,freezedetect=n=0.0005:d=1.2" -af ebur128=peak=true -f null - 2>&1 | grep -E "black_start|freeze_start|I:|Peak:" | tail -8
python3 - <<'P'
import subprocess as sp,numpy as np
g=lambda f:np.frombuffer(sp.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar','8000','-f','s16le','-'],capture_output=True).stdout,'<i2').astype(float)
F=g('/tmp/claude-0/s/213645152305/scratchpad/Mama-agente-secreta-1080p.mp4');o=0
for p in range(1,9):
  v=g(f'audio/voice{p}.wav');n=int(sp.run(['ffprobe','-v','error','-select_streams','v','-show_entries','stream=nb_frames','-of','csv=p=0',f'out/f/{p}.mp4'],capture_output=True,text=True).stdout.strip(', \n'))
  r=[]
  for a in (0.1,0.5,0.8):
    i=int(a*len(v));s=v[i:i+32000];b=int(o/30*8000)+i;w=F[max(0,b-4000):b+36000];c=np.fft.irfft(np.fft.rfft(w,2**17)*np.conj(np.fft.rfft(s,2**17)));k=int(np.argmax(c[:8000]));r.append(round((k-(b-max(0,b-4000)))/8,1))
  print(p,'offset ms',r);o+=n
P
date
