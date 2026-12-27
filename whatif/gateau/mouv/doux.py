# python3 gateau/mouv/doux.py joints.json : who moves in jerks, reaches too far, stands dead still or slides his feet
import json,sys,numpy as np
F=json.load(open(sys.argv[1]));N=len(F);J=['pelvis','chest','head','uarmL','farmL','handL','uarmR','farmR','handR','thighL','shinL','footL','thighR','shinR','footR']
seg=[];a=0
for i in range(1,N+1):
    if i==N or F[i]['s']!=F[a]['s']:seg.append((a,i));a=i
for a,b in seg:
    for n in sorted({k for i in range(a,b) for k in F[i]['p']}):
        ix=[i for i in range(a,b) if n in F[i]['p']]
        if len(ix)<5:continue
        X=np.array([F[i]['p'][n]['j'] for i in ix]);w=np.array([F[i]['p'][n]['w'] for i in ix]);ro=X[:,:1];L=X-ro
        v=np.diff(X,axis=0)*30;ac=np.diff(L,2,axis=0)*900;an=np.linalg.norm(ac,axis=2);sp=np.linalg.norm(v,axis=2)
        still=(sp.max(1)<.012).mean()
        out=[]
        pk=np.argwhere(an>420)
        if len(pk):
            q=sorted({(ix[p[0]+1],J[p[1]],int(an[p[0],p[1]])) for p in pk},key=lambda t:-t[2])[:3];out.append('jerk '+' '.join(f'{f}:{j}:{k}' for f,j,k in q))
        if w.max()>.03:out.append(f'reach {w.max():.2f}@{ix[int(w.argmax())]} ({(w>.03).sum()}f)')
        if still>.3:out.append(f'still {still:.0%}')
        # sliding feet
        sl=[]
        for f in(11,14):
            y=X[:,f,1];g=(y[1:]<.105)&(y[:-1]<.105);h=np.linalg.norm(v[:,f][:,[0,2]],axis=1);sl+=list(h[g])
        if sl and np.mean(sl)>.45:out.append(f'slide {np.mean(sl):.2f} m/s')
        if out:print(F[a]['s'],a,n,'; '.join(out))
