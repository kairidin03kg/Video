"""Озвучка: python3 voice.py <папка с голосами piper>  ->  audio/voice.wav + src/film/timeline.json"""
import sys,json,wave,numpy as np
from piper_tts import PiperVoice
from piper_tts.config import SynthesisConfig
from scipy.signal import resample_poly
SR=44100
# id, голос, текст, пауза после (сек)
L=[
('rule','N','А что, если каждая ложь поднимает тебя на один метр?',.35),
('ask','N','Учительница спрашивает, где домашка.',.2),
('dog','H','Её съела собака.',.3),
('p1','N','Плюс метр.',.45),
('scream','N','Все кричат. Тебе всё равно.',.3),
('nodog','T','У тебя же нет собаки!',.2),
('big','H','Есть. Очень большая.',.3),
('p3','N','Три метра.',.5),
('fear','N','Подруга спрашивает, не страшно ли тебе.',.2),
('no','H','Нет.',.35),
('p5','N','Пять.',.6),
('ball','N','На козырьке лежит мяч. Он пропал ещё весной.',.25),
('notme','H','Это не я закинул.',.35),
('p7','N','Семь. Тут висят часы. Уже девять утра.',.25),
('late','H','Я никогда не опаздываю.',.35),
('p10','N','Десять. Флагшток остался внизу.',.35),
('cat','N','На крыше сидит кот. Даже он тебе не верит.',.35),
('mega','N','Учительница берёт мегафон.',.2),
('down','T','Немедленно спускайся!',.25),
('coming','H','Уже спускаюсь.',.35),
('p20','N','Двадцать метров.',.5),
('heli','N','Прилетает вертолёт новостей.',.25),
('help','P','Вам помочь?',.2),
('live','H','Я тут живу.',.35),
('p50','N','Пятьдесят.',.8),
('truth','N','Вниз ведёт только правда. Ты вздыхаешь.',.4),
('t1','H','Домашку я не делал.',.75),
('t2','H','Собаки у меня нет.',.75),
('t3','H','И мяч закинул я.',1.35),
('ground','N','Ты на земле. Тихо.',.5),
('smile','N','Учительница улыбается.',.2),
('angry','T','Я совсем не сержусь.',.55),
('p1b','N','Плюс метр.',2.2),
]
V={'T':('irina',1.0,1.0),'P':('dmitri',.95,.92),'N':('ruslan',1.02,1.0),'H':('denis',1.15,1.16)}
d=sys.argv[1]; pv={k:PiperVoice.load(f'{d}/ru_RU-{v[0]}-medium.onnx') for k,v in V.items()}
t=.12; parts=[]; tl=[]
for i,who,txt,gap in L:
    _,ls,pitch=V[who]
    a=np.concatenate([c.audio_float_array for c in pv[who].synthesize(txt,SynthesisConfig(length_scale=ls*.92,noise_scale=.6))])
    sr=pv[who].config.sample_rate
    a=resample_poly(a,SR,int(round(sr*pitch/50))*50)
    k=np.where(np.abs(a)>.012)[0]; a=a[max(0,k[0]-600):k[-1]+2500]
    a=a/np.sqrt(np.mean(a**2))*.12; a=np.tanh(a*1.15)
    n=int(SR/30); env=[round(float(np.sqrt(np.mean(a[j:j+n]**2))),3) for j in range(0,len(a),n)]
    tl.append(dict(id=i,who=who,text=txt,s=round(t,3),e=round(t+len(a)/SR,3),env=env)); parts.append((t,a)); t+=len(a)/SR+gap
out=np.zeros(int(t*SR)+1)
for s,a in parts: out[int(s*SR):int(s*SR)+len(a)]+=a
w=wave.open('audio/voice.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(out,-1,1)*32000).astype('<i2').tobytes())
json.dump(dict(dur=round(t,3),lines=tl),open('src/film/timeline.json','w'),ensure_ascii=False)
print(round(t,2)); [print(x['id'],x['s'],x['e'],x['text']) for x in tl]
