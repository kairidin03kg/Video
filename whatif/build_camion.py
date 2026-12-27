#!/usr/bin/env python3
# python3 build_camion.py frames_dir work_dir [chapters...] : the pictures of "100 ans pour arrêter ce camion", chapter by chapter, with the finishing colour (work_dir/N.mp4)
# python3 build_camion.py frames_dir work_dir film out.mp4 film.wav : all the chapters one after the other, with the sound
# frames: FILM="camion&ch=N" node render.js frames_dir/N 1920 1. Light is levelled shot by shot: dark places (the cellar) are lifted, the street keeps its calm colours
import sys,os,json,subprocess,shutil,numpy as np
R,W=sys.argv[1:3];os.makedirs(W,exist_ok=True);CU=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'camion/son/cues.json')))
CV={'n':'0/0 0.12/0.06 0.26/0.17 0.5/0.395 0.75/0.645 0.9/0.85 1/0.97','m':'0/0 0.10/0.065 0.23/0.20 0.45/0.42 0.68/0.64 0.86/0.83 1/0.965','d':'0/0 0.08/0.07 0.2/0.23 0.4/0.45 0.6/0.63 0.8/0.81 1/0.96'}
END="huesaturation=saturation=-0.12:colors=c:strength=3,format=yuv444p,eq=saturation=1.25,format=yuv420p"
# memories: pictures of the film that come back later. chapter -> [first frame, last frame, chapter they come from, first frame there]
BACK={10:[(1123,1218,3,509),(1419,1444,5,226),(1445,1467,5,1100),(1468,1491,7,960),(1492,1560,5,80)],12:[(81,117,6,1253)]}
def src(c,i):
    for a,b,k,j in BACK.get(c,[]):
        if a<=i<=b:return f'{R}/{k}/{j+i-a:04d}.jpg'
    return f'{R}/{c}/{i:04d}.jpg'
def cube(k):# the whole finishing colour of one kind as a table: same picture, much faster
    f=f'{W}/{k}.cube';n=33;g=np.linspace(0,255,n).round().astype(np.uint8);b,gr,r=np.meshgrid(g,g,g,indexing='ij');im=np.stack([r,gr,b],-1).reshape(n,n*n,3)
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'{n*n}x{n}','-i','pipe:','-vf',f"format=gbrp,curves=master='{CV[k]}',{END.replace('format=yuv420p','format=gbrp')}",'-pix_fmt','rgb24','-f','rawvideo','-'],input=im.tobytes(),capture_output=True,check=True).stdout,np.uint8).reshape(-1,3)/255
    open(f,'w').write(f'LUT_3D_SIZE {n}\n'+''.join('%.5f %.5f %.5f\n'%tuple(v) for v in x));return f
def light(files,cv):
    r=subprocess.run(['ffmpeg','-v','error','-f','image2pipe','-c:v','mjpeg','-i','pipe:','-vf',f"scale=192:108,format=gbrp,curves=master='{cv}',{END}",'-fps_mode','passthrough','-pix_fmt','rgb24','-f','rawvideo','-'],input=b''.join(open(f,'rb').read() for f in files),capture_output=True)
    x=np.frombuffer(r.stdout,np.uint8).reshape(-1,3)/255.;l=np.where(x>.04045,((x+.055)/1.055)**2.4,x/12.92)@[.2126,.7152,.0722];return float((116*np.where(l>.008856,np.cbrt(l),7.787*l+16/116)-16).mean())
if len(sys.argv)>3 and sys.argv[3]=='film':
    open(W+'/l.txt','w').write(''.join(f"file '{os.path.abspath(W)}/{c}.mp4'\n" for c in range(1,15)))
    subprocess.run(['ffmpeg','-v','error','-y','-f','concat','-safe','0','-i',W+'/l.txt','-i',sys.argv[5],'-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','320k','-movflags','+faststart',sys.argv[4]],check=True);sys.exit()
for c in map(int,sys.argv[3:]):
    n=CU[str(c)]['frames'];F=[src(c,i) for i in range(n)];miss=[f for f in F if not os.path.exists(f)]
    if miss:sys.exit(f'ch {c}: {len(miss)} pictures missing, first {miss[0]}')
    cuts=sorted({0,n,*(round(s[1]*30) for s in CU[str(c)]['shots']),*(x for a,b,*_ in BACK.get(c,[]) for x in(a,b+1))});cuts=[x for x in cuts if x<=n];G={'n':[],'m':[],'d':[]};log=[]
    for a,b in zip(cuts,cuts[1:]):
        q=F[a:b][1::max(1,(b-a)//4)] or F[a:b];l=light(q,CV['n']);k='n' if l>=37.5 else 'm' if l>=33 else 'd'
        G[k].append((a,b-1));log.append(f'{a}:{l:.0f}{k}')
    print(c,' '.join(log),flush=True);T=f'{W}/s{c}';shutil.rmtree(T,ignore_errors=True);os.makedirs(T);[os.symlink(os.path.abspath(f),f'{T}/{i:05d}.jpg') for i,f in enumerate(F)]
    vf='format=gbrp,'+','.join(f"lut3d=file='{cube(k)}':enable='"+'+'.join(f'between(n\\,{a}\\,{b})' for a,b in v)+"'" for k,v in G.items() if v)+',format=yuv420p'
    subprocess.run(['ffmpeg','-v','error','-y','-framerate','30','-i',T+'/%05d.jpg','-vf',vf,'-c:v','libx264','-preset','faster','-tune','animation','-crf',os.environ.get('CRF','23.5'),'-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-video_track_timescale','15360',f'{W}/{c}.mp4'],check=True);shutil.rmtree(T)
