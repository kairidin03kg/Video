import subprocess
cuts=[0,1.07,2.11,3.46,4.50,5.25,6.29,7.34,8.80,10.17,11.66,12.86,15.0,17.216]
# (src_time, center_x, center_y, zoom, slow_push)
clips=[(186.0,905,250,1.4,0),(204.0,625,230,1.3,0),(184.5,510,290,1.2,0),
 (56.0,1100,400,1.0,0),(154.0,640,300,1.0,0),(82.0,640,320,1.0,0),(85.0,640,320,1.0,0),
 (188.0,905,220,1.8,1),(205.5,625,215,1.7,1),(135.0,640,320,1.0,0),(130.5,640,320,1.0,0),
 (138.5,560,320,1.0,0),(183.5,820,330,1.0,1)]
S='src/drive.mp4';inp=[];fl=[]
for i,(s,cx,cy,z,push) in enumerate(clips):
    d=cuts[i+1]-cuts[i]
    inp+=['-ss',str(s),'-t',f'{d:.3f}','-i',S]
    cw=round(360/z/2)*2; ch=round(640/z/2)*2
    x=min(max(cx-cw//2,0),1280-cw); y=min(max(cy-ch//2,0),640-ch)
    zoom=f"(1+0.12*max(0,1-t/0.25)+{0.18*push}*t/{d:.3f})"
    fl.append(f"[{i}:v]fps=30,setpts=PTS-STARTPTS,crop={cw}:{ch}:{x}:{y},scale=1080:1920:flags=lanczos,"
      f"scale=w='1080*{zoom}':h=-2:eval=frame,crop=1080:1920,setsar=1,unsharp=5:5:0.8,"
      f"eq=contrast=1.15:saturation=1.35,trim=duration={d:.3f}[v{i}]")
n=len(clips)
fl.append(''.join(f'[v{i}]' for i in range(n))+f'concat=n={n}:v=1:a=0[m]')
F='/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf'
def T(txt,size,col,y,a,b,x='(w-tw)/2'):
    return (f"drawtext=fontfile={F}:text='{txt}':fontsize={size}:fontcolor={col}:borderw=7:bordercolor=black:"
            f"shadowcolor={col}@0.6:shadowx=0:shadowy=0:x={x}:y={y}:enable='between(t,{a},{b})'")
txt=[T('SIZE ANOMALY',110,'0xFF2A2A',1150,0,6.29),
     T('IN SKIBIDI TOILET 83..?',72,'0xFFE600',1285,0,6.29),
     T('SHE IS',110,'0xFFE600',1250,15.0,17.3),
     T('TINY...',150,'0xFF2A2A',1380,15.0,17.3)]
fl.append('[m]'+','.join(txt)+',fade=t=in:st=0:d=0.15:color=white,format=yuv420p[out]')
cmd=['ffmpeg','-v','error','-y']+inp+['-i','music.m4a','-filter_complex',';'.join(fl),
 '-map','[out]','-map',f'{n}:a','-c:v','libx264','-preset','medium','-crf','18','-r','30',
 '-c:a','aac','-b:a','192k','-t','17.216','-movflags','+faststart','short2.mp4']
subprocess.run(cmd,check=True)
