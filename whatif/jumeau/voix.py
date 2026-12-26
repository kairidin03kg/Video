# python3 jumeau/voix.py fr_FR-upmc-medium.onnx : temporary narration of the 30-second test (Piper, voice "Pierre", CC BY-SA 4.0).
# Writes jumeau/voice/film.wav, film.json and 1/lines.json in the form the film engine reads (every line already has its place).
import sys,json,os,numpy as np,soundfile as sf
from piper_tts import PiperVoice,SynthesisConfig
# text, length scale (1 = normal, more = slower), pause after it in seconds
L=[("Ne frappe pas.",1.12,.24),("Regarde d'abord par la fenêtre.",1.0,.30),("Ta mère sert la soupe.",.94,.10),("Ton père rit.",.96,.14),("Ta petite sœur a grandi.",.94,.22),
("Au bout de la table, il y a un homme que tu ne connais pas.",.90,.24),("Et sur ta chaise, il y a quelqu'un qui a ton visage.",.94,.34),("Il lève les yeux.",1.0,.12),("Il t'a vu.",1.02,.20),("Et il sourit.",1.08,.60),
("Il y a dix ans, ton frère jumeau t'a demandé un tout petit service.",.89,.14),("Passe-moi ta veste. Juste une minute.",.94,.24),("Il l'a enfilée, il est remonté dans le bateau,",.88,.05),("et il ne s'est pas retourné.",.95,.30),
("Toi, tu es resté sur un phare abandonné, en pleine mer.",.91,.20),("Et sa minute,",.98,.14),("a duré dix ans.",1.06,.85)]
LEAD=.36
D=os.path.dirname(os.path.abspath(__file__))+'/voice';v=PiperVoice.load(sys.argv[1]);sr=v.config.sample_rate;R=[];out=[np.zeros(int(LEAD*sr))];t=LEAD
for s,k,p in L:
    best=None
    for q in range(3):# three takes, the one of middle length is kept
        a=np.concatenate([c.audio_float_array for c in v.synthesize(s,SynthesisConfig(speaker_id=1,length_scale=k,noise_scale=.6,noise_w_scale=.7))]);w=np.where(abs(a)>.012)[0];a=a[max(0,w[0]-220):w[-1]+900];best=(best or[])+[a]
    a=sorted(best,key=len)[1];n=int(sr/24);e=np.array([np.sqrt((a[i:i+n]**2).mean()) for i in range(0,len(a),n)])
    R.append(dict(text=s,t=round(t,3),dur=round(len(a)/sr,3),env=[round(float(x),2) for x in e/e.max()]));out+=[a,np.zeros(int(p*sr))];t+=len(a)/sr+int(p*sr)/sr
x=np.concatenate(out);end=int(np.ceil(t*24));x=np.pad(x,(0,max(0,int(end/24*sr)-len(x))));sf.write(D+'/film.wav',x,sr)
json.dump(R,open(D+'/1/lines.json','w'),ensure_ascii=False,indent=0);json.dump({'start':{'1':0},'end':end},open(D+'/film.json','w'))
for r in R:print(r['t'],r['dur'],r['text'])
print(end/24)
