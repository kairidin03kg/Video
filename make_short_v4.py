import subprocess
cuts=[0,1.10,2.65,4.20,5.50,6.83,7.55,8.20,8.94,9.64,10.31,11.03,11.73,12.43,13.12,14.43]
# (src, cx, cy, zoom, slow_push, shake)
clips=[(169.0,960,220,1.5,1,0),(199.5,640,260,1.3,1,0),(160.0,450,220,1.3,1,0),
 (8.0,512,260,1.2,1,0),(32.5,640,300,1.1,1,0),
 (13.0,600,300,1.0,0,1),(23.0,750,260,1.0,0,1),(38.0,800,320,1.0,0,1),(45.0,450,300,1.0,0,1),
 (71.0,560,320,1.0,0,1),(110.0,620,320,1.0,0,1),(121.0,780,320,1.0,0,1),(72.0,620,320,1.0,0,1),
 (174.0,640,320,1.0,0,1),(169.8,860,300,1.0,1,0)]
S='src/drive.mp4';inp=[];fl=[]
for i,(s,cx,cy,z,push,sh) in enumerate(clips):
    d=cuts[i+1]-cuts[i]
    inp+=['-ss',str(s),'-t',f'{d:.3f}','-i',S]
    cw=round(360/z/2)*2; ch=round(640/z/2)*2
    x=min(max(cx-cw//2,0),1280-cw); y=min(max(cy-ch//2,0),640-ch)
    punch=0.18 if sh else 0.08
    zoom=f"(1.06+{punch}*max(0,1-t/0.22)+{0.16*push}*t/{d:.3f})"
    shake=f"28*sin(t*70)*max(0,1-t/0.35)" if sh else "0"
    fl.append(f"[{i}:v]fps=30,setpts=PTS-STARTPTS,crop={cw}:{ch}:{x}:{y},scale=1080:1920:flags=lanczos,"
      f"scale=w='1080*{zoom}':h=-2:eval=frame,crop=1080:1920:x='(iw-1080)/2+{shake}':y='(ih-1920)/2+{shake}*0.6',"
      f"setsar=1,unsharp=5:5:0.8,eq=contrast=1.15:saturation=1.35,trim=duration={d:.3f}[v{i}]")
n=len(clips)
fl.append(''.join(f'[v{i}]' for i in range(n))+f'concat=n={n}:v=1:a=0[m]')
F='/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf'
def T(txt,size,col,y,a,b):
    return (f"drawtext=fontfile={F}:text='{txt}':fontsize={size}:fontcolor={col}:borderw=7:bordercolor=black:"
            f"shadowcolor={col}@0.6:shadowx=0:shadowy=0:x=(w-tw)/2:y={y}:enable='between(t,{a},{b})'")
def flash(a,alpha,d=0.12):
    return f"drawbox=c=white@{alpha}:t=fill:enable='between(t,{a},{a+d})'"
ov=[T('SKIBIDI TOILET 83',96,'0xFFE600',1180,0,6.83),
    T('TITANS VS GIANT',100,'0xFF2A2A',1300,0,6.83),
    T('WHO',110,'0xFFE600',1250,13.12,14.5),
    T('WINS..?',150,'0xFF2A2A',1380,13.12,14.5),
    flash(6.83,0.85,0.15),flash(10.31,0.6),flash(13.12,0.7)]
fl.append('[m]'+','.join(ov)+',fade=t=in:st=0:d=0.3,format=yuv420p[out]')
cmd=['ffmpeg','-v','error','-y']+inp+['-i','music3.m4a','-filter_complex',';'.join(fl),
 '-map','[out]','-map',f'{n}:a','-c:v','libx264','-preset','medium','-crf','18','-r','30',
 '-c:a','aac','-b:a','192k','-t','14.43','-movflags','+faststart','short4.mp4']
subprocess.run(cmd,check=True)
