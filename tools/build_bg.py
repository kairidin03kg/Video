import subprocess, json, random, sys, os
T=float(sys.argv[1]); SEG=9.0
D='/tmp/claude-0/s/099095494752/scratchpad/broll/'
os.makedirs(D+'seg',exist_ok=True)
clips=[]
for f in sorted(os.listdir(D)):
    if f.endswith('.mp4'):
        d=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',D+f]).decode())
        clips.append((f,d))
wins=[]
for f,d in clips:
    o=0.3
    while o+SEG<=d-0.3:
        wins.append((f,o)); o+=SEG
need=int(T/SEG)+2
random.seed(7)
variants=['n','f','z']   # normal, flipped, slow zoom
pool=[(f,o,v) for v in variants for (f,o) in wins]
random.shuffle(pool)
# avoid same clip back-to-back
seq=[]
while len(seq)<need:
    for i,x in enumerate(pool):
        if not seq or x[0]!=seq[-1][0]:
            seq.append(pool.pop(i)); break
    else:
        pool=[(f,o,v) for v in variants for (f,o) in wins]; random.shuffle(pool)
print(len(wins),'windows',need,'segments')
lst=open(D+'seg/list.txt','w')
for i,(f,o,v) in enumerate(seq):
    out=D+f'seg/s{i:04d}.mp4'
    vf='scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080'
    if v=='f': vf+=',hflip'
    if v=='z': vf+=",scale=2112:1188,crop=1920:1080:x='96*t/9':y='54*t/9'"
    vf+=',fps=30,eq=brightness=-0.05:saturation=0.95,format=yuv420p'
    if not os.path.exists(out):
        subprocess.run(['ffmpeg','-y','-v','error','-ss',str(o),'-t',str(SEG),'-i',D+f,'-an','-vf',vf,'-c:v','libx264','-preset','veryfast','-crf','22','-g','60',out],check=True)
    lst.write(f"file '{out}'\n")
    if i%25==0: print('seg',i,flush=True)
lst.close()
subprocess.run(['ffmpeg','-y','-v','error','-f','concat','-safe','0','-i',D+'seg/list.txt','-c','copy',D+'bg.mp4'],check=True)
print('BG DONE')
