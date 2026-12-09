import subprocess
cuts=[0,1.07,2.11,3.46,4.50,5.25,6.29,7.34,8.80,10.17,11.66,12.86,15.0,17.216]
src=[6.0,12.0,35.0,51.5,75.5,82.0,85.0,96.0,102.0,124.0,132.0,138.0,148.0]
S='src/drive.mp4'
inp=[];fl=[]
for i,s in enumerate(src):
    d=cuts[i+1]-cuts[i]
    inp+=['-ss',str(s),'-t',f'{d:.3f}','-i',S]
    # zoom punch: start 1.12x and ease to 1.0 within 0.25s
    fl.append(f"[{i}:v]fps=30,setpts=PTS-STARTPTS,crop=512:640,scale=1080:1350:flags=lanczos,"
              f"scale=w='1080*(1+0.12*max(0,1-t/0.25))':h=-2:eval=frame,crop=1080:1350,setsar=1,"
              f"eq=contrast=1.12:saturation=1.3,trim=duration={d:.3f}[v{i}]")
n=len(src)
fl.append(''.join(f'[v{i}]' for i in range(n))+f'concat=n={n}:v=1:a=0[main]')
fl.append('[main]split[a][b]')
fl.append('[a]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,gblur=sigma=30,eq=brightness=-0.15[bg]')
F='/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf'
t1="drawtext=fontfile=%s:text='SKIBIDI TOILET 83':fontsize=88:fontcolor=red:borderw=6:bordercolor=black:x=(w-tw)/2:y=95"%F
t2="drawtext=fontfile=%s:text='SIZE ANOMALY...?':fontsize=72:fontcolor=yellow:borderw=6:bordercolor=black:x=(w-tw)/2:y=195"%F
fl.append(f'[bg][b]overlay=0:(H-h)/2,{t1},{t2},format=yuv420p[out]')
cmd=['ffmpeg','-v','error','-y']+inp+['-i','music.m4a','-filter_complex',';'.join(fl),
 '-map','[out]','-map',f'{n}:a','-c:v','libx264','-preset','medium','-crf','18','-r','30',
 '-c:a','aac','-b:a','192k','-t','17.216','-movflags','+faststart','short.mp4']
subprocess.run(cmd,check=True)
