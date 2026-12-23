# python3 check_mix.py timeline.json mix.wav mix_bed.wav : how far each line stands above everything else, in the band where speech is understood
import soundfile as sf,numpy as np,json,sys
from scipy.signal import butter,sosfiltfilt
J=json.load(open(sys.argv[1]));m,r=sf.read(sys.argv[2]);b,_=sf.read(sys.argv[3]);m=m[:,0];b=b[:,0];i=int(12.35*r);E=lambda x:(x**2).mean();k=np.sqrt(E(m[i:i+r//5])/E(b[i:i+r//5]));f=butter(4,(300,4000),'band',fs=r,output='sos');b=sosfiltfilt(f,b*k);v=sosfiltfilt(f,m)-b;o=0;R=[]
for c in J['order']:
    H=J['ch'][str(c)];L=json.load(open(f'maman/voice/{c}/lines.json'))
    for i,t in enumerate(H['voice']):
        a,z=int((o+t)*r),int((o+t+H['dur'][i])*r);w=int(.1*r);D=[10*np.log10((E(v[q:q+w])+1e-12)/(E(b[q:q+w])+1e-12)) for q in range(a,max(a+1,z-w),w) if E(v[q:q+w])>.0004];R.append((np.mean(np.array(D)<3) if D else 1,round(10*np.log10(E(v[a:z])/E(b[a:z])),1),c,i,L[i]['text'][:60]))
    o+=H['frames']/24
R.sort(reverse=True);print('median',np.median([q[1] for q in R]),'dB');[print(round(100*q[0]),'% masked',*q[1:]) for q in R[:12]]
