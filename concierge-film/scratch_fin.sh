set -e
cd /home/user/concierge-film; S=/tmp/claude-0/s/213645152305/scratchpad
./snap.sh 8 snapR8; mkdir -p out/old8; mv out/c8/02600.mp4 out/c8/02800.mp4 out/old8/
SRC=snapR8 PART=8 node scripts/par.mjs 2 200 > out/r8b.log 2>&1
rm out/f/8.mp4; ./join.sh out/film.mp4 1 2 3 4 5 6 7 8 | tail -4
ffmpeg -v error -y -i out/film.mp4 -c:v libx264 -preset faster -crf 22 -maxrate 6M -bufsize 12M -pix_fmt yuv420p -g 60 -c:a copy -movflags +faststart $S/Concierge-milliardaire-1080p.mp4
ffprobe -v error -show_entries stream=codec_type,width,height,nb_frames,duration -of csv=p=0 $S/Concierge-milliardaire-1080p.mp4; ls -la $S/Concierge-milliardaire-1080p.mp4
ffmpeg -v error -y -sseof -4 -i $S/Concierge-milliardaire-1080p.mp4 -vf "fps=2,scale=480:-1,tile=4x2" -frames:v 1 out/endv.jpg
ffmpeg -hide_banner -i $S/Concierge-milliardaire-1080p.mp4 -vf "scale=320:-1,blackdetect=d=0.05:pix_th=0.05,freezedetect=n=0.0005:d=1.2" -af ebur128 -f null - 2>&1 | grep -E "black_start|freeze_start|I:" | tail -3
python3 - <<'P'
import subprocess,numpy as np,wave
g=lambda f:np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar','8000','-f','s16le','-'],capture_output=True).stdout,'<i2').astype(float)
F=g('/tmp/claude-0/s/213645152305/scratchpad/Concierge-milliardaire-1080p.mp4');o=0
import subprocess as sp
for p in range(1,9):
  v=g(f'audio/voice{p}.wav');n=int(sp.run(['ffprobe','-v','error','-select_streams','v','-show_entries','stream=nb_frames','-of','csv=p=0',f'out/f/{p}.mp4'],capture_output=True,text=True).stdout.strip(', \n'))
  r=[]
  for a in (0.1,0.5,0.8):
    i=int(a*len(v));s=v[i:i+32000];b=int(o/30*8000)+i;w=F[max(0,b-4000):b+36000];c=np.fft.irfft(np.fft.rfft(w,2**17)*np.conj(np.fft.rfft(s,2**17)));k=int(np.argmax(c[:8000]));r.append(round((k-(b-max(0,b-4000)))/8,1))
  print(p,'offset ms',r);o+=n
P
date
