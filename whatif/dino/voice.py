# python3 dino/voice.py fr_FR-upmc-medium.onnx  -> dino/voice/N/*.wav + lines.json. A stand-in (Piper "Pierre", CC BY-SA 4.0) until the author's own recording is in.
import sys,json,os,numpy as np,soundfile as sf
from piper import PiperVoice,SynthesisConfig
CH={'1':["Ta mère pèse huit tonnes.","Elle a soixante dents.","Et c'est elle qui t'a élevé.","Aujourd'hui, c'est ton premier jour d'école.","Un garçon te pousse.","C'est lui qui s'envole.","Le prof dessine un dinosaure.","Puis une boule de feu.","Ce jour-là, ils sont tous morts.","Tous.","Ta table se casse en deux.","Parce que cette boule de feu, tu l'as vue.","Dans le ciel.","Juste au-dessus de ton nid.","Elle tombe ce soir.","Et maman est toujours là-bas."]}
SLOW={'1':{8:1.06,9:1.25,14:1.12,15:1.12}}
v=PiperVoice.load(sys.argv[1]);sr=v.config.sample_rate;base=os.path.dirname(os.path.abspath(__file__))+'/voice'
for ch,L in CH.items():
  out=f'{base}/{ch}';os.makedirs(out,exist_ok=True);R=[]
  for i,t in enumerate(L):
    a=np.concatenate([c.audio_float_array for c in v.synthesize(t,SynthesisConfig(speaker_id=1,length_scale=SLOW.get(ch,{}).get(i,.98),noise_scale=.6,noise_w_scale=.7))])
    w=np.where(abs(a)>.012)[0];a=a[max(0,w[0]-220):w[-1]+900];sf.write(f'{out}/{i}.wav',a,sr);n=int(sr/24)
    e=np.array([np.sqrt((a[k:k+n]**2).mean()) for k in range(0,len(a),n)]);R.append(dict(text=t,dur=round(len(a)/sr,3),env=[round(float(x),2) for x in e/e.max()]))
  json.dump(R,open(out+'/lines.json','w'),ensure_ascii=False);print(ch,len(R),round(sum(r['dur'] for r in R),1),[r['dur'] for r in R])
