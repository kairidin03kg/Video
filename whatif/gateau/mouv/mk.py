import sys,numpy as np
import os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from ret import ret,cycle
ORD=['hk','hx','hz','pel','che','hea','legL','knL','legR','knR','wL','eL','fL','aL','wR','eR','fR','aR'];LN=[1,1,1,3,3,3,4,3,4,3]+[3]*8
def pack(o):return np.concatenate([o[k] for k in ORD],1)
out=['// Movements of real people (CMU Graphics Lab Motion Capture Database, mocap.cs.cmu.edu; NSF EIA-0196217), 60 pictures a second.','// Made by gateau/mouv/ret.py: per picture '+' '.join(f'{k}{n}' for k,n in zip(ORD,LN))+'; lengths in legs and arms of the owner, angles in radians.','const D=s=>s.split(";").map(r=>r.split(",").map(x=>x/1000));']
enc=lambda X:';'.join(','.join(str(int(round(v*1000))) for v in r) for r in X)
C={}
for nm,f,T,w in(('sprint','104_37',None,10),('charge','127_08',None,10),('run','16_46',40,8),('jog','09_06',44,8),('walk','35_01',67,10),('pas','08_01',60,10)):
    if T is None:
        CH,_=ret(f'glb/{f}.glb');Z=np.concatenate([CH[k] for k in('legL','legR','wL','wR')],1);T=min(range(30,48),key=lambda q:np.sqrt(((Z[q:]-Z[:-q])**2).mean()))
    o,i=cycle(f'glb/{f}.glb',T,w=w)
    for k in('legL','legR'):q=np.percentile(o[k][:,1],10);o[k][:,1]=np.maximum(0,o[k][:,1]-q);o['hk'][:,0]-=q/2
    X=pack(o);C[nm]=X;out.append(f"export const {nm.upper()}={{stride:{i['stride']:.3f},v:{i['v']/i['leg']:.3f},n:{T},d:D('{enc(X)}')}};")
    print(nm,T,X.shape,'stride',round(i['stride'],2),'v',round(i['v'],2),'seam',round(i['seam'],3),'contacts L',[int(j) for j in range(T) if o['legL'][j,1]<.05],'R',[int(j) for j in range(T) if o['legR'][j,1]<.05])
# standing: the calmest ten seconds
best=None
for f in('137_28','140_07','140_06','113_21','111_28','77_02'):
    try:o,i=ret(f'glb/{f}.glb',cyc=False,sm=2.5)
    except Exception as e:print(f,e);continue
    n=i['n'];L=min(600,n-2)
    for a in range(0,max(1,n-L),30):
        s=slice(a,a+L);foot=max(np.ptp(o[k][s,c]) for k in('legL','legR') for c in(0,3));bod=np.ptp(o['che'][s],0).max();arm=max(np.ptp(o[k][s],0).max() for k in('wL','wR'))
        sc=foot*4+max(0,arm-.35)*2+max(0,.05-np.ptp(o['hx'][s]))*6
        if best is None or sc<best[0]:best=(sc,f,a,L,foot,bod,arm,np.ptp(o['hx'][s]))
    print(f,n)
print(best)
sc,f,a,L=best[:4];o,i=ret(f'glb/{f}.glb',a=a,b=a+L,cyc=False,sm=2.5)
fx=np.mean([(o['legL'][:,3]).mean(),(o['legR'][:,3]).mean()]);X=pack(o)[::6];out.append(f"export const DEBOUT={{n:{len(X)},d:D('{enc(X)}')}};")
print('idle feet z',o['legL'][:,0].mean().round(3),o['legR'][:,0].mean().round(3),'x',o['legL'][:,3].mean().round(3),o['legR'][:,3].mean().round(3),'che',o['che'].mean(0).round(3),'hea',o['hea'].mean(0).round(3),'wL',o['wL'].mean(0).round(2),'wR',o['wR'].mean(0).round(2),'hk',o['hk'].mean().round(3))
open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../src/gateau/mouvdata.js'),'w').write('\n'.join(out)+'\n');print(os.path.getsize(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../src/gateau/mouvdata.js')))
