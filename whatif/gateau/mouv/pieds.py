# python3 gateau/mouv/pieds.py joints.json zi,lame,g1,g2,g3 gateau/son/pieds.json : when every foot lands, for the sound of the steps
import json,sys,numpy as np
F=json.load(open(sys.argv[1]));N=len(F)
who=sys.argv[2].split(',')
seg=[];a=0
for i in range(1,N+1):
    if i==N or F[i]['s']!=F[a]['s']:seg.append((a,i));a=i
out=[]
for a,b in seg:
    for n in who:
        ix=[i for i in range(a,b) if n in F[i]['p']]
        if len(ix)<4 or ix[-1]-ix[0]!=len(ix)-1:continue
        X=np.array([F[i]['p'][n]['j'] for i in ix]);line=[]
        for f,k in((11,'L'),(14,'R')):
            P=X[:,f];y=P[:,1];h=np.linalg.norm(np.diff(P[:,[0,2]],axis=0),axis=1)*30
            fl=y.min();down=y<fl+.022
            if y.max()-fl<.05:continue
            for j in range(1,len(ix)):
                if down[j] and not down[j-1] and y[max(0,j-4):j+1].max()>fl+.045:
                    e=j
                    while e+1<len(ix) and down[e+1]:e+=1
                    s=h[j:e].mean() if e>j else -1
                    # moment inside the frame
                    u=(y[j-1]-(fl+.022))/max(1e-6,y[j-1]-y[j])
                    line.append((round((ix[j-1]+u)/30,3),k,e-j+1,round(float(s),2)));out.append((round((ix[j-1]+u)/30,3),n,k,round(float(np.linalg.norm(X[j,0]-X[j-1,0])*30),2)))
        if line:print(F[a]['s'],n,' '.join(f'{t}{k}/{d}f/{s}' for t,k,d,s in sorted(line)))
json.dump(sorted(out),open(sys.argv[3],'w'))
