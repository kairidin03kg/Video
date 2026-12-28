#!/usr/bin/env python3
# python3 meteore/voix.py sent.json voix48.wav out_dir : gives the voice its silences. sent.json = [[part, start, end, sentence], ...] measured on the recording.
# The recording is never cut inside a sentence and none of its own pauses gets shorter; at the strong moments silence is added (PLUS, seconds after the sentence).
# Writes meteore/voix.json (when each sentence is said, seconds in the film, and the opening of the mouth 30 times a second for spoken lines) and out_dir/voix.wav.
import sys,json,numpy as np,soundfile as sf
S,W,O=sys.argv[1:4];s=json.load(open(S));x,sr=sf.read(W,dtype='float32')
PLUS={2:.15,5:.1,10:.45,14:1.0,19:.35,25:.2,28:.4,31:.3,33:.6,36:.2,37:.4,38:1.3,40:1.1,44:.6,46:.4,48:.4,50:.3,54:.3,57:.9,62:.5,65:.7,68:.5,69:.3,74:.7,76:.2,77:.4,79:.7,80:.3,82:.4,83:.4,84:1.0,86:.5,
 91:.8,96:.7,100:.7,102:1.3,103:.8,105:.7,107:.4,109:1.3,111:.7,115:1.3,116:.4,118:1.2,120:1.4,122:.3,123:.5,126:.3,129:.7,131:1.6,134:.3,137:.2,139:.9,141:.3,146:.3,152:.4,154:.3,155:1.1,
 156:.4,159:.4,162:.4,166:.8,168:.3,171:.7,172:.3,176:.3,178:.5,184:.7,187:.4,189:.5,191:1.5,193:.2,194:.15,195:.15,196:.3,197:1.1,200:.2,201:.9,202:.3,205:.2,208:.9,210:.3,211:3.9,
 212:1.4,214:.3,215:.8,217:2.6,219:.3,220:.4,223:.3,225:.9,230:1.2,231:1.0,233:.2,236:.4,238:.2,239:1.1,241:.4,243:.6,247:1.2,250:.5,251:.4,254:.7,257:.4,259:.5,261:.7,263:1.7,264:.3,267:.6,270:.4,272:.6,275:1.3,276:.3,278:1.4,281:.3,282:1.7,
 283:.7,284:.3,288:1.3,290:.2,291:.3,292:.4,293:.7,294:3.0}
DEB=.30
T=[];t=DEB;out=[np.zeros(int(DEB*sr),'float32')];add=0
n=len(s);cut=[0]
for k in range(n):
    a=s[k][1];b=s[k][2];e=s[k+1][1] if k<n-1 else len(x)/sr
    T.append([round(a+DEB+add,3),round(b+DEB+add,3)])
    if k in PLUS or k==n-1:
        m=min((b+e)/2,b+.35) if k<n-1 else min(b+.4,len(x)/sr)# the breath after the sentence stays; the new silence goes in the quietest place
        w=int(.02*sr);i0=int(max(b+.05,m-.15)*sr);i1=int(min(e-.04,m+.15)*sr)
        if k<n-1 and i1-i0>2*w:q=[np.abs(x[i:i+w]).mean() for i in range(i0,i1-w,w//2)];c=i0+int(np.argmin(q))*(w//2)+w//2
        else:c=int(m*sr)
        c=min(c,len(x));seg=x[cut[-1]:c].copy();f=int(.012*sr);seg[-f:]*=np.linspace(1,0,f);seg[:f]*=np.linspace(0,1,f) if cut[-1] else 1;out.append(seg);z=PLUS.get(k,0);out.append(np.zeros(int(z*sr),'float32'));add+=z;cut.append(c)
if cut[-1]<len(x)-1 and n-1 not in PLUS:out.append(x[cut[-1]:])
y=np.concatenate(out);sf.write(O+'/voix.wav',y,sr,subtype='FLOAT')
# mouths: how loud the voice is
h=sr//30;r=np.sqrt(np.convolve(y*y,np.ones(h)/h,'same')[::h]);ref=np.percentile(r[r>.01],85)
LIG=[k for k in range(n) if s[k][3][0] in '«—' or (k and s[k-1][3][0] in '«—' and '»' not in s[k-1][3] and '»' in s[k][3])]+[177]
env={k:[round(float(min(1,v/ref)),2) for v in r[int(T[k][0]*30):int(T[k][1]*30)+1]] for k in LIG}
parts={};[parts.setdefault(s[k][0],T[k][0]) for k in range(n)]
end=round(len(y)/sr*30)/30;D={p:(0 if p==1 else round((v-.22)*30)/30) for p,v in parts.items()};D[9]=end
json.dump({'t':T,'ch':D,'env':env,'mots':[q[3] for q in s]},open('meteore/voix.json','w'),ensure_ascii=False,separators=(',',':'))
print('film',end,'s; chapters',D,'; spoken',LIG)
