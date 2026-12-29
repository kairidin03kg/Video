import wave,subprocess,json,re,sys
from concurrent.futures import ThreadPoolExecutor
from piper import PiperVoice,SynthesisConfig
T=PiperVoice.load('tom.onnx');U=PiperVoice.load('upmc.onnx')
print(U.config.num_speakers,json.load(open('upmc.onnx.json')).get('speaker_id_map'))
L=[ # scene, who, text
(1,'N',"Entre le septième et le huitième étage, un bouton sans numéro s'allume. Tu appuies dessus. Les portes s'ouvrent. Ça sent bon les pommes de terre sautées."),
(1,'G',"Tu sors encore sans casquette ?"),
(1,'N',"C'est ton grand-père. On l'a enterré en mars."),
(2,'N',"Cinquante-cinq. Au-dessus de la porte, le compte à rebours commence. Tu l'attrapes par la manche."),
(2,'H',"Papi, on rentre à la maison !"),
(2,'G',"Attends, j'éteins le gaz."),
(2,'N',"Il traîne les pieds jusqu'à la cuisine, avec une seule pantoufle. L'autre est toujours dans ton entrée."),
(3,'N',"Trente-cinq. Les lumières s'éteignent, pièce après pièce. Tu le tires vers l'ascenseur."),
(3,'H',"Je ne suis pas venu à l'hôpital."),
(3,'G',"Je sais. Les bouchons."),
(3,'H',"Papi, il n'y avait pas de bouchons."),
(3,'G',"Je sais."),
(4,'N',"Vingt. Dans la cabine, tu appuies sur un. Rien. Encore. Rien. Ton grand-père regarde le couloir. Là, sur le mur, un bouton brille. L'ascenseur ne part que de là-bas."),
(4,'H',"Papi ! Non !"),
(4,'N',"Il te met sa casquette sur la tête, et il sort."),
(4,'G',"Ne sors pas sans casquette."),
(5,'N',"Ton étage. Le bouton sans numéro a disparu. La casquette est encore chaude. Tu ouvres la porte de ton appartement. Dans l'entrée, la deuxième pantoufle n'est plus là."),
]
P={'N':(T,None,1.03,1.0),'H':(T,None,1.0,1.06),'G':(U,1,1.12,0.94)}  # voice, speaker, length, pitch
trim="silenceremove=start_periods=1:start_threshold=-45dB:stop_periods=-1:stop_duration=0.35:stop_threshold=-45dB:stop_silence=0.35"
def one(a):
    i,(s,w,t)=a;v,sp,ls,p=P[w]
    raw=f'r{i:02}.wav'
    with wave.open(raw,'wb') as f: v.synthesize_wav(t,f,syn_config=SynthesisConfig(speaker_id=sp,length_scale=ls,noise_scale=0.0 if v is U else .4,noise_w_scale=.3))
    sr=wave.open(raw).getframerate()
    out=f'l{i:02}.wav'
    subprocess.run(['ffmpeg','-v','error','-y','-i',raw,'-af',f'asetrate={int(sr*p)},atempo={1/p:.4f},aresample=48000,{trim},loudnorm=I=-17:TP=-2,aresample=48000','-ac','1',out],check=True)
    f=wave.open(out);return i,s,w,round(f.getnframes()/48000,2),t
R=[one(a) for a in enumerate(L)]
json.dump(R,open('lines.json','w'),ensure_ascii=False)
for r in R: print(*r)
for s in range(1,6): print('scene',s,round(sum(r[3] for r in R if r[1]==s),2))
