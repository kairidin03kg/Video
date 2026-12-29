"""Озвучка: python3 voice.py <папка с голосами piper>  ->  audio/voice.wav + timeline.json"""
import sys,json,wave,numpy as np
from piper_tts import PiperVoice
from piper_tts.config import SynthesisConfig
from scipy.signal import resample_poly
SR=44100
# id, голос, текст, пауза после (сек)
L=[
('hook','N','А что, если каждая твоя ложь поднимает тебя в воздух?',.25),
('hook2','N','Чем больше врёшь, тем выше летишь.',.55),
('k1','N','Утро. Мама спрашивает:',.1),
('k2','M','Ты почистил зубы?',.2),
('k3','H','Конечно!',.75),
('k4','N','И ты бьёшься головой о потолок.',.5),
('s1','N','В школе учитель просит домашку.',.15),
('s2','H','Её съела собака!',.6),
('s3','N','Теперь ты отвечаешь урок, сидя на люстре.',.6),
('g1','N','Бабушка наливает тебе суп из селёдки. Вкусно?',.2),
('g2','H','Очень вкусно!',.7),
('g3','N','Крышу бабушка тебе не простит.',.55),
('c1','N','И тут до тебя доходит: это же бесплатный полёт!',.2),
('c2','H','Я миллионер!',.35),
('c3','H','Я чемпион мира!',.35),
('c4','H','И я совсем не боюсь высоты!',1.5),
('o1','N','И вот ты в космосе. Тихо. Холодно.',.25),
('o2','N','И соврать больше некому.',.8),
('o3','N','Вернуться можно только одним способом. Сказать правду.',.8),
('f1','H','Мам, это я разбил вазу!',.3),
('f2','H','И торт тоже съел я!',.3),
('f3','H','И зубы я не чистил!',1.7),
('e1','N','Мама крепко обнимает тебя и говорит:',.1),
('e2','M','Я совсем не сержусь.',2.3),
('e3','N','А как высоко улетел бы ты?',3.05),
]
V={'N':('ruslan',1.02,1.0),'M':('irina',1.02,1.06),'H':('denis',1.2,1.22)}
d=sys.argv[1]; pv={k:PiperVoice.load(f'{d}/ru_RU-{v[0]}-medium.onnx') for k,v in V.items()}
t=.25; parts=[]; tl=[]
for i,who,txt,gap in L:
    _,ls,pitch=V[who]
    a=np.concatenate([c.audio_float_array for c in pv[who].synthesize(txt,SynthesisConfig(length_scale=ls,noise_scale=.6))])
    sr=pv[who].config.sample_rate
    a=resample_poly(a,SR,int(round(sr*pitch/50))*50)
    k=np.where(np.abs(a)>.012)[0]; a=a[max(0,k[0]-600):k[-1]+2500]
    a=a/np.sqrt(np.mean(a**2))*.12; a=np.tanh(a*1.15)
    n=int(SR/30); env=[round(float(np.sqrt(np.mean(a[j:j+n]**2))),3) for j in range(0,len(a),n)]
    tl.append(dict(id=i,who=who,text=txt,s=round(t,3),e=round(t+len(a)/SR,3),env=env)); parts.append((t,a)); t+=len(a)/SR+gap
out=np.zeros(int(t*SR)+1)
for s,a in parts: out[int(s*SR):int(s*SR)+len(a)]+=a
w=wave.open('audio/voice.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(out,-1,1)*32000).astype('<i2').tobytes())
json.dump(dict(dur=round(t,3),lines=tl),open('timeline.json','w'),ensure_ascii=False)
print(round(t,2)); [print(x['id'],x['s'],x['e'],x['text']) for x in tl]
