# python3 camion/pas.py dir_of_joints : real little steps for somebody who turns or moves on the spot, instead of feet that glide -> src/camion/pas.js
# joints: FILM="camion&ch=N&sanspas=1" node gateau/mouv/joints.js dir/N.json. For every frame: how much the two ankles move from where the pose had put them (millimetres)
import json,sys,numpy as np
SHOTS={6:['f15:z35'],7:['g5:z48','g9:z48','g10:z48','g17:z48','g18:z48'],10:['j2:z60','j3:z60','j8:z99','j11:z99','j20:z99'],12:['l15:z99'],13:['m6:maman','m10:maman'],14:['n11:nina16']}
T=9;OUT={}
for c,L in SHOTS.items():
    F=json.load(open(f'{sys.argv[1]}/{c}.json'));o={}
    for q in L:
        s,n=q.split(':');ix=[i for i in range(len(F)) if F[i]['s']==s and n in F[i]['p']]
        if not ix:print('no',c,q);continue
        X=np.array([F[i]['p'][n]['j'] for i in ix]);N=len(ix);D=[X[:,11],X[:,14]];lo=[d[:,1].min()+.055 for d in D];P=[d[0].copy() for d in D];st=[None,None];R=np.zeros((N,6));last=1;k=0
        for i in range(N):
            for f in(0,1):
                if D[f][i,1]>lo[f] and st[f] is None:# the pose lifts this foot by itself: go back to it softly
                    P[f]=D[f][i]+(P[f]-D[f][i])*.72
            free=[f for f in(0,1) if st[f] is None and D[f][i,1]<=lo[f]]
            busy=[f for f in(0,1) if st[f] is not None and i-st[f][0]<T-2]
            if not busy:
                e=[(np.linalg.norm((D[f][min(i+T,N-1)]-P[f])[[0,2]]),f) for f in free]
                e=[x for x in e if x[0]>.065]
                if e:
                    f=max(e,key=lambda x:x[0]+(.04 if x[1]!=last else 0))[1];st[f]=(i,P[f].copy(),D[f][min(i+T+3,N-1)].copy());last=f;k+=1
            for f in(0,1):
                p=P[f].copy()
                if st[f] is not None:
                    a,p0,p1=st[f];v=min(1,(i-a+1)/T);w=v*v*(3-2*v);p=p0+(p1-p0)*w;h=min(.085,.035+.16*np.linalg.norm((p1-p0)[[0,2]]));p[1]=D[f][i,1]+h*np.sin(np.pi*v)
                    if v>=1:P[f]=p1;st[f]=None;p=p1.copy();p[1]=D[f][i,1]
                else:p[1]=D[f][i,1]
                R[i,f*3:f*3+3]=p-D[f][i]
        o[q]=[ix[0],np.round(R*1000).astype(int).ravel().tolist()];print(c,q,'steps',k,'largest shift',round(float(np.abs(R).max()),2))
    OUT[c]=o
open('src/camion/pas.js','w').write('// made by camion/pas.py\nexport const PAS='+json.dumps(OUT,separators=(',',':'))+';\n')
