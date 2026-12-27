import sys,glob,numpy as np
from concurrent.futures import ProcessPoolExecutor
import os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from glb import fk
def one(f):
    try:P,M,_=fk(f)
    except Exception as e:return f,str(e)
    r=P['root'];n=len(r);d=r[-1]-r[0];v=np.linalg.norm(d[[0,2]])/(n/60)
    if n<30:return f,'short'
    h=np.array([d[0],0,d[2]]);h/=np.linalg.norm(h)
    a=np.einsum('ni,i->n',P['lfoot']-r,h);a=a-a.mean()
    best=None
    X=np.concatenate([P[k]-r for k in('lfoot','rfoot','lwrist','rwrist','ltibia','rtibia','head')],1)
    for T in range(28,min(90,n-4)):
        e=np.sqrt(((X[T:]-X[:-T])**2).mean());
        if best is None or e<best[0]:best=(e,T)
    leg=np.linalg.norm(P['lfemur']-P['ltibia'],axis=1).mean()+np.linalg.norm(P['ltibia']-P['lfoot'],axis=1).mean()
    dirv=np.degrees(np.arctan2(h[0],h[2]))
    return f,f'n {n} v {v:.2f} m/s dir {dirv:.0f} cycle {best[1]/60:.2f}s stride {v*best[1]/60:.2f} m = {v*best[1]/60/leg:.2f} legs err {best[0]:.3f} bob {np.ptp(r[:,1]):.3f} leg {leg:.3f}'
if __name__=='__main__':
    F=sorted(glob.glob('glb/*.glb'))
    with ProcessPoolExecutor(4) as p:
        for f,s in p.map(one,F):print(f[4:-4],s)
