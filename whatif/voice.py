import subprocess,json,wave,sys,os
V=sys.argv[1]
L=["You weigh one hundred tons.","He doesn't know that yet.","That's one blue whale, standing on two feet.","And every blow hits back, just as hard.","Your tea is still warm.","The pavement is not so lucky."]
os.makedirs('assets/voice',exist_ok=True);D=[]
for i,t in enumerate(L):
    f=f'assets/voice/{i+1}.wav';subprocess.run([sys.executable,'-m','piper','-m',V,'-f',f,'--length-scale','1.08','--noise-scale','.55'],input=t.encode(),check=True,capture_output=True)
    subprocess.run(['ffmpeg','-v','error','-y','-i',f,'-af','silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse','-ar','48000',f+'.t.wav'],check=True);os.replace(f+'.t.wav',f)
    w=wave.open(f);D.append(dict(text=t,dur=round(w.getnframes()/w.getframerate(),3)))
json.dump(D,open('assets/voice/lines.json','w'),indent=1);print(D,sum(d['dur'] for d in D))
