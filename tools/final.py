import json, re, subprocess, sys, textwrap
S='/tmp/claude-0/s/099095494752/scratchpad/'
TEMPO=float(sys.argv[1])
caps=json.load(open(S+'tts/out/caps.json'))
def chunks(text):
    if len(text)<=95: return [text]
    # split at commas/semicolons/dashes near balanced points
    parts=re.split(r'(?<=[,;:—])\s+', text)
    out=[];cur=''
    for p in parts:
        if cur and len(cur)+1+len(p)>95: out.append(cur); cur=p
        else: cur=(cur+' '+p).strip()
    if cur: out.append(cur)
    res=[]
    for c in out:
        while len(c)>110:  # hard split at a space
            i=c.rfind(' ',0,90); res.append(c[:i]); c=c[i+1:]
        res.append(c)
    return res
def t(s):
    return f"{int(s//3600)}:{int(s%3600//60):02d}:{s%60:05.2f}"
ev=[]
for c in caps:
    s,e=c['start']/TEMPO, c['end']/TEMPO
    cs=chunks(c['text']); tot=sum(len(x) for x in cs); cur=s
    for x in cs:
        d=(e-s)*len(x)/tot
        wrapped='\\N'.join(textwrap.wrap(x,40))
        ev.append((cur,cur+d,wrapped)); cur+=d
# extend each caption to the next one's start (no flicker) if gap < 1s
lines=[]
for i,(s,e,x) in enumerate(ev):
    if i+1<len(ev) and ev[i+1][0]-e<1.0: e=ev[i+1][0]
    lines.append(f"Dialogue: 0,{t(s)},{t(e)},Cap,,0,0,0,,{x}")
hdr="""[Script Info]
ScriptType: v4.00+
PlayResX: 1920
PlayResY: 1080
WrapStyle: 2

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Cap,Montserrat SemiBold,66,&H00FFFFFF,&H00FFFFFF,&H28000000,&H28000000,0,0,0,0,100,100,0,0,3,14,0,2,160,160,60,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
open(S+'final.ass','w').write(hdr+'\n'.join(lines)+'\n')
dur=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',S+'tts/out/voice.wav']).decode())/TEMPO+3
if len(sys.argv)>2: dur=float(sys.argv[2])
print('captions',len(lines),'duration',dur/60)
# voice: tempo + loudness; music: soft slow pad
subprocess.run(['ffmpeg','-y','-v','error','-i',S+'tts/out/voice.wav','-af',f'atempo={TEMPO},loudnorm=I=-16:TP=-1.5:LRA=11,apad=pad_dur=3','-ar','44100','-ac','2',S+'voice_final.wav'],check=True)
music=("aevalsrc='0.05*(sin(2*PI*110*t)+0.6*sin(2*PI*164.81*t)+0.5*sin(2*PI*220*t))*(0.5+0.5*sin(2*PI*t/40))"
       "+0.05*(sin(2*PI*98*t)+0.6*sin(2*PI*146.83*t)+0.5*sin(2*PI*196*t))*(0.5-0.5*sin(2*PI*t/40))':s=44100:d=%d"%int(dur))
subprocess.run(['ffmpeg','-y','-v','error','-f','lavfi','-i',music,'-af','lowpass=f=700,volume=0.30,afade=t=in:d=4','-ac','2',S+'music.wav'],check=True)
cmd=['ffmpeg','-y','-v','error','-stats','-i',S+'broll/bg.mp4','-i',S+'voice_final.wav','-i',S+'music.wav',
 '-filter_complex',f"[0:v]trim=0:{dur},setpts=PTS-STARTPTS,ass={S}final.ass:fontsdir={S}fonts,fade=t=in:d=0.8,fade=t=out:st={dur-1.5}:d=1.5[v];[1:a][2:a]amix=inputs=2:duration=first:normalize=0,afade=t=out:st={dur-2}:d=2[a]",
 '-map','[v]','-map','[a]','-t',str(dur),'-c:v','libx264','-preset','veryfast','-crf','26','-maxrate','3M','-bufsize','6M','-c:a','aac','-b:a','128k','-movflags','+faststart',S+('preview.mp4' if len(sys.argv)>2 else 'episode1.mp4')]
subprocess.run(cmd,check=True)
print('RENDER DONE')
