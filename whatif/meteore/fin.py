# the last step of mix_met_long.py: every part under the voice, its pauses kept as they are
import numpy as np,soundfile as sf,subprocess
from scipy.signal import butter,sosfilt,sosfiltfilt,fftconvolve
from scipy.ndimage import maximum_filter1d,uniform_filter1d,minimum_filter1d
SR=48000;OUT=_a[1];_H=48
def bp(x,lo=None,hi=None,o=2):
    if lo:x=sosfilt(butter(o,lo,'high',fs=SR,output='sos'),x,axis=0)
    return sosfilt(butter(o,hi,'low',fs=SR,output='sos'),x,axis=0) if hi else x
GFX=float(os.environ.get('GFX','1'));rms=lambda m,s:np.sqrt(uniform_filter1d(m,int(s*SR)).clip(1e-12))
V,r=sf.read(W_+'/voix.wav');assert r==SR;V=V.mean(1) if V.ndim>1 else V;V=bp(V,70);V=V+.15*bp(V,2800,8000);p=rms(V**2,.12);q=np.percentile(p,97);V/=q;p/=q;th=np.percentile(p[p>.08],55);V*=np.where(p>th,(p/th)**-.30,1);V/=np.percentile(rms(V**2,.1),95)
CH=json.load(open('meteore/voix.json'))['ch'];V=np.pad(V,(0,max(0,int(int(round(CH['9']*30))/30*SR)-len(V))))
_f=butter(3,(260,4400),'band',fs=SR,output='sos')
def _e(x,ms,n):y=sosfiltfilt(_f,x,axis=0)[:n]**2;y=y.mean(1) if y.ndim>1 else y;return np.sqrt(uniform_filter1d(y.reshape(-1,_H).mean(1),ms)+1e-12)
def comp(x,th,ra):m=rms((x**2).mean(1),.06);return x*np.where(m>th,(m/th)**(1/ra-1),1)[:,None]
CH=json.load(open('meteore/voix.json'))['ch'];T0=[CH[str(i)] for i in range(1,10)];TOT=int(round(T0[8]*30))/30;NT=int(TOT*SR);res=np.zeros((NT,2),'f4');low=[]
BED=np.zeros((NT,2),'f4') if os.environ.get('BED') else None;Pt=json.load(open('meteore/voix.json'))['t'];fb=butter(4,(300,4000),'band',fs=SR,output='sos')
for c in range(1,9):
    if not os.path.exists(f'{W_}/s{c}.npz'):print('part',c,'missing');continue
    z=np.load(f'{W_}/s{c}.npz');fx=z['fx'].astype(float);am=z['am'].astype(float);s0=int(round(T0[c-1]*SR));N=len(fx);vo=np.zeros(N);x=V[s0:s0+N];vo[:len(x)]=x
    n=N//_H*_H;k=int(.09*SR);w=np.hanning(2*k);w/=w.sum();on=fftconvolve((rms(vo**2,.12)>.05).astype(float),w,'same').clip(0,1)[:,None];_v=maximum_filter1d(_e(vo,60,n),260);_o=on[:n:_H,0][:len(_v)]
    def under(x,duck,gap):# where the voice lives, everything stays its own distance under the word being said; in the pauses it comes through whole
        x=x*10**(-on*duck/20);b=maximum_filter1d(_e(x,40,n),60);g=np.clip(_v*10**(-gap/20)/b,.05,1);g=1-(1-g)*np.clip(_o*3,0,1);g=np.interp(np.arange(N),np.arange(len(g))*_H+_H/2,uniform_filter1d(g,70))[:,None];m=sosfiltfilt(_f,x,axis=0);return x-m+m*g
    fx=under(comp(fx*GFX,1.0,2.2),2.5,10.5);am=under(am,3,15);b=fx+am;e_=min(NT,s0+N);res[s0:e_]+=b[:e_-s0].astype('f4')
    if BED is not None:BED[s0:e_]+=b[:e_-s0].astype('f4')
    A_=sosfilt(fb,vo);B_=sosfilt(fb,b,axis=0);E2=lambda x:(x**2).mean()+1e-12
    for i,(a,d_) in enumerate(Pt):
        if T0[c-1]<=a<T0[c]:
            i0,i1=int((a-T0[c-1])*SR),int((d_-T0[c-1])*SR);v=10*np.log10(E2(A_[i0:i1])/E2(B_[i0:i1]));low.append((round(float(v),1),i,c)) if v<7 else None
    L=int(z['L']*SR);print('part',c,'voice',round(10*np.log10(E2(vo[:L])),1),'sounds',round(10*np.log10(E2(fx[:L])),1),'places',round(10*np.log10(E2(am[:L])),1),flush=True);del fx,am,vo,b,A_,B_
print('voice less than 7 dB above the rest:',low or 'nowhere');res+=V[:NT,None].astype('f4');res=bp(res,28).astype('f4');k=int(.004*SR);res[:k]*=np.linspace(0,1,k)[:,None];k=int(.35*SR);res[-k:]*=np.linspace(1,0,k)[:,None]
def lufs(f):r=subprocess.run(['ffmpeg','-hide_banner','-i',f,'-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr.split('Summary')[1];return float(r.split('I:')[1].split()[0]),' '.join(r.split())
res*=.12;w=OUT+'.t.wav';sf.write(w,res,SR,subtype='FLOAT');del res;G=-14-lufs(w)[0]
for _ in range(2):# -14 LUFS, true peaks held at -1.2 dB
    subprocess.run(['ffmpeg','-v','error','-y','-i',w,'-af',f'volume={G}dB,aresample=96000,alimiter=limit=.80:attack=4:release=90:level=disabled,aresample={SR}','-c:a','pcm_s24le',OUT],check=True);i,r_=lufs(OUT);print(r_[:300],flush=True);G+=-14-i
os.remove(w)
if BED is not None:sf.write(OUT[:-4]+'_bed.wav',BED*.12*10**(G/20),SR,subtype='FLOAT')
