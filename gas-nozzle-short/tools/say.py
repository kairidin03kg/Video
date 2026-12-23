"""Narration: Kokoro-82M v1.0 (Apache-2.0), voice am_michael. Usage: say.py kokoro.onnx voices.bin out.wav cues.json"""
import sys,json,numpy as np,soundfile as sf
from kokoro_onnx import Kokoro
from kokoro_onnx.tokenizer import Tokenizer
k=Kokoro(sys.argv[1],sys.argv[2]);tk=Tokenizer()
P=[("The fuel is almost at the brim.",.25),("One more second, and it's on his shoes.",.45),("Click!",.35),("The nozzle shuts itself off.",.4),("But how did it know the tank was full?",.55),
("Not electronics.",.35),("There's a tiny hole at the tip, with a thin tube running up from it.",.35),("Flowing fuel pulls air through that tube.",.5),
("Then the fuel rises, and covers the hole.",.3),("No more air.",.35),("Suction builds, pulls in a diaphragm, releases the lever, and the valve snaps shut.",.5),
("That pull is the Venturi effect.",.4),("The fuel stopped itself.",.9)]
out=[];t=0;cues=[]
for s,p in P:
    ph=tk.phonemize(s,'en-us').replace('vˈɛntʃɚɹi','vɛntˈʊɹi')
    a,sr=k.create(ph,voice='am_michael',speed=1.04,is_phonemes=True)
    nz=np.where(np.abs(a)>.01)[0];a=a[max(0,nz[0]-int(.03*sr)):nz[-1]+int(.08*sr)]
    cues.append([round(t,3),round(t+len(a)/sr,3),s]);out+=[a,np.zeros(int(p*sr),'float32')];t+=len(a)/sr+p
y=np.concatenate(out);sf.write(sys.argv[3],y/np.abs(y).max()*.85,sr);json.dump(cues,open(sys.argv[4],'w'),indent=0)
for c in cues:print(c)
