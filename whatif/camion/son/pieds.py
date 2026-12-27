# python3 camion/son/pieds.py dir_of_joints : when every foot lands, for the sound of the steps -> camion/son/pieds.json
# joints: FILM="camion&ch=N" node gateau/mouv/joints.js dir/N.json. A foot has landed when it stops going forward: [second, who, foot, distance to the camera, speed it came with]
import json,sys,os,numpy as np
O={}
for c in range(1,15):
    F=json.load(open(f'{sys.argv[1]}/{c}.json'));o=[];a=0
    for b in range(1,len(F)+1):
        if b<len(F) and F[b]['s']==F[a]['s']:continue
        for n in {k for f in F[a:b] for k in f['p']}:
            ix=[i for i in range(a,b) if n in F[i]['p']]
            if len(ix)<5 or ix[-1]-ix[0]!=len(ix)-1:continue
            X=np.array([F[i]['p'][n]['j'] for i in ix])
            for f,k in((11,'L'),(14,'R')):
                P=X[:,f];h=np.linalg.norm(np.diff(P[:,[0,2]],axis=0),axis=1)*30
                for j in range(1,len(h)):
                    m=h[max(0,j-6):j].max()
                    if h[j]<=.42*m<h[j-1] and m>1.0 and P[j,1]<P[:,1].min()+.09:
                        d=float(np.linalg.norm(np.array(F[ix[j]]['c'])-P[j]));o.append([round((ix[j]-.2)/30,3),n,k,round(d,1),round(float(m),1)])
        a=b
    O[c]=sorted(o)
json.dump(O,open('camion/son/pieds.json','w'),separators=(',',':'));print({c:len(v) for c,v in O.items()})
