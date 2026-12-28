"""French voice of the 20 s test, made for free with Piper (voice fr_FR-tom-medium). usage: python voix.py model.onnx"""
import sys,wave,json,numpy as np
from piper import PiperVoice,SynthesisConfig
# shown text, text said (spelling that Piper says right), pause after it
L=[("Ton chat vient de devenir géant.",0,.28),("Ce matin, ton téléphone zoome. Mais dans la vraie vie !",0,.26),("Un donut ? Deux doigts, et il bloque toute la rue.","Un donutte ? Deux doigts, et il bloque toute la rue.",.30),("Ton prof crie ? Tu pinces l'écran. Dix centimètres.",0,.30),("Une seule règle : ne laisse jamais ton téléphone à ton chat.",0,.42),("Trop tard.",0,1.0),("En fait, ton chat n'est pas géant.",0,.40),("C'est toi, la souris.",0,0)]
v=PiperVoice.load(sys.argv[1]);sr=v.config.sample_rate;out=[np.zeros(int(.30*sr),'f4')];t=.30;T=[]
for i,(a,b,g) in enumerate(L):
    x=np.concatenate([c.audio_float_array for c in v.synthesize(b or a,SynthesisConfig(length_scale=.80,noise_scale=.55,noise_w_scale=.6))]);w=np.where(np.abs(x)>.024*np.abs(x).max())[0];x=x[max(0,w[0]-int(.01*sr)):w[-1]+int(.05*sr)];x=x/np.sqrt((x[np.abs(x)>.02]**2).mean())*.14
    T.append((round(t,3),round(t+len(x)/sr,3)));out+=[x,np.zeros(int(g*sr),'f4')];t+=(len(x)+int(g*sr))/sr
y=np.clip(np.concatenate(out),-.98,.98)
with wave.open('vo.wav','wb') as f:f.setnchannels(1);f.setsampwidth(2);f.setframerate(sr);f.writeframes((y*32767).astype('<i2').tobytes())
json.dump(dict(lines=[('narr',a) for a,_,_ in L],times=T),open('vo.json','w'),ensure_ascii=False,indent=0);print(T,round(len(y)/sr,2))
