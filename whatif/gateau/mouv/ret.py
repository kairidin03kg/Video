# real people -> numbers for body(): every channel in lengths of the owner's own legs and arms
import sys,json,numpy as np
import os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import glb
from glb import fk,load,q2m
N_=lambda v:v/np.maximum(1e-9,np.linalg.norm(v,axis=-1,keepdims=True))
def rest(fn):
    J,N,par,T,R,t=load(fn);M={};nm=[x.get('name',str(i)) for i,x in enumerate(N)]
    def rec(i):
        m=q2m(np.array(N[i].get('rotation',[0,0,0,1]),float)[None])[0];M[i]=(M[par[i]] if par[i]>=0 else np.eye(3))@m
        for c in N[i].get('children',[]):rec(c)
    for i in range(len(N)):
        if par[i]<0:rec(i)
    return {nm[i]:M[i] for i in M}
def eul(R):# R=Ry(yaw)Rx(pitch)Rz(roll), columns = images of the axes
    p=np.arcsin(np.clip(-R[:,1,2],-1,1));y=np.arctan2(R[:,0,2],R[:,2,2]);r=np.arctan2(R[:,1,0],R[:,1,1]);return np.stack([np.unwrap(y),p,np.unwrap(r)],1)
def smooth(x,s):
    if s<=0:return x
    k=np.arange(-6,7);w=np.exp(-k*k/2/s/s);w/=w.sum();y=np.pad(x,((6,6),(0,0)),mode='reflect',reflect_type='odd');return np.stack([np.convolve(y[:,c],w,'valid') for c in range(x.shape[1])],1)
def ret(fn,a=0,b=None,head=None,cyc=True,sm=1.0,face=None):
    P,M,_=fk(fn);RS=rest(fn);n=len(P['root']);b=b or n
    REL={k:np.einsum('nij,kj->nik',M[k],RS[k]) for k in('root','thorax','head','lhand','rhand','lwrist','rwrist','lfoot','rfoot','upperback')}
    hip=(P['lfemur']+P['rfemur'])/2
    if head is None:
        if cyc:d=hip[b-1]-hip[a]
        else:d=REL['root'][a][:,2]
        head=np.arctan2(d[0],d[2])
    c,s=np.cos(-head),np.sin(-head);Q=np.array([[c,0,s],[0,1,0],[-s,0,c]])
    P={k:P[k][a:b]@Q.T for k in P};REL={k:np.einsum('ij,njk->nik',Q,REL[k][a:b]) for k in REL};hip=hip[a:b]@Q.T;n=b-a
    leg=np.mean([np.linalg.norm(P[s+'femur']-P[s+'tibia'],axis=1).mean()+np.linalg.norm(P[s+'tibia']-P[s+'foot'],axis=1).mean() for s in'lr'])
    wr={s:P[s+'wrist']*.4+P[s+'hand']*.6 for s in'lr'};arm=np.mean([np.linalg.norm(P[s+'humerus']-P[s+'radius'],axis=1).mean()+np.linalg.norm(P[s+'radius']-wr[s],axis=1).mean() for s in'lr'])
    ah=min(np.percentile(P['lfoot'][:,1],4),np.percentile(P['rfoot'][:,1],4)) if cyc else .080*leg/.84+min(P['ltoes_end'][:,1].min(),P['rtoes_end'][:,1].min())*0
    t=np.arange(n)
    if cyc:
        vz=(hip[-1,2]-hip[0,2])/(n-1);A=np.polyfit(t,hip[:,2],1);path=np.stack([np.full(n,np.mean((P['lfoot'][:,0]+P['rfoot'][:,0])/2)),np.zeros(n),np.polyval(A,t)],1);vz=A[0]
    else:path=np.tile(hip[0]*[1,0,1],(n,1));vz=0
    CH={}
    CH['hk']=((hip[:,1]-ah)/leg)[:,None];rel=(hip-path)/leg;CH['hx']=rel[:,[0]];CH['hz']=rel[:,[2]]
    CH['pel']=eul(REL['root'])
    Y=N_(P['lowerneck']-P['lowerback']);X=REL['thorax'][:,:,0];X=N_(X-Y*(X*Y).sum(1,keepdims=True));Z=np.cross(X,Y);CR=np.stack([X,Y,Z],2);CH['che']=eul(CR);CH['hea']=eul(REL['head'])
    for s,m,S in(('l',1,'L'),('r',-1,'R')):
        f=P[s+'foot'];foot=N_(P[s+'toes']-f);pit=-np.arcsin(np.clip(foot[:,1],-1,1));CH['_p'+S]=pit[:,None]
        CH['leg'+S]=np.stack([(f-path)[:,2]/leg,(f[:,1]-ah)/leg,pit,m*(f-path)[:,0]/leg],1)
        h=P[s+'femur'];k=P[s+'tibia'];l=N_(f-h);kp=k-h;kp=N_(kp-l*(kp*l).sum(1,keepdims=True));kp[:,0]*=m;CH['kn'+S]=kp
        sh=P[s+'humerus'];C=lambda v:np.einsum('nji,nj->ni',CR,v)*[m,1,1]
        CH['w'+S]=C(wr[s]-sh)/arm;e=P[s+'radius']-sh;l=N_(wr[s]-sh);CH['e'+S]=C(N_(e-l*(e*l).sum(1,keepdims=True)))
        fa=N_(P[s+'fingers_end']-P[s+'wrist']);CH['f'+S]=C(fa);z=REL[s+'wrist'][:,:,2];CH['a'+S]=C(N_(z-fa*(z*fa).sum(1,keepdims=True)))
    if sm:CH={k:smooth(v,sm) for k,v in CH.items()}
    # the ankle is lowest when the sole is flat: pitch zero there
    for S in'LR':
        l=CH['leg'+S];st=l[:,1]<np.percentile(l[:,1],25);l[:,2]-=np.median(l[st,2]) if cyc else 0
    return CH,dict(leg=leg,arm=arm,v=vz*60,ah=ah,n=n)
