#!/usr/bin/env python3
# python3 build_chien.py frames_dir work_dir out.mp4 film.wav : "Et si ton chien était un T-Rex ?", finishing colour levelled shot by shot (tables of build_camion.py), then the sound
# frames: FILM="chien&ch=1" node render.js frames_dir 1920 1   sound: python3 mix_chien.py raw.wav frames_dir/timeline.json; ./loud.sh raw.wav film.wav
import sys,os,json,subprocess
_a=sys.argv[:];sys.argv=_a[:3];_s=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'build_camion.py')).read();exec(_s[:_s.index('if len(sys.argv)>3')]);sys.argv=_a
d=json.load(open(R+'/timeline.json'));n=d['frames'];F=[f'{R}/{i:04d}.jpg' for i in range(n)];miss=[i for i,f in enumerate(F) if not os.path.exists(f)]
if miss:sys.exit(f'{len(miss)} pictures missing, first {miss[0]}')
cuts=sorted({0,n,*(round(s['t0']*30) for s in d['shots'])});G={'n':[],'m':[],'d':[]};log=[]
for a,b in zip(cuts,cuts[1:]):
    q=F[a:b][1::max(1,(b-a)//4)] or F[a:b];l=light(q,CV['n']);k='n' if l>=58 or l<8 else 'm' if l>=49.5 else 'd';G[k].append((a,b-1));log.append(f'{a}:{l:.0f}{k}')
print(' '.join(log),flush=True)
vf='format=gbrp,'+','.join(f"lut3d=file='{cube(k)}':enable='"+'+'.join(f'between(n\\,{a}\\,{b})' for a,b in v)+"'" for k,v in G.items() if v)+',format=yuv420p'
subprocess.run(['ffmpeg','-v','error','-y','-framerate','30','-i',R+'/%04d.jpg','-i',_a[4],'-vf',vf,'-map','0:v','-map','1:a','-c:v','libx264','-preset','medium','-tune','animation','-crf',os.environ.get('CRF','17'),'-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:a','aac','-b:a','320k','-movflags','+faststart',_a[3]],check=True)
