#!/usr/bin/env python3
# python3 build_meteore.py frames_dir film.wav out.mp4 : "Et si tu vivais 10 ans sous une pluie de météorites ?". The light and the colours come finished from the pictures (comic look, uBD in src/engine.js): here they are only joined with the sound.
# frames: FILM="meteore&ch=1" node render.js frames_dir 1920 1   sound: python3 mix_meteore.py raw.wav frames_dir/timeline.json; ./loud.sh raw.wav film.wav
import sys,os,json,subprocess
R,W,O=sys.argv[1:4];n=json.load(open(R+'/timeline.json'))['frames'];miss=[i for i in range(n) if not os.path.exists(f'{R}/{i:04d}.jpg')]
if miss:sys.exit(f'{len(miss)} pictures missing, first {miss[0]}')
subprocess.run(['ffmpeg','-v','error','-y','-framerate','30','-i',R+'/%04d.jpg','-i',W,'-frames:v',str(n),'-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-map','0:v','-map','1:a','-c:v','libx264','-preset','medium','-tune','animation','-crf',os.environ.get('CRF','16'),'-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:a','aac','-b:a','320k','-movflags','+faststart',O],check=True)