def cycle(fn,T,a=None,w=8,**k):
    CH,i=ret(fn,**k);n=i['n'];X=np.concatenate([CH['legL'],CH['legR'],CH['wL'],CH['wR'],CH['hk']],1);best=None
    for q in range(0,n-T):
        e=np.sqrt(((X[q:n-T]-X[q+T:n])[:3]**2).mean())
        if best is None or e<best[0]:best=(e,q)
    # seam: the last w frames slide into the frames before the start of the cycle
    q=min(max(best[1],0),n-T-1) if a is None else a;o={}
    ov=n-T;ov=min(w,ov)
    for c,v in CH.items():
        y=v[q:q+T].copy()
        # frames q+T.. exist up to n: fade the first ones from "after the cycle" to the cycle
        m=min(ov,n-(q+T))
        for j in range(m):
            u=(j+.5)/m;u=u*u*(3-2*u);y[j]=v[q+T+j]*(1-u)+y[j]*u
        o[c]=y
    # left foot touches down at phase 0
    L=o['legL'];j=int(np.argmax(L[:,0]-3*np.maximum(0,L[:,1]-.02)));o={c:np.roll(v,-j,0) for c,v in o.items()};i['T']=T;i['stride']=i['v']/60*T/i['leg'];i['seam']=float(best[0]);return o,i
if __name__=='__main__':
    for nm,f,T in(('sprint','143_01',43),('run','16_46',40),('jog','09_06',44),('walk','35_01',67),('walk2','08_01',60)):
        o,i=cycle(f'glb/{f}.glb',T);print(nm,{k:round(float(v),3) for k,v in i.items()})
        for c in('hk','hx','hz','pel','che','hea'):print('  ',c,'mean',np.round(o[c].mean(0),3),'amp',np.round(np.ptp(o[c],0),3),'jump',np.round(np.abs(o[c][0]-o[c][-1]).max(),3))
        print('   legL min y',o['legL'][:,1].min().round(3),'z',np.ptp(o['legL'][:,0]).round(2),'x mean',o['legL'][:,3].mean().round(3),o['legR'][:,3].mean().round(3),'wL',np.round(o['wL'].min(0),2),np.round(o['wL'].max(0),2))
