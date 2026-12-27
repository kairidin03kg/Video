# python3 geant/voix_test.py modeldir : the stand-in voice of the 30 s test, made on this machine with Piper (pip install piper-tts), into assets/voix/geant/.
# modeldir holds fr_FR-upmc-medium.onnx and fr_FR-tom-medium.onnx with their .json (https://huggingface.co/rhasspy/piper-voices)
import os,numpy as np,soundfile as sf,sys
from piper import PiperVoice,SynthesisConfig
D=sys.argv[1].rstrip('/')+'/';O='assets/voix/geant/';os.makedirs(O,exist_ok=True);P=PiperVoice.load(D+'fr_FR-upmc-medium.onnx');G=PiperVoice.load(D+'fr_FR-tom-medium.onnx')
L=[('l1',"Huit missiles. Droit sur ton visage.",P,1,1.0),('l2',"Tu ne bouges pas.",P,1,1.08),('l3',"Tu pourrais les écraser comme des moustiques.",P,1,1.0),('l4',"Il a peur.",G,None,1.12),('l5',"Il se trompe.",P,1,1.08),('l6',"Tu es le dernier géant de la Terre.",P,1,1.05),('l7',"Dans six jours, ils vont faire sauter la montagne, avec toi dessous.",P,1,.97),('l8',"Une seule personne va comprendre pourquoi tu te laisses faire.",P,1,1.0),('l9',"Elle a neuf ans, et elle n'entend rien.",P,1,1.05)]
for n,t,v,s,ls in L:
    for k in range(1):
        a=np.concatenate([c.audio_float_array for c in v.synthesize(t,SynthesisConfig(speaker_id=s,length_scale=ls,noise_scale=.55,noise_w_scale=.65))]);sr=v.config.sample_rate
        i=np.where(abs(a)>.012)[0];a=a[max(0,i[0]-int(.02*sr)):i[-1]+int(.06*sr)];sf.write(O+f'{n}_{k}.wav',a,sr);print(n,k,round(len(a)/sr,2),end=' ')
    print(t)
