import json,struct,numpy as np
CT={5120:np.int8,5121:np.uint8,5122:np.int16,5123:np.uint16,5125:np.uint32,5126:np.float32};NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
def load(fn):
    b=open(fn,'rb').read();n=struct.unpack('<I',b[12:16])[0];J=json.loads(b[20:20+n]);o=20+n;m=struct.unpack('<I',b[o:o+4])[0];B=b[o+8:o+8+m]
    def acc(i):
        a=J['accessors'][i];v=J['bufferViews'][a['bufferView']];s=v.get('byteOffset',0)+a.get('byteOffset',0);k=NC[a['type']]
        return np.frombuffer(B,CT[a['componentType']],a['count']*k,s).reshape(a['count'],k).astype(float)
    N=J['nodes'];par=[-1]*len(N)
    for i,x in enumerate(N):
        for c in x.get('children',[]):par[c]=i
    A=J['animations'][0];T={};R={};times=None
    for ch in A['channels']:
        s=A['samplers'][ch['sampler']];t=acc(s['input'])[:,0];v=acc(s['output']);times=t if times is None or len(t)>len(times) else times
        (R if ch['target']['path']=='rotation' else T if ch['target']['path']=='translation' else {})[ch['target']['node']]=(t,v)
    return J,N,par,T,R,times
def q2m(q):
    q=q/np.linalg.norm(q,axis=-1,keepdims=True);x,y,z,w=np.moveaxis(q,-1,0)
    return np.stack([np.stack([1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],-1),np.stack([2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],-1),np.stack([2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)],-1)],-2)
def fk(fn,fps=60):
    J,N,par,T,R,times=load(fn);n=int(round(times[-1]*fps))+1;tt=np.arange(n)/fps;name=[x.get('name',str(i)) for i,x in enumerate(N)];P={};M={};order=[]
    def rs(tv):
        t,v=tv;return np.stack([np.interp(tt,t,v[:,k]) for k in range(v.shape[1])],1)
    def rec(i):
        p=par[i];tr=rs(T[i]) if i in T else np.tile(np.array(N[i].get('translation',[0,0,0]),float),(n,1))
        if i in R:
            t,v=R[i];v=v.copy()
            for k in range(1,len(v)):
                if v[k]@v[k-1]<0:v[k]*=-1
            q=rs((t,v))
        else:q=np.tile(np.array(N[i].get('rotation',[0,0,0,1]),float),(n,1))
        m=q2m(q);sc=N[i].get('scale',[1,1,1])[0]
        if p<0 or p not in M:M[i]=m*sc;P[i]=tr
        else:M[i]=M[p]@m*sc;P[i]=P[p]+np.einsum('nij,nj->ni',M[p],tr)
        for c in N[i].get('children',[]):rec(c)
    for i in range(len(N)):
        if par[i]<0:rec(i)
    return {name[i]:P[i] for i in P},{name[i]:M[i]/np.cbrt(np.linalg.det(M[i]))[:,None,None] for i in M},{name[i]:(name[par[i]] if par[i]>=0 else None) for i in range(len(N))}
if __name__=='__main__':
    import sys
    P,M,par=fk(sys.argv[1]);print(par);
    for k in P:print(k,np.round(P[k][0],3),np.round(P[k][-1],3))
