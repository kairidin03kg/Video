import json,sys,subprocess,numpy as np
def load(p): return np.frombuffer(subprocess.run(["ffmpeg","-loglevel","error","-i",p,"-ar","16000","-ac","1","-f","f32le","-"],capture_output=True).stdout,np.float32)
from faster_whisper import WhisperModel
m=WhisperModel("small.en",device="cpu",compute_type="int8")
starts={1:0.3,2:3.8,3:6.0,4:9.6,5:11.2,6:15.2,8:21.8,9:23.6,10:26.4}
out=[]
for i,t0 in starts.items():
    segs,_=m.transcribe(load(f"l{i}.wav"),word_timestamps=True,language="en")
    for s in segs:
        for w in s.words: out.append({"w":w.word.strip(),"s":round(t0+w.start,3),"e":round(t0+w.end,3),"line":i})
out.append({"w":"BOOM!","s":19.0,"e":20.2,"line":7})
out.sort(key=lambda x:x["s"])
json.dump({"starts":starts,"words":out},open("words.json","w"),indent=0)
for w in out: print(w["line"],w["s"],w["w"])
