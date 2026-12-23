# python3 voice60.py modeldir voice speed  -> assets/voice60/N.wav + lines.json (Kokoro-82M, Apache-2.0)
import sys,json,numpy as np,soundfile as sf,onnxruntime as ort
from kokoro_onnx.tokenizer import Tokenizer
D,V,S=sys.argv[1],sys.argv[2],float(sys.argv[3]);out=sys.argv[4] if len(sys.argv)>4 else 'assets/voice60'
L=["This swing should take your head off.","You don't even blink.","Because one hundred days ago, you started gaining a ton. Every single day.","Day one. You lose a chair.","Day two. You lose a lake.",
"By day ten you weigh two elephants, and every step breaks the road.","So you learn to walk. Then, you learn to run.","Day thirty. The first guardian charges. He weighs six tons.","You weigh thirty. He bounces.",
"Day sixty. The second one throws a temple bell.","You catch it. With one hand.","Day one hundred. One hundred tons. A blue whale, on two feet.","The last guardian swings with everything he has.","And every blow hits back, just as hard.",
"Now, nothing on Earth can move you.","And you would trade it all, for one thing.","A chair."]
s=ort.InferenceSession(D+'/model.onnx');T=Tokenizer();vo=np.fromfile(f'{D}/{V}.bin','f4').reshape(-1,1,256);R=[]
for i,t in enumerate(L):
    ph=T.phonemize(t,'en-us' if V[0]=='a' else 'en-gb');k=T.tokenize(ph)
    a=s.run(None,{'input_ids':np.array([[0,*k,0]],'i8'),'style':vo[len(k)].astype('f4'),'speed':np.array([S],'f4')})[0].reshape(-1)
    w=np.where(abs(a)>.012)[0];a=a[max(0,w[0]-240):w[-1]+900];sf.write(f'{out}/{i}.wav',a,24000);R.append(dict(text=t,dur=round(len(a)/24000,3)))
json.dump(R,open(out+'/lines.json','w'),indent=1);W=sum(len(t.split()) for t in L);d=sum(r['dur'] for r in R);print(V,[r['dur'] for r in R],'total %.1f s, %d words, %d wpm'%(d,W,W/d*60))
